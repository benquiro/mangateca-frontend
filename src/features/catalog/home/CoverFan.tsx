import { useListProducts } from '@/shared/api/generated/endpoints/products/products'
import type { ListProductsParams } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { cn } from '@/shared/lib/utils'

/** Three covers fanned out at the corner of a tile; on hover (`group` parent) they open wider. */
const SIZES = {
  md: {
    box: 'end-14 w-24',
    cover: 'w-24',
    pose: ['-translate-x-3.5 -rotate-[9deg]', '-translate-y-2', 'translate-x-3.5 rotate-[9deg]'],
  },
  sm: {
    box: 'end-10 w-20',
    cover: 'w-20',
    pose: ['-translate-x-2.5 -rotate-[8deg]', '-translate-y-1.5', 'translate-x-2.5 rotate-[8deg]'],
  },
} as const

const HOVER = [
  'motion-safe:group-hover:-translate-x-[18px] motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:-rotate-[14deg]',
  'motion-safe:group-hover:-translate-y-3 motion-safe:group-hover:rotate-0',
  'motion-safe:group-hover:translate-x-[18px] motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:rotate-[14deg]',
]
const STACK = ['z-[1]', 'z-[3]', 'z-[2]']

/**
 * Decorative covers of the best sellers of a type or genre (`filters`). If the request fails or
 * comes back empty the tile just goes without them: they say nothing the title does not.
 */
export function CoverFan({
  filters,
  size,
}: {
  filters: Pick<ListProductsParams, 'type' | 'genreId'>
  size: keyof typeof SIZES
}) {
  const products = useListProducts({ ...filters, sort: 'bestSelling', size: 3 }).data?.content ?? []
  const { box, cover, pose } = SIZES[size]
  if (products.length === 0) return null
  return (
    <div aria-hidden="true" className={cn('absolute -bottom-6 hidden sm:block', box)}>
      {products.slice(0, 3).map((product, index) => (
        <ProductCover
          key={product.id}
          coverUrl={product.coverUrl}
          className={cn(
            'absolute bottom-0 shadow-lift transition-[translate,rotate] duration-[400ms] ease-out-soft',
            cover,
            pose[index],
            STACK[index],
            HOVER[index],
          )}
        />
      ))}
    </div>
  )
}
