import type { TableStatus } from '@/data/mock'

export const tableStatusStyles: Record<
  TableStatus,
  { accent: string; tile: string }
> = {
  Livre: {
    accent: 'text-text-muted',
    tile: 'border-text-muted/30 bg-transparent'
  },
  Ocupada: {
    accent: 'text-text-info',
    tile: 'border-status-ocupada/20 bg-status-ocupada/[0.12]'
  },
  'Pedindo a conta': {
    accent: 'text-status-conta',
    tile: 'border-status-conta/40 bg-secondary-950/50'
  }
}
