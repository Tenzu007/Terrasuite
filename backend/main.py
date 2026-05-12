"""
main.py — FastAPI application entrypoint for TerraSuite HMS
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base

# Import all models to ensure they are registered with Base
import models  # noqa

# Import routers
from routers import auth, rooms, guests, reservations, invoices, dashboard, nlp

# Create all database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TerraSuite HMS API",
    description="Hotel Management System — TerraSuite",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ────────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ─────────────────────────────────────────────────────────────────────
app.include_router(auth.router,         prefix="/auth",         tags=["Authentication"])
app.include_router(rooms.router,        prefix="/rooms",        tags=["Rooms"])
app.include_router(guests.router,       prefix="/guests",       tags=["Guests"])
app.include_router(reservations.router, prefix="/reservations", tags=["Reservations"])
app.include_router(invoices.router,     prefix="/invoices",     tags=["Invoices"])
app.include_router(dashboard.router,    prefix="/dashboard",    tags=["Dashboard"])
app.include_router(nlp.router,          prefix="/nlp",          tags=["NLP"])


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "service": "TerraSuite HMS API", "version": "1.0.0"}


@app.post("/seed", tags=["Internal"])
def seed_database():
    from seed import seed
    try:
        seed()
        return {"message": "Database seeded successfully"}
    except Exception as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
