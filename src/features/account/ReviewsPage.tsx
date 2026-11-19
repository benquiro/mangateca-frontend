import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import {
  createReview,
  deleteMyReview,
  getListMyReviewsQueryKey,
  getListReviewableProductsQueryKey,
  updateMyReview,
  useListMyReviews,
  useListReviewableProducts,
} from '@/shared/api/generated/endpoints/my-reviews/my-reviews'
import type { MyReviewResponse, ReviewableProductResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { Stars } from '@/shared/domain/product/Stars'
import { ReviewDialog, type ReviewValues } from '@/shared/domain/review/ReviewDialog'
import { useToast } from '@/shared/hooks/useToast'
import { formatDate } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

// shortcut: one page of 100 each; a customer with more reviews sees the 100 most recent, add paging then.
const LIST_PARAMS = { size: 100 }

const ACTION = 'rounded-sm text-[0.8125rem] font-semibold underline-offset-4 hover:underline'

type Writing =
  { kind: 'new'; product: ReviewableProductResponse } | { kind: 'edit'; review: MyReviewResponse }

function PendingRow({
  product,
  onWrite,
}: {
  product: ReviewableProductResponse
  onWrite: () => void
}) {
  const to = `/products/${product.productId}`
  return (
    <li className="flex items-center gap-4 px-6 py-4">
      <Link to={to} tabIndex={-1} aria-hidden="true" className="w-10 shrink-0">
        <ProductCover coverUrl={product.coverUrl} size="thumb" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to={to}
          className="rounded-sm text-sm font-semibold underline-offset-4 hover:underline"
        >
          {product.title}
        </Link>
        {product.lastDeliveredAt && (
          <p className="text-[0.8125rem] text-muted-foreground">
            Recibido el {formatDate(product.lastDeliveredAt)}
          </p>
        )}
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={onWrite}
        aria-label={`Escribir reseña de ${product.title}`}
      >
        Escribir reseña
      </Button>
    </li>
  )
}

function ReviewRow({
  review,
  onEdit,
  onDelete,
}: {
  review: MyReviewResponse
  onEdit: () => void
  onDelete: () => void
}) {
  const to = `/products/${review.productId}`
  const hidden = review.status === 'HIDDEN'
  return (
    <li className="flex gap-5 px-6 py-6">
      {/* `MyReviewResponse` has no cover yet: the frame without a cover stands in (backend-pendiente.md). */}
      <Link to={to} tabIndex={-1} aria-hidden="true" className="w-14 shrink-0">
        <ProductCover dimmed={hidden} size="thumb" className="w-14" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-3">
          <Link to={to} className="rounded-sm text-sm font-bold underline-offset-4 hover:underline">
            {review.productTitle}
          </Link>
          {hidden && (
            <span className="inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-xs font-bold text-muted-foreground">
              Oculta
            </span>
          )}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] text-muted-foreground">
          <Stars value={review.rating ?? 0} size="sm" />
          {review.createdAt && <span>{formatDate(review.createdAt)}</span>}
          {review.editedAt && (
            <>
              <span aria-hidden="true">·</span>
              <span>Editada el {formatDate(review.editedAt)}</span>
            </>
          )}
        </p>
        {review.title && <h3 className="mt-3 text-[0.9375rem] font-bold">{review.title}</h3>}
        {review.comment && (
          <p
            className={`${review.title ? 'mt-1' : 'mt-3'} max-w-prose text-[0.9375rem] leading-relaxed text-pretty whitespace-pre-line text-foreground/85`}
          >
            {review.comment}
          </p>
        )}
        {hidden && (
          <div className="mt-4 rounded-xl bg-muted px-4 py-3 text-[0.8125rem]">
            <p className="font-semibold">
              Ocultamos esta reseña y no se muestra en la tienda. Motivo: {review.hiddenReason}
            </p>
            <p className="mt-0.5 text-pretty text-muted-foreground">
              Una reseña oculta no se puede editar. Si quieres, bórrala y escribe una nueva.
            </p>
          </div>
        )}
        <div className="mt-4 flex items-center gap-5">
          {!hidden && (
            <button
              type="button"
              className={`${ACTION} text-brand-ink`}
              aria-label={`Editar tu reseña de ${review.productTitle}`}
              onClick={onEdit}
            >
              Editar
            </button>
          )}
          <button
            type="button"
            className={`${ACTION} text-muted-foreground hover:text-foreground`}
            aria-label={`Borrar tu reseña de ${review.productTitle}`}
            onClick={onDelete}
          >
            Borrar
          </button>
        </div>
      </div>
    </li>
  )
}

function DeleteReviewDialog({
  review,
  onDeleted,
  onClose,
}: {
  review: MyReviewResponse
  onDeleted: () => Promise<void>
  onClose: () => void
}) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const onConfirm = async () => {
    setBusy(true)
    try {
      await deleteMyReview(review.id ?? '')
      await onDeleted()
      toast.message('Borramos tu reseña.')
    } catch (error) {
      toast.message(toUserMessage(error))
    }
    onClose()
  }
  return (
    <ConfirmDialog
      title={`¿Borrar tu reseña de ${review.productTitle}?`}
      description="Se borra para siempre. Si quieres, podrás escribir una nueva más adelante."
      confirmLabel="Borrar reseña"
      busyLabel="Borrando…"
      busy={busy}
      onConfirm={() => void onConfirm()}
      onClose={onClose}
    />
  )
}

/** T28 · `/account/reviews`: products to review and the customer's own reviews. */
export function ReviewsPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const pending = useListReviewableProducts(LIST_PARAMS)
  const mine = useListMyReviews(LIST_PARAMS)
  const [writing, setWriting] = useState<Writing | null>(null)
  const [deleting, setDeleting] = useState<MyReviewResponse | null>(null)
  const mineTitle = useRef<HTMLHeadingElement>(null)

  const toReview = pending.data?.content ?? []
  const reviews = mine.data?.content ?? []

  // "Escribir reseña" from the overview or an order arrives as `?write={productId}`.
  const linked = toReview.find((product) => product.productId === params.get('write'))
  const active: Writing | null = writing ?? (linked ? { kind: 'new', product: linked } : null)
  const closeDialog = () => {
    setWriting(null)
    if (params.has('write')) {
      setParams(
        (current) => {
          current.delete('write')
          return current
        },
        { replace: true },
      )
    }
  }

  const refresh = async (productId?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getListReviewableProductsQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getListMyReviewsQueryKey() }),
      // The product page shows the review and its summary.
      queryClient.invalidateQueries({
        predicate: (query) =>
          typeof query.queryKey[0] === 'string' &&
          query.queryKey[0].startsWith(`/api/v1/products/${productId}`),
      }),
    ])
  }

  const save = async (values: ReviewValues) => {
    if (!active) return
    if (active.kind === 'new') {
      const productId = active.product.productId ?? ''
      await createReview({ productId, ...values })
      await refresh(productId)
      toast.message(`Publicamos tu reseña de ${active.product.title}.`)
    } else {
      await updateMyReview(active.review.id ?? '', values)
      await refresh(active.review.productId)
      toast.message('Guardamos los cambios de tu reseña.')
    }
    closeDialog()
    mineTitle.current?.focus()
  }

  const loading = pending.isPending || mine.isPending
  const failed = pending.isError || mine.isError
  const nothing = !loading && !failed && toReview.length === 0 && reviews.length === 0

  return (
    <>
      <title>Mangateca · Mis reseñas</title>
      <h1 className="text-3xl font-extrabold tracking-tight">Mis reseñas</h1>

      <div className="mt-8 max-w-[48rem]" aria-busy={loading || undefined}>
        {loading && <Skeleton className="h-64 rounded-2xl" />}
        {failed && (
          <Alert
            tone="error"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void pending.refetch()
                  void mine.refetch()
                }}
              >
                Reintentar
              </Button>
            }
          >
            {toUserMessage(pending.error ?? mine.error, { intent: 'load' })}
          </Alert>
        )}
        {nothing && (
          <div className="rounded-2xl bg-card px-6 py-16 text-center surface">
            <h2 className="text-lg font-bold">Aún no tienes reseñas</h2>
            <p className="mt-1.5 text-sm text-pretty text-muted-foreground">
              Cuando recibas un pedido, podrás contar aquí qué te pareció.
            </p>
            <Button asChild className="mt-6">
              <Link to="/account/orders">Ver mis pedidos</Link>
            </Button>
          </div>
        )}
        {!loading && !failed && !nothing && (
          <div className="space-y-12">
            {toReview.length > 0 && (
              <section aria-labelledby="pending-title">
                <h2 id="pending-title" className="text-lg font-bold">
                  Pendientes de reseñar
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">Productos que ya recibiste.</p>
                <ul className="mt-4 divide-y overflow-hidden rounded-2xl bg-card surface">
                  {toReview.map((product) => (
                    <PendingRow
                      key={product.productId}
                      product={product}
                      onWrite={() => setWriting({ kind: 'new', product })}
                    />
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="mine-title">
              <div className="flex items-baseline gap-3">
                <h2
                  id="mine-title"
                  ref={mineTitle}
                  tabIndex={-1}
                  className="text-lg font-bold outline-none"
                >
                  Tus reseñas
                </h2>
                {reviews.length > 0 && (
                  <p className="text-sm text-muted-foreground tabular-nums">{reviews.length}</p>
                )}
              </div>
              {reviews.length > 0 ? (
                <ul className="mt-4 divide-y rounded-2xl bg-card surface">
                  {reviews.map((review) => (
                    <ReviewRow
                      key={review.id}
                      review={review}
                      onEdit={() => setWriting({ kind: 'edit', review })}
                      onDelete={() => setDeleting(review)}
                    />
                  ))}
                </ul>
              ) : (
                <div className="mt-4 rounded-2xl bg-card px-6 py-10 text-center text-sm text-muted-foreground surface">
                  Aún no escribiste ninguna reseña.
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {active && (
        <ReviewDialog
          product={
            active.kind === 'new'
              ? { title: active.product.title ?? '', coverUrl: active.product.coverUrl }
              : { title: active.review.productTitle ?? '' }
          }
          review={active.kind === 'edit' ? active.review : undefined}
          onSave={save}
          onClose={closeDialog}
        />
      )}
      {deleting && (
        <DeleteReviewDialog
          review={deleting}
          onDeleted={() => refresh(deleting.productId)}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
