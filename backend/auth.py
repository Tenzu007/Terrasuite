from datetime import datetime, timezone
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from database import get_db
import models
import os

SECRET_KEY = os.getenv("SECRET_KEY", "terrasuite-secret-key-change-in-production-2025")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480  # 8 hours

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict) -> str:
    import copy
    from datetime import timedelta
    to_encode = copy.copy(data)
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def authenticate_staff(db: Session, username: str, password: str) -> Optional[models.Staff]:
    staff = db.query(models.Staff).filter(models.Staff.username == username).first()
    if not staff:
        return None
    if not verify_password(password, staff.password_hash):
        return None
    return staff


async def get_current_staff(
    db: Session = Depends(get_db)
) -> models.Staff:
    # --- HARD BYPASS FOR DEVELOPMENT ---
    return db.query(models.Staff).first()
