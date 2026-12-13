import { useState } from 'react'

import { EvaluationPage } from './features/evaluation/EvaluationPage'
import { ForecastPage } from './features/forecast/ForecastPage'

const TABS = [
  { id: 'forecast', label: 'Prakiraan' },
  { id: 'evaluation', label: 'Evaluasi Model' },
] as const

type TabId = (typeof TABS)[number]['id']

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('forecast')

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Kualitas Udara Jakarta</h1>
          <p className="mt-1 text-sm text-ink-2">Prakiraan US EPA AQI per jam untuk 48 jam ke depan</p>
        </div>
        <div role="tablist" aria-label="Halaman" className="flex rounded-full border border-line bg-white p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                activeTab === tab.id ? 'bg-ink text-white' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'forecast' ? <ForecastPage /> : <EvaluationPage />}
      </main>
    </div>
  )
}
