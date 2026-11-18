import { formatClp } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

const SIZES = { card: 'text-base', box: 'text-3xl', line: 'text-sm' } as const

interface PriceTagProps {
  price: number
  /** Price before the offer: shown struck through. */
  previousPrice?: number | null
  /** Sold out: the price is grey and struck through. */
  soldOut?: boolean
  size?: keyof typeof SIZES
  className?: string
}

/** Price; with an offer, the new one in red and the old one struck through ("Antes" for readers). */
export function PriceTag({
  price,
  previousPrice,
  soldOut = false,
  size = 'card',
  className,
}: PriceTagProps) {
  const onSale = !soldOut && previousPrice != null
  return (
    <p className={cn('flex items-baseline gap-1.5 tabular-nums', className)}>
      <span
        className={cn(
          size === 'box' ? 'font-extrabold' : 'font-bold',
          SIZES[size],
          soldOut && 'text-muted-foreground line-through decoration-1',
          onSale && 'text-destructive',
        )}
      >
        {formatClp(price)}
      </span>
      {onSale && (
        <span
          className={cn(
            'text-muted-foreground line-through',
            size === 'box' ? 'text-sm' : 'text-xs',
          )}
        >
          <span className="sr-only">Antes </span>
          {formatClp(previousPrice)}
        </span>
      )}
    </p>
  )
}
