import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

import { Spinner } from './spinner'

export const buttonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap select-none',
    'transition-[background-color,color,box-shadow,scale] duration-150 ease-out',
    'disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40',
    'motion-safe:active:scale-[0.96]',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem]",
  ],
  {
    variants: {
      variant: {
        // One main action per block; the text on the green is always dark.
        primary:
          'bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.25),0_1px_2px_oklch(0_0_0/0.12)] hover:bg-[color-mix(in_oklab,var(--primary)_88%,white)]',
        secondary:
          'bg-card text-foreground shadow-border hover:bg-accent hover:shadow-border-hover',
        ghost: 'text-foreground hover:bg-accent',
        destructive:
          'bg-destructive text-white hover:bg-[color-mix(in_oklab,var(--destructive)_88%,black)]',
        'ghost-destructive': 'text-destructive hover:bg-destructive/10',
      },
      size: {
        sm: 'h-8 px-3',
        md: 'h-10 px-4',
        lg: 'h-11 px-6',
      },
      fullWidth: { true: 'w-full', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'md', fullWidth: false },
  },
)

export interface ButtonProps
  extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** Renders the child element (for example a router `Link`) with the button styles. */
  asChild?: boolean
  /** Replaces the content with a spinner and `busyLabel` while an action runs. */
  busy?: boolean
  busyLabel?: string
}

function Button({
  className,
  variant,
  size,
  fullWidth,
  asChild = false,
  busy = false,
  busyLabel,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className)

  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} {...props}>
        {children}
      </Slot.Root>
    )
  }

  return (
    <button
      data-slot="button"
      className={classes}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy ? (
        <>
          <Spinner size="sm" />
          {busyLabel ?? children}
        </>
      ) : (
        children
      )}
    </button>
  )
}

export { Button }
