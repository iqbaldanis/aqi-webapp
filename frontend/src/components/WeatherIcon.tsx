interface WeatherIconProps {
  precip: number
  hour: number
  className?: string
}

const RAIN_THRESHOLD_MM = 0.1

/** Rain when precipitation is forecast, otherwise sun (06–17) or moon. */
export function WeatherIcon({ precip, hour, className = 'h-6 w-6' }: WeatherIconProps) {
  const kind = precip >= RAIN_THRESHOLD_MM ? 'rain' : hour >= 6 && hour < 18 ? 'sun' : 'moon'
  const label = { rain: 'Hujan', sun: 'Cerah', moon: 'Malam cerah' }[kind]

  return (
    <svg viewBox="0 0 24 24" className={className} role="img" aria-label={label} fill="none" strokeWidth="1.8" strokeLinecap="round">
      <title>{label}</title>
      {kind === 'sun' && (
        <g stroke="#f2a600">
          <circle cx="12" cy="12" r="4" fill="#fbb315" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      )}
      {kind === 'moon' && <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="#9dc8f7" stroke="#2370cd" />}
      {kind === 'rain' && (
        <g>
          <path d="M7 15a4.5 4.5 0 1 1 1-8.9A5.5 5.5 0 0 1 18.5 8 3.5 3.5 0 0 1 18 15Z" fill="#cce3fd" stroke="#2370cd" />
          <path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" stroke="#257de0" />
        </g>
      )}
    </svg>
  )
}
