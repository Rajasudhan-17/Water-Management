import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CampusBase(BaseModel):
    name: str = Field(..., max_length=120)
    code: str = Field(..., max_length=20)
    location: Optional[str] = Field(None, max_length=255)
    is_active: bool = True
    is_demo: bool = False


class CampusCreate(CampusBase):
    pass


class CampusUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=120)
    code: Optional[str] = Field(None, max_length=20)
    location: Optional[str] = Field(None, max_length=255)
    is_active: Optional[bool] = None


class CampusResponse(CampusBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime


class BlockBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    code: str = Field(..., min_length=2, max_length=30)
    campus_id: Optional[uuid.UUID] = None
    category: str = Field("academic", max_length=50)
    floors: int = Field(1, ge=1, le=50)
    occupancy_estimate: int = Field(0, ge=0)
    status: str = Field("operational", max_length=30)
    description: Optional[str] = Field(None, max_length=255)
    is_demo: bool = False


class BlockCreate(BlockBase):
    pass


class BlockUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    code: Optional[str] = Field(None, min_length=2, max_length=30)
    category: Optional[str] = Field(None, max_length=50)
    floors: Optional[int] = Field(None, ge=1, le=50)
    occupancy_estimate: Optional[int] = Field(None, ge=0)
    status: Optional[str] = Field(None, max_length=30)
    description: Optional[str] = Field(None, max_length=255)


class BlockResponse(BlockBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    tanks_count: int = 0
    pumps_count: int = 0
    meters_count: int = 0
    sensors_count: int = 0
    created_at: datetime
    updated_at: datetime


# Detailed view forward references will be resolved in endpoints
class BlockDetailResponse(BlockResponse):
    model_config = ConfigDict(from_attributes=True)

    tanks: List["TankSummaryResponse"] = []
    pumps: List["PumpSummaryResponse"] = []
    meters: List["WaterMeterSummaryResponse"] = []
    sensor_devices: List["SensorDeviceSummaryResponse"] = []


class TankSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    tank_type: str
    capacity_liters: float
    current_volume_liters: float
    current_level_pct: float
    is_operational: bool
    is_demo: bool


class PumpSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    pump_type: str
    rated_flow_lpm: float
    power_kw: float
    status: str
    is_auto_mode: bool
    is_demo: bool


class WaterMeterSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    meter_number: str
    meter_type: str
    location_tag: str
    current_flow_rate_lpm: float
    totalizer_m3: float
    is_active: bool
    is_demo: bool


class SensorDeviceSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    device_eui: str
    name: str
    sensor_type: str
    protocol: str
    status: str
    battery_pct: Optional[float]
    is_demo: bool
