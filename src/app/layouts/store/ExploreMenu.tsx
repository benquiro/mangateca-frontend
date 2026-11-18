import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Library,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react'
import { useCallback, useRef, useState, type FocusEvent } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { Link } from 'react-router'

import type { ErrorType } from '@/shared/api/http-client'
import type { PageResponseNamedResponse, ProblemDetail } from '@/shared/api/generated/model'
import { useListGenres } from '@/shared/api/generated/endpoints/classifications/classifications'
import { useDismissable } from '@/shared/hooks/useDismissable'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

const DISCOVER = [
  { label: 'Novedades', to: '/catalog?sort=createdAt,desc', icon: Sparkles },
  { label: 'Más vendidos', to: '/best-sellers', icon: TrendingUp },
  { label: 'Mejor valorados', to: '/catalog?sort=rating', icon: Star },
  { label: 'Próximos lanzamientos', to: '/upcoming', icon: CalendarDays },
  { label: 'Series', to: '/series', icon: Library },
] as const

const GENRE_COUNT = 10
const FIVE_MINUTES = 5 * 60 * 1000
const itemClass =
  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-[background-color] duration-150 hover:bg-accent'

/**
 * "Explorar" menu: opens on hover, on keyboard focus and on click; closes with Escape, when the
 * pointer or the focus leaves it, and after choosing a link.
 */
export function ExploreMenu() {
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  // Focus that must not open the menu: a mouse press, or the focus returned after Escape.
  const skipOpenOnFocus = useRef(false)
  const genres = useListGenres({ size: GENRE_COUNT }, { query: { staleTime: FIVE_MINUTES } })

  const dismiss = useCallback((reason: 'escape' | 'outside') => {
    setOpen(false)
    if (reason === 'escape') {
      // Only when focus really moves: a focus that does not fire would leave the flag stale.
      skipOpenOnFocus.current = document.activeElement !== button.current
      button.current?.focus()
    }
  }, [])
  useDismissable(wrapper, open, dismiss)

  const onBlur = (event: FocusEvent) => {
    if (!wrapper.current?.contains(event.relatedTarget as Node | null)) setOpen(false)
  }

  return (
    <div
      ref={wrapper}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={onBlur}
    >
      <Button
        ref={button}
        variant="ghost"
        className="px-3 lg:px-4"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? 'explore-menu' : undefined}
        onPointerDown={() => {
          skipOpenOnFocus.current = true
        }}
        // Keyboard focus opens the menu; a mouse press does not, so the click is not undone.
        onFocus={() => {
          if (!skipOpenOnFocus.current) setOpen(true)
          skipOpenOnFocus.current = false
        }}
        onBlur={() => {
          skipOpenOnFocus.current = false
        }}
        onClick={() => {
          skipOpenOnFocus.current = false
          setOpen(true)
        }}
      >
        Explorar
        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
      </Button>

      {/* Stays mounted so it can fade out too; while closed it is inert and hidden from assistive tech. */}
      <div
        data-open={open || undefined}
        inert={!open}
        aria-hidden={!open || undefined}
        className="invisible absolute end-0 top-full z-40 -translate-y-1.5 pt-2 opacity-0 transition-[opacity,translate,visibility] duration-150 ease-out data-open:visible data-open:translate-y-0 data-open:opacity-100 motion-reduce:transition-none lg:-end-24"
      >
        <div
          id="explore-menu"
          className="grid w-[40rem] max-w-[calc(100vw-3rem)] gap-2 rounded-xl bg-card p-2 shadow-lift sm:grid-cols-[15rem_minmax(0,1fr)]"
        >
          <div className="rounded-lg bg-muted/60 p-2">
            <p className="px-3 pt-2 pb-1 text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
              Descubrir
            </p>
            <ul>
              {DISCOVER.map(({ label, to, icon: Icon }) => (
                <li key={to}>
                  <Link to={to} className={itemClass} onClick={() => setOpen(false)}>
                    <Icon aria-hidden="true" className="size-4 text-brand-ink" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-2">
            <p className="px-3 pt-2 pb-1 text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
              Géneros
            </p>
            <Genres query={genres} onNavigate={() => setOpen(false)} />
            <Link
              to="/catalog"
              onClick={() => setOpen(false)}
              className="mt-1 inline-flex items-center gap-1 px-3 py-2 text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
            >
              Ver todos los géneros
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function Genres({
  query,
  onNavigate,
}: {
  query: UseQueryResult<PageResponseNamedResponse, ErrorType<ProblemDetail>>
  onNavigate: () => void
}) {
  if (query.isPending) {
    return (
      <div aria-hidden="true" className="grid grid-cols-2 gap-2 px-3 py-2">
        {Array.from({ length: GENRE_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-5" />
        ))}
      </div>
    )
  }
  if (query.isError) {
    return (
      <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
        No pudimos cargar los géneros. Puedes verlos todos en el catálogo.
      </p>
    )
  }

  const genres = (query.data.content ?? []).filter((genre) => genre.id && genre.name)
  return (
    <ul className="grid grid-cols-2">
      {genres.map((genre) => (
        <li key={genre.id}>
          <Link
            to={`/catalog?genreId=${genre.id}`}
            onClick={onNavigate}
            className={`${itemClass} font-medium`}
          >
            {genre.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
