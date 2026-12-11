import uuid
from typing import List, Optional
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from backend.models.infrastructure import Pump, Tank
from backend.models.campus import Block
from backend.schemas.pump import PumpCreate, PumpUpdate
from backend.core.errors import AppException, ResourceNotFoundError


class PumpService:
    @staticmethod
    async def list_pumps(
        db: AsyncSession,
        block_id: Optional[uuid.UUID] = None,
        pump_type: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[dict]:
        stmt = select(Pump).join(Block, Pump.block_id == Block.id)

        if block_id:
            stmt = stmt.where(Pump.block_id == block_id)

        if pump_type:
            stmt = stmt.where(Pump.pump_type == pump_type)

        if status:
            stmt = stmt.where(Pump.status == status)

        if search:
            search_term = f"%{search}%"
            stmt = stmt.where(
                or_(
                    Pump.name.ilike(search_term),
                    Block.name.ilike(search_term),
                    Block.code.ilike(search_term),
                )
            )

        stmt = stmt.order_by(Pump.name.asc())
        result = await db.execute(stmt)
        pumps = result.scalars().all()

        output = []
        for p in pumps:
            p_dict = {
                "id": p.id,
                "name": p.name,
                "pump_type": p.pump_type,
                "rated_flow_lpm": p.rated_flow_lpm,
                "power_kw": p.power_kw,
                "status": p.status,
                "is_auto_mode": p.is_auto_mode,
                "block_id": p.block_id,
                "block_name": p.block.name if p.block else None,
                "block_code": p.block.code if p.block else None,
                "source_tank_id": p.source_tank_id,
                "source_tank_name": p.source_tank.name if p.source_tank else None,
                "destination_tank_id": p.destination_tank_id,
                "destination_tank_name": p.destination_tank.name if p.destination_tank else None,
                "is_demo": p.is_demo,
                "created_at": p.created_at,
                "updated_at": p.updated_at,
            }
            output.append(p_dict)
        return output

    @staticmethod
    async def get_pump_by_id(db: AsyncSession, pump_id: uuid.UUID) -> dict:
        stmt = select(Pump).where(Pump.id == pump_id)
        result = await db.execute(stmt)
        p = result.scalar_one_or_none()
        if not p:
            raise ResourceNotFoundError("Pump", pump_id)

        return {
            "id": p.id,
            "name": p.name,
            "pump_type": p.pump_type,
            "rated_flow_lpm": p.rated_flow_lpm,
            "power_kw": p.power_kw,
            "status": p.status,
            "is_auto_mode": p.is_auto_mode,
            "block_id": p.block_id,
            "block_name": p.block.name if p.block else None,
            "block_code": p.block.code if p.block else None,
            "source_tank_id": p.source_tank_id,
            "source_tank_name": p.source_tank.name if p.source_tank else None,
            "destination_tank_id": p.destination_tank_id,
            "destination_tank_name": p.destination_tank.name if p.destination_tank else None,
            "is_demo": p.is_demo,
            "created_at": p.created_at,
            "updated_at": p.updated_at,
        }

    @staticmethod
    async def create_pump(db: AsyncSession, payload: PumpCreate) -> dict:
        block = (await db.execute(select(Block).where(Block.id == payload.block_id))).scalar_one_or_none()
        if not block:
            raise AppException(f"Block with ID {payload.block_id} not found.", status_code=400, error_code="BLOCK_NOT_FOUND")

        pump = Pump(
            name=payload.name,
            pump_type=payload.pump_type,
            rated_flow_lpm=payload.rated_flow_lpm,
            power_kw=payload.power_kw,
            status=payload.status,
            is_auto_mode=payload.is_auto_mode,
            block_id=payload.block_id,
            source_tank_id=payload.source_tank_id,
            destination_tank_id=payload.destination_tank_id,
            is_demo=payload.is_demo,
        )
        db.add(pump)
        await db.commit()
        await db.refresh(pump)
        return await PumpService.get_pump_by_id(db, pump.id)

    @staticmethod
    async def update_pump(db: AsyncSession, pump_id: uuid.UUID, payload: PumpUpdate) -> dict:
        stmt = select(Pump).where(Pump.id == pump_id)
        pump = (await db.execute(stmt)).scalar_one_or_none()
        if not pump:
            raise ResourceNotFoundError("Pump", pump_id)

        update_data = payload.model_dump(exclude_unset=True)
        for key, val in update_data.items():
            setattr(pump, key, val)

        await db.commit()
        await db.refresh(pump)
        return await PumpService.get_pump_by_id(db, pump.id)

    @staticmethod
    async def delete_pump(db: AsyncSession, pump_id: uuid.UUID) -> bool:
        stmt = select(Pump).where(Pump.id == pump_id)
        pump = (await db.execute(stmt)).scalar_one_or_none()
        if not pump:
            raise ResourceNotFoundError("Pump", pump_id)
        await db.delete(pump)
        await db.commit()
        return True
