import { useEffect, useId, useRef, useState } from 'react'
import { useRestaurantStore, type Tab } from '@/data/mock'
import { cn } from '@/shared/utils/cn'
import { formatCurrency } from '@/shared/utils/formatCurrency'
import { getComandaSummary } from '../model'
import { ComandaAvatar } from './ComandaAvatar'
import { ComandaCard } from './ComandaCard'

export function ComandaListCard({
  tab,
  onAction,
  onClosed
}: {
  tab: Tab
  onAction: (message: string) => void
  onClosed: (message: string) => void
}) {
  const orders = useRestaurantStore((state) => state.orders)
  const customers = useRestaurantStore((state) => state.customers)
  const descriptionId = useId()
  const panelId = `${descriptionId}-detail`
  const [view, setView] = useState<'collapsed' | 'expanded' | 'closing'>(
    'collapsed'
  )
  const previousView = useRef(view)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const summary = getComandaSummary(tab, orders)
  const customerName =
    customers.find((customer) => customer.id === tab.customerId)?.name ??
    'Cliente não identificado'
  const reference = tab.id.replace(/^tab-(?:demo-)?/, '')
  const billRequested = tab.status === 'Pedindo a conta'
  const orderLabel = summary.orders.length === 1 ? 'pedido' : 'pedidos'

  useEffect(() => {
    if (previousView.current !== view) {
      if (view === 'closing')
        panelRef.current
          ?.querySelector<HTMLSelectElement>('form select')
          ?.focus()
      else toggleRef.current?.focus({ preventScroll: true })
    }
    previousView.current = view
  }, [view])

  return (
    <div>
      {view === 'collapsed' && (
        <article
          aria-label={`Comanda de ${customerName}`}
          className={cn(
            'relative isolate min-w-0 rounded-lg border p-4',
            billRequested
              ? 'border-status-conta/30 bg-status-conta/[0.08]'
              : 'border-background-tertiary bg-background-secondary'
          )}
        >
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setView('expanded')}
            aria-label={`Expandir comanda de ${customerName}`}
            aria-expanded={false}
            aria-controls={panelId}
            aria-describedby={`${descriptionId} ${descriptionId}-total`}
            className="flex min-h-12 w-full min-w-0 items-center gap-3 rounded-md text-left after:absolute after:inset-0 after:rounded-lg after:content-[''] focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-secondary-500"
          >
            <ComandaAvatar name={customerName} />
            <span className="min-w-0 flex-1">
              <span
                className="block truncate text-body-sm font-semibold sm:text-body-md"
                title={customerName}
              >
                {customerName}
              </span>
              <span
                id={descriptionId}
                className={cn(
                  'mt-1 flex min-w-0 items-center gap-1 text-caption',
                  billRequested ? 'text-status-conta' : 'text-text-muted'
                )}
              >
                <span
                  className={cn(
                    'min-w-0',
                    reference.length <= 8 ? 'shrink-0' : 'truncate'
                  )}
                  title={`Comanda #${reference}`}
                >
                  #{reference}
                </span>
                <span aria-hidden="true">·</span>
                <span className="min-w-0 truncate">
                  {billRequested
                    ? 'pediu a conta'
                    : summary.orders.length === 0
                      ? 'sem pedidos'
                      : summary.readyToServe > 0
                        ? `${summary.readyToServe} para servir`
                        : `${summary.prepared}/${summary.orders.length} ${summary.orders.length === 1 ? 'pronto' : 'prontos'}`}
                </span>
              </span>
            </span>
            <span
              id={`${descriptionId}-total`}
              className="shrink-0 whitespace-nowrap text-body-md font-semibold tabular-nums sm:text-body-lg"
            >
              {formatCurrency(summary.total)}
            </span>
            <svg
              aria-hidden="true"
              className="hidden shrink-0 text-text-muted min-[360px]:block"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {!billRequested && summary.orders.length > 0 && (
            <div
              role="progressbar"
              aria-label={`${summary.prepared} de ${summary.orders.length} ${orderLabel} ${summary.orders.length === 1 ? 'pronto' : 'prontos'} para ${customerName}`}
              aria-valuemin={0}
              aria-valuemax={summary.orders.length}
              aria-valuenow={summary.prepared}
              className="mt-4 flex gap-1.5"
            >
              {summary.orders.map((order) => (
                <span
                  key={order.id}
                  aria-hidden="true"
                  className={cn(
                    'h-1.5 min-w-0 flex-1 rounded-full',
                    order.status === 'Pronto' || order.status === 'Entregue'
                      ? 'bg-success'
                      : 'bg-text-muted/30'
                  )}
                />
              ))}
            </div>
          )}
          {billRequested && summary.canClose && (
            <button
              type="button"
              onClick={() => setView('closing')}
              aria-label={`Fechar comanda de ${customerName}`}
              className="relative z-10 mt-4 flex min-h-12 w-full items-center justify-center rounded-md bg-secondary-500 px-3 py-3 text-body-sm font-medium text-background focus-ring"
            >
              Fechar comanda
            </button>
          )}
        </article>
      )}
      <div id={panelId} ref={panelRef} hidden={view === 'collapsed'}>
        {view !== 'collapsed' && (
          <ComandaCard
            tab={tab}
            initialClose={view === 'closing'}
            onAction={onAction}
            onClosed={onClosed}
            onCollapse={() => setView('collapsed')}
            collapseButtonRef={toggleRef}
            panelId={panelId}
          />
        )}
      </div>
    </div>
  )
}
