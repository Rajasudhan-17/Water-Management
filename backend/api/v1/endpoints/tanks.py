import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.schemas.tank import TankCreate, TankUpdate, TankResponse
from backend.services.tank_service import TankService

router = APIRouter(prefix="/tanks", tags=["Water Tanks"])


@router.get("", response_model=List[TankResponse])
async def list_tanks(
    block_id: Optional[uuid.UUID] = Query(None, description="Filter by Block UUID"),
    tank_type: Optional[str] = Query(None, description="Filter by type (overhead, sump, etc.)"),
    search: Optional[str] = Query(None, description="Search term"),
    db: AsyncSession = Depends(get_db),
):
    return await TankService.list_tanks(
        db=db, block_id=block_id, tank_type=tank_type, search=search
    )


@router.get("/{tank_id}", response_model=TankResponse)
async def get_tank(tank_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await TankService.get_tank_by_id(db=db, tank_id=tank_id)


@router.post("", response_model=TankResponse, status_code=status.HTTP_201_CREATED)
async def create_tank(payload: TankCreate, db: AsyncSession = Depends(get_db)):
    return await TankService.create_tank(db=db, payload=payload)


@router.put("/{tank_id}", response_model=TankResponse)
async def update_tank(
    tank_id: uuid.UUID, payload: TankUpdate, db: AsyncSession = Depends(get_db)
):
    return await TankService.update_tank(db=db, tank_id=tank_id, payload=payload)


@router.delete("/{tank_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_tank(tank_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    await TankService.delete_tank(db=db, tank_id=tank_id)
    return None
