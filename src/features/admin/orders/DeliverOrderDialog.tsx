import { useState } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import type { AdminOrderDetailResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { useToast } from '@/shared/hooks/useToast'

import { useOrderActions } from './orderActions'

/** "¿Marcar como entregado?": the last step of an order; it cannot be undone. */
export function DeliverOrderDialog({
  order,
  onClose,
}: {
  order: AdminOrderDetailResponse
  onClose: () => void
}) {
  const actions = useOrderActions(order)
  const toasts = useToast()
  const [error, setError] = useState<string>()

  async function confirm() {
    setError(undefined)
    try {
      await actions.changeStatus({ status: 'DELIVERED' })
      toasts.message('Pedido marcado como entregado')
      onClose()
    } catch (failure) {
      setError(toUserMessage(failure, { audience: 'admin' }))
    }
  }

  return (
    <ConfirmDialog
      title="¿Marcar como entregado?"
      description="Hazlo cuando el transportista confirme la entrega. No se puede deshacer."
      confirmLabel="Marcar como entregado"
      confirmVariant="secondary"
      busyLabel="Guardando…"
      busy={actions.busy}
      error={error}
      onConfirm={() => void confirm()}
      onClose={onClose}
    />
  )
}
