import { useState } from 'react'

import { ProductCarouselSection } from '@/shared/domain/product/ProductCarouselSection'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

import { Slides } from '../ProductRows'
import { TYPES, type ProductType } from '../listing'
import { HOME_ROW_SIZE, useHomeProducts } from './queries'
import { RowSkeleton } from './RowSkeleton'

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
