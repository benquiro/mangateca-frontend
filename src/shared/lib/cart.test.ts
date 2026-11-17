import { freeShippingProgress, isCartBlocked } from './cart'
import { pluralize } from './format'

describe('isCartBlocked', () => {
  it('is false when every line is available', () => {
    expect(isCartBlocked([{ status: 'AVAILABLE' }, { status: 'AVAILABLE' }])).toBe(false)
    expect(isCartBlocked([])).toBe(false)
  })

  it.each(['INSUFFICIENT_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE'] as const)(
    'is true when a line is %s',
    (status) => {
      expect(isCartBlocked([{ status: 'AVAILABLE' }, { status }])).toBe(true)
    },
  )
})

describe('freeShippingProgress', () => {
  it('is the share of the threshold already reached', () => {
    expect(freeShippingProgress(20_000, 30_000)).toBeCloseTo(0.4)
  })

  it('is complete when nothing is missing', () => {
    expect(freeShippingProgress(52_000, 0)).toBe(1)
  })

  it('starts at zero for an empty subtotal', () => {
    expect(freeShippingProgress(0, 50_000)).toBe(0)
  })
})

describe('pluralize', () => {
  it('uses the singular only for one', () => {
    expect(pluralize(1, 'unidad', 'unidades')).toBe('1 unidad')
    expect(pluralize(2, 'unidad', 'unidades')).toBe('2 unidades')
    expect(pluralize(0, 'unidad', 'unidades')).toBe('0 unidades')
  })
})
