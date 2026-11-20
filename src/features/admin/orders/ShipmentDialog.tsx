import { useState, type FormEvent } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import type {
  AdminOrderDetailResponse,
  AdminOrderStatusRequestCarrier,
} from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { useToast } from '@/shared/hooks/useToast'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

import { CARRIERS } from './labels'
import { fieldErrors, focusFirstError, useOrderActions } from './orderActions'

const TRACKING = /^[A-Za-z0-9-]{4,40}$/
const FIELDS = ['carrier', 'trackingNumber', 'note'] as const

/**
 * "Marcar como enviado" (carrier, tracking number and an optional note) and, with the same fields
 * filled in, "Corregir envío". The tracking rule is the API's: letters, digits and hyphens, 4 to 40.
 */
export function ShipmentDialog({
  order,
  mode,
  onClose,
}: {
  order: AdminOrderDetailResponse
  mode: 'ship' | 'correct'
  onClose: () => void
}) {
  const correcting = mode === 'correct'
  const actions = useOrderActions(order)
  const toasts = useToast()
  const initialCarrier = correcting ? (order.shipment?.carrier ?? '') : ''
  const initialTracking = correcting ? (order.shipment?.trackingNumber ?? '') : ''
  const [carrier, setCarrier] = useState<string>(initialCarrier)
  const [tracking, setTracking] = useState(initialTracking)
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()

  const dirty = carrier !== initialCarrier || tracking !== initialTracking || note.trim() !== ''

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const code = tracking.trim()
    const invalid: Record<string, string> = {}
    if (!carrier) invalid.carrier = 'Elige un transportista.'
    if (!code) invalid.trackingNumber = 'Escribe el número de seguimiento.'
    else if (!TRACKING.test(code)) {
      invalid.trackingNumber = 'Usa entre 4 y 40 letras, números o guiones, sin espacios.'
    }
    setErrors(invalid)
    setFailure(undefined)
    if (Object.keys(invalid).length > 0) return focusFirstError(form, invalid, FIELDS)

    const data = { carrier: carrier as AdminOrderStatusRequestCarrier, trackingNumber: code }
    try {
      if (correcting) await actions.correctShipment(data)
      else
        await actions.changeStatus({
          status: 'SHIPPED',
          ...data,
          ...(note.trim() && { note: note.trim() }),
        })
      toasts.message(correcting ? 'Envío corregido' : 'Pedido marcado como enviado')
      onClose()
    } catch (error) {
      const fields = fieldErrors(error, FIELDS)
      if (Object.keys(fields).length === 0)
        return setFailure(toUserMessage(error, { audience: 'admin' }))
      setErrors(fields)
      focusFirstError(form, fields, FIELDS)
    }
  }

  return (
    <FormDialog
      size="md"
      title={correcting ? 'Corregir envío' : 'Marcar como enviado'}
      description={
        correcting
          ? 'Se guarda la corrección en el historial y el cliente recibe un correo con los datos nuevos.'
          : 'El cliente recibe un correo con el transportista y el número de seguimiento.'
      }
      dirty={dirty}
      discardSubject="registro"
      cancelLabel="Volver"
      submitLabel={correcting ? 'Guardar corrección' : 'Marcar como enviado'}
      busy={actions.busy}
      busyLabel="Guardando…"
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={onClose}
    >
      <Field label="Transportista" error={errors.carrier}>
        {(control) => (
          <Select
            variant="field"
            name="carrier"
            value={carrier}
            onChange={(event) => setCarrier(event.target.value)}
            {...control}
          >
            <option value="">Elige uno</option>
            {Object.entries(CARRIERS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Número de seguimiento" error={errors.trackingNumber}>
        {(control) => (
          <Input
            name="trackingNumber"
            value={tracking}
            placeholder="Por ejemplo, 77390281554"
            maxLength={40}
            autoComplete="off"
            onChange={(event) => setTracking(event.target.value)}
            {...control}
          />
        )}
      </Field>
      {!correcting && (
        <Field
          label="Nota"
          optional
          hint="Queda en el historial del pedido y el cliente puede verla."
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
      )}
    </FormDialog>
  )
}
