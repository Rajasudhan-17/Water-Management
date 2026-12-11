import uuid
from typing import List, Optional
from sqlalchemy import Float, ForeignKey, Integer, String, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.models.base import TimeStampedModel


class Campus(TimeStampedModel):
    __tablename__ = "campuses"

    name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    code: Mapped[str] = mapped_column(String(20), nullable=False, unique=True)
    location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    blocks: Mapped[List["Block"]] = relationship(
        "Block", back_populates="campus", cascade="all, delete-orphan", lazy="selectin"
    )
    pipelines: Mapped[List["Pipeline"]] = relationship(
        "Pipeline", back_populates="campus", cascade="all, delete-orphan", lazy="selectin"
    )


class Block(TimeStampedModel):
    __tablename__ = "blocks"

    name: Mapped[str] = mapped_column(String(120), nullable=False)
    code: Mapped[str] = mapped_column(String(30), nullable=False, unique=True)
    campus_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("campuses.id", ondelete="CASCADE"), nullable=False, index=True
    )
    category: Mapped[str] = mapped_column(
        String(50), default="academic"
    )  # academic, residential, administrative, utility, amenity
    floors: Mapped[int] = mapped_column(Integer, default=1)
    occupancy_estimate: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(
        String(30), default="operational"
    )  # operational, standby, maintenance
    description: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    campus: Mapped["Campus"] = relationship("Campus", back_populates="blocks")
    tanks: Mapped[List["Tank"]] = relationship(
        "Tank", back_populates="block", cascade="all, delete-orphan", lazy="selectin"
    )
    pumps: Mapped[List["Pump"]] = relationship(
        "Pump", back_populates="block", cascade="all, delete-orphan", lazy="selectin"
    )
    meters: Mapped[List["WaterMeter"]] = relationship(
        "WaterMeter", back_populates="block", cascade="all, delete-orphan", lazy="selectin"
    )
    sensor_devices: Mapped[List["SensorDevice"]] = relationship(
        "SensorDevice", back_populates="block", cascade="all, delete-orphan", lazy="selectin"
    )
