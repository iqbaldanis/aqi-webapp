"""US EPA AQI (2024 breakpoints) and category binning, identical to the notebooks."""
from typing import Literal

import numpy as np

Category = Literal["Good", "Moderate", "USG", "Unhealthy", "Very Unhealthy", "Hazardous"]

AQI_LEVELS = np.array([0, 50, 100, 150, 200, 300, 400, 500])
PM25_BREAKPOINTS = np.array([0, 9.0, 35.4, 55.4, 125.4, 225.4, 325.4, 500.4])
PM10_BREAKPOINTS = np.array([0, 54, 154, 254, 354, 424, 504, 604])

CATEGORY_LABELS: tuple[Category, ...] = ("Good", "Moderate", "USG", "Unhealthy", "Very Unhealthy", "Hazardous")
CATEGORY_UPPER = np.array([50, 100, 150, 200, 300, 500])   # inclusive upper bound per category


def compute_aqi(pm25: np.ndarray, pm10: np.ndarray) -> np.ndarray:
    """AQI = max of the PM2.5 and PM10 sub-indices (linear interpolation, capped at 500)."""
    return np.maximum(np.interp(pm25, PM25_BREAKPOINTS, AQI_LEVELS), np.interp(pm10, PM10_BREAKPOINTS, AQI_LEVELS))


def to_category(value: float) -> Category:
    """Bin one AQI value with round(clip(x, 0, 500))."""
    rounded = np.round(np.clip(value, 0, 500))
    return CATEGORY_LABELS[int(np.searchsorted(CATEGORY_UPPER, rounded, side="left"))]
