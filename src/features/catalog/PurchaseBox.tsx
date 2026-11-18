import { Bell, Check, Heart, ShoppingCart, Truck } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router'

import { AddToCartButton, useNotifyMe } from '@/features/cart'
import { useListStockAvailabilities } from '@/shared/api/generated/endpoints/stock-availability/stock-availability'
import type { ProductDetailResponse } from '@/shared/api/generated/model'
import { PriceTag } from '@/shared/domain/product/PriceTag'
import { ProductBadge } from '@/shared/domain/product/ProductBadge'
import { QuantityStepper } from '@/shared/domain/product/QuantityStepper'
import { FREE_SHIPPING_FROM, MAX_LINE_QUANTITY } from '@/shared/lib/cart'
import { formatClp, formatDate } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { IconSwap } from '@/shared/ui/icon-swap'
import { Skeleton } from '@/shared/ui/skeleton'

import { isUpcoming } from './product-status'
import { useToggleWishlist, useWishlistedIds } from './useWishlist'

type Status = 'loading' | 'available' | 'sold-out' | 'upcoming'

const STATUS_STYLES = {
  available: { dot: 'bg-primary', text: 'text-brand-ink' },
  upcoming: { dot: 'bg-primary', text: 'text-brand-ink' },
  'sold-out': { dot: 'bg-destructive', text: 'text-destructive' },
} as const

/**
 * Purchase box (the page makes it sticky from `lg`): price, availability, delivery, quantity and the two actions. The price
 * only appears here. The API gives no stock count, so the quantity stops at 10 and there is no
 * "Quedan N unidades".
 */
export function PurchaseBox({ product }: { product: ProductDetailResponse }) {
  const id = product.id ?? ''
  const title = product.title ?? ''
  const { pathname, search } = useLocation()
  const returnTo = pathname + search
  const [quantity, setQuantity] = useState(1)

  const stock = useListStockAvailabilities(
    { productIds: [id] },
    { query: { enabled: id !== '', select: (data) => data[0]?.available } },
  )
  const saved = useWishlistedIds([id]).has(id)
  const { toggle } = useToggleWishlist()
  const notify = useNotifyMe(returnTo)

  const status: Status = isUpcoming(product.publicationDate)
    ? 'upcoming'
    : stock.isPending
      ? 'loading'
      : stock.data === false
        ? 'sold-out'
        : 'available'
  const buyable = status === 'available' || status === 'loading'
  const offer = product.offer
  const discount = offer?.previousPrice
    ? Math.round((1 - (product.price ?? 0) / offer.previousPrice) * 100)
    : 0
  const notified = notify.notified || saved

  return (
    <aside aria-label="Comprar">
      <div className="rounded-2xl bg-card p-6 shadow-border">
        <div className="flex items-baseline justify-between gap-2">
          <PriceTag
            size="box"
            price={product.price ?? 0}
            previousPrice={offer?.previousPrice}
            soldOut={status === 'sold-out' || status === 'upcoming'}
          />
          {discount > 0 && buyable && <ProductBadge kind="sale" discountPercent={discount} />}
        </div>

        {status === 'loading' ? (
          <Skeleton className="mt-4 h-5 w-28" />
        ) : (
          <p
            className={cn(
              'mt-3 flex items-center gap-2 text-sm font-semibold',
              STATUS_STYLES[status].text,
            )}
          >
            <span
              aria-hidden="true"
              className={cn('size-2 rounded-full', STATUS_STYLES[status].dot)}
            />
            {status === 'available' && 'Disponible'}
            {status === 'sold-out' && 'Agotado'}
            {status === 'upcoming' &&
              `Próximo lanzamiento · ${formatDate(product.publicationDate ?? '')}`}
          </p>
        )}

        {buyable ? (
          <>
            <div className="mt-5 border-t pt-5 text-[0.8125rem]">
              <p className="flex gap-2.5">
                <Truck
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                />
                <span>
                  <span className="font-semibold">Despacho a todo Chile</span>
                  <br />
                  <span className="text-muted-foreground">
                    Envío gratis desde {formatClp(FREE_SHIPPING_FROM)}
                  </span>
                </span>
              </p>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Cantidad</span>
              <QuantityStepper
                name={title}
                value={quantity}
                max={MAX_LINE_QUANTITY}
                onChange={setQuantity}
              />
            </div>
            <AddToCartButton
              productId={id}
              quantity={quantity}
              name={title}
              icon={<ShoppingCart aria-hidden="true" />}
              size="lg"
              fullWidth
              className="mt-4"
            />
          </>
        ) : (
          <>
            <p className="mt-1.5 text-[0.8125rem] text-pretty text-muted-foreground">
              {status === 'upcoming'
                ? 'Te escribiremos el día que llegue a la tienda.'
                : 'Te escribiremos cuando vuelva a estar disponible.'}
            </p>
            <Button
              size="lg"
              fullWidth
              aria-disabled={notified || notify.pending || undefined}
              aria-label={notified ? undefined : `Avisarme cuando ${title} esté disponible`}
              className={cn('mt-6', notified && 'aria-disabled:opacity-100')}
              onClick={() => {
                if (!notify.pending && !notified) notify.notify(id)
              }}
            >
              <IconSwap
                active={notified}
                off={<Bell aria-hidden="true" />}
                on={<Check aria-hidden="true" />}
              />
              {notified ? 'Te avisaremos' : 'Avisarme'}
            </Button>
          </>
        )}

        <Button
          variant="secondary"
          fullWidth
          className="mt-3"
          aria-pressed={saved}
          onClick={() => toggle(id, saved)}
        >
          <IconSwap
            active={saved}
            off={<Heart aria-hidden="true" />}
            on={<Heart aria-hidden="true" className="fill-current text-destructive" />}
          />
          {saved ? 'En tu lista de deseos' : 'Guardar en lista de deseos'}
        </Button>

        {buyable && (
          <p className="mt-5 text-center text-xs text-muted-foreground">
            Envío gratis en compras desde {formatClp(FREE_SHIPPING_FROM)}
          </p>
        )}
      </div>
    </aside>
  )
}
