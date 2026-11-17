// The access token lives only in memory: never in localStorage or sessionStorage.
// A page reload loses it on purpose; the HttpOnly refresh cookie restores the session.
let accessToken: string | null = null
const listeners = new Set<() => void>()

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token: string | null) {
  accessToken = token
  if (token) sessionExpiredNotified = false
}

// Makes sure several failed requests report an expired session only once.
let sessionExpiredNotified = false

export function markSessionExpired() {
  if (sessionExpiredNotified) return false
  sessionExpiredNotified = true
  accessToken = null
  listeners.forEach((listener) => listener())
  return true
}

export function onSessionExpired(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
