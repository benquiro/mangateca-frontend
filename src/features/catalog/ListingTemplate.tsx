import { keepPreviousData } from '@tanstack/react-query'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useId, useState } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import { useListProducts } from '@/shared/api/generated/endpoints/products/products'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { AppliedFilterTag } from '@/shared/components/AppliedFilterTag'
import { EmptyState } from '@/shared/components/EmptyState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Pagination } from '@/shared/components/Pagination'
import { ResultCount } from '@/shared/components/ResultCount'
import { SortSelect } from '@/shared/components/SortSelect'
import { cn } from '@/shared/lib/utils'
import { ProductGrid } from '@/shared/domain/product/ProductGrid'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import type { BreadcrumbItem } from '@/shared/ui/breadcrumb'
import { Skeleton } from '@/shared/ui/skeleton'

import { CatalogProductCard } from './CatalogProductCard'
import {
  PAGE_SIZE,
  PUBLISHED,
  TYPES,
  priceLabel,
  sortOptionsFor,
  toApiParams,
  type ListingPreset,
  type Patch,
} from './listing'
import { ListingFilters } from './ListingFilters'
import { useFilterOptions, type FilterOption } from './useFilterOptions'
import { useListing } from './useListing'
import { useWishlistedIds } from './useWishlist'

interface ListingTemplateProps {
  preset: ListingPreset
  breadcrumb: BreadcrumbItem[]
  title: string
  subtitle?: string
  /** `notify` shows "Avisarme" on every card (titles not out yet). */
  mode?: 'buy' | 'notify'
}

const nameOf = (options: readonly FilterOption[] | undefined, id: string, fallback: string) =>
  options?.find((option) => option.id === id)?.name ?? fallback

/** The page every listing shares: filters, order, results, pagination and the empty state. */
export function ListingTemplate({
  preset,
  breadcrumb,
  title,
  subtitle,
  mode = 'buy',
}: ListingTemplateProps) {
  const { filters, apply, clear } = useListing(preset)
  const [authorSearch, setAuthorSearch] = useState('')
  const options = useFilterOptions(useDebouncedValue(authorSearch))
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filtersId = useId()
  const fixed = preset.fixed ?? {}

  const products = useListProducts(toApiParams(filters, preset), {
    query: { placeholderData: keepPreviousData },
  })
  const items = products.data?.content ?? []
  const saved = useWishlistedIds(items.flatMap((item) => (item.id ? [item.id] : [])))
  const total = products.data?.page?.totalElements
  const pages = products.data?.page?.totalPages ?? 1

  const tags: { label: string; remove: Patch }[] = []
  // One tag per chosen value: removing it keeps the others of the same filter.
  const addTags = (
    key: 'type' | 'genreId' | 'authorId' | 'publisherId' | 'seriesId',
    labelOf: (id: string) => string,
  ) => {
    for (const id of filters[key]) {
      tags.push({
        label: labelOf(id),
        remove: { [key]: filters[key].filter((other) => other !== id) },
      })
    }
  }
  if (!fixed.type) addTags('type', (id) => TYPES.find((t) => t.value === id)?.label ?? '')
  addTags('genreId', (id) => nameOf(options.genres.data, id, 'Género'))
  addTags('authorId', (id) => nameOf(options.namedAuthors.data, id, 'Autor'))
  addTags('publisherId', (id) => nameOf(options.publishers.data, id, 'Editorial'))
  addTags('seriesId', (id) => nameOf(options.series.data, id, 'Serie'))
  if (filters.minPrice || filters.maxPrice) {
    tags.push({
      label: priceLabel(filters.minPrice, filters.maxPrice),
      remove: { minPrice: undefined, maxPrice: undefined },
    })
  }
  if (filters.published && !fixed.upcoming) {
    tags.push({
      label: PUBLISHED.find((p) => p.value === filters.published)?.label ?? '',
      remove: { published: undefined },
    })
  }
  if (filters.available) tags.push({ label: 'Solo disponibles', remove: { available: undefined } })
  if (filters.onSale && !fixed.onSale)
    tags.push({ label: 'En oferta', remove: { onSale: undefined } })
  const hasActive = tags.length > 0

  function goToPage(page: number) {
    apply({ page: String(page) })
    const main = document.getElementById('main')
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    main?.scrollIntoView?.({ behavior: reduced ? 'auto' : 'smooth' })
    // The pager sits at the bottom: keyboard and screen reader users continue from the top.
    main?.focus({ preventScroll: true })
  }

  return (
    <>
      <PageHeader breadcrumb={breadcrumb} title={title} subtitle={subtitle} />

      <div className="mt-8 grid items-start gap-x-10 gap-y-4 lg:grid-cols-[16rem_1fr]">
        <div className="lg:contents">
          <Button
            variant="secondary"
            className="w-fit lg:hidden"
            aria-expanded={filtersOpen}
            aria-controls={filtersId}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <SlidersHorizontal aria-hidden="true" />
            Filtros{hasActive ? ` (${tags.length})` : ''}
          </Button>
          <div id={filtersId} className={filtersOpen ? 'mt-4 lg:mt-0' : 'hidden lg:block'}>
            <ListingFilters
              filters={filters}
              preset={preset}
              options={options}
              onChange={apply}
              onClear={clear}
              hasActive={hasActive}
              onAuthorSearch={setAuthorSearch}
            />
          </div>
        </div>

        <section aria-label="Resultados" className="min-w-0">
          <div className="flex items-center justify-end gap-4">
            <ResultCount total={total} visuallyHidden />
            <SortSelect
              value={filters.sort}
              options={sortOptionsFor(preset)}
              onChange={(sort) => apply({ sort })}
            />
          </div>

          {hasActive && (
            <ul aria-label="Filtros aplicados" className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag.label}>
                  <AppliedFilterTag label={tag.label} onRemove={() => apply(tag.remove)} />
                </li>
              ))}
            </ul>
          )}

          {/* Prototype `.results.loading`: the whole block (empty state included) fades in 200ms. */}
          <div
            aria-busy={products.isPlaceholderData || undefined}
            className={cn(
              'mt-6 transition-opacity duration-200 ease-out',
              products.isPlaceholderData && 'opacity-40',
            )}
          >
            {products.isPending ? (
              <ProductGrid label="Cargando resultados" loading>
                {Array.from({ length: PAGE_SIZE }, (_, index) => (
                  <li key={index}>
                    <Skeleton className="aspect-[2/3] w-full" />
                    <Skeleton className="mt-3 h-4 w-3/4" />
                    <Skeleton className="mt-2 h-4 w-1/3" />
                  </li>
                ))}
              </ProductGrid>
            ) : products.isError && !products.data ? (
              <Alert
                tone="error"
                action={
                  <Button size="sm" variant="secondary" onClick={() => void products.refetch()}>
                    Reintentar
                  </Button>
                }
              >
                {toUserMessage(products.error, { intent: 'load' })}
              </Alert>
            ) : items.length === 0 ? (
              <EmptyState
                icon={Search}
                title={
                  filters.page > 1
                    ? 'No hay títulos en esta página'
                    : fixed.q
                      ? `No hay resultados para “${fixed.q}”`
                      : hasActive
                        ? 'No hay títulos con estos filtros'
                        : 'Todavía no hay títulos aquí'
                }
                action={
                  filters.page > 1 ? (
                    <Button variant="secondary" onClick={() => goToPage(1)}>
                      Ir a la primera página
                    </Button>
                  ) : hasActive ? (
                    <Button variant="secondary" onClick={clear}>
                      Quitar filtros
                    </Button>
                  ) : undefined
                }
              >
                {filters.page > 1
                  ? 'Esa página ya no existe con estos filtros.'
                  : fixed.q
                    ? 'Revisa la ortografía, prueba con otras palabras o quita algún filtro.'
                    : hasActive
                      ? 'Prueba quitando algún filtro o ampliando el rango de precio.'
                      : 'Vuelve pronto: estamos sumando títulos.'}
              </EmptyState>
            ) : (
              <ProductGrid>
                {items.map((product) => (
                  <li key={product.id}>
                    <CatalogProductCard
                      product={product}
                      saved={saved.has(product.id ?? '')}
                      mode={mode}
                    />
                  </li>
                ))}
              </ProductGrid>
            )}
          </div>

          <Pagination page={filters.page} pages={pages} onChange={goToPage} />
        </section>
      </div>
    </>
  )
}
