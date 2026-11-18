import { Link, useLocation } from 'react-router'

import { NotifyButton } from '@/features/cart'
import type { ProductSummaryResponse } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { Skeleton } from '@/shared/ui/skeleton'

import { useWishlistedIds } from '../useWishlist'
import { isoDay } from '../listing'
import { useHomeProducts } from './queries'

/** Horizontal card of the prototype: cover, title, author and "Avisarme" (the API sends no date). */
function UpcomingCard({ product, saved }: { product: ProductSummaryResponse; saved: boolean }) {
  const { pathname, search } = useLocation()
  const title = product.title ?? ''
  const authors = product.authors?.map((author) => author.name).join(', ')
  return (
    <li className="product-card flex gap-4 rounded-xl bg-card p-4 shadow-border transition-shadow duration-150 hover:shadow-border-hover">
      <Link
        to={`/products/${product.id}`}
        tabIndex={-1}
        aria-hidden="true"
        className="w-20 shrink-0"
      >
        <div className="product-card-cover rounded-sm">
          <ProductCover coverUrl={product.coverUrl} className="w-full" />
        </div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="truncate text-sm font-bold" title={title}>
          <Link
            to={`/products/${product.id}`}
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {title}
          </Link>
        </h3>
        {authors && <p className="truncate text-[0.8125rem] text-muted-foreground">{authors}</p>}
        <div className="mt-auto pt-3">
          <NotifyButton
            appearance="button"
            icon
            productId={product.id ?? ''}
            name={title}
            returnTo={pathname + search}
            alreadyNotified={saved}
          />
        </div>
      </div>
    </li>
  )
}

/** "Próximos lanzamientos": titles published from today on, always with "Avisarme" (no presale). */
export function UpcomingSection() {
  const { products, pending } = useHomeProducts({
    publishedFrom: isoDay(new Date()),
    sort: 'publicationDate,asc',
    size: 4,
  })
  const saved = useWishlistedIds(products.flatMap((product) => (product.id ? [product.id] : [])))
  if (pending) {
    return (
      <div aria-hidden="true" className="mt-20">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-3 h-7 w-72" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-36" />
          ))}
        </div>
      </div>
    )
  }
  if (products.length === 0) return null
  return (
    <section className="mt-20" aria-labelledby="upcoming-title">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-brand-ink uppercase">Próximamente</p>
          <h2 id="upcoming-title" className="mt-1.5 text-2xl font-bold tracking-tight">
            Lanzamientos de las próximas semanas
          </h2>
        </div>
        <Link
          to="/upcoming"
          className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
        >
          Ver calendario
        </Link>
      </div>
      <ul
        role="list"
        aria-label="Próximos lanzamientos"
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {products.map((product) => (
          <UpcomingCard key={product.id} product={product} saved={saved.has(product.id ?? '')} />
        ))}
      </ul>
    </section>
  )
}
