import { useState } from 'react'

import { Carousel } from '@/shared/components/Carousel'
import { SectionHeader } from '@/shared/components/SectionHeader'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { Slides } from '../ProductRows'
import { isoDay, TYPES, type ProductType } from '../listing'
import { HOME_ROW_SIZE, useHomeProducts } from './queries'
import { RowSkeleton } from './RowSkeleton'

const ALL = 'ALL'
type Filter = ProductType | typeof ALL

const FILTERS: { label: string; value: Filter }[] = [
  { label: 'Todo', value: ALL },
  ...TYPES.map(({ label, value }) => ({ label, value })),
]

const TITLE = 'Novedades de la semana'

/** "Novedades de la semana": the newest titles, filtered by type with the chips above the row. */
export function NewReleasesRow() {
  const [filter, setFilter] = useState<Filter>(ALL)
  const type = filter === ALL ? undefined : filter
  const { products, pending, refreshing } = useHomeProducts({
    sort: 'createdAt,desc',
    size: HOME_ROW_SIZE,
    // Upcoming titles have their own section; here only what is already out.
    publishedTo: isoDay(new Date()),
    type: type ? [type] : undefined,
  })
  if (pending) return <RowSkeleton />
  // Without a filter an empty answer means there is nothing to show; with one, the chips stay.
  if (!type && products.length === 0) return null
  return (
    <section className="mt-20 scroll-mt-6">
      <Carousel
        label={TITLE}
        resetKey={filter}
        dimmed={refreshing}
        header={
          <SectionHeader
            eyebrow="Recién llegados"
            title={TITLE}
            action={{ label: 'Ver todas', to: '/catalog?sort=createdAt,desc' }}
          />
        }
        toolbar={
          <ToggleGroup
            aria-label="Filtrar por tipo"
            options={FILTERS}
            value={filter}
            onValueChange={setFilter}
          />
        }
      >
        {products.length === 0 ? (
          <li className="py-10 text-sm text-muted-foreground">No hay novedades de este tipo.</li>
        ) : (
          <Slides products={products} />
        )}
      </Carousel>
    </section>
  )
}
