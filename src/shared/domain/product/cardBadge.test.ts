import { cardBadge } from './cardBadge'

const NOW = new Date('2026-11-21T12:00:00')

describe('cardBadge', () => {
  it('is empty for an ordinary product', () => {
    expect(cardBadge({ available: true, lowStock: false }, NOW)).toBeUndefined()
  })

  it('sold out wins over everything else', () => {
    expect(
      cardBadge({ available: false, lowStock: true, offer: { previousPrice: 9000 } }, NOW),
    ).toBe('sold-out')
  })

  it('a title that comes out later is "Próximamente"', () => {
    expect(cardBadge({ available: true, publicationDate: '2026-12-12' }, NOW)).toBe('upcoming')
    expect(cardBadge({ available: true, publicationDate: '2026-11-21' }, NOW)).toBeUndefined()
  })

  it('a sale wins over low stock, and low stock over new', () => {
    const addedAt = '2026-11-20T10:00:00Z'
    expect(cardBadge({ lowStock: true, offer: { previousPrice: 9000 }, addedAt }, NOW)).toBe('sale')
    expect(cardBadge({ lowStock: true, addedAt }, NOW)).toBe('last-units')
    expect(cardBadge({ addedAt }, NOW)).toBe('new')
  })

  it('"Novedad" ends 30 days after the first publication', () => {
    expect(cardBadge({ addedAt: '2026-10-23T12:00:00' }, NOW)).toBe('new')
    expect(cardBadge({ addedAt: '2026-10-22T11:00:00' }, NOW)).toBeUndefined()
    expect(cardBadge({ addedAt: null }, NOW)).toBeUndefined()
  })
})
