from datetime import datetime, timedelta, timezone
from typing import Optional

from passlib.context import CryptContext
from jose import JWTError, jwt

from app.config import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    ALGORITHM,
    REFRESH_TOKEN_EXPIRE_DAYS,
    RESET_TOKEN_EXPIRE_MINUTES,
    SECRET_KEY,
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password):
    return pwd_context.hash(password)


def _create_token(subject: str, token_type: str, expires_delta: timedelta, extra_claims: Optional[dict] = None):
    to_encode = {"sub": str(subject), "type": token_type}
    if extra_claims:
        to_encode.update(extra_claims)
    # datetime.utcnow() is naive; calling .timestamp() on it wrongly assumes the
    # LOCAL timezone, silently shifting exp by the local UTC offset (e.g. tokens
    # born "already expired" on machines ahead of UTC). Use an aware UTC datetime.
    expire = datetime.now(timezone.utc) + expires_delta
    to_encode.update({"exp": int(expire.timestamp())})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def create_access_token(subject: str, role: Optional[str] = None):
    extra = {"role": role} if role else None
    return _create_token(subject, "access", timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES), extra)


def create_refresh_token(subject: str):
    return _create_token(subject, "refresh", timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS))


def create_reset_token(subject: str):
    return _create_token(subject, "reset", timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES))


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None


def decode_token_of_type(token: str, expected_type: str) -> Optional[dict]:
    payload = decode_token(token)
    if not payload or payload.get("type") != expected_type:
        return None
    return payload
