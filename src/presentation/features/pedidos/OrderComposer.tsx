import { useMemo, useState } from 'react'

import { useRestaurantStore } from '@/data/mock'
import type { Order } from '@/data/mock'
import { Button } from '@/presentation/components/ui'
import { CardapioList } from '@/presentation/features/cardapio/CardapioList'
import { cn } from '@/shared/utils/cn'

import { OrderContextHeader } from './OrderContextHeader'
import { OrderSummary } from './OrderSummary'
import { useOrderDraft } from './useOrderDraft'

export interface OrderComposerProps {
  tabId: string
  orderId?: string
  onOrderSubmitted?: (order: Order) => void
  onClose?: () => void
}

type MobileView = 'cardapio' | 'pedido'

export const OrderComposer = ({
  tabId,
  orderId,
  onOrderSubmitted,
  onClose,
}: OrderComposerProps) => {
  const categories = useRestaurantStore((state) => state.categories)
  const products = useRestaurantStore((state) => state.products)
  const customers = useRestaurantStore((state) => state.customers)

  const draft = useOrderDraft({ tabId, orderId })
  const [mobileView, setMobileView] = useState<MobileView>('cardapio')

  const customerName = useMemo(() => {
    if (!draft.tab) {
      return undefined
    }

    return customers.find((customer) => customer.id === draft.tab?.customerId)
      ?.name
  }, [customers, draft.tab])

  const quantitiesByProductId = useMemo(
    () =>
      draft.items.reduce<Record<string, number>>((acc, item) => {
        acc[item.productId] = item.quantity
        return acc
      }, {}),
    [draft.items]
  )

  const totalItemCount = useMemo(
    () => draft.items.reduce((sum, item) => sum + item.quantity, 0),
    [draft.items]
  )

  const handleSubmit = () => {
    const submittedOrder = draft.submitOrder()
    if (submittedOrder) {
      onOrderSubmitted?.(submittedOrder)
    }
  }

  return (
    <div className="space-y-4">
      <OrderContextHeader
        table={draft.table}
        tab={draft.tab}
        customerName={customerName}
        status={draft.status}
        onClose={onClose}
      />

      <div
        className="flex gap-2 lg:hidden"
        role="tablist"
        aria-label="Alternar entre cardápio e resumo do pedido"
      >
        <Button
          type="button"
          role="tab"
          aria-selected={mobileView === 'cardapio'}
          variant={mobileView === 'cardapio' ? 'primary' : 'outline'}
          size="md"
          className="min-h-11 flex-1"
          onClick={() => setMobileView('cardapio')}
        >
          Cardápio
        </Button>

        <Button
          type="button"
          role="tab"
          aria-selected={mobileView === 'pedido'}
          variant={mobileView === 'pedido' ? 'primary' : 'outline'}
          size="md"
          className="min-h-11 flex-1"
          onClick={() => setMobileView('pedido')}
        >
          Pedido ({totalItemCount})
        </Button>
      </div>

      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        <div
          className={cn(
            mobileView === 'cardapio' ? 'block' : 'hidden',
            'lg:col-span-7 lg:block'
          )}
        >
          <CardapioList
            categories={categories}
            products={products}
            quantitiesByProductId={quantitiesByProductId}
            isEditable={draft.isEditable}
            onAddItem={draft.addItem}
          />
        </div>

        <div
          className={cn(
            mobileView === 'pedido' ? 'block' : 'hidden',
            'lg:sticky lg:top-4 lg:col-span-5 lg:block'
          )}
        >
          <OrderSummary
            items={draft.items}
            orderNotes={draft.orderNotes}
            total={draft.total}
            isEditable={draft.isEditable}
            canSubmit={draft.canSubmit}
            error={draft.error}
            onUpdateQuantity={draft.updateQuantity}
            onRemoveItem={draft.removeItem}
            onUpdateItemNotes={draft.updateItemNotes}
            onOrderNotesChange={draft.setOrderNotes}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  )
}
