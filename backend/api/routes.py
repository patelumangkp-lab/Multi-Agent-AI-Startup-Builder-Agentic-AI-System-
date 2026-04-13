"""
FastAPI routes for the AGI Startup Builder platform.
Handles startup generation, report retrieval, and WebSocket streaming.
"""

import asyncio
import json
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from database.db import async_session
from database.models import Startup, AgentOutput, Report, User
from auth.security import get_current_user, get_optional_user
from graph.startup_graph import run_startup_workflow, continue_startup_workflow, progress_manager
from services.cache_service import cache_service
from services.export_service import generate_pdf, generate_docx
from utils.logger import get_logger

from sqlalchemy import select

logger = get_logger(__name__)
router = APIRouter()


# ─── Request / Response Models ───────────────────────────────────────────

class StartupRequest(BaseModel):
    idea: str = Field(..., min_length=10, description="Startup idea description")
    market: str = Field(..., min_length=2, description="Target market")
    budget: str = Field(..., description="Budget amount")
    country: Optional[str] = Field(None, description="Target country for market research (e.g., India, USA). Leave empty for global analysis.")


class StartupResponse(BaseModel):
    startup_id: int
    status: str
    message: str


# ─── Active workflow tasks ───────────────────────────────────────────────
_active_tasks: dict = {}


# ─── Endpoints ───────────────────────────────────────────────────────────

@router.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@router.post("/generate-startup", response_model=StartupResponse)
async def generate_startup(
    request: StartupRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Start a new startup analysis. Returns immediately with startup_id
    while the workflow runs in the background.
    """
    # Save startup to database
    async with async_session() as session:
        startup = Startup(
            idea=request.idea,
            market=request.market,
            budget=request.budget,
            country=request.country or None,
            status="processing",
            user_id=current_user.id
        )
        session.add(startup)
        await session.commit()
        await session.refresh(startup)
        startup_id = startup.id

    logger.info(f"Created startup #{startup_id}: {request.idea[:50]}...")

    # Run workflow in background
    async def run_workflow():
        try:
            report = await run_startup_workflow(
                request.idea, request.market, request.budget, startup_id,
                country=request.country or ""
            )

            # Save results to database
            async with async_session() as session:
                # Update startup status
                result = await session.execute(
                    select(Startup).where(Startup.id == startup_id)
                )
                startup = result.scalar_one_or_none()
                if startup:
                    startup.status = "completed" if "error" not in report else "failed"

                # Save report
                if "error" not in report:
                    db_report = Report(
                        startup_id=startup_id,
                        market_research=report.get("market_research", ""),
                        product_plan=report.get("product_plan", ""),
                        tech_architecture=report.get("tech_architecture", ""),
                        marketing_plan=report.get("marketing_plan", ""),
                        finance_plan=report.get("finance_plan", ""),
                        legal_compliance=report.get("legal_compliance", ""),
                        score=report.get("score", 0),
                        score_breakdown=report.get("score_breakdown", {}),
                        executive_summary=report.get("executive_summary", ""),
                    )
                    session.add(db_report)

                await session.commit()

            logger.info(f"Workflow completed and saved for startup #{startup_id}")
        except Exception as e:
            logger.error(f"Background workflow error for #{startup_id}: {e}")
            async with async_session() as session:
                result = await session.execute(
                    select(Startup).where(Startup.id == startup_id)
                )
                startup = result.scalar_one_or_none()
                if startup:
                    startup.status = "failed"
                    await session.commit()
        finally:
            _active_tasks.pop(startup_id, None)

    task = asyncio.create_task(run_workflow())
    _active_tasks[startup_id] = task

    return StartupResponse(
        startup_id=startup_id,
        status="processing",
        message="Startup analysis started. Connect to WebSocket for real-time updates.",
    )


@router.post("/startup/{startup_id}/continue")
async def continue_startup(
    startup_id: int,
    current_user: User = Depends(get_current_user)
):
    """Resume a paused workflow after human-in-the-loop approval."""
    async with async_session() as session:
        result = await session.execute(
            select(Startup).where(Startup.id == startup_id, Startup.user_id == current_user.id)
        )
        startup = result.scalar_one_or_none()
        if not startup:
            raise HTTPException(status_code=404, detail="Startup not found or unauthorized")
            
    # Run resume in background task
    import asyncio
    asyncio.create_task(continue_startup_workflow(startup_id))
    return {"status": "resumed", "startup_id": startup_id}

@router.get("/startup-report/{startup_id}")
async def get_startup_report(
    startup_id: int,
    optional_user: User = Depends(get_optional_user)
):
    """Get the complete startup report."""
    # Check cache first
    cached = await cache_service.get_json(f"report:{startup_id}")
    if cached:
        return cached

    # Fetch from database
    async with async_session() as session:
        result = await session.execute(
            select(Report).where(Report.startup_id == startup_id)
        )
        report = result.scalar_one_or_none()

        if not report:
            # Check if startup exists and is still processing
            startup_result = await session.execute(
                select(Startup).where(Startup.id == startup_id)
            )
            startup = startup_result.scalar_one_or_none()
            if startup and startup.status == "processing":
                return {"status": "processing", "message": "Report is still being generated"}
            raise HTTPException(status_code=404, detail="Report not found")

        # Also fetch the startup details
        startup_result = await session.execute(
            select(Startup).where(Startup.id == startup_id)
        )
        startup = startup_result.scalar_one_or_none()

        report_data = report.to_dict()
        if startup:
            report_data["idea"] = startup.idea
            report_data["market"] = startup.market
            report_data["budget"] = startup.budget
            report_data["country"] = startup.country or "Global"

        # Cache for next time
        await cache_service.set_json(f"report:{startup_id}", report_data, ttl=7200)
        return report_data


@router.get("/startup-report/{startup_id}/export/pdf")
async def export_report_pdf(
    startup_id: int,
    optional_user: User = Depends(get_optional_user)
):
    """Export the startup report as a downloadable PDF file."""
    # Get report data (reuse the same logic)
    report_data = await _get_report_data(startup_id)

    try:
        pdf_buffer = generate_pdf(report_data)
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="startup_report_{startup_id}.pdf"'
            },
        )
    except Exception as e:
        logger.error(f"PDF generation failed for startup #{startup_id}: {e}")
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")


@router.get("/startup-report/{startup_id}/export/docx")
async def export_report_docx(
    startup_id: int,
    optional_user: User = Depends(get_optional_user)
):
    """Export the startup report as a downloadable DOCX file."""
    report_data = await _get_report_data(startup_id)

    try:
        docx_buffer = generate_docx(report_data)
        return StreamingResponse(
            docx_buffer,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={
                "Content-Disposition": f'attachment; filename="startup_report_{startup_id}.docx"'
            },
        )
    except Exception as e:
        logger.error(f"DOCX generation failed for startup #{startup_id}: {e}")
        raise HTTPException(status_code=500, detail=f"DOCX generation failed: {str(e)}")


async def _get_report_data(startup_id: int) -> dict:
    """Helper to fetch report data for export. Reuses cache + DB logic."""
    # Check cache first
    cached = await cache_service.get_json(f"report:{startup_id}")
    if cached:
        return cached

    # Fetch from database
    async with async_session() as session:
        result = await session.execute(
            select(Report).where(Report.startup_id == startup_id)
        )
        report = result.scalar_one_or_none()
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")

        startup_result = await session.execute(
            select(Startup).where(Startup.id == startup_id)
        )
        startup = startup_result.scalar_one_or_none()

        report_data = report.to_dict()
        if startup:
            report_data["idea"] = startup.idea
            report_data["market"] = startup.market
            report_data["budget"] = startup.budget
            report_data["country"] = startup.country or "Global"

        return report_data


@router.get("/startup-analytics/{startup_id}")
async def get_startup_analytics(startup_id: int):
    """Get analytics data for charts visualization."""
    async with async_session() as session:
        result = await session.execute(
            select(Report).where(Report.startup_id == startup_id)
        )
        report = result.scalar_one_or_none()

        if not report:
            raise HTTPException(status_code=404, detail="Analytics not available")

        # Generate chart-ready analytics data
        score_breakdown = report.score_breakdown or {}
        
        return {
            "startup_id": startup_id,
            "overall_score": report.score,
            "score_breakdown": score_breakdown,
            "radar_data": {
                "labels": list(score_breakdown.keys()) if score_breakdown else [
                    "Market Opportunity", "Product Viability",
                    "Technical Feasibility", "Business Model", "Team Readiness"
                ],
                "values": list(score_breakdown.values()) if score_breakdown else [70, 65, 70, 60, 60],
            },
            "revenue_projection": {
                "labels": ["Month 1", "Month 3", "Month 6", "Month 9", "Month 12",
                           "Year 2", "Year 3"],
                "values": [0, 5000, 25000, 75000, 150000, 500000, 1200000],
            },
            "customer_growth": {
                "labels": ["Month 1", "Month 3", "Month 6", "Month 9", "Month 12"],
                "values": [10, 100, 500, 2000, 5000],
            },
            "budget_allocation": {
                "labels": ["Product Dev", "Marketing", "Operations", "Hiring", "Reserve"],
                "values": [40, 25, 15, 10, 10],
            },
            "market_segments": {
                "labels": ["Primary", "Secondary", "Tertiary"],
                "values": [55, 30, 15],
            },
        }


@router.get("/startups")
async def list_startups(optional_user: User = Depends(get_optional_user)):
    """List all startups."""
    async with async_session() as session:
        query = select(Startup)
        if optional_user:
            query = query.where(Startup.user_id == optional_user.id)
            
        result = await session.execute(
            query.order_by(Startup.created_at.desc()).limit(50)
        )
        startups = result.scalars().all()
        return [s.to_dict() for s in startups]


@router.get("/startup/{startup_id}")
async def get_startup(startup_id: int):
    """Get a single startup details."""
    async with async_session() as session:
        result = await session.execute(
            select(Startup).where(Startup.id == startup_id)
        )
        startup = result.scalar_one_or_none()
        if not startup:
            raise HTTPException(status_code=404, detail="Startup not found")
        return startup.to_dict()


@router.delete("/startup/{startup_id}")
async def delete_startup(
    startup_id: int,
    current_user: User = Depends(get_current_user)
):
    """Delete a startup and all its associated data."""
    async with async_session() as session:
        result = await session.execute(
            select(Startup).where(Startup.id == startup_id, Startup.user_id == current_user.id)
        )
        startup = result.scalar_one_or_none()
        if not startup:
            raise HTTPException(status_code=404, detail="Startup not found")
        
        await session.delete(startup)
        await session.commit()
        return {"status": "success", "message": f"Startup #{startup_id} deleted"}


@router.get("/startups/search")
async def search_startups(q: str):
    """Search startups by idea or market."""
    async with async_session() as session:
        result = await session.execute(
            select(Startup).where(
                (Startup.idea.ilike(f"%{q}%")) | (Startup.market.ilike(f"%{q}%"))
            ).order_by(Startup.created_at.desc()).limit(20)
        )
        startups = result.scalars().all()
        return [s.to_dict() for s in startups]


@router.get("/startup-comparison/{id1}/{id2}")
async def compare_startups(id1: int, id2: int):
    """Compare two completed startups."""
    async with async_session() as session:
        result1 = await session.execute(select(Report).where(Report.startup_id == id1))
        report1 = result1.scalar_one_or_none()
        
        result2 = await session.execute(select(Report).where(Report.startup_id == id2))
        report2 = result2.scalar_one_or_none()
        
        if not report1 or not report2:
            raise HTTPException(status_code=404, detail="One or both reports not found")
        
        return {
            "startup1": {
                "id": report1.startup_id,
                "score": report1.score,
                "score_breakdown": report1.score_breakdown
            },
            "startup2": {
                "id": report2.startup_id,
                "score": report2.score,
                "score_breakdown": report2.score_breakdown
            }
        }


@router.get("/system-stats")
async def get_system_stats():
    """Get overall system statistics."""
    async with async_session() as session:
        from sqlalchemy import func
        
        # Total startups
        total_result = await session.execute(select(func.count(Startup.id)))
        total = total_result.scalar() or 0
        
        # Completed startups
        completed_result = await session.execute(
            select(func.count(Startup.id)).where(Startup.status == "completed")
        )
        completed = completed_result.scalar() or 0
        
        # Average score
        score_result = await session.execute(select(func.avg(Report.score)))
        avg_score = score_result.scalar() or 0
        
        return {
            "total_startups": total,
            "completed_startups": completed,
            "success_rate": round((completed / total * 100) if total > 0 else 0, 1),
            "average_score": round(avg_score, 1),
            "active_tasks": len(_active_tasks)
        }


# ─── WebSocket ───────────────────────────────────────────────────────────

@router.websocket("/ws/{startup_id}")
async def websocket_endpoint(websocket: WebSocket, startup_id: int):
    """WebSocket endpoint for real-time agent progress updates."""
    await websocket.accept()
    progress_manager.register(startup_id, websocket)
    logger.info(f"WebSocket connected for startup #{startup_id}")

    try:
        while True:
            # Keep connection alive, receive client pings
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text(json.dumps({"type": "pong"}))
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for startup #{startup_id}")
    finally:
        progress_manager.unregister(startup_id, websocket)
