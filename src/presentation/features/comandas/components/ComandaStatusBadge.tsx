import type { TabStatus } from '@/data/mock'
import { cn } from '@/shared/utils/cn'
import { tableStatusStyles } from '@/presentation/features/mesas/statusStyles'

const styles: Record<TabStatus, { label: string; className: string }> = {
  Aberta: { label: 'Aberta', className: tableStatusStyles.Ocupada.badge },
  'Pedindo a conta': {
    label: 'Conta pedida',
    className: tableStatusStyles['Pedindo a conta'].badge
  },
  Fechada: {
    label: 'Fechada',
    className: 'bg-background-tertiary text-text-muted'
  }
}

export function ComandaStatusBadge({ status }: { status: TabStatus }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-2 py-1 text-[11px] font-medium',
        styles[status].className
      )}
    >
      {styles[status].label}
    </span>
  )
}
