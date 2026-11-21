import type {
  AdminAuditEntryResponse,
  AdminAuditEntryResponseChangeType,
} from '@/shared/api/generated/model'
import { formatClp } from '@/shared/lib/format'

import { CARRIERS } from '../orders/labels'

type ChangeType = AdminAuditEntryResponseChangeType

export const CHANGE_LABEL: Record<ChangeType, string> = {
  PRODUCT_PRICE: 'Precio',
  PRODUCT_STATUS: 'Estado del producto',
  STOCK_ADJUSTMENT: 'Ajuste de stock',
  ORDER_STATUS: 'Estado del pedido',
  ORDER_SHIPMENT: 'Envío del pedido',
  RETURN_STATUS: 'Estado de la devolución',
  REVIEW_STATUS: 'Moderación de reseña',
  ACCOUNT_ROLE: 'Rol de cuenta',
  ACCOUNT_STATUS: 'Bloqueo de cuenta',
}

/** The groups of the "Tipo de cambio" filter (prototype 31; the return status joins the orders). */
export const CHANGE_GROUPS: readonly (readonly [string, readonly ChangeType[]])[] = [
  ['Productos', ['PRODUCT_PRICE', 'PRODUCT_STATUS', 'STOCK_ADJUSTMENT']],
  ['Pedidos', ['ORDER_STATUS', 'ORDER_SHIPMENT', 'RETURN_STATUS']],
  ['Reseñas', ['REVIEW_STATUS']],
  ['Cuentas', ['ACCOUNT_ROLE', 'ACCOUNT_STATUS']],
]

/** The API sends the status names as they are stored; each change type has its own words. */
const STATUS: Partial<Record<ChangeType, Record<string, string>>> = {
  PRODUCT_STATUS: {
    DRAFT: 'Borrador',
    PUBLISHED: 'Publicado',
    UNPUBLISHED: 'Retirado',
    DELETED: 'Eliminado',
  },
  ORDER_STATUS: {
    PENDING_PAYMENT: 'Esperando pago',
    PAID: 'Pagado',
    SHIPPED: 'Enviado',
    DELIVERED: 'Entregado',
    CANCELLED: 'Cancelado',
  },
  RETURN_STATUS: {
    PENDING: 'Pendiente',
    ACCEPTED: 'Aceptada',
    REJECTED: 'Rechazada',
    REFUNDED: 'Reembolsada',
    REFUND_FAILED: 'Reembolso fallido',
  },
  REVIEW_STATUS: { VISIBLE: 'Publicada', HIDDEN: 'Oculta' },
  ACCOUNT_ROLE: { CUSTOMER: 'Cliente', ADMIN: 'Administrador' },
  ACCOUNT_STATUS: { ENABLED: 'Habilitada', BLOCKED: 'Bloqueada' },
}

/** Why a stock adjustment was made (`reason` of the entry). */
export const STOCK_REASON: Record<string, string> = {
  RESTOCK: 'Reposición',
  CORRECTION: 'Corrección',
  LOSS: 'Pérdida',
}

/**
 * One side of "Antes → después" in words: `9990 CLP` → `$9.990`, `STARKEN 9 8812` → `Starken 9 8812`,
 * `PAID` → `Pagado`. A value nobody translated is shown as it came.
 */
export function formatAuditValue(changeType: ChangeType, value: string): string {
  if (changeType === 'PRODUCT_PRICE') {
    const [amount, currency] = value.split(' ')
    return currency === 'CLP' && Number.isFinite(Number(amount)) ? formatClp(Number(amount)) : value
  }
  if (changeType === 'ORDER_SHIPMENT') {
    const [carrier, ...tracking] = value.split(' ')
    const name = CARRIERS[carrier as keyof typeof CARRIERS]
    return name ? [name, ...tracking].join(' ') : value
  }
  return STATUS[changeType]?.[value] ?? value
}

const RESOURCE_WORD = { PRODUCT: 'Producto', ORDER: 'Pedido', REVIEW: 'Reseña', ACCOUNT: 'Cuenta' }

/**
 * What the "Sobre" column says and where it goes. Reviews have no page of their own, and a resource
 * without a label may be deleted: both are text, not a link to a list or a 404.
 */
export function auditTarget({ resource }: Pick<AdminAuditEntryResponse, 'resource'>) {
  const { type, id, label } = resource
  const text =
    type === 'ORDER'
      ? `Pedido ${label ?? `#${id.slice(0, 8).toUpperCase()}`}`
      : type === 'ACCOUNT' && label
        ? `Cuenta de ${label}`
        : (label ?? RESOURCE_WORD[type])
  const page = { PRODUCT: 'products', ORDER: 'orders', ACCOUNT: 'users' }
  const to =
    type === 'REVIEW' || (!label && type !== 'ORDER')
      ? null
      : `/admin/${page[type as keyof typeof page]}/${id}`
  return { text, to }
}
