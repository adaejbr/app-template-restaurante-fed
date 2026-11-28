import type { DiningTable, OrderStatus, Tab } from '@/data/mock'
import { Button } from '@/presentation/components/ui'
import { cn } from '@/shared/utils/cn'

export interface OrderContextHeaderProps {
  table: DiningTable | undefined
  tab: Tab | undefined
  customerName?: string
  status: OrderStatus
  onClose?: () => void
}

const statusBadgeStyles: Record<OrderStatus, string> = {
  'Em Andamento': 'bg-info/15 text-info',
  Pendente: 'bg-warning/15 text-warning',
  Entregue: 'bg-success/15 text-success',
  Cancelado: 'bg-error/15 text-error',
}

export const OrderContextHeader = ({
  table,
  tab,
  customerName,
  status,
  onClose,
}: OrderContextHeaderProps) => {
  const isLocked = status !== 'Em Andamento'

  return (
    <header className="space-y-3 rounded-md border border-background-tertiary bg-background-secondary p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-heading-md text-text-primary">
              {table ? table.name : 'Mesa não identificada'}
            </h2>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-caption font-medium',
                statusBadgeStyles[status]
              )}
            >
              {status}
            </span>
          </div>

          <p className="text-body-sm text-text-secondary">
            Comanda:{' '}
            <span className="font-mono text-text-primary">
              {tab ? tab.id : 'Não identificada'}
            </span>
            {customerName ? ` • ${customerName}` : ''}
          </p>
        </div>

        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="md"
            className="min-h-11"
            aria-label="Fechar montagem do pedido"
            onClick={onClose}
          >
            Fechar
          </Button>
        )}
      </div>

      {isLocked && (
        <p
          role="status"
          className="rounded border border-warning/30 bg-warning/10 px-3 py-2 text-body-sm text-warning"
        >
          Pedido em status <strong>{status}</strong> não permite edição.
        </p>
      )}
    </header>
  )
}
