from datetime import datetime
from typing import List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class SystemInfoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(..., description="Project name")
    version: str = Field(..., description="Release version")
    institution_name: str = Field(..., description="Configured institution / university name")
    environment: str = Field(..., description="Deployment environment")
    debug_mode: bool = Field(..., description="Whether debug mode is active")
    api_prefix: str = Field(..., description="Active API route prefix")
    python_version: str = Field(..., description="Python runtime version")
    database_backend: str = Field(..., description="Database backend dialect configured")
    capabilities: List[str] = Field(..., description="System modules and capabilities enabled in current phase")
    timestamp: datetime = Field(..., description="Server timestamp")
