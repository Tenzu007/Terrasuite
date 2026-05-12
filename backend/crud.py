"""
crud.py — All database operations for TerraSuite
"""
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func, extract
import models
import schemas
from auth import hash_password
import uuid


# ─── Staff ──────────────────────────────────────────────────────────────────────

def get_staff_by_username(db: Session, username: str) -> Optional[models.Staff]:
    return db.query(models.Staff).filter(models.Staff.username == username).first()

def create_staff(db: Session, data: schemas.StaffCreate) -> models.Staff:
    staff = models.Staff(
        username=data.username,
        full_name=data.full_name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=data.role,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)
    return staff


# ─── Rooms ──────────────────────────────────────────────────────────────────────

def get_rooms(db: Session, skip: int = 0, limit: int = 200,
              status: Optional[str] = None,
              room_type: Optional[str] = None) -> List[models.Room]:
    q = db.query(models.Room).filter(models.Room.is_active == True)
    if status:
        q = q.filter(models.Room.status == status)
    if room_type:
        q = q.filter(models.Room.room_type == room_type)
    return q.offset(skip).limit(limit).all()

def get_room(db: Session, room_id: int) -> Optional[models.Room]:
    return db.query(models.Room).filter(models.Room.id == room_id).first()

def get_room_by_number(db: Session, number: str) -> Optional[models.Room]:
    return db.query(models.Room).filter(models.Room.number == number).first()

def create_room(db: Session, data: schemas.RoomCreate) -> models.Room:
    room = models.Room(**data.model_dump())
    db.add(room)
    db.commit()
    db.refresh(room)
    return room

def update_room(db: Session, room_id: int, data: schemas.RoomUpdate) -> Optional[models.Room]:
    room = get_room(db, room_id)
    if not room:
        return None
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(room, field, value)
    db.commit()
    db.refresh(room)
    return room


# ─── Guests ─────────────────────────────────────────────────────────────────────

def get_guests(db: Session, skip: int = 0, limit: int = 100,
               search: Optional[str] = None) -> List[models.Guest]:
    q = db.query(models.Guest)
    if search:
        q = q.filter(
            or_(
                models.Guest.full_name.ilike(f"%{search}%"),
                models.Guest.email.ilike(f"%{search}%"),
                models.Guest.phone.ilike(f"%{search}%"),
            )
        )
    return q.order_by(models.Guest.created_at.desc()).offset(skip).limit(limit).all()

def get_guest(db: Session, guest_id: int) -> Optional[models.Guest]:
    return db.query(models.Guest).options(
        joinedload(models.Guest.reservations).joinedload(models.Reservation.room),
        joinedload(models.Guest.engagement_logs),
    ).filter(models.Guest.id == guest_id).first()

def create_guest(db: Session, data: schemas.GuestCreate) -> models.Guest:
    guest = models.Guest(**data.model_dump())
    db.add(guest)
    db.commit()
    db.refresh(guest)
    return guest

def update_guest(db: Session, guest_id: int, data: schemas.GuestUpdate) -> Optional[models.Guest]:
    guest = db.query(models.Guest).filter(models.Guest.id == guest_id).first()
    if not guest:
        return None
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(guest, field, value)
    db.commit()
    db.refresh(guest)
    return guest


# ─── Engagement Logs ─────────────────────────────────────────────────────────────

def add_engagement_log(db: Session, data: schemas.EngagementLogCreate) -> models.EngagementLog:
    log = models.EngagementLog(**data.model_dump())
    db.add(log)
    db.commit()
    db.refresh(log)
    return log

def get_engagement_logs(db: Session, guest_id: int) -> List[models.EngagementLog]:
    return db.query(models.EngagementLog).filter(
        models.EngagementLog.guest_id == guest_id
    ).order_by(models.EngagementLog.created_at.desc()).all()


# ─── Reservations ────────────────────────────────────────────────────────────────

def check_room_availability(
    db: Session, room_id: int,
    check_in: datetime, check_out: datetime,
    exclude_reservation_id: Optional[int] = None
) -> bool:
    """Returns True if room is available for the given dates."""
    q = db.query(models.Reservation).filter(
        models.Reservation.room_id == room_id,
        models.Reservation.status.notin_(["cancelled", "no_show", "checked_out"]),
        models.Reservation.check_in < check_out,
        models.Reservation.check_out > check_in,
    )
    if exclude_reservation_id:
        q = q.filter(models.Reservation.id != exclude_reservation_id)
    return q.count() == 0

def calculate_total(room: models.Room, check_in: datetime, check_out: datetime) -> float:
    nights = max((check_out - check_in).days, 1)
    return round(room.rate_per_night * nights, 2)

def get_reservations(
    db: Session, skip: int = 0, limit: int = 100,
    status: Optional[str] = None,
    guest_id: Optional[int] = None,
    room_id: Optional[int] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
) -> List[models.Reservation]:
    q = db.query(models.Reservation).options(
        joinedload(models.Reservation.guest),
        joinedload(models.Reservation.room),
    )
    if status:
        q = q.filter(models.Reservation.status == status)
    if guest_id:
        q = q.filter(models.Reservation.guest_id == guest_id)
    if room_id:
        q = q.filter(models.Reservation.room_id == room_id)
    if date_from:
        q = q.filter(models.Reservation.check_in >= date_from)
    if date_to:
        q = q.filter(models.Reservation.check_out <= date_to)
    return q.order_by(models.Reservation.check_in.desc()).offset(skip).limit(limit).all()

def get_reservation(db: Session, reservation_id: int) -> Optional[models.Reservation]:
    return db.query(models.Reservation).options(
        joinedload(models.Reservation.guest),
        joinedload(models.Reservation.room),
    ).filter(models.Reservation.id == reservation_id).first()

def create_reservation(db: Session, data: schemas.ReservationCreate) -> Tuple[Optional[models.Reservation], str]:
    room = get_room(db, data.room_id)
    if not room:
        return None, "Room not found"
    if not check_room_availability(db, data.room_id, data.check_in, data.check_out):
        return None, "Room is not available for the selected dates"
    total = calculate_total(room, data.check_in, data.check_out)
    reservation = models.Reservation(
        guest_id=data.guest_id,
        room_id=data.room_id,
        check_in=data.check_in,
        check_out=data.check_out,
        adults=data.adults,
        children=data.children,
        special_requests=data.special_requests,
        total_amount=total,
    )
    db.add(reservation)
    # Update room status
    room.status = models.RoomStatus.reserved
    db.commit()
    db.refresh(reservation)
    return reservation, "ok"

def update_reservation(
    db: Session, reservation_id: int, data: schemas.ReservationUpdate
) -> Tuple[Optional[models.Reservation], str]:
    reservation = get_reservation(db, reservation_id)
    if not reservation:
        return None, "Reservation not found"

    # If dates are changing, re-check availability
    new_check_in = data.check_in or reservation.check_in
    new_check_out = data.check_out or reservation.check_out
    if data.check_in or data.check_out:
        if not check_room_availability(db, reservation.room_id, new_check_in, new_check_out, exclude_reservation_id=reservation_id):
            return None, "Room is not available for the updated dates"

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(reservation, field, value)

    # Recalculate total if dates changed
    if data.check_in or data.check_out:
        reservation.total_amount = calculate_total(reservation.room, new_check_in, new_check_out)

    # Update room status based on reservation status
    if data.status == "checked_in":
        reservation.room.status = models.RoomStatus.occupied
    elif data.status in ("checked_out", "cancelled", "no_show"):
        reservation.room.status = models.RoomStatus.available

    db.commit()
    db.refresh(reservation)
    return reservation, "ok"


# ─── Invoices ────────────────────────────────────────────────────────────────────

def generate_invoice_number() -> str:
    now = datetime.now(timezone.utc)
    return f"INV-{now.strftime('%Y%m')}-{str(uuid.uuid4())[:6].upper()}"

def create_invoice(db: Session, data: schemas.InvoiceCreate) -> Tuple[Optional[models.Invoice], str]:
    reservation = get_reservation(db, data.reservation_id)
    if not reservation:
        return None, "Reservation not found"
    subtotal = reservation.total_amount - data.discount
    tax_rate = 0.12
    tax_amount = round(subtotal * tax_rate, 2)
    total = round(subtotal + tax_amount, 2)
    invoice = models.Invoice(
        reservation_id=data.reservation_id,
        invoice_number=generate_invoice_number(),
        subtotal=subtotal,
        tax_rate=tax_rate,
        tax_amount=tax_amount,
        discount=data.discount,
        total=total,
        payment_method=data.payment_method,
        notes=data.notes,
    )
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice, "ok"

def get_invoices(db: Session, skip: int = 0, limit: int = 100) -> List[models.Invoice]:
    return db.query(models.Invoice).options(
        joinedload(models.Invoice.reservation).joinedload(models.Reservation.guest),
        joinedload(models.Invoice.reservation).joinedload(models.Reservation.room),
    ).order_by(models.Invoice.issued_at.desc()).offset(skip).limit(limit).all()

def get_invoice(db: Session, invoice_id: int) -> Optional[models.Invoice]:
    return db.query(models.Invoice).options(
        joinedload(models.Invoice.reservation).joinedload(models.Reservation.guest),
        joinedload(models.Invoice.reservation).joinedload(models.Reservation.room),
    ).filter(models.Invoice.id == invoice_id).first()

def update_invoice(db: Session, invoice_id: int, data: schemas.InvoiceUpdate) -> Optional[models.Invoice]:
    invoice = db.query(models.Invoice).filter(models.Invoice.id == invoice_id).first()
    if not invoice:
        return None
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(invoice, field, value)
    db.commit()
    db.refresh(invoice)
    return invoice


# ─── Dashboard ───────────────────────────────────────────────────────────────────

def get_dashboard_stats(db: Session) -> dict:
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    year_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

    total_rooms = db.query(models.Room).filter(models.Room.is_active == True).count()
    occupied = db.query(models.Room).filter(models.Room.status == "occupied").count()
    available = db.query(models.Room).filter(models.Room.status == "available").count()
    maintenance = db.query(models.Room).filter(models.Room.status == "maintenance").count()
    occupancy_rate = round((occupied / total_rooms * 100) if total_rooms else 0, 1)

    # Revenue from paid invoices
    rev_today = db.query(func.sum(models.Invoice.total)).filter(
        models.Invoice.issued_at >= today_start,
        models.Invoice.issued_at < today_end,
        models.Invoice.paid == True
    ).scalar() or 0.0

    rev_mtd = db.query(func.sum(models.Invoice.total)).filter(
        models.Invoice.issued_at >= month_start,
        models.Invoice.paid == True
    ).scalar() or 0.0

    rev_ytd = db.query(func.sum(models.Invoice.total)).filter(
        models.Invoice.issued_at >= year_start,
        models.Invoice.paid == True
    ).scalar() or 0.0

    arrivals = db.query(models.Reservation).filter(
        models.Reservation.check_in >= today_start,
        models.Reservation.check_in < today_end,
        models.Reservation.status.in_(["confirmed", "checked_in"])
    ).count()

    departures = db.query(models.Reservation).filter(
        models.Reservation.check_out >= today_start,
        models.Reservation.check_out < today_end,
        models.Reservation.status.in_(["checked_in", "checked_out"])
    ).count()

    res_today = db.query(models.Reservation).filter(
        models.Reservation.created_at >= today_start,
        models.Reservation.created_at < today_end,
    ).count()

    return {
        "total_rooms": total_rooms,
        "occupied_rooms": occupied,
        "available_rooms": available,
        "maintenance_rooms": maintenance,
        "occupancy_rate": occupancy_rate,
        "revenue_today": round(rev_today, 2),
        "revenue_mtd": round(rev_mtd, 2),
        "revenue_ytd": round(rev_ytd, 2),
        "arrivals_today": arrivals,
        "departures_today": departures,
        "reservations_today": res_today,
    }

def get_occupancy_series(db: Session, days: int = 30) -> List[dict]:
    now = datetime.now(timezone.utc)
    result = []
    total_rooms = db.query(models.Room).filter(models.Room.is_active == True).count() or 1
    for i in range(days - 1, -1, -1):
        day = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day + timedelta(days=1)
        occupied = db.query(models.Reservation).filter(
            models.Reservation.check_in < day_end,
            models.Reservation.check_out > day,
            models.Reservation.status.notin_(["cancelled", "no_show"])
        ).count()
        result.append({"date": day.strftime("%Y-%m-%d"), "value": round(occupied / total_rooms * 100, 1)})
    return result

def get_revenue_series(db: Session, days: int = 30) -> List[dict]:
    now = datetime.now(timezone.utc)
    result = []
    for i in range(days - 1, -1, -1):
        day = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day + timedelta(days=1)
        revenue = db.query(func.sum(models.Invoice.total)).filter(
            models.Invoice.issued_at >= day,
            models.Invoice.issued_at < day_end,
            models.Invoice.paid == True,
        ).scalar() or 0.0
        result.append({"date": day.strftime("%Y-%m-%d"), "value": round(revenue, 2)})
    return result
