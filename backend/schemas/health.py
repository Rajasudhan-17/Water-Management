from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class HealthResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: str = Field(..., description="Application health status, e.g. 'healthy' or 'degraded'")
    environment: str = Field(..., description="Current running environment")
    database_connected: bool = Field(..., description="Whether the async database pool is responding")
    database_status: str = Field(..., description="Database connection health status message")
    version: str = Field(..., description="Software release version")
    uptime_seconds: float = Field(..., description="Backend process uptime in seconds")
    timestamp: datetime = Field(..., description="UTC timestamp of the health check")
