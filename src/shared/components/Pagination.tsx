import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Fragment } from 'react'

import { formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

/** Pages to show: first, last and the current one with its neighbours. */
function pageNumbers(page: number, pages: number) {
  const wanted = new Set([1, page - 1, page, page + 1, pages])
  return [...wanted].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
}

interface PaginationProps {
  /** Current page, counted from 1. */
  page: number
  pages: number
  onChange: (page: number) => void
}

/** Store pager: numbered buttons with ellipsis and "Anterior" / "Siguiente". Hidden with one page. */
export function Pagination({ page, pages, onChange }: PaginationProps) {
  if (pages < 2) return null
  const numbers = pageNumbers(page, pages)
  return (
    <nav aria-label="Paginación" className="mt-14 flex items-center justify-center border-t pt-6">
      <ol className="flex flex-wrap items-center justify-center gap-1">
        <li>
          <Button
            variant="ghost"
            size="sm"
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Anterior
          </Button>
        </li>
        {numbers.map((n, index) => (
          <Fragment key={n}>
            {index > 0 && n - numbers[index - 1] > 1 && (
              <li aria-hidden="true" className="px-1 text-muted-foreground">
                …
              </li>
            )}
            <li>
              <Button
                variant={n === page ? 'primary' : 'ghost'}
                aria-current={n === page ? 'page' : undefined}
                aria-label={`Página ${n}`}
                onClick={() => onChange(n)}
                className={cn(
                  'size-9 px-0 tabular-nums',
                  n === page && 'bg-foreground text-background shadow-none hover:bg-foreground',
                )}
              >
                {formatNumber(n)}
              </Button>
            </li>
          </Fragment>
        ))}
        <li>
          <Button
            variant="ghost"
            size="sm"
            disabled={page === pages}
            onClick={() => onChange(page + 1)}
          >
            Siguiente
            <ChevronRight aria-hidden="true" className="size-4" />
          </Button>
        </li>
      </ol>
    </nav>
  )
}
