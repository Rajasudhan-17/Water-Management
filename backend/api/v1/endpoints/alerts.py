import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import select, desc, func, and_
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.models.alerts import Alert
from backend.models.auth import User
from backend.core.security import get_current_user_optional, require_roles
from backend.services.websocket_manager import ws_manager

router = APIRouter(prefix="/alerts", tags=["Alert Center"])


class AcknowledgeRequest(BaseModel):
    assigned_to: Optional[str] = "Maintenance Duty Engineer"
    notes: Optional[str] = None


class ResolveRequest(BaseModel):
    resolution_notes: str
    is_confirmed_physical_issue: bool = False


@router.get("")
async def list_alerts(
    status_filter: Optional[str] = Query(None, alias="status"),
    severity_filter: Optional[str] = Query(None, alias="severity"),
    block_id: Optional[uuid.UUID] = Query(None),
    limit: int = Query(50, le=200),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve campus water fault alerts with filtering options."""
    stmt = select(Alert).order_by(desc(Alert.created_at))

    conditions = []
    if status_filter:
        conditions.append(Alert.status == status_filter.upper())
    if severity_filter:
        conditions.append(Alert.severity == severity_filter.upper())
    if block_id:
        conditions.append(Alert.block_id == block_id)

    if conditions:
        stmt = stmt.where(and_(*conditions))

    stmt = stmt.limit(limit)
    res = await db.execute(stmt)
    alerts = res.scalars().all()

    return [
        {
            "id": str(a.id),
            "rule_name": a.rule_name,
            "severity": a.severity,
            "title": a.title,
            "message": a.message,
            "source": a.source,
            "evidence": a.evidence,
            "status": a.status,
            "is_suspected": a.is_suspected,
            "block_id": str(a.block_id) if a.block_id else None,
            "block_name": a.block.name if a.block else None,
            "tank_id": str(a.tank_id) if a.tank_id else None,
            "pump_id": str(a.pump_id) if a.pump_id else None,
            "meter_id": str(a.meter_id) if a.meter_id else None,
            "acknowledged_by": a.acknowledged_by,
            "acknowledged_at": a.acknowledged_at.isoformat() if a.acknowledged_at else None,
            "resolved_by": a.resolved_by,
            "resolved_at": a.resolved_at.isoformat() if a.resolved_at else None,
            "resolution_notes": a.resolution_notes,
            "is_demo": a.is_demo,
            "created_at": a.created_at.isoformat(),
        }
        for a in alerts
    ]


@router.get("/summary")
async def get_alerts_summary(db: AsyncSession = Depends(get_db)):
    """Summary counts for active alerts by severity."""
    stmt_active_crit = select(func.count(Alert.id)).where(Alert.status == "ACTIVE", Alert.severity == "CRITICAL")
    stmt_active_warn = select(func.count(Alert.id)).where(Alert.status == "ACTIVE", Alert.severity == "WARNING")
    stmt_ack = select(func.count(Alert.id)).where(Alert.status == "ACKNOWLEDGED")
    stmt_res = select(func.count(Alert.id)).where(Alert.status == "RESOLVED")

    crit_count = (await db.execute(stmt_active_crit)).scalar() or 0
    warn_count = (await db.execute(stmt_active_warn)).scalar() or 0
    ack_count = (await db.execute(stmt_ack)).scalar() or 0
    res_count = (await db.execute(stmt_res)).scalar() or 0

    return {
        "critical_active": crit_count,
        "warning_active": warn_count,
        "acknowledged": ack_count,
        "resolved_total": res_count,
        "total_active": crit_count + warn_count,
    }


@router.post("/{alert_id}/acknowledge")
async def acknowledge_alert(
    alert_id: uuid.UUID,
    req: AcknowledgeRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Acknowledge an active alert and assign to maintenance staff."""
    stmt = select(Alert).where(Alert.id == alert_id)
    res = await db.execute(stmt)
    alert = res.scalar_one_or_none()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")

    alert.status = "ACKNOWLEDGED"
    alert.acknowledged_by = current_user.full_name if current_user else req.assigned_to
    alert.acknowledged_at = datetime.now(timezone.utc)
    if req.notes:
        alert.resolution_notes = f"Acknowledge note: {req.notes}"

    await db.commit()
    await db.refresh(alert)

    # Broadcast updated status
    await ws_manager.broadcast({
        "type": "alert_acknowledged",
        "alert_id": str(alert.id),
        "status": alert.status,
        "acknowledged_by": alert.acknowledged_by,
    })

    return {"status": "success", "message": f"Alert {alert.title} acknowledged.", "alert_id": str(alert.id)}


@router.post("/{alert_id}/resolve")
async def resolve_alert(
    alert_id: uuid.UUID,
    req: ResolveRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """Mark an alert as resolved with audit commentary."""
    stmt = select(Alert).where(Alert.id == alert_id)
    res = await db.execute(stmt)
    alert = res.scalar_one_or_none()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")

    alert.status = "RESOLVED"
    alert.resolved_by = current_user.full_name if current_user else "Duty Engineer"
    alert.resolved_at = datetime.now(timezone.utc)
    alert.resolution_notes = req.resolution_notes
    if req.is_confirmed_physical_issue:
        alert.is_suspected = False

    await db.commit()
    await db.refresh(alert)

    await ws_manager.broadcast({
        "type": "alert_resolved",
        "alert_id": str(alert.id),
        "status": alert.status,
        "resolved_by": alert.resolved_by,
    })

    return {"status": "success", "message": "Alert marked as resolved.", "alert_id": str(alert.id)}
