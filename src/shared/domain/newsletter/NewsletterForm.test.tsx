import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { problem, renderWithApp, visitor } from '@/test/render'
import { server } from '@/test/server'

import { NewsletterSection } from './NewsletterSection'

const field = () => screen.getByLabelText('Correo electrónico')
const submit = () => screen.getByRole('button', { name: 'Suscribirme' })

let bodies: unknown[] = []

beforeEach(() => {
  visitor()
  bodies = []
  server.use(
    http.post('/api/v1/newsletter-subscriptions', async ({ request }) => {
      bodies.push(await request.json())
      return new HttpResponse(null, { status: 202 })
    }),
  )
})

describe('Newsletter section', () => {
  it('replaces the form with the confirmation message after subscribing', async () => {
    renderWithApp(<NewsletterSection />)

    await userEvent.type(field(), '  lectora@example.com ')
    await userEvent.click(submit())

    const message = await screen.findByRole('status')
    expect(message).toHaveTextContent(
      'Revisa tu correo. Te enviamos un enlace para confirmar la suscripción; vence en 7 días.',
    )
    expect(bodies).toEqual([{ email: 'lectora@example.com' }])
    expect(screen.queryByRole('button', { name: 'Suscribirme' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Correo electrónico')).not.toBeInTheDocument()
  })

  it('shows the same message for any email, because the API always answers 202', async () => {
    renderWithApp(<NewsletterSection />)

    await userEvent.type(field(), 'ya-confirmado@example.com{Enter}')

    expect(await screen.findByRole('status')).toHaveTextContent('Revisa tu correo.')
  })

  it.each(['', 'sin-arroba', 'a@b'])(
    'rejects the email "%s" without calling the API',
    async (value) => {
      renderWithApp(<NewsletterSection />)

      if (value) await userEvent.type(field(), value)
      await userEvent.click(submit())

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Escribe un correo válido, por ejemplo nombre@correo.cl.',
      )
      expect(field()).toHaveAttribute('aria-invalid', 'true')
      expect(bodies).toEqual([])
    },
  )

  it('shows the backend field error under the email when it rejects it', async () => {
    server.use(
      http.post('/api/v1/newsletter-subscriptions', () =>
        problem(400, { errors: [{ field: 'email', message: 'formato inválido' }] }),
      ),
    )
    renderWithApp(<NewsletterSection />)

    await userEvent.type(field(), 'raro@example.com{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('Formato inválido.')
  })

  it('tells how long to wait after too many attempts and keeps what was typed', async () => {
    server.use(
      http.post('/api/v1/newsletter-subscriptions', () =>
        problem(429, {}, { 'Retry-After': '120' }),
      ),
    )
    renderWithApp(<NewsletterSection />)

    await userEvent.type(field(), 'lectora@example.com{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Hiciste muchos intentos seguidos. Espera 2 minutos e inténtalo de nuevo.',
    )
    expect(field()).toHaveValue('lectora@example.com')
  })

  it('shows the generic save error when the server fails, and lets the visitor retry', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    server.use(http.post('/api/v1/newsletter-subscriptions', () => problem(503)))
    renderWithApp(<NewsletterSection />)

    await userEvent.type(field(), 'lectora@example.com{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
    )
    expect(submit()).toBeEnabled()
    log.mockRestore()
  })

  it('has a heading and an anchor that other pages can link to', () => {
    renderWithApp(<NewsletterSection />)

    expect(
      screen.getByRole('heading', { name: 'Las novedades, cada viernes en tu correo' }),
    ).toBeVisible()
    expect(document.getElementById('newsletter')).toBeInTheDocument()
  })
})
