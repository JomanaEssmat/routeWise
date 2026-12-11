"""Initial schema: users, trips, plan runs, deliveries.

Revision ID: 0001
Revises:
Create Date: 2026-12-11
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from geoalchemy2 import Geography

revision: str = "0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _point():
    return Geography("POINT", srid=4326, spatial_index=False)


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    op.create_table(
        "users",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("role", sa.String(20), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("vehicle_id", sa.String(10), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.CheckConstraint("role IN ('manager', 'dispatcher', 'driver')", name="users_role_check"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "trips",
        sa.Column("id", sa.BigInteger, primary_key=True),
        sa.Column("departed_at", sa.DateTime(timezone=False), nullable=False),
        sa.Column("origin", _point(), nullable=False),
        sa.Column("destination", _point(), nullable=False),
        sa.Column("dist_km", sa.Float, nullable=False),
        sa.Column("freeflow_min", sa.Float, nullable=False),
        sa.Column("actual_min", sa.Float, nullable=False),
    )
    op.create_index("ix_trips_departed_at", "trips", ["departed_at"])
    op.create_index("ix_trips_origin", "trips", ["origin"], postgresql_using="gist")

    op.create_table(
        "plan_runs",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("shift_day", sa.Date, nullable=False),
        sa.Column("trigger", sa.String(20), nullable=False),
        sa.Column("orders", sa.Integer, nullable=False),
        sa.Column("vehicles", sa.Integer, nullable=False),
        sa.Column("paths_ms", sa.Integer, nullable=False),
        sa.Column("predict_ms", sa.Integer, nullable=False),
        sa.Column("solve_ms", sa.Integer, nullable=False),
        sa.Column("total_ms", sa.Integer, nullable=False),
        sa.Column("planned_km", sa.Float, nullable=False),
        sa.Column("baseline_km", sa.Float, nullable=False),
        sa.Column("at_risk", sa.Integer, nullable=False),
    )
    op.create_index("ix_plan_runs_created_at", "plan_runs", ["created_at"])

    op.create_table(
        "deliveries",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("shift_day", sa.Date, nullable=False),
        sa.Column("order_id", sa.String(20), nullable=False),
        sa.Column("area", sa.String(40), nullable=False),
        sa.Column("vehicle_id", sa.String(10), nullable=False),
        sa.Column("location", _point(), nullable=False),
        sa.Column("due_min", sa.Float, nullable=False),
        sa.Column("arrived_min", sa.Float, nullable=False),
        sa.Column("late_min", sa.Float, nullable=False),
        sa.Column("urgent", sa.Boolean, nullable=False, server_default=sa.false()),
    )
    op.create_index("ix_deliveries_shift_day", "deliveries", ["shift_day"])
    op.create_index("ix_deliveries_location", "deliveries", ["location"], postgresql_using="gist")


def downgrade() -> None:
    op.drop_table("deliveries")
    op.drop_table("plan_runs")
    op.drop_table("trips")
    op.drop_table("users")
