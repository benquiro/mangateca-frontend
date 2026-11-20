import { useState } from 'react'
import { Link } from 'react-router'

import { useAdminGetPendingOrdersReport } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { formatClp, formatOrderRef, pluralize } from '@/shared/lib/format'

import { WaitingFlag } from '../shared/WaitingFlag'
import { CardEmpty, CardLoadState, DashboardCard, SeeAllLink } from './DashboardCard'

/** Paid orders waiting to ship, oldest first (the API sorts them). Orders still unpaid only count in the meta line. */
export function PendingOrdersCard() {
  const query = useAdminGetPendingOrdersReport()
  const [now] = useState(() => Date.now())
  const paid = query.data?.orders.filter((order) => order.status === 'PAID') ?? []

  return (
    <DashboardCard
      title="Pedidos por preparar"
      meta={
        query.data &&
        `${pluralize(query.data.paidCount, 'pagado', 'pagados')} por enviar · ${query.data.pendingPaymentCount} esperando pago`
      }
      action={<SeeAllLink to="/admin/orders?status=PAID">Ver pedidos</SeeAllLink>}
    >
      <CardLoadState query={query} />
      {query.isSuccess &&
        (paid.length === 0 ? (
          <CardEmpty>No hay pedidos por enviar.</CardEmpty>
        ) : (
          <table className="mt-3 w-full text-[0.8125rem]">
            <thead className="sr-only">
              <tr>
                <th>Pedido</th>
                <th>Esperando</th>
                <th className="hidden sm:table-cell">Productos</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {paid.map((order) => (
                <tr
                  key={order.id}
                  className="border-t transition-colors duration-150 hover:bg-muted"
                >
                  <td className="py-3 ps-5">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="font-bold tabular-nums underline-offset-4 hover:underline"
                    >
                      {formatOrderRef(order.id)}
                    </Link>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <WaitingFlag since={order.waitingSince} label="Pagado" now={now} />
                  </td>
                  <td className="hidden py-3 text-muted-foreground tabular-nums sm:table-cell">
                    {pluralize(order.totalQuantity, 'producto', 'productos')}
                  </td>
                  <td className="py-3 pe-5 text-end font-semibold tabular-nums">
                    {formatClp(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
    </DashboardCard>
  )
}
