"""FastAPI entry point: GET /api/forecast and GET /api/evaluation."""
import json
import logging

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .config import ALLOWED_ORIGINS, EVALUATION_PATH, MODEL_PATH
from .forecaster import RecursiveForecaster
from .schemas import EvaluationResponse, ForecastResponse
from .service import DataUnavailableError, ForecastService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Loaded once per process (server start or serverless cold start).
forecast_service = ForecastService(RecursiveForecaster(MODEL_PATH))
evaluation = EvaluationResponse.model_validate(json.loads(EVALUATION_PATH.read_text("utf-8")))

app = FastAPI(title="Jakarta AQI 48h Forecast")
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["GET"], allow_headers=["*"])


@app.get("/api/forecast", response_model=ForecastResponse)
async def get_forecast() -> ForecastResponse:
    try:
        return await forecast_service.get_forecast()
    except DataUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except httpx.HTTPError as exc:
        logger.exception("Open-Meteo request failed")
        raise HTTPException(status_code=502, detail="Gagal mengambil data dari Open-Meteo") from exc


@app.get("/api/evaluation", response_model=EvaluationResponse)
async def get_evaluation() -> EvaluationResponse:
    return evaluation
