import { ProductCover } from '@/shared/domain/product/ProductCover'
import { formatClp, pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

export interface OrderLine {
  id: string
  title: string
  coverUrl?: string | null
  quantity: number
  /** Price of the whole line (unit price × quantity). */
  total: number
  /** What the line cost before a price change; shown struck through. */
  previousTotal?: number
}

interface OrderLineListProps {
  lines: OrderLine[]
  /** `detail`: cover, title, units and total (review). `compact`: small cover, `× N` and total (payment). */
  variant?: 'detail' | 'compact'
}

/** Products of an order, in the review of the checkout and in the payment summary. */
export function OrderLineList({ lines, variant = 'detail' }: OrderLineListProps) {
  const compact = variant === 'compact'
  return (
    <ul role="list" className={cn(!compact && 'divide-y')}>
      {lines.map((line) => (
        <li
          key={line.id}
          className={cn('flex items-center', compact ? 'gap-3 py-1.5' : 'gap-4 py-4')}
        >
          <ProductCover
            coverUrl={line.coverUrl}
            size="thumb"
            className={compact ? 'w-8' : 'w-10'}
          />
          {compact ? (
            <p className="min-w-0 flex-1 truncate text-[0.8125rem]">
              <span className="font-semibold">{line.title}</span>
              {line.quantity > 1 && (
                <span className="text-muted-foreground"> × {line.quantity}</span>
              )}
            </p>
          ) : (
            <p className="min-w-0 flex-1 text-sm">
              <span className="font-semibold">{line.title}</span>
              <span className="block text-[0.8125rem] text-muted-foreground tabular-nums">
                {pluralize(line.quantity, 'unidad', 'unidades')}
              </span>
            </p>
          )}
          <p
            className={cn(
              'text-end font-bold tabular-nums',
              compact ? 'text-[0.8125rem] font-semibold' : 'text-sm',
            )}
          >
            {formatClp(line.total)}
            {line.previousTotal !== undefined && (
              <span className="block text-xs font-normal text-muted-foreground line-through">
                <span className="sr-only">Antes </span>
                {formatClp(line.previousTotal)}
              </span>
            )}
          </p>
        </li>
      ))}
    </ul>
  )
}
