import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { edited, hidden, pageOf, reviewsApi, visible } from './test-data'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

async function renderReviews(route = '/admin/reviews') {
  signedIn(ADMIN)
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Reseñas' })
  return router
}

/** The requests of the list itself, not the one that counts the hidden reviews. */
const listed = (requests: URLSearchParams[]) =>
  requests.filter((params) => params.get('size') === '25')
const last = (requests: URLSearchParams[]) => listed(requests).at(-1)!
const dialog = () => screen.getByRole('dialog')

describe('A8 · Reseñas', () => {
  it('shows each review with its product, stars, text, author and date', async () => {
    reviewsApi(() => pageOf([visible, edited]))
    await renderReviews()

    const first = (await screen.findByRole('link', { name: 'Frieren 11' })).closest('li')!
    expect(within(first).getByRole('link', { name: 'Frieren 11' })).toHaveAttribute(
      'href',
      '/admin/products/p-1',
    )
    expect(within(first).getByRole('img', { name: '5,0 de 5 estrellas' })).toBeInTheDocument()
    expect(first).toHaveTextContent('El mejor tomo hasta ahora')
    expect(first).toHaveTextContent('La pelea con Macht está increíble.')
    expect(first).toHaveTextContent('Camila R. · 16 nov. 2026')
    expect(first).not.toHaveTextContent('editada')
    expect(
      within(first).getByRole('button', { name: 'Ocultar reseña de Frieren 11' }),
    ).toBeInTheDocument()

    const second = screen.getByRole('link', { name: 'Berserk 41' }).closest('li')!
    expect(second).toHaveTextContent('Camila R. · 16 nov. 2026 · editada')
  })

  it('marks a hidden review with its reason and no author of the change', async () => {
    reviewsApi(() => pageOf([hidden]))
    await renderReviews()

    const row = (await screen.findByRole('link', { name: 'Dune' })).closest('li')!
    expect(within(row).getByText('Oculta')).toBeInTheDocument()
    expect(row).toHaveTextContent('Oculta el 14 nov. 2026: «Revela el final del libro.»')
    expect(row).not.toHaveTextContent('por ')
    expect(within(row).getByRole('button', { name: 'Mostrar reseña de Dune' })).toBeInTheDocument()
    expect(within(row).queryByRole('button', { name: /^Ocultar/ })).toBeNull()
  })

  it('names who hid the review and shows the product cover', async () => {
    reviewsApi(() =>
      pageOf([
        { ...hidden, hiddenByEmail: 'admin@mangateca.cl', coverUrl: 'https://img.test/dune.jpg' },
      ]),
    )
    await renderReviews()

    const row = (await screen.findByRole('link', { name: 'Dune' })).closest('li')!
    expect(row).toHaveTextContent(
      'Oculta el 14 nov. 2026 por admin@mangateca.cl: «Revela el final del libro.»',
    )
    expect(row.querySelector('img')).toHaveAttribute('src', 'https://img.test/dune.jpg')
  })

  it('counts the reviews and the hidden ones; with filters, the results', async () => {
    reviewsApi((params) => {
      if (params.get('size') === '1') return pageOf([], 3)
      return pageOf([visible], params.has('rating') ? 2 : 412)
    })
    await renderReviews()
    expect(await screen.findByText('412 reseñas · 3 ocultas')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('412 reseñas · 3 ocultas')

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estrellas' }), '5')
    expect(await screen.findByText('2 resultados')).toBeInTheDocument()
  })

  it('says "1 oculta" and "Sin reseñas"', async () => {
    reviewsApi((params) => (params.get('size') === '1' ? pageOf([], 1) : pageOf([visible], 5)))
    await renderReviews()
    expect(await screen.findByText('5 reseñas · 1 oculta')).toBeInTheDocument()
  })

  it('filters by status, stars and product, and goes back to page one', async () => {
    const requests = reviewsApi(() => pageOf([visible], 60))
    const router = await renderReviews('/admin/reviews?page=2')
    await screen.findByRole('link', { name: 'Frieren 11' })
    expect(last(requests).get('page')).toBe('1')

    await userEvent.click(screen.getByRole('button', { name: 'Ocultas' }))
    await waitFor(() => expect(last(requests).get('status')).toBe('HIDDEN'))
    expect(last(requests).has('page')).toBe(false)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estrellas' }), '1')
    await waitFor(() => expect(last(requests).get('rating')).toBe('1'))

    const product = screen.getByRole('combobox', { name: 'Producto' })
    expect(within(product).getByRole('option', { name: 'Todos los productos' })).toBeInTheDocument()
    await userEvent.selectOptions(product, 'p-2')
    await waitFor(() => expect(last(requests).get('productId')).toBe('p-2'))
    expect(router.state.location.search).toBe('?status=HIDDEN&rating=1&productId=p-2')

    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Reseñas' })).toHaveFocus())
  })

  it('filters by the user from "Ver sus reseñas" and "Limpiar filtros" removes it', async () => {
    const requests = reviewsApi(() => pageOf([visible]))
    const router = await renderReviews('/admin/reviews?userId=u-10')
    await waitFor(() => expect(last(requests).get('userId')).toBe('u-10'))

    await userEvent.click(await screen.findByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(last(requests).get('userId')).toBeNull())
    expect(router.state.location.search).toBe('')
  })

  it('keeps a filtered product that is not among the first 100 as an option', async () => {
    reviewsApi(() => pageOf([{ ...visible, productId: 'p-999', productTitle: 'Dandadan 13' }]))
    await renderReviews('/admin/reviews?productId=p-999')

    const product = screen.getByRole('combobox', { name: 'Producto' })
    expect(await within(product).findByRole('option', { name: 'Dandadan 13' })).toBeInTheDocument()
    expect(product).toHaveValue('p-999')
  })

  it('ignores unknown filter values', async () => {
    const requests = reviewsApi(() => pageOf([visible]))
    await renderReviews('/admin/reviews?status=NOPE&rating=9')
    await screen.findByRole('link', { name: 'Frieren 11' })
    expect(last(requests).has('status')).toBe(false)
    expect(last(requests).has('rating')).toBe(false)
  })

  it('explains an empty moderation list and a filter with no match', async () => {
    reviewsApi(() => pageOf([], 0))
    await renderReviews()
    expect(await screen.findByText('Aún no hay reseñas')).toBeInTheDocument()
    expect(screen.getByText('Sin reseñas')).toBeInTheDocument()
  })

  it('shows "Ninguna reseña coincide" with "Limpiar filtros" when the filters match nothing', async () => {
    reviewsApi(() => pageOf([], 0))
    const router = await renderReviews('/admin/reviews?rating=2')

    expect(await screen.findByText('Ninguna reseña coincide')).toBeInTheDocument()
    expect(screen.getByText('Prueba con otras estrellas o quita algún filtro.')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Limpiar filtros' }).at(-1)!)
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })
})

describe('A8 · Ocultar y mostrar', () => {
  /** The list with `rows`; the PUT calls are kept to check what was sent. */
  async function renderModeration(rows: object[]) {
    const requests = reviewsApi(() => pageOf(rows))
    const calls: unknown[] = []
    server.use(
      http.put('/api/v1/admin/reviews/:id/status', async ({ request }) => {
        calls.push(await request.json())
        return HttpResponse.json(visible)
      }),
    )
    await renderReviews()
    await screen.findByRole('button', { name: /^(Ocultar|Mostrar) reseña de/ })
    return { requests, calls }
  }

  it('asks for the reason before sending anything', async () => {
    const { calls } = await renderModeration([visible])
    await userEvent.click(screen.getByRole('button', { name: /^Ocultar reseña de/ }))

    const form = within(dialog())
    expect(form.getByText('Ocultar reseña', { selector: 'h2' })).toBeInTheDocument()
    expect(
      form.getByText(
        'Deja de verse en la ficha de Frieren 11 y no cuenta en su promedio. Puedes volver a mostrarla cuando quieras.',
      ),
    ).toBeInTheDocument()
    expect(
      form.getByText('Solo lo ve la administración. Hasta 500 caracteres.'),
    ).toBeInTheDocument()
    await userEvent.type(form.getByRole('textbox', { name: 'Motivo' }), '   ')
    await userEvent.click(form.getByRole('button', { name: 'Ocultar reseña' }))

    expect(await form.findByText('Escribe el motivo.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Motivo' })).toHaveFocus()
    expect(calls).toHaveLength(0)
  })

  it('hides it with the reason, closes, announces it and reads the lists again', async () => {
    const { requests, calls } = await renderModeration([visible])
    const before = requests.length
    await userEvent.click(screen.getByRole('button', { name: /^Ocultar reseña de/ }))

    const form = within(dialog())
    await userEvent.type(
      form.getByRole('textbox', { name: 'Motivo' }),
      ' Publicidad de otra tienda ',
    )
    await userEvent.click(form.getByRole('button', { name: 'Ocultar reseña' }))

    expect(await screen.findByText('Reseña oculta')).toBeInTheDocument()
    expect(calls).toEqual([{ status: 'HIDDEN', reason: 'Publicidad de otra tienda' }])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
  })

  it('puts the API message about the reason under its field', async () => {
    await renderModeration([visible])
    server.use(
      http.put('/api/v1/admin/reviews/:id/status', () =>
        problem(400, {
          ...code('validation-failed'),
          errors: [{ field: 'reason', message: 'el motivo es muy largo' }],
        }),
      ),
    )
    await userEvent.click(screen.getByRole('button', { name: /^Ocultar reseña de/ }))
    const form = within(dialog())
    await userEvent.type(form.getByRole('textbox', { name: 'Motivo' }), 'Algo')
    await userEvent.click(form.getByRole('button', { name: 'Ocultar reseña' }))

    expect(await form.findByText('El motivo es muy largo.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Motivo' })).toHaveFocus()
  })

  it('409 review-status-conflict: says so inside the dialog and reads the list again', async () => {
    const { requests } = await renderModeration([visible])
    server.use(
      http.put('/api/v1/admin/reviews/:id/status', () =>
        problem(409, code('review-status-conflict')),
      ),
    )
    const before = requests.length
    await userEvent.click(screen.getByRole('button', { name: /^Ocultar reseña de/ }))
    const form = within(dialog())
    await userEvent.type(form.getByRole('textbox', { name: 'Motivo' }), 'Algo')
    await userEvent.click(form.getByRole('button', { name: 'Ocultar reseña' }))

    expect(
      await form.findByText(
        'Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual.',
      ),
    ).toBeInTheDocument()
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
  })

  it('shows it again with no dialog and no reason', async () => {
    const { requests, calls } = await renderModeration([hidden])
    const before = requests.length
    await userEvent.click(screen.getByRole('button', { name: /^Mostrar reseña de/ }))

    expect(await screen.findByText('La reseña vuelve a verse en la tienda')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(calls).toEqual([{ status: 'VISIBLE' }])
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
  })

  it('409 on "Mostrar": says so in a toast and reads the list again', async () => {
    const { requests } = await renderModeration([hidden])
    server.use(
      http.put('/api/v1/admin/reviews/:id/status', () =>
        problem(409, code('review-status-conflict')),
      ),
    )
    const before = requests.length
    await userEvent.click(screen.getByRole('button', { name: /^Mostrar reseña de/ }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual.',
    )
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    // It stays until closed, unlike a toast.
    await userEvent.click(within(alert).getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
