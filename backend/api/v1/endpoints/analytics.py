import io
import csv
from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, Query, Request, Response, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.services.analytics_service import AnalyticsService
from backend.models.auth import User
from backend.core.security import get_current_user_optional, require_roles

router = APIRouter(prefix="/analytics", tags=["Water Analytics"])


class CsvImportRequest(BaseModel):
    csv_text: str
    column_mapping: Optional[Dict[str, str]] = None


@router.get("/consumption")
async def get_consumption(
    period: str = Query("daily", description="hourly, daily, weekly, or monthly"),
    source: Optional[str] = Query(None, description="all, measured, simulated"),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve comprehensive campus water consumption analytics, KPIs, and block breakdown."""
    return await AnalyticsService.get_consumption_analytics(db=db, period=period, source_filter=source)


@router.post("/import-csv")
async def import_csv_readings(
    req: CsvImportRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Import water meter telemetry readings from CSV payload with column mapping & error reporting."""
    result = await AnalyticsService.import_csv_readings(
        db=db, csv_text=req.csv_text, column_mapping=req.column_mapping
    )
    return result


@router.post("/upload-csv")
async def upload_csv_file(
    request: Request,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Upload raw CSV text or body directly for meter telemetry ingestion."""
    content = await request.body()
    try:
        csv_text = content.decode("utf-8")
    except UnicodeDecodeError:
        csv_text = content.decode("latin-1")

    result = await AnalyticsService.import_csv_readings(db=db, csv_text=csv_text)
    return result


@router.get("/template-csv")
async def download_csv_template():
    """Download standardized CSV template for batch telemetry uploads."""
    csv_data = AnalyticsService.export_csv_template()
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="campus_water_readings_template.csv"'},
    )


@router.get("/export-csv")
async def export_consumption_csv(db: AsyncSession = Depends(get_db)):
    """Export campus water consumption breakdown as CSV."""
    analytics_data = await AnalyticsService.get_consumption_analytics(db=db)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Block Code", "Block Name", "Category", "Occupancy", "Consumption (m3)", "Consumption (L)", "Share (%)", "Liters/Person/Day"])

    for b in analytics_data["block_breakdown"]:
        writer.writerow([
            b["block_code"],
            b["block_name"],
            b["category"],
            b["occupancy"],
            b["consumption_m3"],
            b["consumption_liters"],
            b["percentage_share"],
            b["per_capita_lpd"],
        ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="campus_consumption_report.csv"'},
    )
