import asyncio
import json
import logging
import threading
from typing import Optional, Dict, Any
from datetime import datetime, timezone
import uuid

try:
    import paho.mqtt.client as mqtt
except ImportError:
    mqtt = None

from sqlalchemy import select
from backend.core.config import get_settings
from backend.database.session import async_session_maker
from backend.services.telemetry_service import TelemetryService
from backend.services.websocket_manager import ws_manager

logger = logging.getLogger("water_management.mqtt")


class MqttSubscriberService:
    def __init__(self):
        self.settings = get_settings()
        self.client = None
        self.loop: Optional[asyncio.AbstractEventLoop] = None
        self._thread: Optional[threading.Thread] = None
        self.is_connected = False

    def start(self, loop: asyncio.AbstractEventLoop):
        """Start the background MQTT client and subscriber loop."""
        self.loop = loop

        if not mqtt:
            logger.warning("paho-mqtt is not installed in this Python environment. REST ingestion remains active.")
            return

        try:
            self.client = mqtt.Client(
                callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
                client_id="campus-water-backend-service"
            )
        except Exception:
            self.client = mqtt.Client(client_id="campus-water-backend-service")

        self.client.on_connect = self._on_connect
        self.client.on_message = self._on_message
        self.client.on_disconnect = self._on_disconnect

        logger.info(
            f"Connecting to MQTT Broker at {self.settings.MQTT_BROKER_HOST}:{self.settings.MQTT_BROKER_PORT}..."
        )

        try:
            self.client.connect_async(
                host=self.settings.MQTT_BROKER_HOST,
                port=self.settings.MQTT_BROKER_PORT,
                keepalive=self.settings.MQTT_KEEPALIVE,
            )
            self.client.loop_start()
        except Exception as e:
            logger.warning(
                f"Could not connect to MQTT broker ({e}). Telemetry ingestion fallback remains active."
            )

    def stop(self):
        """Stop the MQTT loop and disconnect."""
        if self.client:
            try:
                self.client.loop_stop()
                self.client.disconnect()
                logger.info("MQTT client loop stopped.")
            except Exception as e:
                logger.warning(f"Error stopping MQTT client: {e}")

    def publish(self, topic: str, payload: Dict[str, Any]) -> bool:
        """Publishes a payload to Mosquitto broker if connected."""
        if not self.client or not self.is_connected:
            logger.warning(f"MQTT not connected; cannot publish to topic '{topic}'.")
            return False
        try:
            payload_str = json.dumps(payload)
            self.client.publish(topic, payload_str, qos=1)
            logger.info(f"Published MQTT message to '{topic}'")
            return True
        except Exception as e:
            logger.error(f"MQTT publish failed: {e}")
            return False

    def _on_connect(self, client, userdata, flags, rc, properties=None):
        rc_code = rc if isinstance(rc, int) else getattr(rc, "value", 0)
        if rc_code == 0:
            self.is_connected = True
            logger.info(f"MQTT Connected successfully. Subscribing to '{self.settings.MQTT_TOPIC}'...")
            client.subscribe(self.settings.MQTT_TOPIC)
            client.subscribe("campus/water/pump/ack")
            client.subscribe("campus/water/scenario")
        else:
            self.is_connected = False
            logger.warning(f"MQTT Connection returned code {rc_code}")

    def _on_disconnect(self, client, userdata, flags, rc=None, properties=None):
        self.is_connected = False
        logger.info("MQTT Client disconnected.")

    def _on_message(self, client, userdata, message):
        """Callback for incoming MQTT telemetry and control acknowledgements."""
        try:
            topic = message.topic
            payload_str = message.payload.decode("utf-8")
            data = json.loads(payload_str)

            logger.debug(f"MQTT received on topic '{topic}': {data}")

            if not self.loop or not self.loop.is_running():
                return

            if topic == "campus/water/pump/ack":
                asyncio.run_coroutine_threadsafe(self._handle_pump_ack(data), self.loop)
            else:
                asyncio.run_coroutine_threadsafe(self._handle_telemetry(data), self.loop)
        except Exception as e:
            logger.error(f"Error parsing MQTT message payload: {e}")

    async def _handle_pump_ack(self, data: dict):
        """Process pump command confirmation ack from simulator."""
        from backend.models.controls import PumpCommand
        from backend.models.infrastructure import Pump

        command_id = data.get("command_id")
        pump_id = data.get("pump_id")
        status = data.get("status", "SUCCESS")
        pump_status = data.get("pump_status", "running")

        if not command_id:
            return

        try:
            async with async_session_maker() as session:
                cmd_stmt = select(PumpCommand).where(PumpCommand.id == uuid.UUID(command_id))
                res = await session.execute(cmd_stmt)
                cmd = res.scalar_one_or_none()
                if cmd:
                    cmd.status = status
                    cmd.acknowledged_at = datetime.now(timezone.utc)
                    cmd.notes = f"Acknowledged by simulator. State: {pump_status}"

                if pump_id:
                    p_stmt = select(Pump).where(Pump.id == uuid.UUID(pump_id))
                    p_res = await session.execute(p_stmt)
                    pump = p_res.scalar_one_or_none()
                    if pump:
                        pump.status = pump_status

                await session.commit()

                # Broadcast confirmation to WebSocket
                await ws_manager.broadcast({
                    "type": "pump_command_ack",
                    "command_id": command_id,
                    "pump_id": pump_id,
                    "status": status,
                    "pump_status": pump_status,
                })
        except Exception as e:
            logger.error(f"Error processing pump ack: {e}")

    async def _handle_telemetry(self, data: dict):
        """Process reading within an isolated DB session."""
        try:
            async with async_session_maker() as session:
                await TelemetryService.process_reading(session, data)
        except Exception as e:
            logger.error(f"Failed to persist incoming telemetry: {e}")


mqtt_service = MqttSubscriberService()
