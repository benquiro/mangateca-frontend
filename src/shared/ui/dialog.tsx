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
  /** Beside the title and description, for example a product cover. */
  media?: ReactNode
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
  media,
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
    // React has already removed the node when this cleanup runs, so the browser cannot give the focus back itself.
    const opener = document.activeElement
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      if (opener instanceof HTMLElement) opener.focus()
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
        'm-auto w-[calc(100%-2rem)] overscroll-contain rounded-2xl bg-card p-6 text-foreground shadow-lift backdrop:bg-foreground/40 motion-safe:animate-dialog',
        SIZES[size],
        className,
      )}
    >
      <div className={media ? 'flex items-center gap-4' : undefined}>
        {media}
        <div className="min-w-0">
          <h2 id={titleId} className="text-xl font-bold">
            {title}
          </h2>
          {description && (
            <p
              id={descriptionId}
              className={cn(
                'text-sm text-pretty text-muted-foreground',
                media ? 'mt-0.5 truncate' : 'mt-2',
              )}
            >
              {description}
            </p>
          )}
        </div>
      </div>
      {children}
      {footer && <div className="mt-6 flex flex-wrap items-center justify-end gap-2">{footer}</div>}
    </dialog>
  )
}
