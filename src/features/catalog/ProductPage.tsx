import { useEffect, useState } from 'react'
import { useParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { useGetProduct } from '@/shared/api/generated/endpoints/products/products'
import { ContactDialog } from '@/shared/domain/contact/ContactDialog'
import { Alert } from '@/shared/ui/alert'
import { Breadcrumb, type BreadcrumbItem } from '@/shared/ui/breadcrumb'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { ProductGallery } from './ProductGallery'
import { ProductDetails, ProductHeader, Synopsis } from './ProductInfo'
import { TYPE_LABELS } from './product-types'
import { RecentRow, RelatedRow, VolumesRow } from './ProductRows'
import { rememberProduct } from './recently-viewed'
import { PurchaseBox } from './PurchaseBox'
import { ReviewsSection } from './ReviewsSection'
import { useSeriesVolumes } from './useSeriesVolumes'

function ProductSkeleton() {
  return (
    <div className="pt-6" aria-busy="true">
      <Skeleton className="h-4 w-64" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)_19rem]">
        <Skeleton className="aspect-[2/3] w-full" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="mt-8 h-24 w-full" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  )
}

/** T9 · `/products/:id`: gallery, data, purchase box, reviews and the rows of other titles. */
export function ProductPage() {
  const { id = '' } = useParams()
  const query = useGetProduct(id)
  const product = query.data
  const seriesId = product?.series?.id
  const volumes = useSeriesVolumes(seriesId)
  const [contactOpen, setContactOpen] = useState(false)

  useEffect(() => {
    if (product) rememberProduct(product)
  }, [product])

  if (isApiError(query.error) && query.error.status === 404) return <NotFoundPage />
  if (query.isError) {
    return (
      <div className="pt-8">
        <Alert
          tone="error"
          action={
            <Button size="sm" variant="secondary" onClick={() => void query.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(query.error, { intent: 'load' })}
        </Alert>
      </div>
    )
  }
  if (!product) return <ProductSkeleton />

  const title = product.title ?? ''
  const type = product.type ? TYPE_LABELS[product.type] : undefined
  const breadcrumb: BreadcrumbItem[] = [
    { label: 'Inicio', to: '/' },
    ...(type ? [{ label: type.label, to: type.to }] : []),
    ...(product.series?.id
      ? [{ label: product.series.name ?? '', to: `/series/${product.series.id}` }]
      : []),
    { label: title },
  ]

  return (
    <>
      <div className="pt-6">
        <Breadcrumb items={breadcrumb} />
      </div>
      {/* Below `lg` the purchase box follows the title (guide, "Ficha y carrito en móvil"); from
          `lg` it is the sticky third column spanning both rows. */}
      <div className="mt-6 grid items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)_19rem] lg:grid-rows-[auto_1fr] lg:gap-y-0">
        <div className="lg:row-span-2">
          <ProductGallery title={title} coverUrl={product.coverUrl} images={product.images ?? []} />
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <ProductHeader product={product} volumeCount={volumes.data?.page?.totalElements} />
        </div>
        <div className="lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:self-stretch">
          <div className="lg:sticky lg:top-6">
            <PurchaseBox product={product} />
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="mt-4 block w-full rounded-sm text-center text-[0.8125rem] font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              ¿Tienes una pregunta sobre este producto?
            </button>
          </div>
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-start-2 [&>:first-child]:mt-0 lg:[&>:first-child]:mt-8">
          {product.synopsis && <Synopsis text={product.synopsis} />}
          <ProductDetails product={product} />
        </div>
      </div>

      {product.series?.id && (
        <VolumesRow
          seriesId={product.series.id}
          seriesName={product.series.name ?? ''}
          currentId={id}
        />
      )}
      <ReviewsSection productId={id} rating={product.rating ?? {}} />
      <RelatedRow productId={id} />
      <RecentRow productId={id} />

      {contactOpen && (
        <ContactDialog
          context={{ kind: 'product', productId: id, title, coverUrl: product.coverUrl }}
          onClose={() => setContactOpen(false)}
        />
      )}
    </>
  )
}
