import { beforeEach, describe, expect, it } from 'vitest'
import { useRestaurantStore } from '@/data/mock'
import {
  filterTables,
  getTableSummaries,
  groupTablesByArea,
  NO_AREA
} from './model'

describe('dados do mapa de mesas', () => {
  beforeEach(() => useRestaurantStore.getState().resetDemoData())

  it('lista somente mesas ativas em ordem natural sem modificar os dados', () => {
    const state = useRestaurantStore.getState()
    const original = structuredClone(state.tables)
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
    expect(state.tables).toEqual(original)
  })

  it('deriva status e quantidade somente das comandas não finalizadas', () => {
    const tables = getTableSummaries(useRestaurantStore.getState())
    expect(tables.find((table) => table.id === 'table-1')).toMatchObject({
      status: 'Livre',
      activeTabCount: 0
    })
    expect(tables.find((table) => table.id === 'table-2')).toMatchObject({
      status: 'Ocupada',
      activeTabCount: 1
    })
    expect(tables.find((table) => table.id === 'table-4')).toMatchObject({
      status: 'Pedindo a conta',
      activeTabCount: 2
    })
    expect(tables.find((table) => table.id === 'table-5')).toMatchObject({
      status: 'Livre',
      activeTabCount: 0
    })
  })

  it('combina identificação, área e status sem alterar os dados de origem', () => {
    const tables = getTableSummaries(useRestaurantStore.getState())
    const original = structuredClone(tables)
    expect(
      filterTables(tables, '  MESA 3 ', 'Varanda', 'Pedindo a conta').map(
        (table) => table.id
      )
    ).toEqual(['table-3'])
    expect(filterTables(tables, '', NO_AREA).map((table) => table.id)).toEqual([
      'table-10'
    ])
    expect(filterTables(tables, 'Mesa 3', 'Salão')).toEqual([])
    expect(tables).toEqual(original)
  })

  it('agrupa as mesas por área e mantém a ordem de identificação em cada grupo', () => {
    const tables = getTableSummaries(useRestaurantStore.getState())
    expect(
      groupTablesByArea(tables).map((group) => [
        group.label,
        group.tables.map((table) => table.name)
      ])
    ).toEqual([
      ['Salão', ['Mesa 1', 'Mesa 2', 'Mesa 4', 'Mesa 12']],
      ['Varanda', ['Mesa 3', 'Mesa 5', 'Mesa 6']],
      ['Sem área definida', ['Mesa 10']]
    ])
  })

  it('busca identificação sem exigir acentos e desempata identificações iguais por ID', () => {
    const tables = getTableSummaries({
      tables: [
        { id: 'table-2', name: 'Mesa Á', seats: 2, active: true },
        { id: 'table-1', name: 'Mesa Á', seats: 2, active: true }
      ],
      tabs: [],
      customers: []
    })
    expect(filterTables(tables, 'mesa a', '').map((table) => table.id)).toEqual(
      ['table-1', 'table-2']
    )
  })

  it('encontra mesas pelo nome ou CPF de clientes com comanda ativa, com ou sem máscara', () => {
    const tables = getTableSummaries(useRestaurantStore.getState())
    for (const query of ['Clára', '12345678909', '123.456.789-09']) {
      expect(filterTables(tables, query, '').map((table) => table.id)).toEqual([
        'table-2'
      ])
    }
    expect(
      filterTables(tables, '52998224725', 'Varanda').map((table) => table.id)
    ).toEqual(['table-3'])
    expect(filterTables(tables, 'Clara', 'Varanda')).toEqual([])
  })

  it('atualiza a busca por cliente após mudanças nas comandas sem usar histórico fechado', () => {
    const state = useRestaurantStore.getState()
    state.closeTab('tab-demo-201', 'payment-pix')
    expect(
      filterTables(
        getTableSummaries(useRestaurantStore.getState()),
        '12345678909',
        ''
      )
    ).toEqual([])
    state.openTab({ tableId: 'table-1', customerId: 'customer-clara' })
    expect(
      filterTables(
        getTableSummaries(useRestaurantStore.getState()),
        'Clara',
        ''
      ).map((table) => table.id)
    ).toEqual(['table-1'])
  })
})
