import { X } from 'lucide-react'

/** A filter in use, as a pill with ✕ to remove it. */
export function AppliedFilterTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Quitar filtro ${label}`}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-accent ps-3 pe-2 text-[0.8125rem] font-semibold transition-colors hover:bg-[color-mix(in_oklab,var(--accent)_70%,var(--foreground)_8%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {label}
      <X aria-hidden="true" className="size-3.5 text-muted-foreground" />
    </button>
  )
}
