import { useState } from 'react'
import { Navigate } from 'react-router'

import { useCart } from '@/features/cart'
import { toUserMessage } from '@/shared/api/errors'
import { useListMyAddresses } from '@/shared/api/generated/endpoints/addresses/addresses'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { NewCheckout } from './NewCheckout'
import { PendingCheckout } from './PendingCheckout'
import { usePendingOrder } from './usePendingOrder'

function CheckoutSkeleton() {
  return (
    <div
      aria-busy="true"
      className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <div className="space-y-6">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  )
}

/** T19 · `/checkout`: address and review before creating the order; with an order already pending, the way back to its payment. */
export function CheckoutPage() {
  const cart = useCart()
  const pending = usePendingOrder()
  const addresses = useListMyAddresses({ size: 20 })
  const [placed, setPlaced] = useState(false)

  const error = cart.error ?? addresses.error ?? pending.error
  if (error) {
    return (
      <>
        <h1 className="pt-8 text-3xl font-extrabold tracking-tight">Envío y revisión</h1>
        <Alert
          tone="error"
          className="mt-8"
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                void Promise.all([cart.refetch(), addresses.refetch(), pending.refetch()])
              }
            >
              Reintentar
            </Button>
          }
        >
          {toUserMessage(error, { intent: 'load' })}
        </Alert>
      </>
    )
  }

  if (!cart.data || !addresses.data || pending.isLoading) {
    return (
      <>
        <h1 className="pt-8 text-3xl font-extrabold tracking-tight">Envío y revisión</h1>
        <CheckoutSkeleton />
      </>
    )
  }

  if ((cart.data.items ?? []).length === 0) {
    // Back from the payment: the order exists and the cart is empty.
    if (pending.order) return <PendingCheckout order={pending.order} />
    // Right after the order is created the cart is empty while the payment page loads.
    return placed ? <CheckoutSkeleton /> : <Navigate to="/cart" replace />
  }

  const saved = [...(addresses.data.content ?? [])].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault),
  )
  return <NewCheckout cart={cart.data} saved={saved} onPlaced={() => setPlaced(true)} />
}
