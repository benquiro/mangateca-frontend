import { useEffect, useState } from 'react'

import { useSession } from '@/app/session/useSession'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import type { CartItemResponse } from '@/shared/api/generated/model'
import { useToast } from '@/shared/hooks/useToast'
import { isCartBlocked } from '@/shared/lib/cart'
import { pluralize } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { CartLine } from './CartLine'
import { CartSummary } from './CartSummary'
import { EmptyCart } from './EmptyCart'
import { FreeShippingProgress } from './FreeShippingProgress'
import { NotifyButton } from './NotifyButton'
import { RemovedLineRow } from './RemovedLineRow'
import { useCart } from './useCart'
import { useAddToCart, useRemoveCartItem, useSetCartQuantity } from './useCartMutations'

const UNDO_WINDOW_MS = 5000
const CHECKOUT = '/checkout'

interface RemovedLine {
  item: CartItemResponse
  index: number
}

function CartSkeleton() {
  return (
    <div
      aria-busy="true"
      className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <Skeleton className="h-72 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  )
}

/** T18 · `/cart`: lines with their state, quantities, totals and the way to the checkout. */
export function CartPage() {
  const cart = useCart()
  const { status } = useSession()
  const toast = useToast()
  const setQuantity = useSetCartQuantity()
  const remove = useRemoveCartItem()
  const add = useAddToCart()
  const [stockRefused, setStockRefused] = useState<string | null>(null)
  const [removed, setRemoved] = useState<RemovedLine | null>(null)
  const [emptiedByUser, setEmptiedByUser] = useState(false)
  const busy = setQuantity.isPending || remove.isPending || add.isPending

  // "Deshacer" only lasts a few seconds; after that the removal is final.
  useEffect(() => {
    if (!removed) return
    const timer = setTimeout(() => setRemoved(null), UNDO_WINDOW_MS)
    return () => clearTimeout(timer)
  }, [removed])

  const items = cart.data?.items ?? []
  const units = cart.data?.totalQuantity ?? 0

  function changeQuantity(item: CartItemResponse, quantity: number) {
    setStockRefused(null)
    setQuantity.mutate(
      { productId: item.productId ?? '', quantity },
      {
        onError: (error) => {
          if (isApiError(error) && error.type === 'cart-insufficient-stock') {
            setStockRefused(item.productId ?? null)
          } else {
            toast.message(toUserMessage(error))
          }
        },
      },
    )
  }

  function removeLine(item: CartItemResponse, index: number) {
    setStockRefused(null)
    setRemoved(null)
    remove.mutate(item.productId ?? '', {
      onSuccess: (updated) => {
        // The last product leaves without "Deshacer": the empty cart already explains it.
        if (updated.items?.length) setRemoved({ item, index })
        else setEmptiedByUser(true)
      },
      onError: (error) => toast.message(toUserMessage(error)),
    })
  }

  function undo({ item }: RemovedLine) {
    setRemoved(null)
    add.mutate({ productId: item.productId ?? '', quantity: item.quantity, silent: true })
  }

  const lines = items.map((item, index) => (
    <CartLine
      key={item.productId}
      item={item}
      busy={busy}
      stockRefused={stockRefused === item.productId}
      notify={
        <NotifyButton productId={item.productId ?? ''} name={item.title ?? ''} returnTo="/cart" />
      }
      onQuantityChange={(quantity) => changeQuantity(item, quantity)}
      onRemove={() => removeLine(item, index)}
    />
  ))
  if (removed) {
    lines.splice(
      Math.min(removed.index, lines.length),
      0,
      <RemovedLineRow
        key={`removed-${removed.item.productId}`}
        name={removed.item.title ?? ''}
        onUndo={() => undo(removed)}
      />,
    )
  }

  const empty = !cart.isPending && !cart.isError && items.length === 0 && !removed
  const subtotal = cart.data?.productsSubtotal ?? 0

  return (
    <>
      <title>Mangateca · Carrito</title>
      <div className="pt-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Carrito</h1>
        <p aria-live="polite" className="mt-1.5 text-sm text-muted-foreground tabular-nums">
          {units > 0 ? pluralize(units, 'unidad', 'unidades') : ''}
        </p>
      </div>

      {cart.isPending && <CartSkeleton />}

      {cart.isError && (
        <Alert
          tone="error"
          className="mt-8"
          action={
            <Button variant="ghost" size="sm" onClick={() => void cart.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(cart.error, { intent: 'load' })}
        </Alert>
      )}

      {empty && <EmptyCart focusAction={emptiedByUser} />}

      {cart.data && !empty && (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-label="Productos del carrito" className="min-w-0">
            {subtotal > 0 && (
              <FreeShippingProgress
                productsSubtotal={subtotal}
                missing={cart.data.missingForFreeShipping ?? 0}
              />
            )}
            <ul role="list" className="surface divide-y rounded-2xl bg-card px-6">
              {lines}
            </ul>
          </section>
          <CartSummary
            productsSubtotal={subtotal}
            shippingCost={cart.data.shippingCost ?? 0}
            total={cart.data.total ?? 0}
            blocked={isCartBlocked(items)}
            checkoutTo={
              status === 'authenticated'
                ? CHECKOUT
                : `/login?redirect=${encodeURIComponent(CHECKOUT)}`
            }
          />
        </div>
      )}
    </>
  )
}
