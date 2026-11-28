import { useId, useRef, useState, type FormEvent, type Ref } from 'react'
import { calculateTabTotal, useRestaurantStore, type Tab } from '@/data/mock'
import { Button } from '@/presentation/components/ui'
import { Modal } from '@/presentation/components/ui/Modal'
import { cn } from '@/shared/utils/cn'
import { formatCurrency } from '@/shared/utils/formatCurrency'
import { PedidosDaComanda } from './PedidosDaComanda'
import { ComandaStatusBadge } from './ComandaStatusBadge'
import { ComandaProgress } from './ComandaProgress'
import { ComandaAvatar } from './ComandaAvatar'
import { getComandaSummary } from '../model'

interface ComandaCardProps {
  tab: Tab
  onAction: (message: string) => void
  onClosed: (message: string) => void
  initialClose?: boolean
  onCollapse: () => void
  collapseButtonRef: Ref<HTMLButtonElement>
  panelId: string
}

export function ComandaCard({
  tab,
  onAction,
  onClosed,
  initialClose = false,
  onCollapse,
  collapseButtonRef,
  panelId
}: ComandaCardProps) {
  const orders = useRestaurantStore((state) => state.orders)
  const customers = useRestaurantStore((state) => state.customers)
  const products = useRestaurantStore((state) => state.products)
  const paymentMethods = useRestaurantStore((state) => state.paymentMethods)
  const closeTab = useRestaurantStore((state) => state.closeTab)
  const requestBill = useRestaurantStore((state) => state.requestBill)
  const summary = getComandaSummary(tab, orders)
  const canClose = summary.canClose
  const [closing, setClosing] = useState(initialClose && canClose)
  const [showOrders, setShowOrders] = useState(false)
  const [blockedOrders, setBlockedOrders] = useState<typeof orders | null>(
    initialClose && !canClose ? orders : null
  )
  const [paymentMethodId, setPaymentMethodId] = useState('')
  const [error, setError] = useState('')
  const paymentId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const customer = customers.find(
    (candidate) => candidate.id === tab.customerId
  )
  const customerName = customer?.name ?? 'Cliente não identificado'
  const tabOrders = summary.orders
  const reference = tab.id.replace(/^tab-(?:demo-)?/, '')
  const pendingCount = tabOrders.length - summary.delivered
  const readyCount = summary.prepared
  const billRequested = tab.status === 'Pedindo a conta'
  const ordersPanelId = `${paymentId}-orders`

  function handleStartClose() {
    if (!canClose) {
      setBlockedOrders(orders)
      return
    }
    setClosing(!closing)
    setError('')
  }

  function handleRequestBill() {
    try {
      requestBill(tab.id)
      setError('')
      onAction(`Conta solicitada para ${customerName}.`)
      closeButtonRef.current?.focus({ preventScroll: true })
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Não foi possível solicitar a conta.'
      )
    }
  }

  function handleClose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!paymentMethodId) {
      setError('Selecione uma forma de pagamento.')
      return
    }
    try {
      closeTab(tab.id, paymentMethodId)
      onClosed(`Comanda de ${customerName} fechada.`)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Não foi possível fechar a comanda.'
      )
    }
  }

  return (
    <article
      aria-label={`Comanda de ${customerName}`}
      className="relative isolate min-w-0 rounded-lg border border-background-tertiary bg-background-secondary p-4 sm:p-5"
    >
      <div className="relative z-10 flex min-h-12 items-center gap-3">
        <ComandaAvatar name={customerName} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="min-w-0 break-words text-body-sm font-semibold sm:text-body-md">
              {customerName}
            </h2>
            <ComandaStatusBadge status={tab.status} />
          </div>
          <p className="mt-1 flex min-w-0 items-center gap-1 text-caption text-text-muted">
            <span title={`Comanda #${reference}`} className="min-w-0 truncate">
              Comanda #{reference}
            </span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">
              {tabOrders.length} {tabOrders.length === 1 ? 'pedido' : 'pedidos'}
            </span>
          </p>
        </div>
        <button
          ref={collapseButtonRef}
          type="button"
          onClick={onCollapse}
          aria-label={`Recolher comanda de ${customerName}`}
          aria-expanded={true}
          aria-controls={panelId}
          className="absolute inset-0 rounded-md after:absolute after:inset-0 after:rounded-lg after:content-[''] focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-secondary-500"
        />
        <svg
          aria-hidden="true"
          className="shrink-0 text-text-muted"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 15 6-6 6 6" />
        </svg>
      </div>

      <div className="mt-5 text-left">
        <p className="text-caption text-text-muted">Total</p>
        <p className="text-3xl font-semibold leading-tight tracking-tight tabular-nums">
          {formatCurrency(calculateTabTotal(tab.id, orders))}
        </p>
      </div>

      <ComandaProgress
        ready={readyCount}
        readyToServe={summary.readyToServe}
        total={tabOrders.length}
        expanded={showOrders}
        panelId={ordersPanelId}
        customerName={customerName}
        onToggle={() => setShowOrders(!showOrders)}
      />

      <div
        id={ordersPanelId}
        role="region"
        aria-label={`Pedidos de ${customerName}`}
        hidden={!showOrders}
        className="mt-4 rounded-md bg-background p-3"
      >
        {tabOrders.length > 0 ? (
          <PedidosDaComanda orders={tabOrders} products={products} />
        ) : (
          <p className="text-body-sm text-text-muted">
            Nenhum pedido nesta comanda.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-body-sm text-error">
          {error}
        </p>
      )}

      {tab.status !== 'Fechada' && (
        <div
          className={cn(
            'relative z-10 mt-5 grid gap-3',
            !billRequested && 'grid-cols-2'
          )}
        >
          {!billRequested && (
            <Button
              variant="ghost"
              onClick={handleRequestBill}
              size="sm"
              className="h-14 min-w-0 w-full rounded-lg border border-text-muted/30 px-2 text-body-sm text-text-primary"
            >
              Solicitar conta
            </Button>
          )}
          <Button
            ref={closeButtonRef}
            variant={!canClose || closing ? 'ghost' : 'secondary'}
            size="sm"
            className={cn(
              'h-14 min-w-0 w-full whitespace-nowrap rounded-lg px-1 text-body-sm transition-none',
              !canClose &&
                'border border-background-tertiary bg-background-tertiary text-text-muted hover:bg-background-hover hover:text-text-muted'
            )}
            aria-disabled={!canClose}
            aria-expanded={closing}
            aria-controls={`${paymentId}-form`}
            aria-label={closing ? 'Cancelar fechamento' : 'Fechar comanda'}
            onClick={handleStartClose}
          >
            {!canClose && (
              <svg
                aria-hidden="true"
                className="shrink-0"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <rect x="5" y="10" width="14" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
            )}
            {closing ? 'Cancelar' : canClose ? 'Fechar comanda' : 'Fechar'}
          </Button>
        </div>
      )}

      {closing && (
        <form
          id={`${paymentId}-form`}
          aria-label={`Fechamento de ${customerName}`}
          onSubmit={handleClose}
          className="relative z-10 mt-4 space-y-3"
        >
          <label
            htmlFor={paymentId}
            className="block text-body-sm font-medium text-text-secondary"
          >
            Forma de pagamento
          </label>
          <select
            id={paymentId}
            value={paymentMethodId}
            onChange={(event) => setPaymentMethodId(event.target.value)}
            required
            className="min-h-12 w-full rounded-md border border-background-tertiary bg-background px-3 text-body-sm focus-ring"
          >
            <option value="">Selecione o pagamento</option>
            {paymentMethods.map((method) => (
              <option key={method.id} value={method.id}>
                {method.name}
              </option>
            ))}
          </select>
          <p className="text-body-sm text-text-secondary">
            Confirmar o recebimento de{' '}
            {formatCurrency(calculateTabTotal(tab.id, orders))} e encerrar esta
            comanda?
          </p>
          <Button type="submit" variant="secondary" className="min-h-12 w-full">
            Confirmar fechamento
          </Button>
        </form>
      )}
      {blockedOrders === orders && pendingCount > 0 && (
        <Modal
          title="Pedidos pendentes"
          placement="bottom"
          onClose={() => setBlockedOrders(null)}
        >
          <p className="text-body-sm text-text-secondary">
            {pendingCount === 1
              ? 'Falta 1 pedido.'
              : `Faltam ${pendingCount} pedidos.`}{' '}
            Conclua a entrega para fechar a comanda.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-5 min-h-12 w-full"
            onClick={() => {
              setBlockedOrders(null)
              setShowOrders(true)
            }}
          >
            Ver pedidos pendentes
          </Button>
        </Modal>
      )}
    </article>
  )
}
