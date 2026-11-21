import { formatRecentDay } from '@/shared/lib/format'

/** `hoy` → `Hoy`, `ayer` → `Ayer`, `14 nov.`: the day of an entry, at the start of a line. */
export function recentDay(value: string) {
  const text = formatRecentDay(value)
  return text[0].toUpperCase() + text.slice(1)
}
