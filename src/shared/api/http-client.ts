import { ApiError } from './api-error'
import { getAccessToken, markSessionExpired, setAccessToken } from './access-token'

// A trailing slash would turn `/api/v1/...` into `//api/v1/...`.
const BASE_URL = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(
  /\/+$/,
  '',
)
const API_PREFIX = '/api/v1/'
const AUTH_PREFIX = `${API_PREFIX}auth/`
const REFRESH_URL = `${AUTH_PREFIX}refresh`
const ME_URL = `${AUTH_PREFIX}me`
// The refresh endpoint answers these when the cookie is missing, expired or already revoked.
const REFRESH_REJECTED = [401, 403]
const UNEXPECTED_CLIENT_STATUSES = [405, 415, 422]

/** Error type that the generated hooks use for `error` (Orval requires the type parameter). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type ErrorType<_Error = unknown> = ApiError

export type RefreshResult =
  | { kind: 'renewed'; token: string }
  /** The cookie is not valid: there is no session to keep. */
  | { kind: 'rejected' }
  /** Network error, 429 or 5xx: the cookie may still be valid, so the session is not lost. */
  | { kind: 'unavailable'; error: ApiError }

let refreshInFlight: Promise<RefreshResult> | null = null

/**
 * Renews the access token with the refresh cookie. Concurrent callers share one request,
 * because the backend rotates the cookie on every use.
 */
export function refreshAccessToken(): Promise<RefreshResult> {
  refreshInFlight ??= requestNewToken().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

/** Resolves when no renewal is running; lets a sign-out wait for one that started earlier. */
export async function waitForRefresh() {
  await refreshInFlight
}

async function requestNewToken(): Promise<RefreshResult> {
  let response: Response
  try {
    response = await fetch(BASE_URL + REFRESH_URL, { method: 'POST', credentials: 'include' })
  } catch (cause) {
    return { kind: 'unavailable', error: ApiError.network(cause) }
  }

  const body = safeJson(await response.text().catch(() => ''))
  if (response.ok) {
    const token = (body as { access_token?: unknown } | undefined)?.access_token
    if (typeof token === 'string' && token) {
      setAccessToken(token)
      return { kind: 'renewed', token }
    }
    setAccessToken(null)
    return { kind: 'rejected' }
  }

  if (REFRESH_REJECTED.includes(response.status)) {
    setAccessToken(null)
    return { kind: 'rejected' }
  }
  return { kind: 'unavailable', error: ApiError.fromProblem(response, body) }
}

/** Only `/auth/me` needs a session; the rest of `/auth/*` is public or manages it itself. */
function renewsOn401(url: string) {
  const path = url.split('?')[0]
  return !path.startsWith(AUTH_PREFIX) || path === ME_URL
}

/** Custom fetch used by every generated endpoint (Orval `mutator`). */
export async function httpClient<T>(url: string, init: RequestInit = {}): Promise<T> {
  const sentToken = getAccessToken()
  let response = await send(url, init, sentToken)

  if (response.status === 401 && renewsOn401(url)) {
    // Another request may have renewed the token while this one was in flight.
    const current = getAccessToken()
    let token = current && current !== sentToken ? current : null

    if (!token) {
      const result = await refreshAccessToken()
      if (result.kind === 'unavailable') throw result.error
      token = result.kind === 'renewed' ? result.token : null
    }

    if (token) response = await send(url, init, token)
    if (!token || response.status === 401) markSessionExpired()
  }

  return parse<T>(response)
}

async function send(url: string, init: RequestInit, token: string | null): Promise<Response> {
  const headers = new Headers(init.headers)
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`)
  const usesCookie = url.startsWith(AUTH_PREFIX)

  try {
    return await fetch(BASE_URL + url, {
      ...init,
      headers,
      credentials: usesCookie ? 'include' : init.credentials,
    })
  } catch (cause) {
    throw ApiError.network(cause)
  }
}

async function parse<T>(response: Response): Promise<T> {
  const text = await response.text()
  const body: unknown = text ? safeJson(text) : undefined

  if (!response.ok) {
    const error = ApiError.fromProblem(response, body)
    logIfUnexpected(error)
    throw error
  }
  // The only non-JSON answer is the newsletter CSV export: hand it over as text.
  if (response.headers.get('Content-Type')?.startsWith('text/')) return text as T
  return body as T
}

/** Errors the user cannot fix and the frontend should not cause: leave a trace for support. */
function logIfUnexpected(error: ApiError) {
  const unexpected =
    error.status >= 500 ||
    UNEXPECTED_CLIENT_STATUSES.includes(error.status) ||
    (error.status === 400 && error.errors.length === 0)
  if (unexpected) {
    console.error('[api] unexpected error', {
      type: error.type,
      status: error.status,
      requestId: error.requestId,
    })
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
