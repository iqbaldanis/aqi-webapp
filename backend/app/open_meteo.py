"""Open-Meteo clients returning hourly DataFrames with the training column names."""
import httpx
import pandas as pd

from .config import (AIR_QUALITY_COORDS, AIR_QUALITY_PAST_DAYS, AIR_QUALITY_URL, TIMEZONE, WEATHER_COORDS,
                     WEATHER_FORECAST_DAYS, WEATHER_PAST_DAYS, WEATHER_URL)

AIR_QUALITY_VARIABLES = {"pm2_5": "pm25", "pm10": "pm10"}
WEATHER_VARIABLES = {
    "temperature_2m": "temp", "relative_humidity_2m": "humidity", "precipitation": "precip",
    "wind_speed_10m": "wind_speed", "wind_direction_10m": "wind_dir",
}


async def _fetch_hourly(client: httpx.AsyncClient, url: str, coords: tuple[float, float],
                        variables: dict[str, str], past_days: int, forecast_days: int) -> pd.DataFrame:
    """Request hourly variables and return them indexed by local (tz-naive) time."""
    params = {
        "latitude": coords[0], "longitude": coords[1], "hourly": ",".join(variables),
        "timezone": TIMEZONE, "past_days": past_days, "forecast_days": forecast_days,
    }
    response = await client.get(url, params=params)
    response.raise_for_status()
    hourly = response.json()["hourly"]
    frame = pd.DataFrame({name: pd.Series(hourly[api_name], dtype="float64")   # JSON null -> NaN
                          for api_name, name in variables.items()})
    frame.index = pd.DatetimeIndex(pd.to_datetime(hourly["time"]), name="time")
    return frame


async def fetch_air_quality(client: httpx.AsyncClient) -> pd.DataFrame:
    return await _fetch_hourly(client, AIR_QUALITY_URL, AIR_QUALITY_COORDS, AIR_QUALITY_VARIABLES,
                               AIR_QUALITY_PAST_DAYS, forecast_days=1)


async def fetch_weather(client: httpx.AsyncClient) -> pd.DataFrame:
    return await _fetch_hourly(client, WEATHER_URL, WEATHER_COORDS, WEATHER_VARIABLES,
                               WEATHER_PAST_DAYS, WEATHER_FORECAST_DAYS)
