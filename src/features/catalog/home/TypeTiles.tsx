import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import { useGetProductFacets } from '@/shared/api/generated/endpoints/products/products'

import type { ProductType } from '../listing'
import { CoverFan } from './CoverFan'
import { TILE_TINT, titlesLabel } from './queries'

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
  const total = useGetProductFacets({ type: tile.type }).data?.total
  return (
    <li>
      <Link
        to={tile.to}
        style={TILE_TINT}
        className="group relative flex h-52 overflow-hidden rounded-xl bg-card p-7 shadow-border transition-shadow duration-150 hover:shadow-border-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <div className="relative z-10 flex flex-col">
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
        </div>
        <CoverFan filters={{ type: tile.type }} size="md" />
      </Link>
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
