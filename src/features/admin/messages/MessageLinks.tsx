import { Link } from 'react-router'

import { formatOrderRef } from '@/shared/lib/format'

const LINK = 'relative z-10 font-semibold text-brand-ink hover:underline'

/** The order or product a message is about, linking to A6 or A3. Nothing when it has neither. */
export function MessageRef({
  orderId,
  productId,
  className = LINK,
}: {
  orderId?: string | null
  productId?: string | null
  className?: string
}) {
  if (orderId) {
    return (
      <Link to={`/admin/orders/${orderId}`} className={`${className} tabular-nums`}>
        Pedido {formatOrderRef(orderId)}
      </Link>
    )
  }
  if (productId) {
    return (
      <Link to={`/admin/products/${productId}`} className={className}>
        Ver producto
      </Link>
    )
  }
  return null
}

/** "Ver su cuenta" (A13) when the sender was signed in, "Sin cuenta" otherwise. */
export function MessageAccount({ userId }: { userId?: string | null }) {
  return userId ? (
    <Link to={`/admin/users/${userId}`} className="font-medium text-brand-ink hover:underline">
      · Ver su cuenta
    </Link>
  ) : (
    <span className="font-medium text-muted-foreground">· Sin cuenta</span>
  )
}
