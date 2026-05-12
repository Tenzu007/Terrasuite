from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from sqlalchemy.orm import Session
from database import get_db
import schemas, crud
from auth import get_current_staff

router = APIRouter()


@router.get("/", response_model=List[schemas.GuestOut])
def list_guests(
    skip: int = 0, limit: int = 100,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return crud.get_guests(db, skip=skip, limit=limit, search=search)


@router.get("/{guest_id}", response_model=schemas.GuestOut)
def get_guest(guest_id: int, db: Session = Depends(get_db)):
    guest = crud.get_guest(db, guest_id)
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    return guest


@router.get("/{guest_id}/reservations", response_model=List[schemas.ReservationOut])
def get_guest_reservations(guest_id: int, db: Session = Depends(get_db)):
    return crud.get_reservations(db, guest_id=guest_id)


@router.get("/{guest_id}/engagement-logs", response_model=List[schemas.EngagementLogOut])
def get_guest_logs(guest_id: int, db: Session = Depends(get_db)):
    return crud.get_engagement_logs(db, guest_id)


@router.post("/", response_model=schemas.GuestOut, status_code=201)
def create_guest(data: schemas.GuestCreate, db: Session = Depends(get_db)):
    return crud.create_guest(db, data)


@router.patch("/{guest_id}", response_model=schemas.GuestOut)
def update_guest(guest_id: int, data: schemas.GuestUpdate, db: Session = Depends(get_db)):
    guest = crud.update_guest(db, guest_id, data)
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    return guest


@router.post("/engagement-logs", response_model=schemas.EngagementLogOut, status_code=201)
def add_log(data: schemas.EngagementLogCreate, db: Session = Depends(get_db)):
    return crud.add_engagement_log(db, data)
