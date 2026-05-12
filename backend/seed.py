"""
seed.py — Seeds TerraSuite database with demo data.
Run: python seed.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from datetime import datetime, timezone, timedelta
import random
from database import SessionLocal, engine, Base
import models
from auth import hash_password

# Create all tables
Base.metadata.create_all(bind=engine)

def seed():
    db = SessionLocal()
    print("🌱 Seeding TerraSuite database...")

    # ─── Staff ───────────────────────────────────────────────────────────────────
    if not db.query(models.Staff).first():
        staff_data = [
            ("admin", "Admin User", "admin@terrasuite.hotel", "terrasuite2025", "admin"),
            ("reception1", "Sarah Mitchell", "sarah@terrasuite.hotel", "reception123", "receptionist"),
            ("manager1", "David Chen", "david@terrasuite.hotel", "manager123", "manager"),
            ("housekeeping1", "Priya Sharma", "priya@terrasuite.hotel", "house123", "housekeeping"),
        ]
        for username, name, email, password, role in staff_data:
            staff = models.Staff(
                username=username,
                full_name=name,
                email=email,
                password_hash=hash_password(password),
                role=role,
            )
            db.add(staff)
        db.commit()
        print("  ✅ Staff seeded (admin / terrasuite2025)")

    # ─── Rooms ───────────────────────────────────────────────────────────────────
    if not db.query(models.Room).first():
        room_configs = [
            # (type, rate, capacity, floor_start, count)
            ("Standard",        3500,  2, 1, 15),
            ("Deluxe",          5500,  2, 2, 12),
            ("Suite",           9500,  3, 3,  8),
            ("Executive Suite", 15000, 4, 4,  5),
            ("Presidential",    35000, 6, 5,  2),
        ]
        amenities_map = {
            "Standard":        '["WiFi", "AC", "TV", "Mini-fridge"]',
            "Deluxe":          '["WiFi", "AC", "Smart TV", "Mini-bar", "Bathtub"]',
            "Suite":           '["WiFi", "AC", "Smart TV", "Mini-bar", "Jacuzzi", "Living Room"]',
            "Executive Suite": '["WiFi", "AC", "Smart TV", "Full Bar", "Jacuzzi", "Living Room", "Kitchen", "Butler"]',
            "Presidential":    '["WiFi", "AC", "Home Theater", "Full Bar", "Private Pool", "2 Bedrooms", "Private Kitchen", "Butler", "Concierge"]',
        }

        room_number = 100
        for rtype, rate, capacity, floor_start, count in room_configs:
            for i in range(count):
                floor = floor_start + (i // 5)
                num = str(room_number)
                status_choices = ["available", "available", "available", "occupied", "maintenance"]
                status = random.choice(status_choices)
                room = models.Room(
                    number=num,
                    floor=floor,
                    room_type=rtype,
                    rate_per_night=rate,
                    capacity=capacity,
                    status=status,
                    amenities=amenities_map[rtype],
                    description=f"Premium {rtype} room on floor {floor} with stunning city views.",
                )
                db.add(room)
                room_number += 1
        db.commit()
        print("  ✅ 42 rooms seeded across 5 categories")

    # ─── Guests ──────────────────────────────────────────────────────────────────
    if not db.query(models.Guest).first():
        guest_data = [
            ("Arjun Mehta",       "arjun.mehta@email.com",     "+91 98765 43210", "IN-123456", "Indian",   False),
            ("Sophie Laurent",    "sophie.laurent@email.fr",   "+33 612 345678",  "FR-789012", "French",   True),
            ("James Whitfield",   "james.whitfield@email.com", "+1 555 234 5678", "US-345678", "American", True),
            ("Yuki Tanaka",       "yuki.tanaka@email.jp",      "+81 90 1234 5678","JP-901234", "Japanese", False),
            ("Priya Nair",        "priya.nair@email.com",      "+91 87654 32109", "IN-234567", "Indian",   False),
            ("Carlos Rodriguez",  "carlos.r@email.es",         "+34 612 345678",  "ES-456789", "Spanish",  False),
            ("Emma Thompson",     "emma.t@email.co.uk",        "+44 7700 900123", "UK-567890", "British",  True),
            ("Mohammed Al-Rashid","m.alrashid@email.ae",       "+971 50 123 4567","AE-678901", "Emirati",  True),
            ("Akira Kimura",      "akira.k@email.jp",          "+81 80 2345 6789","JP-789012", "Japanese", False),
            ("Isabelle Dubois",   "isabelle.d@email.fr",       "+33 623 456789",  "FR-890123", "French",   False),
            ("Raj Patel",         "raj.patel@email.com",       "+91 76543 21098", "IN-345678", "Indian",   False),
            ("Sarah Connelly",    "sarah.c@email.com",         "+1 555 345 6789", "US-456789", "American", False),
        ]
        guests = []
        for name, email, phone, id_num, nationality, vip in guest_data:
            g = models.Guest(
                full_name=name,
                email=email,
                phone=phone,
                id_number=id_num,
                nationality=nationality,
                vip=vip,
                notes="",
            )
            db.add(g)
            guests.append(g)
        db.commit()
        print("  ✅ 12 guests seeded")

        # ─── Engagement Logs ─────────────────────────────────────────────────────
        guests = db.query(models.Guest).all()
        staff = db.query(models.Staff).first()
        log_data = [
            (0, "preference", "Prefers high floor rooms with city view. Allergic to feather pillows."),
            (1, "preference", "Always requests extra towels and hypoallergenic bedding."),
            (1, "compliment", "Praised the restaurant food quality and ambiance during last visit."),
            (2, "request",   "Requires a quiet room away from elevator. Business traveler — needs desk lamp."),
            (2, "preference", "VIP guest — prefers champagne on arrival. American Express Platinum holder."),
            (3, "note",      "First-time visitor from Japan. Prefers Japanese-language TV channels if available."),
            (4, "preference", "Vegetarian diet. Please ensure no non-veg items in mini-bar."),
            (5, "complaint", "Room service was delayed by 45 minutes during previous stay. Logged for follow-up."),
            (6, "preference", "VIP guest — prefers specific pillow type (firm). Always books Suite or above."),
            (7, "preference", "Regular corporate guest. Invoices to be billed to Al-Rashid Corp."),
        ]
        for idx, cat, content in log_data:
            if idx < len(guests):
                log = models.EngagementLog(
                    guest_id=guests[idx].id,
                    category=cat,
                    content=content,
                    staff_id=staff.id if staff else None,
                )
                db.add(log)
        db.commit()
        print("  ✅ Engagement logs seeded")

    # ─── Reservations ────────────────────────────────────────────────────────────
    if not db.query(models.Reservation).count() < 5:
        pass

    if db.query(models.Reservation).count() < 5:
        guests = db.query(models.Guest).all()
        rooms = db.query(models.Room).filter(models.Room.room_type.in_(["Standard", "Deluxe"])).limit(10).all()
        now = datetime.now(timezone.utc)

        reservations_data = [
            (0, 0, -2,  1,  "checked_in",  "Late check-in requested"),
            (1, 1, -5,  2,  "checked_out", ""),
            (2, 2,  0,  3,  "confirmed",   "Champagne on arrival"),
            (3, 3,  1,  2,  "confirmed",   ""),
            (4, 4, -1,  1,  "checked_out", ""),
            (5, 5,  2,  4,  "confirmed",   "Connecting rooms preferred"),
            (6, 6, -3,  2,  "checked_in",  "Extra towels daily"),
            (7, 7,  3,  5,  "confirmed",   "Corporate billing"),
            (8, 8, -7,  3,  "checked_out", ""),
            (9, 9,  0,  2,  "confirmed",   "Vegetarian meals only"),
        ]

        for gi, ri, check_in_offset, nights, status, special in reservations_data:
            if gi >= len(guests) or ri >= len(rooms):
                continue
            check_in = (now + timedelta(days=check_in_offset)).replace(hour=14, minute=0, second=0, microsecond=0)
            check_out = (check_in + timedelta(days=nights)).replace(hour=11, minute=0, second=0, microsecond=0)
            room = rooms[ri]
            total = room.rate_per_night * nights
            res = models.Reservation(
                guest_id=guests[gi].id,
                room_id=room.id,
                check_in=check_in,
                check_out=check_out,
                status=status,
                adults=random.randint(1, 2),
                children=random.randint(0, 1),
                total_amount=total,
                special_requests=special,
            )
            db.add(res)
        db.commit()
        print("  ✅ 10 reservations seeded")

        # ─── Invoices ────────────────────────────────────────────────────────────
        import uuid
        reservations = db.query(models.Reservation).filter(
            models.Reservation.status.in_(["checked_out", "checked_in"])
        ).all()

        for res in reservations[:4]:
            subtotal = res.total_amount
            tax = round(subtotal * 0.12, 2)
            total = round(subtotal + tax, 2)
            inv = models.Invoice(
                reservation_id=res.id,
                invoice_number=f"INV-{datetime.now().strftime('%Y%m')}-{str(uuid.uuid4())[:6].upper()}",
                subtotal=subtotal,
                tax_rate=0.12,
                tax_amount=tax,
                discount=0.0,
                total=total,
                paid=random.choice([True, False]),
                payment_method=random.choice(["Credit Card", "UPI", "Bank Transfer", "Cash"]),
            )
            db.add(inv)
        db.commit()
        print("  ✅ 4 invoices seeded")

    db.close()
    print("\n✨ TerraSuite database seeded successfully!")
    print("   Default login: admin / terrasuite2025")
    print("   Run: uvicorn main:app --reload --port 8000")


if __name__ == "__main__":
    seed()
