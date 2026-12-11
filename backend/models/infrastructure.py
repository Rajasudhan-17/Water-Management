import uuid
from typing import List, Optional
from sqlalchemy import Float, ForeignKey, Integer, String, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.models.base import TimeStampedModel


class Tank(TimeStampedModel):
    __tablename__ = "tanks"

    name: Mapped[str] = mapped_column(String(120), nullable=False)
    tank_type: Mapped[str] = mapped_column(
        String(50), default="overhead"
    )  # overhead, underground_sump, rainwater_cistern, treated_greywater
    capacity_liters: Mapped[float] = mapped_column(Float, nullable=False)
    current_volume_liters: Mapped[float] = mapped_column(Float, default=0.0)
    current_level_pct: Mapped[float] = mapped_column(Float, default=0.0)
    min_threshold_pct: Mapped[float] = mapped_column(Float, default=20.0)
    overflow_threshold_pct: Mapped[float] = mapped_column(Float, default=90.0)
    block_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("blocks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    is_operational: Mapped[bool] = mapped_column(Boolean, default=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    block: Mapped["Block"] = relationship("Block", back_populates="tanks", lazy="selectin")
    sensor_devices: Mapped[List["SensorDevice"]] = relationship(
        "SensorDevice", back_populates="tank", cascade="all, delete-orphan", lazy="selectin"
    )
    readings: Mapped[List["WaterReading"]] = relationship(
        "WaterReading", back_populates="tank", cascade="all, delete-orphan", lazy="selectin"
    )


class Pump(TimeStampedModel):
    __tablename__ = "pumps"

    name: Mapped[str] = mapped_column(String(120), nullable=False)
    pump_type: Mapped[str] = mapped_column(
        String(50), default="booster"
    )  # submersible, booster, transfer, dosing
    rated_flow_lpm: Mapped[float] = mapped_column(Float, default=100.0)
    power_kw: Mapped[float] = mapped_column(Float, default=3.7)
    status: Mapped[str] = mapped_column(
        String(30), default="stopped"
    )  # stopped, running, trip, maintenance
    is_auto_mode: Mapped[bool] = mapped_column(Boolean, default=True)
    block_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("blocks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_tank_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("tanks.id", ondelete="SET NULL"), nullable=True
    )
    destination_tank_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("tanks.id", ondelete="SET NULL"), nullable=True
    )
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    block: Mapped["Block"] = relationship("Block", back_populates="pumps", lazy="selectin")
    source_tank: Mapped[Optional["Tank"]] = relationship(
        "Tank", foreign_keys=[source_tank_id], lazy="selectin"
    )
    destination_tank: Mapped[Optional["Tank"]] = relationship(
        "Tank", foreign_keys=[destination_tank_id], lazy="selectin"
    )
    readings: Mapped[List["WaterReading"]] = relationship(
        "WaterReading", back_populates="pump", cascade="all, delete-orphan", lazy="selectin"
    )


class Pipeline(TimeStampedModel):
    __tablename__ = "pipelines"

    name: Mapped[str] = mapped_column(String(120), nullable=False)
    campus_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("campuses.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_block_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("blocks.id", ondelete="SET NULL"), nullable=True
    )
    destination_block_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("blocks.id", ondelete="SET NULL"), nullable=True
    )
    diameter_mm: Mapped[float] = mapped_column(Float, default=100.0)
    material: Mapped[str] = mapped_column(String(50), default="hdpe")  # cpvc, hdpe, gi, ductile_iron
    length_meters: Mapped[float] = mapped_column(Float, default=50.0)
    pressure_rating_bar: Mapped[float] = mapped_column(Float, default=10.0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    campus: Mapped["Campus"] = relationship("Campus", back_populates="pipelines")
    source_block: Mapped[Optional["Block"]] = relationship(
        "Block", foreign_keys=[source_block_id], lazy="selectin"
    )
    destination_block: Mapped[Optional["Block"]] = relationship(
        "Block", foreign_keys=[destination_block_id], lazy="selectin"
    )
