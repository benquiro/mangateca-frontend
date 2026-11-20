interface Ordered {
  id?: string
  position?: number
}

/**
 * Moves one collection a place up (`-1`) or down (`1`) in the list as the API sorts it and
 * numbers the whole list 1, 2, 3… The API has no "reorder" call and `position` can repeat, so the
 * collections whose number differs from their new place are the ones to save. `undefined` when
 * the collection is not in the list or is already at that end.
 */
export function moveCollection<T extends Ordered>(
  items: readonly T[],
  id: string,
  direction: -1 | 1,
) {
  const from = items.findIndex((item) => item.id === id)
  const to = from + direction
  if (from < 0 || to < 0 || to >= items.length) return undefined

  const ordered = [...items]
  ;[ordered[from], ordered[to]] = [ordered[to], ordered[from]]
  const changes = ordered
    .map((item, index) => ({ item, position: index + 1 }))
    .filter(({ item, position }) => item.position !== position)
  return { ordered, changes }
}
