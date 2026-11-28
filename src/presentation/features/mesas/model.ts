import {
  calculateTabTotal,
  selectActiveTabsForTable,
  selectTableStatus
} from '@/data/mock'
import type { DiningTable, RestaurantData, TableStatus } from '@/data/mock'

export const NO_AREA = '__sem_area__'

export const tableStatuses: TableStatus[] = [
  'Livre',
  'Ocupada',
  'Pedindo a conta'
]

export interface TableSummary extends DiningTable {
  status: TableStatus
  activeTabCount: number
  openTotal: number
  occupiedSince: number | null
  customerNames: string[]
  overdueOrderCount: number
}

const collator = new Intl.Collator('pt-BR', {
  numeric: true,
  sensitivity: 'base'
})

export const normalizeSearch = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLocaleLowerCase('pt-BR')

export function getTableSummaries(
  state: Pick<RestaurantData, 'tables' | 'tabs' | 'orders' | 'customers'>,
  now = Date.now()
): TableSummary[] {
  return state.tables
    .filter((table) => table.active)
    .flatMap((table) => {
      const status = selectTableStatus(state, table.id)
      const activeTabs = selectActiveTabsForTable(state, table.id)
      const tabIds = new Set(activeTabs.map((tab) => tab.id))
      const customerIds = new Set(activeTabs.map((tab) => tab.customerId))
      const openedTimes = activeTabs
        .map((tab) => Date.parse(tab.openedAt))
        .filter(Number.isFinite)
      return status
        ? [
            {
              ...table,
              status,
              activeTabCount: activeTabs.length,
              openTotal: activeTabs.reduce(
                (total, tab) => total + calculateTabTotal(tab.id, state.orders),
                0
              ),
              occupiedSince: openedTimes.length
                ? Math.min(...openedTimes)
                : null,
              customerNames: state.customers
                .filter((customer) => customerIds.has(customer.id))
                .map((customer) => customer.name),
              overdueOrderCount: state.orders.filter(
                (order) =>
                  tabIds.has(order.tabId) &&
                  (order.status === 'Pendente' ||
                    order.status === 'Em Andamento') &&
                  order.items.some((item) => !item.cancelled) &&
                  order.expectedReadyAt &&
                  Date.parse(order.expectedReadyAt) < now
              ).length
            }
          ]
        : []
    })
    .sort(
      (first, second) =>
        collator.compare(first.name, second.name) ||
        collator.compare(first.id, second.id)
    )
}

export function filterTables(
  tables: TableSummary[],
  query: string,
  area: string,
  status: string
): TableSummary[] {
  const normalizedQuery = normalizeSearch(query)
  return tables.filter(
    (table) =>
      (normalizeSearch(table.name).includes(normalizedQuery) ||
        table.customerNames.some((name) =>
          normalizeSearch(name).includes(normalizedQuery)
        )) &&
      (!area || (table.area?.trim() || NO_AREA) === area) &&
      (!status || table.status === status)
  )
}

export function groupTablesByArea(tables: TableSummary[]) {
  const groups = new Map<string, TableSummary[]>()
  for (const table of tables) {
    const area = table.area?.trim() || NO_AREA
    const group = groups.get(area) ?? []
    group.push(table)
    groups.set(area, group)
  }
  return [...groups]
    .sort(([first], [second]) =>
      first === NO_AREA
        ? 1
        : second === NO_AREA
          ? -1
          : collator.compare(first, second)
    )
    .map(([area, groupedTables]) => ({
      area,
      label: area === NO_AREA ? 'Sem área definida' : area,
      tables: groupedTables
    }))
}

export function formatTableDuration(
  occupiedSince: number | null,
  now: number
): string | null {
  if (occupiedSince === null) return null
  const minutes = Math.max(0, Math.floor((now - occupiedSince) / 60_000))
  if (minutes === 0) return 'agora'
  if (minutes < 60) return `${minutes}min`
  return `${Math.floor(minutes / 60)}h${minutes % 60 ? String(minutes % 60).padStart(2, '0') : ''}`
}
