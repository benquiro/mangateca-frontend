import type { ReactNode } from 'react'

/** A row of list filters; "Limpiar filtros" ends it while any filter is set. */
export function FilterBar({
  filtered,
  onClear,
  children,
}: {
  filtered: boolean
  onClear: () => void
  children: ReactNode
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {children}
      {filtered && (
        <button
          type="button"
          onClick={onClear}
          className="ms-1 rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  )
}
