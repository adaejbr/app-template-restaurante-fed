import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export function StatusBadge({
  children,
  indicatorClassName,
  className
}: {
  children: ReactNode
  indicatorClassName: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full bg-background-tertiary px-2.5 py-1 text-caption font-medium text-text-primary',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 shrink-0 rounded-full', indicatorClassName)}
      />
      {children}
    </span>
  )
}
