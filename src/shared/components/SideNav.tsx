import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

import { cn } from '@/shared/lib/utils'

export interface SideNavItem {
  label: string
  to: string
  icon: LucideIcon
  /** Only the exact path is "current" (the first entry of a section). */
  end?: boolean
  /** Small figure after the label, for example unread messages. */
  count?: number
}

// Prototype `.side-link` (10-mi-cuenta.html:262): 40px row, white with a border on the current page.
export const SIDE_LINK_CLASS =
  'flex h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-[background-color,color] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-border'

interface SideNavProps {
  /** Accessible name of the landmark. Must differ from any other navigation on the page. */
  label: string
  items: readonly SideNavItem[]
  /** Above the links: who is signed in. */
  header?: ReactNode
  /** Below the links, after a rule: sign out. */
  footer?: ReactNode
}

/**
 * Side navigation of a section (account, help): links with an icon and `aria-current`, `header`
 * and `footer` slots. From `lg` it stays in view while the page scrolls; below, the links form a
 * row that scrolls sideways.
 */
export function SideNav({ label, items, header, footer }: SideNavProps) {
  return (
    <nav aria-label={label} className="min-w-0 lg:sticky lg:top-6">
      {header}
      <ul
        role="list"
        className={cn(
          'flex gap-1 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0',
          header ? 'mt-4 lg:mt-5' : undefined,
        )}
      >
        {items.map(({ label: text, to, icon: Icon, end, count }) => (
          <li key={to} className="shrink-0">
            <NavLink to={to} end={end} className={SIDE_LINK_CLASS}>
              <Icon aria-hidden="true" className="size-4" />
              <span className="flex-1">{text}</span>
              {count ? (
                <span
                  aria-label={`${count} sin leer`}
                  className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[0.6875rem] font-bold text-primary-foreground tabular-nums"
                >
                  {count}
                </span>
              ) : null}
            </NavLink>
          </li>
        ))}
      </ul>
      {footer && <div className="mt-2 border-t pt-2 lg:mt-4 lg:pt-4">{footer}</div>}
    </nav>
  )
}
