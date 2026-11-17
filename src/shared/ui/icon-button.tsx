import type * as React from 'react'

import { cn } from '@/shared/lib/utils'

import { Button, type ButtonProps } from './button'

interface IconButtonProps extends Omit<ButtonProps, 'size' | 'busy' | 'busyLabel' | 'fullWidth'> {
  /** Accessible name; icon-only controls always need one. */
  label: string
}

/** 40×40 icon-only button. With `asChild` the child (a `Link`) gets the label and the styles. */
export function IconButton({ label, className, children, ...props }: IconButtonProps) {
  return (
    <Button
      variant="ghost"
      aria-label={label}
      className={cn('size-10 px-0', className)}
      {...(props as React.ComponentProps<typeof Button>)}
    >
      {children}
    </Button>
  )
}
