import type { SeriesResponse } from '@/shared/api/generated/model'

/** Label, one unit and many units per type (guide, "Tarjeta de serie"). */
const UNITS = {
  MANGA: { label: 'Manga', one: 'tomo', many: 'tomos' },
  COMIC: { label: 'Cómic', one: 'volumen', many: 'volúmenes' },
  LIBRO: { label: 'Libro', one: 'libro', many: 'libros' },
} as const

/** A series without type reads in "tomos", the most common unit of the store. */
export function unitsOf(type: SeriesResponse['type']) {
  return type ? UNITS[type] : { label: undefined, one: 'tomo', many: 'tomos' }
}

/** "41 tomos", "1 volumen". */
export function countLabel(series: Pick<SeriesResponse, 'type' | 'volumeCount'>) {
  const units = unitsOf(series.type)
  const count = series.volumeCount ?? 0
  return `${count.toLocaleString('es-CL')} ${count === 1 ? units.one : units.many}`
}

/** "Manga · 41 tomos", or just "41 tomos" when the type is unknown. */
export function seriesMeta(series: Pick<SeriesResponse, 'type' | 'volumeCount'>) {
  const { label } = unitsOf(series.type)
  return label ? `${label} · ${countLabel(series)}` : countLabel(series)
}

export const LETTERS = [...'ABCDEFGHIJKLMN', 'Ñ', ...'OPQRSTUVWXYZ', '#'] as const

/** Index letter of a name: accents do not count (Astérix goes in A), digits and symbols go in "#". */
export function letterOf(name: string) {
  const first = name.trim().charAt(0).toUpperCase()
  if (first === 'Ñ') return 'Ñ'
  const plain = first.normalize('NFD').replace(/[̀-ͯ]/g, '')
  return /^[A-Z]$/.test(plain) ? plain : '#'
}

/** "12 de dic." from an ISO day, read in UTC so the date does not move a day. */
export function shortDate(iso: string) {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`)
  const day = date.getUTCDate()
  const month = new Intl.DateTimeFormat('es-CL', { month: 'short', timeZone: 'UTC' })
    .format(date)
    .replace('.', '')
  return `${day} de ${month}.`
}
