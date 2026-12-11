import io
import csv
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.models.campus import Block
from backend.models.infrastructure import Tank, Pump
from backend.models.telemetry import WaterMeter
from backend.models.alerts import Alert
from backend.services.conservation_service import ConservationService
from backend.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/reports", tags=["Reports & Audits"])


@router.get("/list")
async def list_available_reports():
    """List pre-configured institutional audit reports."""
    now_str = datetime.now(timezone.utc).strftime("%B %Y")
    return [
        {
            "id": "campus-water-audit",
            "title": f"Comprehensive Campus Water Audit ({now_str})",
            "type": "audit",
            "frequency": "Monthly",
            "description": "Full institutional water balance: municipal bulk inflow vs distribution, loss estimation, and per-capita metrics.",
            "export_formats": ["csv", "json"],
        },
        {
            "id": "leak-diagnostic-report",
            "title": "Hydraulic Loss & Fault Diagnostic Report",
            "type": "diagnostic",
            "frequency": "Weekly",
            "description": "Historical incident log of pipe bursts, sustained leakage warnings, abnormal off-peak flows, and resolution statuses.",
            "export_formats": ["csv", "json"],
        },
        {
            "id": "block-consumption-benchmark",
            "title": "Block-wise Benchmarking & Conservation Report",
            "type": "conservation",
            "frequency": "Monthly",
            "description": "Breakdown of all 10 blocks, occupancy variance, conservation targets, and efficiency rankings.",
            "export_formats": ["csv", "json"],
        },
        {
            "id": "rainwater-greywater-sustainability",
            "title": "Campus Water Circularity & Harvest Potential",
            "type": "sustainability",
            "frequency": "Quarterly",
            "description": "Rooftop catchment calculations, greywater recycling yields, and municipal bill reductions.",
            "export_formats": ["csv", "json"],
        },
    ]


@router.get("/generate/{report_id}")
async def generate_report_json(report_id: str, db: AsyncSession = Depends(get_db)):
    """Generate detailed report dataset in JSON format."""
    now = datetime.now(timezone.utc)
    analytics = await AnalyticsService.get_consumption_analytics(db=db)
    conservation = await ConservationService.get_conservation_dashboard(db=db)

    # Fetch alerts for incident diagnostic
    alerts_stmt = select(Alert).order_by(desc(Alert.created_at)).limit(50)
    alerts = (await db.execute(alerts_stmt)).scalars().all()

    if report_id == "campus-water-audit":
        return {
            "report_id": report_id,
            "generated_at": now.isoformat(),
            "institution": "Apex Institute of Technology",
            "reporting_period": "Current Billing Cycle",
            "summary": analytics["kpis"],
            "bulk_inflow_m3": analytics["campus_bulk_inflow_m3"],
            "blocks": analytics["block_breakdown"],
            "financials": conservation["financials"],
        }
    elif report_id == "leak-diagnostic-report":
        return {
            "report_id": report_id,
            "generated_at": now.isoformat(),
            "active_faults_count": sum(1 for a in alerts if a.status == "ACTIVE"),
            "resolved_faults_count": sum(1 for a in alerts if a.status == "RESOLVED"),
            "incidents": [
                {
                    "title": a.title,
                    "severity": a.severity,
                    "source": a.source,
                    "status": a.status,
                    "is_suspected": a.is_suspected,
                    "timestamp": a.created_at.isoformat(),
                    "resolution": a.resolution_notes,
                }
                for a in alerts
            ],
        }
    elif report_id == "block-consumption-benchmark":
        return {
            "report_id": report_id,
            "generated_at": now.isoformat(),
            "benchmarks": conservation["block_comparisons"],
        }
    else:
        return {
            "report_id": report_id,
            "generated_at": now.isoformat(),
            "rainwater": conservation["rainwater_harvesting"],
            "greywater": conservation["greywater_reuse"],
            "recommendations": conservation["recommendations"],
        }


@router.get("/export/{report_id}")
async def export_report_csv(report_id: str, db: AsyncSession = Depends(get_db)):
    """Export specific institutional report directly as a CSV file."""
    output = io.StringIO()
    writer = csv.writer(output)

    if report_id == "leak-diagnostic-report":
        alerts_stmt = select(Alert).order_by(desc(Alert.created_at)).limit(100)
        alerts = (await db.execute(alerts_stmt)).scalars().all()
        writer.writerow(["Title", "Severity", "Source", "Status", "Suspected Fault?", "Detected At", "Resolution Notes"])
        for a in alerts:
            writer.writerow([
                a.title,
                a.severity,
                a.source,
                a.status,
                "Suspected" if a.is_suspected else "Confirmed",
                a.created_at.strftime("%Y-%m-%d %H:%M"),
                a.resolution_notes or "N/A",
            ])
    elif report_id == "block-consumption-benchmark":
        conservation = await ConservationService.get_conservation_dashboard(db=db)
        writer.writerow(["Block Code", "Block Name", "Occupancy", "Actual (m3)", "Target (m3)", "Variance (%)", "Efficiency Score"])
        for b in conservation["block_comparisons"]:
            writer.writerow([
                b["code"],
                b["block_name"],
                b["occupancy"],
                b["actual_m3"],
                b["target_m3"],
                b["variance_pct"],
                b["efficiency_score"],
            ])
    else:
        analytics = await AnalyticsService.get_consumption_analytics(db=db)
        writer.writerow(["Block Code", "Block Name", "Category", "Occupancy", "Consumption (m3)", "Share (%)", "Per Capita (LPD)"])
        for b in analytics["block_breakdown"]:
            writer.writerow([
                b["block_code"],
                b["block_name"],
                b["category"],
                b["occupancy"],
                b["consumption_m3"],
                b["percentage_share"],
                b["per_capita_lpd"],
            ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{report_id}.csv"'},
    )
