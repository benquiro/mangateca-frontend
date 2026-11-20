import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { CUSTOMER, problem, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

const ORDER_ID = '3b74b152-1111-4222-8333-444455556666'
const OTHER_ID = '6f1276b7-1111-4222-8333-444455556666'

function mockOrders(wait = 0) {
  server.use(
    http.get('/api/v1/orders', async () => {
      await delay(wait)
      return HttpResponse.json({
        content: [
          { id: ORDER_ID, createdAt: '2026-11-16T15:00:00Z', status: 'PAID' },
          { id: OTHER_ID, createdAt: '2026-11-14T15:00:00Z', status: 'PAID' },
        ],
        page: { number: 0, size: 10, totalElements: 2, totalPages: 1 },
      })
    }),
  )
}

function mockSend(respond: (body: Record<string, unknown>) => Response | Promise<Response>) {
  const sent: Record<string, unknown>[] = []
  server.use(
    http.post('/api/v1/contact-messages', async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>
      sent.push(body)
      return respond(body)
    }),
  )
  return sent
}

const ok = () => HttpResponse.json({ id: 'm-1', status: 'PENDING' }, { status: 201 })

async function fillGuest(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nombre'), 'Valentina')
  await user.type(screen.getByLabelText('Correo'), 'vale@correo.cl')
  await user.selectOptions(screen.getByLabelText('Asunto'), 'OTHER')
  await user.type(screen.getByLabelText(/^Mensaje/), 'Hola, tengo una consulta.')
}

describe('contact page (T29)', () => {
  it('has no order field for a visitor, only the hint to write the number in the message', async () => {
    visitor()
    const user = userEvent.setup()
    renderRoutes(routes, '/contact')
    await screen.findByLabelText('Nombre')

    await user.selectOptions(screen.getByLabelText('Asunto'), 'ORDER')

    expect(screen.queryByLabelText(/N\.º de pedido/)).not.toBeInTheDocument()
    expect(screen.getByText(/escribe su número en el mensaje/)).toBeVisible()
  })

  it('lists the six topics', async () => {
    visitor()
    renderRoutes(routes, '/contact')
    const select = await screen.findByLabelText('Asunto')

    expect(
      within(select)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual([
      'Elige un tema',
      'Un pedido que hice',
      'Envíos y entregas',
      'Devoluciones y cambios',
      'Un producto o su disponibilidad',
      'Mi cuenta',
      'Otro tema',
    ])
  })

  it('sends the visitor message, hides the trap field and confirms with the email', async () => {
    visitor()
    const sent = mockSend(ok)
    const user = userEvent.setup()
    renderRoutes(routes, '/contact')
    await screen.findByLabelText('Nombre')
    const trap = document.querySelector<HTMLInputElement>('input[name="website"]')!
    expect(trap).toHaveAttribute('tabindex', '-1')
    expect(trap).toHaveAttribute('aria-hidden', 'true')

    await fillGuest(user)
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(await screen.findByRole('heading', { name: 'Recibimos tu mensaje' })).toHaveFocus()
    expect(sent).toEqual([
      {
        name: 'Valentina',
        email: 'vale@correo.cl',
        subject: 'OTHER',
        message: 'Hola, tengo una consulta.',
        website: '',
      },
    ])
    expect(screen.getByText('vale@correo.cl')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Volver a la tienda' })).toHaveAttribute('href', '/')
  })

  it('"Escribir otro mensaje" brings back an empty form', async () => {
    visitor()
    mockSend(ok)
    const user = userEvent.setup()
    renderRoutes(routes, '/contact')
    await screen.findByLabelText('Nombre')
    await fillGuest(user)
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    await user.click(await screen.findByRole('button', { name: 'Escribir otro mensaje' }))

    expect(screen.getByLabelText(/^Mensaje/)).toHaveValue('')
  })

  it('shows the field errors of the guide and focuses the first one', async () => {
    visitor()
    const user = userEvent.setup()
    renderRoutes(routes, '/contact')
    await screen.findByLabelText('Nombre')

    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(await screen.findByText('Escribe tu nombre.')).toBeVisible()
    expect(
      screen.getByText('Escribe un correo válido, por ejemplo nombre@correo.cl.'),
    ).toBeVisible()
    expect(screen.getByText('Elige un tema.')).toBeVisible()
    expect(screen.getByText('Escribe tu mensaje.')).toBeVisible()
    expect(screen.getByLabelText('Nombre')).toHaveFocus()
  })

  it('429 shows the notice and keeps what was typed', async () => {
    visitor()
    mockSend(() => problem(429, { status: 429 }))
    const user = userEvent.setup()
    renderRoutes(routes, '/contact')
    await screen.findByLabelText('Nombre')
    await fillGuest(user)

    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(
      await screen.findByText('Enviaste varios mensajes seguidos. Inténtalo de nuevo en una hora.'),
    ).toBeVisible()
    expect(screen.getByLabelText(/^Mensaje/)).toHaveValue('Hola, tengo una consulta.')
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeEnabled()
  })

  it('a server failure shows the notice and keeps what was typed', async () => {
    visitor()
    mockSend(() => problem(500))
    const user = userEvent.setup()
    renderRoutes(routes, '/contact')
    await screen.findByLabelText('Nombre')
    await fillGuest(user)

    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(
      await screen.findByText(
        'No pudimos enviar tu mensaje. Lo que escribiste sigue aquí: inténtalo otra vez en unos minutos.',
      ),
    ).toBeVisible()
    expect(screen.getByLabelText('Nombre')).toHaveValue('Valentina')
  })

  it('signed in: fills name and email, lists the orders and sends the chosen one', async () => {
    signedIn(CUSTOMER)
    mockOrders()
    const sent = mockSend(ok)
    const user = userEvent.setup()
    renderRoutes(routes, '/contact')
    await screen.findByLabelText('Nombre')
    expect(screen.getByLabelText('Nombre')).toHaveValue('Camila Rojas')
    expect(screen.getByLabelText('Correo')).toHaveValue('camila@ejemplo.cl')

    await user.selectOptions(screen.getByLabelText('Asunto'), 'RETURN')
    const orders = await screen.findByLabelText(/N\.º de pedido/)
    expect(
      within(orders)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual([
      'Ninguno en particular',
      'Pedido #3B74B152 · 16 de nov.',
      'Pedido #6F1276B7 · 14 de nov.',
    ])
    await user.selectOptions(orders, ORDER_ID)
    await user.type(screen.getByLabelText(/^Mensaje/), 'Llegó dañado.')
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    await screen.findByRole('heading', { name: 'Recibimos tu mensaje' })
    expect(sent[0]).toMatchObject({ subject: 'RETURN', orderId: ORDER_ID })
  })

  it('/contact?order=<id> leaves "Un pedido que hice" and that order chosen', async () => {
    signedIn(CUSTOMER)
    mockOrders()
    renderRoutes(routes, `/contact?order=${OTHER_ID}`)
    await screen.findByLabelText('Nombre')

    expect(screen.getByLabelText('Asunto')).toHaveValue('ORDER')
    await waitFor(() => expect(screen.getByLabelText(/N\.º de pedido/)).toHaveValue(OTHER_ID))
  })

  it('keeps the linked order chosen when the list arrives after the form', async () => {
    signedIn(CUSTOMER)
    mockOrders(80)
    renderRoutes(routes, `/contact?order=${OTHER_ID}`)
    await screen.findByLabelText('Nombre')
    await screen.findByRole('option', { name: 'Pedido #6F1276B7 · 14 de nov.' })

    expect(screen.getByLabelText(/N\.º de pedido/)).toHaveValue(OTHER_ID)
  })

  it('a visitor opening /contact?order=<id> gets no order and no orderId', async () => {
    visitor()
    const sent = mockSend(ok)
    const user = userEvent.setup()
    renderRoutes(routes, `/contact?order=${OTHER_ID}`)
    await screen.findByLabelText('Nombre')

    expect(screen.getByLabelText('Asunto')).toHaveValue('')
    await fillGuest(user)
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    await screen.findByRole('heading', { name: 'Recibimos tu mensaje' })
    expect(sent[0]).not.toHaveProperty('orderId')
  })

  it('a 400 on orderId shows "Elige uno de tus pedidos." under the selector', async () => {
    signedIn(CUSTOMER)
    mockOrders()
    mockSend(() =>
      problem(400, {
        type: 'urn:mangateca:problem:validation-failed',
        status: 400,
        errors: [{ field: 'orderId', message: 'invalid' }],
      }),
    )
    const user = userEvent.setup()
    renderRoutes(routes, `/contact?order=${ORDER_ID}`)
    await screen.findByLabelText('Nombre')
    await user.type(screen.getByLabelText(/^Mensaje/), 'Hola')
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(await screen.findByText('Elige uno de tus pedidos.')).toBeVisible()
  })
})
