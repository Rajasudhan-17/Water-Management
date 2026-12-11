from backend.schemas.health import HealthResponse
from backend.schemas.system import SystemInfoResponse
from backend.schemas.campus import (
    CampusCreate,
    CampusUpdate,
    CampusResponse,
    BlockCreate,
    BlockUpdate,
    BlockResponse,
    BlockDetailResponse,
)
from backend.schemas.tank import TankCreate, TankUpdate, TankResponse
from backend.schemas.pump import PumpCreate, PumpUpdate, PumpResponse
from backend.schemas.device import (
    WaterMeterCreate,
    WaterMeterUpdate,
    WaterMeterResponse,
    SensorDeviceCreate,
    SensorDeviceUpdate,
    SensorDeviceResponse,
)
from backend.schemas.pipeline import PipelineCreate, PipelineUpdate, PipelineResponse
from backend.schemas.reading import WaterReadingCreate, WaterReadingResponse

__all__ = [
    "HealthResponse",
    "SystemInfoResponse",
    "CampusCreate",
    "CampusUpdate",
    "CampusResponse",
    "BlockCreate",
    "BlockUpdate",
    "BlockResponse",
    "BlockDetailResponse",
    "TankCreate",
    "TankUpdate",
    "TankResponse",
    "PumpCreate",
    "PumpUpdate",
    "PumpResponse",
    "WaterMeterCreate",
    "WaterMeterUpdate",
    "WaterMeterResponse",
    "SensorDeviceCreate",
    "SensorDeviceUpdate",
    "SensorDeviceResponse",
    "PipelineCreate",
    "PipelineUpdate",
    "PipelineResponse",
    "WaterReadingCreate",
    "WaterReadingResponse",
]
