import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { IconButton } from '@/shared/ui/icon-button'

/**
 * Row that scrolls sideways with native snap. The arrows sit at the end of `header` and turn
 * off at the ends; the row itself takes the focus so the keyboard can scroll it. Children are
 * `<li>`; the one with `data-current` is where the row starts.
 */
export function Carousel({
  label,
  header,
  toolbar,
  children,
}: {
  /** Accessible name of the row ("Volúmenes de Frieren"). */
  label: string
  header: ReactNode
  /** Controls between the header and the row (the type chips of the home's new releases). */
  toolbar?: ReactNode
  children: ReactNode
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const measure = useCallback(() => {
    const element = scroller.current
    if (!element) return
    setEdges({
      start: element.scrollLeft <= 1,
      end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 1,
    })
  }, [])

  useEffect(() => {
    const element = scroller.current
    const current = element?.querySelector<HTMLElement>('[data-current]')
    if (element && current) element.scrollLeft = current.offsetLeft - element.offsetLeft
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const step = (direction: 1 | -1) => {
    const element = scroller.current
    element?.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: 'smooth' })
  }

  return (
    <>
      <div className={cn('flex items-end justify-between gap-4', toolbar ? 'mb-4' : 'mb-6')}>
        {header}
        <div className="flex gap-2">
          <IconButton
            variant="secondary"
            label={`Anteriores en ${label}`}
            aria-disabled={edges.start || undefined}
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </IconButton>
          <IconButton
            variant="secondary"
            label={`Siguientes en ${label}`}
            aria-disabled={edges.end || undefined}
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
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
        className="snap-x snap-mandatory [scrollbar-width:thin] overflow-x-auto pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <ul className="flex gap-6">{children}</ul>
      </div>
    </>
  )
}
