import { cn } from '@/shared/lib/utils'

/** "Quitar filtros" link-button; it keeps its place (invisible) when no filter is active. */
export function ClearFiltersButton({
  onClick,
  active,
  className,
}: {
  onClick: () => void
  /** Hidden and out of the tab order while no filter is applied. */
  active: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!active}
      className={cn(
        'rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline disabled:invisible',
        className,
      )}
    >
      Quitar filtros
    </button>
  )
}
