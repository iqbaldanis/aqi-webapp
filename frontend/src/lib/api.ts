import type { EvaluationResponse, ForecastResponse } from '../types/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal })
  if (!response.ok) {
    const body: { detail?: string } | null = await response.json().catch(() => null)
    throw new Error(body?.detail ?? `Permintaan gagal (HTTP ${response.status})`)
  }
  return response.json() as Promise<T>
}

export const fetchForecast = (signal: AbortSignal) => getJson<ForecastResponse>('/api/forecast', signal)
export const fetchEvaluation = (signal: AbortSignal) => getJson<EvaluationResponse>('/api/evaluation', signal)
