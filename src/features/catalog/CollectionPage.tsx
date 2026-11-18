import { Library } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { useGetCollection } from '@/shared/api/generated/endpoints/collections/collections'
import { EmptyState } from '@/shared/components/EmptyState'
import { PageHeader } from '@/shared/components/PageHeader'
import { ProductGrid } from '@/shared/domain/product/ProductGrid'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { CatalogProductCard } from './CatalogProductCard'
import { useWishlistedIds } from './useWishlist'

/** T8 · `/collections/:slug`: the collection's image and text, then its products in its own order. */
export function CollectionPage() {
  const { slug = '' } = useParams()
  const collection = useGetCollection(slug)
  // A banner that does not load is dropped: an empty box under the title says nothing.
  const [brokenImage, setBrokenImage] = useState<string>()
  const products = collection.data?.products ?? []
  const saved = useWishlistedIds(products.flatMap((product) => (product.id ? [product.id] : [])))

  if (isApiError(collection.error) && collection.error.status === 404) return <NotFoundPage />

  if (collection.isError) {
    return (
      <div className="pt-8">
        <Alert
          tone="error"
          action={
            <Button size="sm" variant="secondary" onClick={() => void collection.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(collection.error, { intent: 'load' })}
        </Alert>
      </div>
    )
  }

  if (collection.isPending) {
    return (
      <div className="pt-8" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-4 h-9 w-72" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        <div className="mt-8">
          <ProductGrid label="Cargando resultados" loading>
            {Array.from({ length: 8 }, (_, index) => (
              <li key={index}>
                <Skeleton className="aspect-[2/3] w-full" />
              </li>
            ))}
          </ProductGrid>
        </div>
      </div>
    )
  }

  const { title = '', description, imageUrl } = collection.data
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Inicio', to: '/' }, { label: title }]}
        title={title}
        subtitle={
          description ? (
            <span className="block max-w-2xl text-pretty">{description}</span>
          ) : undefined
        }
      />
      {imageUrl && imageUrl !== brokenImage && (
        <img
          src={imageUrl}
          alt=""
          onError={() => setBrokenImage(imageUrl)}
          className="mt-6 aspect-[3/1] w-full rounded-2xl object-cover shadow-border"
        />
      )}
      <div className="mt-8">
        {products.length === 0 ? (
          <EmptyState icon={Library} title="Esta colección todavía no tiene títulos">
            Vuelve pronto: estamos preparando la selección.
          </EmptyState>
        ) : (
          <ProductGrid label={`Títulos de ${title}`}>
            {products.map((product) => (
              <li key={product.id}>
                <CatalogProductCard product={product} saved={saved.has(product.id ?? '')} />
              </li>
            ))}
          </ProductGrid>
        )}
      </div>
    </>
  )
}
