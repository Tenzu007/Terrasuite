from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from sqlalchemy.orm import Session
from database import get_db
import schemas, crud
from auth import get_current_staff

router = APIRouter()


@router.get("/", response_model=List[schemas.RoomOut])
def list_rooms(
    skip: int = 0, limit: int = 200,
    status: Optional[str] = None,
    room_type: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return crud.get_rooms(db, skip=skip, limit=limit, status=status, room_type=room_type)


@router.get("/{room_id}", response_model=schemas.RoomOut)
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = crud.get_room(db, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room


@router.post("/", response_model=schemas.RoomOut, status_code=201)
def create_room(data: schemas.RoomCreate, db: Session = Depends(get_db)):
    existing = crud.get_room_by_number(db, data.number)
    if existing:
        raise HTTPException(status_code=400, detail=f"Room {data.number} already exists")
    return crud.create_room(db, data)


@router.patch("/{room_id}", response_model=schemas.RoomOut)
def update_room(room_id: int, data: schemas.RoomUpdate, db: Session = Depends(get_db)):
    room = crud.update_room(db, room_id, data)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room
