"""Response contracts for /api/forecast and /api/evaluation."""
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel

from .aqi import Category


class CurrentConditions(BaseModel):
    timestamp: datetime
    aqi: float
    category: Category
    pm25: float
    pm10: float
    temp: float
    humidity: float
    wind_speed: float
    precip: float


class HistoryPoint(BaseModel):
    timestamp: datetime
    aqi: float
    category: Category


class PredictionPoint(BaseModel):
    timestamp: datetime
    horizon: int
    aqi: float
    category: Category
    temp: float
    humidity: float
    wind_speed: float
    precip: float


class ForecastResponse(BaseModel):
    updated_at: datetime
    location: str
    model: str
    current: CurrentConditions
    history: list[HistoryPoint]
    predictions: list[PredictionPoint]


class ModelScore(BaseModel):
    name: str
    kind: Literal["model", "baseline"]
    cv_rmse_mean: float | None
    cv_rmse_std: float | None
    rmse_h1: float
    rmse_day1: float
    rmse_day2: float
    r2_day1: float
    r2_day2: float
    balanced_accuracy: float
    macro_f1: float


class TestPeriod(BaseModel):
    start: date
    end: date


class EvaluationResponse(BaseModel):
    test_period: TestPeriod
    simulation_windows: int
    models: list[ModelScore]
    limitations: list[str]
