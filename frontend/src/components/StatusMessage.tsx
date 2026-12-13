interface StatusMessageProps {
  title: string
  description?: string
  onRetry?: () => void
}

export function StatusMessage({ title, description, onRetry }: StatusMessageProps) {
  return (
    <div role="status" className="rounded-2xl border border-line bg-white p-8 text-center">
      <p className="font-semibold">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-ink-2">{description}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Coba lagi
        </button>
      )}
    </div>
  )
}
