import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export function MesaActionsMenu({
  mapPath,
  onNewTab
}: {
  mapPath: string
  onNewTab: () => void
}) {
  const ref = useRef<HTMLDetailsElement>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !ref.current?.contains(event.target) &&
        ref.current
      )
        ref.current.open = false
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && ref.current?.open) {
        ref.current.open = false
        ref.current.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', onEscape)
    }
  }, [])
  return (
    <details
      ref={ref}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="relative z-20 shrink-0"
    >
      <summary
        aria-label="Ações da mesa"
        className="flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-full text-text-secondary hover:bg-background-secondary focus-ring [&::-webkit-details-marker]:hidden"
      >
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <circle cx="5" cy="12" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="19" cy="12" r="1.7" />
        </svg>
      </summary>
      <div
        hidden={!open}
        className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-background-tertiary bg-background-secondary p-1 shadow-lg"
      >
        <button
          type="button"
          onClick={() => {
            if (ref.current) ref.current.open = false
            onNewTab()
          }}
          className="min-h-12 w-full rounded-md px-3 text-left text-body-sm hover:bg-background-tertiary focus-ring"
        >
          Nova comanda
        </button>
        <Link
          to={mapPath}
          className="flex min-h-12 items-center rounded-md px-3 text-body-sm hover:bg-background-tertiary focus-ring"
        >
          Ver mapa de mesas
        </Link>
      </div>
    </details>
  )
}
