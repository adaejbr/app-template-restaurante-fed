import { selectActiveTabsForTable, selectTableStatus } from '@/data/mock'
import type {
  Customer,
  DiningTable,
  RestaurantData,
  TableStatus
} from '@/data/mock'

export const NO_AREA = '__sem_area__'
export const tableStatuses: TableStatus[] = [
  'Livre',
  'Ocupada',
  'Pedindo a conta'
]

export interface TableSummary extends DiningTable {
  status: TableStatus
  activeTabCount: number
  customers: Pick<Customer, 'name' | 'idNumber'>[]
}

const collator = new Intl.Collator('pt-BR', {
  numeric: true,
  sensitivity: 'base'
})
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLocaleLowerCase('pt-BR')

export function getTableSummaries(
  state: Pick<RestaurantData, 'tables' | 'tabs' | 'customers'>
): TableSummary[] {
  return state.tables
    .filter((table) => table.active)
    .flatMap((table) => {
      const status = selectTableStatus(state, table.id)
      const activeTabs = selectActiveTabsForTable(state, table.id)
      const customerIds = new Set(activeTabs.map((tab) => tab.customerId))
      return status
        ? [
            {
              ...table,
              status,
              activeTabCount: activeTabs.length,
              customers: state.customers
                .filter((customer) => customerIds.has(customer.id))
                .map(({ name, idNumber }) => ({ name, idNumber }))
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
  status = ''
): TableSummary[] {
  const normalizedQuery = normalize(query)
  const cpfQuery = /^[\d.\-\s]+$/.test(query) ? query.replace(/\D/g, '') : ''
  return tables.filter(
    (table) =>
      (normalize(table.name).includes(normalizedQuery) ||
        table.customers.some(
          (customer) =>
            normalize(customer.name).includes(normalizedQuery) ||
            Boolean(
              cpfQuery && customer.idNumber?.replace(/\D/g, '').includes(cpfQuery)
            )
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
