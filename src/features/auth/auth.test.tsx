import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { toUserMessage } from '@/shared/api/errors'
import { ApiError } from '@/shared/api/api-error'
import { CUSTOMER, problem, renderRoutes, visitor } from '@/test/render'
import { server } from '@/test/server'

const TOKEN = { access_token: 'token', token_type: 'Bearer', expires_in: 900 }
const EMAIL = 'camila@ejemplo.cl'
const PASSWORD = 'Mangateca2026!'

beforeEach(() => {
  visitor()
  server.use(http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })))
})

/** Visitor until the login succeeds; afterwards `me` and the refresh answer as the account. */
function serverSignsIn() {
  let signedIn = false
  server.use(
    http.post('/api/v1/auth/login', () => {
      signedIn = true
      return HttpResponse.json(TOKEN)
    }),
    http.get('/api/v1/auth/me', () =>
      signedIn ? HttpResponse.json(CUSTOMER) : problem(401, { type: 'about:blank' }),
    ),
    http.get('/api/v1/carts/me', () => HttpResponse.json({ items: [], totalQuantity: 0 })),
  )
}

const type = (name: string, text: string) => userEvent.type(screen.getByLabelText(name), text)
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const here = (router: ReturnType<typeof renderRoutes>) =>
  router.state.location.pathname + router.state.location.search

describe('login (T14)', () => {
  it('returns to the page in `redirect` and shows the account in the header', async () => {
    serverSignsIn()
    const router = renderRoutes(routes, '/login?redirect=/catalog')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Iniciar sesión')

    await waitFor(() => expect(router.state.location.pathname).toBe('/catalog'))
    // Signed in, the header account icon leads to the account instead of the sign-in page.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Mi cuenta' })).toBeEnabled())
  })

  it('goes to the home page when there is no `redirect`', async () => {
    serverSignsIn()
    const router = renderRoutes(routes, '/login')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Iniciar sesión')

    await waitFor(() => expect(here(router)).toBe('/'))
  })

  it('ignores a `redirect` that leaves the site', async () => {
    serverSignsIn()
    const router = renderRoutes(routes, '/login?redirect=//evil.example')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Iniciar sesión')

    await waitFor(() => expect(here(router)).toBe('/'))
  })

  it.each([
    ['invalid-credentials', 401],
    ['account-locked', 429],
  ])('shows the same notice for %s, empties the password and focuses it', async (code, status) => {
    server.use(
      http.post('/api/v1/auth/login', () =>
        problem(status, { type: `urn:mangateca:problem:${code}`, status }),
      ),
    )
    renderRoutes(routes, '/login')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    await type('Correo', 'bloqueado@example.com')
    await type('Contraseña', 'cualquiera1')
    await click('Iniciar sesión')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      toUserMessage(new ApiError({ status: 401, type: 'invalid-credentials' })),
    )
    expect(within(alert).getByRole('link', { name: 'crea una contraseña nueva' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
    expect(screen.getByLabelText('Contraseña')).toHaveValue('')
    expect(screen.getByLabelText('Contraseña')).toHaveFocus()
    expect(screen.getByLabelText('Correo')).toHaveValue('bloqueado@example.com')
  })

  it('shows the validation texts of the guide and focuses the first field with an error', async () => {
    renderRoutes(routes, '/login')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    await type('Correo', 'sin-arroba')
    await click('Iniciar sesión')

    expect(
      await screen.findByText('Escribe un correo válido, por ejemplo nombre@correo.cl.'),
    ).toBeVisible()
    expect(screen.getByText('Escribe tu contraseña.')).toBeVisible()
    expect(screen.getByLabelText('Correo')).toHaveFocus()
    expect(screen.getByLabelText('Correo')).toBeInvalid()
  })

  it('invites the visitor to finish the purchase when it comes from the checkout', async () => {
    renderRoutes(routes, '/login?redirect=/checkout')

    expect(
      await screen.findByText(/Los productos de tu carrito se suman a tu cuenta\./),
    ).toBeVisible()
    expect(screen.getByText('Inicia sesión para finalizar tu compra.')).toBeVisible()
  })

  it('tells the person their session ended when `reason=expired`', async () => {
    renderRoutes(routes, '/login?redirect=/account&reason=expired')

    expect(await screen.findByText('Tu sesión terminó.')).toBeVisible()
    expect(screen.getByText(/Inicia sesión para seguir donde estabas\./)).toBeVisible()
  })

  it('links to register keeping the destination, and to the recovery page', async () => {
    renderRoutes(routes, '/login?redirect=/checkout')

    expect(await screen.findByRole('link', { name: 'Crea tu cuenta' })).toHaveAttribute(
      'href',
      '/register?redirect=%2Fcheckout',
    )
    expect(screen.getByRole('link', { name: '¿La olvidaste?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
  })

  it('shows and hides the password with the eye button', async () => {
    renderRoutes(routes, '/login')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    const field = screen.getByLabelText('Contraseña')
    expect(field).toHaveAttribute('type', 'password')

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))

    expect(field).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Ocultar contraseña' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('shows the generic text for an error that is not about the credentials', async () => {
    server.use(http.post('/api/v1/auth/login', () => problem(500)))
    renderRoutes(routes, '/login')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Iniciar sesión')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
    )
  })
})

describe('register (T15)', () => {
  it('creates the account, signs in right after and returns to the store', async () => {
    const calls: string[] = []
    let body: unknown
    server.use(
      http.post('/api/v1/auth/register', async ({ request }) => {
        calls.push('register')
        body = await request.json()
        return HttpResponse.json(CUSTOMER, { status: 201 })
      }),
    )
    serverSignsIn()
    server.events.on('request:start', ({ request }) => {
      if (request.url.endsWith('/auth/login')) calls.push('login')
    })
    const router = renderRoutes(routes, '/register')
    await screen.findByRole('heading', { level: 1, name: 'Crear cuenta' })

    await type('Nombre', '  Camila  ')
    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Crear cuenta')

    await waitFor(() => expect(here(router)).toBe('/'))
    expect(calls).toEqual(['register', 'login'])
    expect(body).toEqual({ displayName: 'Camila', email: EMAIL, password: PASSWORD })
    // Signed in, the header account icon leads to the account instead of the sign-in page.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Mi cuenta' })).toBeEnabled())
  })

  it('shows the text under the email, with links, when the email already has an account', async () => {
    server.use(
      http.post('/api/v1/auth/register', () =>
        problem(409, { type: 'urn:mangateca:problem:email-already-in-use', status: 409 }),
      ),
    )
    renderRoutes(routes, '/register')
    await screen.findByRole('heading', { level: 1, name: 'Crear cuenta' })

    await type('Nombre', 'Camila')
    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Crear cuenta')

    const email = await screen.findByLabelText('Correo')
    await waitFor(() => expect(email).toBeInvalid())
    expect(email).toHaveFocus()
    const message = document.getElementById(email.getAttribute('aria-describedby') ?? '')
    expect(message).toHaveTextContent(
      'Ya hay una cuenta con este correo. Inicia sesión o recupera tu contraseña.',
    )
    expect(within(message!).getByRole('link', { name: 'Inicia sesión' })).toHaveAttribute(
      'href',
      '/login',
    )
    expect(within(message!).getByRole('link', { name: 'recupera tu contraseña' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
    expect(screen.getByLabelText('Nombre')).toHaveValue('Camila')
  })

  it('validates name, email and password with the texts of the guide', async () => {
    renderRoutes(routes, '/register')
    await screen.findByRole('heading', { level: 1, name: 'Crear cuenta' })

    await type('Contraseña', 'corta')
    await click('Crear cuenta')

    expect(await screen.findByText('Escribe tu nombre.')).toBeVisible()
    expect(
      screen.getByText('Escribe un correo válido, por ejemplo nombre@correo.cl.'),
    ).toBeVisible()
    expect(screen.getByText('Usa al menos 8 caracteres.')).toBeVisible()
    expect(screen.getByLabelText('Nombre')).toHaveFocus()
  })

  it('marks the only password rule when it reaches 8 characters', async () => {
    renderRoutes(routes, '/register')
    await screen.findByRole('heading', { level: 1, name: 'Crear cuenta' })
    const rule = () => screen.getByText(/Entre 8 y 64 caracteres/)

    await type('Contraseña', '1234567')
    expect(rule()).not.toHaveTextContent('Cumple la regla')

    await type('Contraseña', '8')
    expect(rule()).toHaveTextContent('Cumple la regla')
  })

  it('puts the field messages of a 400 under their fields', async () => {
    server.use(
      http.post('/api/v1/auth/register', () =>
        problem(400, {
          status: 400,
          errors: [{ field: 'password', message: 'no puede superar los 72 bytes' }],
        }),
      ),
    )
    renderRoutes(routes, '/register')
    await screen.findByRole('heading', { level: 1, name: 'Crear cuenta' })

    await type('Nombre', 'Camila')
    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Crear cuenta')

    expect(await screen.findByText('No puede superar los 72 bytes.')).toBeVisible()
    expect(screen.getByLabelText('Nombre')).toHaveValue('Camila')
  })

  it('sends the person to the login when the account exists but the automatic sign-in fails', async () => {
    server.use(
      http.post('/api/v1/auth/register', () => HttpResponse.json(CUSTOMER, { status: 201 })),
      http.post('/api/v1/auth/login', () => problem(500)),
    )
    const router = renderRoutes(routes, '/register?redirect=/checkout')
    await screen.findByRole('heading', { level: 1, name: 'Crear cuenta' })

    await type('Nombre', 'Camila')
    await type('Correo', EMAIL)
    await type('Contraseña', PASSWORD)
    await click('Crear cuenta')

    await waitFor(() => expect(here(router)).toBe('/login?redirect=%2Fcheckout'))
  })
})

describe('forgot password (T16)', () => {
  it.each([
    ['an email with an account', 202],
    ['an email without one', 202],
  ])('shows the neutral message for %s', async (_case, status) => {
    server.use(
      http.post(
        '/api/v1/auth/password-recovery-requests',
        () => new HttpResponse(null, { status }),
      ),
    )
    renderRoutes(routes, '/forgot-password')
    await screen.findByRole('heading', { level: 1, name: 'Recupera tu contraseña' })

    await type('Correo', `  ${EMAIL} `)
    await click('Enviar enlace')

    expect(await screen.findByRole('heading', { level: 1, name: 'Revisa tu correo' })).toHaveFocus()
    expect(
      screen.getByText(
        /tiene una cuenta en Mangateca, te llegará un enlace para crear una contraseña nueva\. Vence en 30 minutos\./,
      ),
    ).toBeVisible()
    expect(screen.getByText(EMAIL)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Volver a iniciar sesión' })).toHaveAttribute(
      'href',
      '/login',
    )
  })

  it('lets the person ask again from the confirmation', async () => {
    server.use(
      http.post(
        '/api/v1/auth/password-recovery-requests',
        () => new HttpResponse(null, { status: 202 }),
      ),
    )
    renderRoutes(routes, '/forgot-password')
    await screen.findByRole('heading', { level: 1, name: 'Recupera tu contraseña' })
    await type('Correo', EMAIL)
    await click('Enviar enlace')
    await screen.findByRole('heading', { level: 1, name: 'Revisa tu correo' })

    await click('pídelo de nuevo')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Recupera tu contraseña' }),
    ).toBeVisible()
  })

  it('validates the email and keeps what was typed when the request fails', async () => {
    server.use(http.post('/api/v1/auth/password-recovery-requests', () => problem(500)))
    renderRoutes(routes, '/forgot-password')
    await screen.findByRole('heading', { level: 1, name: 'Recupera tu contraseña' })

    await click('Enviar enlace')
    expect(
      await screen.findByText('Escribe un correo válido, por ejemplo nombre@correo.cl.'),
    ).toBeVisible()

    await type('Correo', EMAIL)
    await click('Enviar enlace')

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar.')
    expect(screen.getByLabelText('Correo')).toHaveValue(EMAIL)
  })
})

describe('reset password (T17)', () => {
  const TOKEN_LINK = '/reset-password?token=abc123'

  it('saves the new password and offers to sign in, without signing in', async () => {
    let body: unknown
    server.use(
      http.post('/api/v1/auth/password-resets', async ({ request }) => {
        body = await request.json()
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderRoutes(routes, TOKEN_LINK)
    await screen.findByRole('heading', { level: 1, name: 'Crea una contraseña nueva' })

    await type('Contraseña nueva', 'otra-frase-larga')
    await click('Guardar contraseña')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tu contraseña cambió' }),
    ).toHaveFocus()
    expect(body).toEqual({ token: 'abc123', newPassword: 'otra-frase-larga' })
    expect(screen.getByText(/cerramos la sesión en todos tus dispositivos/)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
  })

  it('shows "Este enlace ya no sirve…" with both actions when the token is not valid', async () => {
    server.use(
      http.post('/api/v1/auth/password-resets', () =>
        problem(400, { type: 'urn:mangateca:problem:invalid-recovery-token', status: 400 }),
      ),
    )
    renderRoutes(routes, TOKEN_LINK)
    await screen.findByRole('heading', { level: 1, name: 'Crea una contraseña nueva' })

    await type('Contraseña nueva', 'otra-frase-larga')
    await click('Guardar contraseña')

    const title = await screen.findByRole('heading', { level: 1, name: 'Este enlace ya no sirve' })
    expect(title).toHaveFocus()
    expect(
      screen.getByText(
        'Los enlaces para cambiar la contraseña vencen a los 30 minutos y se pueden usar una sola vez. Pide uno nuevo y úsalo desde el último correo que te llegue.',
      ),
    ).toBeVisible()
    // Title and text together are the catalog message of `invalid-recovery-token`.
    expect(`${title.textContent}. ${title.nextElementSibling?.textContent}`).toBe(
      toUserMessage(new ApiError({ status: 400, type: 'invalid-recovery-token' })),
    )
    expect(screen.getByRole('link', { name: 'Pedir un enlace nuevo' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
    expect(screen.getByRole('link', { name: 'Volver a iniciar sesión' })).toHaveAttribute(
      'href',
      '/login',
    )
  })

  it('shows that state straight away when the link has no token', async () => {
    renderRoutes(routes, '/reset-password')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Este enlace ya no sirve' }),
    ).toBeVisible()
  })

  it('stacks the result actions at full width inside the box', async () => {
    renderRoutes(routes, '/reset-password')
    await screen.findByRole('heading', { level: 1, name: 'Este enlace ya no sirve' })

    for (const name of ['Pedir un enlace nuevo', 'Volver a iniciar sesión']) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveClass('w-full')
      expect(link.parentElement).toHaveClass('grid')
    }
  })

  it('validates the length of the new password', async () => {
    renderRoutes(routes, TOKEN_LINK)
    await screen.findByRole('heading', { level: 1, name: 'Crea una contraseña nueva' })

    await type('Contraseña nueva', 'corta')
    await click('Guardar contraseña')

    expect(await screen.findByText('Usa al menos 8 caracteres.')).toBeVisible()
    expect(screen.getByLabelText('Contraseña nueva')).toHaveFocus()
  })
})

describe('page titles', () => {
  it.each([
    ['/login', 'Mangateca · Iniciar sesión'],
    ['/register', 'Mangateca · Crear cuenta'],
    ['/forgot-password', 'Mangateca · Recuperar contraseña'],
    ['/reset-password?token=abc', 'Mangateca · Crea una contraseña nueva'],
    ['/reset-password', 'Mangateca · Este enlace ya no sirve'],
  ])('%s is titled for the browser tab and screen readers', async (route, title) => {
    renderRoutes(routes, route)

    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(document.title).toBe(title))
  })
})

describe('auth layout', () => {
  it('has only the logo in the header, a skip link and a one-line footer', async () => {
    renderRoutes(routes, '/login')
    await screen.findByRole('heading', { level: 1, name: 'Iniciar sesión' })

    expect(within(screen.getByRole('banner')).getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Mangateca, ir al inicio' })).toHaveAttribute(
      'href',
      '/',
    )
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute(
      'href',
      '#main',
    )
    expect(
      within(screen.getByRole('contentinfo'))
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Términos', 'Privacidad', 'Ayuda', 'Contacto'])
    expect(screen.queryByRole('search')).not.toBeInTheDocument()
  })
})
