import {
  CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { TooltipContentProps } from 'recharts'

import { CategoryBadge } from '../../components/CategoryBadge'
import { CATEGORIES, CATEGORY_ORDER } from '../../lib/aqi'
import { formatDateTime, formatDay, formatHour, formatNumber, jakartaHour } from '../../lib/format'
import type { HistoryPoint, PredictionPoint } from '../../types/api'

const HISTORY_COLOR = '#5c5c5c'
const FORECAST_COLOR = '#1757ac'
const HALF_HOUR_MS = 30 * 60 * 1000

interface ChartPoint {
  time: number
  history?: number
  forecast?: number
  point: HistoryPoint | PredictionPoint
}

interface ForecastChartProps {
  history: HistoryPoint[]
  predictions: PredictionPoint[]
}

function buildChartData(history: HistoryPoint[], predictions: PredictionPoint[]): ChartPoint[] {
  const lastIndex = history.length - 1
  return [
    // The current hour starts both lines so the forecast visibly continues from the latest observation.
    ...history.map((point, i) => ({
      time: Date.parse(point.timestamp), history: point.aqi, forecast: i === lastIndex ? point.aqi : undefined, point,
    })),
    ...predictions.map((point) => ({ time: Date.parse(point.timestamp), forecast: point.aqi, point })),
  ]
}

const isPrediction = (point: HistoryPoint | PredictionPoint): point is PredictionPoint => 'horizon' in point

function ChartTooltip({ active, payload }: TooltipContentProps) {
  const point = active ? (payload?.[0]?.payload as ChartPoint | undefined)?.point : undefined
  if (!point) return null
  return (
    <div className="min-w-48 rounded-xl border border-line bg-white p-3 text-sm shadow-lg">
      <p className="text-xs text-ink-2">
        {formatDateTime(point.timestamp)}
        {isPrediction(point) ? ` · H+${point.horizon}` : ' · aktual'}
      </p>
      <p className="mt-1 flex items-center gap-2">
        <span className="text-2xl font-bold tabular-nums">{Math.round(point.aqi)}</span>
        <CategoryBadge category={point.category} size="sm" />
      </p>
      {isPrediction(point) && (
        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
          <dt className="text-ink-2">Suhu</dt><dd className="tabular-nums">{formatNumber(point.temp)} °C</dd>
          <dt className="text-ink-2">Kelembapan</dt><dd className="tabular-nums">{Math.round(point.humidity)}%</dd>
          <dt className="text-ink-2">Angin</dt><dd className="tabular-nums">{formatNumber(point.wind_speed)} km/j</dd>
          <dt className="text-ink-2">Hujan</dt><dd className="tabular-nums">{formatNumber(point.precip)} mm</dd>
        </dl>
      )}
    </div>
  )
}

export function ForecastChart({ history, predictions }: ForecastChartProps) {
  const data = buildChartData(history, predictions)
  const maxAqi = Math.max(...data.map((d) => d.point.aqi))
  const yMax = Math.min(500, Math.max(150, Math.ceil((maxAqi + 20) / 50) * 50))

  const bands = CATEGORY_ORDER.map((category, i) => ({
    category,
    y1: i === 0 ? 0 : CATEGORIES[CATEGORY_ORDER[i - 1]].upper,
    y2: Math.min(CATEGORIES[category].upper, yMax),
  })).filter((band) => band.y1 < yMax)

  const yTicks = [0, ...bands.map((band) => band.y2)]
  const xTicks = data.filter((d) => jakartaHour(d.point.timestamp) % 6 === 0).map((d) => d.time)
  const nowTime = Date.parse(history[history.length - 1].timestamp)
  const day2Boundary = Date.parse(predictions[23].timestamp) + HALF_HOUR_MS

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-2">
        <span className="flex items-center gap-2">
          <svg width="22" height="4" aria-hidden="true"><line x1="0" y1="2" x2="22" y2="2" stroke={HISTORY_COLOR} strokeWidth="2" strokeDasharray="4 3" /></svg>
          24 jam terakhir
        </span>
        <span className="flex items-center gap-2">
          <svg width="22" height="4" aria-hidden="true"><line x1="0" y1="2" x2="22" y2="2" stroke={FORECAST_COLOR} strokeWidth="2.5" /></svg>
          Prakiraan {predictions.length} jam
        </span>
      </div>

      <div className="h-80 w-full" role="img" aria-label={`Grafik AQI 24 jam terakhir dan prakiraan ${predictions.length} jam ke depan`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 12, bottom: 0, left: -12 }}>
            {bands.map((band) => (
              <ReferenceArea
                key={band.category} y1={band.y1} y2={band.y2} fill={CATEGORIES[band.category].color}
                fillOpacity={0.14} stroke="none" ifOverflow="hidden"
              />
            ))}
            <CartesianGrid vertical={false} stroke="#e7e7e7" />
            <XAxis
              dataKey="time" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={xTicks}
              tickFormatter={(time: number) => (jakartaHour(time) === 0 ? formatDay(time) : formatHour(time))}
              tick={{ fontSize: 12, fill: '#5c5c5c' }} tickLine={false} axisLine={{ stroke: '#c2c2c2' }}
            />
            <YAxis domain={[0, yMax]} ticks={yTicks} tick={{ fontSize: 12, fill: '#5c5c5c' }} tickLine={false} axisLine={false} />
            <ReferenceLine x={nowTime} stroke="#191919" strokeWidth={1}
              label={{ value: 'Sekarang', position: 'top', fill: '#191919', fontSize: 12 }} />
            <ReferenceLine x={day2Boundary} stroke="#5c5c5c" strokeDasharray="3 3"
              label={{ value: 'Hari 2', position: 'top', fill: '#5c5c5c', fontSize: 12 }} />
            <Tooltip content={ChartTooltip} cursor={{ stroke: '#5c5c5c', strokeWidth: 1 }} isAnimationActive={false} />
            <Line dataKey="history" stroke={HISTORY_COLOR} strokeWidth={2} strokeDasharray="4 3" dot={false}
              activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
            <Line dataKey="forecast" stroke={FORECAST_COLOR} strokeWidth={2.5} dot={false}
              activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2" aria-label="Pita warna kategori">
        {bands.map((band) => (
          <li key={band.category} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: CATEGORIES[band.category].color }} aria-hidden="true" />
            {CATEGORIES[band.category].label} ({band.y1 === 0 ? 0 : band.y1 + 1}–{CATEGORIES[band.category].upper})
          </li>
        ))}
      </ul>
    </div>
  )
}
