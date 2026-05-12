"""
Auth helpers. Next.js (NextAuth.js) issues JWTs; FastAPI verifies them via shared secret.
The `user_id` claim is injected by a custom NextAuth encode/decode callback.
"""
from fastapi import Depends, HTTPException, Request
from jose import JWTError, jwt

from app.config import settings


def _extract_user_id(request: Request) -> int | None:
    token = request.headers.get("X-Auth-Token") or request.cookies.get("next-auth.session-token") or request.cookies.get("__Secure-next-auth.session-token")
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        uid = payload.get("user_id") or payload.get("sub")
        return int(uid) if uid else None
    except (JWTError, ValueError):
        return None


def optional_user(request: Request) -> int | None:
    return _extract_user_id(request)


def require_user(request: Request) -> int:
    uid = _extract_user_id(request)
    if uid is None:
        raise HTTPException(status_code=401, detail="Authentication required")
    return uid
