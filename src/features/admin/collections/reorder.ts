interface Ordered {
  id?: string
  position?: number
}

/**
 * Moves one collection a place up (`-1`) or down (`1`) in the list as the API sorts it. Positions
 * are unique and `PUT /admin/collections/{id}/position` makes room: the collection that holds the
 * target place and those after it go one place down, so going up takes the neighbour's position and
 * going down takes the one after it. `undefined` when the collection is not in the list or is
 * already at that end.
 */
export function moveCollection<T extends Ordered>(
  items: readonly T[],
  id: string,
  direction: -1 | 1,
) {
  const from = items.findIndex((item) => item.id === id)
  const neighbour = items[from + direction]
  if (from < 0 || !neighbour) return undefined

  return { position: (neighbour.position ?? 0) + (direction === 1 ? 1 : 0) }
}
