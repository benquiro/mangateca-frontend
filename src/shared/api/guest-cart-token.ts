// Credential of the visitor's cart (`Guest-Cart-Token`). It is returned once by
// `POST /guest-carts`, so it is the only API credential kept in localStorage.
const STORAGE_KEY = 'mangateca.guest-cart-token'
export const GUEST_CART_HEADER = 'Guest-Cart-Token'

export function getGuestCartToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function setGuestCartToken(token: string) {
  try {
    localStorage.setItem(STORAGE_KEY, token)
  } catch {
    // Storage unavailable (private mode): the visitor keeps a cart only until the next reload.
  }
}

export function clearGuestCartToken() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clear.
  }
}

/** Headers for the guest cart endpoints; empty when there is no credential. */
export function guestCartHeaders(): Record<string, string> {
  const token = getGuestCartToken()
  return token ? { [GUEST_CART_HEADER]: token } : {}
}
