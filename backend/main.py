import time
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from backend.api.v1.router import api_v1_router
from backend.core.config import get_settings
from backend.core.errors import (
    AppException,
    app_exception_handler,
    generic_exception_handler,
    http_exception_handler,
    validation_exception_handler,
)
from backend.core.logging import logger, setup_logging
from backend.database.session import close_db

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup
    setup_logging(debug=settings.DEBUG)
    logger.info(
        f"Starting {settings.PROJECT_NAME} v{settings.VERSION} [{settings.ENVIRONMENT}]"
    )

    # Initialize tables and seed demo data if database connection is available
    try:
        from backend.database.session import get_engine, Base, get_session_factory
        from backend.services.seed_service import seed_demo_data

        engine = get_engine()
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

        session_factory = get_session_factory()
        async with session_factory() as session:
            await seed_demo_data(session)
    except Exception as err:
        logger.warning(f"Startup DB init / seed bypassed: {err}")

    # Start MQTT background subscriber if enabled
    try:
        import asyncio
        from backend.services.mqtt_service import mqtt_service
        current_loop = asyncio.get_running_loop()
        mqtt_service.start(current_loop)
    except Exception as e:
        logger.warning(f"MQTT startup bypassed: {e}")

    yield
    # Shutdown
    logger.info("Shutting down Campus Water Management service...")
    try:
        from backend.services.mqtt_service import mqtt_service
        mqtt_service.stop()
    except Exception:
        pass
    await close_db()
    logger.info("Service shutdown completed.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request timing and structured request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next) -> Response:
    start_time = time.time()
    try:
        response = await call_next(request)
        process_time_ms = round((time.time() - start_time) * 1000, 2)
        response.headers["X-Process-Time"] = f"{process_time_ms}ms"

        # Suppress logging for health checks during high-frequency polling
        if not request.url.path.endswith("/health"):
            logger.info(
                f"{request.method} {request.url.path} -> {response.status_code} ({process_time_ms}ms)"
            )
        return response
    except Exception as exc:
        process_time_ms = round((time.time() - start_time) * 1000, 2)
        logger.error(
            f"Error processing {request.method} {request.url.path} after {process_time_ms}ms: {exc}"
        )
        raise exc


# Exception Handlers
app.add_exception_handler(AppException, app_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(Exception, generic_exception_handler)

# Mount Versioned API Router
app.include_router(api_v1_router, prefix=settings.API_V1_STR)


@app.get("/", tags=["Root"])
async def root():
    return {
        "name": settings.PROJECT_NAME,
        "institution": settings.INSTITUTION_NAME,
        "version": settings.VERSION,
        "status": "online",
        "docs": "/docs",
        "api_v1": f"{settings.API_V1_STR}/health",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "backend.main:app",
        host=settings.BACKEND_HOST,
        port=settings.BACKEND_PORT,
        reload=settings.DEBUG,
    )
