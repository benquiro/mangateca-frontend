import { useGetCollection } from '@/shared/api/generated/endpoints/collections/collections'
import { ProductCarouselSection } from '@/shared/domain/product/ProductCarouselSection'

import { Slides } from '../ProductRows'
import { COLLECTOR_SLUG } from './queries'

/** "Ediciones de coleccionista": the products of the collector collection, in its own order. */
export function CollectorRow() {
  const products = useGetCollection(COLLECTOR_SLUG).data?.products ?? []
  if (products.length === 0) return null
  return (
    <ProductCarouselSection
      eyebrow="Para tu estantería"
      title="Ediciones de coleccionista"
      link={{ label: 'Ver todas', to: `/collections/${COLLECTOR_SLUG}` }}
    >
      <Slides products={products} />
    </ProductCarouselSection>
  )
}
