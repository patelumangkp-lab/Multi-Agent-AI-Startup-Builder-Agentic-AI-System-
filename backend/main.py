"""
AGI Multi-Agent Startup Builder — FastAPI Application Entry Point.
"""

import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

# Load environment variables FIRST
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(env_path, override=True)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database.db import init_db
from api.routes import router
from api.chat_routes import router as chat_router
from auth.routes import router as auth_router
from services.llm_service import llm_service
from services.search_service import search_service
from services.cache_service import cache_service
from utils.logger import get_logger
from middleware.rate_limit import setup_rate_limiting

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: startup and shutdown handlers."""
    logger.info("AGI Startup Builder - Initializing...")

    # Initialize database
    await init_db()
    logger.info("Database initialized")

    # Initialize cache
    await cache_service.init()
    logger.info("Cache service ready")

    logger.info("Application ready!")
    yield

    # Cleanup
    logger.info("Shutting down services...")
    await llm_service.close()
    await search_service.close()
    await cache_service.close()
    logger.info("Services shut down")


# ─── Create FastAPI app ─────────────────────────────────────────────────

app = FastAPI(
    title="AGI Multi-Agent Startup Builder",
    description="AI-powered startup incubator with multi-agent collaboration",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup rate limiting
setup_rate_limiting(app)

# Mount API routes
app.include_router(auth_router, prefix="/api")
app.include_router(chat_router, prefix="/api")
app.include_router(router, prefix="/api")

# Root health check
@app.get("/")
async def root():
    return {
        "name": "AGI Multi-Agent Startup Builder",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }

@app.get("/api/debug-llm")
async def debug_llm():
    try:
        # Check env vars
        keys = {
            "groq": bool(os.getenv("GROQ_API_KEY")),
            "gemini": bool(os.getenv("GEMINI_API_KEY")),
            "openrouter": bool(os.getenv("OPENROUTER_API_KEY")),
        }
        res = await llm_service.generate("Say hello", task_type="analysis")
        return {"keys": keys, "result": res}
    except Exception as e:
        return {"error": str(e)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=True,
    )
