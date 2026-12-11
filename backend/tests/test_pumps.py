import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_crud_pump_workflow(async_client: AsyncClient):
    blocks_res = await async_client.get("/api/v1/blocks")
    assert blocks_res.status_code == 200
    block_id = blocks_res.json()[0]["id"]

    payload = {
        "name": "Integration Test Booster Pump",
        "pump_type": "booster",
        "rated_flow_lpm": 120.0,
        "power_kw": 3.0,
        "status": "stopped",
        "is_auto_mode": True,
        "block_id": block_id,
        "is_demo": False,
    }
    create_res = await async_client.post("/api/v1/pumps", json=payload)
    assert create_res.status_code == 201
    pump_data = create_res.json()
    pump_id = pump_data["id"]

    get_res = await async_client.get(f"/api/v1/pumps/{pump_id}")
    assert get_res.status_code == 200
    assert get_res.json()["name"] == "Integration Test Booster Pump"

    update_res = await async_client.put(
        f"/api/v1/pumps/{pump_id}",
        json={"status": "running"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["status"] == "running"

    del_res = await async_client.delete(f"/api/v1/pumps/{pump_id}")
    assert del_res.status_code == 204
