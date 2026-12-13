"""FastAPI entry point: GET /api/forecast and GET /api/evaluation."""
import json
import logging
from contextlib import asynccontextmanager

import httpx
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from .config import ALLOWED_ORIGINS, EVALUATION_PATH, HTTP_TIMEOUT_SECONDS, MODEL_PATH
from .forecaster import RecursiveForecaster
from .schemas import EvaluationResponse, ForecastResponse
from .service import DataUnavailableError, ForecastService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the model and evaluation summary once; share one HTTP client for all requests."""
    async with httpx.AsyncClient(timeout=HTTP_TIMEOUT_SECONDS) as client:
        app.state.forecast_service = ForecastService(RecursiveForecaster(MODEL_PATH), client)
        app.state.evaluation = EvaluationResponse.model_validate(json.loads(EVALUATION_PATH.read_text("utf-8")))
        yield


app = FastAPI(title="Jakarta AQI 48h Forecast", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["GET"], allow_headers=["*"])


def get_forecast_service(request: Request) -> ForecastService:
    return request.app.state.forecast_service


@app.get("/api/forecast", response_model=ForecastResponse)
async def get_forecast(service: ForecastService = Depends(get_forecast_service)) -> ForecastResponse:
    try:
        return await service.get_forecast()
    except DataUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except httpx.HTTPError as exc:
        logger.exception("Open-Meteo request failed")
        raise HTTPException(status_code=502, detail="Gagal mengambil data dari Open-Meteo") from exc


@app.get("/api/evaluation", response_model=EvaluationResponse)
async def get_evaluation(request: Request) -> EvaluationResponse:
    return request.app.state.evaluation
