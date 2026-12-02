import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const ORDER_ID = '3f2a9c1b-0000-4000-8000-000000000001'

const camila = {
  id: 'm-1',
  name: 'Camila Rojas',
  email: 'camila.rojas@mail.cl',
  subject: 'ORDER',
  orderId: ORDER_ID,
  productId: null,
  userId: 'u-10',
  status: 'PENDING',
  handledAt: null,
  createdAt: '2026-11-20T11:24:00',
}
const pedro = {
  ...camila,
  id: 'm-2',
  name: 'Pedro Alarcón',
  email: 'p.alarcon@gmail.com',
  subject: 'PRODUCT',
  orderId: null,
  productId: 'p-9',
  userId: null,
  createdAt: '2026-11-20T09:02:00',
}
const andres = {
  ...camila,
  id: 'm-5',
  name: 'Andrés Vidal',
  email: 'avidal@outlook.com',
  subject: 'SHIPPING',
  orderId: null,
  productId: null,
  userId: null,
  status: 'HANDLED',
  handledAt: '2026-11-14T10:00:00',
}
const ALL = [camila, pedro, andres]
const BODY = 'Hola, el seguimiento de mi pedido no se actualiza desde el jueves.'

function pageOf(content: unknown[], totalElements = content.length) {
  return { content, page: { number: 0, size: 20, totalElements, totalPages: 1 } }
}

/** The handlers of the inbox; `renderMessages` installs them after the sidebar counters, which answer the same path. */
let inbox: ReturnType<typeof http.get>[] = []

/** The inbox: filters by `status` like the API and keeps the requests to check what was asked. */
function messagesApi(store = ALL.map((m) => ({ ...m }))) {
  const requests: URLSearchParams[] = []
  const bodies: unknown[] = []
  inbox = [
    http.get('/api/v1/admin/contact-messages', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      const status = params.get('status')
      const content = store.filter((m) => !status || m.status === status)
      return HttpResponse.json(
        pageOf(params.get('size') === '1' ? content.slice(0, 1) : content, content.length),
      )
    }),
    http.get('/api/v1/admin/contact-messages/:id', ({ params }) =>
      HttpResponse.json({ ...store.find((m) => m.id === params.id), message: BODY }),
    ),
    http.put('/api/v1/admin/contact-messages/:id/status', async ({ params, request }) => {
      const body = await request.json()
      bodies.push(body)
      const message = store.find((m) => m.id === params.id)!
      message.status = (body as { status: 'PENDING' | 'HANDLED' }).status
      return HttpResponse.json({ ...message, message: BODY })
    }),
  ]
  return { requests, bodies }
}

async function renderMessages(route = '/admin/messages', ...overrides: (typeof inbox)[number][]) {
  signedIn(ADMIN)
  adminCounters()
  // The first handler given to `use` wins.
  server.use(...overrides, ...inbox)
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Mensajes' })
  return router
}

const rowsAsked = (requests: URLSearchParams[]) => requests.filter((p) => p.get('size') === '20')

describe('A14 · Mensajes', () => {
  it('lists the pending messages first, with the subject, the order or product and the day', async () => {
    const { requests } = messagesApi()
    await renderMessages()

    const inbox = await screen.findByRole('region', { name: 'Mensajes' })
    expect(rowsAsked(requests)[0].get('status')).toBe('PENDING')
    // The region renders as a skeleton first; wait for the rows.
    expect(await within(inbox).findByRole('button', { name: 'Camila Rojas' })).toHaveClass(
      'font-bold',
    )
    expect(within(inbox).getByText('camila.rojas@mail.cl')).toBeInTheDocument()
    expect(within(inbox).getByText('Un pedido')).toBeInTheDocument()
    expect(within(inbox).getByRole('link', { name: 'Pedido #3F2A9C1B' })).toHaveAttribute(
      'href',
      `/admin/orders/${ORDER_ID}`,
    )
    expect(within(inbox).getByRole('link', { name: 'Ver producto' })).toHaveAttribute(
      'href',
      '/admin/products/p-9',
    )
    expect(within(inbox).getByText('11:24')).toBeInTheDocument()
    expect(within(inbox).getByText('09:02')).toBeInTheDocument()
    expect(within(inbox).getAllByRole('img', { name: 'Sin atender' })).toHaveLength(2)
    // The handled one is not in the default view.
    expect(within(inbox).queryByText('Andrés Vidal')).not.toBeInTheDocument()
  })

  it('says how many are waiting, as the sidebar does, and "Todo atendido" at zero', async () => {
    messagesApi()
    await renderMessages()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('2 sin atender'))
    expect(screen.getByRole('button', { name: 'Sin atender 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('says "Todo atendido" and shows the empty state when nothing is pending', async () => {
    messagesApi([andres])
    await renderMessages()
    expect(
      await screen.findByRole('heading', { name: 'No hay mensajes por atender' }),
    ).toBeVisible()
    expect(
      screen.getByText('Los nuevos mensajes del formulario de contacto aparecerán aquí.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Todo atendido'))
  })

  it('filters by Atendidos and Todos through the URL and the request', async () => {
    const { requests } = messagesApi()
    const router = await renderMessages()

    await userEvent.click(screen.getByRole('button', { name: /Atendidos/ }))
    expect(await screen.findByRole('button', { name: 'Andrés Vidal' })).toHaveClass('font-medium')
    expect(rowsAsked(requests).at(-1)?.get('status')).toBe('HANDLED')
    expect(router.state.location.search).toBe('?status=HANDLED')

    await userEvent.click(screen.getByRole('button', { name: 'Todos' }))
    await screen.findByRole('button', { name: 'Camila Rojas' })
    expect(rowsAsked(requests).at(-1)?.has('status')).toBe(false)

    await userEvent.click(screen.getByRole('button', { name: /Sin atender/ }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('opens the whole message with "Ver su cuenta" and the order link', async () => {
    messagesApi()
    await renderMessages()
    await userEvent.click(await screen.findByRole('button', { name: 'Camila Rojas' }))

    const dialog = await screen.findByRole('dialog', { name: /Un pedido/ })
    expect(await within(dialog).findByText(BODY)).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: '· Ver su cuenta' })).toHaveAttribute(
      'href',
      '/admin/users/u-10',
    )
    expect(within(dialog).getByRole('link', { name: 'Pedido #3F2A9C1B' })).toHaveAttribute(
      'href',
      `/admin/orders/${ORDER_ID}`,
    )
    expect(within(dialog).getByRole('link', { name: 'Responder por correo' })).toHaveAttribute(
      'href',
      'mailto:camila.rojas@mail.cl?subject=Re%3A%20Un%20pedido',
    )
  })

  it('shows "Sin cuenta" and the product link when the sender had no account', async () => {
    messagesApi()
    await renderMessages()
    await userEvent.click(await screen.findByRole('button', { name: 'Pedro Alarcón' }))

    const dialog = await screen.findByRole('dialog', { name: /Un producto/ })
    expect(within(dialog).getByText('· Sin cuenta')).toBeInTheDocument()
    expect(within(dialog).queryByRole('link', { name: '· Ver su cuenta' })).not.toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'Ver producto' })).toHaveAttribute(
      'href',
      '/admin/products/p-9',
    )
  })

  it('marks the message as handled, reads the list again and updates the counter', async () => {
    const { requests, bodies } = messagesApi()
    await renderMessages()
    await userEvent.click(await screen.findByRole('button', { name: 'Camila Rojas' }))
    const dialog = await screen.findByRole('dialog', { name: /Un pedido/ })
    await within(dialog).findByText(BODY)
    // Nothing is sent until the button is pressed.
    expect(bodies).toEqual([])

    await userEvent.click(within(dialog).getByRole('button', { name: 'Marcar como atendido' }))

    expect(await screen.findByText('Mensaje atendido')).toBeInTheDocument()
    expect(bodies).toEqual([{ status: 'HANDLED' }])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 sin atender'))
    expect(screen.queryByRole('button', { name: 'Camila Rojas' })).not.toBeInTheDocument()
    expect(rowsAsked(requests).length).toBeGreaterThan(1)
  })

  it('puts the focus on "Cerrar" when the dialog opens, not on a link of the title', async () => {
    messagesApi()
    await renderMessages()
    await userEvent.click(await screen.findByRole('button', { name: 'Camila Rojas' }))

    const dialog = await screen.findByRole('dialog', { name: /Un pedido/ })
    expect(within(dialog).getByRole('button', { name: 'Cerrar' })).toHaveFocus()
  })

  it('moves the focus to the title when the handled message leaves the list', async () => {
    messagesApi()
    await renderMessages()
    await userEvent.click(await screen.findByRole('button', { name: 'Camila Rojas' }))
    const dialog = await screen.findByRole('dialog', { name: /Un pedido/ })
    await within(dialog).findByText(BODY)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Marcar como atendido' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1, name: 'Mensajes' })).toHaveFocus()
  })

  it('reopens a handled message with "Marcar como sin atender"', async () => {
    const { bodies } = messagesApi()
    await renderMessages('/admin/messages?status=HANDLED')
    await userEvent.click(await screen.findByRole('button', { name: 'Andrés Vidal' }))

    const dialog = await screen.findByRole('dialog', { name: /Envíos/ })
    await within(dialog).findByText(BODY)
    expect(within(dialog).queryByRole('button', { name: 'Marcar como atendido' })).toBeNull()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Marcar como sin atender' }))

    expect(await screen.findByText('Mensaje marcado como sin atender')).toBeInTheDocument()
    expect(bodies).toEqual([{ status: 'PENDING' }])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the excerpt of each message in its row', async () => {
    messagesApi([
      {
        ...ALL[0],
        messageExcerpt: 'Mi pedido no ha llegado y…',
      } as unknown as (typeof ALL)[number],
    ])
    await renderMessages()
    expect(await screen.findByText('Mi pedido no ha llegado y…')).toBeInTheDocument()
  })

  it('keeps the dialog open with the error when marking fails', async () => {
    messagesApi()
    await renderMessages(
      '/admin/messages',
      http.put('/api/v1/admin/contact-messages/:id/status', () => problem(500)),
    )
    await userEvent.click(await screen.findByRole('button', { name: 'Camila Rojas' }))
    const dialog = await screen.findByRole('dialog', { name: /Un pedido/ })
    await within(dialog).findByText(BODY)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Marcar como atendido' }))

    expect(await within(dialog).findByRole('alert')).toBeVisible()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('shows the load error with "Reintentar"', async () => {
    messagesApi()
    let calls = 0
    await renderMessages(
      '/admin/messages',
      http.get('/api/v1/admin/contact-messages', ({ request }) => {
        if (new URL(request.url).searchParams.get('size') !== '20')
          return HttpResponse.json(pageOf([]))
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(pageOf([camila]))
      }),
    )
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('button', { name: 'Camila Rojas' })).toBeInTheDocument()
  })
})
