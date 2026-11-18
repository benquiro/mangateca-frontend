import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Fades a section in (700ms, 20px up) the first time it scrolls into view. Without
 * `IntersectionObserver` or with reduced motion (the CSS ignores `.reveal` then) it is just shown.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (shown || !element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [shown])

  return (
    <div ref={ref} className="reveal" data-in={shown ? '' : undefined}>
      {children}
    </div>
  )
}
