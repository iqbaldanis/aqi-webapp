import { CategoryBadge } from '../../components/CategoryBadge'
import { CATEGORIES } from '../../lib/aqi'
import { formatDateTime, formatNumber } from '../../lib/format'
import type { CurrentConditions } from '../../types/api'

export function CurrentAqiCard({ current }: { current: CurrentConditions }) {
  const { color, advice } = CATEGORIES[current.category]
  const details = [
    { label: 'PM2.5', value: `${formatNumber(current.pm25)} µg/m³` },
    { label: 'PM10', value: `${formatNumber(current.pm10)} µg/m³` },
    { label: 'Suhu', value: `${formatNumber(current.temp)} °C` },
    { label: 'Kelembapan', value: `${Math.round(current.humidity)}%` },
    { label: 'Angin', value: `${formatNumber(current.wind_speed)} km/j` },
    { label: 'Hujan', value: `${formatNumber(current.precip)} mm` },
  ]

  return (
    <section aria-labelledby="current-title" className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="h-2" style={{ backgroundColor: color }} />
      <div className="grid gap-6 p-6 md:grid-cols-[minmax(220px,auto)_1fr] md:items-center md:gap-10">
        <div>
          <h2 id="current-title" className="text-sm font-medium text-ink-2">
            AQI saat ini · {formatDateTime(current.timestamp)}
          </h2>
          <p className="mt-2 flex items-end gap-2">
            <span className="text-7xl leading-none font-bold tabular-nums">{Math.round(current.aqi)}</span>
            <span className="pb-1.5 text-sm text-ink-2">US EPA AQI</span>
          </p>
          <div className="mt-4">
            <CategoryBadge category={current.category} />
          </div>
        </div>

        <div>
          <p className="leading-relaxed">{advice}</p>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {details.map(({ label, value }) => (
              <div key={label} className="rounded-xl bg-page px-3 py-2">
                <dt className="text-xs text-ink-2">{label}</dt>
                <dd className="font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
