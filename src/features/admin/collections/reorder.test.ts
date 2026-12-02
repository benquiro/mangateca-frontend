import { describe, expect, it } from 'vitest'

import { moveCollection } from './reorder'

const at = (id: string, position: number) => ({ id, position })

describe('moveCollection', () => {
  const list = [at('a', 1), at('b', 2), at('c', 3)]

  it('going up takes the neighbour position, so the API pushes the neighbour down', () => {
    expect(moveCollection(list, 'b', -1)).toEqual({ position: 1 })
  })

  it('going down takes the place after the neighbour', () => {
    expect(moveCollection(list, 'b', 1)).toEqual({ position: 4 })
    expect(moveCollection(list, 'a', 1)).toEqual({ position: 3 })
  })

  it('does nothing past either end or for an unknown collection', () => {
    expect(moveCollection(list, 'a', -1)).toBeUndefined()
    expect(moveCollection(list, 'c', 1)).toBeUndefined()
    expect(moveCollection(list, 'zzz', 1)).toBeUndefined()
    expect(moveCollection([], 'a', 1)).toBeUndefined()
  })
})
