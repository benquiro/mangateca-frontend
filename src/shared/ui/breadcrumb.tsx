import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router'

export interface BreadcrumbItem {
  label: string
  /** Omit it on the current page, which is always the last item. */
  to?: string
}

/** `Inicio > Catálogo > Naruto` with 14px arrows: the last item is the current page and not a link. */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="text-[0.8125rem] text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((item, index) => {
          const current = index === items.length - 1
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li>
                {current || !item.to ? (
                  <span
                    aria-current={current ? 'page' : undefined}
                    className={current ? 'font-medium text-foreground' : undefined}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link to={item.to} className="rounded-sm hover:text-foreground">
                    {item.label}
                  </Link>
                )}
              </li>
              {!current && (
                <li aria-hidden="true" role="presentation">
                  <ChevronRight className="size-3.5" />
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
