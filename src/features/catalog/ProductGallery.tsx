import { useState } from 'react'

import type { ProductImageResponse } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { cn } from '@/shared/lib/utils'

/** Big image with thumbnails below it. No zoom: the image never grows on hover. */
export function ProductGallery({
  title,
  coverUrl,
  images,
}: {
  title: string
  coverUrl?: string
  images: ProductImageResponse[]
}) {
  // A product without extra photos still has its cover.
  const shots: ProductImageResponse[] =
    images.length > 0 ? images : coverUrl ? [{ url: coverUrl, altText: 'Portada' }] : []
  const [index, setIndex] = useState(0)
  // Photos that fail to load are dropped from the stage instead of showing a broken icon.
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set())
  const current = shots[index]

  if (!current?.url || broken.has(current.url)) {
    return (
      <section aria-label="Imágenes del producto">
        <ProductCover coverUrl={null} className="w-full shadow-lift" />
      </section>
    )
  }

  return (
    <section aria-label="Imágenes del producto">
      <div className="aspect-[2/3] overflow-hidden rounded-sm bg-muted shadow-lift">
        <img
          key={current.url}
          src={current.url}
          alt={current.altText ?? title}
          onError={() => setBroken(new Set(broken).add(current.url ?? ''))}
          className="size-full object-cover motion-safe:animate-fade"
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {`${current.altText ?? 'Imagen'} · ${index + 1} de ${shots.length}`}
      </p>
      {shots.length > 1 && (
        <ul className="mt-4 flex gap-2.5">
          {shots.map((shot, position) => (
            <li key={shot.url} className="w-11">
              <button
                type="button"
                aria-label={`Ver ${(shot.altText ?? `imagen ${position + 1}`).toLowerCase()}`}
                aria-current={position === index}
                onClick={() => setIndex(position)}
                className={cn(
                  'relative block aspect-[2/3] w-full overflow-hidden rounded-sm bg-muted shadow-border',
                  'aria-current:outline-2 aria-current:-outline-offset-2 aria-current:outline-foreground',
                )}
              >
                {shot.url && !broken.has(shot.url) && (
                  <img src={shot.url} alt="" className="size-full object-cover" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
