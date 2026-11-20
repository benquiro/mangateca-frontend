import { useState } from 'react'

import { StockAdjustForm } from '@/features/admin/shared/StockAdjustForm'
import { toUserMessage } from '@/shared/api/errors'
import { useGetStock } from '@/shared/api/generated/endpoints/admin-stock/admin-stock'
import { formatDateTime, formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { StockHistoryTable } from './StockHistoryTable'

/** The API marks a product as low on stock at this many units or fewer (prototype `LOW`). */
const LOW_STOCK = 5

function StockState({ quantity }: { quantity: number }) {
  const [label, tone] =
    quantity === 0
      ? (['Agotado', 'bg-notice-error-bg text-inline-error'] as const)
      : quantity <= LOW_STOCK
        ? (['Stock bajo', 'bg-notice-warning-bg text-inline-warning'] as const)
        : (['Disponible', 'bg-accent text-brand-ink'] as const)
  return (
    <span
      className={cn('inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold', tone)}
    >
      {label}
    </span>
  )
}

/** A3 · "Stock": the current quantity, the adjustment form and the history of movements. */
export function StockTab({ productId }: { productId: string }) {
  const stock = useGetStock(productId)
  const [page, setPage] = useState(1)

  if (stock.isPending) return <Skeleton className="mt-6 h-96 rounded-2xl" />
  if (stock.isError) {
    return (
      <Alert
        tone="error"
        className="mt-6"
        action={
          <Button variant="ghost" size="sm" onClick={() => void stock.refetch()}>
            Reintentar
          </Button>
        }
      >
        {toUserMessage(stock.error, { intent: 'load' })}
      </Alert>
    )
  }

  const quantity = stock.data.quantity ?? 0
  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <section aria-labelledby="stock-current" className="rounded-2xl bg-card p-6 surface">
        <h2 id="stock-current" className="text-[0.9375rem] font-bold">
          Stock actual
        </h2>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold tracking-tight tabular-nums">
            {formatNumber(quantity)}
          </span>
          <span className="text-sm text-muted-foreground">
            {quantity === 1 ? 'unidad' : 'unidades'}
          </span>
          <span className="ms-auto">
            <StockState quantity={quantity} />
          </span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {stock.data.updatedAt && `Actualizado el ${formatDateTime(stock.data.updatedAt)}. `}
          Stock bajo con {LOW_STOCK} unidades o menos.
        </p>
        <StockAdjustForm
          productId={productId}
          stock={stock.data}
          onReload={() => void stock.refetch()}
          onApplied={() => setPage(1)}
        />
      </section>

      <section aria-labelledby="stock-history" className="rounded-2xl bg-card pb-0 surface">
        <div className="px-6 pt-5">
          <h2 id="stock-history" className="text-[0.9375rem] font-bold">
            Historial
          </h2>
          <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
            Ajustes y ventas, del más reciente al más antiguo.
          </p>
        </div>
        <StockHistoryTable productId={productId} page={page} onPageChange={setPage} />
      </section>
    </div>
  )
}
