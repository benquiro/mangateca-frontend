import { ChevronDown, ChevronUp } from 'lucide-react'

import type { SortDirection } from '@/shared/lib/sort'
import { cn } from '@/shared/lib/utils'

interface SortableHeaderProps {
  label: string
  /** Direction when this column is the one sorted; `undefined` otherwise. */
  direction?: SortDirection
  /** What each direction means, for the button name: "de menor a mayor", "de mayor a menor". */
  directionLabels: readonly [asc: string, desc: string]
  align?: 'start' | 'end'
  onSort: () => void
  className?: string
}

/**
 * Table header that sorts: ascending, descending, then back to the default order (admin lists,
 * prototype `sortTh`). `aria-sort` marks the active column; the button says what the next click does.
 */
export function SortableHeader({
  label,
  direction,
  directionLabels,
  align = 'start',
  onSort,
  className,
}: SortableHeaderProps) {
  const next =
    direction === 'asc'
      ? `ordenar ${directionLabels[1]}`
      : direction === 'desc'
        ? 'volver al orden por más recientes'
        : `ordenar ${directionLabels[0]}`
  const Chevron = direction === 'desc' ? ChevronDown : ChevronUp
  return (
    <th
      scope="col"
      aria-sort={direction && (direction === 'asc' ? 'ascending' : 'descending')}
      className={cn('py-1.5 font-semibold', align === 'end' ? 'text-end' : 'text-start', className)}
    >
      <button
        type="button"
        onClick={onSort}
        aria-label={`${label}: ${next}`}
        className={cn(
          'inline-flex h-8 items-center gap-1 rounded-md px-2 font-semibold transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          align === 'end' ? '-me-2 flex-row-reverse' : '-ms-2',
          direction && 'text-foreground',
        )}
      >
        {label}
        <Chevron
          aria-hidden="true"
          className={cn('size-3.5', direction ? 'text-foreground' : 'opacity-0')}
        />
      </button>
    </th>
  )
}
