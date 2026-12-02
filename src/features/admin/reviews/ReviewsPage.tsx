import { keepPreviousData } from '@tanstack/react-query'
import { Star } from 'lucide-react'
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { useAdminListProducts } from '@/shared/api/generated/endpoints/admin-products/admin-products'
import { useAdminListReviews } from '@/shared/api/generated/endpoints/admin-reviews/admin-reviews'
import type { AdminListReviewsStatus, AdminReviewResponse } from '@/shared/api/generated/model'
import { DataTable } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/EmptyState'
import { FilterBar } from '@/shared/components/FilterBar'
import { TablePagination } from '@/shared/components/TablePagination'
import { useToast } from '@/shared/hooks/useToast'
import { formatNumber, pluralize } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Select } from '@/shared/ui/select'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { HideReviewDialog } from './HideReviewDialog'
import { ReviewRow } from './ReviewRow'
import { useReviewActions } from './useReviewActions'

const PAGE_SIZE = 25
const FILTER_KEYS = ['status', 'rating', 'productId', 'userId'] as const
const RATINGS = [5, 4, 3, 2, 1]

/** A8 · Reseñas (`/admin/reviews`): filters and page live in the URL; the order is fixed (newest first). */
export function ReviewsPage() {
  const [params, setParams] = useSearchParams()
  const rawStatus = params.get('status')
  const status = rawStatus === 'VISIBLE' || rawStatus === 'HIDDEN' ? rawStatus : ''
  const rawRating = Number(params.get('rating'))
  const rating = RATINGS.includes(rawRating) ? rawRating : 0
  const productId = params.get('productId') ?? ''
  // Set by "Ver sus reseñas" on a user's page; it has no control of its own, "Limpiar filtros" removes it.
  const userId = params.get('userId') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filtered = Boolean(status || rating || productId || userId)

  const [hiding, setHiding] = useState<AdminReviewResponse>()
  // A refused "Mostrar" stays on screen until closed: a toast would vanish before it is read.
  const [showError, setShowError] = useState<string>()
  const title = useRef<HTMLHeadingElement>(null)
  const actions = useReviewActions()
  const toasts = useToast()

  // The button that opened an action is replaced by its opposite: the focus goes to the title.
  const focusTitle = () => setTimeout(() => title.current?.focus(), 0)

  /** A new filter starts again from page one unless the patch sets the page. */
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
  // The button that clears the filters disappears with them: the focus goes to the title.
  const clearFilters = () => {
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const key of [...FILTER_KEYS, 'page']) next.delete(key)
      return next
    })
    focusTitle()
  }

  const reviews = useAdminListReviews(
    {
      size: PAGE_SIZE,
      ...(page > 1 && { page: page - 1 }),
      ...(status && { status: status as AdminListReviewsStatus }),
      ...(rating && { rating }),
      ...(productId && { productId }),
      ...(userId && { userId }),
    },
    { query: { placeholderData: keepPreviousData } },
  )
  const hiddenTotal = useAdminListReviews({ status: 'HIDDEN', size: 1 }).data?.page?.totalElements
  // shortcut: the product filter lists the first 100 products by title; upgrade to a search when the catalog passes 100.
  const products = useAdminListProducts({ size: 100, sort: 'title' }).data?.content ?? []

  const rows = reviews.data?.content ?? []
  const total = reviews.data?.page?.totalElements
  const noReviewsAtAll = total === 0 && !filtered

  const subtitle =
    total === undefined
      ? ''
      : total === 0
        ? 'Sin reseñas'
        : filtered
          ? `${formatNumber(total)} ${total === 1 ? 'resultado' : 'resultados'}`
          : `${formatNumber(total)} reseñas${hiddenTotal ? ` · ${pluralize(hiddenTotal, 'oculta', 'ocultas')}` : ''}`

  // The filtered product is always an option, even past the first 100, named from its reviews.
  const filteredTitle = rows.find((review) => review.productId === productId)?.productTitle
  const productOptions =
    productId && !products.some((product) => product.id === productId)
      ? [...products, { id: productId, title: filteredTitle ?? productId }]
      : products

  async function show(review: AdminReviewResponse) {
    setShowError(undefined)
    try {
      await actions.show(review)
      toasts.message('La reseña vuelve a verse en la tienda')
      focusTitle()
    } catch (error) {
      setShowError(toUserMessage(error, { audience: 'admin' }))
    }
  }

  return (
    <>
      <title>Mangateca · Reseñas</title>
      <h1
        ref={title}
        tabIndex={-1}
        className="text-[1.75rem] font-extrabold tracking-tight outline-none"
      >
        Reseñas
      </h1>
      <p role="status" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
        {subtitle}
      </p>

      {noReviewsAtAll ? (
        <div className="mx-auto mt-10 max-w-sm">
          <EmptyState variant="page" icon={Star} title="Aún no hay reseñas">
            Cuando los clientes opinen sobre lo que compraron, sus reseñas aparecerán aquí.
          </EmptyState>
        </div>
      ) : (
        <>
          <FilterBar filtered={filtered} onClear={clearFilters}>
            <ToggleGroup
              variant="segmented"
              aria-label="Estado"
              options={[
                { value: '', label: 'Todas' },
                { value: 'VISIBLE', label: 'Visibles' },
                { value: 'HIDDEN', label: 'Ocultas' },
              ]}
              value={status}
              onValueChange={(value) => change({ status: value || undefined })}
            />
            <label className="sr-only" htmlFor="review-rating">
              Estrellas
            </label>
            <Select
              id="review-rating"
              value={rating ? String(rating) : ''}
              onChange={(event) => change({ rating: event.target.value || undefined })}
            >
              <option value="">Todas las estrellas</option>
              {RATINGS.map((n) => (
                <option key={n} value={n}>
                  {pluralize(n, 'estrella', 'estrellas')}
                </option>
              ))}
            </Select>
            <label className="sr-only" htmlFor="review-product">
              Producto
            </label>
            <Select
              id="review-product"
              className="max-w-56"
              value={productId}
              onChange={(event) => change({ productId: event.target.value || undefined })}
            >
              <option value="">Todos los productos</option>
              {productOptions.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.title}
                </option>
              ))}
            </Select>
          </FilterBar>

          {showError && (
            <Alert
              tone="error"
              className="mt-4"
              action={
                <Button variant="ghost" size="sm" onClick={() => setShowError(undefined)}>
                  Cerrar
                </Button>
              }
            >
              {showError}
            </Alert>
          )}

          <DataTable
            label="Reseñas"
            query={reviews}
            isEmpty={rows.length === 0}
            noResults={{
              title: 'Ninguna reseña coincide',
              hint: 'Prueba con otras estrellas o quita algún filtro.',
              onClear: clearFilters,
            }}
            footer={
              <TablePagination
                page={page}
                pageSize={PAGE_SIZE}
                total={total ?? 0}
                onChange={(next) => change({ page: next > 1 ? String(next) : undefined })}
              />
            }
          >
            <ul role="list" className="divide-y">
              {rows.map((review) => (
                <ReviewRow
                  key={review.id}
                  review={review}
                  disabled={actions.busy}
                  onHide={() => setHiding(review)}
                  onShow={() => void show(review)}
                />
              ))}
            </ul>
          </DataTable>
        </>
      )}

      {hiding && (
        <HideReviewDialog
          review={hiding}
          onClose={(changed) => {
            setHiding(undefined)
            if (changed) focusTitle()
          }}
        />
      )}
    </>
  )
}
