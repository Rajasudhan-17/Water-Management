import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_crud_tank_workflow(async_client: AsyncClient):
    # 1. Get a block ID
    blocks_res = await async_client.get("/api/v1/blocks")
    assert blocks_res.status_code == 200
    block_id = blocks_res.json()[0]["id"]

    # 2. Create a tank
    payload = {
        "name": "Integration Test Sump Tank",
        "tank_type": "underground_sump",
        "capacity_liters": 15000.0,
        "current_volume_liters": 7500.0,
        "current_level_pct": 50.0,
        "min_threshold_pct": 20.0,
        "overflow_threshold_pct": 90.0,
        "block_id": block_id,
        "is_operational": True,
        "is_demo": False,
    }
    create_res = await async_client.post("/api/v1/tanks", json=payload)
    assert create_res.status_code == 201
    tank_data = create_res.json()
    tank_id = tank_data["id"]
    assert tank_data["name"] == "Integration Test Sump Tank"
    assert tank_data["capacity_liters"] == 15000.0

    # 3. Retrieve tank
    get_res = await async_client.get(f"/api/v1/tanks/{tank_id}")
    assert get_res.status_code == 200
    assert get_res.json()["id"] == tank_id

    # 4. Update tank
    update_res = await async_client.put(
        f"/api/v1/tanks/{tank_id}",
        json={"current_volume_liters": 9000.0},
    )
    assert update_res.status_code == 200
    assert update_res.json()["current_volume_liters"] == 9000.0
    assert update_res.json()["current_level_pct"] == 60.0

    # 5. Delete tank
    del_res = await async_client.delete(f"/api/v1/tanks/{tank_id}")
    assert del_res.status_code == 204
