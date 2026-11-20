import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const page = (content: unknown[]) => ({
  content,
  page: { number: 0, size: 100, totalElements: content.length, totalPages: 1 },
})

/** A calendar day at the start of the day in the browser's time zone, as the form sends it. */
const at = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day).toISOString()

const detail = (overrides: Record<string, unknown> = {}) => ({
  id: 'p-1',
  title: 'Frieren',
  volumeNumber: null,
  type: 'MANGA',
  status: 'DRAFT',
  version: 3,
  coverUrl: 'https://example.com/frieren.jpg',
  synopsis: 'Una elfa mira atrás.',
  authors: [{ id: 'a-1', name: 'Kanehito Yamada' }],
  genres: [{ id: 'g-1', name: 'Fantasía' }],
  images: [],
  publisher: { id: 'pub-1', name: 'Norma' },
  series: null,
  price: 10990,
  offer: null,
  isbn: null,
  language: 'Español',
  pageCount: 192,
  publicationDate: '2025-06-01',
  createdAt: '2026-01-03T10:00:00Z',
  firstPublishedAt: null,
  updatedAt: '2026-11-10T10:00:00Z',
  ...overrides,
})

const offer = (overrides: Record<string, unknown> = {}) => ({
  id: 'o-1',
  salePrice: 8990,
  previousPrice: 10990,
  startsAt: at(2026, 11, 1),
  endsAt: at(2026, 12, 1),
  active: true,
  ...overrides,
})

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

interface Api {
  calls: string[]
  bodies: Record<string, unknown>[]
}

/** The product, its lists and the offer endpoints; `offers` is what `GET /offers` answers. */
function api(offers: unknown[], product: Record<string, unknown> = {}) {
  const state: Api = { calls: [], bodies: [] }
  server.use(
    http.get('/api/v1/admin/publishers', () =>
      HttpResponse.json(page([{ id: 'pub-1', name: 'Norma' }])),
    ),
    http.get('/api/v1/admin/series', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/genres', () =>
      HttpResponse.json(page([{ id: 'g-1', name: 'Fantasía' }])),
    ),
    http.get('/api/v1/admin/authors', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/products', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/products/p-1', () => HttpResponse.json(detail(product))),
    http.get('/api/v1/admin/products/p-1/offers', () => HttpResponse.json(offers)),
    http.put('/api/v1/admin/products/p-1', async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>
      state.calls.push('PUT product')
      return HttpResponse.json(detail({ ...product, title: body.title, version: 4 }))
    }),
    http.post('/api/v1/admin/products/p-1/offers', async ({ request }) => {
      state.calls.push('POST offer')
      state.bodies.push((await request.json()) as Record<string, unknown>)
      return HttpResponse.json(offer({ id: 'o-new' }), { status: 201 })
    }),
    http.put('/api/v1/admin/products/p-1/offers/:offerId', async ({ request, params }) => {
      state.calls.push(`PUT offer ${String(params.offerId)}`)
      state.bodies.push((await request.json()) as Record<string, unknown>)
      return HttpResponse.json(offer())
    }),
    http.delete('/api/v1/admin/products/p-1/offers/:offerId', ({ params }) => {
      state.calls.push(`DELETE offer ${String(params.offerId)}`)
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return state
}

async function renderEdit() {
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, '/admin/products/p-1')
  const title = await screen.findByRole('textbox', { name: 'Título' })
  await waitFor(() => expect(title).toHaveValue('Frieren'))
  return router
}

const onSale = () => screen.getByRole('switch', { name: 'En oferta' })
const salePrice = () => screen.getByRole('spinbutton', { name: 'Precio de oferta' })
const previousPrice = () => screen.getByRole('spinbutton', { name: 'Precio anterior' })
const from = () => screen.getByLabelText('Desde')
const to = () => screen.getByLabelText('Hasta')
const save = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

describe('A3 · Oferta', () => {
  it('shows the current offer with its prices and dates, and how it will look in the store', async () => {
    api([offer()])
    await renderEdit()
    expect(onSale()).toBeChecked()
    expect(salePrice()).toHaveValue(8990)
    expect(previousPrice()).toHaveValue(10990)
    expect(from()).toHaveValue('2026-11-01')
    expect(to()).toHaveValue('2026-12-01')
    expect(screen.getByText('En la tienda:')).toBeInTheDocument()
    expect(screen.getByText('$8.990')).toBeInTheDocument()
    expect(screen.getByText('$10.990', { selector: 'span.line-through' })).toBeInTheDocument()
    expect(screen.getByText('−18%')).toBeInTheDocument()
  })

  it('takes the offer in force; with none, the next one; never a finished one', async () => {
    api([
      offer({
        id: 'o-old',
        salePrice: 5000,
        active: false,
        startsAt: at(2026, 1, 1),
        endsAt: at(2026, 2, 1),
      }),
      offer({ id: 'o-now', salePrice: 8990 }),
      offer({
        id: 'o-next',
        salePrice: 7000,
        active: false,
        startsAt: at(2027, 1, 1),
        endsAt: at(2027, 2, 1),
      }),
    ])
    await renderEdit()
    expect(salePrice()).toHaveValue(8990)
  })

  it('falls back to the next offer when none is in force', async () => {
    api([
      offer({
        id: 'o-old',
        salePrice: 5000,
        active: false,
        startsAt: at(2026, 1, 1),
        endsAt: at(2026, 2, 1),
      }),
      offer({
        id: 'o-next',
        salePrice: 7000,
        active: false,
        startsAt: at(2027, 1, 1),
        endsAt: at(2027, 2, 1),
      }),
    ])
    await renderEdit()
    expect(salePrice()).toHaveValue(7000)
  })

  it('has the switch off and no fields when there is no offer; turning it on proposes the price as the old one', async () => {
    const user = userEvent.setup()
    api([])
    await renderEdit()
    expect(onSale()).not.toBeChecked()
    expect(screen.queryByRole('spinbutton', { name: 'Precio de oferta' })).not.toBeInTheDocument()

    await user.click(onSale())
    expect(previousPrice()).toHaveValue(10990)
    expect(salePrice()).toHaveValue(null)
    expect(
      screen.getByText('En la tienda se verá el precio en rojo con el anterior tachado.'),
    ).toBeInTheDocument()
  })

  it('asks for what is missing, and for sensible prices and dates', async () => {
    const user = userEvent.setup()
    api([])
    await renderEdit()
    await user.click(onSale())
    await user.clear(previousPrice())
    await save(user)

    expect(await screen.findByText('Revisa los campos marcados.')).toBeInTheDocument()
    expect(screen.getByText('Escribe el precio de oferta.')).toBeInTheDocument()
    expect(
      screen.getByText('El precio anterior tiene que ser mayor que el de oferta.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Elige desde cuándo está en oferta.')).toBeInTheDocument()
    expect(screen.getByText('Elige hasta cuándo está en oferta.')).toBeInTheDocument()

    await user.type(previousPrice(), '10000')
    await user.type(salePrice(), '10000')
    await user.type(from(), '2026-12-01')
    await user.type(to(), '2026-12-01')
    await save(user)
    expect(
      await screen.findByText('El precio anterior tiene que ser mayor que el de oferta.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Tiene que ser posterior al inicio.')).toBeInTheDocument()
  })

  it('creates the offer when there was none, without touching the product', async () => {
    const user = userEvent.setup()
    const state = api([])
    await renderEdit()
    await user.click(onSale())
    await user.type(salePrice(), '8990')
    await user.type(from(), '2026-11-01')
    await user.type(to(), '2026-12-01')
    await save(user)

    expect(await screen.findByText('Guardamos los cambios')).toBeInTheDocument()
    expect(state.calls).toEqual(['POST offer'])
    expect(state.bodies[0]).toEqual({
      salePrice: 8990,
      previousPrice: 10990,
      startsAt: at(2026, 11, 1),
      endsAt: at(2026, 12, 1),
    })
  })

  it('replaces the existing offer when its prices or dates change', async () => {
    const user = userEvent.setup()
    const state = api([offer()])
    await renderEdit()
    await user.clear(salePrice())
    await user.type(salePrice(), '7990')
    await save(user)

    await waitFor(() => expect(state.calls).toEqual(['PUT offer o-1']))
    expect(state.bodies[0]).toMatchObject({ salePrice: 7990, previousPrice: 10990 })
  })

  it('deletes the offer when the switch is turned off', async () => {
    const user = userEvent.setup()
    const state = api([offer()])
    await renderEdit()
    await user.click(onSale())
    expect(screen.queryByRole('spinbutton', { name: 'Precio de oferta' })).not.toBeInTheDocument()
    await save(user)

    await waitFor(() => expect(state.calls).toEqual(['DELETE offer o-1']))
    expect(await screen.findByText('Guardamos los cambios')).toBeInTheDocument()
  })

  it('does not ask for an offer that is off, even with values typed before', async () => {
    const user = userEvent.setup()
    const state = api([])
    await renderEdit()
    await user.click(onSale())
    await user.type(salePrice(), '100')
    await user.click(onSale())
    await user.type(screen.getByRole('textbox', { name: 'Título' }), '!')
    await save(user)
    await screen.findByText('Guardamos los cambios')
    expect(state.calls).toEqual(['PUT product'])
  })

  it('saves the product, then the offer', async () => {
    const user = userEvent.setup()
    const state = api([])
    await renderEdit()
    await user.type(screen.getByRole('textbox', { name: 'Título' }), '!')
    await user.click(onSale())
    await user.type(salePrice(), '8990')
    await user.type(from(), '2026-11-01')
    await user.type(to(), '2026-12-01')
    await save(user)
    await waitFor(() => expect(state.calls).toEqual(['PUT product', 'POST offer']))
  })

  it('puts offer-overlap under the end date and keeps the rest saved', async () => {
    const user = userEvent.setup()
    const state = api([])
    server.use(
      http.post('/api/v1/admin/products/p-1/offers', () => problem(409, code('offer-overlap'))),
    )
    await renderEdit()
    await user.type(screen.getByRole('textbox', { name: 'Título' }), '!')
    await user.click(onSale())
    await user.type(salePrice(), '8990')
    await user.type(from(), '2026-11-01')
    await user.type(to(), '2026-12-01')
    await save(user)

    await waitFor(() =>
      expect(to()).toHaveAccessibleDescription(
        'Ya hay una oferta en esas fechas. Cambia el periodo o edita la existente.',
      ),
    )
    expect(to()).toHaveAttribute('aria-invalid', 'true')
    expect(state.calls).toEqual(['PUT product'])
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument()
  })

  it('puts the per-field messages of the offer endpoint under their fields', async () => {
    const user = userEvent.setup()
    api([])
    server.use(
      http.post('/api/v1/admin/products/p-1/offers', () =>
        problem(400, {
          ...code('validation-failed'),
          errors: [
            { field: 'previousPrice', message: 'Tiene que ser mayor que el precio de oferta' },
          ],
        }),
      ),
    )
    await renderEdit()
    await user.click(onSale())
    await user.type(salePrice(), '8990')
    await user.type(from(), '2026-11-01')
    await user.type(to(), '2026-12-01')
    await save(user)
    await waitFor(() =>
      expect(previousPrice()).toHaveAccessibleDescription(
        'Tiene que ser mayor que el precio de oferta.',
      ),
    )
  })

  it('shows an error with "Reintentar" when the offers do not load', async () => {
    const user = userEvent.setup()
    api([])
    let fail = true
    server.use(
      http.get('/api/v1/admin/products/p-1/offers', () =>
        fail ? problem(500) : HttpResponse.json([]),
      ),
    )
    signedIn(ADMIN)
    adminCounters()
    renderRoutes(routes, '/admin/products/p-1')
    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    expect(screen.queryByRole('textbox', { name: 'Título' })).not.toBeInTheDocument()
    fail = false
    await user.click(retry)
    expect(await screen.findByRole('textbox', { name: 'Título' })).toBeInTheDocument()
  })
})
