import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { classificationsApi, free, pageOf, single, tableCalls, used } from './test-data'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

async function renderClassifications(route = '/admin/classifications') {
  signedIn(ADMIN)
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Clasificaciones' })
  return router
}

const last = (requests: ReturnType<typeof classificationsApi>) => tableCalls(requests).at(-1)!
const dialog = () => screen.getByRole('dialog')

describe('A9 · Clasificaciones: la lista', () => {
  it('shows the avatar and the text of authors and publishers in their rows', async () => {
    classificationsApi((kind) =>
      pageOf(
        kind === 'authors'
          ? [
              {
                id: 'a-1',
                name: 'Kentaro Miura',
                productCount: 2,
                biography: 'Autor de Berserk.',
                imageUrl: 'https://img.test/miura.jpg',
              },
              { id: 'a-2', name: 'Naoki Urasawa', productCount: 0 },
            ]
          : [{ id: 'p-1', name: 'Planeta', productCount: 1, description: 'Editorial española.' }],
      ),
    )
    await renderClassifications('/admin/classifications?tab=authors')

    const miura = (await screen.findByRole('rowheader', { name: /Kentaro Miura/ })).closest('tr')!
    expect(miura).toHaveTextContent('Autor de Berserk.')
    expect(miura.querySelector('img')).toHaveAttribute('src', 'https://img.test/miura.jpg')
    // Without an image the avatar falls back to the initials.
    expect(screen.getByRole('rowheader', { name: 'Naoki Urasawa' })).toHaveTextContent('NU')
  })

  it('lists the genres with their products and links the count to the products screen', async () => {
    classificationsApi(() => pageOf([used, free]))
    await renderClassifications()

    expect(
      screen.getByText('Los géneros, autores y editoriales que se asignan a los productos.'),
    ).toBeInTheDocument()
    const row = (await screen.findByRole('rowheader', { name: 'Seinen' })).closest('tr')!
    expect(within(row).getByRole('link', { name: '12 productos de Seinen' })).toHaveAttribute(
      'href',
      '/admin/products?genreId=g-1',
    )
    const empty = screen.getByRole('rowheader', { name: 'Mecha' }).closest('tr')!
    expect(within(empty).queryByRole('link')).toBeNull()
    expect(empty).toHaveTextContent('0')
    expect(screen.getByRole('columnheader', { name: 'Nombre' })).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Biografía' })).toBeNull()
    expect(
      screen.getByText(/Solo se puede eliminar lo que ningún producto usa/),
    ).toBeInTheDocument()
  })

  it('counts every tab from its own list and keeps the genres first', async () => {
    const requests = classificationsApi((kind, params) =>
      params.get('size') === '1'
        ? pageOf([], { genres: 18, authors: 1204, publishers: 31 }[kind])
        : pageOf([used]),
    )
    await renderClassifications()

    const tabs = screen.getByRole('group', { name: 'Clasificación' })
    expect(await within(tabs).findByRole('button', { name: /Géneros\s*18/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(
      await within(tabs).findByRole('button', { name: /Autores\s*1\.204/ }),
    ).toBeInTheDocument()
    expect(
      await within(tabs).findByRole('button', { name: /Editoriales\s*31/ }),
    ).toBeInTheDocument()
    expect(last(requests).kind).toBe('genres')
  })

  it('moves to another tab, asks for that list from page one and keeps the tab in the URL', async () => {
    const user = userEvent.setup()
    const requests = classificationsApi(() => pageOf([used], 60))
    const router = await renderClassifications('/admin/classifications?page=2')
    await screen.findByRole('rowheader', { name: 'Seinen' })
    expect(last(requests).params.get('page')).toBe('1')

    await user.click(screen.getByRole('button', { name: /Editoriales/ }))
    await waitFor(() => expect(last(requests).kind).toBe('publishers'))
    expect(last(requests).params.has('page')).toBe(false)
    expect(router.state.location.search).toBe('?tab=publishers')
    expect(screen.getByRole('searchbox', { name: 'Buscar editoriales' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Editoriales' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Géneros/ }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('opens on an unknown tab as genres', async () => {
    const requests = classificationsApi(() => pageOf([used]))
    await renderClassifications('/admin/classifications?tab=series')
    await screen.findByRole('rowheader', { name: 'Seinen' })
    expect(last(requests).kind).toBe('genres')
  })

  it('searches by name after a pause and goes back to page one', async () => {
    const user = userEvent.setup()
    const requests = classificationsApi(() => pageOf([used], 60))
    await renderClassifications('/admin/classifications?tab=authors&page=2')
    await screen.findByRole('rowheader', { name: 'Seinen' })

    await user.type(screen.getByRole('searchbox', { name: 'Buscar autores' }), 'miura')
    await waitFor(() => expect(last(requests).params.get('q')).toBe('miura'))
    expect(last(requests).kind).toBe('authors')
    expect(last(requests).params.has('page')).toBe(false)
    expect(screen.getByRole('searchbox', { name: 'Buscar autores' })).toHaveAttribute(
      'placeholder',
      'Buscar por nombre',
    )
  })

  it('pages 25 at a time', async () => {
    const user = userEvent.setup()
    const requests = classificationsApi(() => pageOf([used], 60))
    const router = await renderClassifications()
    await screen.findByRole('rowheader', { name: 'Seinen' })
    expect(screen.getByText('1–25 de 60')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(last(requests).params.get('page')).toBe('1'))
    expect(router.state.location.search).toBe('?page=2')
  })

  it('says nothing matches and clears the search only while one is set', async () => {
    const user = userEvent.setup()
    classificationsApi(() => pageOf([]))
    const router = await renderClassifications('/admin/classifications?tab=publishers&q=zzz')

    expect(await screen.findByText('Ninguna editorial coincide')).toBeInTheDocument()
    expect(
      screen.getByText('Prueba con otro nombre o crea una editorial nueva.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe('?tab=publishers'))
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Buscar editoriales' })).toHaveValue('')
  })

  it('says there are none yet, and how to add the first, when no search is set', async () => {
    classificationsApi(() => pageOf([]))
    await renderClassifications()
    expect(await screen.findByText('Aún no hay géneros')).toBeInTheDocument()
    expect(screen.getByText('Crea el primero con «Nuevo género».')).toBeInTheDocument()
    expect(screen.queryByText(/coincide/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
  })

  it('says "Ningún género coincide" for a search that finds nothing', async () => {
    classificationsApi(() => pageOf([]))
    await renderClassifications('/admin/classifications?q=zzz')
    expect(await screen.findByText('Ningún género coincide')).toBeInTheDocument()
    expect(screen.getByText('Prueba con otro nombre o crea un género nuevo.')).toBeInTheDocument()
  })

  it('words the empty publishers in the feminine', async () => {
    classificationsApi(() => pageOf([]))
    await renderClassifications('/admin/classifications?tab=publishers')
    expect(await screen.findByText('Aún no hay editoriales')).toBeInTheDocument()
    expect(screen.getByText('Crea la primera con «Nueva editorial».')).toBeInTheDocument()
  })

  it('shows a loading state and then an error with "Reintentar"', async () => {
    const user = userEvent.setup()
    classificationsApi(() => pageOf([used]))
    let fail = true
    server.use(
      http.get('/api/v1/admin/genres', ({ request }) =>
        fail && new URL(request.url).searchParams.get('size') === '25'
          ? problem(500)
          : HttpResponse.json(pageOf([used])),
      ),
    )
    await renderClassifications()
    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    expect(screen.getByRole('alert')).toBeInTheDocument()

    fail = false
    await user.click(retry)
    expect(await screen.findByRole('rowheader', { name: 'Seinen' })).toBeInTheDocument()
  })
})

describe('A9 · Clasificaciones: eliminar', () => {
  it('makes "Eliminar" unavailable when products use it, keeps it focusable and says how many', async () => {
    const user = userEvent.setup()
    classificationsApi(() => pageOf([used, single, free]))
    await renderClassifications()

    const seinen = await screen.findByRole('button', { name: 'Eliminar Seinen' })
    // `aria-disabled`, not `disabled`: it takes the keyboard focus, so its reason is reachable.
    expect(seinen).toHaveAttribute('aria-disabled', 'true')
    seinen.focus()
    expect(seinen).toHaveFocus()
    expect(seinen).toHaveAccessibleDescription('No se puede eliminar: lo usan 12 productos')
    // The tooltip sits on the wrapper: the button itself takes no pointer events.
    expect(seinen.parentElement).toHaveAttribute(
      'title',
      'No se puede eliminar: lo usan 12 productos',
    )
    await user.click(seinen)
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Eliminar Josei' })).toHaveAccessibleDescription(
      'No se puede eliminar: lo usa 1 producto',
    )
    expect(screen.getByRole('button', { name: 'Eliminar Mecha' })).not.toHaveAttribute(
      'aria-disabled',
    )
  })

  it('confirms with the name, deletes, announces it and reads the lists again', async () => {
    const user = userEvent.setup()
    const requests = classificationsApi(() => pageOf([free]))
    const deleted: string[] = []
    server.use(
      http.delete('/api/v1/admin/genres/:id', ({ params }) => {
        deleted.push(String(params.id))
        return new HttpResponse(null, { status: 204 })
      }),
    )
    await renderClassifications()
    const before = requests.length
    await user.click(await screen.findByRole('button', { name: 'Eliminar Mecha' }))

    const confirm = within(dialog())
    expect(confirm.getByText('¿Eliminar el género «Mecha»?')).toBeInTheDocument()
    expect(confirm.getByText('Ningún producto lo usa. No se puede deshacer.')).toBeInTheDocument()
    expect(confirm.getByRole('button', { name: 'Volver' })).toHaveFocus()
    await user.click(confirm.getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Género eliminado')).toBeInTheDocument()
    expect(deleted).toEqual(['g-2'])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
  })

  it('words the dialog and the toast for a publisher in the feminine', async () => {
    const user = userEvent.setup()
    classificationsApi(() => pageOf([{ id: 'p-1', name: 'Norma', productCount: 0 }]))
    server.use(
      http.delete('/api/v1/admin/publishers/:id', () => new HttpResponse(null, { status: 204 })),
    )
    await renderClassifications('/admin/classifications?tab=publishers')
    await user.click(await screen.findByRole('button', { name: 'Eliminar Norma' }))

    const confirm = within(dialog())
    expect(confirm.getByText('¿Eliminar la editorial «Norma»?')).toBeInTheDocument()
    expect(confirm.getByText('Ningún producto la usa. No se puede deshacer.')).toBeInTheDocument()
    await user.click(confirm.getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('Editorial eliminada')).toBeInTheDocument()
  })

  it('409 classification-in-use: says so inside the dialog and reads the list again', async () => {
    const user = userEvent.setup()
    const requests = classificationsApi(() => pageOf([free]))
    server.use(
      http.delete('/api/v1/admin/genres/:id', () => problem(409, code('classification-in-use'))),
    )
    await renderClassifications()
    await user.click(await screen.findByRole('button', { name: 'Eliminar Mecha' }))
    const before = requests.length
    await user.click(within(dialog()).getByRole('button', { name: 'Eliminar' }))

    expect(
      await within(dialog()).findByText('Hay productos que lo usan, así que no se puede eliminar.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    expect(screen.queryByText('Género eliminado')).not.toBeInTheDocument()
  })
})
