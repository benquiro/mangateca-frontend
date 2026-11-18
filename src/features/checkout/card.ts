import type { CardBrand } from './CardBrandLogos'

/** Brand from the first digits: Visa `4`, Mastercard `51–55` and `22–27`, American Express `34` and `37`. */
export function cardBrand(digits: string): CardBrand | null {
  if (/^4/.test(digits)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard'
  if (/^3[47]/.test(digits)) return 'amex'
  return null
}

/** Digits only, up to 19. */
export function cardDigits(value: string) {
  return value.replace(/\D/g, '').slice(0, 19)
}

/** Groups the number as the card prints it: 4-4-4-4, or 4-6-5 for American Express. */
export function formatCardNumber(value: string) {
  const digits = cardDigits(value)
  if (cardBrand(digits) === 'amex') {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean).join(' ')
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** `0829` → `08/29`; anything else the customer types is dropped. */
export function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** `MM/AA` with a real month and a month that has not ended yet. */
export function isValidExpiry(value: string, now = new Date()) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  // The card works until the end of its last month.
  return new Date(year, month) > now
}
