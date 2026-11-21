import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

/** The part of a TanStack query result the table needs. */
type TableQuery = {
  isPending: boolean
  isError: boolean
  isSuccess: boolean
  isFetching: boolean
  error: unknown
  refetch: () => unknown
}

/**
 * The card of an admin list: loading, error with "Reintentar", no results and, otherwise, the
 * table (`children`) with its `footer` (the pagination). Narrow screens scroll the table inside
 * the card; `relative` keeps the rows' full-row links (absolute) inside it, otherwise they widen
 * the page.
 */
export function DataTable({
  label,
  query,
  isEmpty,
  noResults,
  footer,
  children,
}: {
  label: string
  query: TableQuery
  isEmpty: boolean
  /** Without `onClear` there is nothing to clear (no filter is set) and the button is left out. */
  noResults: { title: string; hint: string; onClear?: () => void }
  footer: ReactNode
  children: ReactNode
}) {
  return (
    <section
      aria-label={label}
      aria-busy={query.isFetching || undefined}
      className="mt-4 overflow-hidden rounded-2xl bg-card surface"
    >
      {query.isPending && <Skeleton className="h-96 rounded-none" />}
      {query.isError && (
        <Alert
          tone="error"
          className="m-4"
          action={
            <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(query.error, { intent: 'load' })}
        </Alert>
      )}
      {query.isSuccess &&
        (isEmpty ? (
          <div className="px-6 py-20 text-center">
            <h2 className="text-base font-bold">{noResults.title}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{noResults.hint}</p>
            {noResults.onClear && (
              <Button variant="secondary" className="mt-5" onClick={noResults.onClear}>
                Limpiar filtros
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="relative overflow-x-auto">{children}</div>
            {footer}
          </>
        ))}
    </section>
  )
}

/** The link of a row that opens the whole row: place it in the first cell, the `<tr>` is `group relative`. */
export function RowLink({
  to,
  className,
  children,
}: {
  to: string
  className?: string
  children: ReactNode
}) {
  return (
    <Link to={to} className={cn("after:absolute after:inset-0 after:content-['']", className)}>
      {children}
    </Link>
  )
}

/** The last cell of a clickable row: the arrow that appears on hover. */
export function RowArrow({ className }: { className?: string }) {
  return (
    <td className={cn('py-2.5 pe-4 text-end text-muted-foreground', className)}>
      <ChevronRight
        aria-hidden="true"
        className="ms-auto size-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
      />
    </td>
  )
}
