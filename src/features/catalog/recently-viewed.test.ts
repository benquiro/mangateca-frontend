import { vi } from 'vitest'

import type { ProductDetailResponse } from '@/shared/api/generated/model'

import { MAX_RECENT, readRecentlyViewed, rememberProduct } from './recently-viewed'

const detail = (id: string): ProductDetailResponse => ({
  id,
  title: `Title ${id}`,
  price: 8990,
  coverUrl: `https://img.example/${id}.jpg`,
  authors: [{ id: 'a-1', name: 'Autor' }],
  offer: null,
})

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('recently viewed products', () => {
  it('keeps the newest first and never repeats a product', () => {
    rememberProduct(detail('p-1'))
    rememberProduct(detail('p-2'))
    rememberProduct(detail('p-1'))

    expect(readRecentlyViewed().map((product) => product.id)).toEqual(['p-1', 'p-2'])
  })

  it('keeps at most the last MAX_RECENT products', () => {
    for (let index = 0; index < MAX_RECENT + 3; index += 1) rememberProduct(detail(`p-${index}`))

    const ids = readRecentlyViewed().map((product) => product.id)
    expect(ids).toHaveLength(MAX_RECENT)
    expect(ids[0]).toBe(`p-${MAX_RECENT + 2}`)
  })

  it('ignores storage that is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(() => rememberProduct(detail('p-1'))).not.toThrow()
    expect(readRecentlyViewed()).toEqual([])
  })

  it('ignores stored data that is not a list of products', () => {
    localStorage.setItem('mangateca.recently-viewed', '{"oops":true}')
    expect(readRecentlyViewed()).toEqual([])
    localStorage.setItem('mangateca.recently-viewed', 'not json')
    expect(readRecentlyViewed()).toEqual([])
  })
})
