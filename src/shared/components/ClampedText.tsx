import { ChevronDown } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/shared/lib/utils'

const CLAMP = { 3: 'line-clamp-3', 4: 'line-clamp-4' } as const

/** Text cut to a few lines; "Leer más" only appears when the text is actually cut. */
export function ClampedText({
  text,
  lines,
  className,
}: {
  text: string
  lines: keyof typeof CLAMP
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef<HTMLParagraphElement>(null)
  const [clamped, setClamped] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || open) return
    const measure = () => setClamped(element.scrollHeight > element.clientHeight)
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    observer?.observe(element)
    window.addEventListener('resize', measure)
    void document.fonts?.ready.then(measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [text, open])

  return (
    <>
      <p
        id={id}
        ref={ref}
        className={cn(
          'text-[0.9375rem] leading-relaxed text-pretty whitespace-pre-line text-foreground/85',
          !open && CLAMP[lines],
          className,
        )}
      >
        {text}
      </p>
      {(clamped || open) && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="mt-1.5 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
        >
          {open ? 'Leer menos' : 'Leer más'}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'size-3.5 transition-[rotate] duration-200 ease-(--ease-out-soft)',
              open && 'rotate-180',
            )}
          />
        </button>
      )}
    </>
  )
}
