import { useEffect, useMemo, useState } from 'react'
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
  const orders = useRestaurantStore((state) => state.orders)
  const customers = useRestaurantStore((state) => state.customers)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(interval)
  }, [])
  const [searchParams, setSearchParams] = useSearchParams()
  const summaries = useMemo(
    () => getTableSummaries({ tables, tabs, orders, customers }, now),
    [tables, tabs, orders, customers, now]
  )
  const query = searchParams.get('q') ?? ''
  const requestedArea = searchParams.get('area') ?? ''
  const requestedStatus = searchParams.get('status') ?? ''
  const status = tableStatuses.includes(
    requestedStatus as (typeof tableStatuses)[number]
  )
    ? requestedStatus
    : ''
  const areas = [
    ...new Set(summaries.map((table) => table.area?.trim() || NO_AREA))
  ].sort((first, second) => first.localeCompare(second, 'pt-BR'))
  const area = areas.includes(requestedArea) ? requestedArea : ''
  const matchingTables = filterTables(summaries, query, area, '')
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
    setSearchParams(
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
    statusCounts,
    now,
    areas,
    query,
    area,
    status,
    setFilter,
    hasFilters: Boolean(query || area || status),
    clearFilters: () => setSearchParams({}, { replace: true })
  }
}
