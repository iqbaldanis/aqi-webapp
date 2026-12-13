import { StatusMessage } from '../../components/StatusMessage'
import { useFetch } from '../../hooks/useFetch'
import { fetchForecast } from '../../lib/api'
import { formatDateTime } from '../../lib/format'
import { CurrentAqiCard } from './CurrentAqiCard'
import { DaySummary } from './DaySummary'
import { ForecastChart } from './ForecastChart'
import { HourlyList } from './HourlyList'

export function ForecastPage() {
  const { state, reload } = useFetch(fetchForecast)

  if (state.status === 'loading') {
    return (
      <StatusMessage
        title="Memuat prakiraan…"
        description="Jika server baru saja aktif kembali, proses ini bisa memakan waktu hingga sekitar 1 menit."
      />
    )
  }
  if (state.status === 'error') {
    return <StatusMessage title="Prakiraan belum bisa ditampilkan" description={state.error} onRetry={reload} />
  }

  const { current, history, predictions, model, updated_at } = state.data
  return (
    <div className="space-y-6">
      <CurrentAqiCard current={current} />

      <section aria-labelledby="chart-title" className="rounded-2xl border border-line bg-white p-5">
        <h2 id="chart-title" className="mb-3 font-semibold">Tren AQI 48 jam ke depan</h2>
        <ForecastChart history={history} predictions={predictions} />
      </section>

      <section aria-labelledby="summary-title">
        <h2 id="summary-title" className="mb-3 font-semibold">Ringkasan harian</h2>
        <DaySummary predictions={predictions} />
      </section>

      <section aria-labelledby="hourly-title">
        <h2 id="hourly-title" className="mb-3 font-semibold">Prakiraan per jam</h2>
        <HourlyList predictions={predictions} />
      </section>

      <p className="text-xs text-ink-2">
        Model {model} (recursive) · Data polutan dan cuaca: Open-Meteo (polutan adalah estimasi model CAMS, bukan sensor)
        · Diperbarui {formatDateTime(updated_at)}
      </p>
    </div>
  )
}
