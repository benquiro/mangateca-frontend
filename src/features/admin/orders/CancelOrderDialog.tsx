import { useState, type FormEvent } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import type { AdminOrderDetailResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { useToast } from '@/shared/hooks/useToast'
import { formatClp } from '@/shared/lib/format'
import { Field } from '@/shared/ui/field'
import { Textarea } from '@/shared/ui/textarea'

import { fieldErrors, focusFirstError, useOrderActions } from './orderActions'

/**
 * Cancels an order that is waiting for payment or already paid (then the total is refunded). The
 * API requires a reason and the status the screen believes the order has, so a change made
 * meanwhile is refused instead of cancelling something else.
 */
export function CancelOrderDialog({
  order,
  onClose,
}: {
  order: AdminOrderDetailResponse
  onClose: () => void
}) {
  // What the dialog was opened for: a refresh of the order must not change its wording.
  const [paid] = useState(order.status === 'PAID')
  const actions = useOrderActions(order)
  const toasts = useToast()
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()

  const units = order.totalQuantity ?? 0
  const back = units === 1 ? 'la unidad vuelve' : `las ${units} unidades vuelven`

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const reason = note.trim()
    setFailure(undefined)
    if (!reason) {
      const invalid = { note: 'Escribe el motivo de la cancelación.' }
      setErrors(invalid)
      return focusFirstError(form, invalid, ['note'])
    }
    setErrors({})
    try {
      await actions.changeStatus({
        status: 'CANCELLED',
        expectedStatus: paid ? 'PAID' : 'PENDING_PAYMENT',
        note: reason,
      })
      toasts.message(paid ? 'Pedido cancelado y reembolsado' : 'Pedido cancelado')
      onClose()
    } catch (error) {
      const fields = fieldErrors(error, ['note'])
      if (Object.keys(fields).length === 0)
        return setFailure(toUserMessage(error, { audience: 'admin' }))
      setErrors(fields)
      focusFirstError(form, fields, ['note'])
    }
  }

  return (
    <FormDialog
      size="md"
      title={paid ? '¿Cancelar y reembolsar?' : '¿Cancelar el pedido?'}
      description={
        paid
          ? `Se devuelven ${formatClp(order.total ?? 0)} al medio de pago del cliente y ${back} al stock. No se puede deshacer.`
          : `Aún no está pagado. ${back[0].toUpperCase()}${back.slice(1)} al stock.`
      }
      dirty={note.trim() !== ''}
      discardSubject="motivo"
      submitLabel={paid ? 'Cancelar y reembolsar' : 'Cancelar pedido'}
      submitVariant="destructive"
      cancelLabel="Volver"
      busy={actions.busy}
      busyLabel="Cancelando…"
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={onClose}
    >
      <Field
        label="Motivo"
        hint="Queda en el historial del pedido y el cliente puede verlo."
        error={errors.note}
      >
        {(control) => (
          <Textarea
            name="note"
            rows={3}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            {...control}
          />
        )}
      </Field>
    </FormDialog>
  )
}
