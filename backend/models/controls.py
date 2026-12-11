import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import ForeignKey, String, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.models.base import TimeStampedModel


class PumpCommand(TimeStampedModel):
    __tablename__ = "pump_commands"

    pump_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("pumps.id", ondelete="CASCADE"), nullable=False, index=True
    )
    command: Mapped[str] = mapped_column(String(20), nullable=False)  # START, STOP
    status: Mapped[str] = mapped_column(String(30), default="PENDING", index=True)  # PENDING, SUCCESS, FAILED
    requested_by: Mapped[str] = mapped_column(String(100), default="operator")
    requested_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    acknowledged_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    pump: Mapped["Pump"] = relationship("Pump", lazy="selectin")
