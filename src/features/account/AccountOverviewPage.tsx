import { Link } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { toUserMessage } from '@/shared/api/errors'
import { useListMyOrders } from '@/shared/api/generated/endpoints/orders/orders'
import { EmptyState } from '@/shared/components/EmptyState'
import { formatClp, formatDate, formatOrderRef, pluralize } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { OrderStatusBadge } from '@/shared/domain/order/OrderStatusBadge'

/**
 * T21 · `/account`: greeting and the last order. The "¿Qué te parecieron?" block (products to
 * review) arrives with the reviews, in E11.
 */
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
    </>
  )
}
