import { keepPreviousData } from '@tanstack/react-query'
import { BookOpen, ChevronRight, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { useAdminListPublishers } from '@/shared/api/generated/endpoints/admin-classifications/admin-classifications'
import { useAdminListProducts } from '@/shared/api/generated/endpoints/admin-products/admin-products'
import type {
  AdminListProductsParams,
  AdminProductSummaryResponse,
} from '@/shared/api/generated/model'
import { EmptyState } from '@/shared/components/EmptyState'
import { SortableHeader } from '@/shared/components/SortableHeader'
import { TablePagination } from '@/shared/components/TablePagination'
import { PriceTag } from '@/shared/domain/product/PriceTag'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { DEBOUNCE_MS } from '@/shared/hooks/useDebouncedValue'
import { formatNumber } from '@/shared/lib/format'
import { nextSort, sortDirection } from '@/shared/lib/sort'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/choice'
import { SearchInput } from '@/shared/components/SearchInput'
import { Select } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { StatusPill } from './StatusPill'

const PAGE_SIZE = 25
const FILTER_KEYS = ['status', 'q', 'type', 'publisherId', 'onSale'] as const

const STATUS_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'PUBLISHED', label: 'Publicados' },
  { value: 'DRAFT', label: 'Borradores' },
  { value: 'UNPUBLISHED', label: 'Retirados' },
] as const

const TYPES = { MANGA: 'Manga', COMIC: 'Cómic', LIBRO: 'Libro' } as const

const SORT_COLUMNS = {
  title: { label: 'Producto', labels: ['de la A a la Z', 'de la Z a la A'] },
  price: { label: 'Precio', labels: ['de menor a mayor', 'de mayor a menor'] },
  stock: { label: 'Stock', labels: ['de menor a mayor', 'de mayor a menor'] },
  status: { label: 'Estado', labels: ['borradores primero', 'retirados primero'] },
} as const

type SortKey = keyof typeof SORT_COLUMNS

const productName = (product: AdminProductSummaryResponse) =>
  `${product.title ?? ''} ${product.volumeNumber ?? ''}`.trim()

function StockCell({ quantity }: { quantity: number }) {
  if (quantity <= 0) return <span className="font-semibold text-inline-error">Agotado</span>
  return (
    <span className={cn('tabular-nums', quantity <= 5 && 'font-semibold text-inline-warning')}>
      {formatNumber(quantity)}
    </span>
  )
}

function ProductRow({ product }: { product: AdminProductSummaryResponse }) {
  const offer = product.offer
  return (
    <tr className="group relative transition-colors duration-150 hover:bg-muted">
      <td className="py-2.5 ps-5">
        <span className="flex items-center gap-3">
          <ProductCover coverUrl={product.coverUrl} size="thumb" className="w-8 shrink-0" />
          <span className="min-w-0">
            <Link
              to={`/admin/products/${product.id}`}
              className="block truncate font-semibold after:absolute after:inset-0 after:content-['']"
            >
              {productName(product)}
            </Link>
            <span className="block truncate text-xs text-muted-foreground">
              {(product.authors ?? []).map((author) => author.name).join(', ')}
            </span>
          </span>
        </span>
      </td>
      <td className="py-2.5 text-muted-foreground">{product.type && TYPES[product.type]}</td>
      <td className="py-2.5 text-muted-foreground">{product.publisher?.name}</td>
      <td className="py-2.5 text-end whitespace-nowrap">
        <PriceTag
          size="line"
          className="justify-end"
          price={offer?.salePrice ?? product.price ?? 0}
          previousPrice={offer?.previousPrice}
        />
      </td>
      <td className="py-2.5 text-end">
        <StockCell quantity={product.stockQuantity ?? 0} />
      </td>
      <td className="py-2.5 ps-8">
        <StatusPill status={product.status} />
      </td>
      <td className="py-2.5 pe-4 text-end text-muted-foreground">
        <ChevronRight
          aria-hidden="true"
          className="ms-auto size-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        />
      </td>
    </tr>
  )
}

const NewProductLink = () => (
  <Button asChild className="h-10 px-4">
    <Link to="/admin/products/new">
      <Plus aria-hidden="true" />
      Nuevo producto
    </Link>
  </Button>
)

/** A2 · Productos (`/admin/products`): filters, order and page live in the URL. */
export function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const q = params.get('q') ?? ''
  const type = params.get('type') ?? ''
  const publisherId = params.get('publisherId') ?? ''
  const onSale = params.get('onSale') === 'true'
  const sort = params.get('sort') ?? undefined
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filtered = FILTER_KEYS.some((key) => params.has(key))

  /** A new filter or order starts again from page one unless the patch sets the page. */
  const change = (patch: Record<string, string | undefined>) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined) next.delete(key)
        else next.set(key, value)
      }
      if (!('page' in patch)) next.delete('page')
      return next
    })

  // shortcut: the search box reads the URL only on mount; "back" does not refill it, upgrade with a controlled field if it matters.
  const [searchKey, setSearchKey] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const onSearch = (value: string) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => change({ q: value.trim() || undefined }), DEBOUNCE_MS)
  }
  const clearFilters = () => {
    clearTimeout(timer.current)
    setSearchKey((key) => key + 1)
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const key of [...FILTER_KEYS, 'page']) next.delete(key)
      return next
    })
  }

  const query: AdminListProductsParams = {
    size: PAGE_SIZE,
    ...(page > 1 && { page: page - 1 }),
    ...(sort && { sort }),
    ...(q && { q }),
    ...(type && { type: type as AdminListProductsParams['type'] }),
    ...(status && { status: status as AdminListProductsParams['status'] }),
    ...(publisherId && { publisherId }),
    ...(onSale && { onSale }),
  }
  const products = useAdminListProducts(query, { query: { placeholderData: keepPreviousData } })
  const publishers = useAdminListPublishers({ size: 100 })

  const total = products.data?.page?.totalElements
  const rows = products.data?.content ?? []
  const noProductsAtAll = total === 0 && !filtered

  const subtitle =
    total === undefined
      ? ''
      : total === 0
        ? filtered
          ? 'Sin resultados'
          : 'Sin productos'
        : `${formatNumber(total)} ${filtered ? (total === 1 ? 'resultado' : 'resultados') : 'productos'}`

  return (
    <>
      <title>Mangateca · Productos</title>
      <div className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-[1.75rem] font-extrabold tracking-tight">Productos</h1>
          <p aria-live="polite" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
            {subtitle}
          </p>
        </div>
        {!noProductsAtAll && <NewProductLink />}
      </div>

      {noProductsAtAll ? (
        <div className="mx-auto mt-10 max-w-sm">
          <EmptyState
            variant="page"
            icon={BookOpen}
            title="Aún no hay productos"
            action={<NewProductLink />}
          >
            Crea el primero. Queda como borrador hasta que lo publiques.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-6">
            <ToggleGroup
              variant="segmented"
              aria-label="Estado"
              options={STATUS_OPTIONS}
              value={status}
              onValueChange={(value) => change({ status: value || undefined })}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="w-80 max-w-full">
              <SearchInput
                key={searchKey}
                id="product-search"
                label="Buscar productos"
                placeholder="Título, autor, serie o ISBN"
                defaultValue={q}
                onChange={(event) => onSearch(event.target.value)}
              />
            </div>
            <label className="sr-only" htmlFor="product-type">
              Tipo
            </label>
            <Select
              id="product-type"
              value={type}
              onChange={(event) => change({ type: event.target.value || undefined })}
            >
              <option value="">Todos los tipos</option>
              {Object.entries(TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <label className="sr-only" htmlFor="product-publisher">
              Editorial
            </label>
            <Select
              id="product-publisher"
              value={publisherId}
              onChange={(event) => change({ publisherId: event.target.value || undefined })}
            >
              <option value="">Todas las editoriales</option>
              {(publishers.data?.content ?? []).map((publisher) => (
                <option key={publisher.id} value={publisher.id}>
                  {publisher.name}
                </option>
              ))}
            </Select>
            <Checkbox
              label="En oferta"
              // The prototype's `.chip-toggle`: a framed chip that gets a dark outline when on.
              className="h-9 gap-2 rounded-md bg-card px-3 text-[0.8125rem] font-semibold shadow-border has-checked:shadow-[0_0_0_1.5px_var(--foreground)]"
              checked={onSale}
              onChange={(event) => change({ onSale: event.target.checked ? 'true' : undefined })}
            />
            {filtered && (
              <button
                type="button"
                onClick={clearFilters}
                className="ms-1 rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          <section
            aria-label="Productos"
            aria-busy={products.isFetching || undefined}
            className="mt-4 overflow-hidden rounded-2xl bg-card surface"
          >
            {products.isPending && <Skeleton className="h-96 rounded-none" />}
            {products.isError && (
              <Alert
                tone="error"
                className="m-4"
                action={
                  <Button variant="ghost" size="sm" onClick={() => void products.refetch()}>
                    Reintentar
                  </Button>
                }
              >
                {toUserMessage(products.error, { intent: 'load' })}
              </Alert>
            )}
            {products.isSuccess &&
              (rows.length === 0 ? (
                <div className="px-6 py-20 text-center">
                  <h2 className="text-base font-bold">Ningún producto coincide</h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Prueba con otras palabras o quita algún filtro.
                  </p>
                  <Button variant="secondary" className="mt-5" onClick={clearFilters}>
                    Limpiar filtros
                  </Button>
                </div>
              ) : (
                <>
                  {/* Narrow screens scroll the table inside its card. `relative` keeps the rows' full-row links (absolute) inside it: otherwise they widen the page. */}
                  <div className="relative overflow-x-auto">
                    <table className="w-full text-[0.8125rem]">
                      <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                        <tr>
                          <SortHeader column="title" sort={sort} onSort={change} className="ps-5" />
                          <th scope="col" className="py-2.5 text-start font-semibold">
                            Tipo
                          </th>
                          <th scope="col" className="py-2.5 text-start font-semibold">
                            Editorial
                          </th>
                          <SortHeader column="price" sort={sort} onSort={change} align="end" />
                          <SortHeader column="stock" sort={sort} onSort={change} align="end" />
                          <SortHeader
                            column="status"
                            sort={sort}
                            onSort={change}
                            className="ps-8"
                          />
                          <th scope="col" className="w-12">
                            <span className="sr-only">Abrir</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {rows.map((product) => (
                          <ProductRow key={product.id} product={product} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <TablePagination
                    page={page}
                    pageSize={PAGE_SIZE}
                    total={total ?? 0}
                    onChange={(next) => change({ page: next > 1 ? String(next) : undefined })}
                  />
                </>
              ))}
          </section>
        </>
      )}
    </>
  )
}

function SortHeader({
  column,
  sort,
  onSort,
  align,
  className,
}: {
  column: SortKey
  sort: string | undefined
  onSort: (patch: Record<string, string | undefined>) => void
  align?: 'start' | 'end'
  className?: string
}) {
  const { label, labels } = SORT_COLUMNS[column]
  return (
    <SortableHeader
      label={label}
      direction={sortDirection(sort, column)}
      directionLabels={labels}
      align={align}
      className={className}
      onSort={() => onSort({ sort: nextSort(sort, column) })}
    />
  )
}
