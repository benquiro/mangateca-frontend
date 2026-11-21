import { describe, expect, it } from 'vitest'

import { moveCollection } from './reorder'

const at = (id: string, position: number) => ({ id, position })

describe('moveCollection', () => {
  const list = [at('a', 1), at('b', 2), at('c', 3)]

  it('swaps a collection with its neighbour and saves only the two that change', () => {
    const result = moveCollection(list, 'b', -1)!
    expect(result.ordered.map(({ id }) => id)).toEqual(['b', 'a', 'c'])
    expect(result.changes.map(({ item, position }) => [item.id, position])).toEqual([
      ['b', 1],
      ['a', 2],
    ])
  })

  it('moves down as well', () => {
    const result = moveCollection(list, 'b', 1)!
    expect(result.ordered.map(({ id }) => id)).toEqual(['a', 'c', 'b'])
    expect(result.changes.map(({ item, position }) => [item.id, position])).toEqual([
      ['c', 2],
      ['b', 3],
    ])
  })

  it('renumbers a list that repeats positions or skips them', () => {
    const result = moveCollection([at('a', 1), at('b', 1), at('c', 7)], 'b', -1)!
    expect(result.ordered.map(({ id }) => id)).toEqual(['b', 'a', 'c'])
    // `b` keeps its 1; `a` takes 2 and `c` closes the gap.
    expect(result.changes.map(({ item, position }) => [item.id, position])).toEqual([
      ['a', 2],
      ['c', 3],
    ])
  })

  it('does nothing past either end or for an unknown collection', () => {
    expect(moveCollection(list, 'a', -1)).toBeUndefined()
    expect(moveCollection(list, 'c', 1)).toBeUndefined()
    expect(moveCollection(list, 'zzz', 1)).toBeUndefined()
    expect(moveCollection([], 'a', 1)).toBeUndefined()
  })

  it('does not change the list it is given', () => {
    moveCollection(list, 'b', -1)
    expect(list.map(({ id }) => id)).toEqual(['a', 'b', 'c'])
  })
})
