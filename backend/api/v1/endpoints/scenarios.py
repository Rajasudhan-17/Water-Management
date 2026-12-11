from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.services.scenario_service import ScenarioService
from backend.models.auth import User
from backend.core.security import get_current_user_optional, require_roles

router = APIRouter(prefix="/scenarios", tags=["Scenario Manager"])


class ScenarioTriggerRequest(BaseModel):
    scenario: str  # NORMAL, LEAK, PIPE_BURST, OVERFLOW_RISK, DRY_RUN, POOR_QUALITY, SENSOR_OFFLINE


@router.get("/active")
async def get_active_scenario():
    """Returns currently active campus simulation scenario and parameters."""
    return ScenarioService.get_current_scenario()


@router.post("/trigger")
async def trigger_scenario(
    req: ScenarioTriggerRequest,
    current_user: User = Depends(require_roles(["admin", "maintenance"])),
    db: AsyncSession = Depends(get_db),
):
    """
    Triggers a simulation scenario, adjusting simulator physics, publishing
    MQTT events, and generating corresponding active fault alerts.
    (Requires Maintenance or Admin role).
    """
    res = await ScenarioService.trigger_scenario(db=db, scenario_type=req.scenario)
    if res.get("status") == "error":
        raise HTTPException(status_code=400, detail=res.get("message"))
    return res
