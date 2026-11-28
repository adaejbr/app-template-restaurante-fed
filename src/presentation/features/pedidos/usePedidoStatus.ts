import { useCallback, useRef, useState } from 'react'

import {
  EstoqueInsuficienteError,
  obterProximoStatus,
  useRestaurantStore,
  type ActiveOrderStatus,
  type FaltaEstoque,
} from '@/data/mock'

import { useFilaImpressaoStore } from './filaImpressaoStore'
import { montarImpressao, simularImpressao } from './impressaoPedido'

export interface MudancaPendente {
  pedidoId: string
  para: ActiveOrderStatus
}

export interface ErroPedido {
  mensagem: string
  faltas: FaltaEstoque[]
}

const esperar = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

export function usePedidoStatus() {
  const [mudancaPendente, setMudancaPendente] =
    useState<MudancaPendente | null>(null)
  const [pedidoAtualizando, setPedidoAtualizando] = useState<string | null>(
    null
  )
  const [erros, setErros] = useState<Record<string, ErroPedido>>({})
  // Trava imediata contra clique duplo (o state só muda no próximo render).
  const travados = useRef(new Set<string>())

  const imprimir = useCallback(async (pedidoId: string) => {
    const dados = useRestaurantStore.getState()
    const fila = useFilaImpressaoStore.getState()
    const pedido = dados.orders.find((candidato) => candidato.id === pedidoId)
    if (
      !pedido ||
      pedido.status !== 'Pendente' ||
      fila.trabalhos[pedidoId]?.situacao === 'imprimindo'
    ) {
      return
    }

    const comanda = dados.tabs.find((candidata) => candidata.id === pedido.tabId)
    const mesa = dados.tables.find(
      (candidata) => candidata.id === comanda?.tableId
    )
    const impressao = montarImpressao({
      pedido,
      mesa,
      produtos: dados.products,
      categorias: dados.categories,
    })
    const tentativas = (fila.trabalhos[pedidoId]?.tentativas ?? 0) + 1

    fila.registrar(pedidoId, { situacao: 'imprimindo', tentativas, impressao })
    const sucesso = await simularImpressao(fila.simularFalha)
    useFilaImpressaoStore.getState().registrar(pedidoId, {
      situacao: sucesso ? 'sucesso' : 'falha',
      tentativas,
      impressao,
    })
  }, [])

  const solicitarMudanca = useCallback((pedidoId: string) => {
    const pedido = useRestaurantStore
      .getState()
      .orders.find((candidato) => candidato.id === pedidoId)
    const para = pedido ? obterProximoStatus(pedido.status) : null
    if (para && !travados.current.has(pedidoId)) {
      setMudancaPendente({ pedidoId, para })
    }
  }, [])

  const cancelarMudanca = useCallback(() => setMudancaPendente(null), [])

  const confirmarMudanca = useCallback(async () => {
    if (!mudancaPendente || travados.current.has(mudancaPendente.pedidoId)) {
      return
    }
    const { pedidoId, para } = mudancaPendente

    travados.current.add(pedidoId)
    setMudancaPendente(null)
    setPedidoAtualizando(pedidoId)
    setErros((atual) => {
      const copia = { ...atual }
      delete copia[pedidoId]
      return copia
    })

    try {
      await esperar(350) // representa a atualização local
      const store = useRestaurantStore.getState()
      if (para === 'Pendente') {
        store.confirmarPedido(pedidoId)
        // RF025: só imprime na passagem Em Andamento → Pendente.
        void imprimir(pedidoId)
      } else {
        store.entregarPedido(pedidoId)
      }
    } catch (erro) {
      setErros((atual) => ({
        ...atual,
        [pedidoId]: {
          mensagem:
            erro instanceof Error
              ? erro.message
              : 'Não foi possível atualizar o pedido.',
          faltas: erro instanceof EstoqueInsuficienteError ? erro.faltas : [],
        },
      }))
    } finally {
      travados.current.delete(pedidoId)
      setPedidoAtualizando(null)
    }
  }, [mudancaPendente, imprimir])

  return {
    mudancaPendente,
    pedidoAtualizando,
    erros,
    solicitarMudanca,
    cancelarMudanca,
    confirmarMudanca,
    reimprimir: imprimir,
  }
}
