import { keepPreviousData } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { useListMyOrders } from '@/shared/api/generated/endpoints/orders/orders'
import type { ListMyOrdersStatus } from '@/shared/api/generated/model'
import { EmptyState } from '@/shared/components/EmptyState'
import { Pagination } from '@/shared/components/Pagination'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup, type ToggleOption } from '@/shared/ui/toggle-group'

import { OrderRow } from './OrderRow'

const PAGE_SIZE = 20

type Filter = '' | NonNullable<ListMyOrdersStatus>

const FILTERS: readonly ToggleOption<Filter>[] = [
  { value: '', label: 'Todos' },
  { value: 'PENDING_PAYMENT', label: 'Pendientes de pago' },
  { value: 'PAID', label: 'Pagados' },
  { value: 'SHIPPED', label: 'Enviados' },
  { value: 'DELIVERED', label: 'Entregados' },
  { value: 'CANCELLED', label: 'Cancelados' },
]

function toFilter(value: string | null): Filter {
  return FILTERS.some((option) => option.value === value) ? (value as Filter) : ''
}

/** T22 · `/account/orders`: the customer's orders, newest first, filtered by state and paged. */
export function OrdersPage() {
  const [params, setParams] = useSearchParams()
  const status = toFilter(params.get('status'))
  const page = Math.max(1, Number(params.get('page')) || 1)

  const query = useListMyOrders(
    { status: status || undefined, page: page - 1, size: PAGE_SIZE },
    { query: { placeholderData: keepPreviousData } },
  )
  const orders = query.data?.content ?? []
  const pages = query.data?.page?.totalPages ?? 1
  const noOrdersAtAll = query.isSuccess && status === '' && query.data.page?.totalElements === 0

  const patch = (next: { status?: Filter; page?: number }) => {
    const updated = new URLSearchParams(params)
    if (next.status !== undefined) {
      if (next.status) updated.set('status', next.status)
      else updated.delete('status')
      updated.delete('page')
    }
    if (next.page !== undefined) {
      if (next.page > 1) updated.set('page', String(next.page))
      else updated.delete('page')
    }
    setParams(updated)
  }

  return (
    <>
      <title>Mangateca · Mis pedidos</title>
      <h1 className="text-3xl font-extrabold tracking-tight">Mis pedidos</h1>
      {!noOrdersAtAll && (
        <ToggleGroup
          aria-label="Filtrar por estado"
          className="mt-6"
          options={FILTERS}
          value={status}
          onValueChange={(value) => patch({ status: value })}
        />
      )}
      <div className="mt-6" aria-busy={query.isPending || undefined}>
        {query.isPending && <Skeleton className="h-72 rounded-2xl" />}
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
        {query.isSuccess && noOrdersAtAll && (
          <EmptyState
            variant="card"
            title="Aún no tienes pedidos"
            action={
              <Button asChild>
                <Link to="/catalog?sort=createdAt,desc">Ver novedades</Link>
              </Button>
            }
          >
            Cuando compres algo, lo verás aquí.
          </EmptyState>
        )}
        {query.isSuccess && !noOrdersAtAll && orders.length === 0 && (
          <p className="rounded-2xl bg-card px-6 py-12 text-center text-sm text-muted-foreground surface">
            No tienes pedidos con este estado.
          </p>
        )}
        {orders.length > 0 && (
          <ul role="list" className="divide-y overflow-hidden rounded-2xl bg-card surface">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        )}
      </div>
      <Pagination page={page} pages={pages} onChange={(next) => patch({ page: next })} />
    </>
  )
}
