import { obterProximoStatus, type OrderStatus } from '@/data/mock'
import { Button } from '@/presentation/components/ui'

export interface PedidoStatusAcoesProps {
  status: OrderStatus
  atualizando: boolean
  imprimindo: boolean
  onAvancar: () => void
  onReimprimir: () => void
}

// Mostra apenas a ação permitida para o status atual (RN006).
export function PedidoStatusAcoes({
  status,
  atualizando,
  imprimindo,
  onAvancar,
  onReimprimir,
}: PedidoStatusAcoesProps) {
  const proximo = obterProximoStatus(status)
  if (!proximo) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={proximo === 'Entregue' ? 'success' : 'primary'}
        className="min-h-[44px]"
        loading={atualizando}
        onClick={onAvancar}
      >
        {proximo === 'Pendente' ? 'Confirmar pedido' : 'Marcar como entregue'}
      </Button>
      {status === 'Pendente' && (
        <Button
          variant="ghost"
          className="min-h-[44px]"
          loading={imprimindo}
          disabled={atualizando}
          onClick={onReimprimir}
        >
          Reimprimir (demonstração)
        </Button>
      )}
    </div>
  )
}
