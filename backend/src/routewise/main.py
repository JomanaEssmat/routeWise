"""FastAPI application factory.

Run locally with:  uv run uvicorn routewise.main:app --reload
"""

import asyncio
import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routewise import __version__
from routewise.api import auth, fleet, health, insights, public
from routewise.cache import close_redis
from routewise.config import get_settings
from routewise.db import dispose_engine
from routewise.runtime import Runtime, set_runtime
from routewise.seed import migrate, seed_trips, seed_users

log = logging.getLogger(__name__)

DEFAULT_SECRET = "dev-only-secret-change-me-0123456789abcdef"


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    if settings.environment == "production" and settings.jwt_secret == DEFAULT_SECRET:
        raise RuntimeError("Set RW_JWT_SECRET before running in production")
    runtime = Runtime(settings.artifacts_dir)
    set_runtime(runtime)
    if settings.auto_migrate:
        try:
            await migrate()
            await seed_users()
            await seed_trips(settings.artifacts_dir)
        except Exception:
            log.exception("database setup failed; the API starts degraded")
    # Loading the graph and models and planning the first shift takes a few seconds;
    # the API answers meanwhile (engine endpoints return 503 "starting").
    starting = asyncio.create_task(runtime.start(simulate=settings.sim_enabled), name="engine-start")
    yield
    if not starting.done():
        starting.cancel()
    await runtime.stop()
    set_runtime(None)
    await dispose_engine()
    await close_redis()


def create_app() -> FastAPI:
    settings = get_settings()
    logging.basicConfig(
        level=settings.log_level, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
    )

    app = FastAPI(
        title=settings.app_name,
        version=__version__,
        summary="Predict-then-optimize delivery routing: LightGBM ETAs feeding an OR-Tools solver.",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )
    for module in (health, auth, fleet, insights, public):
        app.include_router(module.router)
    app.include_router(fleet.ws_router)
    return app


app = create_app()
