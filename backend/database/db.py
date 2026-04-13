"""
Database connection and session management.
Supports PostgreSQL (production) with SQLite fallback (local dev).
"""

import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from utils.logger import get_logger

logger = get_logger(__name__)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy models."""
    pass


def get_database_url() -> str:
    """Determine the database URL based on environment configuration."""
    db_url = os.getenv("DATABASE_URL")
    if db_url:
        # Convert postgres:// to postgresql+asyncpg:// for async support
        if db_url.startswith("postgres://"):
            db_url = db_url.replace("postgres://", "postgresql+asyncpg://", 1)
        elif db_url.startswith("postgresql://"):
            db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)
        logger.info("Using PostgreSQL database")
        return db_url
    
    # Fallback to SQLite for local development
    logger.info("No DATABASE_URL set — using SQLite fallback")
    return "sqlite+aiosqlite:///./agi_startup.db"


DATABASE_URL = get_database_url()

# --- Mock Session for Environments without Greenlet ---
class MockSession:
    def __init__(self, *args, **kwargs):
        self.items = []

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        pass

    def add(self, instance):
        if not hasattr(instance, 'id') or instance.id is None:
            instance.id = 1
        self.items.append(instance)

    async def commit(self):
        pass

    async def rollback(self):
        pass

    async def refresh(self, instance):
        pass

    async def execute(self, statement):
        class MockResult:
            def scalar_one_or_none(self):
                return None
            def scalars(self):
                class MockScalars:
                    def all(self):
                        return []
                return MockScalars()
        return MockResult()

    async def close(self):
        pass

def get_async_session():
    try:
        import greenlet
        from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
        engine = create_async_engine(
            DATABASE_URL,
            echo=False,
            pool_pre_ping=True,
            **({"pool_size": 10, "max_overflow": 20} if "postgresql" in DATABASE_URL else {})
        )
        return async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    except (ImportError, ValueError):
        logger.warning("Using MockSession due to greenlet failure")
        return MockSession

async_session = get_async_session()


async def init_db():
    """Create all tables on startup (no-op for mock)."""
    try:
        import greenlet
        from sqlalchemy.ext.asyncio import create_async_engine
        engine = create_async_engine(DATABASE_URL)
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables created successfully")
    except ImportError:
        logger.info("Skipping database initialization (using MockSession)")
    except Exception as e:
        logger.warning(f"Database init failed ({e}), will use MockSession fallback")
        # Re-initialize async_session with mock to avoid future connection errors
        global async_session
        async_session = MockSession


async def get_session() -> AsyncSession:
    """Dependency to get a database session."""
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
