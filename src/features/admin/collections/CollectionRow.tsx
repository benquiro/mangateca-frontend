import { ChevronDown, ChevronUp, ImageIcon } from 'lucide-react'
import { useState } from 'react'

import type { AdminCollectionResponse } from '@/shared/api/generated/model'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { pluralize } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Switch } from '@/shared/ui/switch'

/**
 * One collection of the list: its place, the arrows, the picture, the texts, how many products it
 * holds (with the first covers), the "En el inicio" switch and its actions.
 */
export function CollectionRow({
  collection,
  index,
  last,
  busy,
  onMove,
  onToggle,
  onEdit,
  onDelete,
}: {
  collection: AdminCollectionResponse
  /** Place in the list, from 0. */
  index: number
  last: boolean
  /** A move or a change is being saved: nothing else can start. */
  busy: boolean
  onMove: (direction: -1 | 1) => void
  onToggle: (published: boolean) => void
  onEdit: () => void
  onDelete: () => void
}) {
  const {
    id = '',
    title = '',
    slug,
    description,
    imageUrl,
    productCount: products,
    coverUrls,
  } = collection
  const published = collection.status === 'PUBLISHED'
  // An address that does not load goes back to the empty picture until it changes.
  const [broken, setBroken] = useState<string>()
  const showImage = Boolean(imageUrl) && broken !== imageUrl
  // A published collection can always be hidden; showing one needs its products to be known and present.
  const cannotShow = !published && !products
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3">
      <span className="flex w-6 shrink-0 flex-col items-center text-muted-foreground">
        <Button
          variant="ghost"
          size="sm"
          className="size-6 px-0"
          id={`move-${id}-up`}
          aria-label={`Subir «${title}»`}
          disabled={busy || index === 0}
          onClick={() => onMove(-1)}
        >
          <ChevronUp aria-hidden="true" />
        </Button>
        <span aria-hidden="true" className="text-xs font-semibold tabular-nums">
          {index + 1}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="size-6 px-0"
          id={`move-${id}-down`}
          aria-label={`Bajar «${title}»`}
          disabled={busy || last}
          onClick={() => onMove(1)}
        >
          <ChevronDown aria-hidden="true" />
        </Button>
      </span>
      <span className="relative grid aspect-video w-36 shrink-0 place-items-center overflow-hidden rounded-md bg-muted text-muted-foreground after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:outline-1 after:-outline-offset-1 after:outline-(--image-outline) after:content-['']">
        {showImage ? (
          <img
            src={imageUrl ?? undefined}
            alt=""
            className="size-full object-cover"
            onError={() => setBroken(imageUrl ?? undefined)}
          />
        ) : (
          <ImageIcon aria-hidden="true" className="size-5" />
        )}
      </span>
      <span className="min-w-0 flex-1 basis-48">
        <span className="block truncate text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">/collections/{slug}</span>
        {description && (
          <span className="mt-1 line-clamp-2 text-[0.8125rem] text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      <span className="ms-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
        {coverUrls && coverUrls.length > 0 && (
          <span aria-hidden="true" className="flex shrink-0 -space-x-2">
            {coverUrls.map((url) => (
              <ProductCover
                key={url}
                coverUrl={url}
                size="thumb"
                className="w-7 ring-2 ring-card"
              />
            ))}
          </span>
        )}
        <span className="w-24 shrink-0 text-end text-[0.8125rem] tabular-nums">
          {products === undefined ? (
            <span aria-hidden="true" className="text-muted-foreground">
              …
            </span>
          ) : products > 0 ? (
            pluralize(products, 'producto', 'productos')
          ) : (
            <span className="text-muted-foreground">Sin productos</span>
          )}
        </span>
        <Switch
          label="En el inicio"
          aria-label={`En el inicio: ${title}`}
          title={products === 0 && !published ? 'Añade productos antes de mostrarla' : undefined}
          className="w-28 shrink-0 justify-end gap-2 text-[0.8125rem]"
          checked={published}
          disabled={busy}
          // Not `disabled`: it stays focusable and hoverable, so the reason (`title`) can be reached.
          aria-disabled={cannotShow || undefined}
          onChange={(event) => {
            if (!cannotShow) onToggle(event.target.checked)
          }}
        />
        <span className="flex shrink-0 gap-1">
          <Button variant="ghost" size="sm" aria-label={`Editar ${title}`} onClick={onEdit}>
            Editar
          </Button>
          <Button
            variant="ghost-destructive"
            size="sm"
            aria-label={`Eliminar ${title}`}
            onClick={onDelete}
          >
            Eliminar
          </Button>
        </span>
      </span>
    </li>
  )
}
