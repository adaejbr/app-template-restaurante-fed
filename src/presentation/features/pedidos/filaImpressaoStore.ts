import create from 'zustand'

import type { ImpressaoPedido } from './impressaoPedido'

export type SituacaoImpressao = 'imprimindo' | 'sucesso' | 'falha'

export interface TrabalhoImpressao {
  situacao: SituacaoImpressao
  tentativas: number
  impressao: ImpressaoPedido
}

interface FilaImpressaoState {
  trabalhos: Record<string, TrabalhoImpressao>
  simularFalha: boolean
  alternarSimularFalha: () => void
  registrar: (pedidoId: string, trabalho: TrabalhoImpressao) => void
  limpar: () => void
}

// NFR006: guarda o resultado de cada impressão para permitir reimprimir.
export const useFilaImpressaoStore = create<FilaImpressaoState>()((set) => ({
  trabalhos: {},
  simularFalha: false,
  alternarSimularFalha: () =>
    set((state) => ({ simularFalha: !state.simularFalha })),
  registrar: (pedidoId, trabalho) =>
    set((state) => ({
      trabalhos: { ...state.trabalhos, [pedidoId]: trabalho },
    })),
  limpar: () => set({ trabalhos: {}, simularFalha: false }),
}))
