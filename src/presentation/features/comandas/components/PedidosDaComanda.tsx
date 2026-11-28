import { calculateOrderTotal, type Order, type Product } from '@/data/mock'
import { formatCurrency } from '@/shared/utils/formatCurrency'

interface PedidosDaComandaProps {
  orders: Order[]
  products: Product[]
}

export function PedidosDaComanda({ orders, products }: PedidosDaComandaProps) {
  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li key={order.id}>
          <div className="mb-2 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="break-all text-body-sm font-medium">
                Pedido #{order.id.replace(/^order-(?:demo-)?/, '')}
              </h4>
            </div>
            <p className="shrink-0 whitespace-nowrap text-body-sm font-medium tabular-nums">
              {formatCurrency(calculateOrderTotal(order))}
            </p>
          </div>
          <ul className="space-y-1.5">
            {order.items
              .filter((item) => !item.cancelled)
              .map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 text-caption"
                >
                  <div className="min-w-0 break-words">
                    <p className="text-caption text-text-secondary">
                      {item.quantity}×{' '}
                      {products.find((product) => product.id === item.productId)
                        ?.name ?? 'Produto indisponível'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-text-muted">
                      {order.status}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap tabular-nums text-text-muted">
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </span>
                </li>
              ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
