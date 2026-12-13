"""Recursive 48-hour forecaster around the exported XGBoost booster."""
from pathlib import Path

import numpy as np
import xgboost as xgb

from .features import FEATURES, build_aqi_features


class RecursiveForecaster:
    def __init__(self, model_path: Path):
        self._booster = xgb.Booster()
        self._booster.load_model(model_path)
        if self._booster.feature_names != FEATURES:
            raise ValueError(f"Model feature order {self._booster.feature_names} does not match {FEATURES}")

    def forecast(self, history: np.ndarray, exog: np.ndarray) -> np.ndarray:
        """history: 168 AQI values ending at hour t; exog: (horizon, 11) weather + time features for t+1..t+h.

        Each prediction is clipped to [0, 500] and appended as the newest "observation" for the next step.
        """
        window = np.asarray(history, dtype=float)[np.newaxis, :]
        predictions = np.empty(len(exog))
        for step, exog_row in enumerate(exog):
            x = np.concatenate([build_aqi_features(window)[0], exog_row])[np.newaxis, :]
            predictions[step] = np.clip(self._booster.inplace_predict(x)[0], 0, 500)
            window = np.append(window[:, 1:], [[predictions[step]]], axis=1)
        return predictions
