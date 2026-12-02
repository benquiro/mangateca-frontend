import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { CartItemResponse } from '@/shared/api/generated/model'
import { InlineNotice } from '@/shared/components/InlineNotice'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { QuantityStepper } from '@/shared/domain/product/QuantityStepper'
import { formatClp } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

export const STOCK_NOTICE = 'No tenemos stock para esa cantidad. Prueba con menos unidades.'

const LINE_NOTICES = {
  INSUFFICIENT_STOCK: { tone: 'warning', text: STOCK_NOTICE },
  OUT_OF_STOCK: {
    tone: 'error',
    text: 'Agotado. Quítalo para continuar o pide que te avisemos cuando vuelva.',
  },
  UNAVAILABLE: {
    tone: 'error',
    text: 'Este producto ya no está a la venta. Quítalo para continuar.',
  },
} as const

interface CartLineProps {
  item: CartItemResponse
  /** A change is being saved: the controls ignore clicks but keep the keyboard focus. */
  busy: boolean
  /** The API refused the last change for lack of stock (`cart-insufficient-stock`). */
  stockRefused: boolean
  /** "Avisarme" for sold-out lines; the container decides what it does. */
  notify: ReactNode
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

/** One product of the cart with its state, quantity and total. */
export function CartLine({
  item,
  busy,
  stockRefused,
  notify,
  onQuantityChange,
  onRemove,
}: CartLineProps) {
  const { productId = '', title = '', quantity = 1, status = 'AVAILABLE' } = item
  const soldOut = status === 'OUT_OF_STOCK'
  const withdrawn = status === 'UNAVAILABLE'
  const dead = soldOut || withdrawn
  const notice = status === 'AVAILABLE' ? null : LINE_NOTICES[status]
  const total = item.subtotal ?? (item.unitPrice ?? 0) * quantity
  const credit = [item.authors?.map((author) => author.name).join(', '), item.publisher?.name]
    .filter(Boolean)
    .join(' · ')

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-4 py-5 sm:grid-cols-[5rem_minmax(0,1fr)_auto_7rem] sm:gap-x-6 sm:py-6">
      <Link to={`/products/${productId}`} tabIndex={-1} aria-hidden="true" className="block">
        <ProductCover coverUrl={item.coverUrl} size="sm" dimmed={dead} className="w-full sm:w-20" />
      </Link>
      <div data-line-body="" className="min-w-0 sm:contents">
        <div className="min-w-0">
          <h3 className="text-[0.9375rem] font-bold text-pretty">
            <Link to={`/products/${productId}`} className="underline-offset-4 hover:underline">
              {title}
            </Link>
          </h3>
          {credit && <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{credit}</p>}
          {notice && (
            <InlineNotice tone={notice.tone} className="mt-2.5">
              {notice.text}
            </InlineNotice>
          )}
          {!notice && stockRefused && (
            <InlineNotice tone="warning" className="mt-2.5">
              {STOCK_NOTICE}
            </InlineNotice>
          )}
          {soldOut && <div className="mt-3 text-[0.8125rem]">{notify}</div>}
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 sm:contents">
          <div aria-busy={busy || undefined}>
            <QuantityStepper
              mode="cart"
              value={quantity}
              name={title}
              removeOnly={dead}
              onChange={(next) => !busy && onQuantityChange(next)}
              onRemove={() => !busy && onRemove()}
            />
          </div>
          <div className="text-end tabular-nums sm:pt-2">
            {!withdrawn && (
              <p
                className={cn(
                  'text-base font-bold',
                  soldOut && 'text-muted-foreground line-through decoration-1',
                )}
              >
                {formatClp(total)}
              </p>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}
