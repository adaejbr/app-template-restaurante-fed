import type { Order } from '@/data/mock'
import { cn } from '@/shared/utils/cn'

import { ConfirmarStatusModal } from './ConfirmarStatusModal'
import { useFilaImpressaoStore, type SituacaoImpressao } from './filaImpressaoStore'
import { PedidoStatusAcoes } from './PedidoStatusAcoes'
import { usePedidoStatus } from './usePedidoStatus'

const TEXTO_IMPRESSAO: Record<SituacaoImpressao, string> = {
  imprimindo: 'Imprimindo...',
  sucesso: 'Impresso',
  falha: 'Falha na impressão. O pedido continua Pendente.',
}

export interface PedidoStatusControleProps {
  pedido: Order
  /** Texto mostrado no modal de confirmação, ex.: "Mesa 2 – Pedido #201a". */
  titulo: string
}

/**
 * Peça completa para mudar o status de um pedido: botões, modal de
 * confirmação, situação da impressão e erros. Pode ser colocada em
 * qualquer tela que mostre pedidos (ex.: a comanda da mesa).
 */
export function PedidoStatusControle({ pedido, titulo }: PedidoStatusControleProps) {
  const fluxo = usePedidoStatus()
  const impressao = useFilaImpressaoStore((state) => state.trabalhos[pedido.id])
  const erro = fluxo.erros[pedido.id]

  return (
    <div className="space-y-2">
      {pedido.status === 'Entregue' && (
        <p className="text-caption text-text-muted">Pedido já concluído.</p>
      )}

      {impressao && pedido.status !== 'Em Andamento' && (
        <p
          role="status"
          className={cn(
            'rounded-md px-3 py-2 text-body-sm',
            impressao.situacao === 'falha'
              ? 'bg-error/10 text-error'
              : 'bg-background-tertiary text-text-secondary'
          )}
        >
          {impressao.situacao === 'sucesso'
            ? `Impresso: ${impressao.impressao.notinhas
                .map((notinha) => notinha.categoria)
                .join(', ')}`
            : TEXTO_IMPRESSAO[impressao.situacao]}
        </p>
      )}

      {erro && (
        <div
          role="alert"
          className="rounded-md bg-error/10 px-3 py-2 text-body-sm text-error"
        >
          <p className="font-medium">{erro.mensagem}</p>
          {erro.faltas.map((falta) => (
            <p key={falta.produtoId}>
              {falta.produtoNome}: precisa {falta.necessario}, tem{' '}
              {falta.disponivel}
            </p>
          ))}
        </div>
      )}

      <PedidoStatusAcoes
        status={pedido.status}
        atualizando={fluxo.pedidoAtualizando === pedido.id}
        imprimindo={impressao?.situacao === 'imprimindo'}
        onAvancar={() => fluxo.solicitarMudanca(pedido.id)}
        onReimprimir={() => void fluxo.reimprimir(pedido.id)}
      />

      {fluxo.mudancaPendente && (
        <ConfirmarStatusModal
          titulo={titulo}
          para={fluxo.mudancaPendente.para}
          onConfirmar={() => void fluxo.confirmarMudanca()}
          onCancelar={fluxo.cancelarMudanca}
        />
      )}
    </div>
  )
}
