import { useEffect, useRef } from 'react'

import { formatOrderRef } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'

/** "¿Cancelar el pedido #…?": "Volver" has the focus, so an Enter never cancels by accident. */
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
  const keep = useRef<HTMLButtonElement>(null)
  // The dialog opens in its own effect, which runs first: only then can the button take the focus.
  useEffect(() => keep.current?.focus(), [])
  return (
    <Dialog
      size="sm"
      title={`¿Cancelar el pedido ${formatOrderRef(orderId)}?`}
      description="Los productos vuelven a la tienda y no se hace ningún cargo. No se puede deshacer."
      onCancel={onClose}
      footer={
        <>
          <Button ref={keep} variant="secondary" onClick={onClose}>
            Volver
          </Button>
          <Button variant="destructive" busy={busy} busyLabel="Cancelando…" onClick={onConfirm}>
            Cancelar pedido
          </Button>
        </>
      }
    />
  )
}
