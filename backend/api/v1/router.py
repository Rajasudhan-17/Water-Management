from fastapi import APIRouter
from backend.api.v1.endpoints import (
    health,
    system,
    blocks,
    tanks,
    pumps,
    devices,
    seed,
    telemetry,
    auth,
    alerts,
    analytics,
    scenarios,
    conservation,
    reports,
)

api_v1_router = APIRouter()

api_v1_router.include_router(health.router, tags=["Health"])
api_v1_router.include_router(system.router, tags=["System"])
api_v1_router.include_router(auth.router)
api_v1_router.include_router(blocks.router)
api_v1_router.include_router(tanks.router)
api_v1_router.include_router(pumps.router)
api_v1_router.include_router(devices.router)
api_v1_router.include_router(seed.router)
api_v1_router.include_router(telemetry.router)
api_v1_router.include_router(alerts.router)
api_v1_router.include_router(analytics.router)
api_v1_router.include_router(scenarios.router)
api_v1_router.include_router(conservation.router)
api_v1_router.include_router(reports.router)
