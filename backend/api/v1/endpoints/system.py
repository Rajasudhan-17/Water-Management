from fastapi import APIRouter, status
from backend.schemas.system import SystemInfoResponse
from backend.services.system_service import SystemService

router = APIRouter()


@router.get(
    "/system/info",
    response_model=SystemInfoResponse,
    status_code=status.HTTP_200_OK,
    summary="System Information",
    description="Retrieve system version, active environment, institution configuration, and active capabilities.",
)
async def get_system_info() -> SystemInfoResponse:
    return SystemService.get_system_info()
