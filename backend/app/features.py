"""Cleaning and feature engineering, identical to 02_xgboost.ipynb."""
import numpy as np
import pandas as pd

from .config import INTERP_LIMIT

AQI_LAGS = (1, 3, 6, 12, 24, 48, 168)
ROLL_WINDOW = 24
AQI_FEATURES = [f"aqi_lag{lag}h" for lag in AQI_LAGS] + ["aqi_roll_mean_24h", "aqi_roll_std_24h"]
WEATHER_FEATURES = ["temp", "humidity", "precip", "wind_speed", "wind_dir_sin", "wind_dir_cos"]
TIME_FEATURES = ["hour_sin", "hour_cos", "month_sin", "month_cos", "dayofweek"]
EXOG_FEATURES = WEATHER_FEATURES + TIME_FEATURES
FEATURES = AQI_FEATURES + EXOG_FEATURES


def clean_hourly(df: pd.DataFrame, non_negative: list[str]) -> pd.DataFrame:
    """Hourly-complete, duplicate-free frame; negatives -> NaN, cyclic wind, short gaps interpolated."""
    df = df[~df.index.duplicated(keep="first")].sort_index().asfreq("1h")
    for col in non_negative:
        df[col] = df[col].where(df[col] >= 0)
    if "wind_dir" in df:
        wind_rad = np.deg2rad(df["wind_dir"])
        df["wind_dir_sin"] = np.sin(wind_rad)
        df["wind_dir_cos"] = np.cos(wind_rad)
        df = df.drop(columns="wind_dir")
    return df.interpolate(method="time", limit=INTERP_LIMIT)


def add_time_features(df: pd.DataFrame) -> pd.DataFrame:
    """Cyclic calendar features describing each hour of the index."""
    out = df.copy()
    hour, month = out.index.hour, out.index.month
    out["hour_sin"] = np.sin(2 * np.pi * hour / 24)
    out["hour_cos"] = np.cos(2 * np.pi * hour / 24)
    out["month_sin"] = np.sin(2 * np.pi * (month - 1) / 12)
    out["month_cos"] = np.cos(2 * np.pi * (month - 1) / 12)
    out["dayofweek"] = out.index.dayofweek
    return out


def build_aqi_features(history: np.ndarray) -> np.ndarray:
    """AQI-history features per row of `history` (n_rows, 168), oldest -> newest; last column = AQI at t."""
    history = np.asarray(history, dtype=float)
    lag_values = [history[:, -lag] for lag in AQI_LAGS]
    recent = history[:, -ROLL_WINDOW:]
    return np.column_stack(lag_values + [recent.mean(axis=1), np.std(recent, axis=1, ddof=1)])
