import { keepPreviousData } from '@tanstack/react-query'
import { Link } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { useListStockMovements } from '@/shared/api/generated/endpoints/admin-stock/admin-stock'
import type { StockMovementResponse } from '@/shared/api/generated/model'
import { TablePagination } from '@/shared/components/TablePagination'
import { formatDateTime, formatNumber, formatOrderRef } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

const PAGE_SIZE = 20

const REASON_LABEL: Record<NonNullable<StockMovementResponse['reason']>, string> = {
  RESTOCK: 'Reposición',
  CORRECTION: 'Corrección',
  LOSS: 'Pérdida',
  ORDER: 'Venta',
  RELEASE: 'Devuelto al stock',
  RETURN: 'Devolución',
}

function Origin({ movement }: { movement: StockMovementResponse }) {
  if (movement.orderId) {
    return (
      <Link
        to={`/admin/orders/${movement.orderId}`}
        className="font-semibold underline-offset-4 hover:underline"
      >
        Pedido {formatOrderRef(movement.orderId)}
      </Link>
    )
  }
  return <span className="text-muted-foreground">{movement.adminEmail ?? '—'}</span>
}

/** "Historial": adjustments and sales, newest first, 20 to a page. */
export function StockHistoryTable({
  productId,
  page,
  onPageChange,
}: {
  productId: string
  /** Counted from 1. */
  page: number
  onPageChange: (page: number) => void
}) {
  const query = useListStockMovements(
    productId,
    { page: page - 1, size: PAGE_SIZE },
    { query: { placeholderData: keepPreviousData } },
  )
  const rows = query.data?.content ?? []
  const total = query.data?.page?.totalElements ?? 0

  if (query.isPending) return <Skeleton className="mx-6 mt-4 mb-6 h-48" />
  if (query.isError) {
    return (
      <Alert
        tone="error"
        className="m-6"
        action={
          <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
            Reintentar
          </Button>
        }
      >
        {toUserMessage(query.error, { intent: 'load' })}
      </Alert>
    )
  }
  if (rows.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="text-sm font-semibold">Todavía no hay movimientos</p>
        <p className="mt-1 text-[0.8125rem] text-muted-foreground">
          Un producto nuevo empieza con 0 unidades. Suma las primeras con una reposición.
        </p>
      </div>
    )
  }
  return (
    <>
      <div className="mt-4 overflow-x-auto">
        <table aria-label="Historial" className="w-full text-[0.8125rem]">
          <thead className="border-y bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="py-2.5 ps-6 text-start font-semibold">
                Fecha
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold">
                Motivo
              </th>
              <th scope="col" className="py-2.5 text-end font-semibold">
                Cambio
              </th>
              <th scope="col" className="py-2.5 text-end font-semibold">
                Stock
              </th>
              <th scope="col" className="py-2.5 ps-6 pe-6 text-start font-semibold">
                Origen
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((movement) => {
              const delta = movement.delta ?? 0
              return (
                <tr key={movement.id} className="align-top">
                  <td className="py-3 ps-6 whitespace-nowrap text-muted-foreground tabular-nums">
                    {movement.createdAt && formatDateTime(movement.createdAt)}
                  </td>
                  <td className="py-3 font-semibold">
                    {movement.reason && REASON_LABEL[movement.reason]}
                    {movement.note && (
                      <span className="mt-0.5 block max-w-64 text-xs font-normal text-muted-foreground">
                        {movement.note}
                      </span>
                    )}
                  </td>
                  <td
                    className={cn(
                      'py-3 text-end font-bold tabular-nums',
                      delta > 0 ? 'text-trend-up' : 'text-trend-down',
                    )}
                  >
                    {delta > 0 ? '+' : '−'}
                    {formatNumber(Math.abs(delta))}
                  </td>
                  <td className="py-3 text-end tabular-nums">
                    {formatNumber(movement.quantityAfter ?? 0)}
                  </td>
                  <td className="py-3 ps-6 pe-6">
                    <Origin movement={movement} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <TablePagination page={page} pageSize={PAGE_SIZE} total={total} onChange={onPageChange} />
    </>
  )
}
