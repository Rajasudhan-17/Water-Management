"""
Integration tests for Campus Water Management System Phase 1 endpoints.
Verifies system health, environment propagation, and API contracts.
"""
import pytest
from httpx import ASGITransport, AsyncClient
from backend.main import app


@pytest.mark.asyncio
async def test_full_system_health_and_info_contract():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Health endpoint contract
        health_res = await client.get("/api/v1/health")
        assert health_res.status_code == 200
        health_data = health_res.json()

        assert health_data["status"] in ["healthy", "degraded"]
        assert "uptime_seconds" in health_data
        assert "database_connected" in health_data

        # 2. System info endpoint contract
        system_res = await client.get("/api/v1/system/info")
        assert system_res.status_code == 200
        system_data = system_res.json()

        assert system_data["name"] == "Campus Water Management System"
        assert system_data["institution_name"] == "Apex Institute of Technology"
        assert "/api/v1" in system_data["api_prefix"]
        assert len(system_data["capabilities"]) > 0

        # 3. Non-existent route 404 centralized exception handler contract
        invalid_res = await client.get("/api/v1/undefined-endpoint")
        assert invalid_res.status_code == 404
        invalid_data = invalid_res.json()
        assert invalid_data["success"] is False
        assert invalid_data["error"]["code"] == "HTTP_404"
