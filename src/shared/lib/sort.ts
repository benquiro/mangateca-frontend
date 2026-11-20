export type SortDirection = 'asc' | 'desc'

/** `title,asc` → the next value after a click on `key`: `key,asc` → `key,desc` → `undefined`. */
export function nextSort(current: string | undefined, key: string) {
  const [column, direction] = (current ?? '').split(',')
  if (column !== key) return `${key},asc`
  return direction === 'desc' ? undefined : `${key},desc`
}

export function sortDirection(current: string | undefined, key: string): SortDirection | undefined {
  const [column, direction] = (current ?? '').split(',')
  if (column !== key) return undefined
  return direction === 'desc' ? 'desc' : 'asc'
}
