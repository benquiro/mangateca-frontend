import { useQueryClient } from '@tanstack/react-query'
import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  getAdminGetProductQueryKey,
  getAdminListProductsQueryKey,
  useAdminChangeProductStatus,
  useAdminDeleteProduct,
  useAdminGetProduct,
} from '@/shared/api/generated/endpoints/admin-products/admin-products'
import { useGetStock } from '@/shared/api/generated/endpoints/admin-stock/admin-stock'
import { useListProductOffers } from '@/shared/api/generated/endpoints/admin-offers/admin-offers'
import type { AdminProductStatusRequestStatus } from '@/shared/api/generated/model'
import { BackLink } from '@/shared/components/BackLink'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { Tabs } from '@/shared/components/Tabs'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { useToast } from '@/shared/hooks/useToast'
import { formatDate, formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { ProductForm } from './ProductForm'
import { StaleVersionNotice } from './StaleVersionNotice'
import { StockTab } from './StockTab'
import { pickOffer } from './productSchema'
import { StatusPill } from './StatusPill'

type TabValue = 'data' | 'stock'

type Confirming = 'withdraw' | 'delete' | null

/** A3 · Producto (`/admin/products/:id`): header, actions by status and the tabs. */
export function ProductDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toasts = useToast()
  const query = useAdminGetProduct(id)
  const offers = useListProductOffers(id)
  const stock = useGetStock(id)
  const changeStatus = useAdminChangeProductStatus()
  const deleteProduct = useAdminDeleteProduct()

  // The Inventory links here with `?tab=stock`; the tabs themselves do not touch the URL.
  const [params] = useSearchParams()
  const [tab, setTab] = useState<TabValue>(params.get('tab') === 'stock' ? 'stock' : 'data')
  // Unsaved edits in the form hold back Publicar, Retirar and the tabs until they are saved or discarded.
  const [dirty, setDirty] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [confirming, setConfirming] = useState<Confirming>(null)
  const [dialogError, setDialogError] = useState<string>()
  // `stale`: someone else saved first. `message`: any other failure, shown above the page.
  const [problem, setProblem] = useState<{ stale: boolean; message?: string }>()

  if (isApiError(query.error) && query.error.status === 404) return <NotFoundPage />

  const product = query.data
  const name = product ? `${product.title ?? ''} ${product.volumeNumber ?? ''}`.trim() : ''

  const stockQuantity = stock.data?.quantity
  const tabs = [
    { value: 'data', label: 'Datos' },
    {
      value: 'stock',
      label: (
        <>
          Stock
          {stockQuantity !== undefined && (
            <>
              {' '}
              <span
                className={cn(
                  'rounded-full bg-muted px-1.5 text-xs font-bold tabular-nums',
                  stockQuantity === 0 && 'text-inline-error',
                )}
              >
                {formatNumber(stockQuantity)}
              </span>
            </>
          )}
        </>
      ),
    },
  ] as const

  const closeDialog = () => {
    setConfirming(null)
    setDialogError(undefined)
  }

  function fail(error: unknown) {
    const type = isApiError(error) ? error.type : null
    if (type === 'stale-version') {
      closeDialog()
      setProblem({ stale: true })
    } else if (type === 'status-transition-not-allowed') {
      closeDialog()
      setProblem({ stale: false, message: toUserMessage(error) })
      void query.refetch()
    } else if (confirming) {
      setDialogError(toUserMessage(error))
    } else {
      setProblem({ stale: false, message: toUserMessage(error) })
    }
  }

  function setStatus(status: AdminProductStatusRequestStatus, done: string) {
    if (!product) return
    setProblem(undefined)
    changeStatus.mutate(
      { id, data: { status, version: product.version ?? 0 } },
      {
        onSuccess: (data) => {
          queryClient.setQueryData(getAdminGetProductQueryKey(id), data)
          void queryClient.invalidateQueries({ queryKey: getAdminListProductsQueryKey() })
          closeDialog()
          toasts.message(done)
        },
        onError: fail,
      },
    )
  }

  function remove() {
    if (!product) return
    deleteProduct.mutate(
      { id, params: { version: product.version ?? 0 } },
      {
        onSuccess: () => {
          queryClient.removeQueries({ queryKey: getAdminGetProductQueryKey(id) })
          void queryClient.invalidateQueries({ queryKey: getAdminListProductsQueryKey() })
          void navigate('/admin/products')
        },
        onError: fail,
      },
    )
  }

  function reload() {
    setProblem(undefined)
    setReloads((count) => count + 1)
    void query.refetch()
    void offers.refetch()
  }

  function selectTab(next: TabValue) {
    if (dirty && next !== tab)
      toasts.message('Guarda o descarta los cambios antes de cambiar de pestaña')
    else setTab(next)
  }

  return (
    <>
      <title>{`Mangateca · ${name || 'Producto'}`}</title>
      <BackLink to="/admin/products">Productos</BackLink>

      {query.isPending && <Skeleton className="mt-4 h-16 rounded-2xl" />}
      {query.isError && (
        <Alert
          tone="error"
          className="mt-4"
          action={
            <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(query.error, { intent: 'load' })}
        </Alert>
      )}

      {product && (
        <>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-center gap-4">
              <ProductCover coverUrl={product.coverUrl} size="thumb" className="w-12 shrink-0" />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight">
                    {name}
                  </h1>
                  <StatusPill status={product.status} />
                </div>
                <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                  Creado el {product.createdAt && formatDate(product.createdAt)}
                  {product.firstPublishedAt &&
                    ` · Publicado por primera vez el ${formatDate(product.firstPublishedAt)}`}
                  {product.updatedAt && ` · Modificado ${formatDate(product.updatedAt)}`}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {product.status === 'DRAFT' && (
                <>
                  <Button variant="ghost-destructive" onClick={() => setConfirming('delete')}>
                    Eliminar borrador
                  </Button>
                  <Button
                    className="px-5"
                    disabled={dirty}
                    busy={changeStatus.isPending}
                    busyLabel="Publicando…"
                    onClick={() =>
                      setStatus('PUBLISHED', `Publicamos ${name}. Ya se ve en la tienda`)
                    }
                  >
                    Publicar
                  </Button>
                </>
              )}
              {product.status === 'PUBLISHED' && (
                <>
                  <Button asChild variant="ghost">
                    <Link to={`/products/${product.id}`}>
                      Ver en la tienda
                      <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={dirty}
                    onClick={() => setConfirming('withdraw')}
                  >
                    Retirar de la tienda
                  </Button>
                </>
              )}
              {product.status === 'UNPUBLISHED' && (
                <Button
                  className="px-5"
                  disabled={dirty}
                  busy={changeStatus.isPending}
                  busyLabel="Publicando…"
                  onClick={() =>
                    setStatus('PUBLISHED', `Publicamos ${name}. Ya se ve en la tienda`)
                  }
                >
                  Volver a publicar
                </Button>
              )}
            </div>
          </div>

          {problem?.stale && <StaleVersionNotice className="mt-4" onReload={reload} />}
          {problem && !problem.stale && (
            <Alert tone="error" className="mt-4">
              {problem.message}
            </Alert>
          )}

          <Tabs
            className="mt-6"
            aria-label="Secciones del producto"
            idPrefix="product"
            tabs={tabs}
            value={tab}
            onValueChange={selectTab}
          >
            {tab === 'data' && offers.isPending && <Skeleton className="mt-6 h-96 rounded-2xl" />}
            {tab === 'data' && offers.isError && (
              <Alert
                tone="error"
                className="mt-6"
                action={
                  <Button variant="ghost" size="sm" onClick={() => void offers.refetch()}>
                    Reintentar
                  </Button>
                }
              >
                {toUserMessage(offers.error, { intent: 'load' })}
              </Alert>
            )}
            {tab === 'data' && offers.isSuccess && (
              <ProductForm
                key={`${product.version}:${reloads}`}
                product={product}
                offer={pickOffer(offers.data)}
                onDirtyChange={setDirty}
                onReload={reload}
              />
            )}
            {tab === 'stock' && <StockTab productId={id} />}
          </Tabs>
        </>
      )}

      {confirming === 'withdraw' && (
        <ConfirmDialog
          title={`¿Retirar ${name} de la tienda?`}
          description="Deja de verse en el catálogo, la búsqueda y su serie, como si no existiera. Los pedidos ya hechos no cambian. Puedes volver a publicarlo cuando quieras."
          confirmLabel="Retirar de la tienda"
          confirmVariant="secondary"
          busyLabel="Retirando…"
          busy={changeStatus.isPending}
          error={dialogError}
          onConfirm={() => setStatus('UNPUBLISHED', `Retiramos ${name} de la tienda`)}
          onClose={closeDialog}
        />
      )}
      {confirming === 'delete' && (
        <ConfirmDialog
          title="¿Eliminar este borrador?"
          description="Se borran también su stock y su historial. No se puede deshacer."
          confirmLabel="Eliminar borrador"
          busyLabel="Eliminando…"
          busy={deleteProduct.isPending}
          error={dialogError}
          onConfirm={remove}
          onClose={closeDialog}
        />
      )}
    </>
  )
}
