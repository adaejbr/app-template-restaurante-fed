import { calculateTabTotal, type Order, type Tab } from '@/data/mock'

export function getComandaSummary(tab: Tab, orders: Order[]) {
  const activeOrders = orders.filter(
    (order) => order.tabId === tab.id && order.status !== 'Cancelado'
  )
  const delivered = activeOrders.filter(
    (order) => order.status === 'Entregue'
  ).length
  const readyToServe = activeOrders.filter(
    (order) => order.status === 'Pronto'
  ).length
  return {
    orders: activeOrders,
    total: calculateTabTotal(tab.id, orders),
    delivered,
    readyToServe,
    prepared: delivered + readyToServe,
    canClose: tab.status !== 'Fechada' && delivered === activeOrders.length
  }
}

export function sortComandasByUrgency(tabs: Tab[], orders: Order[]): Tab[] {
  function priority(tab: Tab): number {
    if (tab.status === 'Pedindo a conta') return 0
    const summary = getComandaSummary(tab, orders)
    if (summary.readyToServe > 0) return 1
    if (
      summary.orders.some(
        (order) =>
          order.status === 'Pendente' || order.status === 'Em Andamento'
      )
    )
      return 2
    return 3
  }
  return [...tabs].sort(
    (first, second) =>
      priority(first) - priority(second) ||
      first.openedAt.localeCompare(second.openedAt) ||
      first.id.localeCompare(second.id, 'pt-BR', { numeric: true })
  )
}

export function formatOccupationTime(tabs: Tab[], now: number): string {
  const activeTabs = tabs.filter((tab) => tab.status !== 'Fechada')
  if (activeTabs.length === 0) return 'mesa livre'
  const openedTimes = activeTabs
    .map((tab) => Date.parse(tab.openedAt))
    .filter(Number.isFinite)
  if (openedTimes.length === 0) return 'ocupada'
  const minutes = Math.max(
    0,
    Math.floor((now - Math.min(...openedTimes)) / 60_000)
  )
  if (minutes === 0) return 'ocupada agora'
  if (minutes < 60) return `ocupada há ${minutes} min`
  const hours = Math.floor(minutes / 60)
  return `ocupada há ${hours} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`
}
