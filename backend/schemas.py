from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


# ─── Enums ─────────────────────────────────────────────────────────────────────

class RoomStatus(str, Enum):
    available = "available"
    occupied = "occupied"
    maintenance = "maintenance"
    reserved = "reserved"

class RoomType(str, Enum):
    standard = "Standard"
    deluxe = "Deluxe"
    suite = "Suite"
    executive = "Executive Suite"
    presidential = "Presidential"

class ReservationStatus(str, Enum):
    confirmed = "confirmed"
    checked_in = "checked_in"
    checked_out = "checked_out"
    cancelled = "cancelled"
    no_show = "no_show"

class EngagementCategory(str, Enum):
    preference = "preference"
    complaint = "complaint"
    request = "request"
    note = "note"
    compliment = "compliment"

class StaffRole(str, Enum):
    admin = "admin"
    receptionist = "receptionist"
    manager = "manager"
    housekeeping = "housekeeping"


# ─── Auth ───────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    staff: "StaffOut"


# ─── Staff ──────────────────────────────────────────────────────────────────────

class StaffCreate(BaseModel):
    username: str
    full_name: str
    email: str
    password: str
    role: StaffRole = StaffRole.receptionist

class StaffOut(BaseModel):
    id: int
    username: str
    full_name: str
    email: str
    role: StaffRole
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Room ───────────────────────────────────────────────────────────────────────

class RoomBase(BaseModel):
    number: str
    floor: int
    room_type: RoomType
    rate_per_night: float
    capacity: int = 2
    amenities: str = ""
    description: str = ""

class RoomCreate(RoomBase):
    pass

class RoomUpdate(BaseModel):
    status: Optional[RoomStatus] = None
    rate_per_night: Optional[float] = None
    amenities: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class RoomOut(RoomBase):
    id: int
    status: RoomStatus
    is_active: bool

    class Config:
        from_attributes = True


# ─── Guest ──────────────────────────────────────────────────────────────────────

class GuestBase(BaseModel):
    full_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    id_number: Optional[str] = None
    nationality: Optional[str] = None
    vip: bool = False
    notes: str = ""

class GuestCreate(GuestBase):
    pass

class GuestUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    id_number: Optional[str] = None
    nationality: Optional[str] = None
    vip: Optional[bool] = None
    notes: Optional[str] = None

class GuestOut(GuestBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Engagement Log ─────────────────────────────────────────────────────────────

class EngagementLogCreate(BaseModel):
    guest_id: int
    category: EngagementCategory
    content: str
    staff_id: Optional[int] = None

class EngagementLogOut(BaseModel):
    id: int
    guest_id: int
    category: EngagementCategory
    content: str
    staff_id: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Reservation ────────────────────────────────────────────────────────────────

class ReservationCreate(BaseModel):
    guest_id: int
    room_id: int
    check_in: datetime
    check_out: datetime
    adults: int = 1
    children: int = 0
    special_requests: str = ""

    @field_validator("check_out")
    @classmethod
    def checkout_after_checkin(cls, v, info):
        if info.data.get("check_in") and v <= info.data["check_in"]:
            raise ValueError("check_out must be after check_in")
        return v

class ReservationUpdate(BaseModel):
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    status: Optional[ReservationStatus] = None
    adults: Optional[int] = None
    children: Optional[int] = None
    special_requests: Optional[str] = None

class ReservationOut(BaseModel):
    id: int
    guest_id: int
    room_id: int
    check_in: datetime
    check_out: datetime
    status: ReservationStatus
    adults: int
    children: int
    total_amount: float
    special_requests: str
    created_at: datetime
    guest: Optional[GuestOut] = None
    room: Optional[RoomOut] = None

    class Config:
        from_attributes = True


# ─── Invoice ────────────────────────────────────────────────────────────────────

class InvoiceCreate(BaseModel):
    reservation_id: int
    discount: float = 0.0
    payment_method: Optional[str] = None
    notes: str = ""

class InvoiceUpdate(BaseModel):
    paid: Optional[bool] = None
    payment_method: Optional[str] = None
    notes: Optional[str] = None

class InvoiceOut(BaseModel):
    id: int
    reservation_id: int
    invoice_number: str
    issued_at: datetime
    subtotal: float
    tax_rate: float
    tax_amount: float
    discount: float
    total: float
    paid: bool
    payment_method: Optional[str]
    notes: str
    reservation: Optional[ReservationOut] = None

    class Config:
        from_attributes = True


# ─── Dashboard ──────────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_rooms: int
    occupied_rooms: int
    available_rooms: int
    maintenance_rooms: int
    occupancy_rate: float
    revenue_today: float
    revenue_mtd: float
    revenue_ytd: float
    arrivals_today: int
    departures_today: int
    reservations_today: int

class SeriesPoint(BaseModel):
    date: str
    value: float

class OccupancySeries(BaseModel):
    data: List[SeriesPoint]

class RevenueSeries(BaseModel):
    data: List[SeriesPoint]


# ─── NLP ────────────────────────────────────────────────────────────────────────

class NLPRequest(BaseModel):
    text: str

class NLPResponse(BaseModel):
    action: str
    entity: Optional[str] = None
    params: dict = {}
    display_message: str
    confidence: float
