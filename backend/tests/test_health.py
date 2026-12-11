import pytest

from routewise.api import health


async def test_liveness(client):
    response = await client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


async def test_readiness_reports_degraded_when_a_dependency_fails(client, monkeypatch):
    async def ok() -> str:
        return "fine"

    async def broken() -> str:
        raise ConnectionError("db down")

    monkeypatch.setattr(health, "_check_database", broken)
    monkeypatch.setattr(health, "_check_redis", ok)

    response = await client.get("/api/v1/health")

    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "degraded"
    assert body["checks"]["database"] == {
        "status": "error",
        "latency_ms": None,
        "detail": "ConnectionError",
    }
    assert body["checks"]["redis"]["status"] == "ok"


@pytest.mark.integration
async def test_readiness_against_real_services(client):
    """Needs PostGIS + Redis running (docker compose up db redis)."""
    response = await client.get("/api/v1/health")

    assert response.status_code == 200, response.json()
    checks = response.json()["checks"]
    assert checks["database"]["detail"].startswith("PostGIS")
    assert checks["redis"]["detail"] == "PONG"
