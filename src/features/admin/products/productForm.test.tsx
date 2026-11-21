import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters, productOffers } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const page = (content: unknown[]) => ({
  content,
  page: { number: 0, size: 100, totalElements: content.length, totalPages: 1 },
})
const NORMA = { id: 'pub-1', name: 'Norma' }
const PANINI = { id: 'pub-2', name: 'Panini' }
const FRIEREN_SERIES = { id: 's-1', name: 'Frieren' }
const FANTASY = { id: 'g-1', name: 'Fantasía' }
const DRAMA = { id: 'g-2', name: 'Drama' }
const YAMADA = { id: 'a-1', name: 'Kanehito Yamada' }
const ABE = { id: 'a-2', name: 'Tsukasa Abe' }

const detail = (overrides: Record<string, unknown> = {}) => ({
  id: 'p-1',
  title: 'Frieren',
  volumeNumber: 11,
  type: 'MANGA',
  status: 'DRAFT',
  version: 3,
  coverUrl: 'https://example.com/frieren.jpg',
  synopsis: 'Una elfa mira atrás.',
  authors: [YAMADA],
  genres: [FANTASY],
  images: [],
  publisher: NORMA,
  series: FRIEREN_SERIES,
  price: 8990,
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

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

/** The lists the form reads, with the authors search answered by `q`. */
function classificationApi() {
  const authorQueries: (string | null)[] = []
  server.use(
    http.get('/api/v1/admin/publishers', () => HttpResponse.json(page([NORMA, PANINI]))),
    http.get('/api/v1/admin/series', () => HttpResponse.json(page([FRIEREN_SERIES]))),
    http.get('/api/v1/admin/genres', () => HttpResponse.json(page([FANTASY, DRAMA]))),
    http.get('/api/v1/admin/authors', ({ request }) => {
      const q = new URL(request.url).searchParams.get('q')
      authorQueries.push(q)
      const all = [YAMADA, ABE]
      return HttpResponse.json(
        page(all.filter((author) => author.name.toLowerCase().includes((q ?? '').toLowerCase()))),
      )
    }),
    http.get('/api/v1/admin/products', () => HttpResponse.json(page([]))),
  )
  return authorQueries
}

function editApi(initial: Record<string, unknown> = {}) {
  const state = { product: detail(initial), gets: 0, puts: [] as Record<string, unknown>[] }
  server.use(
    http.get('/api/v1/admin/products/p-1', () => {
      state.gets += 1
      return HttpResponse.json(state.product)
    }),
    http.put('/api/v1/admin/products/p-1', async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>
      state.puts.push(body)
      state.product = detail({
        ...initial,
        title: body.title,
        version: (body.version as number) + 1,
      })
      return HttpResponse.json(state.product)
    }),
  )
  return state
}

async function renderForm(route: string) {
  signedIn(ADMIN)
  adminCounters()
  productOffers()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1 })
  return router
}

const title = () => screen.getByRole('textbox', { name: 'Título' })

/** The title input of a loaded product (`Frieren` is also the name of its series, so not a display-value lookup). */
/** The selects fill when their list arrives: wait for the option before choosing it. */
async function publisherSelect() {
  await screen.findByRole('option', { name: 'Norma' })
  return screen.getByRole('combobox', { name: 'Editorial' })
}
async function seriesSelect() {
  await screen.findByRole('option', { name: 'Frieren' })
  return screen.getByRole('combobox', { name: /Serie/ })
}

async function loadedTitle(value = 'Frieren') {
  const field = await screen.findByRole('textbox', { name: 'Título' })
  await waitFor(() => expect(field).toHaveValue(value))
  return field
}

describe('A3 · Producto nuevo', () => {
  it('opens as a draft form with "Cancelar" and "Crear borrador" always in view', async () => {
    classificationApi()
    await renderForm('/admin/products/new')
    expect(screen.getByRole('heading', { level: 1, name: 'Nuevo producto' })).toBeInTheDocument()
    expect(
      screen.getByText('Se crea como borrador: no se ve en la tienda hasta que lo publiques.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Crear borrador' })).toBeInTheDocument()
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
  })

  it('marks every missing field, says so on top and moves the focus to the first one', async () => {
    const user = userEvent.setup()
    classificationApi()
    let posted = false
    server.use(
      http.post('/api/v1/admin/products', () => {
        posted = true
        return HttpResponse.json(detail(), { status: 201 })
      }),
    )
    await renderForm('/admin/products/new')

    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))

    expect(await screen.findByText('Revisa los campos marcados.')).toBeInTheDocument()
    for (const message of [
      'Escribe el título.',
      'Escribe la sinopsis.',
      'Elige al menos un autor.',
      'Elige la editorial.',
      'Elige al menos un género.',
      'Escribe el idioma.',
      'Escribe un número de páginas mayor que 0.',
      'Elige la fecha de publicación.',
      'Escribe la dirección de la portada; tiene que empezar por https://.',
      'Escribe un precio mayor que 0.',
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument()
    }
    await waitFor(() => expect(title()).toHaveFocus())
    expect(posted).toBe(false)
  })

  it('creates the draft with everything typed, then opens it', async () => {
    const user = userEvent.setup()
    classificationApi()
    const bodies: Record<string, unknown>[] = []
    server.use(
      http.post('/api/v1/admin/products', async ({ request }) => {
        bodies.push((await request.json()) as Record<string, unknown>)
        return HttpResponse.json(detail({ id: 'p-1', version: 0 }), { status: 201 })
      }),
    )
    editApi({ version: 0 })
    const router = await renderForm('/admin/products/new')

    await user.type(title(), '  Frieren  ')
    await user.type(screen.getByRole('textbox', { name: 'Sinopsis' }), 'Una elfa mira atrás.')
    await user.click(screen.getByRole('radio', { name: 'Cómic' }))
    await user.type(screen.getByRole('combobox', { name: 'Autores' }), 'kane')
    await user.click(await screen.findByRole('option', { name: 'Kanehito Yamada' }))
    await user.selectOptions(await publisherSelect(), 'Norma')
    await user.selectOptions(await seriesSelect(), 'Frieren')
    await user.type(screen.getByRole('spinbutton', { name: 'N.º de volumen' }), '11')
    await user.click(await screen.findByRole('checkbox', { name: 'Fantasía' }))
    await user.type(screen.getByRole('textbox', { name: 'Idioma' }), 'Español')
    await user.type(screen.getByRole('spinbutton', { name: 'N.º de páginas' }), '192')
    await user.type(screen.getByLabelText('Fecha de publicación'), '2025-06-01')
    await user.type(screen.getByRole('textbox', { name: /ISBN/ }), '978-84-679-6311-3')
    await user.type(screen.getByRole('textbox', { name: 'Portada' }), 'https://example.com/f.jpg')
    await user.type(screen.getByRole('spinbutton', { name: 'Precio' }), '8990')
    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/products/p-1'))
    expect(bodies).toEqual([
      {
        title: 'Frieren',
        type: 'COMIC',
        synopsis: 'Una elfa mira atrás.',
        authorIds: ['a-1'],
        publisherId: 'pub-1',
        seriesId: 's-1',
        volumeNumber: 11,
        genreIds: ['g-1'],
        language: 'Español',
        pageCount: 192,
        publicationDate: '2025-06-01',
        isbn: '978-84-679-6311-3',
        coverUrl: 'https://example.com/f.jpg',
        price: 8990,
        version: 0,
      },
    ])
    expect(
      await screen.findByText('Creamos el borrador. Suma su stock y publícalo cuando esté listo'),
    ).toBeInTheDocument()
  })

  it('asks for the volume only once a series is chosen', async () => {
    const user = userEvent.setup()
    classificationApi()
    await renderForm('/admin/products/new')
    expect(screen.queryByRole('spinbutton', { name: 'N.º de volumen' })).not.toBeInTheDocument()

    await user.selectOptions(await seriesSelect(), 'Frieren')
    expect(screen.getByRole('spinbutton', { name: 'N.º de volumen' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))
    expect(await screen.findByText('Escribe un número de volumen mayor que 0.')).toBeInTheDocument()
  })

  it('rejects an ISBN that is neither ISBN-10 nor ISBN-13', async () => {
    const user = userEvent.setup()
    classificationApi()
    await renderForm('/admin/products/new')
    await user.type(screen.getByRole('textbox', { name: /ISBN/ }), '123')
    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))
    expect(
      await screen.findByText('Revisa el ISBN: no es un ISBN-10 ni un ISBN-13 válido.'),
    ).toBeInTheDocument()
  })

  it('accepts a valid ISBN-10 and ISBN-13, with or without hyphens', async () => {
    const user = userEvent.setup()
    classificationApi()
    await renderForm('/admin/products/new')
    for (const isbn of ['8467963115', '978-84-679-6311-3', '0-306-40615-2']) {
      const field = screen.getByRole('textbox', { name: /ISBN/ })
      await user.clear(field)
      await user.type(field, isbn)
      await user.click(screen.getByRole('button', { name: 'Crear borrador' }))
      await screen.findByText('Revisa los campos marcados.')
      expect(screen.queryByText(/Revisa el ISBN/)).not.toBeInTheDocument()
    }
  })

  /** Fills the minimum so the form reaches the API. */
  async function fillMinimum(user: ReturnType<typeof userEvent.setup>, series = false) {
    await user.type(title(), 'Frieren')
    await user.type(screen.getByRole('textbox', { name: 'Sinopsis' }), 'Una elfa.')
    await user.type(screen.getByRole('combobox', { name: 'Autores' }), 'kane')
    await user.click(await screen.findByRole('option', { name: 'Kanehito Yamada' }))
    await user.selectOptions(await publisherSelect(), 'Norma')
    await user.click(await screen.findByRole('checkbox', { name: 'Fantasía' }))
    await user.type(screen.getByRole('textbox', { name: 'Idioma' }), 'Español')
    await user.type(screen.getByRole('spinbutton', { name: 'N.º de páginas' }), '192')
    await user.type(screen.getByLabelText('Fecha de publicación'), '2025-06-01')
    await user.type(screen.getByRole('textbox', { name: 'Portada' }), 'https://example.com/f.jpg')
    await user.type(screen.getByRole('spinbutton', { name: 'Precio' }), '8990')
    if (series) {
      await user.selectOptions(await seriesSelect(), 'Frieren')
      await user.type(screen.getByRole('spinbutton', { name: 'N.º de volumen' }), '10')
    }
  }

  it.each([
    ['isbn-already-in-use', 'Ya hay un producto con este ISBN.', /ISBN/, 'textbox', false],
    [
      'volume-already-in-use',
      'Ese número de volumen ya existe en la serie.',
      'N.º de volumen',
      'spinbutton',
      true,
    ],
  ] as const)('puts %s under its field', async (type, message, name, role, series) => {
    const user = userEvent.setup()
    classificationApi()
    server.use(http.post('/api/v1/admin/products', () => problem(409, code(type))))
    await renderForm('/admin/products/new')
    await fillMinimum(user, series)
    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))

    const field = await screen.findByRole(role, { name })
    await waitFor(() => expect(field).toHaveAccessibleDescription(message))
    expect(field).toHaveAttribute('aria-invalid', 'true')
  })

  it('puts the per-field messages of a 400 under their fields', async () => {
    const user = userEvent.setup()
    classificationApi()
    server.use(
      http.post('/api/v1/admin/products', () =>
        problem(400, {
          ...code('validation-failed'),
          errors: [{ field: 'title', message: 'Ese título no es válido' }],
        }),
      ),
    )
    await renderForm('/admin/products/new')
    await fillMinimum(user)
    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))
    await waitFor(() => expect(title()).toHaveAccessibleDescription(/Ese título no es válido/))
  })

  it('shows the generic error when creating fails for another reason', async () => {
    const user = userEvent.setup()
    classificationApi()
    server.use(http.post('/api/v1/admin/products', () => problem(500)))
    await renderForm('/admin/products/new')
    await fillMinimum(user)
    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
    )
    expect(title()).toHaveValue('Frieren')
  })

  it('searches the authors as you type, sending the text to the API', async () => {
    const user = userEvent.setup()
    const authorQueries = classificationApi()
    await renderForm('/admin/products/new')
    await user.type(screen.getByRole('combobox', { name: 'Autores' }), 'abe')
    await waitFor(() => expect(authorQueries).toContain('abe'))
    expect(await screen.findByRole('option', { name: 'Tsukasa Abe' })).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByRole('option', { name: 'Kanehito Yamada' })).not.toBeInTheDocument(),
    )
  })

  it('adds and removes authors from the search, and never offers one twice', async () => {
    const user = userEvent.setup()
    classificationApi()
    await renderForm('/admin/products/new')
    const combobox = screen.getByRole('combobox', { name: 'Autores' })

    await user.type(combobox, 'a')
    await user.click(await screen.findByRole('option', { name: 'Tsukasa Abe' }))
    expect(screen.getByText('Tsukasa Abe')).toBeInTheDocument()

    await user.type(combobox, 'a')
    expect(await screen.findByRole('option', { name: 'Kanehito Yamada' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Tsukasa Abe' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Quitar Tsukasa Abe' }))
    expect(screen.queryByText('Tsukasa Abe', { selector: 'span' })).not.toBeInTheDocument()
  })
})

describe('A2 · Papel de cada autor', () => {
  it('lists each author with a role picker, "Sin papel" by default, and sends the chosen ones', async () => {
    const user = userEvent.setup()
    classificationApi()
    const api = editApi({ authors: [YAMADA, ABE], authorRoles: { 'a-1': 'STORY' } })
    await renderForm('/admin/products/p-1')
    await loadedTitle()

    expect(screen.getByRole('combobox', { name: 'Papel de Kanehito Yamada' })).toHaveValue('STORY')
    const abe = screen.getByRole('combobox', { name: 'Papel de Tsukasa Abe' })
    expect(abe).toHaveValue('')

    await user.selectOptions(abe, 'ART')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() => expect(api.puts).toHaveLength(1))
    expect(api.puts[0]).toMatchObject({
      authorIds: ['a-1', 'a-2'],
      authorRoles: { 'a-1': 'STORY', 'a-2': 'ART' },
    })
  })
})

describe('A3 · Producto existente', () => {
  it('shows the saved values and no save bar until something changes', async () => {
    classificationApi()
    editApi()
    await renderForm('/admin/products/p-1')
    await loadedTitle()
    expect(screen.getByDisplayValue('Una elfa mira atrás.')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Editorial' })).toHaveValue('pub-1')
    expect(screen.getByRole('radio', { name: 'Manga' })).toBeChecked()
    expect(await screen.findByRole('checkbox', { name: 'Fantasía' })).toBeChecked()
    expect(screen.getByRole('spinbutton', { name: 'N.º de volumen' })).toHaveValue(11)
    expect(screen.getByText('Kanehito Yamada')).toBeInTheDocument()
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument()
  })

  it('keeps the product publisher and series even when they are not in the lists', async () => {
    classificationApi()
    editApi({ publisher: { id: 'pub-9', name: 'Ivrea' }, series: { id: 's-9', name: 'Dandadan' } })
    await renderForm('/admin/products/p-1')
    await loadedTitle()
    expect(screen.getByRole('combobox', { name: 'Editorial' })).toHaveValue('pub-9')
    expect(screen.getByRole('combobox', { name: /Serie/ })).toHaveValue('s-9')
  })

  it('shows the save bar on a change, discards it, and saves it with the version it read', async () => {
    const user = userEvent.setup()
    classificationApi()
    const api = editApi()
    await renderForm('/admin/products/p-1')
    const field = await loadedTitle()

    await user.type(field, ' Beyond')
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(field).toHaveValue('Frieren')
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument()

    await user.type(field, ' Beyond')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByText('Guardamos los cambios')).toBeInTheDocument()
    expect(api.puts).toHaveLength(1)
    expect(api.puts[0]).toMatchObject({
      title: 'Frieren Beyond',
      version: 3,
      authorIds: ['a-1'],
      publisherId: 'pub-1',
      seriesId: 's-1',
      volumeNumber: 11,
      genreIds: ['g-1'],
      pageCount: 192,
      price: 8990,
    })
    await waitFor(() => expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument())

    // The next save carries the version the last one returned.
    await user.type(await screen.findByDisplayValue('Frieren Beyond'), '!')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() => expect(api.puts).toHaveLength(2))
    expect(api.puts[1].version).toBe(4)
  })

  it('on stale-version keeps what was typed until "Recargar" brings the new version', async () => {
    const user = userEvent.setup()
    classificationApi()
    const api = editApi()
    server.use(http.put('/api/v1/admin/products/p-1', () => problem(409, code('stale-version'))))
    await renderForm('/admin/products/p-1')
    const field = await loadedTitle()

    await user.type(field, ' Beyond')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    const notice = await screen.findByRole('alert')
    expect(notice).toHaveTextContent(
      'Otra persona cambió este producto mientras lo editabas. Tus cambios no se guardaron. Recarga para ver la versión actual y vuelve a hacerlos.',
    )
    expect(field).toHaveValue('Frieren Beyond')
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument()

    api.product = detail({ title: 'Frieren (otra persona)', version: 4 }) as never
    await user.click(within(notice).getByRole('button', { name: 'Recargar' }))
    expect(await screen.findByDisplayValue('Frieren (otra persona)')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument()
  })

  it('blocks publishing and switching tabs while there are unsaved changes', async () => {
    const user = userEvent.setup()
    classificationApi()
    editApi()
    await renderForm('/admin/products/p-1')
    await user.type(await loadedTitle(), '!')

    expect(screen.getByRole('button', { name: 'Publicar' })).toBeDisabled()
    await user.click(screen.getByRole('tab', { name: /^Stock/ }))
    expect(
      await screen.findByText('Guarda o descarta los cambios antes de cambiar de pestaña'),
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Datos' })).toHaveAttribute('aria-selected', 'true')
  })

  it('asks before leaving with unsaved changes, and stays when asked to', async () => {
    const user = userEvent.setup()
    classificationApi()
    editApi()
    const router = await renderForm('/admin/products/p-1')
    await user.type(await loadedTitle(), '!')

    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Productos' }))
    const dialog = await screen.findByRole('dialog', { name: '¿Descartar los cambios?' })
    await user.click(within(dialog).getByRole('button', { name: 'Volver' }))
    expect(router.state.location.pathname).toBe('/admin/products/p-1')

    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Productos' }))
    await user.click(
      within(await screen.findByRole('dialog', { name: '¿Descartar los cambios?' })).getByRole(
        'button',
        { name: 'Descartar' },
      ),
    )
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/products'))
  })

  it('asks before the tab is closed while there are unsaved changes, and not otherwise', async () => {
    const user = userEvent.setup()
    classificationApi()
    editApi()
    await renderForm('/admin/products/p-1')
    const field = await loadedTitle()
    const closing = () => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(closing()).toBe(false)
    await user.type(field, '!')
    expect(closing()).toBe(true)
  })

  it('leaves without asking when nothing changed', async () => {
    const user = userEvent.setup()
    classificationApi()
    editApi()
    const router = await renderForm('/admin/products/p-1')
    await loadedTitle()
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Productos' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/products'))
  })
})
