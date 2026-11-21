import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  getListSeriesVolumesQueryKey,
  listSeriesVolumes,
  useGetSeries,
  useListSeriesVolumes,
} from '@/shared/api/generated/endpoints/series/series'
import type { NextVolumeResponse, SeriesResponse } from '@/shared/api/generated/model'
import { ClampedText } from '@/shared/components/ClampedText'
import { Eyebrow } from '@/shared/components/Eyebrow'
import { SortSelect } from '@/shared/components/SortSelect'
import { NotifyButton } from '@/features/cart'
import { ProductBadge } from '@/shared/domain/product/ProductBadge'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { ProductGrid } from '@/shared/domain/product/ProductGrid'
import { Alert } from '@/shared/ui/alert'
import { Breadcrumb } from '@/shared/ui/breadcrumb'
import { Button, buttonVariants } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { Switch } from '@/shared/ui/switch'

import { CatalogProductCard } from '../CatalogProductCard'
import { useWishlistedIds } from '../useWishlist'
import { countLabel, shortDate, unitsOf } from './series'
import { SeriesStack } from './SeriesStack'

/** Volumes per load (guide: 18, then "Ver 18 tomos más"). */
const PER_LOAD = 18

const ORDERS = [
  { value: 'volumeNumber,asc', label: 'Del primero al último' },
  { value: 'volumeNumber,desc', label: 'Del último al primero' },
] as const

const link = 'font-semibold text-foreground underline-offset-4 hover:underline'
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** T11 · `/series/:id`: the series header, then its volumes by number. */
export function SeriesPage() {
  const { id = '' } = useParams()
  const series = useGetSeries(id)

  if (isApiError(series.error) && series.error.status === 404) return <NotFoundPage />
  if (series.isError) {
    return (
      <div className="pt-8">
        <Alert
          tone="error"
          action={
            <Button size="sm" variant="secondary" onClick={() => void series.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(series.error, { intent: 'load' })}
        </Alert>
      </div>
    )
  }
  if (series.isPending) {
    return (
      <div className="pt-8" aria-busy="true">
        <Skeleton className="h-4 w-48" />
        <div className="mt-8 grid gap-8 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-12">
          <Skeleton className="aspect-[2/3] w-40 sm:w-[76%]" />
          <div>
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-3 h-10 w-72 max-w-full" />
            <Skeleton className="mt-5 h-16 w-full max-w-2xl" />
          </div>
        </div>
      </div>
    )
  }
  return <SeriesView series={series.data} />
}

function SeriesView({ series }: { series: SeriesResponse }) {
  const id = series.id ?? ''
  const name = series.name ?? ''
  const units = unitsOf(series.type)
  const genre = series.genres?.[0]?.name
  const authors = series.authors ?? []
  const first = useListSeriesVolumes(id, { size: 1, sort: 'volumeNumber,asc' })
  const last = useListSeriesVolumes(id, { size: 1, sort: 'volumeNumber,desc' })
  const firstId = first.data?.content?.[0]?.id
  const lastId = last.data?.content?.[0]?.id

  return (
    <>
      <div className="pt-8">
        <Breadcrumb
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Series', to: '/series' },
            { label: name },
          ]}
        />
      </div>

      <section
        aria-labelledby="series-title"
        className="mt-8 grid items-start gap-8 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-12"
      >
        <div className="w-40 pe-6 sm:w-auto">
          <SeriesStack coverUrl={series.coverUrl} />
        </div>
        <div className="max-w-2xl min-w-0">
          {(units.label || genre) && (
            <Eyebrow>{[units.label, genre].filter(Boolean).join(' · ')}</Eyebrow>
          )}
          <h1 id="series-title" className="mt-2 text-4xl font-extrabold tracking-tight">
            {name}
          </h1>
          {(authors.length > 0 || series.publisher) && (
            <p className="mt-2 text-sm text-muted-foreground">
              {authors.length > 0 && (
                <>
                  De{' '}
                  {authors.map((author, index) => (
                    <span key={author.id}>
                      {index > 0 && ', '}
                      <Link to={`/authors/${author.id}`} className={link}>
                        {author.name}
                      </Link>
                    </span>
                  ))}
                </>
              )}
              {authors.length > 0 && series.publisher && ' · '}
              {series.publisher && (
                <>
                  Edición de{' '}
                  <Link to={`/publishers/${series.publisher.id}`} className={link}>
                    {series.publisher.name}
                  </Link>
                </>
              )}
            </p>
          )}
          {series.description && (
            <div className="mt-5">
              <ClampedText text={series.description} lines={3} />
            </div>
          )}
          <dl className="mt-6 flex gap-10 text-sm">
            <div>
              <dt className="text-muted-foreground">Publicados</dt>
              <dd className="mt-0.5 font-bold tabular-nums">{countLabel(series)}</dd>
            </div>
            {series.nextVolume && (
              <div>
                <dt className="text-muted-foreground">Próximo</dt>
                <dd className="mt-0.5 font-bold">
                  {capitalize(units.one)} {series.nextVolume.volumeNumber}, el{' '}
                  {shortDate(series.nextVolume.publicationDate ?? '')}
                </dd>
              </div>
            )}
          </dl>
          {firstId && (
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Link to={`/products/${firstId}`} className={buttonVariants()}>
                Empezar por el {units.one} 1
              </Link>
              {lastId && lastId !== firstId && (
                <Link
                  to={`/products/${lastId}`}
                  className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
                >
                  Ver el último {units.one}
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      <Volumes seriesId={id} many={units.many} one={units.one} nextVolume={series.nextVolume} />
    </>
  )
}

/** The announced volume: it is not in the list (only published ones are), so it gets its own card. */
function UpcomingVolumeCard({
  next,
  one,
  saved,
}: {
  next: NextVolumeResponse & { productId: string }
  one: string
  saved: boolean
}) {
  const { pathname, search } = useLocation()
  const name = `${capitalize(one)} ${next.volumeNumber}`
  return (
    <li>
      <Link
        to={`/products/${next.productId}`}
        className="block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <div className="relative">
          <ProductCover className="w-full" />
          <span className="absolute start-2.5 bottom-2.5">
            <ProductBadge kind="upcoming" />
          </span>
        </div>
        <h3 className="mt-3 line-clamp-1 text-sm font-semibold">{name}</h3>
      </Link>
      <p className="mt-0.5 text-[0.8125rem] font-semibold text-brand-ink">
        Sale el {shortDate(next.publicationDate ?? '')}
      </p>
      <div className="mt-3">
        <NotifyButton
          appearance="button"
          productId={next.productId}
          name={name}
          returnTo={pathname + search}
          alreadyNotified={saved}
        />
      </div>
    </li>
  )
}

function Volumes({
  seriesId,
  many,
  one,
  nextVolume,
}: {
  seriesId: string
  many: string
  one: string
  nextVolume?: NextVolumeResponse | null
}) {
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [sort, setSort] = useState<string>(ORDERS[0].value)
  const titleId = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const params = { size: PER_LOAD, sort, available: onlyAvailable || undefined }
  const volumes = useInfiniteQuery({
    queryKey: [...getListSeriesVolumesQueryKey(seriesId, params), 'infinite'],
    queryFn: ({ pageParam, signal }) =>
      listSeriesVolumes(seriesId, { ...params, page: pageParam }, { signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const page = lastPage.page?.number ?? 0
      return page + 1 < (lastPage.page?.totalPages ?? 0) ? page + 1 : undefined
    },
  })
  const items = volumes.data?.pages.flatMap((page) => page.content ?? []) ?? []
  const total = volumes.data?.pages[0]?.page?.totalElements ?? 0
  const rest = Math.min(PER_LOAD, total - items.length)
  const upcoming = nextVolume?.productId
    ? { ...nextVolume, productId: nextVolume.productId }
    : undefined
  const saved = useWishlistedIds([
    ...items.flatMap((item) => (item.id ? [item.id] : [])),
    ...(upcoming ? [upcoming.productId] : []),
  ])
  // "Solo disponibles" hides it. In ascending order it closes the list, once the last volume is
  // loaded; in descending order it opens it.
  const descending = sort === 'volumeNumber,desc'
  const card =
    upcoming && !onlyAvailable ? (
      <UpcomingVolumeCard
        key="upcoming"
        next={upcoming}
        one={one}
        saved={saved.has(upcoming.productId)}
      />
    ) : null

  // The announced volume opens the list in descending order: it shifts the focus target by one.
  const before = descending && card ? 1 : 0
  // Keyboard users continue from the first new volume, once it is on screen.
  const focusAt = useRef<number>(undefined)
  useEffect(() => {
    const index = focusAt.current
    if (index === undefined || items.length <= index) return
    focusAt.current = undefined
    listRef.current?.children[index + before]?.querySelector<HTMLElement>('a')?.focus()
  }, [items.length, before])

  function loadMore() {
    focusAt.current = items.length
    void volumes.fetchNextPage()
  }

  return (
    <section aria-labelledby={titleId} className="mt-16">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b pb-4">
        <h2 id={titleId} className="text-xl font-bold">
          {capitalize(many)}
        </h2>
        <Switch
          label="Solo disponibles"
          className="ms-auto"
          checked={onlyAvailable}
          onChange={(event) => setOnlyAvailable(event.target.checked)}
        />
        <SortSelect label="Orden" value={sort} options={ORDERS} onChange={setSort} />
      </div>

      <div className="mt-8">
        {volumes.isPending ? (
          <ProductGrid cols={6} label="Cargando resultados" loading>
            {Array.from({ length: 6 }, (_, index) => (
              <li key={index}>
                <Skeleton className="aspect-[2/3] w-full" />
                <Skeleton className="mt-3 h-4 w-3/4" />
              </li>
            ))}
          </ProductGrid>
        ) : volumes.isError ? (
          <Alert
            tone="error"
            action={
              <Button size="sm" variant="secondary" onClick={() => void volumes.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(volumes.error, { intent: 'load' })}
          </Alert>
        ) : items.length === 0 && !card ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No hay {many} disponibles en este momento.
          </p>
        ) : (
          <ul
            ref={listRef}
            role="list"
            className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-6"
          >
            {descending && card}
            {items.map((product) => (
              <li key={product.id}>
                <CatalogProductCard
                  product={product}
                  saved={saved.has(product.id ?? '')}
                  hideAuthor
                />
              </li>
            ))}
            {!descending && !volumes.hasNextPage && card}
          </ul>
        )}
      </div>

      {volumes.hasNextPage && rest > 0 && (
        <div className="mt-12 flex justify-center">
          <Button variant="secondary" onClick={loadMore} disabled={volumes.isFetchingNextPage}>
            Ver {rest} {many} más
          </Button>
        </div>
      )}
    </section>
  )
}
