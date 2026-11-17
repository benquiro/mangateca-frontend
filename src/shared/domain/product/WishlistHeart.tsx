import { Heart } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

/** Heart over a cover. `aria-pressed` says whether the product is saved; the name stays the same. */
export function WishlistHeart({
  name,
  saved,
  onToggle,
}: {
  name: string
  saved: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Guardar ${name} en la lista de deseos`}
      onClick={onToggle}
      className="grid size-8 place-items-center rounded-full bg-white/90 text-[oklch(0.25_0.01_170)] shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Heart
        aria-hidden="true"
        className={cn('size-4', saved && 'fill-[oklch(0.6_0.2_27)] text-[oklch(0.6_0.2_27)]')}
      />
    </button>
  )
}
