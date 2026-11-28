import type { TableStatus } from '@/data/mock'

// Classes completas para que o Tailwind inclua as três cores no build.
export const tableStatusStyles: Record<
  TableStatus,
  { dot: string; accent: string; badge: string; tile: string }
> = {
  Livre: {
    dot: 'bg-status-livre',
    accent: 'text-text-muted',
    badge: 'bg-status-livre/[0.12] text-status-livre',
    tile: 'border-text-muted/30 bg-transparent'
  },
  Ocupada: {
    dot: 'bg-status-ocupada',
    accent: 'text-text-info',
    badge: 'bg-status-ocupada/[0.12] text-text-info',
    tile: 'border-status-ocupada/20 bg-status-ocupada/[0.12]'
  },
  'Pedindo a conta': {
    dot: 'bg-status-conta',
    accent: 'text-status-conta',
    badge: 'bg-status-conta/[0.12] text-status-conta',
    tile: 'border-status-conta/40 bg-secondary-950/50'
  }
}
