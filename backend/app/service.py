"""Builds the 48-hour forecast from live Open-Meteo data; one cached result per clock hour."""
import asyncio
import logging

import httpx
import pandas as pd

from .aqi import compute_aqi, to_category
from .config import (HISTORY_DISPLAY_HOURS, HISTORY_HOURS, HORIZON, HTTP_TIMEOUT_SECONDS, LOCATION_NAME,
                     MODEL_NAME, TIMEZONE)
from .features import EXOG_FEATURES, add_time_features, clean_hourly
from .forecaster import RecursiveForecaster
from .open_meteo import fetch_air_quality, fetch_weather
from .schemas import CurrentConditions, ForecastResponse, HistoryPoint, PredictionPoint

logger = logging.getLogger(__name__)
HOUR = pd.Timedelta(hours=1)


class DataUnavailableError(RuntimeError):
    """Open-Meteo did not return enough complete hours to run the forecast."""


def current_hour() -> pd.Timestamp:
    """Current local hour t as a tz-naive timestamp (Open-Meteo returns local, naive times)."""
    return pd.Timestamp.now(tz=TIMEZONE).floor("1h").tz_localize(None)


def _local(ts: pd.Timestamp):
    return ts.tz_localize(TIMEZONE).to_pydatetime()


class ForecastService:
    def __init__(self, forecaster: RecursiveForecaster):
        self._forecaster = forecaster
        self._cache: tuple[pd.Timestamp, ForecastResponse] | None = None

    async def get_forecast(self) -> ForecastResponse:
        """Return the forecast for the current hour, recomputing only when the hour changes."""
        t = current_hour()
        if self._cache is None or self._cache[0] != t:
            self._cache = (t, await self._build(t))
        return self._cache[1]

    async def _build(self, t: pd.Timestamp) -> ForecastResponse:
        # A short-lived client per refresh works on both long-running servers and serverless functions.
        async with httpx.AsyncClient(timeout=HTTP_TIMEOUT_SECONDS) as client:
            air_raw, weather_raw = await asyncio.gather(fetch_air_quality(client), fetch_weather(client))

        air = clean_hourly(air_raw, non_negative=["pm25", "pm10"])
        air["aqi"] = compute_aqi(air["pm25"].to_numpy(), air["pm10"].to_numpy())
        weather = add_time_features(clean_hourly(weather_raw, non_negative=["precip"]))

        history_hours = pd.date_range(t - (HISTORY_HOURS - 1) * HOUR, t, freq="1h")
        target_hours = pd.date_range(t + HOUR, periods=HORIZON, freq="1h")
        history = air["aqi"].reindex(history_hours)
        exog = weather.reindex(target_hours)[EXOG_FEATURES]
        now_air, now_weather = air.reindex([t]).iloc[0], weather.reindex([t]).iloc[0]

        missing = int(history.isna().sum() + exog.isna().to_numpy().sum()
                      + now_air.isna().sum() + now_weather.isna().sum())
        if missing:
            logger.warning("Forecast for %s skipped: %d missing values after interpolation", t, missing)
            raise DataUnavailableError(f"Data Open-Meteo belum lengkap untuk jam {t:%Y-%m-%d %H:%M}")

        predictions = self._forecaster.forecast(history.to_numpy(), exog.to_numpy())
        target_weather = weather.loc[target_hours]

        return ForecastResponse(
            updated_at=pd.Timestamp.now(tz=TIMEZONE).to_pydatetime(),
            location=LOCATION_NAME,
            model=MODEL_NAME,
            current=CurrentConditions(
                timestamp=_local(t), aqi=round(now_air["aqi"], 1), category=to_category(now_air["aqi"]),
                pm25=round(now_air["pm25"], 1), pm10=round(now_air["pm10"], 1), temp=now_weather["temp"],
                humidity=now_weather["humidity"], wind_speed=now_weather["wind_speed"], precip=now_weather["precip"],
            ),
            history=[
                HistoryPoint(timestamp=_local(ts), aqi=round(value, 1), category=to_category(value))
                for ts, value in history.iloc[-HISTORY_DISPLAY_HOURS:].items()
            ],
            predictions=[
                PredictionPoint(
                    timestamp=_local(ts), horizon=step, aqi=round(float(value), 1), category=to_category(value),
                    temp=row.temp, humidity=row.humidity, wind_speed=row.wind_speed, precip=row.precip,
                )
                for step, (ts, value, row) in enumerate(
                    zip(target_hours, predictions, target_weather.itertuples()), start=1)
            ],
        )
