import { useState, type FormEvent } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import type { ReturnRequestResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { useToast } from '@/shared/hooks/useToast'
import { formatOrderRef } from '@/shared/lib/format'
import { Field } from '@/shared/ui/field'
import { Textarea } from '@/shared/ui/textarea'

import { fieldErrors, focusFirstError } from '../orders/orderActions'
import { useReturnActions } from './useReturnActions'

/**
 * Accepts or rejects a pending request. Rejecting needs a reason the customer will read; the note
 * of an acceptance is optional. The API trims the text and keeps up to 1000 characters.
 */
export function ReturnDecisionDialog({
  request,
  kind,
  onClose,
}: {
  request: ReturnRequestResponse
  kind: 'accept' | 'reject'
  /** `changed` is true when the request was decided, so the page can move the focus. */
  onClose: (changed: boolean) => void
}) {
  const reject = kind === 'reject'
  const ref = formatOrderRef(request.id ?? '')
  const actions = useReturnActions()
  const toasts = useToast()
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const comment = note.trim()
    setFailure(undefined)
    if (reject && !comment) {
      const invalid = { comment: 'Escribe el motivo del rechazo.' }
      setErrors(invalid)
      return focusFirstError(form, invalid, ['comment'])
    }
    setErrors({})
    try {
      await actions.decide(request, {
        status: reject ? 'REJECTED' : 'ACCEPTED',
        ...(comment && { comment }),
      })
      toasts.message(`Solicitud ${ref} ${reject ? 'rechazada' : 'aceptada'}`)
      onClose(true)
    } catch (error) {
      const fields = fieldErrors(error, ['comment'])
      if (Object.keys(fields).length === 0)
        return setFailure(toUserMessage(error, { audience: 'admin' }))
      setErrors(fields)
      focusFirstError(form, fields, ['comment'])
    }
  }

  return (
    <FormDialog
      size="md"
      title={reject ? `Rechazar la solicitud ${ref}` : `¿Aceptar la solicitud ${ref}?`}
      description={
        reject
          ? 'El cliente ve este motivo en su pedido y le avisamos por correo.'
          : 'El cliente ve en su pedido que la solicitud fue aceptada y le avisamos por correo.'
      }
      dirty={note.trim() !== ''}
      discardSubject={reject ? 'motivo' : 'nota'}
      submitLabel={reject ? 'Rechazar solicitud' : 'Aceptar'}
      submitVariant={reject ? 'destructive' : 'primary'}
      cancelLabel="Volver"
      busy={actions.busy}
      busyLabel={reject ? 'Rechazando…' : 'Aceptando…'}
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={() => onClose(false)}
    >
      <Field
        label={reject ? 'Motivo del rechazo' : 'Nota para el cliente (opcional)'}
        hint={reject ? 'Lo verá el cliente en su pedido' : undefined}
        error={errors.comment}
      >
        {(control) => (
          <Textarea
            name="comment"
            rows={3}
            maxLength={1000}
            placeholder={
              reject ? 'Se lo enviaremos al cliente' : 'Por ejemplo, te enviamos el tomo correcto'
            }
            value={note}
            onChange={(event) => setNote(event.target.value)}
            {...control}
          />
        )}
      </Field>
    </FormDialog>
  )
}
