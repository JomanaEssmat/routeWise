"""Password hashing, session tokens and signed tracking links."""

from __future__ import annotations

import hashlib
import hmac
from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash
from pwdlib.exceptions import UnknownHashError

from routewise.config import get_settings

COOKIE_NAME = "rw_session"
ROLES = ("manager", "dispatcher", "driver")

_hasher = PasswordHash.recommended()  # Argon2id


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    """Argon2id is deliberately slow and memory-hard; call it from a worker thread.
    Only a malformed hash counts as a mismatch: other failures (e.g. out of memory)
    must surface as errors, not as "wrong password"."""
    try:
        return _hasher.verify(password, password_hash)
    except UnknownHashError:
        return False


def create_session(user_id: int, email: str, name: str, role: str, vehicle_id: str | None) -> str:
    s = get_settings()
    now = datetime.now(UTC)
    claims = {
        "sub": str(user_id),
        "email": email,
        "name": name,
        "role": role,
        "vehicle": vehicle_id,
        "iat": now,
        "exp": now + timedelta(hours=s.session_hours),
    }
    return jwt.encode(claims, s.jwt_secret, algorithm="HS256")


def read_session(token: str | None) -> dict | None:
    if not token:
        return None
    try:
        return jwt.decode(token, get_settings().jwt_secret, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None


def tracking_token(order_id: str, day: str) -> str:
    """Unguessable token for the public tracking page; it changes with every shift."""
    key = get_settings().jwt_secret.encode()
    return hmac.new(key, f"{day}:{order_id}".encode(), hashlib.sha256).hexdigest()[:20]


def check_tracking_token(order_id: str, day: str, token: str) -> bool:
    return hmac.compare_digest(tracking_token(order_id, day), token)
