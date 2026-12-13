"""Static settings. Coordinates and timezone match the CSVs the model was trained on."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "xgboost.json"
EVALUATION_PATH = BASE_DIR / "data" / "evaluation.json"

LOCATION_NAME = "Jakarta"
MODEL_NAME = "XGBoost"
TIMEZONE = "Asia/Jakarta"

# Training data came from two different Open-Meteo grid points; serving must use the same ones.
AIR_QUALITY_COORDS = (-6.2, 106.8)
WEATHER_COORDS = (-6.151142, 106.8421)

AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"
WEATHER_URL = "https://api.open-meteo.com/v1/forecast"
AIR_QUALITY_PAST_DAYS = 8      # > 168 hours of history before the current hour
WEATHER_PAST_DAYS = 1
WEATHER_FORECAST_DAYS = 3      # today + 2 days always covers t+48
HTTP_TIMEOUT_SECONDS = 20.0

HISTORY_HOURS = 168            # longest lag = history window per prediction
HORIZON = 48
HISTORY_DISPLAY_HOURS = 24
INTERP_LIMIT = 6               # same gap-filling limit as the notebooks

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]
