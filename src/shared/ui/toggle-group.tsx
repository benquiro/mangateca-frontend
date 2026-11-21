import { cva } from 'class-variance-authority'

import { formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

export interface ToggleOption<T extends string> {
  value: T
  label: string
  /** Shown after the label in muted figures ("Pendientes 4"). */
  count?: number
}

const groupVariants = cva('', {
  variants: {
    // Store pills (`03-inicio.html:531`) or the admin segmented control (`.seg`).
    variant: {
      chips: 'flex flex-wrap gap-2',
      segmented: 'inline-flex gap-0.5 rounded-lg bg-muted p-[3px]',
    },
    fullWidth: { true: 'w-full flex-nowrap', false: '' },
  },
})

const optionVariants = cva(
  [
    'inline-flex items-center justify-center gap-1 font-semibold whitespace-nowrap select-none',
    'transition-[background-color,color,box-shadow,scale] duration-150 ease-out motion-safe:active:scale-[0.96]',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  ],
  {
    variants: {
      variant: {
        chips:
          'h-8 rounded-md px-3 text-sm not-aria-pressed:bg-card not-aria-pressed:text-muted-foreground not-aria-pressed:shadow-border not-aria-pressed:hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background',
        segmented:
          'h-8 rounded-[calc(var(--radius-lg)-3px)] px-3.5 text-[0.8125rem] text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-border',
      },
      fullWidth: { true: 'flex-1', false: '' },
    },
  },
)

/**
 * Single-choice filter: a named group of native buttons with `aria-pressed`, exactly one of them
 * pressed. The keyboard works as with any button (Tab, Enter, Space).
 */
export function ToggleGroup<T extends string>({
  options,
  value,
  onValueChange,
  variant = 'chips',
  fullWidth = false,
  className,
  'aria-label': label,
}: {
  options: readonly ToggleOption<T>[]
  value: T
  onValueChange: (value: T) => void
  variant?: 'chips' | 'segmented'
  fullWidth?: boolean
  className?: string
  'aria-label': string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(groupVariants({ variant, fullWidth }), className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onValueChange(option.value)}
          className={optionVariants({ variant, fullWidth })}
        >
          {option.label}
          {option.count !== undefined && ' '}
          {option.count !== undefined && (
            <span
              className={cn(
                'ms-1 tabular-nums',
                variant === 'segmented' && 'text-muted-foreground',
              )}
            >
              {formatNumber(option.count)}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
