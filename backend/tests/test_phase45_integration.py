import pytest
from httpx import AsyncClient, ASGITransport
from backend.main import app
from backend.services.analytics_service import AnalyticsService


@pytest.mark.asyncio
async def test_meter_intervals_calculation():
    """Verify known set of cumulative readings produces the expected interval consumption total."""
    readings = [
        {"timestamp": "2026-10-10T08:00:00Z", "value": 1000.0},
        {"timestamp": "2026-10-10T09:00:00Z", "value": 1025.5},
        {"timestamp": "2026-10-10T10:00:00Z", "value": 1055.0},
        {"timestamp": "2026-10-10T11:00:00Z", "value": 1100.0},
    ]
    total_m3, intervals = AnalyticsService.calculate_meter_intervals(readings)
    # Expected: (1025.5 - 1000) + (1055 - 1025.5) + (1100 - 1055) = 25.5 + 29.5 + 45.0 = 100.0 m3
    assert total_m3 == 100.0
    assert len(intervals) == 3
    assert intervals[0]["consumption_m3"] == 25.5
    assert intervals[1]["consumption_m3"] == 29.5
    assert intervals[2]["consumption_m3"] == 45.0


@pytest.mark.asyncio
async def test_meter_counter_reset_handling():
    """Verify counter rollover/reset is gracefully handled without negative spikes."""
    readings = [
        {"timestamp": "2026-10-10T08:00:00Z", "value": 9999.0},
        {"timestamp": "2026-10-10T09:00:00Z", "value": 12.0},  # Reset occurred
    ]
    total_m3, intervals = AnalyticsService.calculate_meter_intervals(readings)
    assert total_m3 == 12.0
    assert len(intervals) == 1
    assert intervals[0]["consumption_m3"] == 12.0


@pytest.mark.asyncio
async def test_auth_login_and_rbac():
    """Verify login generates valid token and viewer role is rejected from admin operations."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # Switch to admin demo persona
        admin_res = await ac.post("/api/v1/auth/switch-demo-role?role=admin")
        assert admin_res.status_code == 200
        admin_data = admin_res.json()
        assert "access_token" in admin_data
        admin_token = admin_data["access_token"]

        # Switch to viewer demo persona
        viewer_res = await ac.post("/api/v1/auth/switch-demo-role?role=viewer")
        assert viewer_res.status_code == 200
        viewer_token = viewer_res.json()["access_token"]

        # Admin can access user registry
        users_res = await ac.get("/api/v1/auth/users", headers={"Authorization": f"Bearer {admin_token}"})
        assert users_res.status_code == 200
        assert isinstance(users_res.json(), list)

        # Viewer is rejected with 403 Forbidden
        viewer_denied = await ac.get("/api/v1/auth/users", headers={"Authorization": f"Bearer {viewer_token}"})
        assert viewer_denied.status_code == 403
        err_body = viewer_denied.json()
        err_msg = err_body.get("error", {}).get("message", "") or err_body.get("detail", "")
        assert "Operation not permitted" in err_msg


@pytest.mark.asyncio
async def test_csv_import_workflow():
    """Verify CSV import parses, detects columns, and returns import summary."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        csv_sample = (
            "meter_number,timestamp,metric_value,unit,reading_type\n"
            "WM-ACAD-A-IN,2026-10-10T10:00:00Z,1242.8,m3,flow\n"
            "WM-HOSTEL-B-MAIN,2026-10-10T10:00:00Z,4925.3,m3,flow\n"
        )
        res = await ac.post("/api/v1/analytics/import-csv", json={"csv_text": csv_sample})
        assert res.status_code == 200
        data = res.json()
        assert data["rows_processed"] == 2
        assert data["rows_imported"] == 2
        assert data["error_count"] == 0


@pytest.mark.asyncio
async def test_scenario_trigger_and_alert():
    """Verify triggering PIPE_BURST scenario generates expected critical alert."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        admin_res = await ac.post("/api/v1/auth/switch-demo-role?role=admin")
        token = admin_res.json()["access_token"]

        # Trigger PIPE_BURST
        scen_res = await ac.post(
            "/api/v1/scenarios/trigger",
            json={"scenario": "PIPE_BURST"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert scen_res.status_code == 200
        assert scen_res.json()["status"] == "success"

        # Check alert list contains the pipe burst alert
        alerts_res = await ac.get("/api/v1/alerts?severity=CRITICAL")
        assert alerts_res.status_code == 200
        alerts = alerts_res.json()
        assert any(a["rule_name"] == "PIPE_BURST" for a in alerts)


@pytest.mark.asyncio
async def test_simulated_pump_command_confirmation():
    """Verify remote pump command switches state and receives execution confirmation."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # Get a pump
        pumps_res = await ac.get("/api/v1/pumps")
        assert pumps_res.status_code == 200
        pumps = pumps_res.json()
        assert len(pumps) > 0
        pump = pumps[0]
        pump_id = pump["id"]

        staff_res = await ac.post("/api/v1/auth/switch-demo-role?role=maintenance")
        token = staff_res.json()["access_token"]

        # Issue START command
        cmd_res = await ac.post(
            f"/api/v1/pumps/{pump_id}/command",
            json={"command": "START", "notes": "Automated schedule fill"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert cmd_res.status_code == 200
        data = cmd_res.json()
        assert data["status"] == "SUCCESS"
        assert data["pump_status"] == "running"
        assert "command_id" in data
