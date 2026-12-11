import os
from typing import AsyncGenerator
from sqlalchemy import text
from sqlalchemy.pool import NullPool, AsyncAdaptedQueuePool
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase
from backend.core.config import get_settings
from backend.core.logging import logger

settings = get_settings()


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy 2.0 ORM models."""
    pass


# Global engine and sessionmaker
_engine: AsyncEngine | None = None
_session_factory: async_sessionmaker[AsyncSession] | None = None


def get_engine() -> AsyncEngine:
    global _engine
    if _engine is None:
        db_url = settings.async_database_url
        logger.info(f"Initializing SQLAlchemy async engine [backend={db_url.split('://')[0]}]")
        pool_class = NullPool if os.environ.get("PYTEST_CURRENT_TEST") else AsyncAdaptedQueuePool
        engine_kwargs = {
            "future": True,
            "pool_pre_ping": True,
            "poolclass": pool_class,
        }
        if pool_class is not NullPool:
            engine_kwargs["pool_size"] = 10
            engine_kwargs["max_overflow"] = 20

        _engine = create_async_engine(db_url, **engine_kwargs)
    return _engine


def get_session_factory() -> async_sessionmaker[AsyncSession]:
    global _session_factory
    if _session_factory is None:
        _session_factory = async_sessionmaker(
            bind=get_engine(),
            expire_on_commit=False,
            autoflush=False,
        )
    return _session_factory


def async_session_maker() -> AsyncSession:
    """Convenience helper returning a new async session from the session factory."""
    return get_session_factory()()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency that provides an async SQLAlchemy session per request."""
    factory = get_session_factory()
    async with factory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def check_database_connection() -> bool:
    """
    Check if the database engine can successfully execute a query.
    Gracefully returns False if the database is unreachable or offline in development.
    """
    try:
        engine = get_engine()
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
            return True
    except Exception as e:
        logger.warning(f"Database connection probe failed: {e}")
        return False


async def close_db() -> None:
    """Dispose of engine connections on application shutdown."""
    global _engine, _session_factory
    if _engine is not None:
        logger.info("Closing database engine connections...")
        await _engine.dispose()
        _engine = None
        _session_factory = None
