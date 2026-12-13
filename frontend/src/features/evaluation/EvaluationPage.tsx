import { StatusMessage } from '../../components/StatusMessage'
import { useFetch } from '../../hooks/useFetch'
import { fetchEvaluation } from '../../lib/api'
import { formatDate, formatNumber } from '../../lib/format'
import type { ModelScore } from '../../types/api'

type NumericKey = Exclude<keyof ModelScore, 'name' | 'kind' | 'cv_rmse_std'>

interface Column {
  key: NumericKey
  label: string
  better: 'lower' | 'higher'
}

const COLUMNS: Column[] = [
  { key: 'cv_rmse_mean', label: 'CV RMSE', better: 'lower' },
  { key: 'rmse_h1', label: 'RMSE H+1', better: 'lower' },
  { key: 'rmse_day1', label: 'RMSE Hari 1', better: 'lower' },
  { key: 'rmse_day2', label: 'RMSE Hari 2', better: 'lower' },
  { key: 'r2_day1', label: 'R² Hari 1', better: 'higher' },
  { key: 'r2_day2', label: 'R² Hari 2', better: 'higher' },
  { key: 'balanced_accuracy', label: 'Balanced Acc', better: 'higher' },
  { key: 'macro_f1', label: 'Macro F1', better: 'higher' },
]

function bestValue(models: ModelScore[], { key, better }: Column): number {
  const values = models.map((model) => model[key]).filter((value): value is number => value !== null)
  return better === 'lower' ? Math.min(...values) : Math.max(...values)
}

function formatCell(model: ModelScore, key: NumericKey): string {
  const value = model[key]
  if (value === null) return '–'
  if (key === 'cv_rmse_mean' && model.cv_rmse_std !== null) return `${formatNumber(value, 2)} ± ${formatNumber(model.cv_rmse_std, 2)}`
  return formatNumber(value, key.startsWith('rmse') ? 2 : 3)
}

export function EvaluationPage() {
  const { state, reload } = useFetch(fetchEvaluation)

  if (state.status === 'loading') return <StatusMessage title="Memuat hasil evaluasi…" />
  if (state.status === 'error') {
    return <StatusMessage title="Hasil evaluasi belum bisa ditampilkan" description={state.error} onRetry={reload} />
  }

  const { models, limitations, test_period, simulation_windows } = state.data
  const best = new Map(COLUMNS.map((column) => [column.key, bestValue(models, column)]))

  return (
    <div className="space-y-6">
      <section aria-labelledby="eval-title" className="rounded-2xl border border-line bg-white p-5">
        <h2 id="eval-title" className="font-semibold">Perbandingan model</h2>
        <p className="mt-1 text-sm text-ink-2">
          Simulasi recursive 48 jam pada data Test {formatDate(test_period.start)} – {formatDate(test_period.end)} ({simulation_windows} jendela).
          Angka tebal adalah yang terbaik di kolom tersebut.
        </p>

        <div className="relative mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-ink-2">
                <th scope="col" className="py-2 pr-4 font-medium">Model</th>
                {COLUMNS.map((column) => (
                  <th key={column.key} scope="col" className="px-2 py-2 text-right font-medium whitespace-nowrap">
                    {column.label} <span aria-hidden="true">{column.better === 'lower' ? '↓' : '↑'}</span>
                    <span className="sr-only">{column.better === 'lower' ? '(lebih kecil lebih baik)' : '(lebih besar lebih baik)'}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr key={model.name} className={`border-b border-line last:border-0 ${model.kind === 'baseline' ? 'text-ink-2' : ''}`}>
                  <th scope="row" className="py-2.5 pr-4 text-left font-semibold whitespace-nowrap">
                    {model.name}
                    {model.kind === 'baseline' && <span className="ml-2 rounded-full bg-page px-2 py-0.5 text-[11px] font-medium">baseline</span>}
                  </th>
                  {COLUMNS.map(({ key }) => (
                    <td key={key} className={`px-2 py-2.5 text-right tabular-nums whitespace-nowrap ${model[key] === best.get(key) ? 'font-bold text-ink' : ''}`}>
                      {formatCell(model, key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="mt-4 space-y-1 text-xs text-ink-2">
          <li><strong className="text-ink">RMSE</strong>: rata-rata besar kesalahan prediksi dalam poin AQI (↓ lebih baik). CV RMSE adalah prediksi 1 jam ke depan pada data Train.</li>
          <li><strong className="text-ink">R²</strong>: seberapa baik naik-turun AQI tertangkap; 0 = setara menebak rata-rata, negatif = lebih buruk.</li>
          <li><strong className="text-ink">Balanced Accuracy &amp; Macro F1</strong>: ketepatan kategori AQI yang adil untuk kelas langka.</li>
          <li><strong className="text-ink">Persistence</strong> menebak AQI tetap sama seperti jam sekarang; <strong className="text-ink">Dummy Mean</strong> selalu menebak rata-rata data latih.</li>
        </ul>
      </section>

      <section aria-labelledby="limits-title" className="rounded-2xl border border-line bg-white p-5">
        <h2 id="limits-title" className="font-semibold">Keterbatasan</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
          {limitations.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
    </div>
  )
}
