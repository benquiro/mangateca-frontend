import { useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { Link } from 'react-router'

import { AddToCartButton } from '@/features/cart'
import { toUserMessage } from '@/shared/api/errors'
import {
  addWishlistItem,
  getListWishlistItemsQueryKey,
  removeWishlistItem,
  useListWishlistItems,
} from '@/shared/api/generated/endpoints/wishlist/wishlist'
import type {
  PageResponseWishlistItemResponse,
  WishlistItemResponse,
} from '@/shared/api/generated/model'
import { PriceTag } from '@/shared/domain/product/PriceTag'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { useToast } from '@/shared/hooks/useToast'
import { pluralize } from '@/shared/lib/format'
import { markWishlisted } from '@/shared/lib/wishlist'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

// The wishlist holds at most 100 products: one page brings it whole.
const LIST_PARAMS = { size: 100 }

function WishlistItem({ item, onRemove }: { item: WishlistItemResponse; onRemove: () => void }) {
  const title = item.title ?? ''
  const to = `/products/${item.productId}`
  // Without a price the product is no longer published; published but unavailable is sold out.
  const withdrawn = item.price == null
  const soldOut = !withdrawn && item.available === false
  return (
    <li className="flex flex-col">
      <div className="relative">
        <Link to={to} tabIndex={-1} aria-hidden="true" className="block">
          <ProductCover coverUrl={item.coverUrl} dimmed={!item.available} className="w-full" />
        </Link>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Quitar ${title} de la lista de deseos`}
          className="absolute end-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-[oklch(0.25_0.01_170)] shadow-sm transition-[background-color,scale] duration-150 ease-out hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.96]"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      <Link
        to={to}
        className="mt-3 line-clamp-1 rounded-sm text-sm font-semibold underline-offset-4 hover:underline"
      >
        {title}
      </Link>
      {!withdrawn && (
        <PriceTag
          price={item.price ?? 0}
          previousPrice={item.offer?.previousPrice}
          soldOut={soldOut}
          className="mt-0.5"
        />
      )}
      <div className="mt-auto pt-3">
        {item.available ? (
          <AddToCartButton
            productId={item.productId ?? ''}
            name={title}
            variant="secondary"
            size="sm"
            fullWidth
          />
        ) : (
          <>
            <p className="text-[0.8125rem] font-semibold text-muted-foreground">
              {withdrawn ? 'Ya no está a la venta' : 'Agotado'}
            </p>
            {soldOut && (
              <p className="text-xs text-muted-foreground">Te avisaremos cuando vuelva</p>
            )}
          </>
        )}
      </div>
    </li>
  )
}

/** T26 · `/account/wishlist`: saved products with price and availability; removing can be undone. */
export function WishlistPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const query = useListWishlistItems(LIST_PARAMS)
  const key = getListWishlistItemsQueryKey(LIST_PARAMS)
  const items = query.data?.content ?? []

  const refresh = () => queryClient.invalidateQueries({ queryKey: key })

  const undo = (item: WishlistItemResponse) => {
    const productId = item.productId ?? ''
    addWishlistItem(productId)
      .then(() => markWishlisted(queryClient, productId, true))
      .catch((error: unknown) => toast.message(toUserMessage(error)))
      .finally(() => void refresh())
  }

  const remove = (item: WishlistItemResponse) => {
    const productId = item.productId ?? ''
    // It leaves the grid at once; a failure puts it back.
    queryClient.setQueryData<PageResponseWishlistItemResponse>(
      key,
      (old) =>
        old && { ...old, content: old.content?.filter((entry) => entry.productId !== productId) },
    )
    removeWishlistItem(productId)
      .then(() => {
        markWishlisted(queryClient, productId, false)
        // A withdrawn product cannot be added again (the API answers 404), so it gets no "Deshacer".
        toast.message(
          `Quitaste ${item.title}.`,
          item.price == null ? {} : { action: { label: 'Deshacer', onClick: () => undo(item) } },
        )
      })
      .catch((error: unknown) => {
        toast.message(toUserMessage(error))
        void refresh()
      })
  }

  return (
    <>
      <title>Mangateca · Lista de deseos</title>
      <div className="flex items-baseline gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Lista de deseos</h1>
        {items.length > 0 && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {pluralize(items.length, 'producto', 'productos')}
          </p>
        )}
      </div>

      <div className="mt-8" aria-busy={query.isPending || undefined}>
        {query.isPending && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="aspect-[2/3] rounded-lg" />
            ))}
          </div>
        )}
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
        {query.isSuccess && items.length === 0 && (
          <div className="rounded-2xl bg-card px-6 py-16 text-center surface">
            <h2 className="text-lg font-bold">Tu lista de deseos está vacía</h2>
            <p className="mt-1.5 text-sm text-pretty text-muted-foreground">
              Toca el corazón de un producto para guardarlo aquí.
            </p>
            <Button asChild className="mt-6">
              <Link to="/catalog">Explorar el catálogo</Link>
            </Button>
          </div>
        )}
        {items.length > 0 && (
          <ul
            aria-label="Productos guardados"
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5"
          >
            {items.map((item) => (
              <WishlistItem key={item.productId} item={item} onRemove={() => remove(item)} />
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
