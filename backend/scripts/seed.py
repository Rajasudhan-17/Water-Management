"""
CLI script to seed demo campus blocks and water infrastructure assets.
Usage: python -m backend.scripts.seed
"""
import asyncio
from backend.database.session import get_session_factory, close_db
from backend.services.seed_service import seed_demo_data
from backend.core.logging import setup_logging


async def main():
    setup_logging(debug=True)
    factory = get_session_factory()
    async with factory() as session:
        result = await seed_demo_data(session)
        print("\n" + "=" * 50)
        print("SEEDING COMPLETED SUCCESSFULLY:")
        for k, v in result.items():
            print(f"  {k}: {v}")
        print("=" * 50)
    await close_db()


if __name__ == "__main__":
    asyncio.run(main())
