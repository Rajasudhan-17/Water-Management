import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_system_info_endpoint(async_client: AsyncClient):
    response = await async_client.get("/api/v1/system/info")
    assert response.status_code == 200

    data = response.json()
    assert "name" in data
    assert "version" in data
    assert "institution_name" in data
    assert "environment" in data
    assert "capabilities" in data
    assert isinstance(data["capabilities"], list)
    assert len(data["capabilities"]) > 0
    assert "api_prefix" in data
    assert data["api_prefix"] == "/api/v1"


@pytest.mark.asyncio
async def test_centralized_error_handling(async_client: AsyncClient):
    response = await async_client.get("/api/v1/non-existent-route")
    assert response.status_code == 404
    data = response.json()
    assert data["success"] is False
    assert "error" in data
    assert data["error"]["code"] == "HTTP_404"
