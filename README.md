# Campus Water Management & Conservation System

Production-oriented Smart Water Management and Conservation System engineered for multi-block educational institutions. Designed to manage overhead storage reservoirs, underground sumps, distribution piping loops, water quality sensors, and pumping automation with end-to-end telemetry and leak prevention.

---

## Architecture & Implementation Overview

### Phase 1 — Project Foundation & Responsive Shell
- **Frontend**: Responsive React 18 application built with TypeScript, Vite, Tailwind CSS, React Router v6, and Lucide icons.
- **Backend**: Asynchronous Python FastAPI backend with Pydantic v2 validation, SQLAlchemy 2.0 async engine, centralized exception handling, structured logging, and versioned routing (`/api/v1/*`).
- **Database Layer**: PostgreSQL 16 schema scaffolding with Alembic async migrations.
- **Containerization**: Multi-service `docker-compose.yml` for PostgreSQL, Mosquitto MQTT, FastAPI backend, and Vite frontend.
- **Testing**: Vitest & React Testing Library for frontend; pytest & pytest-asyncio for backend.

### Phase 2 — Campus Asset Management & Data Modeling
- **Data Models**: Complete PostgreSQL schema for `Campus`, `Block`, `Tank`, `Pump`, `WaterMeter`, `SensorDevice`, `Pipeline`, and `WaterReading` with UUID primary keys and foreign key constraints.
- **Demo Seed Data**: Pre-seeded 10 configurable demo campus blocks (Academic A & B, Science/Labs, Boys' & Girls' Hostels, Library, Administration, Canteen, Auditorium, Sports Complex).
- **CRUD Workflows**: Complete REST APIs and responsive UI pages for Blocks, Tanks, Pumps, and Meter/Device registries with modals, validation, and search.

### Phase 3 — Live Telemetry Ingestion, MQTT & Interactive 3D Digital Twin
- **Sensor Simulator (`simulator/main.py`)**: Physics-based IoT generator outputting flow rates (LPM), cumulative usage, overhead and central tank levels, line pressure, pump electrical current/status, and water quality (pH, TDS, Turbidity, WQI) every 5 seconds. Reproducible demo data clearly tagged as `is_simulated=True`.
- **Telemetry Ingestion via Mosquitto MQTT**: Eclipse Mosquitto broker ingests `campus/water/#` sensor topics on port 1883. FastAPI background subscriber validates payloads, updates equipment states, checks alert thresholds, and persists readings to PostgreSQL.
- **Real-Time WebSockets (`/api/v1/ws/telemetry`)**: Broadcasts live campus telemetry snapshots to connected browser sessions with automatic reconnection and HTTP REST fallback.
- **Interactive 3D Campus Viewer (`Campus3DViewer.tsx`)**: Renders all 10 campus blocks with rooftop tanks, central underground sump, pump house, animated pipeline flow particles, block inspection drawer, and 2D fallback.

### Phase 4 — Consumption Analytics, Alert Engine, Scenarios & Pump Actuation
- **Water Statistics & Consumption Analytics**:
  - Calculates hourly, daily, weekly, and monthly interval consumption from cumulative meter totalizers.
  - Handles meter counter resets, roll-overs, and negative intervals gracefully.
  - Strict separation between main bulk inlet and downstream distribution to prevent double-counting.
  - Metrics include average, minimum, peak consumption, period-over-period variance %, and per-capita student consumption (LPD).
  - Bulk CSV telemetry import with column mapping, duplicate detection, and CSV export.
- **Alert Center & Automated Fault Detection**:
  - Configurable engine with cooldown deduplication detecting: critically low/overflowing tanks, sustained leakage, sudden pipe bursts (high flow + low pressure), pump dry-run risk, overcurrent, and degraded water quality.
  - Distinguishes suspected anomalies from physically confirmed faults.
  - Interactive acknowledgment, operator assignment, and resolution workflow with audit trail.
- **Interactive Scenario Manager**:
  - 7 one-click operational scenarios: Normal Baseline, Simulate Leak, Simulate Pipe Burst, Overflow Risk, Dry-Run Risk, Poor Water Quality, and Sensor Offline.
  - Automatically modulates simulator telemetry, publishes MQTT events, triggers active alerts, and updates the live dashboard.
- **Remote Simulated Pump Controls**:
  - Two-way MQTT command loop (`campus/water/pump/control` and `campus/water/pump/ack`) with unique UUID command tracking.
  - Pending, confirmation, and failure states with simulator feedback. Purely simulated; no physical equipment risks.

### Phase 5 — Forecasting, Conservation, RBAC & Institutional Reporting
- **Forecasting & Demand Planning**: Next-day demand forecast synthesizing 7-day rolling profiles with weekday/weekend scheduling adjustments.
- **Conservation & Circularity**: Daily and monthly water budget tracking with compliance status, interactive rainwater harvesting yield calculator, and greywater reuse monitoring.
- **Tiered Utility Tariff Calculator**: Multi-tier volumetric billing engine estimating monthly municipal water expenditure and cost savings.
- **Role-Based Access Control (RBAC)**:
  - Three personas: `admin` (full permissions), `maintenance` (controls, scenarios, acknowledgments), `viewer` (read-only audit).
  - PBKDF2-HMAC-SHA256 password hashing with HMAC URL-safe tokens and user persona switcher.
  - Operations audit logging for all security-sensitive actions.
- **Compliance & Auditing Reports**: Pre-configured institutional water balance audits, hydraulic leak logs, block benchmarking, and statutory circularity filings with CSV export.

---

## Directory Structure

```text
.
├── backend/                  # FastAPI Application
│   ├── alembic/              # Database migration environments (async)
│   ├── api/v1/               # Version 1 API routes
│   │   ├── endpoints/        # blocks, tanks, pumps, meters, telemetry, health, system
│   │   └── router.py
│   ├── core/                 # Settings, structured logging, centralized errors
│   │   ├── config.py
│   │   ├── logging.py
│   │   └── errors.py
│   ├── database/             # SQLAlchemy 2.0 async engine and sessionmaker
│   │   ├── seed_data.py      # 10 Demo Blocks & campus equipment seed
│   │   └── session.py
│   ├── models/               # Declarative ORM models
│   ├── schemas/              # Pydantic request/response schemas
│   ├── services/             # Telemetry service, MQTT service, WebSocket manager
│   ├── tests/                # Pytest async test suite
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                 # React + TypeScript + Vite Application
│   ├── src/
│   │   ├── components/       # Common widgets, 3D viewer, drawer, dashboard panels
│   │   │   ├── campus3d/     # Campus3DViewer (Three.js), SelectedBlockDrawer
│   │   │   ├── common/       # Brand logo, connection badge, empty states, modals
│   │   │   └── dashboard/    # KPI cards, consumption charts, alert cards
│   │   ├── hooks/            # useTelemetryWebSocket, useHealth, useSystemInfo
│   │   ├── layouts/          # AppLayout, Sidebar, Topbar, MobileNavDrawer
│   │   ├── pages/            # Dashboard, Blocks, Tanks, Pumps, Devices, Live Monitoring...
│   │   ├── services/         # apiClient, telemetryService, blockService, etc.
│   │   ├── test/             # Vitest test suite and testing-library setup
│   │   └── types/            # TypeScript interfaces and domain schemas
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── mosquitto/                # MQTT broker configuration
│   └── mosquitto.conf
├── simulator/                # IoT Telemetry Simulator
│   ├── main.py               # Physics-based telemetry generator (MQTT & HTTP)
│   └── requirements.txt
├── docker-compose.yml        # Orchestration (DB, MQTT, Backend, Frontend)
└── pytest.ini                # Pytest configuration
```

---

## Prerequisites

- **Node.js**: v20.x or v22.x
- **Python**: 3.11+ or 3.12+
- **Docker & Docker Compose** (recommended for turnkey deployment)

---

## Quickstart & Local Development

### 1. Environment Setup

Copy `.env.example` to create `.env`:
```bash
cp .env.example .env
```

### 2. Running via Docker Compose (Recommended)

To launch the complete stack (PostgreSQL, Mosquitto MQTT, FastAPI Backend, Vite Frontend):

```bash
docker compose up -d --build
```

Default published host ports are conflict-safe:
- **Frontend App**: `http://localhost:5174` (configurable via `FRONTEND_PORT`)
- **Backend API & Swagger**: `http://localhost:8001` & `http://localhost:8001/docs` (configurable via `BACKEND_PORT`)
- **Mosquitto MQTT Broker**: `localhost:1883` (configurable via `MQTT_PORT`)
- **PostgreSQL Pool**: `localhost:5433` (configurable via `POSTGRES_PORT`)

### 3. Running the Sensor Simulator

Once the stack is running, start the telemetry generator to publish live sensor data via MQTT:

```bash
# In virtual environment:
python simulator/main.py

# Optional flags:
# python simulator/main.py --interval 5 --cycles 100
```

Telemetry will stream through:
`Simulator -> Mosquitto MQTT (1883) -> FastAPI Telemetry Subscriber -> PostgreSQL & WebSocket -> React Dashboard (Live 3D & KPIs)`

### 4. Demo RBAC User Personas

An interactive persona switcher is built into the top navigation bar. For API authentication, use the following credentials:

| Persona | Username | Password | Role | Permitted Actions |
| :--- | :--- | :--- | :--- | :--- |
| **Dr. Sarah Chen** | `admin` | `admin` | `admin` | Full control, pump actuation, scenarios, user registry, settings |
| **Marcus Vance** | `staff` | `maintenance` | `maintenance` | Remote pump actuation, scenario trigger, alert acknowledge & resolve |
| **Guest Auditor** | `viewer` | `viewer` | `viewer` | Read-only analytics, live telemetry inspection, compliance reports |

---

## Running Automated Tests

### Backend Tests
```bash
# Inside backend container or active virtual environment:
pytest backend/tests/ -v
```

### Frontend Tests & Type Checking
```bash
cd frontend

# Run Vitest test suite
npm run test

# Run TypeScript build check
npm run build
```

---

## Key Telemetry & MQTT Topics

| Topic | Description |
| :--- | :--- |
| `campus/water/inlet/main` | Central municipal inlet flow rate (LPM), pressure (bar), cumulative volume |
| `campus/water/block/{block_name}` | Per-block flow consumption, line pressure, water quality (pH, TDS, WQI) |
| `campus/water/tank/{tank_name}` | Reservoir level (%), water depth (m), volume (L), high/low alert triggers |
| `campus/water/pump/{pump_name}` | Pump operational state (`RUNNING`/`IDLE`/`FAULT`), electrical current (A) |
| `campus/water/scenario` | Publishes active simulation scenario changes to simulator physics engine |
| `campus/water/pump/control` | Transmits remote simulated pump `START`/`STOP` commands with UUID tracking |
| `campus/water/pump/ack` | Ingests simulator command execution acknowledgments (`SUCCESS`/`FAILED`) |
