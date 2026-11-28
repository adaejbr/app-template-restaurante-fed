import { useId } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/shared/utils/cn'
import { formatCurrency } from '@/shared/utils/formatCurrency'
import { formatTableDuration, type TableSummary } from '../model'
import { tableStatusStyles } from '../statusStyles'

export function MesaCard({ table, now }: { table: TableSummary; now: number }) {
  const { search } = useLocation()
  const descriptionId = useId()
  const commandLabel =
    table.activeTabCount === 1 ? 'comanda aberta' : 'comandas abertas'
  const number = /^mesa\s+(\d+)$/i.exec(table.name.trim())?.[1]
  const styles = tableStatusStyles[table.status]
  const occupied = table.activeTabCount > 0
  const duration = occupied
    ? formatTableDuration(table.occupiedSince, now)
    : null

  return (
    <Link
      to={{ pathname: `/mesas/${encodeURIComponent(table.id)}`, search }}
      aria-label={`${table.name}, ${table.status}, ${table.activeTabCount} ${commandLabel}`}
      aria-describedby={descriptionId}
      title={table.name}
      className={cn(
        'relative flex aspect-square min-h-24 min-w-0 flex-col justify-between rounded-lg border p-2.5 transition-colors hover:brightness-110 focus-ring sm:p-3',
        styles.tile
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-1">
        <h3
          aria-label={table.name}
          className={cn(
            'min-w-0 font-sans font-semibold tabular-nums',
            number
              ? 'text-2xl leading-none'
              : 'line-clamp-2 break-words text-caption'
          )}
        >
          <span aria-hidden="true">{number ?? table.name}</span>
        </h3>
        {table.status === 'Pedindo a conta' ? (
          <svg
            aria-hidden="true"
            className="shrink-0 text-status-conta"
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
        ) : (
          duration && (
            <span
              aria-hidden="true"
              className={cn(
                'shrink-0 text-[10px] tabular-nums sm:text-caption',
                styles.accent
              )}
            >
              {duration}
            </span>
          )
        )}
      </div>
      <div className="mt-2 min-w-0">
        {occupied ? (
          <>
            <p
              className={cn(
                'truncate text-caption font-medium tabular-nums sm:text-body-sm',
                styles.accent
              )}
              title={formatCurrency(table.openTotal)}
            >
              {formatCurrency(table.openTotal)}
            </p>
            <p className="mt-0.5 text-[10px] text-text-muted sm:text-[11px]">
              {table.activeTabCount}{' '}
              {table.activeTabCount === 1 ? 'comanda' : 'comandas'}
            </p>
          </>
        ) : (
          <p className="text-caption text-text-muted">Livre</p>
        )}
      </div>
      {table.overdueOrderCount > 0 && (
        <span
          aria-hidden="true"
          title={`${table.overdueOrderCount} ${table.overdueOrderCount === 1 ? 'pedido com prazo de preparo vencido' : 'pedidos com prazo de preparo vencido'}`}
          className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-background bg-error"
        />
      )}
      <span id={descriptionId} className="sr-only">
        {occupied && `Valor parcial: ${formatCurrency(table.openTotal)}. `}
        {duration && `Tempo de ocupação: ${duration}. `}
        {table.overdueOrderCount > 0 &&
          `${table.overdueOrderCount} ${table.overdueOrderCount === 1 ? 'pedido com prazo de preparo vencido' : 'pedidos com prazo de preparo vencido'}.`}
      </span>
    </Link>
  )
}
