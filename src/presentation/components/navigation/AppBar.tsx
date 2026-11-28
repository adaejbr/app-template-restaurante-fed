import type { ReactNode, Ref } from 'react'
import { Link } from 'react-router-dom'

interface AppBarProps {
  title: string
  backTo: string
  backLabel: string
  titleRef?: Ref<HTMLHeadingElement>
  children?: ReactNode
}

export function AppBar({
  title,
  backTo,
  backLabel,
  titleRef,
  children
}: AppBarProps) {
  return (
    <div className="flex min-h-12 items-center gap-2">
      <Link
        to={backTo}
        aria-label={backLabel}
        title={backLabel}
        className="-ml-2 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-background-secondary focus-ring"
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m14 6-6 6 6 6" />
        </svg>
      </Link>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="min-w-0 flex-1 break-words text-2xl focus:outline-none"
      >
        {title}
      </h1>
      {children}
    </div>
  )
}
