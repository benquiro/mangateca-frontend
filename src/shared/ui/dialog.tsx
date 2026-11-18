import { useEffect, useId, useRef, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

const SIZES = {
  sm: 'max-w-[26rem]',
  md: 'max-w-[32rem]',
  lg: 'max-w-[36rem]',
  xl: 'max-w-[40rem]',
} as const

interface DialogProps {
  size?: keyof typeof SIZES
  title: ReactNode
  description?: ReactNode
  /** Buttons row at the bottom, right-aligned. */
  footer?: ReactNode
  /**
   * `Esc` was pressed. The dialog does not close by itself: the caller decides (close it or ask
   * "¿Descartar…?"). A click outside never closes it.
   */
  onCancel: () => void
  children?: ReactNode
  className?: string
}

/**
 * Modal built on the native `<dialog>`: it traps the focus, dims the page, and gives the focus back
 * to what opened it. It is open while it is mounted, so the caller renders it only when needed.
 */
export function Dialog({
  size = 'md',
  title,
  description,
  footer,
  onCancel,
  children,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-2xl bg-card p-6 text-foreground shadow-lift backdrop:bg-foreground/40 motion-safe:animate-dialog',
        SIZES[size],
        className,
      )}
    >
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      {description && (
        <p id={descriptionId} className="mt-2 text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {children}
      {footer && <div className="mt-6 flex items-center justify-end gap-2">{footer}</div>}
    </dialog>
  )
}
