import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/utils/cn'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
  placement?: 'center' | 'bottom'
}

export function Modal({
  title,
  onClose,
  children,
  placement = 'center'
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    dialog.querySelector<HTMLElement>('input, select, textarea')?.focus()

    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true })
      }
    }
  }, [])

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={cn(
        'fixed m-auto h-fit max-h-[calc(100dvh-2rem)] max-w-sm overflow-y-auto border border-background-tertiary bg-background-secondary p-0 text-text-primary shadow-xl backdrop:bg-black/60',
        placement === 'bottom'
          ? 'inset-x-0 bottom-0 top-auto w-full rounded-t-xl sm:inset-0 sm:w-[calc(100%-2rem)] sm:rounded-xl'
          : 'inset-0 w-[calc(100%-2rem)] rounded-xl'
      )}
    >
      <div className="p-5">
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-heading-lg">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-background-tertiary hover:text-text-primary focus-ring"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>,
    document.body
  )
}
