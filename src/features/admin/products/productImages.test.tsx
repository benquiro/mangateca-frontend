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
const FANTASY = { id: 'g-1', name: 'Fantasía' }
const YAMADA = { id: 'a-1', name: 'Kanehito Yamada' }

const image = (n: number) => ({
  url: `https://example.com/${n}.jpg`,
  altText: `Frieren, imagen ${n}`,
})

const detail = (overrides: Record<string, unknown> = {}) => ({
  id: 'p-1',
  title: 'Frieren',
  volumeNumber: null,
  type: 'MANGA',
  status: 'DRAFT',
  version: 3,
  coverUrl: 'https://example.com/frieren.jpg',
  synopsis: 'Una elfa mira atrás.',
  authors: [YAMADA],
  genres: [FANTASY],
  images: [image(1), image(2)],
  publisher: NORMA,
  series: null,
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

interface Api {
  product: ReturnType<typeof detail>
  calls: string[]
  productPuts: Record<string, unknown>[]
  imagePuts: { images: { url: string; altText: string }[] }[]
}

/** The product, its lists and the three writes, in the order the API receives them. */
function api(initial: Record<string, unknown> = {}) {
  const state: Api = { product: detail(initial), calls: [], productPuts: [], imagePuts: [] }
  server.use(
    http.get('/api/v1/admin/publishers', () => HttpResponse.json(page([NORMA]))),
    http.get('/api/v1/admin/series', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/genres', () => HttpResponse.json(page([FANTASY]))),
    http.get('/api/v1/admin/authors', () => HttpResponse.json(page([YAMADA]))),
    http.get('/api/v1/admin/products', () => HttpResponse.json(page([]))),
    http.get('/api/v1/admin/products/p-1', () => HttpResponse.json(state.product)),
    http.post('/api/v1/admin/products', async () => {
      state.calls.push('POST product')
      return HttpResponse.json(detail({ images: [], version: 0 }), { status: 201 })
    }),
    http.put('/api/v1/admin/products/p-1', async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>
      state.calls.push('PUT product')
      state.productPuts.push(body)
      state.product = {
        ...state.product,
        title: body.title as string,
        version: (body.version as number) + 1,
      }
      return HttpResponse.json(state.product)
    }),
    http.put('/api/v1/admin/products/p-1/images', async ({ request }) => {
      const body = (await request.json()) as Api['imagePuts'][number]
      state.calls.push('PUT images')
      state.imagePuts.push(body)
      state.product = { ...state.product, images: body.images }
      return HttpResponse.json(body.images)
    }),
  )
  return state
}

async function renderEdit(route = '/admin/products/p-1') {
  signedIn(ADMIN)
  adminCounters()
  productOffers()
  const router = renderRoutes(routes, route)
  const field = await screen.findByRole('textbox', { name: 'Título' })
  await waitFor(() => expect(field).toHaveValue('Frieren'))
  return router
}

const coverField = () => screen.getByRole('textbox', { name: 'Portada' })
const gallery = () => screen.getByRole('list', { name: 'Más imágenes' })

describe('A3 · Portada y galería', () => {
  it('shows the cover next to its address and follows what is typed', async () => {
    const user = userEvent.setup()
    api()
    await renderEdit()
    const preview = screen.getByRole('img', { name: 'Portada de Frieren' })
    expect(preview).toHaveAttribute('src', 'https://example.com/frieren.jpg')

    await user.clear(coverField())
    await user.type(coverField(), 'https://example.com/new.jpg')
    expect(screen.getByRole('img', { name: 'Portada de Frieren' })).toHaveAttribute(
      'src',
      'https://example.com/new.jpg',
    )
  })

  it('shows no cover while the address is not an https address', async () => {
    const user = userEvent.setup()
    api()
    await renderEdit()
    await user.clear(coverField())
    await user.type(coverField(), 'http://example.com/a.jpg')
    expect(screen.queryByRole('img', { name: /Portada de/ })).not.toBeInTheDocument()
  })

  it('lists the extra images in order, each with a way to remove it', async () => {
    api()
    await renderEdit()
    const items = within(gallery()).getAllByRole('listitem')
    // Two images and the "add" slot.
    expect(items).toHaveLength(3)
    expect(within(items[0]).getByRole('img', { name: 'Frieren, imagen 1' })).toHaveAttribute(
      'src',
      'https://example.com/1.jpg',
    )
    expect(within(items[1]).getByRole('img', { name: 'Frieren, imagen 2' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Quitar imagen 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Añadir imagen' })).toBeInTheDocument()
  })

  it('removes an image and offers to save or discard that change', async () => {
    const user = userEvent.setup()
    api()
    await renderEdit()
    await user.click(screen.getByRole('button', { name: 'Quitar imagen 1' }))
    expect(
      within(gallery()).queryByRole('img', { name: 'Frieren, imagen 1' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(within(gallery()).getByRole('img', { name: 'Frieren, imagen 1' })).toBeInTheDocument()
  })

  it('adds an image by its address, asking for https, and names it after the product', async () => {
    const user = userEvent.setup()
    const state = api()
    await renderEdit()
    await user.click(screen.getByRole('button', { name: 'Añadir imagen' }))
    const address = screen.getByRole('textbox', { name: 'Dirección de la imagen' })

    await user.type(address, 'http://example.com/3.jpg')
    await user.click(screen.getByRole('button', { name: 'Añadir' }))
    expect(
      screen.getByText('Escribe la dirección de la imagen; tiene que empezar por https://.'),
    ).toBeInTheDocument()
    expect(state.calls).toEqual([])

    await user.clear(address)
    await user.type(address, 'https://example.com/3.jpg')
    await user.keyboard('{Enter}')
    // Enter adds the image; it does not save the form.
    expect(within(gallery()).getByRole('img', { name: 'Frieren, imagen 3' })).toHaveAttribute(
      'src',
      'https://example.com/3.jpg',
    )
    expect(state.calls).toEqual([])
  })

  it('stops at ten images', async () => {
    const user = userEvent.setup()
    api({ images: Array.from({ length: 10 }, (_, i) => image(i + 1)) })
    await renderEdit()
    expect(screen.queryByRole('button', { name: 'Añadir imagen' })).not.toBeInTheDocument()
    expect(screen.getByText('Máximo 10 imágenes.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Quitar imagen 10' }))
    expect(screen.getByRole('button', { name: 'Añadir imagen' })).toBeInTheDocument()
  })

  it('saves only the images when only the images changed', async () => {
    const user = userEvent.setup()
    const state = api()
    await renderEdit()
    await user.click(screen.getByRole('button', { name: 'Quitar imagen 1' }))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Guardamos los cambios')).toBeInTheDocument()
    expect(state.calls).toEqual(['PUT images'])
    expect(state.imagePuts[0]).toEqual({ images: [image(2)] })
    await waitFor(() => expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument())
  })

  it('saves the product first and the images after, and only the part that changed', async () => {
    const user = userEvent.setup()
    const state = api()
    await renderEdit()
    await user.type(screen.getByRole('textbox', { name: 'Título' }), ' Beyond')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    await screen.findByText('Guardamos los cambios')
    expect(state.calls).toEqual(['PUT product'])

    await user.click(screen.getByRole('button', { name: 'Quitar imagen 2' }))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() => expect(state.calls).toEqual(['PUT product', 'PUT images']))
    expect(state.imagePuts[0]).toEqual({ images: [image(1)] })
  })

  it('on a failed image save keeps the product saved and resends only the images', async () => {
    const user = userEvent.setup()
    const state = api()
    let failImages = true
    server.use(
      http.put('/api/v1/admin/products/p-1/images', async ({ request }) => {
        const body = (await request.json()) as Api['imagePuts'][number]
        state.calls.push('PUT images')
        state.imagePuts.push(body)
        return failImages ? problem(500) : HttpResponse.json(body.images)
      }),
    )
    await renderEdit()

    await user.type(screen.getByRole('textbox', { name: 'Título' }), ' Beyond')
    await user.click(screen.getByRole('button', { name: 'Quitar imagen 1' }))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
    )
    expect(state.calls).toEqual(['PUT product', 'PUT images'])
    // The title is saved; what is still unsaved is the gallery, and it is still on screen.
    expect(screen.getByRole('textbox', { name: 'Título' })).toHaveValue('Frieren Beyond')
    expect(
      within(gallery()).queryByRole('img', { name: 'Frieren, imagen 1' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument()

    failImages = false
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() => expect(state.calls).toEqual(['PUT product', 'PUT images', 'PUT images']))
    expect(state.productPuts).toHaveLength(1)
    await waitFor(() => expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument())
  })

  it('on stale-version while saving the product, does not touch the images', async () => {
    const user = userEvent.setup()
    const state = api()
    server.use(http.put('/api/v1/admin/products/p-1', () => problem(409, code('stale-version'))))
    await renderEdit()
    await user.type(screen.getByRole('textbox', { name: 'Título' }), '!')
    await user.click(screen.getByRole('button', { name: 'Quitar imagen 1' }))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Otra persona cambió este producto')
    expect(state.imagePuts).toEqual([])
  })

  it('creates the draft and then sends the images added before', async () => {
    const user = userEvent.setup()
    const state = api()
    const router = await (async () => {
      signedIn(ADMIN)
      adminCounters()
      return renderRoutes(routes, '/admin/products/new')
    })()
    await screen.findByRole('heading', { level: 1, name: 'Nuevo producto' })

    await user.type(screen.getByRole('textbox', { name: 'Título' }), 'Frieren')
    await user.type(screen.getByRole('textbox', { name: 'Sinopsis' }), 'Una elfa.')
    await user.type(screen.getByRole('combobox', { name: 'Autores' }), 'kane')
    await user.click(await screen.findByRole('option', { name: 'Kanehito Yamada' }))
    await screen.findByRole('option', { name: 'Norma' })
    await user.selectOptions(screen.getByRole('combobox', { name: 'Editorial' }), 'Norma')
    await user.click(await screen.findByRole('checkbox', { name: 'Fantasía' }))
    await user.type(screen.getByRole('textbox', { name: 'Idioma' }), 'Español')
    await user.type(screen.getByRole('spinbutton', { name: 'N.º de páginas' }), '192')
    await user.type(screen.getByLabelText('Fecha de publicación'), '2025-06-01')
    await user.type(coverField(), 'https://example.com/f.jpg')
    await user.type(screen.getByRole('spinbutton', { name: 'Precio' }), '8990')
    await user.click(screen.getByRole('button', { name: 'Añadir imagen' }))
    await user.type(
      screen.getByRole('textbox', { name: 'Dirección de la imagen' }),
      'https://example.com/extra.jpg{Enter}',
    )
    await user.click(screen.getByRole('button', { name: 'Crear borrador' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/products/p-1'))
    expect(state.calls).toEqual(['POST product', 'PUT images'])
    expect(state.imagePuts[0]).toEqual({
      images: [{ url: 'https://example.com/extra.jpg', altText: 'Frieren, imagen 1' }],
    })
  })
})
