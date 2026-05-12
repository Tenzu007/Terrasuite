from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime,
    ForeignKey, Text, Enum as SAEnum
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from database import Base


class RoomStatus(str, enum.Enum):
    available = "available"
    occupied = "occupied"
    maintenance = "maintenance"
    reserved = "reserved"


class RoomType(str, enum.Enum):
    standard = "Standard"
    deluxe = "Deluxe"
    suite = "Suite"
    executive = "Executive Suite"
    presidential = "Presidential"


class ReservationStatus(str, enum.Enum):
    confirmed = "confirmed"
    checked_in = "checked_in"
    checked_out = "checked_out"
    cancelled = "cancelled"
    no_show = "no_show"


class EngagementCategory(str, enum.Enum):
    preference = "preference"
    complaint = "complaint"
    request = "request"
    note = "note"
    compliment = "compliment"


class StaffRole(str, enum.Enum):
    admin = "admin"
    receptionist = "receptionist"
    manager = "manager"
    housekeeping = "housekeeping"


# ─── Models ────────────────────────────────────────────────────────────────────

class Staff(Base):
    __tablename__ = "staff"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(SAEnum(StaffRole), default=StaffRole.receptionist)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)
    number = Column(String(10), unique=True, nullable=False, index=True)
    floor = Column(Integer, nullable=False)
    room_type = Column(SAEnum(RoomType), nullable=False)
    status = Column(SAEnum(RoomStatus), default=RoomStatus.available)
    rate_per_night = Column(Float, nullable=False)
    capacity = Column(Integer, default=2)
    amenities = Column(Text, default="")        # JSON string
    description = Column(Text, default="")
    is_active = Column(Boolean, default=True)

    reservations = relationship("Reservation", back_populates="room")


class Guest(Base):
    __tablename__ = "guests"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, nullable=True, index=True)
    phone = Column(String(20), nullable=True)
    id_number = Column(String(50), nullable=True)   # passport / national ID
    nationality = Column(String(100), nullable=True)
    date_of_birth = Column(DateTime, nullable=True)
    vip = Column(Boolean, default=False)
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    reservations = relationship("Reservation", back_populates="guest")
    engagement_logs = relationship("EngagementLog", back_populates="guest")


class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True, index=True)
    guest_id = Column(Integer, ForeignKey("guests.id"), nullable=False)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=False)
    check_in = Column(DateTime(timezone=True), nullable=False)
    check_out = Column(DateTime(timezone=True), nullable=False)
    status = Column(SAEnum(ReservationStatus), default=ReservationStatus.confirmed)
    adults = Column(Integer, default=1)
    children = Column(Integer, default=0)
    total_amount = Column(Float, nullable=False, default=0.0)
    special_requests = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    guest = relationship("Guest", back_populates="reservations")
    room = relationship("Room", back_populates="reservations")
    invoices = relationship("Invoice", back_populates="reservation")


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    reservation_id = Column(Integer, ForeignKey("reservations.id"), nullable=False)
    invoice_number = Column(String(30), unique=True, nullable=False)
    issued_at = Column(DateTime(timezone=True), server_default=func.now())
    subtotal = Column(Float, nullable=False)
    tax_rate = Column(Float, default=0.12)       # 12% GST
    tax_amount = Column(Float, nullable=False)
    discount = Column(Float, default=0.0)
    total = Column(Float, nullable=False)
    paid = Column(Boolean, default=False)
    payment_method = Column(String(50), nullable=True)
    notes = Column(Text, default="")

    reservation = relationship("Reservation", back_populates="invoices")


class EngagementLog(Base):
    __tablename__ = "engagement_logs"

    id = Column(Integer, primary_key=True, index=True)
    guest_id = Column(Integer, ForeignKey("guests.id"), nullable=False)
    category = Column(SAEnum(EngagementCategory), default=EngagementCategory.note)
    content = Column(Text, nullable=False)
    staff_id = Column(Integer, ForeignKey("staff.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    guest = relationship("Guest", back_populates="engagement_logs")
    staff = relationship("Staff")
