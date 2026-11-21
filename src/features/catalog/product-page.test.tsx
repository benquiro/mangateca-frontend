import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type {
  PageResponseProductSummaryResponse,
  PageResponsePublicReviewResponse,
  ProductDetailResponse,
  ProductSummaryResponse,
  PublicReviewResponse,
} from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn, visitor } from '@/test/render'
import { server } from '@/test/server'

const detail = (overrides: Partial<ProductDetailResponse> = {}): ProductDetailResponse => ({
  id: 'p-1',
  title: 'Frieren, Vol. 11',
  type: 'MANGA',
  price: 8990,
  offer: null,
  coverUrl: 'https://img.example/front.jpg',
  images: [
    { url: 'https://img.example/front.jpg', altText: 'Portada' },
    { url: 'https://img.example/back.jpg', altText: 'Contraportada' },
  ],
  authors: [
    { id: 'a-1', name: 'Kanehito Yamada' },
    { id: 'a-2', name: 'Tsukasa Abe' },
  ],
  publisher: { id: 'pu-1', name: 'Norma' },
  genres: [{ id: 'g-1', name: 'Fantasía' }],
  series: { id: 's-1', name: 'Frieren', volumeCount: 13 },
  volumeNumber: 11,
  available: true,
  lowStock: false,
  stockQuantity: null,
  isbn: '978-84-679-6311-3',
  language: 'es',
  pageCount: 192,
  publicationDate: '2025-11-04',
  synopsis: 'Frieren cruza la frontera norte.',
  rating: {
    average: 4.8,
    count: 312,
    distribution: [
      { stars: 5, count: 236 },
      { stars: 4, count: 54 },
      { stars: 3, count: 14 },
      { stars: 2, count: 5 },
      { stars: 1, count: 3 },
    ],
  },
  ...overrides,
})

const summary = (id: string, title: string): ProductSummaryResponse => ({
  id,
  title,
  type: 'MANGA',
  price: 8990,
  available: true,
  offer: null,
  authors: [{ id: 'a-1', name: 'Kanehito Yamada' }],
})

const review = (index: number, overrides: Partial<PublicReviewResponse> = {}) => ({
  id: `r-${index}`,
  rating: 5,
  title: `Reseña ${index}`,
  comment: `Comentario ${index}`,
  authorDisplayName: 'Camila R.',
  createdAt: '2026-11-12T10:00:00Z',
  verifiedPurchase: true,
  ...overrides,
})

const reviewsPage = (
  content: PublicReviewResponse[],
  number = 0,
  totalPages = 1,
): PageResponsePublicReviewResponse => ({
  content,
  page: { number, size: 4, totalElements: content.length, totalPages },
})

const volumesPage = (content: ProductSummaryResponse[]): PageResponseProductSummaryResponse => ({
  content,
  page: { number: 0, size: 50, totalElements: content.length, totalPages: 1 },
})

let reviewRequests: URLSearchParams[]
let volumeRequests: string[]
let contactBodies: Record<string, unknown>[]

function mockProduct(product: ProductDetailResponse, available = true) {
  server.use(http.get('/api/v1/products/p-1', () => HttpResponse.json({ ...product, available })))
}

beforeEach(() => {
  reviewRequests = []
  volumeRequests = []
  contactBodies = []
  localStorage.clear()
  visitor()
  server.use(
    http.get('/api/v1/products/p-1/reviews', ({ request }) => {
      reviewRequests.push(new URL(request.url).searchParams)
      return HttpResponse.json(reviewsPage([review(1), review(2)]))
    }),
    // The header's "Explorar" menu asks for the genres on every store page.
    http.get('/api/v1/genres', () => HttpResponse.json({ content: [], page: {} })),
    // Only asked with a session; an unhandled request would break the tests that follow.
    http.get('/api/v1/users/me/wishlist-product-ids', () => HttpResponse.json({ productIds: [] })),
    http.get('/api/v1/products/p-1/related', () =>
      HttpResponse.json([summary('p-9', 'Dandadan, Vol. 9')]),
    ),
    http.get('/api/v1/series/s-1/volumes', ({ request }) => {
      volumeRequests.push(request.url)
      return HttpResponse.json(
        volumesPage([summary('p-0', 'Frieren, Vol. 10'), summary('p-1', 'Frieren, Vol. 11')]),
      )
    }),
    http.post('/api/v1/contact-messages', async ({ request }) => {
      contactBodies.push((await request.json()) as Record<string, unknown>)
      return HttpResponse.json({ id: 'm-1', status: 'NEW', createdAt: '2026-11-17T10:00:00Z' })
    }),
  )
  mockProduct(detail())
})

const open = (url = '/products/p-1') => renderRoutes(routes, url)
const buyBox = () => screen.getByRole('complementary', { name: 'Comprar' })

describe('product page', () => {
  it('shows the product, its authors, its details and the buy box', async () => {
    open()

    expect(await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Kanehito Yamada' })).toHaveAttribute(
      'href',
      '/authors/a-1',
    )
    expect(screen.getByRole('link', { name: 'Norma' })).toHaveAttribute('href', '/publishers/pu-1')
    expect(screen.getByText('978-84-679-6311-3')).toBeVisible()
    expect(screen.getByText('Español')).toBeVisible()
    expect(screen.getByText('Frieren cruza la frontera norte.')).toBeVisible()
    expect(await within(buyBox()).findByText('Disponible')).toBeVisible()
    expect(within(buyBox()).getByText('$8.990')).toBeVisible()
    expect(within(buyBox()).getByRole('button', { name: 'Añadir al carrito' })).toBeEnabled()
  })

  it('says which volume of how many, from the series total in the detail', async () => {
    open()

    expect(await screen.findByRole('link', { name: /Frieren · Volumen 11 de 13/ })).toBeVisible()
  })

  it('says what each author did, and nothing for an author without a role', async () => {
    mockProduct(
      detail({
        authors: [
          { id: 'a-1', name: 'Kanehito Yamada', role: 'STORY' },
          { id: 'a-2', name: 'Tsukasa Abe', role: 'ART' },
          { id: 'a-3', name: 'Sin Rol', role: null },
        ],
      }),
    )
    open()

    expect(await screen.findByText('(guion)')).toBeVisible()
    expect(screen.getByText('(dibujo)')).toBeVisible()
    expect(screen.queryByText(/\(guion y dibujo\)/)).toBeNull()
    expect(screen.getAllByText(/^\(/)).toHaveLength(2)
  })

  it('with low stock it says how many are left and the quantity stops there', async () => {
    mockProduct(detail({ lowStock: true, stockQuantity: 3 }))
    open()

    expect(await screen.findByText('Quedan 3 unidades')).toBeVisible()
    const add = within(buyBox()).getByRole('button', { name: 'Añadir una unidad' })
    for (let times = 0; times < 5; times++) await userEvent.click(add)
    expect(within(buyBox()).getByRole('status')).toHaveTextContent('3')
  })

  it('with plenty of stock there is no count and the quantity stops at 10', async () => {
    open()

    await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })
    expect(await within(buyBox()).findByText('Disponible')).toBeVisible()
    expect(screen.queryByText(/Quedan/)).toBeNull()
    const add = within(buyBox()).getByRole('button', { name: 'Añadir una unidad' })
    for (let times = 0; times < 12; times++) await userEvent.click(add)
    expect(within(buyBox()).getByRole('status')).toHaveTextContent('10')
  })

  it('shows the 404 page for a product that does not exist or is not published', async () => {
    server.use(http.get('/api/v1/products/p-1', () => problem(404)))
    open()

    expect(await screen.findByText('No encontramos esta página')).toBeVisible()
  })

  it('swaps the main image with the thumbnails', async () => {
    open()
    await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })

    await userEvent.click(screen.getByRole('button', { name: 'Ver contraportada' }))

    const stage = screen.getByRole('img', { name: 'Contraportada' })
    expect(stage).toHaveAttribute('src', 'https://img.example/back.jpg')
  })

  it('shows the offer with the previous price and the discount', async () => {
    mockProduct(
      detail({
        price: 6990,
        offer: { previousPrice: 9990, salePrice: 6990, endsAt: '2027-01-01' },
      }),
    )
    open()

    const box = await screen.findByRole('complementary', { name: 'Comprar' })
    expect(within(box).getByText('$6.990')).toBeVisible()
    expect(within(box).getByText('$9.990')).toBeVisible()
    expect(within(box).getByText('−30%')).toBeVisible()
  })

  it('sold out: "Avisarme" replaces the cart and puts the product on the wishlist', async () => {
    signedIn(CUSTOMER)
    mockProduct(detail(), false)
    const saved: string[] = []
    server.use(
      http.get('/api/v1/users/me/wishlist-product-ids', () =>
        HttpResponse.json({ productIds: [] }),
      ),
      http.put('/api/v1/users/me/wishlist-items/p-1', () => {
        saved.push('p-1')
        return new HttpResponse(null, { status: 204 })
      }),
    )
    open()

    const box = await screen.findByRole('complementary', { name: 'Comprar' })
    expect(await within(box).findByText('Agotado')).toBeVisible()
    expect(within(box).queryByRole('button', { name: 'Añadir al carrito' })).toBeNull()

    await userEvent.click(within(box).getByRole('button', { name: /^Avisarme/ }))

    await waitFor(() => expect(saved).toEqual(['p-1']))
    expect(await within(box).findByText('Te avisaremos')).toBeVisible()
  })

  it('upcoming release: shows the date and "Avisarme" instead of the cart', async () => {
    mockProduct(detail({ publicationDate: '2999-12-12' }), true)
    open()

    const box = await screen.findByRole('complementary', { name: 'Comprar' })
    expect(await within(box).findByText(/Próximo lanzamiento · 12 dic\. 2999/)).toBeVisible()
    expect(within(box).queryByRole('button', { name: 'Añadir al carrito' })).toBeNull()
    expect(within(box).getByRole('button', { name: /^Avisarme/ })).toBeVisible()
  })

  it('without a series there is no volumes carousel and no request for it', async () => {
    mockProduct(detail({ series: null, volumeNumber: null }))
    open()
    await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })
    await screen.findByRole('region', { name: 'También te puede gustar' })

    expect(screen.queryByRole('region', { name: /Volúmenes de/ })).toBeNull()
    expect(volumeRequests).toEqual([])
  })

  it('shows the other volumes of the series and the related products', async () => {
    open()

    const volumes = await screen.findByRole('region', { name: 'Volúmenes de Frieren' })
    expect(await within(volumes).findByRole('heading', { name: /Frieren, Vol. 10/ })).toBeVisible()
    expect(within(volumes).getByText('(estás viendo este volumen)')).toBeInTheDocument()
    const related = await screen.findByRole('region', { name: 'También te puede gustar' })
    expect(await within(related).findByRole('heading', { name: 'Dandadan, Vol. 9' })).toBeVisible()
  })

  it('a failing carousel is hidden without breaking the page', async () => {
    server.use(http.get('/api/v1/products/p-1/related', () => problem(500)))
    open()

    expect(await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })).toBeVisible()
    await screen.findByRole('region', { name: 'Volúmenes de Frieren' })
    expect(screen.queryByRole('region', { name: 'También te puede gustar' })).toBeNull()
  })

  it('remembers the product it was opened on in "Vistos recientemente"', async () => {
    open()
    await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })

    const stored = JSON.parse(localStorage.getItem('mangateca.recently-viewed') ?? '[]')
    expect(stored.map((product: { id: string }) => product.id)).toEqual(['p-1'])
  })
})

describe('ratings and reviews', () => {
  it('shows the average, the count and the distribution', async () => {
    open()

    const section = await screen.findByRole('region', { name: 'Valoraciones' })
    expect(within(section).getByText('4,8')).toBeVisible()
    expect(within(section).getByText('312 valoraciones')).toBeVisible()
    const distribution = within(section).getByRole('list', { name: 'Distribución de valoraciones' })
    expect(within(distribution).getAllByRole('listitem')).toHaveLength(5)
    expect(within(distribution).getByText('5 estrellas')).toBeVisible()
    expect(within(distribution).getByText('76%')).toBeVisible()
  })

  it('lists the reviews with their title, author and verified purchase', async () => {
    open()

    expect(await screen.findByRole('heading', { name: 'Reseña 1' })).toBeVisible()
    expect(screen.getAllByText('Compra verificada')).toHaveLength(2)
    expect(reviewRequests[0].get('sort')).toBe('createdAt,desc')
    expect(reviewRequests[0].get('size')).toBe('4')
  })

  it('a review without a title shows only its text', async () => {
    server.use(
      http.get('/api/v1/products/p-1/reviews', () =>
        HttpResponse.json(reviewsPage([review(1, { title: undefined, comment: 'Solo el texto' })])),
      ),
    )
    open()

    const section = await screen.findByRole('region', { name: 'Valoraciones' })
    expect(await within(section).findByText('Solo el texto')).toBeVisible()
    expect(within(section).queryByRole('heading', { level: 3 })).toBeNull()
  })

  it('changing the order asks again from the first page', async () => {
    open()
    await screen.findByRole('heading', { name: 'Reseña 1' })

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Ordenar por' }),
      'rating,asc',
    )

    await waitFor(() => expect(reviewRequests.at(-1)?.get('sort')).toBe('rating,asc'))
    expect(reviewRequests.at(-1)?.get('page')).toBe('0')
  })

  it('"Ver más reseñas" loads the next page of 4 and disappears on the last one', async () => {
    server.use(
      http.get('/api/v1/products/p-1/reviews', ({ request }) => {
        const params = new URL(request.url).searchParams
        reviewRequests.push(params)
        const first = params.get('page') === '0'
        return HttpResponse.json(
          first
            ? reviewsPage([review(1), review(2), review(3), review(4)], 0, 2)
            : reviewsPage([review(5)], 1, 2),
        )
      }),
    )
    open()
    await screen.findByRole('heading', { name: 'Reseña 4' })

    await userEvent.click(screen.getByRole('button', { name: 'Ver más reseñas' }))

    expect(await screen.findByRole('heading', { name: 'Reseña 5' })).toBeVisible()
    expect(reviewRequests.at(-1)?.get('page')).toBe('1')
    expect(screen.queryByRole('button', { name: 'Ver más reseñas' })).toBeNull()
  })

  it('a star row filters the reviews and pressing it again clears the filter', async () => {
    open()
    await screen.findByRole('heading', { name: 'Reseña 1' })
    expect(reviewRequests.at(-1)?.has('rating')).toBe(false)

    await userEvent.click(screen.getByRole('button', { name: /Ver las reseñas de 4 estrellas/ }))

    await waitFor(() => expect(reviewRequests.at(-1)?.get('rating')).toBe('4'))
    expect(screen.getByRole('button', { name: /Ver las reseñas de 4 estrellas/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await userEvent.click(screen.getByRole('button', { name: /Ver las reseñas de 4 estrellas/ }))

    await waitFor(() => expect(reviewRequests.at(-1)?.has('rating')).toBe(false))
  })

  it('a star filter without reviews says so and keeps the filter on screen', async () => {
    server.use(
      http.get('/api/v1/products/p-1/reviews', ({ request }) => {
        const params = new URL(request.url).searchParams
        reviewRequests.push(params)
        return HttpResponse.json(
          params.get('rating') === '2' ? reviewsPage([]) : reviewsPage([review(1)]),
        )
      }),
    )
    open()
    await screen.findByRole('heading', { name: 'Reseña 1' })

    await userEvent.click(screen.getByRole('button', { name: /Ver las reseñas de 2 estrellas/ }))

    expect(await screen.findByText('No hay reseñas de 2 estrellas.')).toBeVisible()
    expect(screen.getByRole('button', { name: /Ver las reseñas de 2 estrellas/ })).toBeVisible()
  })

  it('a product without ratings says so', async () => {
    mockProduct(detail({ rating: { average: 0, count: 0, distribution: [] } }))
    server.use(http.get('/api/v1/products/p-1/reviews', () => HttpResponse.json(reviewsPage([]))))
    open()

    expect(await screen.findByText('Aún no hay reseñas de este producto.')).toBeVisible()
  })
})

describe('contact modal', () => {
  const openModal = async () => {
    open()
    await screen.findByRole('heading', { level: 1, name: 'Frieren, Vol. 11' })
    await userEvent.click(
      screen.getByRole('button', { name: '¿Tienes una pregunta sobre este producto?' }),
    )
    return screen.findByRole('dialog', { name: 'Escríbenos' })
  }

  it('sends the message about this product as a visitor, with name and email', async () => {
    const dialog = await openModal()
    expect(within(dialog).getByText('Sobre Frieren, Vol. 11')).toBeVisible()

    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Nombre' }), 'Camila')
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Correo electrónico' }),
      'camila@ejemplo.cl',
    )
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Mensaje' }),
      '¿Tiene sobrecubierta?',
    )
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar mensaje' }))

    expect(await screen.findByRole('dialog', { name: 'Recibimos tu mensaje' })).toBeVisible()
    expect(contactBodies).toEqual([
      {
        name: 'Camila',
        email: 'camila@ejemplo.cl',
        subject: 'PRODUCT',
        productId: 'p-1',
        message: '¿Tiene sobrecubierta?',
        website: '',
      },
    ])
  })

  it('signed in, only the message is asked and the reply address is shown', async () => {
    signedIn(CUSTOMER)
    const dialog = await openModal()

    expect(within(dialog).queryByRole('textbox', { name: 'Nombre' })).toBeNull()
    expect(within(dialog).getByText('Te responderemos a camila@ejemplo.cl.')).toBeVisible()
  })

  it('does not close with text written until the user confirms', async () => {
    const dialog = await openModal()
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Mensaje' }), 'Hola')

    // The browser fires `cancel` on the dialog when Esc is pressed; jsdom does not.
    fireEvent(dialog, new Event('cancel', { cancelable: true }))

    expect(await within(dialog).findByText('¿Descartar tu mensaje?')).toBeVisible()
    expect(screen.getByRole('dialog')).toBeVisible()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Descartar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('shows the field errors and keeps what was written when sending fails', async () => {
    server.use(http.post('/api/v1/contact-messages', () => problem(500)))
    const dialog = await openModal()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar mensaje' }))
    expect(await within(dialog).findByText('Escribe tu nombre.')).toBeVisible()
    expect(within(dialog).getByText('Escribe tu mensaje.')).toBeVisible()

    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Nombre' }), 'Camila')
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Correo electrónico' }),
      'camila@ejemplo.cl',
    )
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Mensaje' }), 'Hola')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar mensaje' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'No pudimos enviar tu mensaje',
    )
    expect(within(dialog).getByRole('textbox', { name: 'Mensaje' })).toHaveValue('Hola')
  })
})
