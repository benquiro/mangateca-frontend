import { useMemo } from 'react'

import { useListRelatedProducts } from '@/shared/api/generated/endpoints/products/products'
import type { ProductSummaryResponse } from '@/shared/api/generated/model'
import {
  ProductCarouselSection,
  ProductSlide,
} from '@/shared/domain/product/ProductCarouselSection'

import { CatalogProductCard } from './CatalogProductCard'
import { readRecentlyViewed } from './recently-viewed'
import { useSeriesVolumes } from './useSeriesVolumes'
import { useWishlistedIds } from './useWishlist'

/** Slides of cards with their hearts: one wishlist request for the whole row. */
export function Slides({
  products,
  currentId,
}: {
  products: ProductSummaryResponse[]
  currentId?: string
}) {
  const saved = useWishlistedIds(products.flatMap((product) => (product.id ? [product.id] : [])))
  return products.map((product) => (
    <ProductSlide key={product.id} current={product.id === currentId}>
      <CatalogProductCard product={product} saved={saved.has(product.id ?? '')} />
    </ProductSlide>
  ))
}

/** "Volúmenes de X": the other volumes of the series, starting on this one. Hidden if it fails or is empty. */
export function VolumesRow({
  seriesId,
  seriesName,
  currentId,
}: {
  seriesId: string
  seriesName: string
  currentId: string
}) {
  const products = useSeriesVolumes(seriesId).data?.content ?? []
  if (products.length === 0) return null
  return (
    <ProductCarouselSection
      eyebrow="Sigue leyendo"
      title={`Volúmenes de ${seriesName}`}
      link={{ label: 'Ver la serie', to: `/series/${seriesId}` }}
    >
      <Slides products={products} currentId={currentId} />
    </ProductCarouselSection>
  )
}

/** "También te puede gustar". Hidden if it fails or is empty: the page works without it. */
export function RelatedRow({ productId }: { productId: string }) {
  const products = useListRelatedProducts(productId).data ?? []
  if (products.length === 0) return null
  return (
    <ProductCarouselSection eyebrow="Para ti" title="También te puede gustar">
      <Slides products={products} />
    </ProductCarouselSection>
  )
}

/** "Vistos recientemente", read from this browser; the product being read (if any) is left out. */
export function RecentRow({ productId }: { productId?: string }) {
  const products = useMemo(
    () => readRecentlyViewed().filter((product) => product.id !== productId),
    [productId],
  )
  if (products.length === 0) return null
  return (
    <ProductCarouselSection eyebrow="Tu historial" title="Vistos recientemente">
      <Slides products={products} />
    </ProductCarouselSection>
  )
}
