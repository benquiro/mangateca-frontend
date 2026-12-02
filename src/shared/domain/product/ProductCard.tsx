import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { ProductSummaryResponse } from '@/shared/api/generated/model'

import { PriceTag } from './PriceTag'
import { ProductBadge } from './ProductBadge'
import { cardBadge } from './cardBadge'
import { ProductCover } from './ProductCover'

interface ProductCardProps {
  product: ProductSummaryResponse
  /** Wishlist heart, over the cover's top right corner. */
  heart?: ReactNode
  /** The one action: "Añadir al carrito" or, when sold out, "Avisarme". */
  action?: ReactNode
  /** Hides the author line where the page already names it (series, author pages). */
  hideAuthor?: boolean
}

/** Cover, title, author, price and one action, with one label over the cover (`cardBadge`). Nothing else: no stars, no stock count, no publisher. */
export function ProductCard({ product, heart, action, hideAuthor = false }: ProductCardProps) {
  const title = product.title ?? ''
  const authors = hideAuthor ? undefined : product.authors?.map((author) => author.name).join(', ')
  const soldOut = product.available === false
  const badge = cardBadge(product)
  const previousPrice = product.offer?.previousPrice
  return (
    <article className="product-card relative flex h-full flex-col">
      <Link
        to={`/products/${product.id}`}
        className="block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <div className="product-card-cover relative">
          <ProductCover coverUrl={product.coverUrl} className="w-full" />
          {badge && (
            <span className="absolute start-2.5 bottom-2.5">
              <ProductBadge kind={badge} />
            </span>
          )}
        </div>
        <h3 className="mt-3 line-clamp-1 text-sm font-semibold" title={title}>
          {title}
        </h3>
      </Link>
      {heart && <div className="product-card-heart absolute end-2 top-2">{heart}</div>}
      {authors && (
        <p className="mt-0.5 truncate text-[0.8125rem] text-muted-foreground">{authors}</p>
      )}
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <PriceTag price={product.price ?? 0} previousPrice={previousPrice} soldOut={soldOut} />
        {action}
      </div>
    </article>
  )
}
