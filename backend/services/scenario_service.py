import uuid
import logging
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.models.infrastructure import Tank, Pump
from backend.models.telemetry import WaterMeter, SensorDevice
from backend.models.campus import Block
from backend.services.alert_engine import AlertEngine
from backend.services.mqtt_service import mqtt_service
from backend.services.websocket_manager import ws_manager

logger = logging.getLogger("water_management.scenarios")

CURRENT_SCENARIO: Dict[str, Any] = {
    "scenario_name": "NORMAL",
    "description": "Baseline campus operational parameters. All sensors within nominal envelope.",
    "activated_at": datetime.now(timezone.utc).isoformat(),
    "severity": "NORMAL",
}


class ScenarioService:
    @classmethod
    def get_current_scenario(cls) -> Dict[str, Any]:
        return CURRENT_SCENARIO

    @classmethod
    async def trigger_scenario(cls, db: AsyncSession, scenario_type: str) -> Dict[str, Any]:
        scenario = scenario_type.upper().strip()
        now_iso = datetime.now(timezone.utc).isoformat()

        # Notify simulator via MQTT
        mqtt_service.publish("campus/water/scenario", {
            "scenario": scenario,
            "timestamp": now_iso,
        })

        if scenario == "NORMAL":
            CURRENT_SCENARIO.update({
                "scenario_name": "NORMAL",
                "description": "Baseline nominal operations restored. All anomalies cleared.",
                "activated_at": now_iso,
                "severity": "NORMAL",
            })
            result = {"status": "success", "scenario": "NORMAL", "detail": "Restored normal baseline simulation."}

        elif scenario == "LEAK":
            CURRENT_SCENARIO.update({
                "scenario_name": "LEAK",
                "description": "Simulated underground pipe leakage on Boys' Hostel distribution loop.",
                "activated_at": now_iso,
                "severity": "WARNING",
            })
            # Find Boys' Hostel block
            b_stmt = select(Block).where(Block.code == "BLK-HOSTEL-B")
            block = (await db.execute(b_stmt)).scalar_one_or_none()
            block_id = block.id if block else None

            alert = await AlertEngine.evaluate_pipe_burst_and_leak(
                db=db,
                block_id=block_id,
                flow_lpm=98.5,
                pressure_bar=2.05,
                location="Hostels & Residential Loop",
            )
            result = {"status": "success", "scenario": "LEAK", "detail": "Simulated leak triggered on Hostel loop (98.5 LPM flow, 2.05 bar pressure)."}

        elif scenario == "PIPE_BURST":
            CURRENT_SCENARIO.update({
                "scenario_name": "PIPE_BURST",
                "description": "Catastrophic main distribution pipe burst near Science/Labs block.",
                "activated_at": now_iso,
                "severity": "CRITICAL",
            })
            b_stmt = select(Block).where(Block.code == "BLK-SCI-LAB")
            block = (await db.execute(b_stmt)).scalar_one_or_none()
            block_id = block.id if block else None

            await AlertEngine.evaluate_pipe_burst_and_leak(
                db=db,
                block_id=block_id,
                flow_lpm=285.0,
                pressure_bar=1.15,
                location="North Ring Distribution Main 1",
            )
            result = {"status": "success", "scenario": "PIPE_BURST", "detail": "Simulated pipe burst triggered (285.0 LPM spike, 1.15 bar pressure drop)."}

        elif scenario == "OVERFLOW_RISK":
            CURRENT_SCENARIO.update({
                "scenario_name": "OVERFLOW_RISK",
                "description": "Inlet valve failure causing Canteen kitchen tank to exceed overflow threshold.",
                "activated_at": now_iso,
                "severity": "CRITICAL",
            })
            t_stmt = select(Tank).where(Tank.name.like("%Canteen%Supply%")).limit(1)
            tank = (await db.execute(t_stmt)).scalar_one_or_none()
            if tank:
                tank.current_level_pct = 97.2
                tank.current_volume_liters = round(tank.capacity_liters * 0.972, 1)
                await db.commit()
                await AlertEngine.evaluate_tank(db=db, tank=tank)

            result = {"status": "success", "scenario": "OVERFLOW_RISK", "detail": "Canteen tank level forced to 97.2% with critical overflow alert."}

        elif scenario == "DRY_RUN":
            CURRENT_SCENARIO.update({
                "scenario_name": "DRY_RUN",
                "description": "Admin pump operating without sufficient suction head (tank level < 10%).",
                "activated_at": now_iso,
                "severity": "CRITICAL",
            })
            p_stmt = select(Pump).where(Pump.name.like("%Admin%")).limit(1)
            pump = (await db.execute(p_stmt)).scalar_one_or_none()
            if pump:
                pump.status = "running"
                await db.commit()
                await AlertEngine.evaluate_pump(
                    db=db,
                    pump=pump,
                    current_amps=14.2,
                    source_tank_level_pct=7.5,
                )

            result = {"status": "success", "scenario": "DRY_RUN", "detail": "Admin pump energized while source tank is at 7.5%."}

        elif scenario == "POOR_QUALITY":
            CURRENT_SCENARIO.update({
                "scenario_name": "POOR_QUALITY",
                "description": "Contamination event: high TDS, turbidity spike, and acidic pH reading.",
                "activated_at": now_iso,
                "severity": "CRITICAL",
            })
            await AlertEngine.evaluate_water_quality(
                db=db,
                ph=5.75,
                tds=635.0,
                turbidity=8.4,
                location="Central Reservoir Probes",
            )
            result = {"status": "success", "scenario": "POOR_QUALITY", "detail": "Water quality anomaly injected (pH 5.75, TDS 635 ppm, Turbidity 8.4 NTU)."}

        elif scenario == "SENSOR_OFFLINE":
            CURRENT_SCENARIO.update({
                "scenario_name": "SENSOR_OFFLINE",
                "description": "Telemetry outage: Library Ultrasonic Level Probe offline (0% battery).",
                "activated_at": now_iso,
                "severity": "WARNING",
            })
            s_stmt = select(SensorDevice).where(SensorDevice.device_eui.like("%LIB%")).limit(1)
            sensor = (await db.execute(s_stmt)).scalar_one_or_none()
            if sensor:
                sensor.status = "offline"
                sensor.battery_pct = 0.0
                await db.commit()
                await AlertEngine.create_alert(
                    db=db,
                    rule_name="SENSOR_OFFLINE",
                    severity="WARNING",
                    title=f"Telemetry Lost: {sensor.name} Offline",
                    message="Sensor heartbeat timed out. Transmitter reported critical battery depletion before disconnecting.",
                    source=f"Sensor: {sensor.name}",
                    evidence={"device_eui": sensor.device_eui, "status": "offline", "battery_pct": 0.0},
                    is_suspected=False,
                    block_id=sensor.block_id,
                    sensor_device_id=sensor.id,
                )

            result = {"status": "success", "scenario": "SENSOR_OFFLINE", "detail": "Library level sensor placed in offline state."}

        else:
            result = {"status": "error", "message": f"Unknown scenario: {scenario}"}

        # Broadcast scenario update
        await ws_manager.broadcast({
            "type": "scenario_change",
            "scenario": CURRENT_SCENARIO,
        })

        return result
