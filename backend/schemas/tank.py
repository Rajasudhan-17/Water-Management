import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class TankBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    tank_type: str = Field("overhead", max_length=50)
    capacity_liters: float = Field(..., gt=0)
    current_volume_liters: float = Field(0.0, ge=0)
    current_level_pct: float = Field(0.0, ge=0, le=100)
    min_threshold_pct: float = Field(20.0, ge=0, le=100)
    overflow_threshold_pct: float = Field(90.0, ge=0, le=100)
    block_id: uuid.UUID
    is_operational: bool = True
    is_demo: bool = False


class TankCreate(TankBase):
    pass


class TankUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    tank_type: Optional[str] = Field(None, max_length=50)
    capacity_liters: Optional[float] = Field(None, gt=0)
    current_volume_liters: Optional[float] = Field(None, ge=0)
    current_level_pct: Optional[float] = Field(None, ge=0, le=100)
    min_threshold_pct: Optional[float] = Field(None, ge=0, le=100)
    overflow_threshold_pct: Optional[float] = Field(None, ge=0, le=100)
    block_id: Optional[uuid.UUID] = None
    is_operational: Optional[bool] = None


class TankResponse(TankBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    block_name: Optional[str] = None
    block_code: Optional[str] = None
    created_at: datetime
    updated_at: datetime
