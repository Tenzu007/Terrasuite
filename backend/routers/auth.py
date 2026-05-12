from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import schemas, crud, auth as auth_utils

router = APIRouter()


@router.post("/login", response_model=schemas.TokenResponse)
def login(data: schemas.LoginRequest, db: Session = Depends(get_db)):
    staff = auth_utils.authenticate_staff(db, data.username, data.password)
    if not staff:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )
    token = auth_utils.create_access_token({"sub": staff.username, "role": staff.role})
    return {"access_token": token, "token_type": "bearer", "staff": staff}


@router.get("/me", response_model=schemas.StaffOut)
def get_me(current_staff=Depends(auth_utils.get_current_staff)):
    return current_staff
