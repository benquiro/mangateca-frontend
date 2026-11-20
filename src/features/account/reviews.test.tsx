import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type { MyReviewResponse, ReviewableProductResponse } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const BERSERK: ReviewableProductResponse = {
  productId: 'p-3',
  title: 'Berserk, Vol. 1',
  lastDeliveredAt: '2026-11-06T15:00:00Z',
}
const FRIEREN: MyReviewResponse = {
  id: 'r-1',
  productId: 'p-10',
  productTitle: 'Frieren 10',
  coverUrl: 'https://covers.example/frieren-10.jpg',
  rating: 5,
  title: 'El mejor volumen hasta ahora',
  comment: 'La pelea del capítulo final es increíble.',
  createdAt: '2026-11-12T15:00:00Z',
  editedAt: '2026-11-14T15:00:00Z',
  status: 'VISIBLE',
}
const HIDDEN: MyReviewResponse = {
  id: 'r-2',
  productId: 'p-40',
  productTitle: 'Berserk 40',
  rating: 1,
  comment: 'Escríbanme al +56 9 1111 2222.',
  createdAt: '2026-10-20T15:00:00Z',
  status: 'HIDDEN',
  hiddenReason: 'Lenguaje ofensivo',
}

const paged = <T,>(content: T[]) => ({
  content,
  page: { number: 0, size: 100, totalElements: content.length, totalPages: 1 },
})

function mockReviews({
  pending = [BERSERK],
  mine = [FRIEREN, HIDDEN],
}: { pending?: ReviewableProductResponse[]; mine?: MyReviewResponse[] } = {}) {
  signedIn(CUSTOMER)
  let reviewable = [...pending]
  let reviews = [...mine]
  const calls = { created: [] as unknown[], updated: [] as unknown[], deleted: [] as string[] }
  server.use(
    http.get('/api/v1/users/me/reviewable-products', () => HttpResponse.json(paged(reviewable))),
    http.get('/api/v1/users/me/reviews', () => HttpResponse.json(paged(reviews))),
    http.post('/api/v1/users/me/reviews', async ({ request }) => {
      const body = (await request.json()) as MyReviewResponse
      calls.created.push(body)
      const product = reviewable.find((entry) => entry.productId === body.productId)
      reviewable = reviewable.filter((entry) => entry !== product)
      const created = {
        ...body,
        id: 'r-new',
        productTitle: product?.title,
        status: 'VISIBLE',
        createdAt: '2026-11-19T15:00:00Z',
      } as MyReviewResponse
      reviews = [created, ...reviews]
      return HttpResponse.json(created, { status: 201 })
    }),
    http.put('/api/v1/users/me/reviews/:id', async ({ request, params }) => {
      const body = (await request.json()) as object
      calls.updated.push({ id: params.id, ...body })
      reviews = reviews.map((entry) => (entry.id === params.id ? { ...entry, ...body } : entry))
      return HttpResponse.json(reviews.find((entry) => entry.id === params.id))
    }),
    http.delete('/api/v1/users/me/reviews/:id', ({ params }) => {
      calls.deleted.push(String(params.id))
      const gone = reviews.find((entry) => entry.id === params.id)
      reviews = reviews.filter((entry) => entry !== gone)
      if (gone)
        reviewable = [{ productId: gone.productId, title: gone.productTitle }, ...reviewable]
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return calls
}

async function openReviews(route = '/account/reviews') {
  renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Mis reseñas' })
}

const pendingSection = () => screen.getByRole('region', { name: 'Pendientes de reseñar' })
const findPending = () => screen.findByRole('region', { name: 'Pendientes de reseñar' })
const mineSection = () => screen.getByRole('region', { name: /Tus reseñas/ })
const mineRows = () => within(mineSection()).getAllByRole('listitem')

describe('my reviews (T28)', () => {
  it('lists the products to review and the customer reviews, hidden ones with their reason', async () => {
    mockReviews()
    await openReviews()

    await waitFor(() => expect(pendingSection()).toHaveTextContent('Berserk, Vol. 1'))
    expect(pendingSection()).toHaveTextContent('Productos que ya recibiste.')
    expect(pendingSection()).toHaveTextContent('Recibido el 6 nov. 2026')
    expect(within(mineSection()).getByText('2')).toBeInTheDocument()

    const [visible, hidden] = mineRows()
    expect(within(visible).getByRole('link', { name: 'Frieren 10' })).toHaveAttribute(
      'href',
      '/products/p-10',
    )
    expect(within(visible).getByRole('img', { name: '5,0 de 5 estrellas' })).toBeInTheDocument()
    expect(visible).toHaveTextContent('12 nov. 2026')
    expect(visible.querySelector('img')).toHaveAttribute(
      'src',
      'https://covers.example/frieren-10.jpg',
    )
    expect(visible).toHaveTextContent('Editada el 14 nov. 2026')
    expect(visible).toHaveTextContent('El mejor volumen hasta ahora')
    expect(within(visible).getByRole('button', { name: /Editar/ })).toBeInTheDocument()
    expect(within(visible).getByRole('button', { name: /Borrar/ })).toBeInTheDocument()

    expect(hidden).toHaveTextContent('Oculta')
    expect(hidden).toHaveTextContent(
      'Ocultamos esta reseña y no se muestra en la tienda. Motivo: Lenguaje ofensivo',
    )
    expect(hidden).toHaveTextContent(
      'Una reseña oculta no se puede editar. Si quieres, bórrala y escribe una nueva.',
    )
    expect(within(hidden).queryByRole('button', { name: /Editar/ })).toBeNull()
    expect(within(hidden).getByRole('button', { name: /Borrar/ })).toBeInTheDocument()
  })

  it('writes a review: stars required, optional title and comment, then it moves to "Tus reseñas"', async () => {
    const calls = mockReviews()
    const user = userEvent.setup()
    await openReviews()

    await user.click(
      await within(await findPending()).findByRole('button', { name: /Escribir reseña/ }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Escribe tu reseña' })
    expect(dialog).toHaveTextContent('Berserk, Vol. 1')
    expect(dialog).toHaveTextContent('Elige de 1 a 5')
    expect(dialog).toHaveTextContent('0 / 2.000')
    expect(dialog).toHaveTextContent(
      'Se publica al instante en la ficha del producto, con tu nombre.',
    )
    expect(within(dialog).getByRole('textbox', { name: /Título/ })).toHaveAttribute(
      'maxLength',
      '100',
    )
    expect(within(dialog).getByRole('textbox', { name: /Comentario/ })).toHaveAttribute(
      'maxLength',
      '2000',
    )

    await user.click(within(dialog).getByRole('button', { name: 'Publicar reseña' }))
    expect(within(dialog).getByText('Elige de 1 a 5 estrellas.')).toBeInTheDocument()
    expect(calls.created).toEqual([])

    await user.click(within(dialog).getByRole('radio', { name: '4 estrellas: Bueno' }))
    expect(dialog).toHaveTextContent('Bueno')
    expect(within(dialog).queryByText('Elige de 1 a 5 estrellas.')).toBeNull()
    await user.type(within(dialog).getByRole('textbox', { name: /Título/ }), '  Gran inicio  ')
    await user.type(within(dialog).getByRole('textbox', { name: /Comentario/ }), 'Muy bueno')
    expect(dialog).toHaveTextContent('9 / 2.000')
    await user.click(within(dialog).getByRole('button', { name: 'Publicar reseña' }))

    expect(await screen.findByText('Publicamos tu reseña de Berserk, Vol. 1.')).toBeInTheDocument()
    expect(calls.created).toEqual([
      { productId: 'p-3', rating: 4, title: 'Gran inicio', comment: 'Muy bueno' },
    ])
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Pendientes de reseñar' })).toBeNull(),
    )
    await waitFor(() => expect(mineRows()).toHaveLength(3))
  })

  it('omits an empty title and comment', async () => {
    const calls = mockReviews()
    const user = userEvent.setup()
    await openReviews()
    await user.click(
      await within(await findPending()).findByRole('button', { name: /Escribir reseña/ }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Escribe tu reseña' })
    await user.click(within(dialog).getByRole('radio', { name: '1 estrella: Muy malo' }))
    await user.click(within(dialog).getByRole('button', { name: 'Publicar reseña' }))

    await screen.findByText('Publicamos tu reseña de Berserk, Vol. 1.')
    expect(calls.created).toEqual([{ productId: 'p-3', rating: 1 }])
  })

  it('edits a review with its values filled in', async () => {
    const calls = mockReviews()
    const user = userEvent.setup()
    await openReviews()
    await waitFor(() => expect(mineRows()).toHaveLength(2))

    await user.click(within(mineRows()[0]).getByRole('button', { name: /Editar/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Editar tu reseña' })
    expect(within(dialog).getByRole('radio', { name: '5 estrellas: Excelente' })).toBeChecked()
    expect(within(dialog).getByRole('textbox', { name: /Título/ })).toHaveValue(
      'El mejor volumen hasta ahora',
    )
    await user.click(within(dialog).getByRole('radio', { name: '3 estrellas: Normal' }))
    await user.click(within(dialog).getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Guardamos los cambios de tu reseña.')).toBeInTheDocument()
    expect(calls.updated).toEqual([
      {
        id: 'r-1',
        rating: 3,
        title: 'El mejor volumen hasta ahora',
        comment: 'La pelea del capítulo final es increíble.',
      },
    ])
  })

  it('deletes a review after confirming, and the product goes back to pending', async () => {
    const calls = mockReviews({ pending: [] })
    const user = userEvent.setup()
    await openReviews()
    await waitFor(() => expect(mineRows()).toHaveLength(2))

    await user.click(within(mineRows()[0]).getByRole('button', { name: /Borrar/ }))
    const dialog = await screen.findByRole('dialog', { name: '¿Borrar tu reseña de Frieren 10?' })
    expect(dialog).toHaveTextContent(
      'Se borra para siempre. Si quieres, podrás escribir una nueva más adelante.',
    )
    expect(within(dialog).getByRole('button', { name: 'Volver' })).toHaveFocus()
    await user.click(within(dialog).getByRole('button', { name: 'Borrar reseña' }))

    expect(await screen.findByText('Borramos tu reseña.')).toBeInTheDocument()
    expect(calls.deleted).toEqual(['r-1'])
    await waitFor(() => expect(pendingSection()).toHaveTextContent('Frieren 10'))
  })

  it('shows the empty states', async () => {
    mockReviews({ pending: [], mine: [] })
    await openReviews()

    expect(await screen.findByText('Aún no tienes reseñas')).toBeInTheDocument()
    expect(
      screen.getByText('Cuando recibas un pedido, podrás contar aquí qué te pareció.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver mis pedidos' })).toHaveAttribute(
      'href',
      '/account/orders',
    )
  })

  it('says there are no reviews yet when only pending products exist', async () => {
    mockReviews({ mine: [] })
    await openReviews()

    expect(await screen.findByText('Aún no escribiste ninguna reseña.')).toBeInTheDocument()
  })

  it('opens the form for the product in "?write="', async () => {
    mockReviews()
    await openReviews('/account/reviews?write=p-3')

    const dialog = await screen.findByRole('dialog', { name: 'Escribe tu reseña' })
    expect(dialog).toHaveTextContent('Berserk, Vol. 1')
  })

  it.each([
    [
      'review-already-exists',
      'Ya reseñaste este producto. Puedes editar tu reseña en Mis reseñas.',
    ],
    ['review-product-not-received', 'Solo puedes reseñar productos que ya recibiste.'],
    ['review-product-unavailable', 'Este producto ya no se puede reseñar.'],
  ])('shows %s inside the dialog', async (code, text) => {
    mockReviews()
    server.use(
      http.post('/api/v1/users/me/reviews', () =>
        problem(409, { type: `urn:mangateca:problem:${code}` }),
      ),
    )
    const user = userEvent.setup()
    await openReviews()
    await user.click(
      await within(await findPending()).findByRole('button', { name: /Escribir reseña/ }),
    )
    const dialog = await screen.findByRole('dialog', { name: 'Escribe tu reseña' })
    await user.click(within(dialog).getByRole('radio', { name: '4 estrellas: Bueno' }))
    await user.click(within(dialog).getByRole('button', { name: 'Publicar reseña' }))

    expect(await within(dialog).findByText(text)).toBeInTheDocument()
  })

  it('shows review-status-conflict inside the edit dialog', async () => {
    mockReviews()
    server.use(
      http.put('/api/v1/users/me/reviews/:id', () =>
        problem(409, { type: 'urn:mangateca:problem:review-status-conflict' }),
      ),
    )
    const user = userEvent.setup()
    await openReviews()
    await waitFor(() => expect(mineRows()).toHaveLength(2))
    await user.click(within(mineRows()[0]).getByRole('button', { name: /Editar/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Editar tu reseña' })
    await user.click(within(dialog).getByRole('button', { name: 'Guardar cambios' }))

    expect(
      await within(dialog).findByText(
        'Una reseña oculta no se puede editar. Si quieres, bórrala y escribe una nueva.',
      ),
    ).toBeInTheDocument()
  })
})
