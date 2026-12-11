import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional, List
from sqlalchemy import select, and_, desc
from sqlalchemy.ext.asyncio import AsyncSession

from backend.models.alerts import Alert
from backend.models.infrastructure import Tank, Pump
from backend.models.telemetry import WaterMeter, SensorDevice
from backend.models.campus import Block
from backend.services.websocket_manager import ws_manager

logger = logging.getLogger("water_management.alerts")

# In-memory cooldown tracker to eliminate duplicate alert spam: (rule_name, entity_id) -> last_triggered_dt
ALERT_COOLDOWNS: Dict[str, datetime] = {}
COOLDOWN_SECONDS = 60


class AlertEngine:
    @staticmethod
    def _is_cooling_down(key: str) -> bool:
        now = datetime.now(timezone.utc)
        last_time = ALERT_COOLDOWNS.get(key)
        if last_time and (now - last_time).total_seconds() < COOLDOWN_SECONDS:
            return True
        ALERT_COOLDOWNS[key] = now
        return False

    @classmethod
    async def create_alert(
        cls,
        db: AsyncSession,
        rule_name: str,
        severity: str,
        title: str,
        message: str,
        source: str,
        evidence: Dict[str, Any],
        is_suspected: bool = True,
        block_id: Optional[uuid.UUID] = None,
        tank_id: Optional[uuid.UUID] = None,
        pump_id: Optional[uuid.UUID] = None,
        meter_id: Optional[uuid.UUID] = None,
        sensor_device_id: Optional[uuid.UUID] = None,
    ) -> Optional[Alert]:
        """
        Deduplicates, records, and broadcasts alert if not currently in cooldown.
        """
        entity_key = f"{rule_name}:{tank_id or pump_id or meter_id or block_id or source}"
        if cls._is_cooling_down(entity_key):
            logger.debug(f"Suppressed redundant alert {entity_key} (cooldown active)")
            return None

        # Check if an ACTIVE identical alert already exists in database
        stmt = select(Alert).where(
            Alert.rule_name == rule_name,
            Alert.source == source,
            Alert.status == "ACTIVE",
        ).limit(1)
        res = await db.execute(stmt)
        existing = res.scalar_one_or_none()
        if existing:
            return existing

        alert = Alert(
            rule_name=rule_name,
            severity=severity,
            title=title,
            message=message,
            source=source,
            evidence=str(evidence),
            status="ACTIVE",
            is_suspected=is_suspected,
            block_id=block_id,
            tank_id=tank_id,
            pump_id=pump_id,
            meter_id=meter_id,
            sensor_device_id=sensor_device_id,
            is_demo=True,
        )
        db.add(alert)
        await db.commit()
        await db.refresh(alert)

        # Broadcast via WebSocket
        await ws_manager.broadcast({
            "type": "alert_event",
            "alert": {
                "id": str(alert.id),
                "rule_name": alert.rule_name,
                "severity": alert.severity,
                "title": alert.title,
                "message": alert.message,
                "source": alert.source,
                "is_suspected": alert.is_suspected,
                "block_id": str(alert.block_id) if alert.block_id else None,
                "timestamp": alert.created_at.isoformat(),
            }
        })
        logger.info(f"Generated {severity} alert: {title} on {source}")
        return alert

    @classmethod
    async def evaluate_tank(cls, db: AsyncSession, tank: Tank, block_id: Optional[uuid.UUID] = None):
        """Rule 1 & 2: Tank Level Thresholds (Critically Low & Overflow Risk)"""
        pct = tank.current_level_pct
        if pct < 10.0:
            await cls.create_alert(
                db=db,
                rule_name="CRITICAL_LOW_TANK_LEVEL",
                severity="CRITICAL",
                title=f"Critically Low Reserve: {tank.name}",
                message=f"Storage volume depleted to {pct}% (critical threshold < 10%). Supply disruption imminent.",
                source=f"Tank: {tank.name}",
                evidence={"current_pct": pct, "volume_liters": tank.current_volume_liters, "capacity": tank.capacity_liters},
                is_suspected=False,
                block_id=block_id or tank.block_id,
                tank_id=tank.id,
            )
        elif pct < tank.min_threshold_pct:
            await cls.create_alert(
                db=db,
                rule_name="LOW_TANK_LEVEL",
                severity="WARNING",
                title=f"Low Water Level Warning: {tank.name}",
                message=f"Storage level dropped to {pct}% (minimum buffer: {tank.min_threshold_pct}%).",
                source=f"Tank: {tank.name}",
                evidence={"current_pct": pct, "volume_liters": tank.current_volume_liters},
                is_suspected=False,
                block_id=block_id or tank.block_id,
                tank_id=tank.id,
            )
        elif pct >= 95.0:
            await cls.create_alert(
                db=db,
                rule_name="OVERFLOW_RISK",
                severity="CRITICAL",
                title=f"Reservoir Overflow Imminent: {tank.name}",
                message=f"Tank at {pct}% capacity. Inflow auto-cutoff required to prevent structural overflow.",
                source=f"Tank: {tank.name}",
                evidence={"current_pct": pct, "volume_liters": tank.current_volume_liters},
                is_suspected=False,
                block_id=block_id or tank.block_id,
                tank_id=tank.id,
            )

    @classmethod
    async def evaluate_pipe_burst_and_leak(
        cls,
        db: AsyncSession,
        block_id: Optional[uuid.UUID],
        flow_lpm: float,
        pressure_bar: float,
        location: str = "Campus Ring Main",
    ):
        """Rule 3 & 4: Pipe Burst (Sudden high flow + Pressure drop) & Sustained Leakage"""
        # Burst: High flow (> 240 LPM) combined with severe pressure drop (< 1.6 bar)
        if flow_lpm > 240.0 and pressure_bar < 1.6:
            await cls.create_alert(
                db=db,
                rule_name="PIPE_BURST",
                severity="CRITICAL",
                title=f"Severe Hydraulic Anomaly: Possible Pipe Burst",
                message=f"Distribution line detected abnormal flow of {flow_lpm} LPM with sudden pressure drop to {pressure_bar} bar.",
                source=location,
                evidence={"flow_lpm": flow_lpm, "pressure_bar": pressure_bar, "expected_min_pressure": 2.5},
                is_suspected=True,
                block_id=block_id,
            )
        elif flow_lpm > 95.0 and pressure_bar < 2.2:
            await cls.create_alert(
                db=db,
                rule_name="SUSTAINED_LEAKAGE",
                severity="WARNING",
                title=f"Abnormal Sustained Flow / Potential Underground Leak",
                message=f"Continuous elevated flow ({flow_lpm} LPM) with subdued pressure ({pressure_bar} bar) detected during off-peak window.",
                source=location,
                evidence={"flow_lpm": flow_lpm, "pressure_bar": pressure_bar},
                is_suspected=True,
                block_id=block_id,
            )

    @classmethod
    async def evaluate_pump(
        cls,
        db: AsyncSession,
        pump: Pump,
        current_amps: float,
        source_tank_level_pct: Optional[float] = None,
    ):
        """Rule 5 & 6: Pump Dry Run & High Electrical Current"""
        # Dry-run risk: Pump is running while source tank is empty or critical (< 15%)
        if pump.status == "running" and source_tank_level_pct is not None and source_tank_level_pct < 15.0:
            await cls.create_alert(
                db=db,
                rule_name="PUMP_DRY_RUN",
                severity="CRITICAL",
                title=f"Pump Dry-Run Risk: {pump.name}",
                message=f"Pump is energized while source suction tank level is only {source_tank_level_pct}%. Immediate stop advised.",
                source=f"Pump: {pump.name}",
                evidence={"pump_status": pump.status, "source_tank_pct": source_tank_level_pct},
                is_suspected=False,
                block_id=pump.block_id,
                pump_id=pump.id,
            )

        # High current / Overload: > 18.0 A
        if current_amps > 18.0:
            await cls.create_alert(
                db=db,
                rule_name="HIGH_PUMP_CURRENT",
                severity="WARNING",
                title=f"Pump Electrical Overcurrent: {pump.name}",
                message=f"Motor drawing {current_amps} A exceeding safe continuous rating (rated ~14.5 A). Check impeller or bearing friction.",
                source=f"Pump: {pump.name}",
                evidence={"current_amps": current_amps, "rated_current": 14.5, "power_kw": pump.power_kw},
                is_suspected=True,
                block_id=pump.block_id,
                pump_id=pump.id,
            )

    @classmethod
    async def evaluate_water_quality(
        cls,
        db: AsyncSession,
        ph: float,
        tds: float,
        turbidity: float,
        location: str = "Central Sump Quality Probes",
    ):
        """Rule 7: Water Quality Deviations"""
        violations = []
        if ph < 6.5 or ph > 8.5:
            violations.append(f"pH {ph} outside potable range (6.5 - 8.5)")
        if tds > 500.0:
            violations.append(f"TDS {tds} ppm exceeds safe threshold (500 ppm)")
        if turbidity > 5.0:
            violations.append(f"Turbidity {turbidity} NTU exceeds clarity standard (5.0 NTU)")

        if violations:
            await cls.create_alert(
                db=db,
                rule_name="ABNORMAL_WATER_QUALITY",
                severity="WARNING" if len(violations) == 1 else "CRITICAL",
                title=f"Water Quality Threshold Exceeded",
                message=f"Potability anomaly detected: {'; '.join(violations)}.",
                source=location,
                evidence={"ph": ph, "tds_ppm": tds, "turbidity_ntu": turbidity},
                is_suspected=False,
            )
