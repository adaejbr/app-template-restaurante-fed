import { useCallback, useEffect, useMemo, useState } from 'react'

import { useRestaurantStore } from '@/data/mock'
import type {
  DiningTable,
  NewOrderItem,
  Order,
  OrderStatus,
  Product,
  Tab,
} from '@/data/mock'

export interface UseOrderDraftParams {
  tabId: string
  orderId?: string
}

export interface OrderDraftItem {
  productId: string
  product: Product
  quantity: number
  unitPrice: number
  subtotal: number
  notes: string
}

export interface UseOrderDraftResult {
  tab: Tab | undefined
  table: DiningTable | undefined
  status: OrderStatus
  items: OrderDraftItem[]
  orderNotes: string
  total: number
  isEditable: boolean
  canSubmit: boolean
  error: string | null
  addItem: (productId: string, quantity?: number) => boolean
  updateQuantity: (productId: string, quantity: number) => boolean
  removeItem: (productId: string) => boolean
  updateItemNotes: (productId: string, notes: string) => void
  setOrderNotes: (notes: string) => void
  clearError: () => void
  submitOrder: () => Order | null
}

const mapOrderToDraftItems = (order?: Order): NewOrderItem[] => {
  if (!order) {
    return []
  }

  return order.items
    .filter((item) => !item.cancelled)
    .map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      notes: item.notes,
    }))
}

export const useOrderDraft = ({
  tabId,
  orderId,
}: UseOrderDraftParams): UseOrderDraftResult => {
  const products = useRestaurantStore((state) => state.products)
  const tabs = useRestaurantStore((state) => state.tabs)
  const tables = useRestaurantStore((state) => state.tables)
  const orders = useRestaurantStore((state) => state.orders)
  const createOrder = useRestaurantStore((state) => state.createOrder)
  const editOrder = useRestaurantStore((state) => state.editOrder)
  const updateOrderStatus = useRestaurantStore(
    (state) => state.updateOrderStatus
  )

  const existingOrder = useMemo(
    () => (orderId ? orders.find((order) => order.id === orderId) : undefined),
    [orderId, orders]
  )

  const [draftItems, setDraftItems] = useState<NewOrderItem[]>(() =>
    mapOrderToDraftItems(existingOrder)
  )
  const [orderNotes, setOrderNotesState] = useState<string>(
    () => existingOrder?.notes ?? ''
  )
  const [localStatus, setLocalStatus] = useState<OrderStatus>(
    () => existingOrder?.status ?? 'Em Andamento'
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setDraftItems(mapOrderToDraftItems(existingOrder))
    setOrderNotesState(existingOrder?.notes ?? '')
    setLocalStatus(existingOrder?.status ?? 'Em Andamento')
    setError(null)
  }, [tabId, orderId, existingOrder])

  const tab = useMemo(
    () => tabs.find((candidate) => candidate.id === tabId),
    [tabs, tabId]
  )

  const table = useMemo(
    () =>
      tab
        ? tables.find((candidate) => candidate.id === tab.tableId)
        : undefined,
    [tables, tab]
  )

  const status: OrderStatus = existingOrder ? existingOrder.status : localStatus
  const isEditable = status === 'Em Andamento'

  const detailedItems = useMemo<OrderDraftItem[]>(() => {
    return draftItems.reduce<OrderDraftItem[]>((acc, item) => {
      const product = products.find(
        (candidate) => candidate.id === item.productId
      )
      if (!product) {
        return acc
      }

      acc.push({
        productId: item.productId,
        product,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal: product.price * item.quantity,
        notes: item.notes ?? '',
      })
      return acc
    }, [])
  }, [draftItems, products])

  const total = useMemo(
    () => detailedItems.reduce((sum, item) => sum + item.subtotal, 0),
    [detailedItems]
  )

  const hasValidItems = useMemo(
    () =>
      detailedItems.length > 0 &&
      detailedItems.every(
        (item) =>
          item.product.active !== false &&
          item.product.stockQuantity > 0 &&
          Number.isFinite(item.quantity) &&
          item.quantity >= 1 &&
          item.quantity <= item.product.stockQuantity
      ),
    [detailedItems]
  )

  const canSubmit = isEditable && Boolean(tab && tab.status !== 'Fechada') && hasValidItems

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const addItem = useCallback(
    (productId: string, quantity = 1): boolean => {
      if (!isEditable) {
        setError('Pedido não pode ser editado neste status.')
        return false
      }

      if (!Number.isFinite(quantity) || quantity < 1) {
        setError('A quantidade mínima é 1.')
        return false
      }

      const product = products.find((candidate) => candidate.id === productId)
      if (!product) {
        setError('Produto não encontrado.')
        return false
      }

      if (product.active === false) {
        setError('O produto está desativado.')
        return false
      }

      if (product.stockQuantity <= 0) {
        setError('O produto está fora de estoque.')
        return false
      }

      const currentItem = draftItems.find(
        (item) => item.productId === productId
      )
      const nextQuantity = (currentItem?.quantity ?? 0) + quantity

      if (nextQuantity > product.stockQuantity) {
        setError(
          `Quantidade maior que o estoque disponível (${product.stockQuantity}).`
        )
        return false
      }

      setDraftItems((prev) => {
        if (prev.some((item) => item.productId === productId)) {
          return prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        }

        return [...prev, { productId, quantity, notes: '' }]
      })
      setError(null)
      return true
    },
    [draftItems, isEditable, products]
  )

  const updateQuantity = useCallback(
    (productId: string, quantity: number): boolean => {
      if (!isEditable) {
        setError('Pedido não pode ser editado neste status.')
        return false
      }

      if (!Number.isFinite(quantity) || quantity < 1) {
        setError('A quantidade mínima é 1.')
        return false
      }

      const product = products.find((candidate) => candidate.id === productId)
      if (!product) {
        setError('Produto não encontrado.')
        return false
      }

      if (product.active === false) {
        setError('O produto está desativado.')
        return false
      }

      if (product.stockQuantity <= 0) {
        setError('O produto está fora de estoque.')
        return false
      }

      if (quantity > product.stockQuantity) {
        setError(
          `Quantidade maior que o estoque disponível (${product.stockQuantity}).`
        )
        return false
      }

      setDraftItems((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        )
      )
      setError(null)
      return true
    },
    [isEditable, products]
  )

  const removeItem = useCallback(
    (productId: string): boolean => {
      if (!isEditable) {
        setError('Pedido não pode ser editado neste status.')
        return false
      }

      setDraftItems((prev) =>
        prev.filter((item) => item.productId !== productId)
      )
      setError(null)
      return true
    },
    [isEditable]
  )

  const updateItemNotes = useCallback(
    (productId: string, notes: string) => {
      if (!isEditable) {
        setError('Pedido não pode ser editado neste status.')
        return
      }

      setDraftItems((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, notes } : item
        )
      )
      setError(null)
    },
    [isEditable]
  )

  const setOrderNotes = useCallback(
    (notes: string) => {
      if (!isEditable) {
        setError('Pedido não pode ser editado neste status.')
        return
      }

      setOrderNotesState(notes)
      setError(null)
    },
    [isEditable]
  )

  const submitOrder = useCallback((): Order | null => {
    if (!isEditable) {
      setError('Pedido não pode ser enviado neste status.')
      return null
    }

    if (!tab || tab.status === 'Fechada') {
      setError('Comanda ativa não encontrada.')
      return null
    }

    if (draftItems.length === 0) {
      setError('Adicione pelo menos um item antes de enviar o pedido.')
      return null
    }

    if (!hasValidItems) {
      setError('Revise os itens do pedido antes de enviar.')
      return null
    }

    try {
      let targetOrderId: string

      if (existingOrder) {
        editOrder(existingOrder.id, {
          items: draftItems,
          notes: orderNotes,
        })
        targetOrderId = existingOrder.id
      } else {
        const created = createOrder({
          tabId,
          items: draftItems,
          notes: orderNotes,
        })
        targetOrderId = created.id
      }

      updateOrderStatus(targetOrderId, 'Pendente')
      setLocalStatus('Pendente')
      setError(null)

      return (
        useRestaurantStore
          .getState()
          .orders.find((order) => order.id === targetOrderId) ?? null
      )
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : 'Erro ao enviar o pedido.'
      setError(message)
      return null
    }
  }, [
    createOrder,
    draftItems,
    editOrder,
    existingOrder,
    hasValidItems,
    isEditable,
    orderNotes,
    tab,
    tabId,
    updateOrderStatus,
  ])

  return {
    tab,
    table,
    status,
    items: detailedItems,
    orderNotes,
    total,
    isEditable,
    canSubmit,
    error,
    addItem,
    updateQuantity,
    removeItem,
    updateItemNotes,
    setOrderNotes,
    clearError,
    submitOrder,
  }
}
