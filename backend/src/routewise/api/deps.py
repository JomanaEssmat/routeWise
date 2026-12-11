"""Request dependencies: the signed-in user and role checks."""

from __future__ import annotations

from dataclasses import dataclass

from fastapi import Depends, HTTPException, Request, status

from routewise.runtime import Runtime, get_runtime
from routewise.security import COOKIE_NAME, read_session


@dataclass
class SessionUser:
    id: int
    email: str
    name: str
    role: str
    vehicle_id: str | None


def session_from_claims(claims: dict) -> SessionUser:
    return SessionUser(
        id=int(claims["sub"]),
        email=claims["email"],
        name=claims["name"],
        role=claims["role"],
        vehicle_id=claims.get("vehicle"),
    )


def current_user(request: Request) -> SessionUser:
    claims = read_session(request.cookies.get(COOKIE_NAME))
    if claims is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sign in required")
    return session_from_claims(claims)


def require(*roles: str):
    def check(user: SessionUser = Depends(current_user)) -> SessionUser:
        if user.role not in roles:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Your role cannot do this")
        return user

    return check


STAFF = ("manager", "dispatcher")


def ready_runtime() -> Runtime:
    rt = get_runtime()
    if rt.error:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, f"Engine failed: {rt.error}")
    if not rt.ready.is_set():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Engine is starting")
    return rt


def live_sim(rt: Runtime = Depends(ready_runtime)):
    if rt.sim is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Live simulation is off")
    return rt.sim
