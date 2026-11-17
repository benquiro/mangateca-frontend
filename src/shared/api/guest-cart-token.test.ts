import {
  clearGuestCartToken,
  getGuestCartToken,
  guestCartHeaders,
  setGuestCartToken,
} from './guest-cart-token'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('guest cart token', () => {
  it('stores, reads and clears the credential in localStorage', () => {
    expect(getGuestCartToken()).toBeNull()

    setGuestCartToken('guest-123')
    expect(getGuestCartToken()).toBe('guest-123')
    expect(guestCartHeaders()).toEqual({ 'Guest-Cart-Token': 'guest-123' })

    clearGuestCartToken()
    expect(getGuestCartToken()).toBeNull()
    expect(guestCartHeaders()).toEqual({})
  })

  it('keeps working when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('denied')
    })

    expect(() => setGuestCartToken('x')).not.toThrow()
    expect(getGuestCartToken()).toBeNull()
    expect(() => clearGuestCartToken()).not.toThrow()
  })
})
