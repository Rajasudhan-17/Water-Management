import uuid
from typing import List, Optional
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from backend.models.campus import Block, Campus
from backend.schemas.campus import BlockCreate, BlockUpdate
from backend.core.errors import AppException, ResourceNotFoundError


class BlockService:
    @staticmethod
    async def list_blocks(
        db: AsyncSession,
        campus_id: Optional[uuid.UUID] = None,
        search: Optional[str] = None,
        category: Optional[str] = None,
        status: Optional[str] = None,
    ) -> List[dict]:
        stmt = select(Block)

        if campus_id:
            stmt = stmt.where(Block.campus_id == campus_id)

        if category:
            stmt = stmt.where(Block.category == category)

        if status:
            stmt = stmt.where(Block.status == status)

        if search:
            search_term = f"%{search}%"
            stmt = stmt.where(
                or_(
                    Block.name.ilike(search_term),
                    Block.code.ilike(search_term),
                    Block.description.ilike(search_term),
                )
            )

        stmt = stmt.order_by(Block.name.asc())
        result = await db.execute(stmt)
        blocks = result.scalars().all()

        output = []
        for b in blocks:
            b_dict = {
                "id": b.id,
                "name": b.name,
                "code": b.code,
                "campus_id": b.campus_id,
                "category": b.category,
                "floors": b.floors,
                "occupancy_estimate": b.occupancy_estimate,
                "status": b.status,
                "description": b.description,
                "is_demo": b.is_demo,
                "tanks_count": len(b.tanks) if b.tanks else 0,
                "pumps_count": len(b.pumps) if b.pumps else 0,
                "meters_count": len(b.meters) if b.meters else 0,
                "sensors_count": len(b.sensor_devices) if b.sensor_devices else 0,
                "created_at": b.created_at,
                "updated_at": b.updated_at,
            }
            output.append(b_dict)
        return output

    @staticmethod
    async def get_block_by_id(db: AsyncSession, block_id: uuid.UUID) -> Block:
        stmt = select(Block).where(Block.id == block_id)
        result = await db.execute(stmt)
        block = result.scalar_one_or_none()
        if not block:
            raise ResourceNotFoundError("Block", block_id)
        return block

    @staticmethod
    async def create_block(db: AsyncSession, payload: BlockCreate) -> Block:
        # Check code uniqueness
        stmt = select(Block).where(Block.code == payload.code)
        res = await db.execute(stmt)
        if res.scalar_one_or_none():
            raise AppException(f"Block with code '{payload.code}' already exists.", status_code=400, error_code="DUPLICATE_CODE")

        # Verify campus exists, or attach to default campus if needed
        if not payload.campus_id:
            first_camp = (await db.execute(select(Campus).limit(1))).scalar_one_or_none()
            if not first_camp:
                raise AppException("Cannot create block: no campus found in database.", status_code=400, error_code="CAMPUS_REQUIRED")
            payload.campus_id = first_camp.id
        else:
            camp_stmt = select(Campus).where(Campus.id == payload.campus_id)
            camp_res = await db.execute(camp_stmt)
            campus = camp_res.scalar_one_or_none()
            if not campus:
                first_camp = (await db.execute(select(Campus).limit(1))).scalar_one_or_none()
                if not first_camp:
                    raise AppException("Cannot create block: no campus found in database.", status_code=400, error_code="CAMPUS_REQUIRED")
                payload.campus_id = first_camp.id

        block = Block(
            name=payload.name,
            code=payload.code.upper(),
            campus_id=payload.campus_id,
            category=payload.category,
            floors=payload.floors,
            occupancy_estimate=payload.occupancy_estimate,
            status=payload.status,
            description=payload.description,
            is_demo=payload.is_demo,
        )
        db.add(block)
        await db.commit()
        await db.refresh(block)
        return block

    @staticmethod
    async def update_block(db: AsyncSession, block_id: uuid.UUID, payload: BlockUpdate) -> Block:
        block = await BlockService.get_block_by_id(db, block_id)

        update_data = payload.model_dump(exclude_unset=True)
        if "code" in update_data and update_data["code"]:
            update_data["code"] = update_data["code"].upper()
            if update_data["code"] != block.code:
                # Check uniqueness
                stmt = select(Block).where(Block.code == update_data["code"])
                if (await db.execute(stmt)).scalar_one_or_none():
                    raise AppException(f"Block code '{update_data['code']}' is already in use.", status_code=400, error_code="DUPLICATE_CODE")

        for key, val in update_data.items():
            setattr(block, key, val)

        await db.commit()
        await db.refresh(block)
        return block

    @staticmethod
    async def delete_block(db: AsyncSession, block_id: uuid.UUID) -> bool:
        block = await BlockService.get_block_by_id(db, block_id)
        await db.delete(block)
        await db.commit()
        return True
