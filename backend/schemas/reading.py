import uuid
from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class WaterReadingBase(BaseModel):
    reading_type: str = Field("level", max_length=50)
    metric_name: str = Field(..., max_length=60)
    metric_value: float
    unit: str = Field(..., max_length=30)
    quality_flag: str = Field("good", max_length=30)
    tank_id: Optional[uuid.UUID] = None
    pump_id: Optional[uuid.UUID] = None
    meter_id: Optional[uuid.UUID] = None
    sensor_device_id: Optional[uuid.UUID] = None
    is_demo: bool = False
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class WaterReadingCreate(WaterReadingBase):
    pass


class WaterReadingResponse(WaterReadingBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    created_at: datetime
