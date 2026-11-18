import { Link } from 'react-router'

import { Carousel } from '@/shared/components/Carousel'
import { SectionHeader } from '@/shared/components/SectionHeader'
import { ProductCover } from '@/shared/domain/product/ProductCover'

import { HOME_ROW_SIZE, useHomeProducts } from './queries'
import { RowSkeleton } from './RowSkeleton'

/** "Los 10 más vendidos": big outlined numbers beside plain covers, as in the prototype. */
export function TopTenRow() {
  const { products, pending } = useHomeProducts({ sort: 'bestSelling', size: HOME_ROW_SIZE })
  if (pending) return <RowSkeleton />
  if (products.length === 0) return null
  return (
    <section className="mt-20 scroll-mt-6">
      <Carousel
        label="Los 10 más vendidos"
        listClassName="gap-2"
        headerClassName="mb-6"
        header={<SectionHeader eyebrow="Últimos 30 días" title="Los 10 más vendidos" />}
      >
        {products.map((product, index) => (
          <li key={product.id} className="product-card flex shrink-0 snap-start items-end pt-2">
            <span
              aria-hidden="true"
              className="-me-4 text-[8.5rem] leading-[0.78] font-extrabold tracking-tighter text-transparent select-none [-webkit-text-stroke:2px_var(--input)]"
            >
              {index + 1}
            </span>
            <Link
              to={`/products/${product.id}`}
              className="relative block w-32 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span className="sr-only">
                Número {index + 1}: {product.title}
              </span>
              <ProductCover
                coverUrl={product.coverUrl}
                className="product-card-cover w-full shadow-[0_1px_2px_oklch(0_0_0/0.08)]"
              />
            </Link>
          </li>
        ))}
      </Carousel>
    </section>
  )
}
