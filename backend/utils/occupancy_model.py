"""
occupancy_model.py — Simple 14-day occupancy demand predictor.
Uses historical occupancy data + day-of-week seasonality weighting.
"""
from datetime import datetime, timezone, timedelta
from typing import List, Dict
import numpy as np


def predict_occupancy(historical: List[Dict]) -> List[Dict]:
    """
    Given a list of {"date": "YYYY-MM-DD", "value": float} (past 90 days),
    returns a 14-day forward-looking forecast with confidence bands.
    """
    if not historical:
        return _empty_forecast()

    values = np.array([h["value"] for h in historical], dtype=float)
    
    # Day-of-week averages (0=Mon, 6=Sun)
    dow_avgs = np.zeros(7)
    dow_counts = np.zeros(7)
    for entry in historical:
        d = datetime.strptime(entry["date"], "%Y-%m-%d")
        dow = d.weekday()
        dow_avgs[dow] += entry["value"]
        dow_counts[dow] += 1
    
    # Avoid division by zero
    dow_counts = np.where(dow_counts == 0, 1, dow_counts)
    dow_avgs = dow_avgs / dow_counts

    global_mean = np.mean(values) if len(values) > 0 else 50.0
    global_std = np.std(values) if len(values) > 1 else 10.0

    # Simple exponential smoothing on last 14 days
    recent = values[-14:] if len(values) >= 14 else values
    alpha = 0.3
    smoothed = float(recent[-1]) if len(recent) > 0 else global_mean
    for v in recent[1:]:
        smoothed = alpha * v + (1 - alpha) * smoothed

    forecast = []
    now = datetime.now(timezone.utc)
    for i in range(1, 15):
        future_date = now + timedelta(days=i)
        dow = future_date.weekday()
        
        # Blend smoothed value with day-of-week average
        dow_weight = 0.4
        predicted = (1 - dow_weight) * smoothed + dow_weight * float(dow_avgs[dow])
        predicted = max(0.0, min(100.0, predicted))
        
        # Confidence band widens further into the future
        uncertainty = global_std * (0.8 + i * 0.05)
        low = max(0.0, predicted - uncertainty)
        high = min(100.0, predicted + uncertainty)
        
        # Demand level label
        if predicted >= 80:
            level = "peak"
        elif predicted >= 60:
            level = "high"
        elif predicted >= 40:
            level = "moderate"
        else:
            level = "low"

        forecast.append({
            "date": future_date.strftime("%Y-%m-%d"),
            "predicted": round(predicted, 1),
            "low": round(low, 1),
            "high": round(high, 1),
            "level": level,
        })

    return forecast


def _empty_forecast() -> List[Dict]:
    now = datetime.now(timezone.utc)
    return [
        {
            "date": (now + timedelta(days=i)).strftime("%Y-%m-%d"),
            "predicted": 50.0,
            "low": 35.0,
            "high": 65.0,
            "level": "moderate",
        }
        for i in range(1, 15)
    ]
