import { useState } from 'react'
import { Link } from 'react-router'

import type { ListProductsParams } from '@/shared/api/generated/model'
import { Carousel } from '@/shared/components/Carousel'
import { SectionHeader } from '@/shared/components/SectionHeader'
import { ProductCarouselSection } from '@/shared/domain/product/ProductCarouselSection'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { Slides } from '../ProductRows'
import { TYPES, type ProductType } from '../listing'
import { HOME_ROW_SIZE, useHomeProducts } from './queries'

/** Grey covers while a row loads, so the page does not jump when it arrives. */
function RowSkeleton() {
  return (
    <div aria-hidden="true" className="mt-20">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-7 w-64" />
      <div className="mt-6 flex gap-6 overflow-hidden">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="aspect-[2/3] w-[11.5rem] shrink-0" />
        ))}
      </div>
    </div>
  )
}

/** A row of cards that asks for its own products and disappears if it fails or comes back empty. */
export function ProductsRow({
  eyebrow,
  title,
  link,
  params,
}: {
  eyebrow: string
  title: string
  link?: { label: string; to: string }
  params: ListProductsParams
}) {
  const { products, pending } = useHomeProducts({ size: HOME_ROW_SIZE, ...params })
  if (pending) return <RowSkeleton />
  if (products.length === 0) return null
  return (
    <ProductCarouselSection eyebrow={eyebrow} title={title} link={link}>
      <Slides products={products} />
    </ProductCarouselSection>
  )
}

const FILTERS: { label: string; value?: ProductType }[] = [{ label: 'Todo' }, ...TYPES]

/** "Novedades de la semana": the newest titles, filtered by type with the chips above the row. */
export function NewReleasesRow() {
  const [type, setType] = useState<ProductType>()
  const { products, pending, refreshing } = useHomeProducts({
    sort: 'createdAt,desc',
    size: HOME_ROW_SIZE,
    type,
  })
  if (pending) return <RowSkeleton />
  // Without a filter an empty answer means there is nothing to show; with one, the chips stay.
  if (!type && products.length === 0) return null
  return (
    <ProductCarouselSection
      eyebrow="Recién llegados"
      title="Novedades de la semana"
      link={{ label: 'Ver todas', to: '/catalog?sort=createdAt,desc' }}
      toolbar={
        <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <Button
              key={filter.label}
              size="sm"
              variant="secondary"
              aria-pressed={type === filter.value}
              onClick={() => setType(filter.value)}
              className="aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {filter.label}
            </Button>
          ))}
        </div>
      }
    >
      {products.length === 0 ? (
        <li className="py-10 text-sm text-muted-foreground">No hay novedades de este tipo.</li>
      ) : (
        <div className={cn('contents', refreshing && 'opacity-40')}>
          <Slides products={products} />
        </div>
      )}
    </ProductCarouselSection>
  )
}

/** "Los 10 más vendidos": big outlined numbers beside plain covers, as in the prototype. */
export function TopTenRow() {
  const { products, pending } = useHomeProducts({ sort: 'bestSelling', size: HOME_ROW_SIZE })
  if (pending) return <RowSkeleton />
  if (products.length === 0) return null
  return (
    <section className="mt-20 scroll-mt-6">
      <Carousel
        label="Los 10 más vendidos"
        header={<SectionHeader eyebrow="Últimos 30 días" title="Los 10 más vendidos" />}
      >
        {products.map((product, index) => (
          <li key={product.id} className="flex shrink-0 snap-start items-end pt-2">
            <span
              aria-hidden="true"
              className="-me-4 text-[8.5rem] leading-[0.78] font-extrabold tracking-tighter text-transparent select-none [-webkit-text-stroke:2px_var(--input)]"
            >
              {index + 1}
            </span>
            <Link
              to={`/products/${product.id}`}
              className="relative block w-32 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span className="sr-only">
                Número {index + 1}: {product.title}
              </span>
              <ProductCover coverUrl={product.coverUrl} className="w-full" />
            </Link>
          </li>
        ))}
      </Carousel>
    </section>
  )
}
