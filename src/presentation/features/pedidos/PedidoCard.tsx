import {
  calculateOrderTotal,
  type Order,
  type OrderStatus,
  type Product,
} from '@/data/mock'
import { cn } from '@/shared/utils/cn'

import { PedidoStatusControle } from './PedidoStatusControle'

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const COR_STATUS: Record<OrderStatus, string> = {
  'Em Andamento': 'bg-info/20 text-info border-info/40',
  Pendente: 'bg-warning/20 text-warning border-warning/40',
  Entregue: 'bg-success/20 text-success border-success/40',
  Cancelado: 'bg-error/20 text-error border-error/40',
}

export interface PedidoCardProps {
  pedido: Order
  titulo: string
  produtos: Product[]
  /** Número da comanda (ex.: "#01"). Enquanto não for informado, mostra "#--". */
  numeroComanda?: string
}

export function PedidoCard({
  pedido,
  titulo,
  produtos,
  numeroComanda,
}: PedidoCardProps) {
  const nomeProduto = (id: string) =>
    produtos.find((produto) => produto.id === id)?.name ?? id

  return (
    <article
      className="space-y-4 rounded-xl border border-background-tertiary bg-background-secondary p-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-heading-md text-text-primary">{titulo}</h3>
          <span className="rounded border border-secondary-500/30 bg-secondary-500/10 px-2 py-0.5 font-mono text-caption font-medium text-secondary-400">
            Comanda {numeroComanda ?? '#--'}
          </span>
        </div>
        <span
          className={cn(
            'whitespace-nowrap rounded-full border px-2.5 py-0.5 text-caption font-medium',
            COR_STATUS[pedido.status]
          )}
        >
          {pedido.status}
        </span>
      </header>

      <ul className="space-y-2">
        {pedido.items.map((item) => (
          <li
            key={item.id}
            className={cn(
              'flex justify-between gap-3 text-body-md',
              item.cancelled && 'text-text-muted line-through'
            )}
          >
            <span>
              {item.quantity}× {nomeProduto(item.productId)}
              {item.notes && (
                <span className="block text-body-sm text-text-muted">
                  {item.notes}
                </span>
              )}
            </span>
            <span className="font-mono text-text-secondary">
              {moeda.format(item.quantity * item.unitPrice)}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex justify-between border-t border-background-tertiary pt-3">
        <span className="text-text-secondary">Total</span>
        <strong className="font-mono">
          {moeda.format(calculateOrderTotal(pedido))}
        </strong>
      </div>

      <PedidoStatusControle pedido={pedido} titulo={titulo} />
    </article>
  )
}
