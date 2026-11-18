import { cardBrand, formatCardNumber, formatExpiry, isValidExpiry } from './card'
import { simulatedTokenizer } from './card-tokenizer'

describe('card helpers', () => {
  it('detects Visa, Mastercard and American Express from the first digits', () => {
    expect(cardBrand('4111')).toBe('visa')
    expect(cardBrand('5105')).toBe('mastercard')
    expect(cardBrand('2221')).toBe('mastercard')
    expect(cardBrand('3782')).toBe('amex')
    expect(cardBrand('3411')).toBe('amex')
    expect(cardBrand('6011')).toBeNull()
    expect(cardBrand('')).toBeNull()
  })

  it('groups the number 4 by 4, or 4-6-5 for American Express', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('4111-1111 11')).toBe('4111 1111 11')
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005')
  })

  it('formats the expiry as MM/AA and drops what is not a digit', () => {
    expect(formatExpiry('0829')).toBe('08/29')
    expect(formatExpiry('08')).toBe('08')
    expect(formatExpiry('0a8/2x9')).toBe('08/29')
  })

  it('accepts an expiry only with a real month that has not ended', () => {
    const now = new Date(2026, 10, 18)
    expect(isValidExpiry('11/26', now)).toBe(true)
    expect(isValidExpiry('10/26', now)).toBe(false)
    expect(isValidExpiry('08/29', now)).toBe(true)
    expect(isValidExpiry('13/29', now)).toBe(false)
    expect(isValidExpiry('00/29', now)).toBe(false)
    expect(isValidExpiry('8/29', now)).toBe(false)
  })
})

describe('simulated tokenizer', () => {
  const card = (number: string) => ({ number, name: 'CAMILA ROJAS', expiry: '08/29', cvc: '123' })

  it.each([
    ['4000 0000 0000 0002', 'tok_declined'],
    ['4000 0000 0000 0003', 'tok_timeout'],
    ['4000 0000 0000 0004', 'tok_pending'],
    ['4000 0000 0000 0005', 'tok_duplicate_webhook'],
  ])('%s becomes %s', async (number, token) => {
    expect(await simulatedTokenizer.tokenize(card(number))).toBe(token)
  })

  it('gives any other card a new tok_ token each time, within the 100 characters of the API', async () => {
    const first = await simulatedTokenizer.tokenize(card('4111 1111 1111 1111'))
    const second = await simulatedTokenizer.tokenize(card('4111 1111 1111 1111'))
    expect(first).toMatch(/^tok_[0-9a-f-]{36}$/)
    expect(second).not.toBe(first)
    expect(first.length).toBeLessThanOrEqual(100)
  })

  it('never puts the card data in the token', async () => {
    const token = await simulatedTokenizer.tokenize(card('4111 1111 1111 1111'))
    expect(token).not.toContain('4111')
    expect(token).not.toContain('CAMILA')
  })
})
