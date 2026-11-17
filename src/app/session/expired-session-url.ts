const LOGIN_PATH = '/login'

export const isLoginRoute = (pathname: string) => pathname.startsWith(LOGIN_PATH)

/** `/login?redirect=<current route>&reason=expired`: the login page shows the expired notice. */
export function expiredSessionUrl(currentRoute: string) {
  const params = new URLSearchParams({ redirect: currentRoute, reason: 'expired' })
  return `${LOGIN_PATH}?${params}`
}
