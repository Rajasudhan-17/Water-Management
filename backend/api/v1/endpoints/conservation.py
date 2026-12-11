from typing import Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.services.conservation_service import ConservationService

router = APIRouter(prefix="/conservation", tags=["Conservation & Forecasting"])


class RainwaterCalculationRequest(BaseModel):
    roof_area_sqm: float = Field(..., gt=0, description="Rooftop catchment area in square meters")
    rainfall_mm: float = Field(..., gt=0, description="Annual or seasonal rainfall in millimeters")
    runoff_coefficient: float = Field(0.85, ge=0.5, le=1.0, description="Runoff coefficient")
    filter_efficiency: float = Field(0.90, ge=0.5, le=1.0, description="First-flush filter efficiency")


@router.get("/dashboard")
async def get_conservation_dashboard(db: AsyncSession = Depends(get_db)):
    """Retrieve campus water conservation metrics, forecast, budgets, and savings."""
    return await ConservationService.get_conservation_dashboard(db=db)


@router.post("/calculate-rainwater")
async def calculate_rainwater(req: RainwaterCalculationRequest):
    """Interactive rainwater harvesting calculation given rooftop area and local rainfall."""
    return ConservationService.calculate_rainwater_custom(
        roof_area_sqm=req.roof_area_sqm,
        rainfall_mm=req.rainfall_mm,
        runoff_coeff=req.runoff_coefficient,
        filter_eff=req.filter_efficiency,
    )
