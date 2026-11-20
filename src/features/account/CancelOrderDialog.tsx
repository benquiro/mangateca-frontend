import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { formatOrderRef } from '@/shared/lib/format'

/** "¿Cancelar el pedido #…?" */
export function CancelOrderDialog({
  orderId,
  busy,
  onConfirm,
  onClose,
}: {
  orderId: string
  busy: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <ConfirmDialog
      title={`¿Cancelar el pedido ${formatOrderRef(orderId)}?`}
      description="Los productos vuelven a la tienda y no se hace ningún cargo. No se puede deshacer."
      confirmLabel="Cancelar pedido"
      busyLabel="Cancelando…"
      busy={busy}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
