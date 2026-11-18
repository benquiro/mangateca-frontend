import { formatNumber } from '@/shared/lib/format'

/** `0 / 2.000`: goes next to a field's label (`Field`'s `aside`). */
export function CharacterCounter({ length, max }: { length: number; max: number }) {
  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      {formatNumber(length)} / {formatNumber(max)}
    </span>
  )
}
