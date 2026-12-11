import uuid
from typing import List, Optional
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from backend.models.telemetry import WaterMeter, SensorDevice
from backend.models.infrastructure import Tank
from backend.models.campus import Block
from backend.schemas.device import (
    WaterMeterCreate,
    WaterMeterUpdate,
    SensorDeviceCreate,
    SensorDeviceUpdate,
)
from backend.core.errors import AppException, ResourceNotFoundError


class DeviceService:
    # --- Water Meters ---
    @staticmethod
    async def list_meters(
        db: AsyncSession,
        block_id: Optional[uuid.UUID] = None,
        meter_type: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[dict]:
        stmt = select(WaterMeter).join(Block, WaterMeter.block_id == Block.id)

        if block_id:
            stmt = stmt.where(WaterMeter.block_id == block_id)
        if meter_type:
            stmt = stmt.where(WaterMeter.meter_type == meter_type)
        if search:
            search_term = f"%{search}%"
            stmt = stmt.where(
                or_(
                    WaterMeter.meter_number.ilike(search_term),
                    WaterMeter.location_tag.ilike(search_term),
                    Block.name.ilike(search_term),
                )
            )

        stmt = stmt.order_by(WaterMeter.meter_number.asc())
        result = await db.execute(stmt)
        meters = result.scalars().all()

        return [
            {
                "id": m.id,
                "meter_number": m.meter_number,
                "block_id": m.block_id,
                "block_name": m.block.name if m.block else None,
                "block_code": m.block.code if m.block else None,
                "meter_type": m.meter_type,
                "location_tag": m.location_tag,
                "current_flow_rate_lpm": m.current_flow_rate_lpm,
                "totalizer_m3": m.totalizer_m3,
                "is_active": m.is_active,
                "is_demo": m.is_demo,
                "created_at": m.created_at,
                "updated_at": m.updated_at,
            }
            for m in meters
        ]

    @staticmethod
    async def get_meter_by_id(db: AsyncSession, meter_id: uuid.UUID) -> dict:
        stmt = select(WaterMeter).where(WaterMeter.id == meter_id)
        m = (await db.execute(stmt)).scalar_one_or_none()
        if not m:
            raise ResourceNotFoundError("WaterMeter", meter_id)

        return {
            "id": m.id,
            "meter_number": m.meter_number,
            "block_id": m.block_id,
            "block_name": m.block.name if m.block else None,
            "block_code": m.block.code if m.block else None,
            "meter_type": m.meter_type,
            "location_tag": m.location_tag,
            "current_flow_rate_lpm": m.current_flow_rate_lpm,
            "totalizer_m3": m.totalizer_m3,
            "is_active": m.is_active,
            "is_demo": m.is_demo,
            "created_at": m.created_at,
            "updated_at": m.updated_at,
        }

    @staticmethod
    async def create_meter(db: AsyncSession, payload: WaterMeterCreate) -> dict:
        dup = (await db.execute(select(WaterMeter).where(WaterMeter.meter_number == payload.meter_number))).scalar_one_or_none()
        if dup:
            raise AppException(f"Meter number '{payload.meter_number}' already registered.", status_code=400, error_code="DUPLICATE_METER")

        meter = WaterMeter(**payload.model_dump())
        db.add(meter)
        await db.commit()
        await db.refresh(meter)
        return await DeviceService.get_meter_by_id(db, meter.id)

    @staticmethod
    async def update_meter(db: AsyncSession, meter_id: uuid.UUID, payload: WaterMeterUpdate) -> dict:
        m = (await db.execute(select(WaterMeter).where(WaterMeter.id == meter_id))).scalar_one_or_none()
        if not m:
            raise ResourceNotFoundError("WaterMeter", meter_id)

        update_data = payload.model_dump(exclude_unset=True)
        for key, val in update_data.items():
            setattr(m, key, val)

        await db.commit()
        await db.refresh(m)
        return await DeviceService.get_meter_by_id(db, m.id)

    @staticmethod
    async def delete_meter(db: AsyncSession, meter_id: uuid.UUID) -> bool:
        m = (await db.execute(select(WaterMeter).where(WaterMeter.id == meter_id))).scalar_one_or_none()
        if not m:
            raise ResourceNotFoundError("WaterMeter", meter_id)
        await db.delete(m)
        await db.commit()
        return True

    # --- Sensor Devices ---
    @staticmethod
    async def list_sensors(
        db: AsyncSession,
        block_id: Optional[uuid.UUID] = None,
        sensor_type: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[dict]:
        stmt = select(SensorDevice).join(Block, SensorDevice.block_id == Block.id)

        if block_id:
            stmt = stmt.where(SensorDevice.block_id == block_id)
        if sensor_type:
            stmt = stmt.where(SensorDevice.sensor_type == sensor_type)
        if search:
            search_term = f"%{search}%"
            stmt = stmt.where(
                or_(
                    SensorDevice.device_eui.ilike(search_term),
                    SensorDevice.name.ilike(search_term),
                    Block.name.ilike(search_term),
                )
            )

        stmt = stmt.order_by(SensorDevice.name.asc())
        result = await db.execute(stmt)
        sensors = result.scalars().all()

        return [
            {
                "id": s.id,
                "device_eui": s.device_eui,
                "name": s.name,
                "block_id": s.block_id,
                "block_name": s.block.name if s.block else None,
                "block_code": s.block.code if s.block else None,
                "tank_id": s.tank_id,
                "tank_name": s.tank.name if s.tank else None,
                "sensor_type": s.sensor_type,
                "protocol": s.protocol,
                "status": s.status,
                "battery_pct": s.battery_pct,
                "is_demo": s.is_demo,
                "created_at": s.created_at,
                "updated_at": s.updated_at,
            }
            for s in sensors
        ]

    @staticmethod
    async def get_sensor_by_id(db: AsyncSession, sensor_id: uuid.UUID) -> dict:
        stmt = select(SensorDevice).where(SensorDevice.id == sensor_id)
        s = (await db.execute(stmt)).scalar_one_or_none()
        if not s:
            raise ResourceNotFoundError("SensorDevice", sensor_id)

        return {
            "id": s.id,
            "device_eui": s.device_eui,
            "name": s.name,
            "block_id": s.block_id,
            "block_name": s.block.name if s.block else None,
            "block_code": s.block.code if s.block else None,
            "tank_id": s.tank_id,
            "tank_name": s.tank.name if s.tank else None,
            "sensor_type": s.sensor_type,
            "protocol": s.protocol,
            "status": s.status,
            "battery_pct": s.battery_pct,
            "is_demo": s.is_demo,
            "created_at": s.created_at,
            "updated_at": s.updated_at,
        }

    @staticmethod
    async def create_sensor(db: AsyncSession, payload: SensorDeviceCreate) -> dict:
        dup = (await db.execute(select(SensorDevice).where(SensorDevice.device_eui == payload.device_eui))).scalar_one_or_none()
        if dup:
            raise AppException(f"Sensor device EUI '{payload.device_eui}' already registered.", status_code=400, error_code="DUPLICATE_SENSOR")

        sensor = SensorDevice(**payload.model_dump())
        db.add(sensor)
        await db.commit()
        await db.refresh(sensor)
        return await DeviceService.get_sensor_by_id(db, sensor.id)

    @staticmethod
    async def update_sensor(db: AsyncSession, sensor_id: uuid.UUID, payload: SensorDeviceUpdate) -> dict:
        s = (await db.execute(select(SensorDevice).where(SensorDevice.id == sensor_id))).scalar_one_or_none()
        if not s:
            raise ResourceNotFoundError("SensorDevice", sensor_id)

        update_data = payload.model_dump(exclude_unset=True)
        for key, val in update_data.items():
            setattr(s, key, val)

        await db.commit()
        await db.refresh(s)
        return await DeviceService.get_sensor_by_id(db, s.id)

    @staticmethod
    async def delete_sensor(db: AsyncSession, sensor_id: uuid.UUID) -> bool:
        s = (await db.execute(select(SensorDevice).where(SensorDevice.id == sensor_id))).scalar_one_or_none()
        if not s:
            raise ResourceNotFoundError("SensorDevice", sensor_id)
        await db.delete(s)
        await db.commit()
        return True
