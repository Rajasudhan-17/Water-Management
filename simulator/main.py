"""
Campus Water Telemetry Sensor Simulator (Phases 3, 4 & 5).
Generates physics-based telemetry every 5 seconds for flow, totalizers,
tank levels, pressure, pump state/current, and water-quality readings.
Supports dynamic Scenario Manager anomalies (Leak, Burst, Overflow, Dry-Run, Quality, Offline)
and remote MQTT simulated pump ON/OFF control with command acknowledgements.
All simulated data is marked with is_demo=True and source_tag="SIMULATOR_MQTT".
"""

import os
import sys
import time
import json
import random
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List

import paho.mqtt.client as mqtt
import httpx

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] [simulator] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("simulator")

MQTT_BROKER_HOST = os.getenv("MQTT_BROKER_HOST", "localhost")
MQTT_BROKER_PORT = int(os.getenv("MQTT_BROKER_PORT", "1883"))
MQTT_TOPIC_PREFIX = os.getenv("MQTT_TOPIC_PREFIX", "campus/water")
API_TARGET_URL = os.getenv("API_TARGET_URL", "http://localhost:8001/api/v1")
CYCLE_INTERVAL_SECONDS = 5.0

# 10 Seeded Demo Blocks
DEMO_BLOCKS = [
    {"code": "BLK-ACAD-A", "name": "Academic A", "occupancy": 850, "tank_capacity": 30000},
    {"code": "BLK-ACAD-B", "name": "Academic B", "occupancy": 900, "tank_capacity": 25000},
    {"code": "BLK-SCI-LAB", "name": "Science/Labs", "occupancy": 450, "tank_capacity": 40000},
    {"code": "BLK-HOSTEL-B", "name": "Boys' Hostel", "occupancy": 600, "tank_capacity": 50000},
    {"code": "BLK-HOSTEL-G", "name": "Girls' Hostel", "occupancy": 550, "tank_capacity": 45000},
    {"code": "BLK-LIB", "name": "Library", "occupancy": 350, "tank_capacity": 20000},
    {"code": "BLK-ADMIN", "name": "Administration", "occupancy": 120, "tank_capacity": 15000},
    {"code": "BLK-CANTEEN", "name": "Canteen", "occupancy": 400, "tank_capacity": 35000},
    {"code": "BLK-AUDI", "name": "Auditorium", "occupancy": 1200, "tank_capacity": 25000},
    {"code": "BLK-SPORTS", "name": "Sports Complex", "occupancy": 300, "tank_capacity": 60000},
]


class SensorSimulator:
    def __init__(self):
        random.seed(42)
        self.tick_count = 0
        self.mqtt_client: mqtt.Client = None
        self.mqtt_connected = False
        self.current_scenario = "NORMAL"

        # Dynamic physics state for tanks (initial ~65% full)
        self.tank_states: Dict[str, float] = {
            b["code"]: b["tank_capacity"] * 0.65 for b in DEMO_BLOCKS
        }
        # Dynamic cumulative totalizers for meters (m3)
        self.meter_totalizers: Dict[str, float] = {
            b["code"]: 1240.0 + i * 85.0 for i, b in enumerate(DEMO_BLOCKS)
        }
        self.meter_totalizers["MAIN-INLET"] = 15820.0

        # Dynamic pump states
        self.pump_states: Dict[str, Dict[str, Any]] = {
            b["code"]: {
                "status": "running" if i % 2 == 0 else "stopped",
                "current_amps": 14.5 if i % 2 == 0 else 0.0,
                "power_kw": 3.7,
            }
            for i, b in enumerate(DEMO_BLOCKS)
        }

    def init_mqtt(self):
        try:
            try:
                self.mqtt_client = mqtt.Client(
                    callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
                    client_id="campus-water-sensor-simulator"
                )
            except Exception:
                self.mqtt_client = mqtt.Client(client_id="campus-water-sensor-simulator")

            self.mqtt_client.on_connect = self._on_connect
            self.mqtt_client.on_disconnect = self._on_disconnect
            self.mqtt_client.on_message = self._on_message

            logger.info(f"Connecting to MQTT Broker at {MQTT_BROKER_HOST}:{MQTT_BROKER_PORT}...")
            self.mqtt_client.connect(MQTT_BROKER_HOST, MQTT_BROKER_PORT, keepalive=60)
            self.mqtt_client.loop_start()
        except Exception as e:
            logger.warning(f"MQTT Broker connection failed ({e}). Simulator will use REST ingestion fallback.")

    def _on_connect(self, client, userdata, flags, rc, properties=None):
        rc_code = rc if isinstance(rc, int) else getattr(rc, "value", 0)
        if rc_code == 0:
            self.mqtt_connected = True
            logger.info("Successfully connected to Mosquitto MQTT Broker.")
            # Subscribe to remote control topics
            client.subscribe("campus/water/scenario")
            client.subscribe("campus/water/pump/control")
            logger.info("Subscribed to 'campus/water/scenario' and 'campus/water/pump/control'")
        else:
            self.mqtt_connected = False
            logger.warning(f"MQTT connect returned error code: {rc_code}")

    def _on_disconnect(self, client, userdata, flags, rc=None, properties=None):
        self.mqtt_connected = False
        logger.info("Disconnected from MQTT Broker.")

    def _on_message(self, client, userdata, message):
        """Processes incoming control commands and scenario overrides."""
        try:
            topic = message.topic
            payload = json.loads(message.payload.decode("utf-8"))

            if topic == "campus/water/scenario":
                new_scen = payload.get("scenario", "NORMAL").upper()
                self.current_scenario = new_scen
                logger.info(f"[Scenario Changed] Activated scenario: {new_scen}")

            elif topic == "campus/water/pump/control":
                cmd_id = payload.get("command_id")
                pump_id = payload.get("pump_id")
                pump_name = payload.get("pump_name", "")
                action = payload.get("action", "START").upper()

                logger.info(f"[Remote Pump Control] Received command '{action}' for pump '{pump_name}' (ID: {cmd_id})")

                # Match block code from pump_name or default
                matched_code = "BLK-ACAD-A"
                for b in DEMO_BLOCKS:
                    if b["name"] in pump_name:
                        matched_code = b["code"]
                        break

                target_state = "running" if action == "START" else "stopped"
                self.pump_states[matched_code]["status"] = target_state
                self.pump_states[matched_code]["current_amps"] = 14.8 if action == "START" else 0.0

                # Publish Acknowledgement
                ack_payload = {
                    "command_id": cmd_id,
                    "pump_id": pump_id,
                    "status": "SUCCESS",
                    "pump_status": target_state,
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
                client.publish("campus/water/pump/ack", json.dumps(ack_payload), qos=1)
                logger.info(f"[Remote Pump Control] Dispatched confirmation ACK for command {cmd_id} ({target_state})")

        except Exception as e:
            logger.error(f"Error processing MQTT message: {e}")

    def publish_reading(self, topic_sub: str, payload: Dict[str, Any]):
        """Publish via MQTT, or fallback to REST POST if MQTT is offline."""
        payload["timestamp"] = datetime.now(timezone.utc).isoformat()
        payload["is_simulated"] = True
        payload["is_demo"] = True
        payload["source_tag"] = "SIMULATOR_MQTT"

        full_topic = f"{MQTT_TOPIC_PREFIX}/{topic_sub}"

        if self.mqtt_connected and self.mqtt_client:
            try:
                self.mqtt_client.publish(full_topic, json.dumps(payload), qos=1)
                return
            except Exception as e:
                logger.warning(f"MQTT publish failed: {e}. Falling back to REST.")

        # REST Ingestion Fallback
        try:
            httpx.post(f"{API_TARGET_URL}/telemetry/reading", json=payload, timeout=2.0)
        except Exception:
            pass

    def run_cycle(self):
        """Generates one 5-second telemetry cycle with active scenario adjustments."""
        self.tick_count += 1
        now_str = datetime.now().strftime("%H:%M:%S")

        # 1. Main Campus Inflow & Pressure (Modulated by Pipe Burst scenario)
        if self.current_scenario == "PIPE_BURST":
            inlet_flow = round(285.0 + random.uniform(-5.0, 10.0), 1)
            pressure_bar = round(1.15 + random.uniform(-0.1, 0.1), 2)
        elif self.current_scenario == "LEAK":
            inlet_flow = round(235.0 + random.uniform(-5.0, 10.0), 1)
            pressure_bar = round(2.05 + random.uniform(-0.1, 0.1), 2)
        else:
            inlet_flow = round(190.0 + random.uniform(-15.0, 25.0), 1)
            pressure_bar = round(3.2 + random.uniform(-0.3, 0.4), 2)

        self.meter_totalizers["MAIN-INLET"] += round((inlet_flow * (CYCLE_INTERVAL_SECONDS / 60.0)) / 1000.0, 4)

        self.publish_reading("meters", {
            "reading_type": "flow",
            "meter_number": "WM-MUNI-INLET-01",
            "metric_name": "flow_lpm",
            "metric_value": inlet_flow,
            "unit": "LPM",
            "quality_flag": "good",
        })

        self.publish_reading("pressure", {
            "reading_type": "pressure",
            "metric_name": "pressure_bar",
            "metric_value": pressure_bar,
            "unit": "bar",
            "quality_flag": "critical" if self.current_scenario == "PIPE_BURST" else "good",
        })

        # 2. Water Quality Readings (Modulated by Poor Quality scenario)
        if self.current_scenario == "POOR_QUALITY":
            ph_val = round(5.75 + random.uniform(-0.1, 0.1), 2)
            tds_val = round(645.0 + random.uniform(-10.0, 25.0), 1)
            turbidity_val = round(8.4 + random.uniform(-0.4, 0.8), 2)
            quality_flag = "poor"
        else:
            ph_val = round(7.35 + random.uniform(-0.15, 0.15), 2)
            tds_val = round(210.0 + random.uniform(-12.0, 18.0), 1)
            turbidity_val = round(1.6 + random.uniform(-0.3, 0.5), 2)
            quality_flag = "good"

        self.publish_reading("quality", {"reading_type": "water_quality", "metric_name": "ph", "metric_value": ph_val, "unit": "pH", "quality_flag": quality_flag})
        self.publish_reading("quality", {"reading_type": "water_quality", "metric_name": "tds_ppm", "metric_value": tds_val, "unit": "ppm", "quality_flag": quality_flag})
        self.publish_reading("quality", {"reading_type": "water_quality", "metric_name": "turbidity_ntu", "metric_value": turbidity_val, "unit": "NTU", "quality_flag": quality_flag})

        # 3. Block-by-Block Infrastructure Telemetry
        active_pumps_count = 0
        total_storage_pcts = []

        for block in DEMO_BLOCKS:
            code = block["code"]
            cap = block["tank_capacity"]

            # Scenario adjustments
            if self.current_scenario == "SENSOR_OFFLINE" and code == "BLK-LIB":
                continue  # Skip publishing telemetry for Library block to simulate sensor offline

            # Scenario: Overflow Risk on Canteen
            if self.current_scenario == "OVERFLOW_RISK" and code == "BLK-CANTEEN":
                self.tank_states[code] = cap * 0.97
            # Scenario: Dry-Run Risk on Admin
            elif self.current_scenario == "DRY_RUN" and code == "BLK-ADMIN":
                self.tank_states[code] = cap * 0.08
                self.pump_states[code]["status"] = "running"
                self.pump_states[code]["current_amps"] = 14.5
            # Scenario: Leak on Boys' Hostel
            elif self.current_scenario == "LEAK" and code == "BLK-HOSTEL-B":
                self.tank_states[code] = max(cap * 0.20, self.tank_states[code] - 45.0)

            is_pumping = self.pump_states[code]["status"] == "running"
            if is_pumping:
                active_pumps_count += 1

            inflow_liters = (110.0 / 60.0 * CYCLE_INTERVAL_SECONDS) if is_pumping else 0.0
            consumption_liters = (block["occupancy"] * 0.04 / 60.0 * CYCLE_INTERVAL_SECONDS) + random.uniform(1.0, 5.0)

            cur_vol = self.tank_states[code] + inflow_liters - consumption_liters
            cur_vol = max(cap * 0.05, min(cap * 0.99, cur_vol))
            self.tank_states[code] = cur_vol
            level_pct = round((cur_vol / cap) * 100, 1)
            total_storage_pcts.append(level_pct)

            # Auto pump cycling under Normal scenario
            if self.current_scenario == "NORMAL":
                if level_pct < 35.0 and not is_pumping:
                    self.pump_states[code]["status"] = "running"
                    self.pump_states[code]["current_amps"] = round(random.uniform(13.8, 16.2), 1)
                elif level_pct > 85.0 and is_pumping:
                    self.pump_states[code]["status"] = "stopped"
                    self.pump_states[code]["current_amps"] = 0.0

            # Publish Tank Level
            self.publish_reading("tanks", {
                "reading_type": "level",
                "tank_name": f"{block['name']} Tank",
                "block_code": code,
                "metric_name": "volume_liters",
                "metric_value": round(cur_vol, 1),
                "unit": "L",
                "quality_flag": "good",
            })

            # Publish Block Flow Meter
            block_flow = round(consumption_liters / (CYCLE_INTERVAL_SECONDS / 60.0), 1)
            if self.current_scenario == "LEAK" and code == "BLK-HOSTEL-B":
                block_flow = round(98.5 + random.uniform(-3.0, 5.0), 1)

            self.meter_totalizers[code] += round((block_flow * (CYCLE_INTERVAL_SECONDS / 60.0)) / 1000.0, 4)

            self.publish_reading("meters", {
                "reading_type": "flow",
                "meter_number": f"WM-{code}",
                "block_code": code,
                "metric_name": "flow_lpm",
                "metric_value": block_flow,
                "unit": "LPM",
                "quality_flag": "good",
            })

            # Publish Pump State & Current
            p_state = self.pump_states[code]
            self.publish_reading("pumps", {
                "reading_type": "pump_state",
                "pump_name": f"{block['name']} Pump",
                "block_code": code,
                "metric_name": "status",
                "metric_value": 1.0 if p_state["status"] == "running" else 0.0,
                "status_value": p_state["status"],
                "unit": "state",
                "quality_flag": "good",
            })

        avg_level = round(sum(total_storage_pcts) / max(1, len(total_storage_pcts)), 1)
        logger.info(
            f"[{now_str}] Cycle #{self.tick_count} | Scenario: {self.current_scenario} | "
            f"Inflow={inlet_flow} LPM | Pressure={pressure_bar} bar | "
            f"Avg Tank={avg_level}% | Active Pumps={active_pumps_count}/10"
        )


def main():
    print("=" * 75)
    print("   CAMPUS SMART WATER SYSTEM - SENSOR SIMULATOR (PHASES 3, 4, 5)")
    print(f"   Target Broker: {MQTT_BROKER_HOST}:{MQTT_BROKER_PORT} | Interval: {CYCLE_INTERVAL_SECONDS}s")
    print(f"   Features: Multi-Scenario Anomaly Injection & Remote Pump Control")
    print("=" * 75)

    sim = SensorSimulator()
    sim.init_mqtt()

    logger.info("Simulator ingestion loop started. Press Ctrl+C to terminate.")
    try:
        while True:
            sim.run_cycle()
            time.sleep(CYCLE_INTERVAL_SECONDS)
    except KeyboardInterrupt:
        logger.info("Simulator stopped by user.")
    finally:
        if sim.mqtt_client:
            sim.mqtt_client.loop_stop()
            sim.mqtt_client.disconnect()


if __name__ == "__main__":
    main()
