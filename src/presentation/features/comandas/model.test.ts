import { beforeEach, describe, expect, it } from 'vitest'
import { useRestaurantStore, type Tab, type Order } from '@/data/mock'
import {
  formatOccupationTime,
  getComandaSummary,
  sortComandasByUrgency
} from './model'

describe('comandas da mesa', () => {
  beforeEach(() => useRestaurantStore.getState().resetDemoData())

  it('prioriza conta solicitada, depois pedidos prontos para servir e depois cozinha', () => {
    const sample = useRestaurantStore.getState().tabs[0]
    const tabs: Tab[] = [
      { ...sample, id: 'sem-pedidos', status: 'Aberta' },
      { ...sample, id: 'cozinha', status: 'Aberta' },
      { ...sample, id: 'em-preparo', status: 'Aberta' },
      { ...sample, id: 'servir', status: 'Aberta' },
      { ...sample, id: 'conta', status: 'Pedindo a conta' }
    ]
    const order = useRestaurantStore.getState().orders[0]
    const orders: Order[] = [
      { ...order, id: 'a', tabId: 'cozinha', status: 'Pendente' },
      { ...order, id: 'c', tabId: 'em-preparo', status: 'Em Andamento' },
      { ...order, id: 'b', tabId: 'servir', status: 'Pronto' }
    ]
    expect(sortComandasByUrgency(tabs, orders).map((tab) => tab.id)).toEqual([
      'conta',
      'servir',
      'cozinha',
      'em-preparo',
      'sem-pedidos'
    ])
    expect(tabs.map((tab) => tab.id)).toEqual([
      'sem-pedidos',
      'cozinha',
      'em-preparo',
      'servir',
      'conta'
    ])
  })

  it('distingue pronto para servir de entregue e bloqueia fechamento antes da entrega', () => {
    const state = useRestaurantStore.getState()
    const tab = state.tabs.find((item) => item.id === 'tab-demo-402')!
    expect(getComandaSummary(tab, state.orders)).toMatchObject({
      readyToServe: 1,
      prepared: 1,
      delivered: 0,
      canClose: false
    })
    expect(() => state.closeTab(tab.id, 'payment-pix')).toThrow()
    state.updateOrderStatus('order-demo-402', 'Entregue')
    expect(
      getComandaSummary(tab, useRestaurantStore.getState().orders)
    ).toMatchObject({ readyToServe: 0, delivered: 1, canClose: true })
  })

  it('calcula ocupação pela comanda ativa mais antiga sem usar histórico fechado', () => {
    const sample = useRestaurantStore.getState().tabs[0]
    const tabs: Tab[] = [
      { ...sample, id: 'antiga', openedAt: '2026-11-28T12:00:00Z' },
      { ...sample, id: 'recente', openedAt: '2026-11-28T12:30:00Z' },
      {
        ...sample,
        id: 'fechada',
        openedAt: '2026-11-27T12:00:00Z',
        status: 'Fechada'
      }
    ]
    expect(formatOccupationTime(tabs, Date.parse('2026-11-28T12:45:00Z'))).toBe(
      'ocupada há 45 min'
    )
    expect(formatOccupationTime([], Date.now())).toBe('mesa livre')
    expect(
      formatOccupationTime([{ ...sample, openedAt: 'inválido' }], Date.now())
    ).toBe('ocupada')
  })
})
