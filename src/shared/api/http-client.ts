import { ApiError } from './api-error'
import { getAccessToken, markSessionExpired, setAccessToken } from './access-token'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''
const REFRESH_URL = '/api/v1/auth/refresh'
// Failing credentials must never trigger a token renewal.
const NO_RENEWAL_URLS = ['/api/v1/auth/login', REFRESH_URL]

/** Error type that the generated hooks use for `error` (Orval requires the type parameter). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type ErrorType<_Error = unknown> = ApiError

let refreshInFlight: Promise<string | null> | null = null

/**
 * Renews the access token with the refresh cookie. Concurrent callers share one request,
 * because the backend rotates the cookie on every use.
 */
export function refreshAccessToken(): Promise<string | null> {
  refreshInFlight ??= requestNewToken().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function requestNewToken(): Promise<string | null> {
  try {
    const response = await fetch(BASE_URL + REFRESH_URL, {
      method: 'POST',
      credentials: 'include',
    })
    if (!response.ok) {
      setAccessToken(null)
      return null
    }
    const body = (await response.json()) as { access_token?: string }
    const token = body.access_token ?? null
    setAccessToken(token)
    return token
  } catch {
    setAccessToken(null)
    return null
  }
}

/** Custom fetch used by every generated endpoint (Orval `mutator`). */
export async function httpClient<T>(url: string, init: RequestInit = {}): Promise<T> {
  let response = await send(url, init, getAccessToken())

  if (response.status === 401 && !NO_RENEWAL_URLS.includes(url)) {
    const token = await refreshAccessToken()
    if (token) response = await send(url, init, token)
    if (!token || response.status === 401) {
      markSessionExpired()
    }
  }

  return parse<T>(response)
}

async function send(url: string, init: RequestInit, token: string | null): Promise<Response> {
  const headers = new Headers(init.headers)
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`)
  const usesCookie = url.startsWith('/api/v1/auth/')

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

  if (!response.ok) throw ApiError.fromProblem(response, body)
  return body as T
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
