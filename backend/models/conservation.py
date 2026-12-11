import uuid
from typing import Optional
from sqlalchemy import Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.models.base import TimeStampedModel


class WaterBudget(TimeStampedModel):
    __tablename__ = "water_budgets"

    period_type: Mapped[str] = mapped_column(String(30), default="monthly")  # monthly, daily
    target_liters: Mapped[float] = mapped_column(Float, nullable=False)
    year: Mapped[int] = mapped_column(Integer, nullable=False)
    month: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # 1-12 or None for annual
    campus_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("campuses.id", ondelete="CASCADE"), nullable=True, index=True
    )
    block_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("blocks.id", ondelete="CASCADE"), nullable=True, index=True
    )

    block: Mapped[Optional["Block"]] = relationship("Block", lazy="selectin")


class RainwaterHarvesting(TimeStampedModel):
    __tablename__ = "rainwater_harvesting"

    block_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("blocks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    roof_area_sqm: Mapped[float] = mapped_column(Float, default=1200.0)
    annual_rainfall_mm: Mapped[float] = mapped_column(Float, default=950.0)
    runoff_coefficient: Mapped[float] = mapped_column(Float, default=0.85)  # typically 0.8-0.9 for metal/concrete roofs
    filter_efficiency: Mapped[float] = mapped_column(Float, default=0.90)  # typically 0.85-0.95
    actual_captured_liters: Mapped[float] = mapped_column(Float, default=0.0)

    block: Mapped["Block"] = relationship("Block", lazy="selectin")


class GreywaterLog(TimeStampedModel):
    __tablename__ = "greywater_logs"

    block_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("blocks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    treatment_capacity_lpd: Mapped[float] = mapped_column(Float, default=15000.0)
    current_reused_liters: Mapped[float] = mapped_column(Float, default=10500.0)
    application: Mapped[str] = mapped_column(String(120), default="Landscape Irrigation & Flushing")

    block: Mapped["Block"] = relationship("Block", lazy="selectin")


class WaterTariff(TimeStampedModel):
    __tablename__ = "water_tariffs"

    tier_name: Mapped[str] = mapped_column(String(100), nullable=False)
    min_liters: Mapped[float] = mapped_column(Float, default=0.0)
    max_liters: Mapped[Optional[float]] = mapped_column(Float, nullable=True)  # None for infinity
    rate_per_kl: Mapped[float] = mapped_column(Float, default=1.75)  # Cost per kilo-liter (1,000 L)
    currency: Mapped[str] = mapped_column(String(10), default="USD")
