import { Link } from 'react-router'

import { ProductGrid } from '@/shared/domain/product/ProductGrid'
import { Skeleton } from '@/shared/ui/skeleton'

import { CatalogProductCard } from '../CatalogProductCard'
import { useWishlistedIds } from '../useWishlist'
import { isoDay } from '../listing'
import { useHomeProducts } from './queries'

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
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="aspect-[2/3]" />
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
      <ProductGrid label="Próximos lanzamientos">
        {products.map((product) => (
          <li key={product.id}>
            <CatalogProductCard
              product={product}
              saved={saved.has(product.id ?? '')}
              mode="notify"
            />
          </li>
        ))}
      </ProductGrid>
    </section>
  )
}
