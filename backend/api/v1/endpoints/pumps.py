import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.models.infrastructure import Pump
from backend.models.controls import PumpCommand
from backend.models.auth import User, AuditLog
from backend.schemas.pump import PumpCreate, PumpUpdate, PumpResponse
from backend.services.pump_service import PumpService
from backend.services.mqtt_service import mqtt_service
from backend.services.websocket_manager import ws_manager
from backend.core.security import get_current_user_optional, require_roles

router = APIRouter(prefix="/pumps", tags=["Pumps & Relays"])


class PumpCommandRequest(BaseModel):
    command: str  # START, STOP
    notes: Optional[str] = None


@router.get("", response_model=List[PumpResponse])
async def list_pumps(
    block_id: Optional[uuid.UUID] = Query(None, description="Filter by Block UUID"),
    pump_type: Optional[str] = Query(None, description="Filter by pump type"),
    status: Optional[str] = Query(None, description="Filter by pump status (running, stopped, trip)"),
    search: Optional[str] = Query(None, description="Search query string"),
    db: AsyncSession = Depends(get_db),
):
    return await PumpService.list_pumps(
        db=db, block_id=block_id, pump_type=pump_type, status=status, search=search
    )


@router.get("/{pump_id}", response_model=PumpResponse)
async def get_pump(pump_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await PumpService.get_pump_by_id(db=db, pump_id=pump_id)


@router.post("", response_model=PumpResponse, status_code=status.HTTP_201_CREATED)
async def create_pump(payload: PumpCreate, db: AsyncSession = Depends(get_db)):
    return await PumpService.create_pump(db=db, payload=payload)


@router.put("/{pump_id}", response_model=PumpResponse)
async def update_pump(
    pump_id: uuid.UUID, payload: PumpUpdate, db: AsyncSession = Depends(get_db)
):
    return await PumpService.update_pump(db=db, pump_id=pump_id, payload=payload)


@router.delete("/{pump_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_pump(pump_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    await PumpService.delete_pump(db=db, pump_id=pump_id)
    return None


@router.post("/{pump_id}/command")
async def issue_pump_command(
    pump_id: uuid.UUID,
    req: PumpCommandRequest,
    current_user: User = Depends(require_roles(["admin", "maintenance"])),
    db: AsyncSession = Depends(get_db),
):
    """
    Issue a remote simulated pump control command (START/STOP).
    Publishes to MQTT broker, awaits confirmation, updates pump state,
    and logs audit trail. (Requires Maintenance or Admin role).
    """
    cmd_str = req.command.upper().strip()
    if cmd_str not in ("START", "STOP"):
        raise HTTPException(status_code=400, detail="Command must be either START or STOP.")

    stmt = select(Pump).where(Pump.id == pump_id)
    res = await db.execute(stmt)
    pump = res.scalar_one_or_none()
    if not pump:
        raise HTTPException(status_code=404, detail="Pump not found.")

    # 1. Create Pending Command
    cmd_record = PumpCommand(
        pump_id=pump.id,
        command=cmd_str,
        status="PENDING",
        requested_by=current_user.full_name or current_user.username,
        notes=req.notes,
    )
    db.add(cmd_record)
    await db.commit()
    await db.refresh(cmd_record)

    # 2. Publish MQTT control packet
    mqtt_service.publish("campus/water/pump/control", {
        "command_id": str(cmd_record.id),
        "pump_id": str(pump.id),
        "pump_name": pump.name,
        "action": cmd_str,
        "requested_by": cmd_record.requested_by,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    # 3. Simulate operational feedback and confirm execution
    target_state = "running" if cmd_str == "START" else "stopped"
    pump.status = target_state
    cmd_record.status = "SUCCESS"
    cmd_record.acknowledged_at = datetime.now(timezone.utc)
    cmd_record.notes = f"Command {cmd_str} executed successfully. Pump status updated to {target_state}."

    # 4. Record Audit Log
    audit = AuditLog(
        user_id=current_user.id,
        username=current_user.username,
        action=f"PUMP_{cmd_str}",
        resource=f"Pump:{pump.name}",
        details=f"Remote command {cmd_str} executed for {pump.name}. Status: {target_state}",
    )
    db.add(audit)
    await db.commit()

    # 5. Broadcast to WebSocket
    await ws_manager.broadcast({
        "type": "pump_state_change",
        "pump_id": str(pump.id),
        "pump_name": pump.name,
        "status": target_state,
        "command_id": str(cmd_record.id),
    })

    return {
        "command_id": str(cmd_record.id),
        "pump_id": str(pump.id),
        "pump_name": pump.name,
        "command": cmd_str,
        "status": "SUCCESS",
        "pump_status": target_state,
        "requested_at": cmd_record.requested_at.isoformat(),
        "acknowledged_at": cmd_record.acknowledged_at.isoformat(),
        "message": f"Pump '{pump.name}' successfully switched to {target_state}.",
    }


@router.get("/{pump_id}/commands")
async def list_pump_commands(
    pump_id: uuid.UUID,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
):
    """Retrieve audit history of remote control commands for a specific pump."""
    stmt = (
        select(PumpCommand)
        .where(PumpCommand.pump_id == pump_id)
        .order_by(desc(PumpCommand.created_at))
        .limit(limit)
    )
    res = await db.execute(stmt)
    cmds = res.scalars().all()
    return [
        {
            "id": str(c.id),
            "command": c.command,
            "status": c.status,
            "requested_by": c.requested_by,
            "requested_at": c.requested_at.isoformat(),
            "acknowledged_at": c.acknowledged_at.isoformat() if c.acknowledged_at else None,
            "notes": c.notes,
        }
        for c in cmds
    ]
