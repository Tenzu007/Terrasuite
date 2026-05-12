from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from database import get_db
import schemas, crud
from auth import get_current_staff

router = APIRouter()


@router.get("/", response_model=List[schemas.ReservationOut])
def list_reservations(
    skip: int = 0, limit: int = 100,
    status: Optional[str] = None,
    guest_id: Optional[int] = None,
    room_id: Optional[int] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    db: Session = Depends(get_db),
):
    return crud.get_reservations(
        db, skip=skip, limit=limit,
        status=status, guest_id=guest_id, room_id=room_id,
        date_from=date_from, date_to=date_to
    )


@router.get("/{reservation_id}", response_model=schemas.ReservationOut)
def get_reservation(reservation_id: int, db: Session = Depends(get_db)):
    r = crud.get_reservation(db, reservation_id)
    if not r:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return r


@router.post("/", response_model=schemas.ReservationOut, status_code=201)
def create_reservation(data: schemas.ReservationCreate, db: Session = Depends(get_db)):
    reservation, msg = crud.create_reservation(db, data)
    if not reservation:
        code = 409 if "not available" in msg else 404
        raise HTTPException(status_code=code, detail=msg)
    return reservation


@router.patch("/{reservation_id}", response_model=schemas.ReservationOut)
def update_reservation(
    reservation_id: int, data: schemas.ReservationUpdate,
    db: Session = Depends(get_db)
):
    reservation, msg = crud.update_reservation(db, reservation_id, data)
    if not reservation:
        code = 409 if "not available" in msg else 404
        raise HTTPException(status_code=code, detail=msg)
    return reservation


@router.delete("/{reservation_id}", status_code=204)
def cancel_reservation(reservation_id: int, db: Session = Depends(get_db)):
    reservation, msg = crud.update_reservation(
        db, reservation_id,
        schemas.ReservationUpdate(status="cancelled")
    )
    if not reservation:
        raise HTTPException(status_code=404, detail=msg)
