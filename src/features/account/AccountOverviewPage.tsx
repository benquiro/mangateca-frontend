import { Link } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { toUserMessage } from '@/shared/api/errors'
import { useListReviewableProducts } from '@/shared/api/generated/endpoints/my-reviews/my-reviews'
import { useListMyOrders } from '@/shared/api/generated/endpoints/orders/orders'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { EmptyState } from '@/shared/components/EmptyState'
import { formatClp, formatDate, formatOrderRef, pluralize } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { OrderStatusBadge } from '@/shared/domain/order/OrderStatusBadge'

/** Products of delivered orders still without a review; the block is left out when there are none. */
function ToReview() {
  const query = useListReviewableProducts({ size: 5 })
  const products = query.data?.content ?? []
  if (products.length === 0) return null
  return (
    <section aria-labelledby="to-review-title" className="mt-12">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="to-review-title" className="text-lg font-bold">
          ¿Qué te parecieron?
        </h2>
        <Link
          to="/account/reviews"
          className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
        >
          Mis reseñas
        </Link>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Productos de pedidos entregados que aún no reseñaste.
      </p>
      <ul className="mt-4 flex flex-wrap gap-5">
        {products.map((product) => (
          <li key={product.productId} className="w-28">
            <Link
              to={`/products/${product.productId}`}
              tabIndex={-1}
              aria-hidden="true"
              className="block"
            >
              <ProductCover coverUrl={product.coverUrl} className="w-full" />
            </Link>
            <p className="mt-2 truncate text-[0.8125rem] font-semibold">{product.title}</p>
            <Link
              to={`/account/reviews?write=${product.productId}`}
              aria-label={`Escribir reseña de ${product.title}`}
              className="rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
            >
              Escribir reseña
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** T21 · `/account`: greeting, the last order and the products still to review. */
export function AccountOverviewPage() {
  const { user } = useSession()
  const query = useListMyOrders({ size: 1 })
  const last = query.data?.content?.[0]
  const firstName = user?.displayName?.split(' ')[0]

  return (
    <>
      <title>Mangateca · Mi cuenta</title>
      <h1 className="text-3xl font-extrabold tracking-tight">Hola, {firstName}</h1>
      <section aria-labelledby="last-order-title" className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="last-order-title" className="text-lg font-bold">
            Último pedido
          </h2>
          <Link
            to="/account/orders"
            className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
          >
            Ver todos
          </Link>
        </div>
        <div className="mt-4" aria-busy={query.isPending || undefined}>
          {query.isPending && <Skeleton className="h-24 rounded-2xl" />}
          {query.isError && (
            <Alert
              tone="error"
              action={
                <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
                  Reintentar
                </Button>
              }
            >
              {toUserMessage(query.error, { intent: 'load' })}
            </Alert>
          )}
          {query.isSuccess && !last && (
            <EmptyState variant="card" title="Aún no tienes pedidos">
              Cuando compres algo, lo verás aquí.
            </EmptyState>
          )}
          {last && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl bg-card p-6 surface">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-bold tabular-nums">
                    Pedido {formatOrderRef(last.id ?? '')}
                  </span>
                  <OrderStatusBadge status={last.status} />
                </p>
                <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                  {last.createdAt ? `${formatDate(last.createdAt)} · ` : ''}
                  {pluralize(last.totalQuantity ?? 0, 'producto', 'productos')} ·{' '}
                  <span className="tabular-nums">{formatClp(last.total ?? 0)}</span>
                </p>
              </div>
              {last.status === 'PENDING_PAYMENT' ? (
                <Button asChild>
                  <Link to={`/checkout/${last.id}/payment`}>
                    Pagar {formatClp(last.total ?? 0)}
                  </Link>
                </Button>
              ) : (
                <Button asChild variant="secondary">
                  <Link to={`/account/orders/${last.id}`}>Ver detalle</Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </section>
      <ToReview />
    </>
  )
}
