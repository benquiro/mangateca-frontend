import { keepPreviousData, useQueries } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  useGetAuthor,
  useGetPublisher,
} from '@/shared/api/generated/endpoints/classifications/classifications'
import {
  getListProductsQueryOptions,
  useListProducts,
} from '@/shared/api/generated/endpoints/products/products'
import { useListSeries } from '@/shared/api/generated/endpoints/series/series'
import type { ListProductsTypeItem } from '@/shared/api/generated/model'
import { ClampedText } from '@/shared/components/ClampedText'
import { Eyebrow } from '@/shared/components/Eyebrow'
import { Pagination } from '@/shared/components/Pagination'
import { SortSelect } from '@/shared/components/SortSelect'
import { ProductGrid } from '@/shared/domain/product/ProductGrid'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Breadcrumb } from '@/shared/ui/breadcrumb'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { CatalogProductCard } from '../CatalogProductCard'
import { PAGE_SIZE, TYPES, sortOptionsFor } from '../listing'
import { useWishlistedIds } from '../useWishlist'
import { SeriesCard } from './SeriesStack'

type Kind = 'author' | 'publisher'

interface Entity {
  id: string
  name: string
  text?: string | null
  imageUrl?: string | null
  publishedTitleCount?: number
}

/** The catalog's orders without "Relevancia": there is no search to be relevant to. */
const SORTS = sortOptionsFor({ defaultSort: 'createdAt,desc' }).filter(
  (option) => option.value !== 'relevance',
)
const DEFAULT_SORT = 'createdAt,desc'
const SERIES_SHOWN = 6

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

/** T12 · `/authors/:id` */
export function AuthorPage() {
  const { id = '' } = useParams()
  const author = useGetAuthor(id)
  return (
    <EntityLoader
      kind="author"
      error={author.error}
      isError={author.isError}
      retry={() => void author.refetch()}
      entity={
        author.data && {
          id,
          name: author.data.name ?? '',
          text: author.data.biography,
          imageUrl: author.data.imageUrl,
          publishedTitleCount: author.data.publishedTitleCount,
        }
      }
    />
  )
}

/** T13 · `/publishers/:id` */
export function PublisherPage() {
  const { id = '' } = useParams()
  const publisher = useGetPublisher(id)
  return (
    <EntityLoader
      kind="publisher"
      error={publisher.error}
      isError={publisher.isError}
      retry={() => void publisher.refetch()}
      entity={
        publisher.data && {
          id,
          name: publisher.data.name ?? '',
          text: publisher.data.description,
          imageUrl: publisher.data.imageUrl,
          publishedTitleCount: publisher.data.publishedTitleCount,
        }
      }
    />
  )
}

function EntityLoader({
  kind,
  entity,
  error,
  isError,
  retry,
}: {
  kind: Kind
  entity?: Entity
  error: unknown
  isError: boolean
  retry: () => void
}) {
  if (isApiError(error) && error.status === 404) return <NotFoundPage />
  if (isError) {
    return (
      <div className="pt-8">
        <Alert
          tone="error"
          action={
            <Button size="sm" variant="secondary" onClick={retry}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(error, { intent: 'load' })}
        </Alert>
      </div>
    )
  }
  if (!entity) {
    return (
      <div className="pt-8" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <div className="mt-8 flex gap-10">
          <Skeleton className="size-32 shrink-0 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-3 h-10 w-72 max-w-full" />
            <Skeleton className="mt-4 h-16 w-full max-w-2xl" />
          </div>
        </div>
      </div>
    )
  }
  return <EntityView kind={kind} entity={entity} />
}

function EntityMark({ kind, entity }: { kind: Kind; entity: Entity }) {
  const [broken, setBroken] = useState<string>()
  const label = kind === 'author' ? `Foto de ${entity.name}` : `Logo de ${entity.name}`
  const shape =
    kind === 'author'
      ? 'rounded-full bg-accent text-4xl text-brand-ink'
      : 'rounded-2xl bg-card text-5xl shadow-border'
  if (entity.imageUrl && entity.imageUrl !== broken) {
    return (
      <img
        src={entity.imageUrl}
        alt={label}
        onError={() => setBroken(entity.imageUrl ?? undefined)}
        className={cn(
          'size-32 shrink-0',
          kind === 'author'
            ? 'rounded-full object-cover'
            : 'rounded-2xl bg-white object-contain p-3 shadow-border',
        )}
      />
    )
  }
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'grid size-32 shrink-0 place-items-center font-extrabold tracking-tight',
        shape,
      )}
    >
      {initials(entity.name)}
    </div>
  )
}

function EntityView({ kind, entity }: { kind: Kind; entity: Entity }) {
  const filter = kind === 'author' ? { authorId: entity.id } : { publisherId: entity.id }
  const series = useListSeries({ ...filter, size: 100 })
  const allSeries = series.data?.content ?? []
  const seriesTotal = series.data?.page?.totalElements ?? allSeries.length

  return (
    <>
      <div className="pt-8">
        <Breadcrumb items={[{ label: 'Inicio', to: '/' }, { label: entity.name }]} />
      </div>

      <section
        aria-labelledby="entity-title"
        className="mt-8 grid items-start gap-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-10"
      >
        <EntityMark kind={kind} entity={entity} />
        <div className="max-w-2xl min-w-0">
          <Eyebrow>{kind === 'author' ? 'Autor' : 'Editorial'}</Eyebrow>
          <h1 id="entity-title" className="mt-2 text-4xl font-extrabold tracking-tight">
            {entity.name}
          </h1>
          {entity.text && (
            <div className="mt-4">
              <ClampedText text={entity.text} lines={3} />
            </div>
          )}
        </div>
      </section>

      {allSeries.length > 0 && (
        <section aria-labelledby="entity-series" className="mt-16">
          <div className="flex items-baseline justify-between gap-4 border-b pb-4">
            <h2 id="entity-series" className="text-xl font-bold">
              Series
            </h2>
            {seriesTotal > SERIES_SHOWN && (
              <Link
                to="/series"
                className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
              >
                Ver las {seriesTotal}
              </Link>
            )}
          </div>
          <ul
            role="list"
            className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-6"
          >
            {allSeries.slice(0, SERIES_SHOWN).map((item) => (
              <li key={item.id}>
                <SeriesCard series={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Works kind={kind} entity={entity} filter={filter} />
    </>
  )
}

function Works({
  kind,
  entity,
  filter,
}: {
  kind: Kind
  entity: Entity
  filter: { authorId?: string; publisherId?: string }
}) {
  // The series list takes one id; the product list takes lists.
  const productFilter = {
    authorId: filter.authorId ? [filter.authorId] : undefined,
    publisherId: filter.publisherId ? [filter.publisherId] : undefined,
  }
  const [params, setParams] = useSearchParams()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const rawType = params.get('type')
  const type = TYPES.some((t) => t.value === rawType)
    ? (rawType as ListProductsTypeItem)
    : undefined
  const sort = SORTS.some((option) => option.value === params.get('sort'))
    ? (params.get('sort') ?? DEFAULT_SORT)
    : DEFAULT_SORT
  const page = Math.max(1, Number(params.get('page')) || 1)

  // One count per type: the pills only show the types this author or publisher has.
  const counts = useQueries({
    queries: TYPES.map((t) =>
      getListProductsQueryOptions({ ...productFilter, type: [t.value], size: 1 }),
    ),
  })
  const typesHere = TYPES.filter((_, index) => (counts[index]?.data?.page?.totalElements ?? 0) > 0)

  const products = useListProducts(
    { ...productFilter, type: type ? [type] : undefined, sort, page: page - 1, size: PAGE_SIZE },
    { query: { placeholderData: keepPreviousData } },
  )
  const items = products.data?.content ?? []
  const saved = useWishlistedIds(items.flatMap((item) => (item.id ? [item.id] : [])))
  const total =
    products.data?.page?.totalElements ?? (type ? undefined : entity.publishedTitleCount)
  const pages = products.data?.page?.totalPages ?? 1

  function update(patch: Record<string, string | undefined>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace: true })
  }

  function goToPage(next: number) {
    update({ page: next > 1 ? String(next) : undefined })
    const title = titleRef.current
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    title?.scrollIntoView?.({ behavior: reduced ? 'auto' : 'smooth' })
    title?.focus({ preventScroll: true })
  }

  return (
    <section aria-labelledby="works-title" className="mt-16">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b pb-4">
        <h2
          id="works-title"
          ref={titleRef}
          tabIndex={-1}
          className="text-xl font-bold focus:outline-none"
        >
          Todos los títulos
        </h2>
        {typesHere.length > 1 && (
          <ToggleGroup
            aria-label="Filtrar por tipo"
            options={[{ value: '', label: 'Todos' }, ...typesHere]}
            value={type ?? ''}
            onValueChange={(value) => update({ type: value || undefined, page: undefined })}
          />
        )}
        <div className="ms-auto">
          <SortSelect
            value={sort}
            options={SORTS}
            onChange={(value) =>
              update({ sort: value === DEFAULT_SORT ? undefined : value, page: undefined })
            }
          />
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {total === undefined
          ? ''
          : `${total.toLocaleString('es-CL')} ${total === 1 ? 'título' : 'títulos'}`}
      </p>

      <div
        aria-busy={products.isPlaceholderData || undefined}
        className={cn(
          'mt-5 transition-opacity duration-200 ease-out',
          products.isPlaceholderData && 'opacity-40',
        )}
      >
        {products.isPending ? (
          <ProductGrid cols={6} label="Cargando resultados" loading>
            {Array.from({ length: 6 }, (_, index) => (
              <li key={index}>
                <Skeleton className="aspect-[2/3] w-full" />
                <Skeleton className="mt-3 h-4 w-3/4" />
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
          <p className="py-12 text-center text-sm text-muted-foreground">
            Todavía no hay títulos aquí.
          </p>
        ) : (
          <ProductGrid cols={6} label={`Títulos de ${entity.name}`}>
            {items.map((product) => (
              <li key={product.id}>
                <CatalogProductCard
                  product={product}
                  saved={saved.has(product.id ?? '')}
                  hideAuthor={kind === 'author'}
                />
              </li>
            ))}
          </ProductGrid>
        )}
      </div>

      <Pagination page={page} pages={pages} onChange={goToPage} />
    </section>
  )
}
