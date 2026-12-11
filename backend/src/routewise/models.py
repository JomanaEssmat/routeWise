"""PostGIS schema. Migrations live in ``migrations/``; this module is their source of truth."""

from __future__ import annotations

from datetime import date, datetime

from geoalchemy2 import Geography
from sqlalchemy import BigInteger, Boolean, Date, DateTime, Float, Integer, String, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(20))  # manager | dispatcher | driver
    password_hash: Mapped[str] = mapped_column(String(255))
    vehicle_id: Mapped[str | None] = mapped_column(String(10), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Trip(Base):
    """Historical (synthetic) trips: the data the ETA model learns from."""

    __tablename__ = "trips"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    departed_at: Mapped[datetime] = mapped_column(DateTime(timezone=False), index=True)
    origin = mapped_column(Geography("POINT", srid=4326, spatial_index=True), nullable=False)
    destination = mapped_column(Geography("POINT", srid=4326, spatial_index=False), nullable=False)
    dist_km: Mapped[float] = mapped_column(Float)
    freeflow_min: Mapped[float] = mapped_column(Float)
    actual_min: Mapped[float] = mapped_column(Float)


class PlanRun(Base):
    """Every optimisation the live system ran, with measured timings."""

    __tablename__ = "plan_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), index=True
    )
    shift_day: Mapped[date] = mapped_column(Date)
    trigger: Mapped[str] = mapped_column(String(20))
    orders: Mapped[int] = mapped_column(Integer)
    vehicles: Mapped[int] = mapped_column(Integer)
    paths_ms: Mapped[int] = mapped_column(Integer)
    predict_ms: Mapped[int] = mapped_column(Integer)
    solve_ms: Mapped[int] = mapped_column(Integer)
    total_ms: Mapped[int] = mapped_column(Integer)
    planned_km: Mapped[float] = mapped_column(Float)
    baseline_km: Mapped[float] = mapped_column(Float)
    at_risk: Mapped[int] = mapped_column(Integer)


class Delivery(Base):
    """Completed deliveries from the live simulation."""

    __tablename__ = "deliveries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    shift_day: Mapped[date] = mapped_column(Date, index=True)
    order_id: Mapped[str] = mapped_column(String(20))
    area: Mapped[str] = mapped_column(String(40))
    vehicle_id: Mapped[str] = mapped_column(String(10))
    location = mapped_column(Geography("POINT", srid=4326, spatial_index=True), nullable=False)
    due_min: Mapped[float] = mapped_column(Float)
    arrived_min: Mapped[float] = mapped_column(Float)
    late_min: Mapped[float] = mapped_column(Float)
    urgent: Mapped[bool] = mapped_column(Boolean, default=False)
