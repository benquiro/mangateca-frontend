import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { useGetCollection } from '@/shared/api/generated/endpoints/collections/collections'
import { useListCollections } from '@/shared/api/generated/endpoints/collections/collections'
import type { CollectionSummaryResponse } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { IconButton } from '@/shared/ui/icon-button'
import { Skeleton } from '@/shared/ui/skeleton'

import { byPosition, HERO_SLIDES } from './queries'

const FAN = [
  'start-[8%] top-[14%] w-44 -rotate-[7deg]',
  'start-[32%] top-[2%] z-10 w-52',
  'start-[62%] top-[16%] w-44 rotate-[7deg]',
]

/** Up to three covers of the collection, fanned out. If the detail fails the art is just dropped. */
function SlideArt({ slug }: { slug: string }) {
  const covers = (useGetCollection(slug).data?.products ?? []).slice(0, FAN.length)
  return (
    <div className="relative hidden h-80 md:block" aria-hidden="true">
      {covers.map((product, index) => (
        <ProductCover
          key={product.id}
          coverUrl={product.coverUrl}
          className={cn('absolute drop-shadow-xl', FAN[index])}
        />
      ))}
    </div>
  )
}

function Slide({ collection }: { collection: CollectionSummaryResponse }) {
  return (
    <div className="grid min-h-[26rem] items-center gap-10 p-6 pb-24 md:grid-cols-[1.1fr_1fr] md:p-12 md:pb-20">
      <div className="max-w-xl">
        <p className="text-xs font-bold tracking-widest text-brand-ink uppercase">Colección</p>
        <h2 className="mt-4 text-3xl leading-[1.05] font-extrabold tracking-tight text-balance md:text-5xl">
          {collection.title}
        </h2>
        {collection.description && (
          <p className="mt-5 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
            {collection.description}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <Link to={`/collections/${collection.slug}`}>Ver la colección</Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link to="/catalog">Explorar el catálogo</Link>
          </Button>
        </div>
      </div>
      <SlideArt slug={collection.slug ?? ''} />
    </div>
  )
}

/**
 * Main block: the first collections (by `position`) one at a time, with dots and arrows. It never
 * advances by itself. If the collections fail or there are none, the block is not drawn.
 */
export function HeroSection() {
  const collections = useListCollections({ size: 20 })
  const [index, setIndex] = useState(0)

  if (collections.isPending) {
    return <Skeleton aria-hidden="true" className="mt-8 h-[26rem] w-full rounded-2xl" />
  }
  const slides = byPosition(collections.data?.content ?? []).slice(0, HERO_SLIDES)
  if (slides.length === 0) return null

  const current = Math.min(index, slides.length - 1)
  const go = (next: number) => setIndex((next + slides.length) % slides.length)
  return (
    <section
      aria-label="Destacados"
      className="relative mt-8 overflow-hidden rounded-2xl bg-card shadow-border"
      style={{
        backgroundImage:
          'radial-gradient(60rem 30rem at 85% 10%, color-mix(in oklab, var(--primary) 20%, transparent), transparent 60%)',
      }}
    >
      <div aria-live="polite">
        <Slide collection={slides[current]} />
      </div>
      {slides.length > 1 && (
        <div className="absolute start-6 bottom-6 flex items-center gap-4 md:start-12">
          <div role="group" aria-label="Elegir destacado" className="flex items-center gap-2">
            {slides.map((slide, position) => (
              <button
                key={slide.slug}
                type="button"
                aria-label={`Destacado ${position + 1}: ${slide.title}`}
                aria-current={position === current ? 'true' : undefined}
                onClick={() => go(position)}
                className={cn(
                  'relative h-2 rounded-full transition-[width,background-color] duration-200 before:absolute before:-inset-2 before:content-[""] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
                  position === current
                    ? 'w-8 bg-primary'
                    : 'w-2 bg-foreground/20 hover:bg-foreground/40',
                )}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <IconButton
              variant="secondary"
              label="Destacado anterior"
              className="size-9"
              onClick={() => go(current - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </IconButton>
            <IconButton
              variant="secondary"
              label="Destacado siguiente"
              className="size-9"
              onClick={() => go(current + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      )}
    </section>
  )
}
