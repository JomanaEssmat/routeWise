"""Sign-in with a session cookie (httpOnly JWT)."""

from __future__ import annotations

import asyncio
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel
from sqlalchemy import select

from routewise.api.deps import SessionUser, current_user
from routewise.config import get_settings
from routewise.db import get_engine
from routewise.models import User
from routewise.security import COOKIE_NAME, create_session, verify_password

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


class LoginIn(BaseModel):
    email: str
    password: str


class DemoIn(BaseModel):
    role: Literal["manager", "dispatcher", "driver"] = "dispatcher"


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    role: str
    vehicle_id: str | None


def _start_session(response: Response, user: User) -> UserOut:
    s = get_settings()
    token = create_session(user.id, user.email, user.name, user.role, user.vehicle_id)
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=s.session_hours * 3600,
        httponly=True,
        secure=s.cookie_secure,
        samesite="lax",
        path="/",
    )
    return UserOut(id=user.id, email=user.email, name=user.name, role=user.role, vehicle_id=user.vehicle_id)


async def _user_by(column, value) -> User | None:
    async with get_engine().connect() as conn:
        row = (await conn.execute(select(User).where(column == value))).first()
    return User(**row._mapping) if row else None


@router.post("/login", response_model=UserOut)
async def login(body: LoginIn, response: Response) -> UserOut:
    user = await _user_by(User.email, body.email.strip().lower())
    ok = user is not None and await asyncio.to_thread(verify_password, body.password, user.password_hash)
    if not ok:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Wrong email or password")
    return _start_session(response, user)


@router.post("/demo", response_model=UserOut)
async def demo(body: DemoIn, response: Response) -> UserOut:
    if not get_settings().demo_login:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Demo sign-in is disabled")
    user = await _user_by(User.role, body.role)
    if user is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Demo accounts are not ready")
    return _start_session(response, user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response) -> None:
    response.delete_cookie(COOKIE_NAME, path="/")


@router.get("/me", response_model=UserOut)
async def me(user: SessionUser = Depends(current_user)) -> UserOut:
    return UserOut(**user.__dict__)
