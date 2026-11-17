import { http, HttpResponse } from 'msw'

import { server } from '@/test/server'

import { getAccessToken, onSessionExpired, setAccessToken } from './access-token'
import { ApiError } from './api-error'
import { httpClient } from './http-client'

const PROBLEM = 'application/problem+json'

function problem(status: number, body: Record<string, unknown> = {}, headers = {}) {
  return HttpResponse.json(body, { status, headers: { 'Content-Type': PROBLEM, ...headers } })
}

afterEach(() => {
  setAccessToken(null)
  localStorage.clear()
  sessionStorage.clear()
})

describe('httpClient', () => {
  it('sends the access token as a Bearer header', async () => {
    setAccessToken('token-1')
    let authorization: string | null = null
    server.use(
      http.get('/api/v1/genres', ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({ content: [] })
      }),
    )

    await httpClient('/api/v1/genres')

    expect(authorization).toBe('Bearer token-1')
  })

  it('sends no Authorization header without a session', async () => {
    let authorization: string | null = 'unset'
    server.use(
      http.get('/api/v1/genres', ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({})
      }),
    )

    await httpClient('/api/v1/genres')

    expect(authorization).toBeNull()
  })

  it('keeps the token out of localStorage and sessionStorage', async () => {
    server.use(
      http.post('/api/v1/auth/refresh', () =>
        HttpResponse.json({ access_token: 'secret-token', token_type: 'Bearer', expires_in: 900 }),
      ),
      http.get('/api/v1/auth/me', () => HttpResponse.json({ id: '1' })),
    )
    setAccessToken('secret-token')
    await httpClient('/api/v1/auth/me')

    const stored = JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage })
    expect(stored).not.toContain('secret-token')
    expect(localStorage.length + sessionStorage.length).toBe(0)
  })

  it('returns undefined for 204 responses', async () => {
    server.use(http.post('/api/v1/auth/logout', () => new HttpResponse(null, { status: 204 })))

    await expect(httpClient('/api/v1/auth/logout', { method: 'POST' })).resolves.toBeUndefined()
  })

  describe('renewal after a 401', () => {
    it('renews once for three simultaneous 401s and repeats the three requests', async () => {
      setAccessToken('expired')
      let refreshCalls = 0
      const retried: (string | null)[] = []
      server.use(
        http.post('/api/v1/auth/refresh', async () => {
          refreshCalls += 1
          await new Promise((resolve) => setTimeout(resolve, 20))
          return HttpResponse.json({ access_token: 'fresh', token_type: 'Bearer', expires_in: 900 })
        }),
        http.get('/api/v1/carts/me', ({ request }) => {
          const authorization = request.headers.get('Authorization')
          if (authorization === 'Bearer expired') return problem(401)
          retried.push(authorization)
          return HttpResponse.json({ ok: true })
        }),
      )

      const results = await Promise.all([
        httpClient('/api/v1/carts/me'),
        httpClient('/api/v1/carts/me'),
        httpClient('/api/v1/carts/me'),
      ])

      expect(refreshCalls).toBe(1)
      expect(retried).toEqual(['Bearer fresh', 'Bearer fresh', 'Bearer fresh'])
      expect(results).toEqual([{ ok: true }, { ok: true }, { ok: true }])
      expect(getAccessToken()).toBe('fresh')
    })

    it('reports an expired session once and clears the token when renewal fails', async () => {
      setAccessToken('expired')
      server.use(
        http.post('/api/v1/auth/refresh', () =>
          problem(401, { type: 'urn:mangateca:problem:invalid-refresh-token' }),
        ),
        http.get('/api/v1/carts/me', () => problem(401)),
      )
      const expired = vi.fn()
      const stop = onSessionExpired(expired)

      const results = await Promise.allSettled([
        httpClient('/api/v1/carts/me'),
        httpClient('/api/v1/carts/me'),
        httpClient('/api/v1/carts/me'),
      ])
      stop()

      expect(results.every((result) => result.status === 'rejected')).toBe(true)
      expect(expired).toHaveBeenCalledTimes(1)
      expect(getAccessToken()).toBeNull()
    })

    it('does not try to renew when the login credentials are wrong', async () => {
      let refreshCalls = 0
      server.use(
        http.post('/api/v1/auth/refresh', () => {
          refreshCalls += 1
          return problem(401)
        }),
        http.post('/api/v1/auth/login', () =>
          problem(401, { type: 'urn:mangateca:problem:invalid-credentials' }),
        ),
      )
      const expired = vi.fn()
      const stop = onSessionExpired(expired)

      await expect(httpClient('/api/v1/auth/login', { method: 'POST' })).rejects.toMatchObject({
        status: 401,
        type: 'invalid-credentials',
      })
      stop()

      expect(refreshCalls).toBe(0)
      expect(expired).not.toHaveBeenCalled()
    })

    it('reports an expired session when the repeated request is still rejected', async () => {
      setAccessToken('expired')
      server.use(
        http.post('/api/v1/auth/refresh', () =>
          HttpResponse.json({ access_token: 'fresh', token_type: 'Bearer', expires_in: 900 }),
        ),
        http.get('/api/v1/users/me', () => problem(401)),
      )
      const expired = vi.fn()
      const stop = onSessionExpired(expired)

      await expect(httpClient('/api/v1/users/me')).rejects.toMatchObject({ status: 401 })
      stop()

      expect(expired).toHaveBeenCalledTimes(1)
    })
  })

  describe('errors', () => {
    it('throws an ApiError with the problem code, field errors and request id', async () => {
      server.use(
        http.post('/api/v1/auth/register', () =>
          problem(400, {
            type: 'about:blank',
            status: 400,
            detail: 'Validation failed',
            requestId: 'req-1',
            errors: [{ field: 'email', message: 'correo inválido' }],
          }),
        ),
        http.post('/api/v1/orders', () =>
          problem(409, {
            type: 'urn:mangateca:problem:cart-not-purchasable',
            status: 409,
            lines: [{ productId: 'p1', status: 'OUT_OF_STOCK' }],
          }),
        ),
      )

      const validation = await httpClient('/api/v1/auth/register', { method: 'POST' }).catch(
        (error: unknown) => error,
      )
      expect(validation).toBeInstanceOf(ApiError)
      expect(validation).toMatchObject({
        status: 400,
        type: null,
        requestId: 'req-1',
        errors: [{ field: 'email', message: 'correo inválido' }],
      })

      const conflict = await httpClient('/api/v1/orders', { method: 'POST' }).catch(
        (error: unknown) => error as ApiError,
      )
      expect(conflict).toMatchObject({ status: 409, type: 'cart-not-purchasable' })
      expect((conflict as ApiError).extensions.lines).toEqual([
        { productId: 'p1', status: 'OUT_OF_STOCK' },
      ])
    })

    it('reads Retry-After and falls back to the X-Request-Id header', async () => {
      server.use(
        http.post('/api/v1/contact-messages', () =>
          problem(429, {}, { 'Retry-After': '900', 'X-Request-Id': 'req-header' }),
        ),
      )

      await expect(
        httpClient('/api/v1/contact-messages', { method: 'POST' }),
      ).rejects.toMatchObject({
        status: 429,
        retryAfterSeconds: 900,
        requestId: 'req-header',
      })
    })

    it('throws a network ApiError (status 0) when there is no response', async () => {
      server.use(http.get('/api/v1/genres', () => HttpResponse.error()))

      const error = await httpClient('/api/v1/genres').catch((caught: unknown) => caught)

      expect(error).toBeInstanceOf(ApiError)
      expect((error as ApiError).isNetworkError).toBe(true)
    })
  })
})
