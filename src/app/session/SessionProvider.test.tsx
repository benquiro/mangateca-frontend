import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { useState } from 'react'

import { getAccessToken, setAccessToken } from '@/shared/api/access-token'
import { httpClient } from '@/shared/api/http-client'
import { server } from '@/test/server'

import { expiredSessionUrl, isLoginRoute, safeRedirect } from './expired-session-url'
import { SessionProvider } from './SessionProvider'
import { useSession } from './useSession'

const USER = { id: 'u-1', displayName: 'Camila', email: 'camila@ejemplo.cl', role: 'CUSTOMER' }
const TOKEN = { access_token: 'fresh', token_type: 'Bearer', expires_in: 900 }

function Probe() {
  const { status, user, signOut } = useSession()
  return (
    <div>
      <p>status: {status}</p>
      <p>user: {user?.displayName ?? 'nobody'}</p>
      <button onClick={() => void signOut()}>Salir</button>
    </div>
  )
}

function renderSession(navigate = vi.fn(), queryClient = new QueryClient()) {
  render(
    <QueryClientProvider client={queryClient}>
      <SessionProvider navigate={navigate}>
        <Probe />
      </SessionProvider>
    </QueryClientProvider>,
  )
  return { navigate, queryClient }
}

function useMeEndpoint() {
  server.use(
    http.get('/api/v1/auth/me', ({ request }) =>
      request.headers.get('Authorization') === 'Bearer fresh'
        ? HttpResponse.json(USER)
        : HttpResponse.json(
            {},
            { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
          ),
    ),
  )
}

afterEach(() => {
  setAccessToken(null)
  window.history.replaceState(null, '', '/')
})

describe('SessionProvider', () => {
  it('recovers the session from the refresh cookie without asking for credentials', async () => {
    server.use(http.post('/api/v1/auth/refresh', () => HttpResponse.json(TOKEN)))
    useMeEndpoint()

    const { navigate } = renderSession()

    expect(screen.getByText('status: loading')).toBeInTheDocument()
    expect(await screen.findByText('status: authenticated')).toBeInTheDocument()
    expect(screen.getByText('user: Camila')).toBeInTheDocument()
    expect(getAccessToken()).toBe('fresh')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('treats a visitor without a valid cookie as anonymous, silently', async () => {
    server.use(
      http.post('/api/v1/auth/refresh', () =>
        HttpResponse.json(
          { type: 'urn:mangateca:problem:invalid-refresh-token' },
          { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    )

    const { navigate } = renderSession()

    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
    expect(getAccessToken()).toBeNull()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('goes to /login?redirect=<current route> when the session expires while browsing', async () => {
    window.history.replaceState(null, '', '/account/orders?page=2')
    let refreshes = 0
    server.use(
      http.post('/api/v1/auth/refresh', () => {
        refreshes += 1
        // The first call restores the session on load; later ones fail.
        return refreshes === 1
          ? HttpResponse.json(TOKEN)
          : HttpResponse.json(
              {},
              { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
            )
      }),
      http.get('/api/v1/orders', () =>
        HttpResponse.json(
          {},
          { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    )
    useMeEndpoint()
    const { navigate } = renderSession()
    await screen.findByText('status: authenticated')

    await httpClient('/api/v1/orders').catch(() => undefined)

    await waitFor(() => expect(screen.getByText('status: anonymous')).toBeInTheDocument())
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(navigate).toHaveBeenCalledWith(
      '/login?redirect=%2Faccount%2Forders%3Fpage%3D2&reason=expired',
    )
  })

  it('does not redirect again when the visitor is already on the login page', async () => {
    window.history.replaceState(null, '', '/login')
    server.use(
      http.post('/api/v1/auth/refresh', () =>
        HttpResponse.json(
          {},
          { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
      http.get('/api/v1/carts/me', () =>
        HttpResponse.json(
          {},
          { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    )
    setAccessToken('stale')
    const { navigate } = renderSession()
    await screen.findByText('status: anonymous')

    await httpClient('/api/v1/carts/me').catch(() => undefined)

    expect(navigate).not.toHaveBeenCalled()
  })

  it('signs out: revokes the session, drops the token and clears the query cache', async () => {
    let loggedOut = false
    server.use(
      http.post('/api/v1/auth/refresh', () => HttpResponse.json(TOKEN)),
      http.post('/api/v1/auth/logout', () => {
        loggedOut = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    useMeEndpoint()
    const queryClient = new QueryClient()
    queryClient.setQueryData(['carts', 'me'], { totalQuantity: 3 })
    renderSession(vi.fn(), queryClient)
    await screen.findByText('status: authenticated')

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))

    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
    expect(loggedOut).toBe(true)
    expect(getAccessToken()).toBeNull()
    expect(queryClient.getQueryData(['carts', 'me'])).toBeUndefined()
  })

  it('signs out locally even when the server cannot be reached', async () => {
    server.use(
      http.post('/api/v1/auth/refresh', () => HttpResponse.json(TOKEN)),
      http.post('/api/v1/auth/logout', () => HttpResponse.error()),
    )
    useMeEndpoint()
    renderSession()
    await screen.findByText('status: authenticated')

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))

    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
    expect(getAccessToken()).toBeNull()
  })
})

describe('SessionProvider and queries in flight', () => {
  it('lets a visitor land on a page whose requests started before the session was restored', async () => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => (release = resolve))
    server.use(
      http.post('/api/v1/auth/refresh', () =>
        HttpResponse.json(
          {},
          { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
      http.get('/api/v1/slow', async () => {
        await gate
        return HttpResponse.json({ ok: true })
      }),
    )
    function Page() {
      const slow = useQuery({
        queryKey: ['slow'],
        queryFn: ({ signal }) => httpClient<{ ok: boolean }>('/api/v1/slow', { signal }),
      })
      return <p>page: {slow.data ? 'loaded' : slow.status}</p>
    }
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <SessionProvider navigate={vi.fn()}>
          <Probe />
          <Page />
        </SessionProvider>
      </QueryClientProvider>,
    )

    // The restore ends (anonymous) while the page's request is still running.
    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
    release()

    expect(await screen.findByText('page: loaded')).toBeInTheDocument()
  })
})

describe('SessionProvider edge cases', () => {
  it('starts anonymous, without redirecting, when the renewal fails because the server is down', async () => {
    server.use(
      http.post('/api/v1/auth/refresh', () =>
        HttpResponse.json(
          {},
          { status: 503, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    )

    const { navigate } = renderSession()

    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('stays signed out when the user signs out while the session is still being restored', async () => {
    let releaseRefresh = () => {}
    const refreshGate = new Promise<void>((resolve) => {
      releaseRefresh = resolve
    })
    server.use(
      http.post('/api/v1/auth/refresh', async () => {
        await refreshGate
        return HttpResponse.json(TOKEN)
      }),
      http.post('/api/v1/auth/logout', () => new HttpResponse(null, { status: 204 })),
    )
    useMeEndpoint()
    renderSession()

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))
    await act(async () => {
      releaseRefresh()
      await new Promise((resolve) => setTimeout(resolve, 50))
    })

    expect(screen.getByText('status: anonymous')).toBeInTheDocument()
    expect(screen.getByText('user: nobody')).toBeInTheDocument()
  })

  it('drops the token and rethrows when the account cannot be loaded after signing in', async () => {
    server.use(
      http.post('/api/v1/auth/refresh', () =>
        HttpResponse.json(
          {},
          { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
      http.get('/api/v1/auth/me', () =>
        HttpResponse.json(
          {},
          { status: 503, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    )
    function SignInButton() {
      const { signIn } = useSession()
      const [failure, setFailure] = useState<number | null>(null)
      return (
        <>
          <button
            onClick={() =>
              signIn({ access_token: 'new', token_type: 'Bearer', expires_in: 900 }).catch(
                (error: { status: number }) => setFailure(error.status),
              )
            }
          >
            Entrar
          </button>
          <p>failure: {failure ?? 'none'}</p>
        </>
      )
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SessionProvider navigate={vi.fn()}>
          <Probe />
          <SignInButton />
        </SessionProvider>
      </QueryClientProvider>,
    )
    await screen.findByText('status: anonymous')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('failure: 503')).toBeInTheDocument()
    consoleError.mockRestore()

    expect(getAccessToken()).toBeNull()
  })
})

describe('expiredSessionUrl', () => {
  it('builds the login URL with the route to come back to', () => {
    expect(expiredSessionUrl('/cart')).toBe('/login?redirect=%2Fcart&reason=expired')
  })

  it('never sends the user outside the site after signing in', () => {
    expect(expiredSessionUrl('//evil.test/x')).toBe('/login?redirect=%2F&reason=expired')
  })
})

describe('safeRedirect', () => {
  it.each(['/cart', '/account/orders?page=2', '/'])('keeps the in-app path %s', (path) => {
    expect(safeRedirect(path)).toBe(path)
  })

  it.each([null, undefined, '', 'cart', 'https://evil.test', '//evil.test/x', '/\\evil.test'])(
    'falls back to the home page for %s',
    (value) => {
      expect(safeRedirect(value)).toBe('/')
    },
  )

  it('accepts another fallback', () => {
    expect(safeRedirect('//evil.test', '/account')).toBe('/account')
  })
})

describe('isLoginRoute', () => {
  it('matches the login page only', () => {
    expect(isLoginRoute('/login')).toBe(true)
    expect(isLoginRoute('/login/')).toBe(true)
    expect(isLoginRoute('/login-help')).toBe(false)
    expect(isLoginRoute('/account')).toBe(false)
  })
})
