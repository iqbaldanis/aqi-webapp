import { CategoryBadge } from '../../components/CategoryBadge'
import { toCategory } from '../../lib/aqi'
import { formatDateTime, formatDay, formatHour } from '../../lib/format'
import type { PredictionPoint } from '../../types/api'

const HOURS_PER_DAY = 24

function summarize(points: PredictionPoint[]) {
  const peak = points.reduce((max, point) => (point.aqi > max.aqi ? point : max))
  const average = points.reduce((sum, point) => sum + point.aqi, 0) / points.length
  return { peak, average }
}

export function DaySummary({ predictions }: { predictions: PredictionPoint[] }) {
  const days = [0, 1]
    .map((day) => predictions.slice(day * HOURS_PER_DAY, (day + 1) * HOURS_PER_DAY))
    .filter((points) => points.length > 0)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {days.map((points, day) => {
        const { peak, average } = summarize(points)
        const first = points[0]
        const last = points[points.length - 1]
        return (
          <article key={first.timestamp} className="rounded-2xl border border-line bg-white p-5">
            <header className="flex items-baseline justify-between gap-2">
              <h3 className="font-semibold">Hari {day + 1}</h3>
              <p className="text-xs text-ink-2">
                {formatDay(first.timestamp)} {formatHour(first.timestamp)} – {formatDay(last.timestamp)} {formatHour(last.timestamp)}
              </p>
            </header>
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-ink-2">Puncak</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums">{Math.round(peak.aqi)}</dd>
                <dd className="mt-1"><CategoryBadge category={peak.category} size="sm" /></dd>
                <dd className="mt-1 text-xs text-ink-2">{formatDateTime(peak.timestamp)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-2">Rata-rata</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums">{Math.round(average)}</dd>
                <dd className="mt-1"><CategoryBadge category={toCategory(average)} size="sm" /></dd>
              </div>
            </dl>
          </article>
        )
      })}
    </div>
  )
}
