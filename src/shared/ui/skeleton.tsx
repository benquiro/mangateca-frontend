import { cn } from '@/shared/lib/utils'

/** Placeholder block for loading states; give it the size of the content it replaces. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('rounded-md bg-muted motion-safe:animate-pulse', className)}
    />
  )
}
