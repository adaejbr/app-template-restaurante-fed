import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  calculateTabTotal,
  selectActiveTabsForTable,
  selectTableStatus,
  useRestaurantStore
} from '@/data/mock'
import { EmptyState } from '@/presentation/components/feedback/EmptyState'
import { AppBar } from '@/presentation/components/navigation/AppBar'
import { Button } from '@/presentation/components/ui'
import { ComandaListCard } from '@/presentation/features/comandas/components/ComandaListCard'
import { NovaComandaDialog } from '@/presentation/features/comandas/components/NovaComandaDialog'
import {
  formatOccupationTime,
  sortComandasByUrgency
} from '@/presentation/features/comandas/model'
import { formatCurrency } from '@/shared/utils/formatCurrency'
import { MesaActionsMenu } from './components/MesaActionsMenu'
import { MesaStatusBadge } from './components/MesaStatusBadge'

export default function MesaPage() {
  const { tableId = '' } = useParams<{ tableId: string }>()
  const location = useLocation()
  const { search } = location
  const tables = useRestaurantStore((state) => state.tables)
  const tabs = useRestaurantStore((state) => state.tabs)
  const orders = useRestaurantStore((state) => state.orders)
  const table = tables.find(
    (candidate) => candidate.id === tableId && candidate.active
  )
  const activeTabs = sortComandasByUrgency(
    selectActiveTabsForTable({ tabs }, tableId),
    orders
  )
  const [showDialog, setShowDialog] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [now, setNow] = useState(Date.now)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const newTabRef = useRef<HTMLButtonElement>(null)
  const status = selectTableStatus({ tables, tabs }, tableId)
  const total = activeTabs.reduce(
    (value, tab) => value + calculateTabTotal(tab.id, orders),
    0
  )
  const mapPath = '/mesas' + search

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [tableId])

  function handleNewTab() {
    newTabRef.current?.focus({ preventScroll: true })
    setShowDialog(true)
  }

  if (!table) {
    return (
      <EmptyState
        title="Mesa indisponível"
        description="Esta mesa não existe ou está inativa. Escolha uma mesa disponível no mapa."
        action={
          <Link
            to={mapPath}
            className="inline-flex min-h-12 items-center rounded-md bg-secondary-500 px-4 py-2 font-medium text-background focus-ring"
          >
            Voltar ao mapa
          </Link>
        }
      />
    )
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <header>
        <AppBar
          title={table.name}
          titleRef={headingRef}
          backTo={mapPath}
          backLabel="Voltar ao mapa"
        >
          <MesaActionsMenu mapPath={mapPath} onNewTab={handleNewTab} />
        </AppBar>
        <div className="mt-1 flex items-start justify-between gap-3 pl-12">
          <p className="min-w-0 break-words text-body-sm text-text-muted">
            {[table.area?.trim(), formatOccupationTime(activeTabs, now)]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {status && <MesaStatusBadge status={status} />}
        </div>
      </header>

      {activeTabs.length > 0 && (
        <div
          aria-label="Resumo da mesa"
          className={
            activeTabs.length > 1
              ? 'flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background-secondary p-4'
              : 'text-body-sm text-text-muted'
          }
        >
          {activeTabs.length > 1 ? (
            <>
              <p className="text-body-sm text-text-secondary">
                {activeTabs.length} comandas em aberto
              </p>
              <p className="text-body-lg font-semibold tabular-nums">
                {formatCurrency(total)}
              </p>
            </>
          ) : (
            <p className="text-body-sm">
              1 comanda ·{' '}
              <span className="tabular-nums">{formatCurrency(total)}</span> em
              aberto
            </p>
          )}
        </div>
      )}

      {feedback && (
        <p role="status" className="text-body-sm text-success">
          {feedback}
        </p>
      )}

      <section aria-label="Comandas da mesa" className="space-y-3">
        {activeTabs.length === 0 ? (
          <EmptyState
            title="Mesa pronta para receber"
            description="Toque em Nova comanda para iniciar o atendimento."
          />
        ) : (
          activeTabs.map((tab) => (
            <ComandaListCard
              key={tab.id}
              tab={tab}
              onAction={setFeedback}
              onClosed={(message) => {
                setFeedback(message)
                headingRef.current?.focus({ preventScroll: true })
              }}
            />
          ))
        )}
      </section>

      <footer
        className="fixed inset-x-0 bottom-0 z-30 border-t border-background-tertiary bg-background pb-[env(safe-area-inset-bottom)]"
        aria-label="Adicionar comanda"
      >
        <div className="mx-auto max-w-xl px-4 py-3 sm:px-0">
          <Button
            ref={newTabRef}
            type="button"
            variant="ghost"
            aria-haspopup="dialog"
            aria-expanded={showDialog}
            onClick={handleNewTab}
            className="min-h-14 w-full rounded-lg border border-text-muted/30 bg-background-secondary text-text-primary"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nova comanda
          </Button>
        </div>
      </footer>

      {showDialog && (
        <NovaComandaDialog
          tableId={tableId}
          tableName={table.name}
          onClose={() => setShowDialog(false)}
          onCreated={() => {
            setShowDialog(false)
            setFeedback('Comanda aberta.')
          }}
        />
      )}
    </div>
  )
}
