import { cn } from '@/shared/lib/utils'

const SIZES = { sm: 'size-4 border-2', lg: 'size-10 border-[3px]' } as const

interface SpinnerProps {
  size?: keyof typeof SIZES
  /** Announces the state to screen readers; omit it when the surrounding text already does. */
  label?: string
  className?: string
}

/** Rotating arc (900 ms); slower with reduced motion instead of removed, so progress stays visible. */
export function Spinner({ size = 'sm', label, className }: SpinnerProps) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
      className={cn('inline-flex', className)}
    >
      <span
        className={cn(
          'animate-spin rounded-full border-current border-t-transparent [animation-duration:900ms] motion-reduce:[animation-duration:2.4s]',
          SIZES[size],
        )}
      />
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}
