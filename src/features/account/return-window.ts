import type { OrderDetailResponse, ReturnRequestResponse } from '@/shared/api/generated/model'

import { statusDate } from './order-history'

/** Days after the delivery during which a return can be requested. */
export const RETURN_WINDOW_DAYS = 10

/** A request in any of these states holds its units; a rejected one frees them. */
const HOLDING: ReadonlySet<string> = new Set(['PENDING', 'ACCEPTED', 'REFUNDED', 'REFUND_FAILED'])

export interface ReturnableLine {
  id: string
  title: string
  coverUrl?: string | null
  /** Units still free to return. */
  left: number
}

function deliveredAt(order: OrderDetailResponse): string | null {
  return (
    statusDate(order, 'DELIVERED') ??
    order.returnRequests?.find((request) => request.deliveredAt)?.deliveredAt ??
    null
  )
}

/** The last day a return can be requested: 10 days after the delivery. */
export function returnDeadline(order: OrderDetailResponse): Date | null {
  const delivered = deliveredAt(order)
  if (!delivered) return null
  const deadline = new Date(delivered)
  deadline.setDate(deadline.getDate() + RETURN_WINDOW_DAYS)
  return deadline
}

/** Units of each line that no active request holds yet. */
export function returnableLines(order: OrderDetailResponse): ReturnableLine[] {
  const held = new Map<string, number>()
  for (const request of order.returnRequests ?? []) {
    if (!HOLDING.has(request.status ?? '')) continue
    for (const line of request.lines ?? []) {
      const id = line.orderLineId ?? ''
      held.set(id, (held.get(id) ?? 0) + (line.quantity ?? 0))
    }
  }
  return (order.lines ?? [])
    .map((line) => ({
      id: line.id ?? '',
      title: line.title ?? '',
      coverUrl: line.coverUrl,
      left: (line.quantity ?? 0) - (held.get(line.id ?? '') ?? 0),
    }))
    .filter((line) => line.left > 0)
}

/** Delivered, inside the window and with units left: the only case where "Solicitar devolución" shows. */
export function canRequestReturn(order: OrderDetailResponse, now = new Date()): boolean {
  if (order.status !== 'DELIVERED') return false
  const deadline = returnDeadline(order)
  if (deadline && deadline.getTime() < now.getTime()) return false
  return returnableLines(order).length > 0
}

export const RETURN_REASONS = {
  DAMAGED: 'Llegó dañado',
  WRONG_ITEM: 'No es lo que pedí',
  NOT_AS_DESCRIBED: 'No es como se describía',
  CHANGED_MIND: 'Cambié de opinión',
} as const

export type ReturnReason = keyof typeof RETURN_REASONS

export type ReturnStatus = NonNullable<ReturnRequestResponse['status']>
