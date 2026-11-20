import { ChevronLeft, ChevronRight } from 'lucide-react'

import { formatNumber } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

interface TablePaginationProps {
  /** Current page, counted from 1. */
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}

/** Admin table footer: "1–25 de 1.248", "Anterior", "Página 1 de 50", "Siguiente". */
export function TablePagination({ page, pageSize, total, onChange }: TablePaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-5 py-3 text-[0.8125rem] text-muted-foreground"
    >
      <p className="whitespace-nowrap tabular-nums">
        {formatNumber(from)}–{formatNumber(to)} de {formatNumber(total)}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Anterior
        </Button>
        <span className="px-1 tabular-nums">
          Página {formatNumber(page)} de {formatNumber(pages)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Siguiente
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  )
}
