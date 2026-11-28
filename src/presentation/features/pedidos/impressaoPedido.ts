import type { Category, DiningTable, Order, Product } from '@/data/mock'

export interface NotinhaImpressao {
  categoria: string
  itens: { nome: string; quantidade: number; observacao: string }[]
}

export interface ImpressaoPedido {
  pedidoId: string
  mesa: string
  observacao: string
  horario: string
  notinhas: NotinhaImpressao[]
}

interface MontarImpressaoParams {
  pedido: Order
  mesa?: DiningTable
  produtos: Product[]
  categorias: Category[]
}

// RN012: uma notinha por categoria (ex.: bebidas para o bar, pratos para a cozinha).
export const montarImpressao = ({
  pedido,
  mesa,
  produtos,
  categorias,
}: MontarImpressaoParams): ImpressaoPedido => {
  const notinhas = new Map<string, NotinhaImpressao>()

  for (const item of pedido.items) {
    if (item.cancelled) {
      continue
    }
    const produto = produtos.find((candidato) => candidato.id === item.productId)
    const categoria =
      categorias.find((candidata) => candidata.id === produto?.categoryId)
        ?.name ?? 'Sem categoria'
    const notinha = notinhas.get(categoria) ?? { categoria, itens: [] }
    notinha.itens.push({
      nome: produto?.name ?? item.productId,
      quantidade: item.quantity,
      observacao: item.notes,
    })
    notinhas.set(categoria, notinha)
  }

  return {
    pedidoId: pedido.id,
    mesa: mesa?.name ?? 'Mesa não identificada',
    observacao: pedido.notes,
    horario: new Date().toISOString(),
    notinhas: Array.from(notinhas.values()),
  }
}

// Não existe impressora real: o resultado só aparece na tela
// e nunca muda o status do pedido.
export const simularImpressao = (deveFalhar: boolean): Promise<boolean> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(!deveFalhar), 600)
  })
