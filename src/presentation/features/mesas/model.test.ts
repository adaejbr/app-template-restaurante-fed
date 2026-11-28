import { beforeEach, describe, expect, it } from 'vitest'
import {
  selectActiveTabsForTable,
  selectTableStatus,
  useRestaurantStore
} from '@/data/mock'
import {
  filterTables,
  formatTableDuration,
  getTableSummaries,
  groupTablesByArea,
  NO_AREA
} from './model'

describe('dados do mapa de mesas', () => {
  beforeEach(() => useRestaurantStore.getState().resetDemoData())

  it('lista somente mesas ativas em ordem natural sem alterar a fixture', () => {
    const state = useRestaurantStore.getState()
    const originalTables = structuredClone(state.tables)
    expect(getTableSummaries(state).map((table) => table.name)).toEqual([
      'Mesa 1',
      'Mesa 2',
      'Mesa 3',
      'Mesa 4',
      'Mesa 5',
      'Mesa 6',
      'Mesa 10',
      'Mesa 12'
    ])
    expect(state.tables).toEqual(originalTables)
  })

  it('calcula comandas não fechadas e dá prioridade ao pedido de conta', () => {
    const state = useRestaurantStore.getState()
    expect(
      getTableSummaries(state).find((table) => table.id === 'table-4')
    ).toMatchObject({ status: 'Pedindo a conta', activeTabCount: 2 })
    expect(
      getTableSummaries(state).find((table) => table.id === 'table-5')
    ).toMatchObject({ status: 'Livre', activeTabCount: 0 })
    state.requestBill('tab-demo-401')
    expect(
      getTableSummaries(useRestaurantStore.getState()).find(
        (table) => table.id === 'table-4'
      )
    ).toMatchObject({ status: 'Pedindo a conta', activeTabCount: 2 })
  })

  it('combina busca, área e status, incluindo mesas sem área', () => {
    const tables = getTableSummaries(useRestaurantStore.getState())
    expect(
      filterTables(tables, '  MESA 3  ', 'Varanda', 'Pedindo a conta').map(
        (table) => table.id
      )
    ).toEqual(['table-3'])
    expect(
      filterTables(tables, '', NO_AREA, '').map((table) => table.id)
    ).toEqual(['table-10'])
    expect(filterTables(tables, 'Mesa 3', 'Salão', '')).toEqual([])
  })

  it('encontra identificações sem exigir acentos e desempata nomes pelo ID', () => {
    const tables = getTableSummaries({
      tables: [
        { id: 'mesa-2', name: 'Mesa Á', seats: 2, active: true },
        { id: 'mesa-1', name: 'Mesa Á', seats: 2, active: true }
      ],
      tabs: [],
      orders: [],
      customers: []
    })
    expect(
      filterTables(tables, 'mesa a', '', '').map((table) => table.id)
    ).toEqual(['mesa-1', 'mesa-2'])
  })

  it('rejeita abertura em mesa inexistente ou inativa sem alterar comandas', () => {
    const state = useRestaurantStore.getState()
    expect(() => state.openTab({ tableId: 'missing' })).toThrow(
      'Mesa não encontrada'
    )
    expect(() => state.openTab({ tableId: 'table-99' })).toThrow('inativa')
    expect(useRestaurantStore.getState().tabs).toBe(state.tabs)
  })

  it('agrupa por área com ordem previsível e deixa mesas sem área ao final', () => {
    const tables = getTableSummaries(useRestaurantStore.getState())
    const initial = [...tables]
    expect(
      groupTablesByArea(tables).map((group) => ({
        label: group.label,
        names: group.tables.map((table) => table.name)
      }))
    ).toEqual([
      { label: 'Salão', names: ['Mesa 1', 'Mesa 2', 'Mesa 4', 'Mesa 12'] },
      { label: 'Varanda', names: ['Mesa 3', 'Mesa 5', 'Mesa 6'] },
      { label: 'Sem área definida', names: ['Mesa 10'] }
    ])
    expect(tables).toEqual(initial)
  })

  it('busca clientes somente pelas comandas ativas e mantém os filtros combinados', () => {
    const tables = getTableSummaries(useRestaurantStore.getState())
    expect(
      filterTables(tables, '  CLÁRA  ', '', '').map((table) => table.id)
    ).toEqual(['table-2'])
    expect(
      filterTables(tables, 'Consumidor Final', '', '').map((table) => table.id)
    ).toEqual(['table-4'])
    expect(filterTables(tables, 'Clara', 'Varanda', '')).toEqual([])
    expect(
      filterTables(tables, 'Ana', 'Varanda', 'Pedindo a conta').map(
        (table) => table.id
      )
    ).toEqual(['table-3'])
  })

  it('calcula tempo, valor e atraso com prazo explícito e ignora pedidos já prontos', () => {
    const now = Date.parse('2026-11-28T12:20:00Z')
    const state = useRestaurantStore.getState()
    expect(
      getTableSummaries(state, now).find((table) => table.id === 'table-2')
    ).toMatchObject({
      openTotal: 96,
      occupiedSince: Date.parse('2026-11-28T11:30:00Z'),
      overdueOrderCount: 1
    })
    expect(
      getTableSummaries(state, now).find((table) => table.id === 'table-4')
    ).toMatchObject({ openTotal: 121, activeTabCount: 2, overdueOrderCount: 0 })
    state.updateOrderStatus('order-demo-201a', 'Pronto')
    expect(
      getTableSummaries(useRestaurantStore.getState(), now).find(
        (table) => table.id === 'table-2'
      )?.overdueOrderCount
    ).toBe(0)
  })

  it('não presume atraso sem previsão, com previsão futura, inválida ou com todos os itens cancelados', () => {
    const now = Date.parse('2026-11-28T12:20:00Z')
    const state = useRestaurantStore.getState()
    for (const expectedReadyAt of [
      undefined,
      null,
      'inválido',
      '2026-11-28T12:20:00Z',
      '2026-11-28T12:30:00Z'
    ]) {
      const orders = state.orders.map((order) => ({
        ...order,
        expectedReadyAt
      }))
      expect(
        getTableSummaries({ ...state, orders }, now).find(
          (table) => table.id === 'table-2'
        )?.overdueOrderCount
      ).toBe(0)
    }
    const orders = state.orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item, cancelled: true }))
    }))
    expect(
      getTableSummaries({ ...state, orders }, now).find(
        (table) => table.id === 'table-2'
      )
    ).toMatchObject({ overdueOrderCount: 0, openTotal: 0 })
    expect(
      getTableSummaries(state, now).find((table) => table.id === 'table-5')
    ).toMatchObject({ occupiedSince: null, openTotal: 0, overdueOrderCount: 0 })
  })

  it('formata o tempo compacto sem mostrar duração negativa ou tempo em mesas livres', () => {
    const now = Date.parse('2026-11-28T13:05:00Z')
    expect(formatTableDuration(null, now)).toBeNull()
    expect(formatTableDuration(now + 60_000, now)).toBe('agora')
    expect(formatTableDuration(now - 45 * 60_000, now)).toBe('45min')
    expect(formatTableDuration(now - 65 * 60_000, now)).toBe('1h05')
    expect(formatTableDuration(now - 120 * 60_000, now)).toBe('2h')
  })

  it('comanda sem pedidos ocupa a mesa e aceita outra comanda na mesma mesa', () => {
    const state = useRestaurantStore.getState()
    state.openTab({ tableId: 'table-1' })
    state.openTab({ tableId: 'table-1' })
    const current = useRestaurantStore.getState()
    expect(selectTableStatus(current, 'table-1')).toBe('Ocupada')
    expect(selectActiveTabsForTable(current, 'table-1')).toHaveLength(2)
  })

  it('não altera dados ao tentar fechar comanda com pedidos não concluídos', () => {
    const state = useRestaurantStore.getState()
    expect(() => state.closeTab('tab-demo-201', 'payment-pix')).toThrow(
      'Conclua os pedidos'
    )
    expect(useRestaurantStore.getState().tabs).toBe(state.tabs)
    expect(selectTableStatus(useRestaurantStore.getState(), 'table-2')).toBe(
      'Ocupada'
    )
  })

  it('exige pagamento válido e libera somente após a última comanda', () => {
    const state = useRestaurantStore.getState()
    state.requestBill('tab-demo-401')
    expect(() => state.closeTab('tab-demo-401', '')).toThrow(
      'Forma de pagamento'
    )
    state.closeTab('tab-demo-401', 'payment-pix')
    expect(selectTableStatus(useRestaurantStore.getState(), 'table-4')).toBe(
      'Ocupada'
    )
    state.updateOrderStatus('order-demo-402', 'Entregue')
    state.closeTab('tab-demo-402', 'payment-card')
    expect(selectTableStatus(useRestaurantStore.getState(), 'table-4')).toBe(
      'Livre'
    )
    expect(
      selectActiveTabsForTable(useRestaurantStore.getState(), 'table-4')
    ).toHaveLength(0)
  })
})
