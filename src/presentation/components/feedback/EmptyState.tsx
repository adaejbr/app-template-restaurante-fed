import type { ReactNode } from 'react'
import { EmptyStateIcon } from '@/shared/components/icons'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-text-muted/30 bg-background-secondary px-5 py-12 text-center">
      <div
        aria-hidden="true"
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-background-tertiary text-text-muted"
      >
        <EmptyStateIcon />
      </div>
      <h2 className="text-heading-md">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-body-sm text-text-secondary">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
