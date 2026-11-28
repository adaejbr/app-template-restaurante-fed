import { useEffect, useRef, useState } from 'react'
import { Button } from '@/presentation/components/ui'
import { EmptyState } from '@/presentation/components/feedback/EmptyState'
import { MesaCard } from './components/MesaCard'
import { MesasFiltros } from './components/MesasFiltros'
import { useMesas } from './hooks/useMesas'

export default function MesasPage() {
  const mesas = useMesas()
  const [searchOpen, setSearchOpen] = useState(
    Boolean(mesas.query || mesas.area)
  )
  const searchRef = useRef<HTMLInputElement>(null)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const billTables =
    mesas.status === ''
      ? mesas.visibleTables.filter(
          (table) => table.status === 'Pedindo a conta'
        )
      : []

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus({ preventScroll: true })
  }, [searchOpen])

  function closeSearch() {
    setSearchOpen(false)
    searchButtonRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <header className="flex items-center justify-between gap-3">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl focus:outline-none"
        >
          Mesas
        </h1>
        <button
          ref={searchButtonRef}
          type="button"
          aria-label={searchOpen ? 'Fechar busca' : 'Abrir busca'}
          aria-expanded={searchOpen}
          aria-controls="mesas-search"
          onClick={() => setSearchOpen(!searchOpen)}
          className="-mr-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-background-secondary focus-ring"
        >
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            {searchOpen ? (
              <path d="m6 6 12 12M6 18 18 6" />
            ) : (
              <>
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 4 4" />
              </>
            )}
          </svg>
        </button>
      </header>
      <MesasFiltros
        {...mesas}
        searchOpen={searchOpen}
        searchRef={searchRef}
        onCloseSearch={closeSearch}
      />
      <p role="status" className="sr-only">
        {mesas.visibleTables.length}{' '}
        {mesas.visibleTables.length === 1
          ? 'mesa encontrada'
          : 'mesas encontradas'}
      </p>
      {billTables.length > 0 && (
        <button
          type="button"
          aria-label="Ver mesas pedindo conta"
          onClick={() => {
            mesas.setFilter('status', 'Pedindo a conta')
            headingRef.current?.focus({ preventScroll: true })
          }}
          className="flex min-h-12 w-full items-center gap-2 rounded-lg border border-status-conta/20 bg-secondary-950/50 px-3 py-2 text-left text-caption text-status-conta focus-ring"
        >
          <svg
            aria-hidden="true"
            className="shrink-0"
            width="15"
            height="17"
            viewBox="0 0 16 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <path d="M3 2h10v14l-2.5-1.5L8 16l-2.5-1.5L3 16V2Z" />
            <path d="M5.5 6h5M5.5 9h5" />
          </svg>
          <span className="min-w-0 flex-1">
            {billTables.length === 1
              ? `${billTables[0].name} pediu a conta`
              : `${billTables.length} mesas pedindo conta`}
          </span>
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
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      )}
      <section aria-label="Mesas disponíveis">
        <div id="tables-grid" className="space-y-6">
          {mesas.tables.length === 0 ? (
            <EmptyState
              title="Nenhuma mesa ativa"
              description="As mesas ativas do restaurante aparecerão aqui quando estiverem disponíveis."
            />
          ) : mesas.visibleTables.length === 0 ? (
            <EmptyState
              title="Nenhuma mesa encontrada"
              description="Tente outra mesa, cliente ou ajuste os filtros."
              action={
                <Button
                  variant="ghost"
                  className="min-h-12 border border-text-muted/30"
                  onClick={mesas.clearFilters}
                >
                  Limpar filtros
                </Button>
              }
            />
          ) : (
            mesas.groups.map((group) => (
              <section
                key={group.area}
                aria-label={group.label}
                className="space-y-2.5"
              >
                <h2 className="text-caption font-medium text-text-muted">
                  {group.label} · {group.tables.length}{' '}
                  {group.tables.length === 1 ? 'mesa' : 'mesas'}
                </h2>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
                  {group.tables.map((table) => (
                    <MesaCard key={table.id} table={table} now={mesas.now} />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
