from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.database.session import get_db
from backend.services.seed_service import seed_demo_data

router = APIRouter(prefix="/seed", tags=["Demo Data Seeding"])


@router.post("/demo", status_code=status.HTTP_200_OK)
async def seed_demo(db: AsyncSession = Depends(get_db)):
    """
    Idempotently seeds the 10 configurable demo campus blocks along with
    associated tanks, pumps, meters, sensors, and pipelines.
    """
    return await seed_demo_data(db)
