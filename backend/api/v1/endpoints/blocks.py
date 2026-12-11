import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.schemas.campus import (
    BlockCreate,
    BlockUpdate,
    BlockResponse,
    BlockDetailResponse,
)
from backend.services.block_service import BlockService

router = APIRouter(prefix="/blocks", tags=["Campus Blocks"])


@router.get("", response_model=List[BlockResponse])
async def list_blocks(
    campus_id: Optional[uuid.UUID] = Query(None, description="Filter by campus UUID"),
    category: Optional[str] = Query(None, description="Filter by category (academic, residential, etc.)"),
    status: Optional[str] = Query(None, description="Filter by status (operational, standby)"),
    search: Optional[str] = Query(None, description="Search query string"),
    db: AsyncSession = Depends(get_db),
):
    return await BlockService.list_blocks(
        db=db, campus_id=campus_id, search=search, category=category, status=status
    )


@router.get("/{block_id}", response_model=BlockDetailResponse)
async def get_block(block_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    block = await BlockService.get_block_by_id(db=db, block_id=block_id)
    return {
        "id": block.id,
        "name": block.name,
        "code": block.code,
        "campus_id": block.campus_id,
        "category": block.category,
        "floors": block.floors,
        "occupancy_estimate": block.occupancy_estimate,
        "status": block.status,
        "description": block.description,
        "is_demo": block.is_demo,
        "tanks_count": len(block.tanks) if block.tanks else 0,
        "pumps_count": len(block.pumps) if block.pumps else 0,
        "meters_count": len(block.meters) if block.meters else 0,
        "sensors_count": len(block.sensor_devices) if block.sensor_devices else 0,
        "created_at": block.created_at,
        "updated_at": block.updated_at,
        "tanks": block.tanks or [],
        "pumps": block.pumps or [],
        "meters": block.meters or [],
        "sensor_devices": block.sensor_devices or [],
    }


@router.post("", response_model=BlockResponse, status_code=status.HTTP_201_CREATED)
async def create_block(payload: BlockCreate, db: AsyncSession = Depends(get_db)):
    block = await BlockService.create_block(db=db, payload=payload)
    return {
        "id": block.id,
        "name": block.name,
        "code": block.code,
        "campus_id": block.campus_id,
        "category": block.category,
        "floors": block.floors,
        "occupancy_estimate": block.occupancy_estimate,
        "status": block.status,
        "description": block.description,
        "is_demo": block.is_demo,
        "tanks_count": 0,
        "pumps_count": 0,
        "meters_count": 0,
        "sensors_count": 0,
        "created_at": block.created_at,
        "updated_at": block.updated_at,
    }


@router.put("/{block_id}", response_model=BlockResponse)
async def update_block(
    block_id: uuid.UUID, payload: BlockUpdate, db: AsyncSession = Depends(get_db)
):
    block = await BlockService.update_block(db=db, block_id=block_id, payload=payload)
    return {
        "id": block.id,
        "name": block.name,
        "code": block.code,
        "campus_id": block.campus_id,
        "category": block.category,
        "floors": block.floors,
        "occupancy_estimate": block.occupancy_estimate,
        "status": block.status,
        "description": block.description,
        "is_demo": block.is_demo,
        "tanks_count": len(block.tanks) if block.tanks else 0,
        "pumps_count": len(block.pumps) if block.pumps else 0,
        "meters_count": len(block.meters) if block.meters else 0,
        "sensors_count": len(block.sensor_devices) if block.sensor_devices else 0,
        "created_at": block.created_at,
        "updated_at": block.updated_at,
    }


@router.delete("/{block_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_block(block_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    await BlockService.delete_block(db=db, block_id=block_id)
    return None
