import { ArrowRight } from 'lucide-react'

import { useGetProductFacets } from '@/shared/api/generated/endpoints/products/products'

import type { ProductType } from '../listing'
import { CoverTile } from './CoverTile'
import { titlesLabel } from './queries'
import { TYPE_TINT } from './tints'

const TILES: { type: ProductType; label: string; to: string; text: string }[] = [
  {
    type: 'MANGA',
    label: 'Manga',
    to: '/manga',
    text: 'Shōnen, seinen, shōjo y ediciones kanzenban',
  },
  {
    type: 'COMIC',
    label: 'Cómics',
    to: '/comics',
    text: 'Superhéroes, novela gráfica y cómic europeo',
  },
  {
    type: 'LIBRO',
    label: 'Libros',
    to: '/books',
    text: 'Novela, fantasía, ciencia ficción y clásicos',
  },
]

function TypeTile({ tile }: { tile: (typeof TILES)[number] }) {
  // The tile is a link first: if the count fails it just goes without it.
  const total = useGetProductFacets({ type: [tile.type] }).data?.total
  return (
    <li>
      <CoverTile
        to={tile.to}
        tint={TYPE_TINT[tile.type]}
        size="type"
        filters={{ type: [tile.type] }}
      >
        <h2 className="text-2xl font-extrabold tracking-tight">{tile.label}</h2>
        <p className="mt-1.5 max-w-[12rem] text-sm leading-snug text-muted-foreground">
          {tile.text}
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink">
          Ver {total === undefined ? tile.label.toLowerCase() : titlesLabel(total)}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-[translate] duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
          />
        </span>
      </CoverTile>
    </li>
  )
}

/** "Comprar por tipo": one tile per type with how many titles it holds. */
export function TypeTiles() {
  return (
    <section className="mt-10" aria-label="Comprar por tipo">
      <ul role="list" className="grid gap-5 md:grid-cols-3">
        {TILES.map((tile) => (
          <TypeTile key={tile.type} tile={tile} />
        ))}
      </ul>
    </section>
  )
}
