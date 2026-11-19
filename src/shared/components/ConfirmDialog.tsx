import { useEffect, useRef, type ReactNode } from 'react'

import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'

interface ConfirmDialogProps {
  title: string
  description: ReactNode
  /** The red action, for example "Eliminar". */
  confirmLabel: string
  busyLabel: string
  busy: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Confirms an action that cannot be undone. "Volver" has the focus, so an Enter never confirms by accident. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  busyLabel,
  busy,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const keep = useRef<HTMLButtonElement>(null)
  // The dialog opens in its own effect, which runs first: only then can the button take the focus.
  useEffect(() => keep.current?.focus(), [])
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
          <Button variant="destructive" busy={busy} busyLabel={busyLabel} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
