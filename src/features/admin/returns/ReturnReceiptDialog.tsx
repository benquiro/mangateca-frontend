import { useState, type FormEvent } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import type { ReturnRequestResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { useToast } from '@/shared/hooks/useToast'
import { formatClp, formatOrderRef } from '@/shared/lib/format'

import { useReturnActions } from './useReturnActions'

/** Registers that the units arrived: refunds the customer and puts the units back on the shelf. Also retries a failed refund. */
export function ReturnReceiptDialog({
  request,
  onClose,
}: {
  request: ReturnRequestResponse
  /** `changed` is true when the refund was made, so the page can move the focus. */
  onClose: (changed: boolean) => void
}) {
  const ref = formatOrderRef(request.id ?? '')
  const actions = useReturnActions()
  const toasts = useToast()
  const [failure, setFailure] = useState<string>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFailure(undefined)
    try {
      await actions.receive(request)
      toasts.message(`Solicitud ${ref} reembolsada`)
      onClose(true)
    } catch (error) {
      setFailure(toUserMessage(error, { audience: 'admin' }))
    }
  }

  return (
    <FormDialog
      size="md"
      title={`¿Registrar la recepción de ${ref}?`}
      description={`Reembolsamos ${formatClp(request.refundAmount ?? 0)} al cliente por la pasarela de pago y devolvemos las unidades al stock. Le avisamos por correo.`}
      dirty={false}
      submitLabel="Reembolsar"
      cancelLabel="Volver"
      busy={actions.busy}
      busyLabel="Reembolsando…"
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={() => onClose(false)}
    >
      {null}
    </FormDialog>
  )
}
