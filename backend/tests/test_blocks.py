import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_list_blocks(async_client: AsyncClient):
    response = await async_client.get("/api/v1/blocks")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 10
    # Verify presence of demo blocks
    block_names = [b["name"] for b in data]
    assert "Academic A" in block_names
    assert "Science/Labs" in block_names
    assert "Boys' Hostel" in block_names
    assert "Girls' Hostel" in block_names


@pytest.mark.asyncio
async def test_crud_block_workflow(async_client: AsyncClient):
    # 1. Get an existing campus id from blocks list
    list_res = await async_client.get("/api/v1/blocks")
    campus_id = list_res.json()[0]["campus_id"]

    # 2. Create new block
    payload = {
        "name": "Innovation & Robotics Lab",
        "code": "BLK-INNOV-01",
        "campus_id": campus_id,
        "category": "academic",
        "floors": 3,
        "occupancy_estimate": 150,
        "status": "operational",
        "description": "Robotics and AI incubator block",
        "is_demo": False,
    }
    create_res = await async_client.post("/api/v1/blocks", json=payload)
    assert create_res.status_code == 201
    created_block = create_res.json()
    block_id = created_block["id"]
    assert created_block["name"] == "Innovation & Robotics Lab"
    assert created_block["code"] == "BLK-INNOV-01"

    # 3. Get block details
    detail_res = await async_client.get(f"/api/v1/blocks/{block_id}")
    assert detail_res.status_code == 200
    assert detail_res.json()["id"] == block_id

    # 4. Update block
    update_res = await async_client.put(
        f"/api/v1/blocks/{block_id}",
        json={"name": "Innovation & AI Hub", "occupancy_estimate": 200},
    )
    assert update_res.status_code == 200
    assert update_res.json()["name"] == "Innovation & AI Hub"
    assert update_res.json()["occupancy_estimate"] == 200

    # 5. Delete block
    del_res = await async_client.delete(f"/api/v1/blocks/{block_id}")
    assert del_res.status_code == 204

    # 6. Verify 404 after delete
    verify_res = await async_client.get(f"/api/v1/blocks/{block_id}")
    assert verify_res.status_code == 404
