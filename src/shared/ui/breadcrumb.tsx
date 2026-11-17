import { Fragment } from 'react'
import { Link } from 'react-router'

export interface BreadcrumbItem {
  label: string
  /** Omit it on the current page, which is always the last item. */
  to?: string
}

/** `Inicio › Catálogo › Naruto`: the last item is the current page and not a link. */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="text-[0.8125rem] text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const current = index === items.length - 1
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li>
                {current || !item.to ? (
                  <span
                    aria-current={current ? 'page' : undefined}
                    className={current ? 'text-foreground' : undefined}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to}
                    className="rounded-sm underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
              {!current && (
                <li aria-hidden="true" role="presentation">
                  ›
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
