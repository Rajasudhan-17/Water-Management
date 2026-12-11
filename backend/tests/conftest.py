import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from backend.main import app
from backend.database.session import get_engine, Base, get_session_factory
from backend.services.seed_service import seed_demo_data


@pytest_asyncio.fixture(autouse=True)
async def setup_test_database():
    """Ensure all SQLAlchemy 2.0 tables are created and demo data seeded before tests run."""
    try:
        engine = get_engine()
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

        session_factory = get_session_factory()
        async with session_factory() as session:
            await seed_demo_data(session)
    except Exception:
        pass

    yield


@pytest_asyncio.fixture
async def async_client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client
