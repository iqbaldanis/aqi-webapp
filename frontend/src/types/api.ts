// Mirrors backend/app/schemas.py

export type Category = 'Good' | 'Moderate' | 'USG' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous'

export interface CurrentConditions {
  timestamp: string
  aqi: number
  category: Category
  pm25: number
  pm10: number
  temp: number
  humidity: number
  wind_speed: number
  precip: number
}

export interface HistoryPoint {
  timestamp: string
  aqi: number
  category: Category
}

export interface PredictionPoint extends HistoryPoint {
  horizon: number
  temp: number
  humidity: number
  wind_speed: number
  precip: number
}

export interface ForecastResponse {
  updated_at: string
  location: string
  model: string
  current: CurrentConditions
  history: HistoryPoint[]
  predictions: PredictionPoint[]
}

export interface ModelScore {
  name: string
  kind: 'model' | 'baseline'
  cv_rmse_mean: number | null
  cv_rmse_std: number | null
  rmse_h1: number
  rmse_day1: number
  rmse_day2: number
  r2_day1: number
  r2_day2: number
  balanced_accuracy: number
  macro_f1: number
}

export interface EvaluationResponse {
  test_period: { start: string; end: string }
  simulation_windows: number
  models: ModelScore[]
  limitations: string[]
}
