import { cn } from '@/shared/lib/utils'

interface SegmentedControlProps<T extends string> {
  /** Names the group for screen readers ("Filtrar mensajes"). */
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}

/** A few exclusive filters side by side (prototypes 29 and 30): toggle buttons, the pressed one raised. */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'h-8 rounded-[calc(var(--radius-lg)-3px)] px-3.5 text-[0.8125rem] font-semibold transition-[background-color,color,box-shadow] duration-150 ease-out',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            option.value === value
              ? 'bg-card text-foreground shadow-border'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
