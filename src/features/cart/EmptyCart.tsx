import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

import { Button } from '@/shared/ui/button'

/** Decorative: an empty shelf with one book, the brand bubble and two sparkles. Tokens only. */
function EmptyShelf() {
  return (
    <svg className="relative mx-auto h-44 w-auto" viewBox="0 0 320 180" aria-hidden="true">
      <ellipse cx="160" cy="168" rx="130" ry="8" fill="var(--muted)" />
      <rect x="40" y="140" width="240" height="10" rx="2" fill="var(--border)" />
      <rect x="52" y="150" width="8" height="18" fill="var(--border)" />
      <rect x="260" y="150" width="8" height="18" fill="var(--border)" />
      <g transform="rotate(-14 214 140)">
        <rect x="200" y="62" width="30" height="78" fill="var(--primary)" opacity=".85" />
        <rect x="200" y="62" width="4" height="78" fill="var(--foreground)" opacity=".18" />
        <rect x="208" y="74" width="16" height="3" rx="1.5" fill="var(--card)" opacity=".7" />
        <rect x="208" y="81" width="11" height="3" rx="1.5" fill="var(--card)" opacity=".7" />
      </g>
      <path
        d="M112 30c-26 0-46 16-46 37 0 14 9 26 23 32l-4 15 17-12c3 .4 6 .6 10 .6 26 0 46-16 46-36S138 30 112 30Z"
        fill="var(--card)"
        stroke="var(--border)"
        strokeWidth="2"
      />
      <circle cx="96" cy="67" r="4" fill="var(--brand-ink)" />
      <circle cx="112" cy="67" r="4" fill="var(--brand-ink)" />
      <circle cx="128" cy="67" r="4" fill="var(--brand-ink)" />
      <path
        d="M262 46l2.5 6.5L271 55l-6.5 2.5L262 64l-2.5-6.5L253 55l6.5-2.5Z"
        fill="var(--primary)"
        opacity=".6"
      />
      <circle cx="56" cy="110" r="4" fill="var(--primary)" opacity=".35" />
    </svg>
  )
}

/** Shown when the cart has no lines. `focusAction` moves the focus to the first button. */
export function EmptyCart({ focusAction = false }: { focusAction?: boolean }) {
  const first = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (focusAction) first.current?.focus({ preventScroll: true })
  }, [focusAction])

  return (
    <div className="surface relative mt-8 overflow-hidden rounded-2xl bg-card px-8 py-16 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--accent)_1.5px,transparent_2px)] [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_70%)] [background-size:14px_14px]"
      />
      <EmptyShelf />
      <h2 className="relative mt-6 text-xl font-bold">Tu carrito está vacío</h2>
      <p className="relative mx-auto mt-2 max-w-md text-[0.9375rem] text-pretty text-muted-foreground">
        Toda gran colección empieza con un primer tomo.
      </p>
      <div className="relative mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link ref={first} to="/catalog?sort=createdAt,desc">
            Ver novedades
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/account/wishlist">Mi lista de deseos</Link>
        </Button>
      </div>
    </div>
  )
}
