import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { getAccessToken, setAccessToken } from '@/shared/api/access-token'
import { httpClient } from '@/shared/api/http-client'
import { server } from '@/test/server'

import { expiredSessionUrl } from './expired-session-url'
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

describe('expiredSessionUrl', () => {
  it('builds the login URL with the route to come back to', () => {
    expect(expiredSessionUrl('/cart')).toBe('/login?redirect=%2Fcart&reason=expired')
  })
})
