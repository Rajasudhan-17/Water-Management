import time
from datetime import datetime, timezone
from backend.core.config import get_settings
from backend.database.session import check_database_connection
from backend.schemas.health import HealthResponse

START_TIME = time.time()


class HealthService:
    @staticmethod
    async def check_health() -> HealthResponse:
        settings = get_settings()
        db_alive = await check_database_connection()

        uptime = round(time.time() - START_TIME, 2)
        overall_status = "healthy" if db_alive else "degraded"
        db_status = "connected" if db_alive else "disconnected (standby / local without active postgres instance)"

        return HealthResponse(
            status=overall_status,
            environment=settings.ENVIRONMENT,
            database_connected=db_alive,
            database_status=db_status,
            version=settings.VERSION,
            uptime_seconds=uptime,
            timestamp=datetime.now(timezone.utc),
        )
