import { Skeleton } from '@/shared/ui/skeleton'

/** Grey covers while a row loads, so the page does not jump when it arrives. */
export function RowSkeleton() {
  return (
    <div aria-hidden="true" className="mt-20">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-7 w-64" />
      <div className="mt-6 flex gap-6 overflow-hidden">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="aspect-[2/3] w-[11.5rem] shrink-0" />
        ))}
      </div>
    </div>
  )
}
