import { percentChange, periodRanges } from './periods'

const TODAY = new Date(2026, 10, 16) // 16 Nov 2026

describe('periodRanges', () => {
  it('7 days: the last seven days by day, against the seven before', () => {
    expect(periodRanges('7d', TODAY)).toEqual({
      groupBy: 'DAY',
      current: { from: '2026-11-10', to: '2026-11-16' },
      previous: { from: '2026-11-03', to: '2026-11-09' },
    })
  })

  it('30 days: the last thirty days by day, against the thirty before', () => {
    expect(periodRanges('30d', TODAY)).toEqual({
      groupBy: 'DAY',
      current: { from: '2026-10-18', to: '2026-11-16' },
      previous: { from: '2026-09-18', to: '2026-10-17' },
    })
  })

  it('12 months: from the first day of the month eleven months back, by month, against the twelve before', () => {
    expect(periodRanges('12m', TODAY)).toEqual({
      groupBy: 'MONTH',
      current: { from: '2025-12-01', to: '2026-11-16' },
      previous: { from: '2024-12-01', to: '2025-11-30' },
    })
  })
})

describe('percentChange', () => {
  it('rounds the change against the previous figure', () => {
    expect(percentChange(114, 100)).toBe(14)
    expect(percentChange(80, 100)).toBe(-20)
    expect(percentChange(1, 3)).toBe(-67)
    expect(percentChange(100, 100)).toBe(0)
  })

  it('has no change to show when the previous period had none', () => {
    expect(percentChange(5, 0)).toBeNull()
    expect(percentChange(0, 0)).toBeNull()
  })
})
