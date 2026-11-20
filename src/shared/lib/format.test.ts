import {
  formatClp,
  formatClpCompact,
  formatDate,
  formatDateTime,
  formatDayMonth,
  formatRecentDay,
  formatTime,
} from './format'

describe('formatClp', () => {
  it('uses the peso sign, dot thousands and no decimals', () => {
    expect(formatClp(8990)).toBe('$8.990')
    expect(formatClp(0)).toBe('$0')
    expect(formatClp(1250000)).toBe('$1.250.000')
  })
})

describe('formatClpCompact', () => {
  it('abbreviates thousands and millions', () => {
    expect(formatClpCompact(225000)).toBe('$225 mil')
    expect(formatClpCompact(4500000)).toBe('$4,5 M')
    expect(formatClpCompact(2000000)).toBe('$2 M')
    expect(formatClpCompact(850)).toBe('$850')
  })
})

describe('dates in Chilean Spanish', () => {
  it('formats a calendar day without shifting it by the time zone', () => {
    expect(formatDate('2026-11-16')).toBe('16 nov. 2026')
    expect(formatDate('2026-01-01')).toBe('1 ene. 2026')
    expect(formatDate('2026-12-31')).toBe('31 dic. 2026')
  })

  it('formats day and month for nearby releases', () => {
    expect(formatDayMonth('2026-12-12')).toBe('12 de dic.')
  })

  it('formats an instant with the time in 24 hours', () => {
    expect(formatDateTime(new Date(2026, 10, 16, 14, 30))).toBe('16 nov. 2026, 14:30')
    expect(formatDateTime(new Date(2026, 10, 16, 0, 5))).toBe('16 nov. 2026, 00:05')
    expect(formatTime(new Date(2026, 10, 16, 14, 30))).toBe('14:30')
    expect(formatTime(new Date(2026, 10, 16, 0, 5))).toBe('00:05')
  })

  it('accepts a Date', () => {
    expect(formatDate(new Date(2026, 10, 4))).toBe('4 nov. 2026')
  })
})

describe('formatRecentDay', () => {
  const now = new Date(2026, 10, 20, 15, 0)

  it('says "hoy" and "ayer" by calendar day, not by 24-hour distance', () => {
    expect(formatRecentDay(new Date(2026, 10, 20, 0, 5), now)).toBe('hoy')
    expect(formatRecentDay(new Date(2026, 10, 19, 23, 59), now)).toBe('ayer')
  })

  it('falls back to the short date', () => {
    expect(formatRecentDay(new Date(2026, 10, 2, 9, 0), now)).toBe('2 nov.')
    expect(formatRecentDay('2026-11-21', now)).toBe('21 nov.')
  })
})
