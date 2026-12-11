"""Application settings, loaded from environment variables prefixed with ``RW_``."""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/artifacts when running from a source checkout; the Docker image sets
# RW_ARTIFACTS_DIR because the package is installed into site-packages there.
_DEFAULT_ARTIFACTS = Path(__file__).resolve().parents[2] / "artifacts"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="RW_", env_file=".env", extra="ignore")

    app_name: str = "RouteWise API"
    environment: str = "development"
    log_level: str = "INFO"

    database_url: str = "postgresql+asyncpg://routewise:routewise@localhost:5433/routewise"
    redis_url: str = "redis://localhost:6379/0"

    cors_origins: list[str] = ["http://localhost:3000"]

    artifacts_dir: Path = _DEFAULT_ARTIFACTS

    # Auth. Override the secret in any shared deployment.
    jwt_secret: str = "dev-only-secret-change-me-0123456789abcdef"
    session_hours: int = 12
    cookie_secure: bool = False
    demo_login: bool = True  # "Explore the demo" buttons sign in without a password
    demo_password: str = "routewise-demo"

    # Runtime switches (tests turn these off).
    auto_migrate: bool = True
    sim_enabled: bool = True
    public_web_url: str = "http://localhost:3000"


@lru_cache
def get_settings() -> Settings:
    return Settings()
