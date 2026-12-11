import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import Float, ForeignKey, String, Boolean, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.models.base import TimeStampedModel
from backend.database.session import Base


class WaterMeter(TimeStampedModel):
    __tablename__ = "water_meters"

    meter_number: Mapped[str] = mapped_column(String(60), nullable=False, unique=True)
    block_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("blocks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    meter_type: Mapped[str] = mapped_column(
        String(50), default="electromagnetic"
    )  # electromagnetic, ultrasonic, mechanical, digital_pulse
    location_tag: Mapped[str] = mapped_column(
        String(50), default="inlet"
    )  # inlet, outlet, sub_distribution, bypass
    current_flow_rate_lpm: Mapped[float] = mapped_column(Float, default=0.0)
    totalizer_m3: Mapped[float] = mapped_column(Float, default=0.0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    block: Mapped["Block"] = relationship("Block", back_populates="meters", lazy="selectin")
    readings: Mapped[list["WaterReading"]] = relationship(
        "WaterReading", back_populates="meter", cascade="all, delete-orphan", lazy="selectin"
    )


class SensorDevice(TimeStampedModel):
    __tablename__ = "sensor_devices"

    device_eui: Mapped[str] = mapped_column(String(60), nullable=False, unique=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    block_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("blocks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    tank_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("tanks.id", ondelete="SET NULL"), nullable=True, index=True
    )
    sensor_type: Mapped[str] = mapped_column(
        String(50), default="level_ultrasonic"
    )  # level_ultrasonic, level_hydrostatic, ph, tds, turbidity, chlorine, pressure
    protocol: Mapped[str] = mapped_column(
        String(30), default="mqtt"
    )  # mqtt, modbus_rtu, http_rest, lora
    status: Mapped[str] = mapped_column(
        String(30), default="online"
    )  # online, offline, calibrating
    battery_pct: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    block: Mapped["Block"] = relationship("Block", back_populates="sensor_devices", lazy="selectin")
    tank: Mapped[Optional["Tank"]] = relationship("Tank", back_populates="sensor_devices", lazy="selectin")
    readings: Mapped[list["WaterReading"]] = relationship(
        "WaterReading", back_populates="sensor_device", cascade="all, delete-orphan", lazy="selectin"
    )


class WaterReading(Base):
    __tablename__ = "water_readings"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4, index=True)
    reading_type: Mapped[str] = mapped_column(
        String(50), default="level"
    )  # level, flow, quality, pump_status, pressure
    metric_name: Mapped[str] = mapped_column(
        String(60), nullable=False
    )  # volume_liters, level_pct, flow_lpm, ph, tds_ppm, turbidity_ntu, power_kw
    metric_value: Mapped[float] = mapped_column(Float, nullable=False)
    unit: Mapped[str] = mapped_column(String(30), nullable=False)
    quality_flag: Mapped[str] = mapped_column(String(30), default="good")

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
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    tank: Mapped[Optional["Tank"]] = relationship("Tank", back_populates="readings")
    pump: Mapped[Optional["Pump"]] = relationship("Pump", back_populates="readings")
    meter: Mapped[Optional["WaterMeter"]] = relationship("WaterMeter", back_populates="readings")
    sensor_device: Mapped[Optional["SensorDevice"]] = relationship("SensorDevice", back_populates="readings")
