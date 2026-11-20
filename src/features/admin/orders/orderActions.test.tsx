import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { refreshAfterChange } from './orderActions'
import { ADMIN_EMAIL, created, hoursAgo, ID, order, paid, shipment, shipped } from './test-data'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

const shippedOrder = {
  ...order,
  status: 'SHIPPED',
  shipment,
  statusHistory: [created, paid, shipped],
}
const pendingOrder = {
  ...order,
  status: 'PENDING_PAYMENT',
  paymentAttempts: [],
  statusHistory: [created],
}
const delivered = {
  ...shippedOrder,
  status: 'DELIVERED',
  statusHistory: [
    created,
    paid,
    shipped,
    { status: 'DELIVERED', changedAt: hoursAgo(1), adminEmail: ADMIN_EMAIL },
  ],
}
const cancelled = { ...order, status: 'CANCELLED', cancellationReason: 'ADMIN' }

/** The order screen with `data` as the order; the PUT calls are kept to check what was sent. */
async function renderOrder(data: object) {
  const calls = { status: [] as unknown[], shipment: [] as unknown[] }
  server.use(
    http.get('/api/v1/admin/orders/:id', () => HttpResponse.json(data)),
    http.put('/api/v1/admin/orders/:id/status', async ({ request }) => {
      calls.status.push(await request.json())
      return HttpResponse.json(reply.status)
    }),
    http.put('/api/v1/admin/orders/:id/shipment', async ({ request }) => {
      calls.shipment.push(await request.json())
      return HttpResponse.json(reply.shipment)
    }),
  )
  signedIn(ADMIN)
  const counters = adminCounters()
  renderRoutes(routes, `/admin/orders/${ID}`)
  await screen.findByRole('heading', { level: 1, name: /^Pedido #/ })
  return { calls, counters }
}

/** What the API answers to each change: the order as it is afterwards. */
const reply: { status: object; shipment: object } = { status: {}, shipment: {} }

const open = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const dialog = () => screen.getByRole('dialog')

describe('A6 · Acciones del pedido', () => {
  describe('which actions each status offers', () => {
    it.each<[string, object, string[]]>([
      ['PENDING_PAYMENT', pendingOrder, ['Cancelar pedido']],
      ['PAID', order, ['Cancelar y reembolsar', 'Marcar como enviado']],
      ['SHIPPED', shippedOrder, ['Marcar como entregado', 'Corregir']],
      ['DELIVERED', delivered, []],
      ['CANCELLED', cancelled, []],
    ])('%s', async (_status, data, expected) => {
      await renderOrder(data)

      const all = ['Cancelar pedido', 'Cancelar y reembolsar', 'Marcar como enviado']
      all.push('Marcar como entregado', 'Corregir')
      for (const name of all) {
        const button = screen.queryByRole('button', { name })
        if (expected.includes(name)) expect(button).toBeInTheDocument()
        else expect(button).not.toBeInTheDocument()
      }
    })
  })

  describe('Marcar como enviado', () => {
    it('asks for the carrier and the tracking number before sending anything', async () => {
      const { calls } = await renderOrder(order)
      await open('Marcar como enviado')

      const form = within(dialog())
      expect(
        form.getByText(
          'El cliente recibe un correo con el transportista y el número de seguimiento.',
        ),
      ).toBeInTheDocument()
      await userEvent.click(form.getByRole('button', { name: 'Marcar como enviado' }))

      expect(await form.findByText('Elige un transportista.')).toBeInTheDocument()
      expect(form.getByText('Escribe el número de seguimiento.')).toBeInTheDocument()
      expect(form.getByRole('combobox', { name: 'Transportista' })).toHaveFocus()
      expect(calls.status).toHaveLength(0)
    })

    it('refuses a tracking number the API would refuse', async () => {
      const { calls } = await renderOrder(order)
      await open('Marcar como enviado')

      const form = within(dialog())
      await userEvent.selectOptions(
        form.getByRole('combobox', { name: 'Transportista' }),
        'STARKEN',
      )
      await userEvent.type(
        form.getByRole('textbox', { name: 'Número de seguimiento' }),
        '7739 0281',
      )
      await userEvent.click(form.getByRole('button', { name: 'Marcar como enviado' }))

      expect(
        await form.findByText('Usa entre 4 y 40 letras, números o guiones, sin espacios.'),
      ).toBeInTheDocument()
      expect(calls.status).toHaveLength(0)
    })

    it('ships the order, closes, announces it and shows the order as shipped', async () => {
      reply.status = { ...shippedOrder }
      const { calls, counters } = await renderOrder(order)
      const reads = () => counters.filter((path) => path.includes('pending-orders')).length
      const before = reads()
      await open('Marcar como enviado')

      const form = within(dialog())
      expect(form.getByRole('combobox', { name: 'Transportista' })).toBeInTheDocument()
      expect(form.getByRole('textbox', { name: /^Nota/ })).toBeInTheDocument()
      await userEvent.selectOptions(
        form.getByRole('combobox', { name: 'Transportista' }),
        'STARKEN',
      )
      await userEvent.type(form.getByRole('textbox', { name: 'Número de seguimiento' }), '77390281')
      await userEvent.type(form.getByRole('textbox', { name: /^Nota/ }), 'Con cuidado')
      await userEvent.click(form.getByRole('button', { name: 'Marcar como enviado' }))

      expect(await screen.findByText('Pedido marcado como enviado')).toBeInTheDocument()
      expect(calls.status).toEqual([
        { status: 'SHIPPED', carrier: 'STARKEN', trackingNumber: '77390281', note: 'Con cuidado' },
      ])
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Enviado')
      // The button that opened the dialog is gone: the focus goes to the title, not to the page.
      expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
      expect(screen.getByRole('button', { name: 'Marcar como entregado' })).toBeInTheDocument()
      await waitFor(() => expect(reads()).toBeGreaterThan(before))
    })

    it('puts the API messages about its fields under them', async () => {
      await renderOrder(order)
      server.use(
        http.put('/api/v1/admin/orders/:id/status', () =>
          problem(400, {
            ...code('validation-failed'),
            errors: [{ field: 'trackingNumber', message: 'la guía ya fue usada' }],
          }),
        ),
      )
      await open('Marcar como enviado')

      const form = within(dialog())
      await userEvent.selectOptions(
        form.getByRole('combobox', { name: 'Transportista' }),
        'STARKEN',
      )
      await userEvent.type(form.getByRole('textbox', { name: 'Número de seguimiento' }), '77390281')
      await userEvent.click(form.getByRole('button', { name: 'Marcar como enviado' }))

      expect(await form.findByText('La guía ya fue usada.')).toBeInTheDocument()
      expect(form.getByRole('textbox', { name: 'Número de seguimiento' })).toHaveFocus()
    })
  })

  describe('Corregir envío', () => {
    it('opens with the current carrier and tracking number, without the note', async () => {
      await renderOrder(shippedOrder)
      await open('Corregir')

      const form = within(dialog())
      expect(
        form.getByText(
          'Se guarda la corrección en el historial y el cliente recibe un correo con los datos nuevos.',
        ),
      ).toBeInTheDocument()
      expect(form.getByRole('combobox', { name: 'Transportista' })).toHaveValue('STARKEN')
      expect(form.getByRole('textbox', { name: 'Número de seguimiento' })).toHaveValue('77390281')
      expect(form.queryByRole('textbox', { name: /^Nota/ })).not.toBeInTheDocument()
    })

    it('saves the correction and announces it', async () => {
      reply.shipment = {
        ...shippedOrder,
        shipment: { ...shipment, carrier: 'CHILEXPRESS', carrierName: 'Chilexpress' },
      }
      const { calls } = await renderOrder(shippedOrder)
      await open('Corregir')

      const form = within(dialog())
      await userEvent.selectOptions(
        form.getByRole('combobox', { name: 'Transportista' }),
        'CHILEXPRESS',
      )
      await userEvent.click(form.getByRole('button', { name: 'Guardar corrección' }))

      expect(await screen.findByText('Envío corregido')).toBeInTheDocument()
      expect(calls.shipment).toEqual([{ carrier: 'CHILEXPRESS', trackingNumber: '77390281' }])
      expect(calls.status).toHaveLength(0)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(screen.getByRole('region', { name: 'Envío' })).toHaveTextContent('Chilexpress')
    })
  })

  describe('Marcar como entregado', () => {
    it('asks first, and then delivers', async () => {
      reply.status = { ...delivered }
      const { calls } = await renderOrder(shippedOrder)
      await open('Marcar como entregado')

      const form = within(dialog())
      expect(form.getByText('¿Marcar como entregado?')).toBeInTheDocument()
      expect(
        form.getByText('Hazlo cuando el transportista confirme la entrega. No se puede deshacer.'),
      ).toBeInTheDocument()
      expect(calls.status).toHaveLength(0)
      await userEvent.click(form.getByRole('button', { name: 'Marcar como entregado' }))

      expect(await screen.findByText('Pedido marcado como entregado')).toBeInTheDocument()
      expect(calls.status).toEqual([{ status: 'DELIVERED' }])
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Entregado')
      expect(
        screen.queryByRole('button', { name: 'Marcar como entregado' }),
      ).not.toBeInTheDocument()
    })
  })

  describe('Cancelar', () => {
    it('a paid order: says what is refunded, asks for a reason and cancels with the status it saw', async () => {
      reply.status = { ...cancelled }
      const { calls } = await renderOrder(order)
      await open('Cancelar y reembolsar')

      const form = within(dialog())
      expect(form.getByText('¿Cancelar y reembolsar?')).toBeInTheDocument()
      expect(
        form.getByText(
          'Se devuelven $33.800 al medio de pago del cliente y las 3 unidades vuelven al stock. No se puede deshacer.',
        ),
      ).toBeInTheDocument()
      expect(form.queryByText(/correo/)).not.toBeInTheDocument()
      // Dismissing reads "Volver": two "Cancelar" in a dialog that cancels an order are ambiguous.
      expect(form.getByRole('button', { name: 'Volver' })).toBeInTheDocument()
      expect(form.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument()

      await userEvent.click(form.getByRole('button', { name: 'Cancelar y reembolsar' }))
      expect(await form.findByText('Escribe el motivo de la cancelación.')).toBeInTheDocument()
      expect(form.getByRole('textbox', { name: 'Motivo' })).toHaveFocus()
      expect(calls.status).toHaveLength(0)

      await userEvent.type(form.getByRole('textbox', { name: 'Motivo' }), 'Cliente pidió anular')
      await userEvent.click(form.getByRole('button', { name: 'Cancelar y reembolsar' }))

      expect(await screen.findByText('Pedido cancelado y reembolsado')).toBeInTheDocument()
      expect(calls.status).toEqual([
        { status: 'CANCELLED', expectedStatus: 'PAID', note: 'Cliente pidió anular' },
      ])
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cancelado')
    })

    it('an unpaid order: only says the stock comes back, and still asks for a reason', async () => {
      reply.status = { ...cancelled, paymentAttempts: [] }
      const { calls } = await renderOrder(pendingOrder)
      await open('Cancelar pedido')

      const form = within(dialog())
      expect(form.getByText('¿Cancelar el pedido?')).toBeInTheDocument()
      expect(
        form.getByText('Aún no está pagado. Las 3 unidades vuelven al stock.'),
      ).toBeInTheDocument()
      await userEvent.type(form.getByRole('textbox', { name: 'Motivo' }), 'No contestó')
      await userEvent.click(form.getByRole('button', { name: 'Cancelar pedido' }))

      expect(await screen.findByText('Pedido cancelado')).toBeInTheDocument()
      expect(calls.status).toEqual([
        { status: 'CANCELLED', expectedStatus: 'PENDING_PAYMENT', note: 'No contestó' },
      ])
    })
  })

  describe('when the API refuses', () => {
    it('reads the order again when it changed meanwhile, and says so inside the dialog', async () => {
      let reads = 0
      await renderOrder(shippedOrder)
      // From here on another administrator has already delivered it.
      server.use(
        http.get('/api/v1/admin/orders/:id', () => {
          reads += 1
          return HttpResponse.json(delivered)
        }),
        http.put('/api/v1/admin/orders/:id/status', () =>
          problem(409, code('order-status-conflict')),
        ),
      )
      await open('Marcar como entregado')
      await userEvent.click(within(dialog()).getByRole('button', { name: 'Marcar como entregado' }))

      expect(
        await within(dialog()).findByText(
          'Este cambio de estado ya no es posible. Actualizamos los datos.',
        ),
      ).toBeInTheDocument()
      await waitFor(() => expect(reads).toBeGreaterThan(0))
      expect(
        await screen.findByRole('heading', { level: 1, name: /Entregado/ }),
      ).toBeInTheDocument()
    })

    it('keeps the order paid and the dialog open when the payment gateway is down', async () => {
      await renderOrder(order)
      server.use(
        http.put('/api/v1/admin/orders/:id/status', () =>
          problem(503, code('payment-gateway-unavailable')),
        ),
      )
      await open('Cancelar y reembolsar')

      const form = within(dialog())
      await userEvent.type(form.getByRole('textbox', { name: 'Motivo' }), 'Cliente pidió anular')
      await userEvent.click(form.getByRole('button', { name: 'Cancelar y reembolsar' }))

      expect(
        await form.findByText(
          'No pudimos conectar con el medio de pago y no se hizo el reembolso. El pedido sigue pagado: inténtalo otra vez en unos minutos.',
        ),
      ).toBeInTheDocument()
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pagado')
    })
  })
})

describe('refreshAfterChange', () => {
  const lines = { lines: [{ productId: 'p-1' }, { productId: 'p-2' }] }

  function refreshed(returnsStock: boolean) {
    const client = new QueryClient()
    const spy = vi.spyOn(client, 'invalidateQueries')
    refreshAfterChange(client, lines, { returnsStock })
    return spy.mock.calls.map(([filters]) => String(filters?.queryKey?.[0]))
  }

  it('refreshes the orders and the counters of what is waiting', () => {
    expect(refreshed(false)).toEqual([
      '/api/v1/admin/orders',
      '/api/v1/admin/reports/pending-orders',
    ])
  })

  it('also refreshes the stock screens of every product when the units go back to the shelf', () => {
    const keys = refreshed(true)
    expect(keys).toEqual(
      expect.arrayContaining([
        '/api/v1/admin/orders',
        '/api/v1/admin/reports/pending-orders',
        '/api/v1/admin/stock-levels',
        '/api/v1/admin/reports/low-stock-products',
        '/api/v1/admin/products',
        '/api/v1/admin/products/p-1/stock',
        '/api/v1/admin/products/p-1/stock-movements',
        '/api/v1/admin/products/p-2/stock',
        '/api/v1/admin/products/p-2/stock-movements',
      ]),
    )
  })
})
