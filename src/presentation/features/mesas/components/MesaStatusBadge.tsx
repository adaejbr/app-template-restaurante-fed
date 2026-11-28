import type { TableStatus } from '@/data/mock'
import { StatusBadge } from '@/presentation/components/data-display/StatusBadge'
import { tableStatusStyles } from '../statusStyles'

export function MesaStatusBadge({ status }: { status: TableStatus }) {
  return (
    <StatusBadge
      indicatorClassName={tableStatusStyles[status].dot}
      className={tableStatusStyles[status].badge}
    >
      {status === 'Pedindo a conta' ? 'Conta' : status}
    </StatusBadge>
  )
}
