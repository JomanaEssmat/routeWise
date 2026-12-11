"""Startup tasks: apply migrations, create demo accounts, load the trip history."""

from __future__ import annotations

import asyncio
import csv
import gzip
import logging
from datetime import datetime
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import func, select, text

from routewise.config import get_settings
from routewise.db import get_engine
from routewise.models import Trip, User
from routewise.security import hash_password

log = logging.getLogger(__name__)

DEMO_USERS = [
    ("manager@routewise.demo", "Mona Adel", "manager", None),
    ("dispatcher@routewise.demo", "Dina Khaled", "dispatcher", None),
    ("driver@routewise.demo", "Ahmed Hassan", "driver", "V-01"),
]


def _alembic_config() -> Config:
    cfg = Config()
    cfg.set_main_option("script_location", str(Path(__file__).parent / "migrations"))
    return cfg


async def migrate() -> None:
    # env.py runs its own event loop, so run Alembic in a worker thread.
    await asyncio.to_thread(command.upgrade, _alembic_config(), "head")


async def seed_users() -> None:
    s = get_settings()
    async with get_engine().begin() as conn:
        count = (await conn.execute(select(func.count()).select_from(User))).scalar_one()
        if count:
            return
        password = hash_password(s.demo_password)
        await conn.execute(
            User.__table__.insert(),
            [
                {"email": e, "name": n, "role": r, "password_hash": password, "vehicle_id": v}
                for e, n, r, v in DEMO_USERS
            ],
        )
    log.info("created %d demo accounts", len(DEMO_USERS))


async def seed_trips(artifacts: Path) -> None:
    path = artifacts / "trips_sample.csv.gz"
    async with get_engine().begin() as conn:
        count = (await conn.execute(select(func.count()).select_from(Trip))).scalar_one()
        if count or not path.exists():
            return
        with gzip.open(path, "rt", encoding="utf-8") as fh:
            rows = [
                (
                    datetime.fromisoformat(r["departed_at"]),
                    float(r["o_lat"]),
                    float(r["o_lon"]),
                    float(r["d_lat"]),
                    float(r["d_lon"]),
                    float(r["dist_km"]),
                    float(r["freeflow_min"]),
                    float(r["actual_min"]),
                )
                for r in csv.DictReader(fh)
            ]
        await conn.execute(
            text(
                "CREATE TEMP TABLE trips_stage (departed_at timestamp, o_lat float8, o_lon float8,"
                " d_lat float8, d_lon float8, dist_km float8, freeflow_min float8, actual_min float8)"
                " ON COMMIT DROP"
            )
        )
        raw = await conn.get_raw_connection()
        await raw.driver_connection.copy_records_to_table("trips_stage", records=rows)
        await conn.execute(
            text(
                "INSERT INTO trips (departed_at, origin, destination, dist_km, freeflow_min, actual_min)"
                " SELECT departed_at,"
                " ST_SetSRID(ST_MakePoint(o_lon, o_lat), 4326)::geography,"
                " ST_SetSRID(ST_MakePoint(d_lon, d_lat), 4326)::geography,"
                " dist_km, freeflow_min, actual_min FROM trips_stage"
            )
        )
    log.info("loaded %d historical trips into PostGIS", len(rows))
