import uuid
from typing import Dict, Any
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.models.campus import Campus, Block
from backend.models.infrastructure import Tank, Pump, Pipeline
from backend.models.telemetry import WaterMeter, SensorDevice
from backend.core.logging import logger

DEMO_CAMPUS_CODE = "AIT-MAIN"

DEMO_BLOCKS_DATA = [
    {
        "name": "Academic A",
        "code": "BLK-ACAD-A",
        "category": "academic",
        "floors": 4,
        "occupancy_estimate": 850,
        "description": "Department of Computer Science & Information Technology",
        "tanks": [
            {"name": "Academic A Overhead Tank 1", "tank_type": "overhead", "capacity_liters": 25000.0, "current_volume_liters": 18500.0, "current_level_pct": 74.0},
            {"name": "Academic A Rainwater Cistern", "tank_type": "rainwater_cistern", "capacity_liters": 15000.0, "current_volume_liters": 9200.0, "current_level_pct": 61.3},
        ],
        "pumps": [
            {"name": "Academic A Booster Pump 1", "pump_type": "booster", "rated_flow_lpm": 150.0, "power_kw": 4.5, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-ACAD-A-IN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 1240.5},
        ],
        "sensors": [
            {"device_eui": "SEN-ACAD-A-LVL01", "name": "Academic A Overhead Level Probe", "sensor_type": "level_ultrasonic", "protocol": "mqtt", "status": "online", "battery_pct": 94.0},
        ],
    },
    {
        "name": "Academic B",
        "code": "BLK-ACAD-B",
        "category": "academic",
        "floors": 4,
        "occupancy_estimate": 900,
        "description": "Department of Mechanical & Electrical Engineering",
        "tanks": [
            {"name": "Academic B Overhead Tank 1", "tank_type": "overhead", "capacity_liters": 25000.0, "current_volume_liters": 16000.0, "current_level_pct": 64.0},
        ],
        "pumps": [
            {"name": "Academic B Booster Pump 1", "pump_type": "booster", "rated_flow_lpm": 150.0, "power_kw": 4.5, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-ACAD-B-IN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 1180.2},
        ],
        "sensors": [
            {"device_eui": "SEN-ACAD-B-LVL01", "name": "Academic B Ultrasonic Transmitter", "sensor_type": "level_ultrasonic", "protocol": "mqtt", "status": "online", "battery_pct": 89.0},
        ],
    },
    {
        "name": "Science/Labs",
        "code": "BLK-SCI-LAB",
        "category": "academic",
        "floors": 3,
        "occupancy_estimate": 450,
        "description": "Central Research Laboratories, Chemistry & Physics Labs",
        "tanks": [
            {"name": "Science Labs RO Pure Water Tank", "tank_type": "overhead", "capacity_liters": 12000.0, "current_volume_liters": 9800.0, "current_level_pct": 81.6},
            {"name": "Science Labs Neutralization Sump", "tank_type": "underground_sump", "capacity_liters": 20000.0, "current_volume_liters": 6500.0, "current_level_pct": 32.5},
        ],
        "pumps": [
            {"name": "Lab Pure Water Delivery Pump", "pump_type": "transfer", "rated_flow_lpm": 80.0, "power_kw": 2.2, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-SCI-LAB-IN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 845.0},
        ],
        "sensors": [
            {"device_eui": "SEN-SCI-PH01", "name": "Lab Effluent pH Monitor", "sensor_type": "ph", "protocol": "modbus_rtu", "status": "online"},
            {"device_eui": "SEN-SCI-TDS01", "name": "RO Permeate TDS Probe", "sensor_type": "tds", "protocol": "modbus_rtu", "status": "online"},
        ],
    },
    {
        "name": "Boys' Hostel",
        "code": "BLK-HOSTEL-B",
        "category": "residential",
        "floors": 5,
        "occupancy_estimate": 600,
        "description": "Student Residence Block A (600 Residents)",
        "tanks": [
            {"name": "Boys' Hostel Overhead Domestic 1", "tank_type": "overhead", "capacity_liters": 40000.0, "current_volume_liters": 28000.0, "current_level_pct": 70.0},
            {"name": "Boys' Hostel Underground Sump", "tank_type": "underground_sump", "capacity_liters": 60000.0, "current_volume_liters": 49000.0, "current_level_pct": 81.6},
        ],
        "pumps": [
            {"name": "Hostel B Transfer Pump 1", "pump_type": "transfer", "rated_flow_lpm": 250.0, "power_kw": 7.5, "status": "stopped", "is_auto_mode": True},
            {"name": "Hostel B Transfer Pump 2 (Backup)", "pump_type": "transfer", "rated_flow_lpm": 250.0, "power_kw": 7.5, "status": "stopped", "is_auto_mode": False},
        ],
        "meters": [
            {"meter_number": "WM-HOSTEL-B-MAIN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 4920.0},
        ],
        "sensors": [
            {"device_eui": "SEN-HOSTEL-B-LVL01", "name": "Hostel B Hydrostatic Sump Sensor", "sensor_type": "level_hydrostatic", "protocol": "mqtt", "status": "online"},
        ],
    },
    {
        "name": "Girls' Hostel",
        "code": "BLK-HOSTEL-G",
        "category": "residential",
        "floors": 5,
        "occupancy_estimate": 550,
        "description": "Student Residence Block B (550 Residents)",
        "tanks": [
            {"name": "Girls' Hostel Overhead Domestic 1", "tank_type": "overhead", "capacity_liters": 40000.0, "current_volume_liters": 31000.0, "current_level_pct": 77.5},
            {"name": "Girls' Hostel Underground Sump", "tank_type": "underground_sump", "capacity_liters": 60000.0, "current_volume_liters": 47000.0, "current_level_pct": 78.3},
        ],
        "pumps": [
            {"name": "Hostel G Transfer Pump 1", "pump_type": "transfer", "rated_flow_lpm": 250.0, "power_kw": 7.5, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-HOSTEL-G-MAIN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 4410.0},
        ],
        "sensors": [
            {"device_eui": "SEN-HOSTEL-G-LVL01", "name": "Hostel G Sump Level Transmitter", "sensor_type": "level_hydrostatic", "protocol": "mqtt", "status": "online"},
        ],
    },
    {
        "name": "Library",
        "code": "BLK-LIB",
        "category": "academic",
        "floors": 3,
        "occupancy_estimate": 350,
        "description": "Central Campus Library, Study Rooms & Digital Archives",
        "tanks": [
            {"name": "Library Overhead Tank", "tank_type": "overhead", "capacity_liters": 15000.0, "current_volume_liters": 12500.0, "current_level_pct": 83.3},
        ],
        "pumps": [
            {"name": "Library Feed Pump", "pump_type": "booster", "rated_flow_lpm": 100.0, "power_kw": 2.2, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-LIB-IN", "meter_type": "ultrasonic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 310.0},
        ],
        "sensors": [
            {"device_eui": "SEN-LIB-LVL01", "name": "Library Tank Sensor", "sensor_type": "level_ultrasonic", "protocol": "mqtt", "status": "online", "battery_pct": 92.0},
        ],
    },
    {
        "name": "Administration",
        "code": "BLK-ADMIN",
        "category": "administrative",
        "floors": 2,
        "occupancy_estimate": 120,
        "description": "Vice Chancellor Secretariat, Registrar, Academic Affairs",
        "tanks": [
            {"name": "Admin Overhead Tank", "tank_type": "overhead", "capacity_liters": 10000.0, "current_volume_liters": 8200.0, "current_level_pct": 82.0},
        ],
        "pumps": [
            {"name": "Admin Booster Pump", "pump_type": "booster", "rated_flow_lpm": 80.0, "power_kw": 1.5, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-ADMIN-IN", "meter_type": "mechanical", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 195.0},
        ],
        "sensors": [
            {"device_eui": "SEN-ADMIN-LVL01", "name": "Admin Level Sensor", "sensor_type": "level_ultrasonic", "protocol": "mqtt", "status": "online", "battery_pct": 98.0},
        ],
    },
    {
        "name": "Canteen",
        "code": "BLK-CANTEEN",
        "category": "amenity",
        "floors": 2,
        "occupancy_estimate": 400,
        "description": "Central Campus Cafeteria, Commercial Kitchen & Dishwashing",
        "tanks": [
            {"name": "Canteen Kitchen Supply Tank", "tank_type": "overhead", "capacity_liters": 20000.0, "current_volume_liters": 14000.0, "current_level_pct": 70.0},
            {"name": "Canteen Grease Trap Recycled Tank", "tank_type": "treated_greywater", "capacity_liters": 10000.0, "current_volume_liters": 4200.0, "current_level_pct": 42.0},
        ],
        "pumps": [
            {"name": "Canteen High Pressure Booster", "pump_type": "booster", "rated_flow_lpm": 180.0, "power_kw": 5.5, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-CANTEEN-MAIN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 2150.0},
        ],
        "sensors": [
            {"device_eui": "SEN-CANTEEN-LVL01", "name": "Kitchen Tank Level Probe", "sensor_type": "level_ultrasonic", "protocol": "mqtt", "status": "online"},
        ],
    },
    {
        "name": "Auditorium",
        "code": "BLK-AUDI",
        "category": "amenity",
        "floors": 2,
        "occupancy_estimate": 1200,
        "description": "Grand Convocation Hall (1200 Seats) & Conference Center",
        "tanks": [
            {"name": "Auditorium Overhead Tank", "tank_type": "overhead", "capacity_liters": 25000.0, "current_volume_liters": 21000.0, "current_level_pct": 84.0},
        ],
        "pumps": [
            {"name": "Auditorium Water Supply Pump", "pump_type": "booster", "rated_flow_lpm": 120.0, "power_kw": 3.7, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-AUDI-IN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 412.0},
        ],
        "sensors": [
            {"device_eui": "SEN-AUDI-LVL01", "name": "Auditorium Level Transmitter", "sensor_type": "level_ultrasonic", "protocol": "mqtt", "status": "online", "battery_pct": 85.0},
        ],
    },
    {
        "name": "Sports Complex",
        "code": "BLK-SPORTS",
        "category": "amenity",
        "floors": 2,
        "occupancy_estimate": 300,
        "description": "Indoor Stadium, Gymnasium, Swimming Pool & Field Turf Irrigation",
        "tanks": [
            {"name": "Sports Complex Overhead Tank", "tank_type": "overhead", "capacity_liters": 30000.0, "current_volume_liters": 24000.0, "current_level_pct": 80.0},
            {"name": "Turf Irrigation Raw Water Sump", "tank_type": "underground_sump", "capacity_liters": 50000.0, "current_volume_liters": 38000.0, "current_level_pct": 76.0},
        ],
        "pumps": [
            {"name": "Sports Turf Irrigation Pump", "pump_type": "submersible", "rated_flow_lpm": 300.0, "power_kw": 9.3, "status": "stopped", "is_auto_mode": True},
        ],
        "meters": [
            {"meter_number": "WM-SPORTS-MAIN", "meter_type": "electromagnetic", "location_tag": "inlet", "current_flow_rate_lpm": 0.0, "totalizer_m3": 1780.0},
        ],
        "sensors": [
            {"device_eui": "SEN-SPORTS-LVL01", "name": "Sports Pool & Sump Level Sensor", "sensor_type": "level_hydrostatic", "protocol": "mqtt", "status": "online"},
        ],
    },
]


async def seed_demo_data(db: AsyncSession) -> Dict[str, Any]:
    """
    Idempotently seed the 10 configurable demo campus blocks with tanks, pumps,
    water meters, sensor devices, and pipelines. All demo records are explicitly
    flagged with is_demo = True.
    """
    logger.info("Verifying / Seeding Phase 2 Demo Infrastructure Data...")

    # 1. Ensure Demo Campus exists
    stmt = select(Campus).where(Campus.code == DEMO_CAMPUS_CODE)
    result = await db.execute(stmt)
    campus = result.scalar_one_or_none()

    if not campus:
        campus = Campus(
            name="Apex Institute of Technology",
            code=DEMO_CAMPUS_CODE,
            location="Main Academic Campus, North Zone",
            is_active=True,
            is_demo=True,
        )
        db.add(campus)
        await db.flush()
        logger.info(f"Created demo campus: {campus.name} ({campus.code})")

    # 2. Iterate through the 10 demo blocks
    created_blocks = 0
    created_tanks = 0
    created_pumps = 0
    created_meters = 0
    created_sensors = 0

    for block_data in DEMO_BLOCKS_DATA:
        stmt = select(Block).where(Block.code == block_data["code"])
        res = await db.execute(stmt)
        existing_block = res.scalar_one_or_none()

        if not existing_block:
            block = Block(
                name=block_data["name"],
                code=block_data["code"],
                campus_id=campus.id,
                category=block_data["category"],
                floors=block_data["floors"],
                occupancy_estimate=block_data["occupancy_estimate"],
                status="operational",
                description=block_data["description"],
                is_demo=True,
            )
            db.add(block)
            await db.flush()
            created_blocks += 1

            # Seed tanks for block
            tank_entities = []
            for t_data in block_data.get("tanks", []):
                tank = Tank(
                    name=t_data["name"],
                    tank_type=t_data["tank_type"],
                    capacity_liters=t_data["capacity_liters"],
                    current_volume_liters=t_data["current_volume_liters"],
                    current_level_pct=t_data["current_level_pct"],
                    min_threshold_pct=20.0,
                    overflow_threshold_pct=90.0,
                    block_id=block.id,
                    is_operational=True,
                    is_demo=True,
                )
                db.add(tank)
                await db.flush()
                tank_entities.append(tank)
                created_tanks += 1

            # Seed pumps for block
            for p_data in block_data.get("pumps", []):
                pump = Pump(
                    name=p_data["name"],
                    pump_type=p_data["pump_type"],
                    rated_flow_lpm=p_data["rated_flow_lpm"],
                    power_kw=p_data["power_kw"],
                    status=p_data["status"],
                    is_auto_mode=p_data["is_auto_mode"],
                    block_id=block.id,
                    source_tank_id=tank_entities[0].id if tank_entities else None,
                    is_demo=True,
                )
                db.add(pump)
                created_pumps += 1

            # Seed water meters for block
            for m_data in block_data.get("meters", []):
                meter = WaterMeter(
                    meter_number=m_data["meter_number"],
                    block_id=block.id,
                    meter_type=m_data["meter_type"],
                    location_tag=m_data["location_tag"],
                    current_flow_rate_lpm=m_data["current_flow_rate_lpm"],
                    totalizer_m3=m_data["totalizer_m3"],
                    is_active=True,
                    is_demo=True,
                )
                db.add(meter)
                created_meters += 1

            # Seed sensor devices for block
            for s_data in block_data.get("sensors", []):
                sensor = SensorDevice(
                    device_eui=s_data["device_eui"],
                    name=s_data["name"],
                    block_id=block.id,
                    tank_id=tank_entities[0].id if tank_entities else None,
                    sensor_type=s_data["sensor_type"],
                    protocol=s_data["protocol"],
                    status=s_data["status"],
                    battery_pct=s_data.get("battery_pct"),
                    is_demo=True,
                )
                db.add(sensor)
                created_sensors += 1

    # 3. Seed interconnecting pipeline ring mains if not yet present
    stmt = select(Pipeline).where(Pipeline.campus_id == campus.id)
    pipe_res = await db.execute(stmt)
    existing_pipes = pipe_res.scalars().all()

    created_pipelines = 0
    if not existing_pipes:
        # Create primary distribution trunk
        pipe1 = Pipeline(
            name="North Ring Distribution Main 1",
            campus_id=campus.id,
            diameter_mm=150.0,
            material="hdpe",
            length_meters=280.0,
            pressure_rating_bar=16.0,
            is_active=True,
            is_demo=True,
        )
        pipe2 = Pipeline(
            name="Hostels & Residential Loop",
            campus_id=campus.id,
            diameter_mm=100.0,
            material="cpvc",
            length_meters=175.0,
            pressure_rating_bar=10.0,
            is_active=True,
            is_demo=True,
        )
        db.add_all([pipe1, pipe2])
        created_pipelines += 2

    # 4. Seed Demo Users for Role-Based Access Control
    from backend.models.auth import User
    from backend.core.security import hash_password

    demo_users = [
        {
            "username": "admin",
            "email": "admin@campuswater.edu",
            "password": "admin",
            "full_name": "Dr. Sarah Chen (Administrator)",
            "role": "admin",
            "assigned_blocks": "ALL",
        },
        {
            "username": "staff",
            "email": "staff@campuswater.edu",
            "password": "maintenance",
            "full_name": "Marcus Vance (Duty Maintenance Engineer)",
            "role": "maintenance",
            "assigned_blocks": "BLK-ACAD-A,BLK-HOSTEL-B,BLK-SCI-LAB",
        },
        {
            "username": "viewer",
            "email": "viewer@campuswater.edu",
            "password": "viewer",
            "full_name": "Guest Auditor (Read-Only)",
            "role": "viewer",
            "assigned_blocks": "ALL",
        },
    ]

    for u_info in demo_users:
        u_stmt = select(User).where(User.username == u_info["username"])
        existing_u = (await db.execute(u_stmt)).scalar_one_or_none()
        if not existing_u:
            user = User(
                username=u_info["username"],
                email=u_info["email"],
                hashed_password=hash_password(u_info["password"]),
                full_name=u_info["full_name"],
                role=u_info["role"],
                assigned_blocks=u_info["assigned_blocks"],
                is_active=True,
                is_demo=True,
            )
            db.add(user)

    # 5. Seed Initial Demo Alerts
    from backend.models.alerts import Alert
    alert_check = (await db.execute(select(Alert).limit(1))).scalar_one_or_none()
    if not alert_check:
        alert1 = Alert(
            rule_name="LOW_TANK_LEVEL",
            severity="WARNING",
            title="Low Water Level Warning: Science Labs Neutralization Sump",
            message="Storage level dropped to 32.5% (minimum threshold 20.0%). Normal chemical wash consumption ongoing.",
            source="Tank: Science Labs Neutralization Sump",
            evidence="{'current_pct': 32.5, 'volume_liters': 6500.0}",
            status="ACTIVE",
            is_suspected=False,
            is_demo=True,
        )
        alert2 = Alert(
            rule_name="SUSTAINED_LEAKAGE",
            severity="WARNING",
            title="Suspected Off-Peak Infiltration: Boys' Hostel Secondary Loop",
            message="Nighttime baseline flow exceeded 15 LPM between 02:00 and 04:30. Suspected minor flush valve leak.",
            source="Hostels & Residential Loop",
            evidence="{'flow_lpm': 18.2, 'expected_baseline_lpm': 4.0}",
            status="ACKNOWLEDGED",
            is_suspected=True,
            acknowledged_by="Marcus Vance (Duty Maintenance Engineer)",
            resolution_notes="Work order #WO-492 issued for dormitory plumbing inspection.",
            is_demo=True,
        )
        db.add_all([alert1, alert2])

    await db.commit()

    logger.info(
        f"Demo Seeding Summary: {created_blocks} blocks, {created_tanks} tanks, "
        f"{created_pumps} pumps, {created_meters} meters, {created_sensors} devices, {created_pipelines} pipelines."
    )

    return {
        "status": "success",
        "campus_code": DEMO_CAMPUS_CODE,
        "blocks_created": created_blocks,
        "tanks_created": created_tanks,
        "pumps_created": created_pumps,
        "meters_created": created_meters,
        "sensors_created": created_sensors,
        "pipelines_created": created_pipelines,
    }
