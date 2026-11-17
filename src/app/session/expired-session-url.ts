const LOGIN_PATH = '/login'

/** True for `/login` and anything below it, but not for `/login-help`. */
export const isLoginRoute = (pathname: string) =>
  pathname === LOGIN_PATH || pathname.startsWith(`${LOGIN_PATH}/`)

/**
 * Keeps a `redirect` value inside the app: a path starting with a single `/`.
 * Absolute URLs, `//host` and `/\host` would leave the site after signing in.
 */
export function safeRedirect(value: string | null | undefined, fallback = '/') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback
  }
  return value
}

/** `/login?redirect=<current route>&reason=expired`: the login page shows the expired notice. */
export function expiredSessionUrl(currentRoute: string) {
  const params = new URLSearchParams({ redirect: safeRedirect(currentRoute), reason: 'expired' })
  return `${LOGIN_PATH}?${params}`
}
