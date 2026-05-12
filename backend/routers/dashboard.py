from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import schemas, crud
from auth import get_current_staff
from utils.occupancy_model import predict_occupancy

router = APIRouter()


@router.get("/stats", response_model=schemas.DashboardStats)
def get_stats(db: Session = Depends(get_db)):
    return crud.get_dashboard_stats(db)


@router.get("/occupancy-series")
def get_occupancy_series(days: int = 30, db: Session = Depends(get_db)):
    return {"data": crud.get_occupancy_series(db, days=days)}


@router.get("/revenue-series")
def get_revenue_series(days: int = 30, db: Session = Depends(get_db)):
    return {"data": crud.get_revenue_series(db, days=days)}


@router.get("/occupancy-forecast")
def get_occupancy_forecast(db: Session = Depends(get_db)):
    """Return 14-day occupancy demand forecast with confidence bands."""
    historical = crud.get_occupancy_series(db, days=90)
    forecast = predict_occupancy(historical)
    return {"forecast": forecast}
