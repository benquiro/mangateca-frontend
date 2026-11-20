import { PriceTag } from '@/shared/domain/product/PriceTag'
import { ProductBadge } from '@/shared/domain/product/ProductBadge'

/** How the offer will look in the store: red price, the old one struck through and "−N%". */
export function SalePreview({ price, previousPrice }: { price: number; previousPrice: number }) {
  const valid = price > 0 && previousPrice > price
  return (
    <div className="rounded-lg bg-muted/60 p-3 text-[0.8125rem]">
      {valid ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground">En la tienda:</span>
          <PriceTag price={price} previousPrice={previousPrice} size="line" />
          <ProductBadge
            kind="sale"
            discountPercent={Math.round((1 - price / previousPrice) * 100)}
          />
        </div>
      ) : (
        <span className="text-muted-foreground">
          En la tienda se verá el precio en rojo con el anterior tachado.
        </span>
      )}
    </div>
  )
}
