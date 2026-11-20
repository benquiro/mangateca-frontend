import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'

import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'

interface FormDialogProps {
  title: ReactNode
  description?: ReactNode
  /** Beside the title, for example a product cover. */
  media?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Something was written: closing asks "¿Descartar…?" first. */
  dirty: boolean
  submitLabel: string
  /** Red for what cannot be undone, like cancelling a paid order. */
  submitVariant?: 'primary' | 'destructive'
  /** The button that closes without sending. "Volver" where "Cancelar" would clash with the action. */
  cancelLabel?: string
  /** What is lost when closing: "¿Descartar tu {discardSubject}?". */
  discardSubject?: string
  busy?: boolean
  /** Text of the submit button while sending. */
  busyLabel?: string
  /** Failure of the whole form (not of one field), shown under the title. */
  error?: ReactNode
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClose: () => void
  children: ReactNode
}

/**
 * Dialog around a form: "Cancelar" and the submit button, right-aligned. With text written,
 * "Cancelar" and `Esc` turn the row into "¿Descartar tu mensaje?" (or the `discardSubject`; "Seguir escribiendo" has the
 * focus, "Descartar" is red).
 */
export function FormDialog({
  title,
  description,
  media,
  size,
  dirty,
  submitLabel,
  submitVariant,
  cancelLabel = 'Cancelar',
  discardSubject = 'mensaje',
  busy = false,
  busyLabel = 'Enviando…',
  error,
  onSubmit,
  onClose,
  children,
}: FormDialogProps) {
  const { confirming, requestClose, keepEditing } = useUnsavedChanges(dirty)
  const keepEditingButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (confirming) keepEditingButton.current?.focus()
  }, [confirming])

  return (
    <Dialog
      size={size}
      title={title}
      description={description}
      media={media}
      onCancel={() => requestClose(onClose)}
    >
      <form onSubmit={onSubmit} noValidate>
        {error && (
          <Alert tone="error" className="mt-4">
            {error}
          </Alert>
        )}
        <div className="mt-5 space-y-4">{children}</div>
        <div className="mt-6 flex items-center justify-end gap-2">
          {confirming ? (
            <>
              <p className="me-auto text-sm font-semibold">¿Descartar tu {discardSubject}?</p>
              <Button
                ref={keepEditingButton}
                type="button"
                variant="secondary"
                onClick={keepEditing}
              >
                Seguir escribiendo
              </Button>
              <Button type="button" variant="destructive" onClick={onClose}>
                Descartar
              </Button>
            </>
          ) : (
            <>
              <Button type="button" variant="ghost" onClick={() => requestClose(onClose)}>
                {cancelLabel}
              </Button>
              <Button type="submit" variant={submitVariant} busy={busy} busyLabel={busyLabel}>
                {submitLabel}
              </Button>
            </>
          )}
        </div>
      </form>
    </Dialog>
  )
}
