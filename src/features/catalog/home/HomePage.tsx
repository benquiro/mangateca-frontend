import { NewsletterSection } from '@/shared/domain/newsletter/NewsletterSection'
import { ProductCarouselSection } from '@/shared/domain/product/ProductCarouselSection'

import { useGetCollection } from '@/shared/api/generated/endpoints/collections/collections'
import { RecentRow, Slides } from '../ProductRows'
import { GenreTiles } from './GenreTiles'
import { HeroSection } from './HeroSection'
import { PromoPair } from './PromoPair'
import { COLLECTOR_SLUG } from './queries'
import { NewReleasesRow, ProductsRow, TopTenRow } from './ProductsRow'
import { TypeTiles } from './TypeTiles'
import { UpcomingSection } from './UpcomingSection'

/** "Ediciones de coleccionista": the products of the collector collection, in its own order. */
function CollectorRow() {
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

/**
 * T1 · `/`. Every section asks for its own data and hides itself if that fails or comes back
 * empty, so one broken query never takes the rest of the page down.
 */
export function HomePage() {
  return (
    <>
      <h1 className="sr-only">Mangateca: manga, cómics y libros en español</h1>
      <HeroSection />
      <TypeTiles />
      <NewReleasesRow />
      <TopTenRow />
      <ProductsRow
        eyebrow="Precio rebajado"
        title="Ofertas"
        link={{ label: 'Ver todas', to: '/deals' }}
        params={{ onSale: true }}
      />
      <PromoPair />
      <GenreTiles />
      <CollectorRow />
      <ProductsRow
        eyebrow="Lo que más gusta"
        title="Mejor valorados"
        link={{ label: 'Ver todos', to: '/catalog?sort=rating' }}
        params={{ sort: 'rating' }}
      />
      <UpcomingSection />
      <RecentRow />
      <NewsletterSection />
    </>
  )
}
