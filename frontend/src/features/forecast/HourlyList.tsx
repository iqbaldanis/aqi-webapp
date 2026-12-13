import { WeatherIcon } from '../../components/WeatherIcon'
import { CATEGORIES } from '../../lib/aqi'
import { formatDay, formatHour, formatNumber, jakartaHour } from '../../lib/format'
import type { PredictionPoint } from '../../types/api'

export function HourlyList({ predictions }: { predictions: PredictionPoint[] }) {
  return (
    <ol className="flex snap-x gap-2 overflow-x-auto pb-3" aria-label="Prakiraan per jam">
      {predictions.map((point, i) => {
        const hour = jakartaHour(point.timestamp)
        const { color, textColor, label } = CATEGORIES[point.category]
        return (
          <li
            key={point.timestamp}
            className="w-20 shrink-0 snap-start rounded-xl border border-line bg-white px-2 py-3 text-center"
            aria-label={`${formatDay(point.timestamp)} ${formatHour(point.timestamp)}: AQI ${Math.round(point.aqi)}, ${label}`}
          >
            <p className="h-4 text-[11px] font-medium text-ink-2">{i === 0 || hour === 0 ? formatDay(point.timestamp) : ''}</p>
            <p className="text-sm font-semibold tabular-nums">{formatHour(point.timestamp)}</p>
            <WeatherIcon precip={point.precip} hour={hour} className="mx-auto my-2 h-7 w-7" />
            <p className="rounded-full py-0.5 text-sm font-bold tabular-nums" style={{ backgroundColor: color, color: textColor }}>
              {Math.round(point.aqi)}
            </p>
            <p className="mt-1.5 text-xs text-ink-2 tabular-nums">{Math.round(point.temp)}°C</p>
            <p className="h-4 text-[11px] text-accent tabular-nums">{point.precip > 0 ? `${formatNumber(point.precip)} mm` : ''}</p>
          </li>
        )
      })}
    </ol>
  )
}
