import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import ForeignKey, String, Boolean, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.models.base import TimeStampedModel


class Alert(TimeStampedModel):
    __tablename__ = "alerts"

    rule_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    severity: Mapped[str] = mapped_column(String(30), default="WARNING", index=True)  # CRITICAL, WARNING, INFO
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    message: Mapped[str] = mapped_column(String(500), nullable=False)
    source: Mapped[str] = mapped_column(String(120), nullable=False)
    evidence: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON string of sensor trigger readings
    status: Mapped[str] = mapped_column(String(30), default="ACTIVE", index=True)  # ACTIVE, ACKNOWLEDGED, RESOLVED
    is_suspected: Mapped[bool] = mapped_column(Boolean, default=True)  # True = suspected fault, False = confirmed physical issue

    block_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("blocks.id", ondelete="SET NULL"), nullable=True, index=True
    )
    tank_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("tanks.id", ondelete="SET NULL"), nullable=True, index=True
    )
    pump_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("pumps.id", ondelete="SET NULL"), nullable=True, index=True
    )
    meter_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("water_meters.id", ondelete="SET NULL"), nullable=True, index=True
    )
    sensor_device_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("sensor_devices.id", ondelete="SET NULL"), nullable=True, index=True
    )

    acknowledged_by: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    acknowledged_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    resolved_by: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    resolution_notes: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    block: Mapped[Optional["Block"]] = relationship("Block", lazy="selectin")
    tank: Mapped[Optional["Tank"]] = relationship("Tank", lazy="selectin")
    pump: Mapped[Optional["Pump"]] = relationship("Pump", lazy="selectin")
    meter: Mapped[Optional["WaterMeter"]] = relationship("WaterMeter", lazy="selectin")
    sensor_device: Mapped[Optional["SensorDevice"]] = relationship("SensorDevice", lazy="selectin")
