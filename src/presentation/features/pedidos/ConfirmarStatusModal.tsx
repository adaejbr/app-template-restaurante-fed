import { useEffect, useRef } from 'react'

import type { ActiveOrderStatus } from '@/data/mock'
import { Button } from '@/presentation/components/ui'

export interface ConfirmarStatusModalProps {
  titulo: string
  para: ActiveOrderStatus
  onConfirmar: () => void
  onCancelar: () => void
}

const MENSAGENS: Record<ActiveOrderStatus, string> = {
  'Em Andamento': '',
  Pendente:
    'O pedido vai para a cozinha/bar e será impresso. Depois disso os itens não podem mais ser alterados.',
  Entregue:
    'Confirme que o pedido chegou ao cliente. O estoque será baixado e não dá para desfazer.',
}

export function ConfirmarStatusModal({
  titulo,
  para,
  onConfirmar,
  onCancelar,
}: ConfirmarStatusModalProps) {
  const botaoConfirmar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    botaoConfirmar.current?.focus()
    const fecharComEsc = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        onCancelar()
      }
    }
    window.addEventListener('keydown', fecharComEsc)
    return () => window.removeEventListener('keydown', fecharComEsc)
  }, [onCancelar])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4"
      onClick={onCancelar}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmar-status-titulo"
        className="w-full max-w-sm space-y-4 rounded-xl bg-secondary-500 p-6 text-text-inverse shadow-xl"
        onClick={(evento) => evento.stopPropagation()}
      >
        <h2 id="confirmar-status-titulo" className="text-center text-heading-lg">
          Marcar como {para}?
        </h2>
        <p className="text-center text-body-sm font-medium">{titulo}</p>
        <p className="text-body-md">{MENSAGENS[para]}</p>
        <div className="flex justify-end gap-3">
          <Button
            variant="ghost"
            className="min-h-[44px] text-text-inverse hover:bg-secondary-600 hover:text-text-inverse"
            onClick={onCancelar}
          >
            Voltar
          </Button>
          <Button
            ref={botaoConfirmar}
            className="min-h-[44px] rounded-full bg-primary-800 px-6 text-text-primary hover:bg-primary-900"
            onClick={onConfirmar}
          >
            Confirmar
          </Button>
        </div>
      </div>
    </div>
  )
}
