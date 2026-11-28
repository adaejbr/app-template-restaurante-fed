import { Button } from '@/presentation/components/ui'

import type { OrderDraftItem } from './useOrderDraft'

export interface OrderSummaryProps {
  items: OrderDraftItem[]
  orderNotes: string
  total: number
  isEditable: boolean
  canSubmit: boolean
  error: string | null
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemoveItem: (productId: string) => void
  onUpdateItemNotes: (productId: string, notes: string) => void
  onOrderNotesChange: (notes: string) => void
  onSubmit: () => void
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export const OrderSummary = ({
  items,
  orderNotes,
  total,
  isEditable,
  canSubmit,
  error,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateItemNotes,
  onOrderNotesChange,
  onSubmit,
}: OrderSummaryProps) => {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <section
      aria-label="Resumo do pedido"
      className="flex flex-col gap-4 rounded-md border border-background-tertiary bg-background-secondary p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-heading-md text-text-primary">Itens do pedido</h3>
        <span className="text-body-sm text-text-muted">
          {totalQuantity} {totalQuantity === 1 ? 'item' : 'itens'}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded border border-error/40 bg-error/10 px-3 py-2 text-body-sm text-error"
        >
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-md border border-dashed border-background-tertiary bg-background p-6 text-center">
          <p className="text-body-sm text-text-secondary">
            Nenhum item selecionado ainda. Escolha itens no cardápio para montar
            o pedido.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const isAtMin = item.quantity <= 1
            const isAtMax = item.quantity >= item.product.stockQuantity

            return (
              <li
                key={item.productId}
                className="space-y-3 rounded-md border border-background-tertiary bg-background p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-heading-sm text-text-primary">
                      {item.product.name}
                    </p>
                    <p className="text-caption text-text-muted">
                      {currencyFormatter.format(item.unitPrice)} /{' '}
                      {item.product.unit} • Estoque:{' '}
                      {item.product.stockQuantity}
                    </p>
                  </div>

                  <span className="shrink-0 text-body-md font-semibold text-secondary-400">
                    {currencyFormatter.format(item.subtotal)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-11 min-w-11"
                      disabled={!isEditable || isAtMin}
                      aria-label={`Diminuir quantidade de ${item.product.name}`}
                      onClick={() =>
                        onUpdateQuantity(item.productId, item.quantity - 1)
                      }
                    >
                      −
                    </Button>

                    <span
                      aria-label={`Quantidade de ${item.product.name}`}
                      className="min-w-8 text-center text-body-md font-semibold text-text-primary"
                    >
                      {item.quantity}
                    </span>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-11 min-w-11"
                      disabled={!isEditable || isAtMax}
                      aria-label={`Aumentar quantidade de ${item.product.name}`}
                      onClick={() =>
                        onUpdateQuantity(item.productId, item.quantity + 1)
                      }
                    >
                      +
                    </Button>
                  </div>

                  {isEditable && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="min-h-11 text-error hover:bg-error/10 hover:text-error"
                      aria-label={`Remover ${item.product.name} do pedido`}
                      onClick={() => onRemoveItem(item.productId)}
                    >
                      Remover
                    </Button>
                  )}
                </div>

                <div>
                  <input
                    type="text"
                    value={item.notes}
                    disabled={!isEditable}
                    onChange={(event) =>
                      onUpdateItemNotes(item.productId, event.target.value)
                    }
                    placeholder="Observação do item (ex.: sem cebola)"
                    aria-label={`Observação para ${item.product.name}`}
                    className="w-full min-h-10 rounded-md border border-background-tertiary bg-background-secondary px-3 py-2 text-body-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="order-notes"
          className="block text-body-sm font-medium text-text-secondary"
        >
          Observação do pedido
        </label>
        <textarea
          id="order-notes"
          rows={2}
          value={orderNotes}
          disabled={!isEditable}
          onChange={(event) => onOrderNotesChange(event.target.value)}
          placeholder="Ex.: trazer bebidas primeiro, alergia alimentar..."
          className="w-full rounded-md border border-background-tertiary bg-background px-3 py-2 text-body-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>

      <div className="space-y-3 border-t border-background-tertiary pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-body-md font-medium text-text-secondary">
            Valor total
          </span>
          <output
            aria-label="Valor total do pedido"
            className="text-heading-lg font-bold text-secondary-400"
          >
            {currencyFormatter.format(total)}
          </output>
        </div>

        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={!canSubmit}
          className="min-h-12 w-full"
          onClick={onSubmit}
        >
          {isEditable ? 'Enviar pedido' : 'Pedido já enviado'}
        </Button>
      </div>
    </section>
  )
}
