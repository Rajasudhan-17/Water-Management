import uuid
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession

from backend.models.telemetry import WaterReading, WaterMeter, SensorDevice
from backend.models.infrastructure import Tank, Pump
from backend.models.campus import Block
from backend.services.websocket_manager import ws_manager

logger = logging.getLogger("water_management.telemetry")

# In-memory recent alerts buffer for live notifications
RECENT_ALERTS: List[Dict[str, Any]] = []


class TelemetryService:
    @staticmethod
    async def process_reading(db: AsyncSession, payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate, store, update infrastructure entity state, and broadcast live update.
        """
        reading_type = payload.get("reading_type", "level")
        metric_name = payload.get("metric_name", "value")
        metric_value = float(payload.get("metric_value", 0.0))
        unit = payload.get("unit", "")
        quality_flag = payload.get("quality_flag", "good")
        is_demo = bool(payload.get("is_demo", True))
        source_tag = payload.get("source_tag", "simulator")

        # Resolve IDs if strings/UUIDs provided
        tank_id = uuid.UUID(payload["tank_id"]) if payload.get("tank_id") else None
        pump_id = uuid.UUID(payload["pump_id"]) if payload.get("pump_id") else None
        meter_id = uuid.UUID(payload["meter_id"]) if payload.get("meter_id") else None
        sensor_device_id = uuid.UUID(payload["sensor_device_id"]) if payload.get("sensor_device_id") else None

        # Look up entities by identifier if UUID was not provided
        if not tank_id and payload.get("tank_name"):
            tank_stmt = select(Tank).where(Tank.name == payload["tank_name"]).limit(1)
            t = (await db.execute(tank_stmt)).scalar_one_or_none()
            if t:
                tank_id = t.id

        if not pump_id and payload.get("pump_name"):
            pump_stmt = select(Pump).where(Pump.name == payload["pump_name"]).limit(1)
            p = (await db.execute(pump_stmt)).scalar_one_or_none()
            if p:
                pump_id = p.id

        if not meter_id and payload.get("meter_number"):
            meter_stmt = select(WaterMeter).where(WaterMeter.meter_number == payload["meter_number"]).limit(1)
            m = (await db.execute(meter_stmt)).scalar_one_or_none()
            if m:
                meter_id = m.id

        if not sensor_device_id and payload.get("device_eui"):
            sensor_stmt = select(SensorDevice).where(SensorDevice.device_eui == payload["device_eui"]).limit(1)
            s = (await db.execute(sensor_stmt)).scalar_one_or_none()
            if s:
                sensor_device_id = s.id

        alert_event = None

        # 1. Update Tank state if applicable
        if tank_id:
            tank_stmt = select(Tank).where(Tank.id == tank_id)
            tank = (await db.execute(tank_stmt)).scalar_one_or_none()
            if tank:
                if metric_name in ("volume_liters", "level_volume"):
                    tank.current_volume_liters = max(0.0, metric_value)
                    tank.current_level_pct = round((tank.current_volume_liters / tank.capacity_liters) * 100, 1)
                elif metric_name in ("current_level_pct", "level_pct"):
                    tank.current_level_pct = min(100.0, max(0.0, metric_value))
                    tank.current_volume_liters = round((tank.current_level_pct / 100.0) * tank.capacity_liters, 1)

                # Trigger AlertEngine evaluation
                from backend.services.alert_engine import AlertEngine
                await AlertEngine.evaluate_tank(db, tank)

        # 2. Update Pump state if applicable
        if pump_id:
            pump_stmt = select(Pump).where(Pump.id == pump_id)
            pump = (await db.execute(pump_stmt)).scalar_one_or_none()
            if pump:
                if metric_name == "status":
                    pump.status = str(payload.get("status_value", "running"))
                elif metric_name == "flow_lpm":
                    if metric_value > 5:
                        pump.status = "running"
                    else:
                        pump.status = "stopped"

        # 3. Update WaterMeter state if applicable
        if meter_id:
            meter_stmt = select(WaterMeter).where(WaterMeter.id == meter_id)
            meter = (await db.execute(meter_stmt)).scalar_one_or_none()
            if meter:
                if metric_name == "flow_lpm":
                    meter.current_flow_rate_lpm = metric_value
                elif metric_name == "totalizer_m3":
                    meter.totalizer_m3 = metric_value

        # 4. Save reading to PostgreSQL
        reading_entry = WaterReading(
            reading_type=reading_type,
            metric_name=metric_name,
            metric_value=metric_value,
            unit=unit,
            quality_flag=quality_flag,
            tank_id=tank_id,
            pump_id=pump_id,
            meter_id=meter_id,
            sensor_device_id=sensor_device_id,
            is_demo=is_demo,
            timestamp=datetime.now(timezone.utc),
        )
        db.add(reading_entry)
        await db.commit()
        await db.refresh(reading_entry)

        # Buffer alert if triggered
        if alert_event:
            RECENT_ALERTS.insert(0, alert_event)
            if len(RECENT_ALERTS) > 20:
                RECENT_ALERTS.pop()

        # 5. Broadcast to WebSocket clients
        broadcast_payload = {
            "type": "telemetry_update",
            "reading": {
                "id": str(reading_entry.id),
                "reading_type": reading_entry.reading_type,
                "metric_name": reading_entry.metric_name,
                "metric_value": reading_entry.metric_value,
                "unit": reading_entry.unit,
                "tank_id": str(tank_id) if tank_id else None,
                "pump_id": str(pump_id) if pump_id else None,
                "meter_id": str(meter_id) if meter_id else None,
                "timestamp": reading_entry.timestamp.isoformat(),
                "is_simulated": True,
                "source_tag": source_tag,
            },
            "alert": alert_event,
        }
        await ws_manager.broadcast(broadcast_payload)
        return broadcast_payload

    @staticmethod
    async def get_live_summary(db: AsyncSession) -> Dict[str, Any]:
        """
        Calculates aggregate campus KPIs, tank levels, active alerts, and block-wise consumption.
        """
        # Tanks
        tanks_res = await db.execute(select(Tank))
        tanks = tanks_res.scalars().all()

        total_capacity = sum(t.capacity_liters for t in tanks) or 1.0
        total_volume = sum(t.current_volume_liters for t in tanks)
        overall_storage_pct = round((total_volume / total_capacity) * 100, 1)

        # Meters
        meters_res = await db.execute(select(WaterMeter))
        meters = meters_res.scalars().all()

        inlet_flow_lpm = sum(m.current_flow_rate_lpm for m in meters if m.location_tag == "inlet")
        distribution_flow_lpm = sum(m.current_flow_rate_lpm for m in meters if m.location_tag != "inlet")
        total_consumption_m3 = round(sum(m.totalizer_m3 for m in meters), 2)

        # Pumps
        pumps_res = await db.execute(select(Pump))
        pumps = pumps_res.scalars().all()
        running_pumps = sum(1 for p in pumps if p.status == "running")
        total_pumps = len(pumps)

        # Blocks
        blocks_res = await db.execute(select(Block))
        blocks = blocks_res.scalars().all()

        block_summaries = []
        for b in blocks:
            b_tanks = [t for t in tanks if t.block_id == b.id]
            b_vol = sum(t.current_volume_liters for t in b_tanks)
            b_cap = sum(t.capacity_liters for t in b_tanks) or 1.0
            b_meters = [m for m in meters if m.block_id == b.id]
            b_flow = sum(m.current_flow_rate_lpm for m in b_meters)
            b_tot = sum(m.totalizer_m3 for m in b_meters)

            block_summaries.append({
                "id": str(b.id),
                "name": b.name,
                "code": b.code,
                "category": b.category,
                "occupancy": b.occupancy_estimate,
                "current_volume_liters": round(b_vol, 1),
                "capacity_liters": round(b_cap, 1),
                "level_pct": round((b_vol / b_cap) * 100, 1),
                "flow_lpm": round(b_flow, 1),
                "consumption_m3": round(b_tot, 2),
                "tanks_count": len(b_tanks),
            })

        # Water Quality estimate from latest readings
        wq_readings_res = await db.execute(
            select(WaterReading)
            .where(WaterReading.reading_type == "water_quality")
            .order_by(desc(WaterReading.timestamp))
            .limit(10)
        )
        wq_readings = wq_readings_res.scalars().all()
        ph = 7.4
        tds = 210.0
        turbidity = 1.8
        for r in wq_readings:
            if r.metric_name == "ph":
                ph = r.metric_value
            elif r.metric_name == "tds_ppm":
                tds = r.metric_value
            elif r.metric_name == "turbidity_ntu":
                turbidity = r.metric_value

        wqi = round(100 - (abs(ph - 7.0) * 10 + (tds / 100) + (turbidity * 3)), 1)
        wqi = max(60.0, min(98.5, wqi))

        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "kpis": {
                "total_storage_liters": round(total_volume, 0),
                "total_capacity_liters": round(total_capacity, 0),
                "storage_percentage": overall_storage_pct,
                "inflow_rate_lpm": round(inlet_flow_lpm, 1),
                "distribution_flow_lpm": round(distribution_flow_lpm, 1),
                "cumulative_consumption_m3": total_consumption_m3,
                "running_pumps_count": running_pumps,
                "total_pumps_count": total_pumps,
                "wqi": wqi,
                "water_quality": {
                    "ph": ph,
                    "tds_ppm": tds,
                    "turbidity_ntu": turbidity,
                    "wqi": wqi,
                    "status": "safe" if wqi > 80 else "monitoring",
                },
            },
            "blocks": block_summaries,
            "tanks": [
                {
                    "id": str(t.id),
                    "name": t.name,
                    "block_id": str(t.block_id),
                    "block_name": t.block.name if t.block else "",
                    "tank_type": t.tank_type,
                    "capacity_liters": t.capacity_liters,
                    "current_volume_liters": t.current_volume_liters,
                    "current_level_pct": t.current_level_pct,
                    "min_threshold_pct": t.min_threshold_pct,
                    "overflow_threshold_pct": t.overflow_threshold_pct,
                    "is_operational": t.is_operational,
                }
                for t in tanks
            ],
            "pumps": [
                {
                    "id": str(p.id),
                    "name": p.name,
                    "block_id": str(p.block_id),
                    "pump_type": p.pump_type,
                    "status": p.status,
                    "power_kw": p.power_kw,
                    "rated_flow_lpm": p.rated_flow_lpm,
                    "is_auto_mode": p.is_auto_mode,
                }
                for p in pumps
            ],
            "alerts": [
                {
                    "id": str(a.id),
                    "severity": a.severity,
                    "title": a.title,
                    "source": a.source,
                    "message": a.message,
                    "status": a.status,
                    "is_suspected": a.is_suspected,
                    "timestamp": a.created_at.isoformat(),
                    "is_simulated": True,
                }
                for a in (await db.execute(
                    select(Alert).where(Alert.status.in_(["ACTIVE", "ACKNOWLEDGED"])).order_by(desc(Alert.created_at)).limit(8)
                )).scalars().all()
            ],
            "is_simulated": True,
        }

    @staticmethod
    async def get_recent_readings(db: AsyncSession, limit: int = 50) -> List[Dict[str, Any]]:
        stmt = (
            select(WaterReading)
            .order_by(desc(WaterReading.timestamp))
            .limit(limit)
        )
        result = await db.execute(stmt)
        readings = result.scalars().all()

        return [
            {
                "id": str(r.id),
                "reading_type": r.reading_type,
                "metric_name": r.metric_name,
                "metric_value": r.metric_value,
                "unit": r.unit,
                "quality_flag": r.quality_flag,
                "tank_id": str(r.tank_id) if r.tank_id else None,
                "tank_name": r.tank.name if r.tank else None,
                "pump_id": str(r.pump_id) if r.pump_id else None,
                "meter_id": str(r.meter_id) if r.meter_id else None,
                "timestamp": r.timestamp.isoformat(),
                "is_demo": r.is_demo,
            }
            for r in readings
        ]
