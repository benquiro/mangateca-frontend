import { useLocation } from 'react-router'

import { AddToCartButton, NotifyButton } from '@/features/cart'
import type { ProductSummaryResponse } from '@/shared/api/generated/model'
import { ProductCard } from '@/shared/domain/product/ProductCard'
import { WishlistHeart } from '@/shared/domain/product/WishlistHeart'
import { cn } from '@/shared/lib/utils'

import { useToggleWishlist } from './useWishlist'

/**
 * The store's product card with its two live controls: the wishlist heart and one action.
 * `notify` swaps the cart for "Avisarme" (upcoming titles); a sold-out title always does.
 */
export function CatalogProductCard({
  product,
  saved,
  mode = 'buy',
  hideAuthor = false,
}: {
  product: ProductSummaryResponse
  saved: boolean
  mode?: 'buy' | 'notify'
  hideAuthor?: boolean
}) {
  const { toggle } = useToggleWishlist()
  const { pathname, search } = useLocation()
  const id = product.id ?? ''
  const name = product.title ?? ''
  const notify = mode === 'notify' || product.available === false
  return (
    <ProductCard
      product={product}
      hideAuthor={hideAuthor}
      heart={<WishlistHeart name={name} saved={saved} onToggle={() => toggle(id, saved)} />}
      action={
        notify ? (
          <NotifyButton
            appearance="button"
            productId={id}
            name={name}
            returnTo={pathname + search}
            alreadyNotified={saved}
          />
        ) : (
          <AddToCartButton
            iconOnly
            name={name}
            productId={id}
            variant="secondary"
            className={cn('size-9 px-0 hover:bg-primary hover:text-primary-foreground')}
          />
        )
      }
    />
  )
}
