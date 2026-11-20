import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type { OrderDetailResponse } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { detail, ORDER_ID, returnRequest } from './test-data'

function mockOrder(initial: OrderDetailResponse) {
  signedIn(CUSTOMER)
  const state = { order: initial, gets: 0, posts: [] as Record<string, unknown>[] }
  server.use(
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    http.get('/api/v1/orders/:id', () => {
      state.gets += 1
      return HttpResponse.json(state.order)
    }),
  )
  return state
}

/** The server accepts the request and keeps it, like the real one. */
function acceptRequests(state: ReturnType<typeof mockOrder>) {
  server.use(
    http.post('/api/v1/orders/:id/return-requests', async ({ request }) => {
      const body = (await request.json()) as {
        lines: { orderLineId: string; quantity: number }[]
        reason: 'DAMAGED'
      }
      state.posts.push(body)
      const created = returnRequest({
        reason: body.reason,
        lines: body.lines.map((line) => ({
          orderLineId: line.orderLineId,
          productId: 'p',
          title: line.orderLineId === 'l-1' ? 'Frieren, Vol. 11' : 'Chainsaw Man, Vol. 15',
          quantity: line.quantity,
          unitPrice: 8990,
        })),
      })
      state.order = { ...state.order, returnRequests: [created] }
      return HttpResponse.json(created, { status: 201 })
    }),
  )
}

async function openForm() {
  renderRoutes(routes, `/account/orders/${ORDER_ID}`)
  await userEvent.click(await screen.findByRole('button', { name: 'Solicitar devolución' }))
  return screen.findByRole('dialog', { name: 'Solicitar devolución' })
}

const delivered = (overrides: Partial<OrderDetailResponse> = {}, days = 3) =>
  detail('DELIVERED', overrides, { delivered: days })

describe('"Solicitar devolución" button', () => {
  it('shows only for a delivered order inside its 10 days', async () => {
    mockOrder(delivered())
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    expect(await screen.findByRole('button', { name: 'Solicitar devolución' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).not.toBeInTheDocument()
  })

  it('does not show after the 10 days', async () => {
    mockOrder(delivered({}, 11))
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: 'Solicitar devolución' })).not.toBeInTheDocument()
  })

  it('does not show for an order that is not delivered', async () => {
    mockOrder(detail('SHIPPED'))
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: 'Solicitar devolución' })).not.toBeInTheDocument()
  })

  it('does not show when every unit is already in a request', async () => {
    const all = returnRequest({
      lines: [
        {
          orderLineId: 'l-1',
          productId: 'p-1',
          title: 'Frieren, Vol. 11',
          quantity: 1,
          unitPrice: 8990,
        },
        {
          orderLineId: 'l-2',
          productId: 'p-2',
          title: 'Chainsaw Man, Vol. 15',
          quantity: 2,
          unitPrice: 8990,
        },
      ],
    })
    mockOrder(delivered({ returnRequests: [all] }))
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    await screen.findByRole('heading', { name: 'Devolución solicitada' })
    expect(screen.queryByRole('button', { name: 'Solicitar devolución' })).not.toBeInTheDocument()
  })

  it('comes back when the request was rejected', async () => {
    mockOrder(
      delivered({
        returnRequests: [returnRequest({ status: 'REJECTED', adminComment: 'Sin daños visibles' })],
      }),
    )
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    expect(await screen.findByRole('button', { name: 'Solicitar devolución' })).toBeVisible()
    expect(screen.getByText('Rechazada')).toBeVisible()
    expect(screen.getByText('Sin daños visibles')).toBeVisible()
  })

  it('shows the note of an accepted request, and nothing when there is none', async () => {
    mockOrder(
      delivered({
        returnRequests: [
          returnRequest({ status: 'ACCEPTED', adminComment: 'Te enviamos el tomo correcto' }),
        ],
      }),
    )
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)
    expect(await screen.findByText('Te enviamos el tomo correcto')).toBeVisible()
  })

  it('shows no note paragraph for an accepted request without one', async () => {
    mockOrder(
      delivered({ returnRequests: [returnRequest({ status: 'ACCEPTED', adminComment: null })] }),
    )
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)
    await screen.findByText('Aceptada')
    expect(screen.queryByText('Te enviamos el tomo correcto')).not.toBeInTheDocument()
  })
})

describe('return request form', () => {
  it('lists the products with their units, the reasons and the deadline', async () => {
    mockOrder(delivered())
    const dialog = await openForm()

    expect(dialog).toHaveTextContent(
      /Pedido #3B74B152 · Puedes pedirla hasta el \d{1,2} de \S+, 10 días después de la entrega\./,
    )
    const group = within(dialog).getByRole('group', { name: '¿Qué quieres devolver?' })
    expect(within(group).getByRole('checkbox', { name: /Frieren, Vol. 11/ })).not.toBeChecked()
    expect(within(group).getByText('1 unidad')).toBeVisible()
    const units = within(group).getByLabelText('Unidades de Chainsaw Man, Vol. 15')
    expect(units).toBeDisabled()
    expect(
      within(units)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['1 de 2', '2 de 2'])
    const reasons = within(dialog).getByRole('group', { name: 'Motivo' })
    expect(
      within(reasons)
        .getAllByRole('radio')
        .map((radio) => radio.closest('label')?.textContent),
    ).toEqual(['Llegó dañado', 'No es lo que pedí', 'No es como se describía', 'Cambié de opinión'])
    expect(within(dialog).getByRole('textbox', { name: /Comentario/ })).toHaveAttribute(
      'placeholder',
      'Cuéntanos qué pasó. Si llegó dañado, describe el daño.',
    )
    expect(dialog).toHaveTextContent('0 / 1.000')
  })

  it('only offers the units no other request holds', async () => {
    const held = returnRequest({
      lines: [
        {
          orderLineId: 'l-2',
          productId: 'p-2',
          title: 'Chainsaw Man, Vol. 15',
          quantity: 1,
          unitPrice: 8990,
        },
      ],
    })
    mockOrder(delivered({ returnRequests: [held] }))
    const dialog = await openForm()

    expect(
      within(dialog).queryByLabelText('Unidades de Chainsaw Man, Vol. 15'),
    ).not.toBeInTheDocument()
    expect(within(dialog).getAllByText('1 unidad')).toHaveLength(2)
  })

  it('enables the units of a product when it is checked, starting at all of them', async () => {
    mockOrder(delivered())
    const dialog = await openForm()
    const units = within(dialog).getByLabelText('Unidades de Chainsaw Man, Vol. 15')

    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Chainsaw Man/ }))

    expect(units).toBeEnabled()
    expect(units).toHaveValue('2')
  })

  it('without products or reason shows the error of each group, sends nothing and focuses the first', async () => {
    const state = mockOrder(delivered())
    acceptRequests(state)
    const dialog = await openForm()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar solicitud' }))

    expect(within(dialog).getByText('Elige al menos un producto.')).toBeVisible()
    expect(within(dialog).getByText('Elige un motivo.')).toBeVisible()
    expect(within(dialog).getByRole('checkbox', { name: /Frieren/ })).toHaveFocus()

    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Frieren/ }))
    expect(within(dialog).queryByText('Elige al menos un producto.')).not.toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar solicitud' }))

    expect(within(dialog).getByText('Elige un motivo.')).toBeVisible()
    expect(within(dialog).getByRole('radio', { name: 'Llegó dañado' })).toHaveFocus()
    expect(state.posts).toEqual([])
  })

  it('sends the product ids and units, the reason and the trimmed comment, then shows the card', async () => {
    const state = mockOrder(delivered())
    acceptRequests(state)
    const dialog = await openForm()

    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Frieren/ }))
    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Chainsaw Man/ }))
    await userEvent.selectOptions(
      within(dialog).getByLabelText('Unidades de Chainsaw Man, Vol. 15'),
      '1',
    )
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Llegó dañado' }))
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: /Comentario/ }),
      '  La tapa llegó rota  ',
    )
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar solicitud' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(state.posts).toEqual([
      {
        lines: [
          { orderLineId: 'l-1', quantity: 1 },
          { orderLineId: 'l-2', quantity: 1 },
        ],
        reason: 'DAMAGED',
        comment: 'La tapa llegó rota',
      },
    ])
    const title = await screen.findByRole('heading', { name: 'Devolución solicitada' })
    expect(title).toHaveFocus()
    const card = title.closest('section')!
    expect(card).toHaveTextContent('En revisión')
    expect(card).toHaveTextContent(/Enviada \d{1,2} \S+ 20\d\d · Llegó dañado/)
    expect(card).toHaveTextContent('Frieren, Vol. 11 × 1')
    expect(card).toHaveTextContent('Chainsaw Man, Vol. 15 × 1')
    expect(card).toHaveTextContent(
      'La revisamos y aquí verás si la aceptamos y cuándo te devolvemos el dinero.',
    )
    // One unit of Chainsaw Man is left, so the button stays.
    expect(await screen.findByRole('button', { name: 'Solicitar devolución' })).toBeVisible()
  })

  it('leaves the comment out when it is blank and sends all the units by default', async () => {
    const state = mockOrder(delivered())
    acceptRequests(state)
    const dialog = await openForm()

    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Chainsaw Man/ }))
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Cambié de opinión' }))
    await userEvent.type(within(dialog).getByRole('textbox', { name: /Comentario/ }), '   ')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar solicitud' }))

    await waitFor(() => expect(state.posts).toHaveLength(1))
    expect(state.posts[0]).toEqual({
      lines: [{ orderLineId: 'l-2', quantity: 2 }],
      reason: 'CHANGED_MIND',
    })
  })

  it('shows "Enviando…" while it is sent', async () => {
    const state = mockOrder(delivered())
    let release = () => {}
    server.use(
      http.post('/api/v1/orders/:id/return-requests', async () => {
        await new Promise<void>((resolve) => (release = resolve))
        return HttpResponse.json(returnRequest(), { status: 201 })
      }),
    )
    void state
    const dialog = await openForm()
    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Frieren/ }))
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Llegó dañado' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar solicitud' }))

    expect(await within(dialog).findByRole('button', { name: 'Enviando…' })).toBeDisabled()
    release()
  })

  describe('closing', () => {
    it('closes at once when nothing was marked or written', async () => {
      mockOrder(delivered())
      const dialog = await openForm()

      await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it.each([
      [
        'a product',
        (dialog: HTMLElement) =>
          userEvent.click(within(dialog).getByRole('checkbox', { name: /Frieren/ })),
      ],
      [
        'a reason',
        (dialog: HTMLElement) =>
          userEvent.click(within(dialog).getByRole('radio', { name: 'Llegó dañado' })),
      ],
      [
        'a comment',
        (dialog: HTMLElement) =>
          userEvent.type(within(dialog).getByRole('textbox', { name: /Comentario/ }), 'Hola'),
      ],
    ])('asks before discarding %s', async (_name, change) => {
      mockOrder(delivered())
      const dialog = await openForm()
      await change(dialog)

      await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

      expect(within(dialog).getByText('¿Descartar tu solicitud?')).toBeVisible()
      expect(within(dialog).getByRole('button', { name: 'Seguir escribiendo' })).toHaveFocus()
      await userEvent.click(within(dialog).getByRole('button', { name: 'Seguir escribiendo' }))
      expect(within(dialog).queryByText('¿Descartar tu solicitud?')).not.toBeInTheDocument()
      await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
      await userEvent.click(within(dialog).getByRole('button', { name: 'Descartar' }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('Esc asks too when something was marked', async () => {
      mockOrder(delivered())
      const dialog = await openForm()
      await userEvent.click(within(dialog).getByRole('checkbox', { name: /Frieren/ }))

      fireEvent(dialog, new Event('cancel', { cancelable: true }))

      expect(within(dialog).getByText('¿Descartar tu solicitud?')).toBeVisible()
    })
  })

  describe('errors', () => {
    /** `after` is the order the server has once it refused the request. */
    async function submitWith(code: string, after?: OrderDetailResponse) {
      const state = mockOrder(delivered())
      server.use(
        http.post('/api/v1/orders/:id/return-requests', () => {
          if (after) state.order = after
          return problem(409, { type: `urn:mangateca:problem:${code}`, status: 409 })
        }),
      )
      const dialog = await openForm()
      await userEvent.click(within(dialog).getByRole('checkbox', { name: /Frieren/ }))
      await userEvent.click(within(dialog).getByRole('radio', { name: 'Llegó dañado' }))
      await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar solicitud' }))
      return { state, dialog }
    }

    it('return-units-unavailable: tells it inside the form, keeps what was marked and reloads the order', async () => {
      const { state, dialog } = await submitWith('return-units-unavailable')

      expect(await within(dialog).findByRole('alert')).toHaveTextContent(
        'Algunas unidades ya están en otra solicitud de devolución. Revisa las cantidades.',
      )
      expect(within(dialog).getByRole('checkbox', { name: /Frieren/ })).toBeChecked()
      await waitFor(() => expect(state.gets).toBe(2))
    })

    it('return-window-closed: closes the form, tells it on the page and the button goes away', async () => {
      await submitWith('return-window-closed', delivered({}, 11))

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'El plazo para pedir una devolución terminó: son 10 días desde la entrega.',
      )
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      await waitFor(() =>
        expect(
          screen.queryByRole('button', { name: 'Solicitar devolución' }),
        ).not.toBeInTheDocument(),
      )
    })

    it('order-not-delivered: closes the form, tells it on the page and shows the order as it is', async () => {
      await submitWith('order-not-delivered', detail('SHIPPED'))

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Solo puedes pedir una devolución cuando el pedido está entregado.',
      )
      await waitFor(() => expect(screen.getByText('Enviado', { selector: 'span' })).toBeVisible())
      expect(screen.queryByRole('button', { name: 'Solicitar devolución' })).not.toBeInTheDocument()
    })

    it('any other failure shows the generic text inside the form', async () => {
      const state = mockOrder(delivered())
      server.use(http.post('/api/v1/orders/:id/return-requests', () => problem(500)))
      void state
      const dialog = await openForm()
      await userEvent.click(within(dialog).getByRole('checkbox', { name: /Frieren/ }))
      await userEvent.click(within(dialog).getByRole('radio', { name: 'Llegó dañado' }))
      await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar solicitud' }))

      expect(await within(dialog).findByRole('alert')).toHaveTextContent(
        'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
      )
    })
  })
})

describe('return request card', () => {
  it.each([
    ['PENDING', 'En revisión'],
    ['ACCEPTED', 'Aceptada'],
    ['REJECTED', 'Rechazada'],
    ['REFUNDED', 'Reembolsada'],
    ['REFUND_FAILED', 'Reembolso en proceso'],
  ] as const)('shows %s as "%s"', async (status, label) => {
    mockOrder(delivered({ returnRequests: [returnRequest({ status })] }))
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    const card = (await screen.findByRole('heading', { name: 'Devolución solicitada' })).closest(
      'section',
    )!
    expect(within(card).getByText(label)).toBeVisible()
  })

  it('tells the amount and the day of a refund', async () => {
    mockOrder(
      delivered({
        returnRequests: [
          returnRequest({
            status: 'REFUNDED',
            refundAmount: 8990,
            refundedAt: new Date().toISOString(),
          }),
        ],
      }),
    )
    renderRoutes(routes, `/account/orders/${ORDER_ID}`)

    const card = (await screen.findByRole('heading', { name: 'Devolución solicitada' })).closest(
      'section',
    )!
    expect(card).toHaveTextContent(/Te devolvimos \$8\.990 el \d{1,2} \S+ 20\d\d\./)
  })
})
