import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.schemas.device import (
    WaterMeterCreate,
    WaterMeterUpdate,
    WaterMeterResponse,
    SensorDeviceCreate,
    SensorDeviceUpdate,
    SensorDeviceResponse,
)
from backend.services.device_service import DeviceService

router = APIRouter(prefix="/devices", tags=["Meters & Sensor Registry"])


# --- Water Meters ---
@router.get("/meters", response_model=List[WaterMeterResponse])
async def list_meters(
    block_id: Optional[uuid.UUID] = Query(None, description="Filter by Block UUID"),
    meter_type: Optional[str] = Query(None, description="Filter by meter type"),
    search: Optional[str] = Query(None, description="Search query string"),
    db: AsyncSession = Depends(get_db),
):
    return await DeviceService.list_meters(
        db=db, block_id=block_id, meter_type=meter_type, search=search
    )


@router.get("/meters/{meter_id}", response_model=WaterMeterResponse)
async def get_meter(meter_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await DeviceService.get_meter_by_id(db=db, meter_id=meter_id)


@router.post("/meters", response_model=WaterMeterResponse, status_code=status.HTTP_201_CREATED)
async def create_meter(payload: WaterMeterCreate, db: AsyncSession = Depends(get_db)):
    return await DeviceService.create_meter(db=db, payload=payload)


@router.put("/meters/{meter_id}", response_model=WaterMeterResponse)
async def update_meter(
    meter_id: uuid.UUID, payload: WaterMeterUpdate, db: AsyncSession = Depends(get_db)
):
    return await DeviceService.update_meter(db=db, meter_id=meter_id, payload=payload)


@router.delete("/meters/{meter_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_meter(meter_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    await DeviceService.delete_meter(db=db, meter_id=meter_id)
    return None


# --- Sensor Devices ---
@router.get("/sensors", response_model=List[SensorDeviceResponse])
async def list_sensors(
    block_id: Optional[uuid.UUID] = Query(None, description="Filter by Block UUID"),
    sensor_type: Optional[str] = Query(None, description="Filter by sensor type"),
    search: Optional[str] = Query(None, description="Search query string"),
    db: AsyncSession = Depends(get_db),
):
    return await DeviceService.list_sensors(
        db=db, block_id=block_id, sensor_type=sensor_type, search=search
    )


@router.get("/sensors/{sensor_id}", response_model=SensorDeviceResponse)
async def get_sensor(sensor_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await DeviceService.get_sensor_by_id(db=db, sensor_id=sensor_id)


@router.post("/sensors", response_model=SensorDeviceResponse, status_code=status.HTTP_201_CREATED)
async def create_sensor(payload: SensorDeviceCreate, db: AsyncSession = Depends(get_db)):
    return await DeviceService.create_sensor(db=db, payload=payload)


@router.put("/sensors/{sensor_id}", response_model=SensorDeviceResponse)
async def update_sensor(
    sensor_id: uuid.UUID, payload: SensorDeviceUpdate, db: AsyncSession = Depends(get_db)
):
    return await DeviceService.update_sensor(db=db, sensor_id=sensor_id, payload=payload)


@router.delete("/sensors/{sensor_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_sensor(sensor_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    await DeviceService.delete_sensor(db=db, sensor_id=sensor_id)
    return None
