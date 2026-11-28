import type { ActiveOrderStatus, Order, OrderStatus, Product } from './types'

// RN006: Em Andamento → Pendente → Entregue, sem retorno.
const PROXIMO_STATUS: Record<OrderStatus, ActiveOrderStatus | null> = {
  'Em Andamento': 'Pendente',
  Pendente: 'Entregue',
  Entregue: null,
  Cancelado: null,
}

export const obterProximoStatus = (
  status: OrderStatus
): ActiveOrderStatus | null => PROXIMO_STATUS[status]

export const podeMudarStatus = (de: OrderStatus, para: OrderStatus): boolean =>
  obterProximoStatus(de) === para

// RN007: itens só podem ser alterados enquanto o pedido está em montagem.
export const podeEditarPedido = (status: OrderStatus): boolean =>
  status === 'Em Andamento'

export interface FaltaEstoque {
  produtoId: string
  produtoNome: string
  necessario: number
  disponivel: number
}

// Soma a quantidade por produto, ignorando itens cancelados.
export const somarQuantidadePorProduto = (
  pedido: Pick<Order, 'items'>
): Map<string, number> => {
  const quantidades = new Map<string, number>()
  for (const item of pedido.items) {
    if (!item.cancelled) {
      quantidades.set(
        item.productId,
        (quantidades.get(item.productId) ?? 0) + item.quantity
      )
    }
  }
  return quantidades
}

// RN010: lista os produtos sem estoque suficiente para entregar o pedido.
export const verificarFaltaEstoque = (
  pedido: Pick<Order, 'items'>,
  produtos: Product[]
): FaltaEstoque[] => {
  const faltas: FaltaEstoque[] = []
  somarQuantidadePorProduto(pedido).forEach((necessario, produtoId) => {
    const produto = produtos.find((candidato) => candidato.id === produtoId)
    const disponivel = produto?.stockQuantity ?? 0
    if (necessario > disponivel) {
      faltas.push({
        produtoId,
        produtoNome: produto?.name ?? produtoId,
        necessario,
        disponivel,
      })
    }
  })
  return faltas
}

export class EstoqueInsuficienteError extends Error {
  readonly faltas: FaltaEstoque[]

  constructor(faltas: FaltaEstoque[]) {
    super('Estoque insuficiente para entregar o pedido.')
    this.name = 'EstoqueInsuficienteError'
    this.faltas = faltas
  }
}

export class TransicaoInvalidaError extends Error {
  constructor(de: OrderStatus, para: OrderStatus) {
    super(`Não é permitido mudar o pedido de "${de}" para "${para}".`)
    this.name = 'TransicaoInvalidaError'
  }
}
