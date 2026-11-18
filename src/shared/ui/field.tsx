import { useId, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

interface ControlProps {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

interface FieldProps {
  label: string
  /** Adds "(opcional)" next to the label. */
  optional?: boolean
  hint?: ReactNode
  error?: ReactNode
  /** Sits at the end of the label row, for example "¿La olvidaste?". */
  aside?: ReactNode
  className?: string
  /** Receives the props that wire the control to its label, hint and error. */
  children: (control: ControlProps) => ReactNode
}

/** Visible label above the control, hint (12px, grey) and error (12px, red) below it. */
export function Field({ label, optional, hint, error, aside, className, children }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className={aside ? 'flex items-baseline justify-between gap-3' : undefined}>
        <label htmlFor={id} className="text-[0.8125rem] font-semibold">
          {label}
          {optional && <span className="ms-1 font-normal text-muted-foreground">(opcional)</span>}
        </label>
        {aside}
      </div>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
