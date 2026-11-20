import { useState, type FormEvent } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import type { AdminReviewResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { useToast } from '@/shared/hooks/useToast'
import { Field } from '@/shared/ui/field'
import { Textarea } from '@/shared/ui/textarea'

import { fieldErrors, focusFirstError } from '../orders/orderActions'
import { useReviewActions } from './useReviewActions'

/** Hides a review. The API wants a reason of 1 to 500 characters (after trimming); only the administration reads it. */
export function HideReviewDialog({
  review,
  onClose,
}: {
  review: AdminReviewResponse
  /** `changed` is true when the review was hidden, so the page can move the focus. */
  onClose: (changed: boolean) => void
}) {
  const actions = useReviewActions()
  const toasts = useToast()
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const text = reason.trim()
    setFailure(undefined)
    if (!text) {
      const invalid = { reason: 'Escribe el motivo.' }
      setErrors(invalid)
      return focusFirstError(form, invalid, ['reason'])
    }
    setErrors({})
    try {
      await actions.hide(review, text)
      toasts.message('Reseña oculta')
      onClose(true)
    } catch (error) {
      const fields = fieldErrors(error, ['reason'])
      if (Object.keys(fields).length === 0)
        return setFailure(toUserMessage(error, { audience: 'admin' }))
      setErrors(fields)
      focusFirstError(form, fields, ['reason'])
    }
  }

  return (
    <FormDialog
      size="md"
      title="Ocultar reseña"
      description={`Deja de verse en la ficha de ${review.productTitle} y no cuenta en su promedio. Puedes volver a mostrarla cuando quieras.`}
      dirty={reason.trim() !== ''}
      discardSubject="motivo"
      submitLabel="Ocultar reseña"
      cancelLabel="Volver"
      busy={actions.busy}
      busyLabel="Ocultando…"
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={() => onClose(false)}
    >
      <Field
        label="Motivo"
        hint="Solo lo ve la administración. Hasta 500 caracteres."
        error={errors.reason}
      >
        {(control) => (
          <Textarea
            name="reason"
            rows={3}
            maxLength={500}
            placeholder="Por ejemplo, publicidad de otra tienda"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            {...control}
          />
        )}
      </Field>
    </FormDialog>
  )
}
