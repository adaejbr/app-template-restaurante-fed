import { useState } from 'react'
import type { TableSummary } from '../model'
import { tableStatusStyles } from '../statusStyles'
import { Receipt } from 'lucide-react'

export function MesaCard({ table }: { table: TableSummary }) {
  const [pressed, setPressed] = useState(false)
  const countLabel =
    table.activeTabCount === 1 ? 'comanda aberta' : 'comandas abertas'
  const number = /^mesa\s+(\d+)$/i.exec(table.name.trim())?.[1]
  const styles = tableStatusStyles[table.status]

  return (
    <article
      data-pressed={pressed || undefined}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      aria-label={`${table.name}, ${table.status}, ${table.activeTabCount} ${countLabel}`}
      className={`relative flex aspect-square min-h-24 min-w-0 flex-col justify-between rounded-lg border p-2.5 transition-[transform,filter,box-shadow] duration-150 ease-out data-[pressed=true]:scale-[0.98] data-[pressed=true]:brightness-110 motion-reduce:transform-none motion-reduce:transition-none sm:p-3 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:brightness-110 [@media(hover:hover)]:hover:shadow-md ${styles.tile}`}
    >
      <div className="flex min-w-0 items-start justify-between gap-1">
        <h2
          aria-label={table.name}
          className={
            number
              ? 'min-w-0 font-sans text-2xl font-semibold leading-none tabular-nums'
              : 'min-w-0 line-clamp-2 break-words font-sans text-caption font-semibold'
          }
        >
          {number ?? table.name}
        </h2>
        {table.status === 'Pedindo a conta' && (
          <Receipt size={16} strokeWidth={1.5} className="shrink-0 text-status-conta" />
        )}
      </div>
      <div className="mt-2 min-w-0">
        <p className={`text-caption font-medium ${styles.accent}`}>
          {table.status === 'Pedindo a conta' ? 'Conta' : table.status}
        </p>
        {table.activeTabCount > 0 && (
          <p className="mt-0.5 text-[10px] text-text-muted sm:text-[11px]">
            {table.activeTabCount}{' '}
            {table.activeTabCount === 1 ? 'comanda' : 'comandas'}
          </p>
        )}
      </div>
    </article>
  )
}
