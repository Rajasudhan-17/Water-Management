import platform
from datetime import datetime, timezone
from backend.core.config import get_settings
from backend.schemas.system import SystemInfoResponse


class SystemService:
    @staticmethod
    def get_system_info() -> SystemInfoResponse:
        settings = get_settings()

        return SystemInfoResponse(
            name=settings.PROJECT_NAME,
            version=settings.VERSION,
            institution_name=settings.INSTITUTION_NAME,
            environment=settings.ENVIRONMENT,
            debug_mode=settings.DEBUG,
            api_prefix=settings.API_V1_STR,
            python_version=platform.python_version(),
            database_backend="postgresql+asyncpg",
            capabilities=[
                "campus_water_dashboard",
                "responsive_navigation",
                "centralized_telemetry_ready",
                "async_database_layer",
                "structured_logging",
                "exception_handling_v1",
            ],
            timestamp=datetime.now(timezone.utc),
        )
