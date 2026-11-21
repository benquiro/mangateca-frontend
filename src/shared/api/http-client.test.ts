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
  it('returns a text/csv body as text, for the newsletter export', async () => {
    server.use(
      http.get(
        '/api/v1/admin/newsletter-subscriptions/export',
        () => new HttpResponse('email\nana@mail.cl\n', { headers: { 'Content-Type': 'text/csv' } }),
      ),
    )

    expect(await httpClient('/api/v1/admin/newsletter-subscriptions/export')).toBe(
      'email\nana@mail.cl\n',
    )
  })

  it('still parses JSON bodies and leaves an empty body undefined', async () => {
    server.use(
      http.get('/api/v1/genres', () => HttpResponse.json({ content: [1] })),
      http.delete('/api/v1/wishlist/1', () => new HttpResponse(null, { status: 204 })),
    )

    expect(await httpClient('/api/v1/genres')).toEqual({ content: [1] })
    expect(await httpClient('/api/v1/wishlist/1', { method: 'DELETE' })).toBeUndefined()
  })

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

  describe('hardening', () => {
    it('retries with the current token, without renewing again, when another request already renewed it', async () => {
      setAccessToken('old')
      let refreshCalls = 0
      const seen: (string | null)[] = []
      server.use(
        http.post('/api/v1/auth/refresh', () => {
          refreshCalls += 1
          return HttpResponse.json({ access_token: 'newer', token_type: 'Bearer', expires_in: 900 })
        }),
        http.get('/api/v1/carts/me', async ({ request }) => {
          const authorization = request.headers.get('Authorization')
          seen.push(authorization)
          if (authorization === 'Bearer old') {
            await new Promise((resolve) => setTimeout(resolve, 20))
            return problem(401)
          }
          return HttpResponse.json({ ok: true })
        }),
      )

      const pending = httpClient('/api/v1/carts/me')
      setAccessToken('renewed-by-someone-else')
      await expect(pending).resolves.toEqual({ ok: true })

      expect(refreshCalls).toBe(0)
      expect(seen).toEqual(['Bearer old', 'Bearer renewed-by-someone-else'])
    })

    it.each([
      ['a 503', () => problem(503), 503],
      ['a 429', () => problem(429, {}, { 'Retry-After': '60' }), 429],
      ['a network error', () => HttpResponse.error(), 0],
    ])(
      'keeps the session when the renewal fails with %s',
      async (_name, refreshResponse, status) => {
        setAccessToken('expired')
        server.use(
          http.post('/api/v1/auth/refresh', refreshResponse),
          http.get('/api/v1/carts/me', () => problem(401)),
        )
        const expired = vi.fn()
        const stop = onSessionExpired(expired)

        await expect(httpClient('/api/v1/carts/me')).rejects.toMatchObject({ status })
        stop()

        expect(expired).not.toHaveBeenCalled()
        expect(getAccessToken()).toBe('expired')
      },
    )

    it.each([
      ['a 403', () => problem(403)],
      ['a 200 without an access token', () => HttpResponse.json({})],
      ['a 200 with a non-string token', () => HttpResponse.json({ access_token: { a: 1 } })],
    ])('ends the session when the renewal answers %s', async (_name, refreshResponse) => {
      setAccessToken('expired')
      server.use(
        http.post('/api/v1/auth/refresh', refreshResponse),
        http.get('/api/v1/carts/me', () => problem(401)),
      )
      const expired = vi.fn()
      const stop = onSessionExpired(expired)

      await expect(httpClient('/api/v1/carts/me')).rejects.toMatchObject({ status: 401 })
      stop()

      expect(expired).toHaveBeenCalledTimes(1)
      expect(getAccessToken()).toBeNull()
    })

    it.each([
      '/api/v1/auth/register',
      '/api/v1/auth/logout',
      '/api/v1/auth/password-resets',
      '/api/v1/auth/login?remember=1',
    ])('never renews after a 401 from %s', async (url) => {
      let refreshCalls = 0
      server.use(
        http.post('/api/v1/auth/refresh', () => {
          refreshCalls += 1
          return problem(401)
        }),
        http.post(`http://localhost:5173${url.split('?')[0]}`, () => problem(401)),
      )

      await expect(httpClient(url, { method: 'POST' })).rejects.toMatchObject({ status: 401 })

      expect(refreshCalls).toBe(0)
    })

    it('renews after a 401 from /auth/me', async () => {
      setAccessToken('expired')
      server.use(
        http.post('/api/v1/auth/refresh', () =>
          HttpResponse.json({ access_token: 'fresh', token_type: 'Bearer', expires_in: 900 }),
        ),
        http.get('/api/v1/auth/me', ({ request }) =>
          request.headers.get('Authorization') === 'Bearer fresh'
            ? HttpResponse.json({ id: 'u-1' })
            : problem(401),
        ),
      )

      await expect(httpClient('/api/v1/auth/me')).resolves.toEqual({ id: 'u-1' })
    })

    it('logs errors the user cannot fix, with type, status and request id only', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
      server.use(
        http.get('/api/v1/a', () =>
          problem(500, { type: 'about:blank', requestId: 'req-500', detail: 'stack trace here' }),
        ),
        http.post('/api/v1/b', () => problem(422, { requestId: 'req-422' })),
        http.post('/api/v1/c', () => problem(400, { requestId: 'req-400' })),
      )

      await httpClient('/api/v1/a').catch(() => undefined)
      await httpClient('/api/v1/b', { method: 'POST' }).catch(() => undefined)
      await httpClient('/api/v1/c', { method: 'POST' }).catch(() => undefined)

      expect(log).toHaveBeenCalledTimes(3)
      expect(log).toHaveBeenNthCalledWith(1, '[api] unexpected error', {
        type: null,
        status: 500,
        requestId: 'req-500',
      })
      expect(JSON.stringify(log.mock.calls)).not.toContain('stack trace')
      log.mockRestore()
    })

    it('does not log errors the user can act on', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
      server.use(
        http.post('/api/v1/a', () => problem(409, { type: 'urn:mangateca:problem:cart-full' })),
        http.post('/api/v1/b', () =>
          problem(400, { errors: [{ field: 'email', message: 'inválido' }] }),
        ),
        http.get('/api/v1/c', () => problem(404)),
        http.post('/api/v1/d', () => problem(429)),
      )

      await httpClient('/api/v1/a', { method: 'POST' }).catch(() => undefined)
      await httpClient('/api/v1/b', { method: 'POST' }).catch(() => undefined)
      await httpClient('/api/v1/c').catch(() => undefined)
      await httpClient('/api/v1/d', { method: 'POST' }).catch(() => undefined)

      expect(log).not.toHaveBeenCalled()
      log.mockRestore()
    })

    it('ignores a trailing slash in VITE_API_BASE_URL', async () => {
      vi.stubEnv('VITE_API_BASE_URL', 'http://api.test///')
      vi.resetModules()
      const { httpClient: freshClient } = await import('./http-client')
      let url = ''
      server.use(
        http.get('http://api.test/api/v1/genres', ({ request }) => {
          url = request.url
          return HttpResponse.json({})
        }),
      )

      await freshClient('/api/v1/genres')
      vi.unstubAllEnvs()

      expect(url).toBe('http://api.test/api/v1/genres')
    })
  })
})
