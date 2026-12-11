import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


# --- Water Meter Schemas ---
class WaterMeterBase(BaseModel):
    meter_number: str = Field(..., min_length=2, max_length=60)
    block_id: uuid.UUID
    meter_type: str = Field("electromagnetic", max_length=50)
    location_tag: str = Field("inlet", max_length=50)
    current_flow_rate_lpm: float = Field(0.0, ge=0)
    totalizer_m3: float = Field(0.0, ge=0)
    is_active: bool = True
    is_demo: bool = False


class WaterMeterCreate(WaterMeterBase):
    pass


class WaterMeterUpdate(BaseModel):
    meter_number: Optional[str] = Field(None, min_length=2, max_length=60)
    meter_type: Optional[str] = Field(None, max_length=50)
    location_tag: Optional[str] = Field(None, max_length=50)
    current_flow_rate_lpm: Optional[float] = Field(None, ge=0)
    totalizer_m3: Optional[float] = Field(None, ge=0)
    is_active: Optional[bool] = None
    block_id: Optional[uuid.UUID] = None


class WaterMeterResponse(WaterMeterBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    block_name: Optional[str] = None
    block_code: Optional[str] = None
    created_at: datetime
    updated_at: datetime


# --- Sensor Device Schemas ---
class SensorDeviceBase(BaseModel):
    device_eui: str = Field(..., min_length=2, max_length=60)
    name: str = Field(..., min_length=2, max_length=120)
    block_id: uuid.UUID
    tank_id: Optional[uuid.UUID] = None
    sensor_type: str = Field("level_ultrasonic", max_length=50)
    protocol: str = Field("mqtt", max_length=30)
    status: str = Field("online", max_length=30)
    battery_pct: Optional[float] = Field(None, ge=0, le=100)
    is_demo: bool = False


class SensorDeviceCreate(SensorDeviceBase):
    pass


class SensorDeviceUpdate(BaseModel):
    device_eui: Optional[str] = Field(None, min_length=2, max_length=60)
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    tank_id: Optional[uuid.UUID] = None
    sensor_type: Optional[str] = Field(None, max_length=50)
    protocol: Optional[str] = Field(None, max_length=30)
    status: Optional[str] = Field(None, max_length=30)
    battery_pct: Optional[float] = Field(None, ge=0, le=100)
    block_id: Optional[uuid.UUID] = None


class SensorDeviceResponse(SensorDeviceBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    block_name: Optional[str] = None
    block_code: Optional[str] = None
    tank_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime
