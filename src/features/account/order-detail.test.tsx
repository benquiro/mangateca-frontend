import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type { OrderDetailResponse } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { daysAgo, detail, ORDER_ID } from './test-data'

/** The order the "backend" has; the returned `calls` count how often it was asked for. */
function mockOrder(initial: OrderDetailResponse) {
  signedIn(CUSTOMER)
  const state = { order: initial, gets: 0 }
  server.use(
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    http.get('/api/v1/orders/:id', () => {
      state.gets += 1
      return HttpResponse.json(state.order)
    }),
  )
  return state
}

const open = async (route = `/account/orders/${ORDER_ID}`) => {
  renderRoutes(routes, route)
  return screen.findByRole('heading', { level: 1, name: /^Pedido #/ })
}

describe('order detail', () => {
  it('offers "Escribir reseña" on each product of a delivered order only', async () => {
    mockOrder(detail('DELIVERED'))
    await open()

    const lines = screen.getByRole('region', { name: 'Productos' })
    const write = within(lines).getAllByRole('link', { name: /Escribir reseña/ })
    expect(write[0]).toHaveAttribute('href', '/account/reviews?write=p-1')
    expect(write).toHaveLength(within(lines).getAllByRole('listitem').length)
  })

  it('does not offer "Escribir reseña" before the delivery', async () => {
    mockOrder(detail('SHIPPED'))
    await open()

    const lines = screen.getByRole('region', { name: 'Productos' })
    expect(within(lines).queryByRole('link', { name: /Escribir reseña/ })).toBeNull()
  })

  it('shows the number as # and 8 capitals, the state, the date, products and totals', async () => {
    mockOrder(detail('PAID'))
    const title = await open()

    expect(title).toHaveTextContent('Pedido #3B74B152')
    expect(screen.getByText('Realizado el', { exact: false })).toHaveTextContent(
      /\d{1,2} \S+ 20\d\d/,
    )
    expect(screen.getByText('Pagado', { selector: 'span' })).toBeVisible()
    const lines = screen.getByRole('region', { name: 'Productos' })
    expect(within(lines).getByRole('link', { name: 'Frieren, Vol. 11' })).toHaveAttribute(
      'href',
      '/products/p-1',
    )
    expect(lines).toHaveTextContent('2 × $8.990')
    expect(lines).toHaveTextContent('$17.980')
    const totals = screen.getByRole('region', { name: 'Totales' })
    expect(totals).toHaveTextContent('Productos$26.970')
    expect(totals).toHaveTextContent('Envío$3.990')
    expect(totals).toHaveTextContent('Total$30.960')
    expect(totals).toHaveTextContent(/Pagado con tarjeta el \d{1,2} \S+ 20\d\d, \d\d:\d\d/)
    const address = screen.getByRole('heading', { name: 'Envío a' }).closest('section')!
    expect(address).toHaveTextContent('Camila Rojas')
    expect(address).toHaveTextContent('Av. Providencia 1234, Depto. 502')
    expect(address).toHaveTextContent('Providencia, Metropolitana de Santiago')
    expect(address).toHaveTextContent('+56 9 8765 4321')
  })

  it('shows free shipping as "Gratis"', async () => {
    mockOrder(detail('PAID', { shippingCost: 0, total: 26_970 }))
    await open()

    expect(screen.getByRole('region', { name: 'Totales' })).toHaveTextContent('EnvíoGratis')
  })

  it('marks "Mis pedidos" while looking at one order', async () => {
    mockOrder(detail('PAID'))
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    const menu = await screen.findByRole('navigation', { name: 'Menú de la cuenta' })
    expect(within(menu).getByRole('link', { name: 'Mis pedidos' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('shows "No encontramos esta página" for an order that is not the customer’s', async () => {
    signedIn(CUSTOMER)
    server.use(
      http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
      http.get('/api/v1/orders/:id', () =>
        problem(404, { type: 'urn:mangateca:problem:order-not-found' }),
      ),
    )
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    expect(await screen.findByText('No encontramos esta página')).toBeVisible()
  })

  it('shows a load error and loads again on "Reintentar"', async () => {
    signedIn(CUSTOMER)
    let calls = 0
    server.use(
      http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
      http.get('/api/v1/orders/:id', () =>
        ++calls === 1 ? problem(500) : HttpResponse.json(detail('PAID')),
      ),
    )
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Pedido #3B74B152')
  })

  describe('tracking and shipment', () => {
    it('marks only "Pagado" for a paid order, and has no shipment card', async () => {
      mockOrder(detail('PAID'))
      await open()

      const steps = within(
        screen.getByRole('list', { name: 'Seguimiento del pedido' }),
      ).getAllByRole('listitem')
      expect(steps.map((step) => step.textContent?.replace(/\u00a0/g, ''))).toEqual([
        expect.stringMatching(/^Pagado\d{1,2} de \S+$/),
        'Enviado (pendiente)',
        'Entregado (pendiente)',
      ])
      expect(screen.queryByRole('region', { name: 'Envío' })).not.toBeInTheDocument()
    })

    it('does not show the tracking of a pending or a cancelled order', async () => {
      mockOrder(detail('PENDING_PAYMENT'))
      await open()
      expect(screen.queryByRole('list', { name: 'Seguimiento del pedido' })).not.toBeInTheDocument()
    })

    it('marks every step of a delivered order with its date', async () => {
      mockOrder(detail('DELIVERED'))
      await open()

      const steps = within(
        screen.getByRole('list', { name: 'Seguimiento del pedido' }),
      ).getAllByRole('listitem')
      for (const step of steps) expect(step).toHaveTextContent(/\d{1,2} de \S+/)
      expect(steps[2]).toHaveAttribute('aria-current', 'step')
    })

    it('shows the carrier, the tracking number and a link to follow it in another tab', async () => {
      mockOrder(detail('SHIPPED'))
      await open()

      const shipment = screen.getByRole('region', { name: 'Envío' })
      expect(shipment).toHaveTextContent('Starken')
      expect(shipment).toHaveTextContent('N.º de seguimiento')
      expect(shipment).toHaveTextContent('ST-123456')
      const follow = within(shipment).getByRole('link', { name: /Seguir envío/ })
      expect(follow).toHaveAttribute('href', 'https://starken.example/seguimiento/ST-123456')
      expect(follow).toHaveAttribute('target', '_blank')
      expect(follow).toHaveAttribute('rel', expect.stringContaining('noopener'))
    })

    it('copies the tracking number and confirms it', async () => {
      const user = userEvent.setup()
      mockOrder(detail('SHIPPED'))
      renderRoutes(routes, `/account/orders/${ORDER_ID}`)

      await user.click(await screen.findByRole('button', { name: 'Copiar número de seguimiento' }))

      expect(await navigator.clipboard.readText()).toBe('ST-123456')
      expect(screen.getByRole('button', { name: 'Número copiado' })).toBeVisible()
    })
  })

  describe('pending order', () => {
    it('shows the time left, a way to pay and the cancel button', async () => {
      mockOrder(detail('PENDING_PAYMENT'))
      await open()

      expect(screen.getByText(/^Tienes/).closest('p')).toHaveTextContent(
        /Tienes 2[23]:\d\d para pagar\./,
      )
      expect(screen.getByText('Si el plazo termina, cancelamos el pedido.')).toBeVisible()
      expect(screen.getByRole('link', { name: 'Pagar $30.960' })).toHaveAttribute(
        'href',
        `/checkout/${ORDER_ID}/payment`,
      )
      expect(screen.getByRole('button', { name: 'Cancelar pedido' })).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Solicitar devolución' })).not.toBeInTheDocument()
    })

    it('has no cancel button once the order is paid', async () => {
      mockOrder(detail('PAID'))
      await open()

      expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: /^Pagar/ })).not.toBeInTheDocument()
    })

    it('asks for confirmation with the text of the guide, "Volver" has the focus', async () => {
      const state = mockOrder(detail('PENDING_PAYMENT'))
      await open()

      await userEvent.click(screen.getByRole('button', { name: 'Cancelar pedido' }))

      const dialog = await screen.findByRole('dialog', { name: '¿Cancelar el pedido #3B74B152?' })
      expect(dialog).toHaveTextContent(
        'Los productos vuelven a la tienda y no se hace ningún cargo. No se puede deshacer.',
      )
      expect(within(dialog).getByRole('button', { name: 'Volver' })).toHaveFocus()
      await userEvent.click(within(dialog).getByRole('button', { name: 'Volver' }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByText('Pendiente de pago')).toBeVisible()
      expect(state.gets).toBe(1)
    })

    it('cancels without reloading the page: new state, notice and the focus on the title', async () => {
      const state = mockOrder(detail('PENDING_PAYMENT'))
      let body: unknown
      server.use(
        http.put('/api/v1/orders/:id/status', async ({ request }) => {
          body = await request.json()
          state.order = detail('CANCELLED', { cancellationReason: 'CUSTOMER' })
          return HttpResponse.json(state.order)
        }),
      )
      const title = await open()

      await userEvent.click(screen.getByRole('button', { name: 'Cancelar pedido' }))
      await userEvent.click(
        within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancelar pedido' }),
      )

      await waitFor(() => expect(screen.getByText('Cancelado')).toBeVisible())
      expect(body).toEqual({ status: 'CANCELLED' })
      expect(
        screen.getByText(/^Cancelaste este pedido el \d{1,2} \S+ 20\d\d, \d\d:\d\d\.$/),
      ).toBeVisible()
      expect(
        screen.getByText('No se hizo ningún cargo y los productos volvieron a la tienda.'),
      ).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: /^Pagar/ })).not.toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(title).toHaveFocus()
      expect(state.gets).toBe(1)
    })

    it('tells that it can no longer be cancelled and shows the real state', async () => {
      const state = mockOrder(detail('PENDING_PAYMENT'))
      server.use(
        http.put('/api/v1/orders/:id/status', () => {
          state.order = detail('PAID')
          return problem(409, { type: 'urn:mangateca:problem:order-status-conflict', status: 409 })
        }),
      )
      await open()

      await userEvent.click(screen.getByRole('button', { name: 'Cancelar pedido' }))
      await userEvent.click(
        within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancelar pedido' }),
      )

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Este pedido ya no se puede cancelar.',
      )
      await waitFor(() => expect(screen.getByText('Pagado', { selector: 'span' })).toBeVisible())
      expect(state.gets).toBe(2)
    })
  })

  describe('cancelled order', () => {
    it.each([
      [
        'EXPIRED',
        /^Se canceló el \d{1,2} \S+ 20\d\d, \d\d:\d\d porque terminó el plazo para pagar\.$/,
      ],
      ['CUSTOMER', /^Cancelaste este pedido el \d{1,2} \S+ 20\d\d, \d\d:\d\d\.$/],
      ['ADMIN', /^Cancelamos este pedido el \d{1,2} \S+ 20\d\d, \d\d:\d\d\.$/],
    ] as const)('explains a cancellation by %s', async (cancellationReason, text) => {
      mockOrder(detail('CANCELLED', { cancellationReason }))
      await open()

      expect(screen.getByText(text)).toBeVisible()
      expect(
        screen.getByText('No se hizo ningún cargo y los productos volvieron a la tienda.'),
      ).toBeVisible()
      expect(screen.queryByRole('list', { name: 'Seguimiento del pedido' })).not.toBeInTheDocument()
    })

    it('tells how much came back and when, when there was a refund', async () => {
      mockOrder(
        detail('CANCELLED', {
          cancellationReason: 'ADMIN',
          refund: { amount: 30_960, reason: 'ADMIN_CANCELLATION', refundedAt: daysAgo(1) },
        }),
      )
      await open()

      const notice = screen.getByText(/^Cancelamos este pedido/).closest('div')!
      expect(notice).toHaveTextContent(
        /Te devolvimos \$30\.960 a tu tarjeta el \d{1,2} \S+ 20\d\d, \d\d:\d\d\. Puede tardar unos días en verse en tu estado de cuenta\./,
      )
      expect(notice).not.toHaveTextContent('No se hizo ningún cargo')
    })
  })

  describe('contact about the order', () => {
    it('sends subject ORDER with the orderId, with no subject or order to pick', async () => {
      mockOrder(detail('PAID'))
      let body: Record<string, unknown> = {}
      server.use(
        http.post('/api/v1/contact-messages', async ({ request }) => {
          body = (await request.json()) as Record<string, unknown>
          return HttpResponse.json({ id: 'm-1' }, { status: 201 })
        }),
      )
      await open()

      await userEvent.click(
        screen.getByRole('button', { name: '¿Necesitas ayuda con este pedido? Escríbenos' }),
      )

      const dialog = await screen.findByRole('dialog', { name: 'Escríbenos' })
      expect(dialog).toHaveTextContent('Sobre el pedido #3B74B152')
      expect(dialog).toHaveTextContent('Cuéntanos qué pasó con tu pedido.')
      expect(dialog).toHaveTextContent('Te responderemos a camila@ejemplo.cl.')
      expect(within(dialog).queryByLabelText('Asunto')).not.toBeInTheDocument()
      await userEvent.type(within(dialog).getByLabelText('Mensaje'), 'No llegó la caja')
      await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar mensaje' }))

      expect(await screen.findByRole('dialog', { name: 'Recibimos tu mensaje' })).toBeVisible()
      expect(body).toMatchObject({
        subject: 'ORDER',
        orderId: ORDER_ID,
        message: 'No llegó la caja',
        email: 'camila@ejemplo.cl',
      })
      expect(body).not.toHaveProperty('productId')
    })

    it('asks before discarding what was written', async () => {
      mockOrder(detail('PAID'))
      await open()

      await userEvent.click(
        screen.getByRole('button', { name: '¿Necesitas ayuda con este pedido? Escríbenos' }),
      )
      const dialog = await screen.findByRole('dialog', { name: 'Escríbenos' })
      await userEvent.type(within(dialog).getByLabelText('Mensaje'), 'Hola')
      await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

      expect(within(dialog).getByText('¿Descartar tu mensaje?')).toBeVisible()
    })
  })
})
