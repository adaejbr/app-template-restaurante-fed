import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useRestaurantStore } from '@/data/mock'
import {
  filterTables,
  getTableSummaries,
  groupTablesByArea,
  tableStatuses,
  NO_AREA
} from '../model'

export function useMesas() {
  const tables = useRestaurantStore((state) => state.tables)
  const tabs = useRestaurantStore((state) => state.tabs)
  const customers = useRestaurantStore((state) => state.customers)
  const [params, setParams] = useSearchParams()
  const summaries = useMemo(
    () => getTableSummaries({ tables, tabs, customers }),
    [tables, tabs, customers]
  )
  const query = params.get('q') ?? ''
  const areas = [
    ...new Set(summaries.map((table) => table.area?.trim() || NO_AREA))
  ].sort((first, second) => first.localeCompare(second, 'pt-BR'))
  const requestedArea = params.get('area') ?? ''
  const area = areas.includes(requestedArea) ? requestedArea : ''
  const requestedStatus = params.get('status') ?? ''
  const status = tableStatuses.includes(
    requestedStatus as (typeof tableStatuses)[number]
  )
    ? requestedStatus
    : ''
  const matchingTables = filterTables(summaries, query, area)
  const visibleTables = matchingTables.filter(
    (table) => !status || table.status === status
  )
  const statusCounts = {
    all: matchingTables.length,
    Livre: matchingTables.filter((table) => table.status === 'Livre').length,
    Ocupada: matchingTables.filter((table) => table.status === 'Ocupada')
      .length,
    'Pedindo a conta': matchingTables.filter(
      (table) => table.status === 'Pedindo a conta'
    ).length
  }

  function setFilter(key: 'q' | 'area' | 'status', value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true }
    )
  }

  return {
    tables: summaries,
    visibleTables,
    groups: groupTablesByArea(visibleTables),
    status,
    statusCounts,
    query,
    area,
    areas,
    setFilter,
    hasFilters: Boolean(query || area || status),
    clearFilters: () => setParams({}, { replace: true })
  }
}
