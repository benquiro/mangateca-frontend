import { useEffect, useRef, type ReactNode } from 'react'

import { InlineNotice } from '@/shared/components/InlineNotice'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'

interface ConfirmDialogProps {
  title: string
  description: ReactNode
  /** The action, for example "Eliminar". */
  confirmLabel: string
  /** Red for what is deleted for good; `secondary` for what can be undone, like withdrawing a product. */
  confirmVariant?: 'destructive' | 'secondary'
  busyLabel: string
  busy: boolean
  /** The action cannot work, for example the API already said so: the button is off, "Volver" stays. */
  confirmDisabled?: boolean
  /** Why the action failed; the dialog stays open so the reason is read next to the button. */
  error?: string
  onConfirm: () => void
  onClose: () => void
}

/** Confirms an action that cannot be undone. "Volver" has the focus, so an Enter never confirms by accident. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  confirmVariant = 'destructive',
  busyLabel,
  busy,
  confirmDisabled,
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const keep = useRef<HTMLButtonElement>(null)
  // The dialog opens in its own effect, which runs first: only then can the button take the focus.
  useEffect(() => keep.current?.focus(), [])
  // Confirming disables the button while it works, which drops the focus to the page: a failure brings it back.
  useEffect(() => {
    if (error) keep.current?.focus()
  }, [error])
  return (
    <Dialog
      size="sm"
      title={title}
      description={description}
      onCancel={onClose}
      footer={
        <>
          <Button ref={keep} variant="secondary" onClick={onClose}>
            Volver
          </Button>
          <Button
            variant={confirmVariant}
            busy={busy}
            busyLabel={busyLabel}
            disabled={confirmDisabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {error && (
        <div role="alert">
          <InlineNotice tone="error">{error}</InlineNotice>
        </div>
      )}
    </Dialog>
  )
}
