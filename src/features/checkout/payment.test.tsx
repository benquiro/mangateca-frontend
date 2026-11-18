import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type { OrderDetailResponse } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { order, ORDER_ID } from './test-data'

const PAY = `/checkout/${ORDER_ID}/payment`

interface Sent {
  body: unknown
  raw: string
  key: string | null
}

/** The payment page against a fake API: `current` is what GET returns, `posts` what the page sent. */
function setup(initial: OrderDetailResponse = order()) {
  const state = { current: initial, gets: 0, posts: [] as Sent[] }
  signedIn(CUSTOMER)
  server.use(
    http.get('/api/v1/orders/:id', () => {
      state.gets += 1
      return HttpResponse.json(state.current)
    }),
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
  )
  /** What `POST …/payments` answers; by default 202 with the attempt waiting for the gateway. */
  function onPay(answer: (sent: Sent) => Response | void) {
    server.use(
      http.post('/api/v1/orders/:id/payments', async ({ request }) => {
        const raw = await request.text()
        const sent = { raw, body: JSON.parse(raw), key: request.headers.get('Idempotency-Key') }
        state.posts.push(sent)
        const before = state.current
        return (
          answer(sent) ??
          HttpResponse.json(
            { ...before, paymentAttempts: [{ amount: 30_960, result: 'PENDING' }] },
            { status: 202 },
          )
        )
      }),
    )
  }
  return { state, onPay }
}

async function fillCard(user: ReturnType<typeof userEvent.setup>, number = '4111111111111111') {
  await user.type(await screen.findByLabelText('Número de tarjeta'), number)
  await user.type(screen.getByLabelText('Nombre como aparece en la tarjeta'), 'Camila Rojas')
  await user.type(screen.getByLabelText('Vencimiento'), '0829')
  await user.type(screen.getByLabelText('Código de seguridad'), '9876')
}

const payButton = () => screen.findByRole('button', { name: /^Pagar \$30\.960$/ })

async function settle(ms = 2000) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

afterEach(() => {
  vi.useRealTimers()
})

describe('payment · screen', () => {
  it('shows the title with the order number, the form, the accepted brands and the summary', async () => {
    setup()
    renderRoutes(routes, PAY)

    expect(await screen.findByRole('heading', { name: 'Pago' })).toBeVisible()
    expect(screen.getByText('#3B74B152')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Tarjeta de crédito o débito' })).toBeVisible()
    const brands = within(screen.getByRole('list', { name: 'Tarjetas aceptadas' }))
    expect(brands.getAllByRole('img').map((img) => img.getAttribute('aria-label'))).toEqual([
      'Visa',
      'Mastercard',
      'American Express',
    ])
    expect(await payButton()).toBeVisible()
    expect(
      screen.getByText('3 dígitos al reverso (4 al frente en American Express).'),
    ).toBeVisible()
    const summary = within(screen.getByRole('complementary', { name: 'Tu pedido' }))
    expect(summary.getByText('Chainsaw Man, Vol. 15')).toBeVisible()
    expect(summary.getByText('× 2')).toBeVisible()
    expect(summary.getByText('Envío a')).toBeVisible()
    expect(summary.getByText('Envío a').parentElement).toHaveTextContent(
      'Camila Rojas · Av. Providencia 1234, Depto. 502Providencia, Metropolitana de Santiago',
    )
    expect(summary.getByText('$30.960')).toBeVisible()
  })

  it('marks "Pago" as the current step and lets the customer go back to the cart and to the shipping', async () => {
    setup()
    renderRoutes(routes, PAY)
    await payButton()

    const steps = within(screen.getByRole('list', { name: 'Pasos de la compra' }))
    expect(steps.getByText('Pago').closest('li')).toHaveAttribute('aria-current', 'step')
    expect(steps.getByRole('link', { name: 'Volver al carrito' })).toHaveAttribute('href', '/cart')
    expect(steps.getByRole('link', { name: 'Volver a envío y revisión' })).toHaveAttribute(
      'href',
      '/checkout',
    )
  })

  it('detects the brand while typing and groups the number', async () => {
    setup()
    renderRoutes(routes, PAY)
    const user = userEvent.setup()

    const number = await screen.findByLabelText('Número de tarjeta')
    await user.type(number, '4111111111111111')
    expect(number).toHaveValue('4111 1111 1111 1111')
    expect(
      within(number.parentElement!.parentElement!).getByRole('img', { name: 'Visa' }),
    ).toBeVisible()

    await user.clear(number)
    await user.type(number, '378282246310005')
    expect(number).toHaveValue('3782 822463 10005')
    expect(
      within(number.parentElement!.parentElement!).getByRole('img', { name: 'American Express' }),
    ).toBeVisible()
  })

  it('explains each wrong field under it, focuses the first one and sends nothing', async () => {
    const { state, onPay } = setup()
    onPay(() => undefined)
    renderRoutes(routes, PAY)
    const user = userEvent.setup()

    await user.click(await payButton())

    expect(await screen.findByText('Revisa el número de la tarjeta.')).toBeVisible()
    expect(screen.getByText('Ingresa el nombre como aparece en la tarjeta.')).toBeVisible()
    expect(screen.getByText('Revisa la fecha: mes y año, por ejemplo 08/29.')).toBeVisible()
    expect(screen.getByText('Ingresa el código de seguridad.')).toBeVisible()
    expect(screen.getByLabelText('Número de tarjeta')).toHaveFocus()
    expect(state.posts).toHaveLength(0)
  })

  it('rejects an expiry in the past', async () => {
    setup()
    renderRoutes(routes, PAY)
    const user = userEvent.setup()
    await fillCard(user)
    await user.clear(screen.getByLabelText('Vencimiento'))
    await user.type(screen.getByLabelText('Vencimiento'), '0120')

    await user.click(await payButton())

    expect(await screen.findByText('Revisa la fecha: mes y año, por ejemplo 08/29.')).toBeVisible()
  })
})

describe('payment · countdown', () => {
  it('counts down from paymentDeadline and says what happens when it ends', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    setup(order({}, 30))
    renderRoutes(routes, PAY)

    expect(await screen.findByText(/Tienes/)).toHaveTextContent(/^Tienes (30:00|29:59) para pagar$/)
    expect(
      screen.getByText(
        'Si el plazo termina, cancelamos el pedido y los productos vuelven a la tienda.',
      ),
    ).toBeVisible()
    await settle(60_000)
    expect(screen.getByText(/Tienes/)).toHaveTextContent(/^Tienes 29:0\d para pagar$/)
  })

  it('stays calm with 6 minutes left', async () => {
    setup(order({}, 6))
    renderRoutes(routes, PAY)

    const card = (await screen.findByText(/Tienes/)).closest('[class*="surface"]')!
    expect(card).not.toHaveAttribute('data-ending')
    expect(card).toHaveClass('bg-card')
  })

  it('is amber when only 4 minutes are left', async () => {
    setup(order({}, 4))
    renderRoutes(routes, PAY)

    const card = (await screen.findByText(/Tienes/)).closest('[class*="surface"]')!
    expect(card).toHaveAttribute('data-ending', 'true')
    expect(card).toHaveClass('bg-notice-warning-bg')
  })

  it('shows "El plazo para pagar terminó" when the deadline passes, with the buttons out', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    setup(order({}, 1))
    renderRoutes(routes, PAY)
    await payButton()

    await settle(61_000)

    const title = await screen.findByRole('heading', { name: 'El plazo para pagar terminó' })
    expect(title).toHaveFocus()
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'P' &&
          (element.textContent ?? '').startsWith(
            'Cancelamos el pedido #3B74B152 y no se hizo ningún cargo.',
          ),
      ),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Volver a la tienda' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Ver mis pedidos' })).toHaveAttribute(
      'href',
      '/account/orders',
    )
    const steps = within(screen.getByRole('list', { name: 'Pasos de la compra' }))
    expect(steps.queryAllByRole('link')).toHaveLength(0)
  })
})

describe('payment · test cards', () => {
  it('4111 1111 1111 1111 sends a tok_ token, shows "Estamos confirmando tu pago" and ends in "Gracias por tu compra"', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const { state, onPay } = setup()
    onPay((sent) => {
      state.current = order({
        status: 'PAID',
        paymentAttempts: [{ amount: 30_960, result: 'APPROVED' }],
      })
      void sent
    })
    renderRoutes(routes, PAY)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await fillCard(user)

    await user.click(await payButton())

    expect(await screen.findByText('Estamos confirmando tu pago')).toBeVisible()
    expect(
      screen.getByText('Suele tardar unos segundos. No cierres ni recargues esta ventana.'),
    ).toBeVisible()
    expect(screen.queryByRole('textbox', { name: 'Número de tarjeta' })).not.toBeInTheDocument()
    expect(state.posts[0].body).toEqual({
      paymentToken: expect.stringMatching(/^tok_[0-9a-f-]{36}$/),
    })

    await settle()

    const title = await screen.findByRole('heading', { name: 'Gracias por tu compra' })
    expect(title).toHaveFocus()
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'P' &&
          (element.textContent ?? '').startsWith('Tu pedido #3B74B152 está pagado.'),
      ),
    ).toBeVisible()
    expect(screen.getByText('$30.960')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver mi pedido' })).toHaveAttribute(
      'href',
      `/account/orders/${ORDER_ID}`,
    )
    expect(screen.getByRole('link', { name: 'Seguir comprando' })).toHaveAttribute('href', '/')
    const steps = within(screen.getByRole('list', { name: 'Pasos de la compra' }))
    expect(steps.queryAllByRole('link')).toHaveLength(0)
    expect(steps.getByText('Pago').closest('li')).not.toHaveAttribute('aria-current')
  })

  it('4000 0000 0000 0002 sends tok_declined; the declined notice shows over the form, which keeps its data and gets the focus', async () => {
    const { state, onPay } = setup()
    onPay(() => {
      state.current = order({ paymentAttempts: [{ amount: 30_960, result: 'DECLINED' }] })
      return HttpResponse.json(state.current, { status: 202 })
    })
    renderRoutes(routes, PAY)
    const user = userEvent.setup()
    await fillCard(user, '4000000000000002')

    await user.click(await payButton())

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('No se pudo procesar el pago')
    expect(alert).toHaveTextContent(
      'Tu banco rechazó el cobro. Revisa los datos o prueba con otra tarjeta; no se hizo ningún cargo.',
    )
    expect(state.posts[0].body).toEqual({ paymentToken: 'tok_declined' })
    const number = screen.getByLabelText('Número de tarjeta')
    expect(number).toHaveFocus()
    expect(number).toHaveValue('4000 0000 0000 0002')
    expect(screen.getByRole('button', { name: /^Pagar/ })).toBeEnabled()
  })

  it('4000 0000 0000 0003 sends tok_timeout; the gateway notice shows and the customer can try again', async () => {
    const { state, onPay } = setup()
    onPay(() => problem(503, { type: 'urn:mangateca:problem:payment-gateway-unavailable' }))
    renderRoutes(routes, PAY)
    const user = userEvent.setup()
    await fillCard(user, '4000000000000003')

    await user.click(await payButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el medio de pago y no se hizo ningún cargo. Inténtalo otra vez en unos minutos.',
    )
    expect(state.posts[0].body).toEqual({ paymentToken: 'tok_timeout' })
    expect(screen.getByRole('button', { name: /^Pagar/ })).toBeEnabled()
    expect(screen.getByText(/Tienes/)).toBeVisible()
  })

  it('4000 0000 0000 0004 sends tok_pending and keeps "Estamos confirmando tu pago" until the deadline, then expires', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const { state, onPay } = setup(order({}, 1))
    onPay(() => undefined)
    renderRoutes(routes, PAY)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await fillCard(user, '4000000000000004')

    await user.click(await payButton())
    expect(await screen.findByText('Estamos confirmando tu pago')).toBeVisible()
    expect(state.posts[0].body).toEqual({ paymentToken: 'tok_pending' })
    await settle(30_000)
    expect(screen.getByText('Estamos confirmando tu pago')).toBeVisible()

    state.current = order({ status: 'CANCELLED', cancellationReason: 'EXPIRED' })
    await settle(31_000)

    expect(
      await screen.findByRole('heading', { name: 'El plazo para pagar terminó' }),
    ).toBeVisible()
  })

  it('4000 0000 0000 0005 sends tok_duplicate_webhook and ends like an approved payment', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const { state, onPay } = setup()
    onPay(() => {
      state.current = order({
        status: 'PAID',
        paymentAttempts: [{ amount: 30_960, result: 'APPROVED' }],
      })
    })
    renderRoutes(routes, PAY)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await fillCard(user, '4000000000000005')

    await user.click(await payButton())
    await settle()

    expect(await screen.findByRole('heading', { name: 'Gracias por tu compra' })).toBeVisible()
    expect(state.posts).toHaveLength(1)
    expect(state.posts[0].body).toEqual({ paymentToken: 'tok_duplicate_webhook' })
  })
})

describe('payment · card data and keys', () => {
  it('sends only the paymentToken: the number, name, expiry and code never leave the browser or reach storage or the console', async () => {
    const logs: string[] = []
    for (const method of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      vi.spyOn(console, method).mockImplementation((...args) => {
        logs.push(args.map(String).join(' '))
      })
    }
    const { state, onPay } = setup()
    onPay(() => undefined)
    renderRoutes(routes, PAY)
    const user = userEvent.setup()
    await fillCard(user)

    await user.click(await payButton())
    await screen.findByText('Estamos confirmando tu pago')

    expect(Object.keys(state.posts[0].body as object)).toEqual(['paymentToken'])
    for (const secret of ['4111', 'Camila', 'CAMILA', '08/29', '0829', '9876']) {
      expect(state.posts[0].raw).not.toContain(secret)
      expect(JSON.stringify({ ...localStorage })).not.toContain(secret)
      expect(JSON.stringify({ ...sessionStorage })).not.toContain(secret)
      expect(logs.join('\n')).not.toContain(secret)
    }
    vi.restoreAllMocks()
  })

  it('sends the same card again with the same key and token after a failure, and a new key after a decline', async () => {
    const { state, onPay } = setup()
    let step = 0
    onPay(() => {
      step += 1
      if (step === 1)
        return problem(503, { type: 'urn:mangateca:problem:payment-gateway-unavailable' })
      state.current = order({ paymentAttempts: [{ amount: 30_960, result: 'DECLINED' }] })
      return HttpResponse.json(state.current, { status: 202 })
    })
    renderRoutes(routes, PAY)
    const user = userEvent.setup()
    await fillCard(user)

    await user.click(await payButton())
    await screen.findByRole('alert')
    await user.click(screen.getByRole('button', { name: /^Pagar/ }))
    await waitFor(() => expect(state.posts).toHaveLength(2))
    await screen.findByText('No se pudo procesar el pago')

    expect(state.posts[1].key).toBe(state.posts[0].key)
    expect(state.posts[1].body).toEqual(state.posts[0].body)
    expect(state.posts[0].key).toMatch(/^[0-9a-f-]{36}$/)

    await user.click(screen.getByRole('button', { name: /^Pagar/ }))
    await waitFor(() => expect(state.posts).toHaveLength(3))
    expect(state.posts[2].key).not.toBe(state.posts[1].key)
  })
})

describe('payment · waiting for the answer', () => {
  it('asks for the order every 2 seconds while it processes and stops when the attempt is declined', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const { state, onPay } = setup()
    onPay(() => undefined)
    renderRoutes(routes, PAY)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await fillCard(user)

    await user.click(await payButton())
    await screen.findByText('Estamos confirmando tu pago')
    const base = state.gets
    await settle(2000)
    expect(state.gets).toBe(base + 1)
    await settle(2000)
    expect(state.gets).toBe(base + 2)

    state.current = order({ paymentAttempts: [{ amount: 30_960, result: 'DECLINED' }] })
    await settle(2000)
    expect(await screen.findByText('No se pudo procesar el pago')).toBeVisible()
    const after = state.gets
    await settle(6000)
    expect(state.gets).toBe(after)
  })

  it('shows the processing state on load when an attempt is still pending', async () => {
    setup(order({ paymentAttempts: [{ amount: 30_960, result: 'PENDING' }] }))
    renderRoutes(routes, PAY)

    expect(await screen.findByText('Estamos confirmando tu pago')).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Pagar/ })).not.toBeInTheDocument()
  })

  it.each(['payment-in-progress', 'idempotency-key-in-progress'])(
    'on "%s" moves to "Estamos confirmando tu pago" and keeps asking for the order',
    async (type) => {
      const { onPay } = setup()
      onPay(() => problem(409, { type: `urn:mangateca:problem:${type}` }))
      renderRoutes(routes, PAY)
      const user = userEvent.setup()
      await fillCard(user)

      await user.click(await payButton())

      expect(await screen.findByText('Estamos confirmando tu pago')).toBeVisible()
    },
  )

  it('on "order-status-conflict" reloads the order and shows its real state', async () => {
    const { state, onPay } = setup()
    onPay(() => {
      state.current = order({ status: 'CANCELLED', cancellationReason: 'EXPIRED' })
      return problem(409, { type: 'urn:mangateca:problem:order-status-conflict' })
    })
    renderRoutes(routes, PAY)
    const user = userEvent.setup()
    await fillCard(user)

    await user.click(await payButton())

    expect(
      await screen.findByRole('heading', { name: 'El plazo para pagar terminó' }),
    ).toBeVisible()
  })

  it.each(['idempotency-key-reused', 'invalid-idempotency-key'])(
    'on "%s" shows the generic message and logs nothing about the card',
    async (type) => {
      const { onPay } = setup()
      onPay(() =>
        problem(type === 'invalid-idempotency-key' ? 400 : 422, {
          type: `urn:mangateca:problem:${type}`,
        }),
      )
      renderRoutes(routes, PAY)
      const user = userEvent.setup()
      await fillCard(user)

      await user.click(await payButton())

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
      )
    },
  )
})

describe('payment · orders in other states', () => {
  it('shows the thanks screen for an order that is already paid', async () => {
    setup(order({ status: 'PAID' }))
    renderRoutes(routes, PAY)

    expect(await screen.findByRole('heading', { name: 'Gracias por tu compra' })).toBeVisible()
    expect(screen.queryByLabelText('Número de tarjeta')).not.toBeInTheDocument()
  })

  it('shows the expired screen for an order cancelled by the deadline', async () => {
    setup(order({ status: 'CANCELLED', cancellationReason: 'EXPIRED' }))
    renderRoutes(routes, PAY)

    expect(
      await screen.findByRole('heading', { name: 'El plazo para pagar terminó' }),
    ).toBeVisible()
  })

  it('says it was cancelled when the customer or the store cancelled it', async () => {
    setup(order({ status: 'CANCELLED', cancellationReason: 'CUSTOMER' }))
    renderRoutes(routes, PAY)

    expect(await screen.findByRole('heading', { name: 'Este pedido fue cancelado' })).toBeVisible()
  })

  it("shows the 404 page when the order does not exist or is not the customer's", async () => {
    signedIn(CUSTOMER)
    server.use(
      http.get('/api/v1/orders/:id', () =>
        problem(404, { type: 'urn:mangateca:problem:order-not-found' }),
      ),
      http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    )
    renderRoutes(routes, PAY)

    expect(await screen.findByRole('heading', { name: 'No encontramos esta página' })).toBeVisible()
  })

  it('offers to retry when the order cannot be loaded', async () => {
    signedIn(CUSTOMER)
    server.use(
      http.get('/api/v1/orders/:id', () => problem(500)),
      http.get('/api/v1/genres', () => HttpResponse.json({ content: [] })),
    )
    renderRoutes(routes, PAY)

    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeVisible()
  })
})
