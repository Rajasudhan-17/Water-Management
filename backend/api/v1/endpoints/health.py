from fastapi import APIRouter, status
from backend.schemas.health import HealthResponse
from backend.services.health_service import HealthService

router = APIRouter()


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Service Health Check",
    description="Check backend API and database connectivity status.",
)
async def get_health() -> HealthResponse:
    return await HealthService.check_health()
