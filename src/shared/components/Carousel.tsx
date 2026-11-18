import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { IconButton } from '@/shared/ui/icon-button'

const FADES = {
  start: 'linear-gradient(to right, transparent, black 72px)',
  end: 'linear-gradient(to right, black calc(100% - 72px), transparent)',
  both: 'linear-gradient(to right, transparent, black 72px, black calc(100% - 72px), transparent)',
}

/**
 * Row that scrolls sideways with native snap. The arrows sit at the end of `header` and turn
 * off at the ends; the row itself takes the focus so the keyboard can scroll it. Children are
 * `<li>`; the one with `data-current` is where the row starts. The fades and arrows are measured
 * again whenever the slides change (rows with a filter).
 */
export function Carousel({
  label,
  header,
  toolbar,
  listClassName = 'gap-6',
  headerClassName = 'mb-4',
  resetKey,
  dimmed = false,
  children,
}: {
  /** Accessible name of the row ("Volúmenes de Frieren"). */
  label: string
  header: ReactNode
  /** Controls between the header and the row (the type chips of the home's new releases). */
  toolbar?: ReactNode
  /** Spacing of the slides; the top 10 sits tighter than a row of cards. */
  listClassName?: string
  /** Space under the header row (`mb-4` as in the prototype's product rows). */
  headerClassName?: string
  /** When it changes (a row's filter), the row scrolls back to its start. */
  resetKey?: unknown
  /** The slides are being replaced: the list fades to 40 % and is marked busy. */
  dimmed?: boolean
  children: ReactNode
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const measure = useCallback(() => {
    const element = scroller.current
    if (!element) return
    const start = element.scrollLeft <= 1
    const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1
    setEdges((previous) =>
      previous.start === start && previous.end === end ? previous : { start, end },
    )
  }, [])

  useEffect(() => {
    const element = scroller.current
    const current = element?.querySelector<HTMLElement>('[data-current]')
    if (element && current) element.scrollLeft = current.offsetLeft - element.offsetLeft
    measure()
    window.addEventListener('resize', measure)
    // The list grows or shrinks when its slides change or their images load.
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    if (list.current) observer?.observe(list.current)
    return () => {
      window.removeEventListener('resize', measure)
      observer?.disconnect()
    }
  }, [measure])

  // New slides of the same width do not resize the list: measure after every change of children.
  useEffect(measure, [children, measure])

  const lastKey = useRef(resetKey)
  useEffect(() => {
    if (Object.is(lastKey.current, resetKey)) return
    lastKey.current = resetKey
    if (scroller.current) scroller.current.scrollLeft = 0
    measure()
  }, [resetKey, measure])

  // Both ends fade out while there is more to scroll that way (guide: 72px).
  const fade =
    !edges.start && !edges.end ? 'both' : !edges.start ? 'start' : !edges.end ? 'end' : null

  const step = (direction: 1 | -1) => {
    const element = scroller.current
    element?.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: 'smooth' })
  }

  return (
    <>
      <div className={cn('flex items-end justify-between gap-4', headerClassName)}>
        {header}
        <div className="flex gap-2">
          <IconButton
            variant="secondary"
            label={`Anteriores en ${label}`}
            aria-disabled={edges.start || undefined}
            onClick={() => step(-1)}
            className="size-9"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </IconButton>
          <IconButton
            variant="secondary"
            label={`Siguientes en ${label}`}
            aria-disabled={edges.end || undefined}
            onClick={() => step(1)}
            className="size-9"
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </IconButton>
        </div>
      </div>
      {toolbar && <div className="mb-4">{toolbar}</div>}
      <div
        ref={scroller}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={measure}
        style={fade ? { maskImage: FADES[fade] } : undefined}
        className="snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto pb-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        <ul
          ref={list}
          aria-busy={dimmed || undefined}
          className={cn(
            'flex transition-opacity duration-200 ease-out',
            dimmed && 'opacity-40',
            listClassName,
          )}
        >
          {children}
        </ul>
      </div>
    </>
  )
}
