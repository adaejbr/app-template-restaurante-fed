import { useState } from 'react'

import {
  selectProductStockStatus,
  useRestaurantStore,
  type ActiveOrderStatus,
  type ProductStockStatus,
} from '@/data/mock'
import { Button } from '@/presentation/components/ui'
import { PedidoCard, useFilaImpressaoStore } from '@/presentation/features/pedidos'
import { cn } from '@/shared/utils/cn'

const FILTROS: ActiveOrderStatus[] = ['Em Andamento', 'Pendente', 'Entregue']

const COR_ESTOQUE: Record<ProductStockStatus, string> = {
  Disponível: 'text-stock-available',
  Baixo: 'text-stock-low',
  Esgotado: 'text-stock-empty',
}

export default function PedidosPage() {
  const pedidos = useRestaurantStore((state) => state.orders)
  const comandas = useRestaurantStore((state) => state.tabs)
  const mesas = useRestaurantStore((state) => state.tables)
  const produtos = useRestaurantStore((state) => state.products)
  const resetDemoData = useRestaurantStore((state) => state.resetDemoData)

  const simularFalha = useFilaImpressaoStore((state) => state.simularFalha)
  const alternarSimularFalha = useFilaImpressaoStore(
    (state) => state.alternarSimularFalha
  )
  const limparFila = useFilaImpressaoStore((state) => state.limpar)

  const [filtro, setFiltro] = useState<ActiveOrderStatus>('Em Andamento')

  const comandasAbertas = comandas
    .filter((comanda) => comanda.status !== 'Fechada')
    .map((comanda) => comanda.id)
  const pedidosAtivos = pedidos.filter((pedido) =>
    comandasAbertas.includes(pedido.tabId)
  )
  const pedidosVisiveis = pedidosAtivos.filter(
    (pedido) => pedido.status === filtro
  )

  const tituloDoPedido = (pedidoId: string) => {
    const pedido = pedidos.find((candidato) => candidato.id === pedidoId)
    const comanda = comandas.find((candidata) => candidata.id === pedido?.tabId)
    const mesa = mesas.find((candidata) => candidata.id === comanda?.tableId)
    const numero = pedidoId.replace('order-demo-', '#')
    return `${mesa?.name ?? 'Mesa'} – Pedido ${numero}`
  }

  const restaurarDemo = () => {
    resetDemoData()
    limparFila()
  }

  return (
    <main className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-heading-xl text-text-primary">Pedidos</h1>
        <p className="text-body-md text-text-secondary">
          Confirme e entregue os pedidos das mesas.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Filtrar pedidos por status"
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {FILTROS.map((status) => (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={filtro === status}
            onClick={() => setFiltro(status)}
            className={cn(
              'min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-body-sm font-medium transition-colors focus-ring',
              filtro === status
                ? 'bg-secondary-500 text-text-inverse'
                : 'bg-background-secondary text-text-secondary hover:text-text-primary'
            )}
          >
            {status} (
            {pedidosAtivos.filter((pedido) => pedido.status === status).length})
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex min-h-[44px] items-center gap-2 text-body-sm text-text-secondary">
          <input
            type="checkbox"
            checked={simularFalha}
            onChange={alternarSimularFalha}
            className="h-4 w-4 accent-primary-500"
          />
          Simular impressora offline
        </label>
        <Button
          variant="ghost"
          size="sm"
          className="min-h-[44px]"
          onClick={restaurarDemo}
        >
          Restaurar dados demo
        </Button>
      </div>

      {pedidosVisiveis.length === 0 ? (
        <p className="rounded-xl border border-dashed border-background-tertiary p-6 text-center text-text-muted">
          Nenhum pedido "{filtro}".
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pedidosVisiveis.map((pedido) => (
            <PedidoCard
              key={pedido.id}
              pedido={pedido}
              titulo={tituloDoPedido(pedido.id)}
              produtos={produtos}
            />
          ))}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-heading-md">Estoque</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {produtos.map((produto) => (
            <li
              key={produto.id}
              className="flex justify-between rounded-md bg-background-secondary px-3 py-2 text-body-sm"
            >
              <span className="text-text-secondary">{produto.name}</span>
              <span
                className={cn(
                  'font-mono',
                  COR_ESTOQUE[selectProductStockStatus(produto)]
                )}
              >
                {produto.stockQuantity} un
              </span>
            </li>
          ))}
        </ul>
      </section>

    </main>
  )
}
