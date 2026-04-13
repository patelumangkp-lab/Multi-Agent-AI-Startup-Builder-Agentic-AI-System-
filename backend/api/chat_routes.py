"""
Chat API routes — AI Strategy Advisor chatboard.
Provides REST + WebSocket endpoints for conversational AI interactions.
"""

import json
import asyncio
from datetime import datetime

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from database.db import async_session, get_session
from database.models import ChatMessage, User
from auth.security import get_current_user, oauth2_scheme
from services.llm_service import llm_service
from utils.logger import get_logger
from jose import JWTError, jwt
from auth.security import SECRET_KEY, ALGORITHM

logger = get_logger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])

SYSTEM_PROMPT = (
    "You are HANULUX AI, an expert startup strategist and AI advisor inside the "
    "AGI Multi-Agent Startup Builder platform. You help users brainstorm ideas, "
    "refine strategies, analyze markets, and answer questions about their startup reports. "
    "Be concise, insightful, and actionable. Use data-driven reasoning. "
    "Keep responses under 500 words unless the user asks for detail. "
    "STRICT FORMATTING RULES: Write in clean plain text only. "
    "Use UPPERCASE for section headings when structuring longer responses. "
    "Use dashes (-) for bullet points and numbered lists (1. 2. 3.) where appropriate. "
    "NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no [](). "
    "No markdown formatting whatsoever."
)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000, description="User message")


class ChatResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: str


# ─── REST Endpoints ──────────────────────────────────────────────────────

@router.get("/history")
async def get_chat_history(
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    """Fetch paginated chat history for the current user."""
    result = await session.execute(
        select(ChatMessage)
        .where(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc())
        .limit(limit)
    )
    messages = result.scalars().all()
    return [m.to_dict() for m in messages]


@router.post("/send", response_model=ChatResponse)
async def send_message(
    req: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    """Send a user message and get an AI response."""
    user_id = current_user.id

    # 1. Save user message in its own short-lived session
    async with async_session() as session:
        user_msg = ChatMessage(
            user_id=user_id,
            role="user",
            content=req.message,
        )
        session.add(user_msg)
        await session.commit()

    # 2. Load recent history for context
    async with async_session() as session:
        history_result = await session.execute(
            select(ChatMessage)
            .where(ChatMessage.user_id == user_id)
            .order_by(ChatMessage.created_at.desc())
            .limit(10)
        )
        history = list(reversed(history_result.scalars().all()))

    # 3. Build prompt with conversation context
    context_lines = []
    for msg in history:
        prefix = "User" if msg.role == "user" else "HANULUX AI"
        context_lines.append(f"{prefix}: {msg.content}")

    context_prompt = "\n".join(context_lines)
    full_prompt = (
        f"Conversation so far:\n{context_prompt}\n\n"
        f"Respond to the user's latest message as HANULUX AI."
    )

    # 4. Generate AI response (NO open DB session here — avoids SQLite lock)
    try:
        ai_content = await llm_service.generate(
            prompt=full_prompt,
            system_prompt=SYSTEM_PROMPT,
            task_type="default",
        )
    except Exception as e:
        logger.error(f"Chat LLM error: {e}")
        ai_content = "I apologize, but I'm experiencing a temporary issue. Please try again in a moment."

    # 5. Save AI response in its own short-lived session
    async with async_session() as session:
        ai_msg = ChatMessage(
            user_id=user_id,
            role="assistant",
            content=ai_content,
        )
        session.add(ai_msg)
        await session.commit()
        await session.refresh(ai_msg)

        return {
            "id": ai_msg.id,
            "role": "assistant",
            "content": ai_content,
            "created_at": ai_msg.created_at.isoformat(),
        }


@router.delete("/clear")
async def clear_chat_history(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    """Clear all chat history for the current user."""
    await session.execute(
        delete(ChatMessage).where(ChatMessage.user_id == current_user.id)
    )
    return {"status": "success", "message": "Chat history cleared"}


# ─── WebSocket Streaming ─────────────────────────────────────────────────

@router.websocket("/ws")
async def chat_websocket(websocket: WebSocket):
    """WebSocket endpoint for streaming chat responses character-by-character."""
    await websocket.accept()
    user_id = None

    try:
        # Authenticate via first message (token)
        auth_data = await asyncio.wait_for(websocket.receive_text(), timeout=10)
        auth = json.loads(auth_data)
        token = auth.get("token")

        if not token:
            await websocket.send_text(json.dumps({"type": "error", "message": "No token provided"}))
            await websocket.close()
            return

        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            email = payload.get("sub")
            if not email:
                raise ValueError("Invalid token")

            async with async_session() as session:
                result = await session.execute(select(User).where(User.email == email))
                user = result.scalar_one_or_none()
                if not user:
                    raise ValueError("User not found")
                user_id = user.id

        except (JWTError, ValueError) as e:
            await websocket.send_text(json.dumps({"type": "error", "message": "Authentication failed"}))
            await websocket.close()
            return

        await websocket.send_text(json.dumps({"type": "connected", "message": "HANULUX AI connected"}))
        logger.info(f"Chat WebSocket connected for user #{user_id}")

        # Message loop
        while True:
            raw = await websocket.receive_text()

            if raw == "ping":
                await websocket.send_text(json.dumps({"type": "pong"}))
                continue

            data = json.loads(raw)
            message = data.get("message", "").strip()

            if not message:
                continue

            # Save user message
            async with async_session() as session:
                user_msg = ChatMessage(user_id=user_id, role="user", content=message)
                session.add(user_msg)
                await session.commit()
                await session.refresh(user_msg)

                await websocket.send_text(json.dumps({
                    "type": "user_message",
                    "id": user_msg.id,
                    "content": message,
                    "created_at": user_msg.created_at.isoformat(),
                }))

            # Build context
            async with async_session() as session:
                history_result = await session.execute(
                    select(ChatMessage)
                    .where(ChatMessage.user_id == user_id)
                    .order_by(ChatMessage.created_at.desc())
                    .limit(10)
                )
                history = list(reversed(history_result.scalars().all()))

            context_lines = []
            for msg in history:
                prefix = "User" if msg.role == "user" else "HANULUX AI"
                context_lines.append(f"{prefix}: {msg.content}")

            full_prompt = (
                f"Conversation so far:\n" + "\n".join(context_lines) +
                f"\n\nRespond to the user's latest message as HANULUX AI."
            )

            # Signal start of streaming
            await websocket.send_text(json.dumps({"type": "stream_start"}))

            # Generate AI response
            try:
                ai_content = await llm_service.generate(
                    prompt=full_prompt,
                    system_prompt=SYSTEM_PROMPT,
                    task_type="default",
                )
            except Exception as e:
                logger.error(f"Chat WS LLM error: {e}")
                ai_content = "I apologize, but I'm experiencing a temporary issue. Please try again."

            # Stream character-by-character (simulated streaming)
            chunk_size = 3  # characters per chunk for smooth effect
            for i in range(0, len(ai_content), chunk_size):
                chunk = ai_content[i:i + chunk_size]
                await websocket.send_text(json.dumps({
                    "type": "stream_chunk",
                    "content": chunk,
                }))
                await asyncio.sleep(0.015)  # ~15ms per chunk for natural typing speed

            # Save AI message and signal stream end
            async with async_session() as session:
                ai_msg = ChatMessage(user_id=user_id, role="assistant", content=ai_content)
                session.add(ai_msg)
                await session.commit()
                await session.refresh(ai_msg)

                await websocket.send_text(json.dumps({
                    "type": "stream_end",
                    "id": ai_msg.id,
                    "content": ai_content,
                    "created_at": ai_msg.created_at.isoformat(),
                }))

    except WebSocketDisconnect:
        logger.info(f"Chat WebSocket disconnected for user #{user_id}")
    except Exception as e:
        logger.error(f"Chat WebSocket error: {e}")
        try:
            await websocket.close()
        except Exception:
            pass
