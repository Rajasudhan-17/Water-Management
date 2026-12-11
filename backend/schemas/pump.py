import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class PumpBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    pump_type: str = Field("booster", max_length=50)
    rated_flow_lpm: float = Field(100.0, gt=0)
    power_kw: float = Field(3.7, gt=0)
    status: str = Field("stopped", max_length=30)
    is_auto_mode: bool = True
    block_id: uuid.UUID
    source_tank_id: Optional[uuid.UUID] = None
    destination_tank_id: Optional[uuid.UUID] = None
    is_demo: bool = False


class PumpCreate(PumpBase):
    pass


class PumpUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    pump_type: Optional[str] = Field(None, max_length=50)
    rated_flow_lpm: Optional[float] = Field(None, gt=0)
    power_kw: Optional[float] = Field(None, gt=0)
    status: Optional[str] = Field(None, max_length=30)
    is_auto_mode: Optional[bool] = None
    block_id: Optional[uuid.UUID] = None
    source_tank_id: Optional[uuid.UUID] = None
    destination_tank_id: Optional[uuid.UUID] = None


class PumpResponse(PumpBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    block_name: Optional[str] = None
    block_code: Optional[str] = None
    source_tank_name: Optional[str] = None
    destination_tank_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime
