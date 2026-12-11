import uuid
from typing import List, Optional
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from backend.models.infrastructure import Tank
from backend.models.campus import Block
from backend.schemas.tank import TankCreate, TankUpdate
from backend.core.errors import AppException, ResourceNotFoundError


class TankService:
    @staticmethod
    async def list_tanks(
        db: AsyncSession,
        block_id: Optional[uuid.UUID] = None,
        tank_type: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[dict]:
        stmt = select(Tank).join(Block, Tank.block_id == Block.id)

        if block_id:
            stmt = stmt.where(Tank.block_id == block_id)

        if tank_type:
            stmt = stmt.where(Tank.tank_type == tank_type)

        if search:
            search_term = f"%{search}%"
            stmt = stmt.where(
                or_(
                    Tank.name.ilike(search_term),
                    Block.name.ilike(search_term),
                    Block.code.ilike(search_term),
                )
            )

        stmt = stmt.order_by(Tank.name.asc())
        result = await db.execute(stmt)
        tanks = result.scalars().all()

        output = []
        for t in tanks:
            t_dict = {
                "id": t.id,
                "name": t.name,
                "tank_type": t.tank_type,
                "capacity_liters": t.capacity_liters,
                "current_volume_liters": t.current_volume_liters,
                "current_level_pct": t.current_level_pct,
                "min_threshold_pct": t.min_threshold_pct,
                "overflow_threshold_pct": t.overflow_threshold_pct,
                "block_id": t.block_id,
                "block_name": t.block.name if t.block else None,
                "block_code": t.block.code if t.block else None,
                "is_operational": t.is_operational,
                "is_demo": t.is_demo,
                "created_at": t.created_at,
                "updated_at": t.updated_at,
            }
            output.append(t_dict)
        return output

    @staticmethod
    async def get_tank_by_id(db: AsyncSession, tank_id: uuid.UUID) -> dict:
        stmt = select(Tank).where(Tank.id == tank_id)
        result = await db.execute(stmt)
        tank = result.scalar_one_or_none()
        if not tank:
            raise ResourceNotFoundError("Tank", tank_id)

        return {
            "id": tank.id,
            "name": tank.name,
            "tank_type": tank.tank_type,
            "capacity_liters": tank.capacity_liters,
            "current_volume_liters": tank.current_volume_liters,
            "current_level_pct": tank.current_level_pct,
            "min_threshold_pct": tank.min_threshold_pct,
            "overflow_threshold_pct": tank.overflow_threshold_pct,
            "block_id": tank.block_id,
            "block_name": tank.block.name if tank.block else None,
            "block_code": tank.block.code if tank.block else None,
            "is_operational": tank.is_operational,
            "is_demo": tank.is_demo,
            "created_at": tank.created_at,
            "updated_at": tank.updated_at,
        }

    @staticmethod
    async def create_tank(db: AsyncSession, payload: TankCreate) -> dict:
        # Check block exists
        block_stmt = select(Block).where(Block.id == payload.block_id)
        block = (await db.execute(block_stmt)).scalar_one_or_none()
        if not block:
            raise AppException(f"Block with ID {payload.block_id} not found.", status_code=400, error_code="BLOCK_NOT_FOUND")

        # Auto-compute level pct if volume is provided and level is 0
        current_level = payload.current_level_pct
        if payload.capacity_liters > 0 and payload.current_volume_liters > 0 and current_level == 0.0:
            current_level = round((payload.current_volume_liters / payload.capacity_liters) * 100, 1)

        tank = Tank(
            name=payload.name,
            tank_type=payload.tank_type,
            capacity_liters=payload.capacity_liters,
            current_volume_liters=payload.current_volume_liters,
            current_level_pct=current_level,
            min_threshold_pct=payload.min_threshold_pct,
            overflow_threshold_pct=payload.overflow_threshold_pct,
            block_id=payload.block_id,
            is_operational=payload.is_operational,
            is_demo=payload.is_demo,
        )
        db.add(tank)
        await db.commit()
        await db.refresh(tank)
        return await TankService.get_tank_by_id(db, tank.id)

    @staticmethod
    async def update_tank(db: AsyncSession, tank_id: uuid.UUID, payload: TankUpdate) -> dict:
        stmt = select(Tank).where(Tank.id == tank_id)
        tank = (await db.execute(stmt)).scalar_one_or_none()
        if not tank:
            raise ResourceNotFoundError("Tank", tank_id)

        update_data = payload.model_dump(exclude_unset=True)

        if "block_id" in update_data and update_data["block_id"]:
            block = (await db.execute(select(Block).where(Block.id == update_data["block_id"]))).scalar_one_or_none()
            if not block:
                raise AppException(f"Block with ID {update_data['block_id']} not found.", status_code=400, error_code="BLOCK_NOT_FOUND")

        for key, val in update_data.items():
            setattr(tank, key, val)

        # Re-calc level percentage if volume or capacity updated
        if tank.capacity_liters > 0:
            tank.current_level_pct = round((tank.current_volume_liters / tank.capacity_liters) * 100, 1)

        await db.commit()
        await db.refresh(tank)
        return await TankService.get_tank_by_id(db, tank.id)

    @staticmethod
    async def delete_tank(db: AsyncSession, tank_id: uuid.UUID) -> bool:
        stmt = select(Tank).where(Tank.id == tank_id)
        tank = (await db.execute(stmt)).scalar_one_or_none()
        if not tank:
            raise ResourceNotFoundError("Tank", tank_id)
        await db.delete(tank)
        await db.commit()
        return True
