import logging
from typing import Dict, Any, List
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.services.websocket_manager import ws_manager
from backend.services.telemetry_service import TelemetryService
from backend.services.mqtt_service import mqtt_service

logger = logging.getLogger("water_management.endpoints.telemetry")
router = APIRouter(tags=["Telemetry & Streaming"])


@router.websocket("/ws/telemetry")
async def websocket_telemetry_endpoint(websocket: WebSocket):
    """
    Live streaming WebSocket connection for real-time telemetry updates.
    Sends an initial live summary on connect, then streams updates as they arrive.
    """
    await ws_manager.connect(websocket)
    try:
        # Send initial snapshot
        from backend.database.session import async_session_maker
        async with async_session_maker() as session:
            initial_summary = await TelemetryService.get_live_summary(session)
            await websocket.send_json({
                "type": "initial_state",
                "data": initial_summary,
            })

        while True:
            # Keep-alive receive loop
            client_msg = await websocket.receive_text()
            if client_msg == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception as e:
        logger.warning(f"WebSocket connection error: {e}")
        ws_manager.disconnect(websocket)


@router.get("/telemetry/live", response_model=Dict[str, Any])
async def get_live_telemetry_summary(db: AsyncSession = Depends(get_db)):
    """Get current snapshot of campus storage levels, KPIs, pump states, and active alerts."""
    return await TelemetryService.get_live_summary(db)


@router.get("/telemetry/history", response_model=List[Dict[str, Any]])
async def get_telemetry_history(
    limit: int = Query(50, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
):
    """Get recent timeseries telemetry records."""
    return await TelemetryService.get_recent_readings(db, limit=limit)


@router.post("/telemetry/reading", status_code=status.HTTP_201_CREATED)
async def ingest_telemetry_reading(
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
):
    """Direct REST ingestion endpoint for field transmitters or testing."""
    return await TelemetryService.process_reading(db, payload)


@router.get("/telemetry/status")
async def get_telemetry_service_status():
    """Check health of MQTT subscriber and active WebSocket clients."""
    return {
        "mqtt_connected": mqtt_service.is_connected,
        "websocket_active_clients": len(ws_manager.active_connections),
        "broker_host": mqtt_service.settings.MQTT_BROKER_HOST,
        "broker_port": mqtt_service.settings.MQTT_BROKER_PORT,
        "topic": mqtt_service.settings.MQTT_TOPIC,
    }
