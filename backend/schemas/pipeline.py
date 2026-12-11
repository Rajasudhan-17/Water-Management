import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class PipelineBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    campus_id: uuid.UUID
    source_block_id: Optional[uuid.UUID] = None
    destination_block_id: Optional[uuid.UUID] = None
    diameter_mm: float = Field(100.0, gt=0)
    material: str = Field("hdpe", max_length=50)
    length_meters: float = Field(50.0, gt=0)
    pressure_rating_bar: float = Field(10.0, gt=0)
    is_active: bool = True
    is_demo: bool = False


class PipelineCreate(PipelineBase):
    pass


class PipelineUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    source_block_id: Optional[uuid.UUID] = None
    destination_block_id: Optional[uuid.UUID] = None
    diameter_mm: Optional[float] = Field(None, gt=0)
    material: Optional[str] = Field(None, max_length=50)
    length_meters: Optional[float] = Field(None, gt=0)
    pressure_rating_bar: Optional[float] = Field(None, gt=0)
    is_active: Optional[bool] = None


class PipelineResponse(PipelineBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    source_block_name: Optional[str] = None
    destination_block_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime
