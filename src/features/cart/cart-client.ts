import {
  addCartItem,
  addGuestCartItem,
  createGuestCart,
  getGuestCart,
  getMyCart,
  mergeGuestCart,
  removeCartItem,
  removeGuestCartItem,
  setCartItemQuantity,
  updateGuestCartItem,
} from '@/shared/api/generated/endpoints/cart/cart'
import type { CartResponse, MergeGuestCartResponse } from '@/shared/api/generated/model'
import { isApiError } from '@/shared/api/api-error'
import {
  clearGuestCartToken,
  getGuestCartToken,
  guestCartHeaders,
  setGuestCartToken,
} from '@/shared/api/guest-cart-token'

export const EMPTY_CART: CartResponse = {
  items: [],
  missingForFreeShipping: 0,
  productsSubtotal: 0,
  shippingCost: 0,
  total: 0,
  totalQuantity: 0,
}

/** Cache key of the cart: a signed-in account and a visitor never share an entry. */
export const cartKey = (authenticated: boolean) =>
  ['cart', authenticated ? 'account' : 'guest'] as const

/** The visitor's credential expired or was already merged (404), or is malformed (400). */
function isGuestCredentialGone(error: unknown, statuses: readonly number[]) {
  return isApiError(error) && statuses.includes(error.status)
}

/** Runs a guest call; when the credential is gone it is dropped, so the visitor starts clean. */
async function withGuestCredential<T>(call: () => Promise<T>, statuses: readonly number[] = [404]) {
  try {
    return await call()
  } catch (error) {
    if (isGuestCredentialGone(error, statuses)) clearGuestCartToken()
    throw error
  }
}

export async function fetchCart(authenticated: boolean): Promise<CartResponse> {
  if (authenticated) return getMyCart()
  if (!getGuestCartToken()) return EMPTY_CART
  try {
    return await withGuestCredential(
      () => getGuestCart({ headers: guestCartHeaders() }),
      [400, 404],
    )
  } catch (error) {
    // A credential that expired is not an error for the visitor: the cart is simply empty.
    if (isGuestCredentialGone(error, [400, 404])) return EMPTY_CART
    throw error
  }
}

export async function addItem(
  authenticated: boolean,
  productId: string,
  quantity: number,
): Promise<CartResponse> {
  const body = { productId, quantity }
  if (authenticated) return addCartItem(body)
  if (getGuestCartToken()) {
    try {
      return await withGuestCredential(() =>
        addGuestCartItem(body, { headers: guestCartHeaders() }),
      )
    } catch (error) {
      // The cart expired meanwhile: the product opens a new one below.
      if (!isGuestCredentialGone(error, [404])) throw error
    }
  }
  const created = await createGuestCart(body)
  setGuestCartToken(created.guestCartToken)
  return created.cart
}

export function setQuantity(
  authenticated: boolean,
  productId: string,
  quantity: number,
): Promise<CartResponse> {
  if (authenticated) return setCartItemQuantity(productId, { quantity })
  return withGuestCredential(() =>
    updateGuestCartItem(productId, { quantity }, { headers: guestCartHeaders() }),
  )
}

export function removeItem(authenticated: boolean, productId: string): Promise<CartResponse> {
  if (authenticated) return removeCartItem(productId)
  return withGuestCredential(() => removeGuestCartItem(productId, { headers: guestCartHeaders() }))
}

/**
 * Moves the visitor's cart into the account that just signed in. The credential is spent either
 * way; it is kept only when the server could not be reached, so the next sign-in can try again.
 */
export async function mergeVisitorCart(): Promise<MergeGuestCartResponse | null> {
  const guestCartToken = getGuestCartToken()
  if (!guestCartToken) return null
  try {
    const merged = await mergeGuestCart({ guestCartToken })
    clearGuestCartToken()
    return merged
  } catch (error) {
    if (isGuestCredentialGone(error, [400, 404])) clearGuestCartToken()
    return null
  }
}
