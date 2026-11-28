interface ComandaProgressProps {
  ready: number
  readyToServe?: number
  total: number
  expanded: boolean
  panelId: string
  customerName: string
  onToggle: () => void
}

export function ComandaProgress({
  ready,
  readyToServe = 0,
  total,
  expanded,
  panelId,
  customerName,
  onToggle
}: ComandaProgressProps) {
  const pending = ready < total
  const label =
    total === 0
      ? 'Sem pedidos'
      : readyToServe > 0
        ? `${readyToServe} ${readyToServe === 1 ? 'pronto' : 'prontos'} para servir`
        : pending
          ? `${ready} de ${total} pedidos prontos`
          : 'Todos os pedidos prontos'

  return (
    <div className="mt-4 space-y-2">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <span
          className={`flex min-w-0 items-center gap-1.5 text-caption ${total > 0 && !pending ? 'text-success' : 'text-text-secondary'}`}
        >
          <svg
            aria-hidden="true"
            className="shrink-0"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            {total > 0 && !pending ? (
              <path d="m8 12 3 3 5-6" />
            ) : (
              <path d="M12 7v5l3 2" />
            )}
          </svg>
          <span>{label}</span>
        </span>
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${expanded ? 'Ocultar' : 'Ver'} pedidos de ${customerName}`}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="-my-3 inline-flex min-h-12 shrink-0 items-center gap-1 rounded-md px-1 text-caption text-text-info after:absolute after:inset-0 after:rounded-lg after:content-[''] focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-secondary-500"
        >
          {expanded ? 'Ocultar' : 'Ver'}
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
      {total > 0 && (
        <div
          role="progressbar"
          aria-label="Pedidos prontos"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={ready}
          aria-valuetext={label}
          className="h-1.5 overflow-hidden rounded-full bg-background-tertiary"
        >
          <div
            className={`h-full rounded-full transition-[width] motion-reduce:transition-none ${pending ? 'bg-secondary-500' : 'bg-success'}`}
            style={{ width: `${(ready / total) * 100}%` }}
          />
        </div>
      )}
    </div>
  )
}
