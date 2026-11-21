import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { coleccionismo, collectionsApi, pageOf, principal, proximamente } from './test-data'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })
const dialog = () => screen.getByRole('dialog')

async function renderCollections() {
  signedIn(ADMIN)
  const router = renderRoutes(routes, '/admin/collections')
  await screen.findByRole('heading', { level: 1, name: 'Colecciones' })
  return router
}

/** The titles of the list, in the order shown (not the sidebar's items). */
const titles = () =>
  within(screen.getByRole('region', { name: 'Colecciones' }))
    .getAllByRole('listitem')
    .map((row) => row.querySelector('.truncate.text-sm')?.textContent)

/** The row of a collection by its title, once its product count has been read. */
async function rowOf(title: string) {
  const link = await screen.findByText(title, { selector: 'span.font-semibold' })
  return link.closest('li')!
}

describe('A11 · Colecciones: la lista', () => {
  it('shows each collection in order, with its address, text, products and switch', async () => {
    collectionsApi()
    await renderCollections()

    expect(await screen.findByText('3 colecciones · 2 en el inicio')).toBeInTheDocument()
    await rowOf('Coleccionismo')
    expect(titles()).toEqual(['Coleccionismo', 'Bloque principal', 'Próximamente'])

    const first = await rowOf('Coleccionismo')
    expect(first).toHaveTextContent('/collections/coleccionismo')
    expect(first).toHaveTextContent('Ediciones especiales para quienes guardan sus tomos.')
    expect(await within(first).findByText('3 productos')).toBeInTheDocument()
    expect(within(first).getByRole('switch', { name: 'En el inicio: Coleccionismo' })).toBeChecked()
    expect(first.querySelector('img')).toHaveAttribute(
      'src',
      'https://example.com/coleccionismo.jpg',
    )

    const second = await rowOf('Bloque principal')
    expect(await within(second).findByText('1 producto')).toBeInTheDocument()
    expect(second.querySelector('img')).toBeNull()
    const third = await rowOf('Próximamente')
    expect(await within(third).findByText('Sin productos')).toBeInTheDocument()
    expect(
      screen.getByText(/El inicio muestra las colecciones activas en este orden/),
    ).toBeInTheDocument()
  })

  it('says "1 colección" in the singular', async () => {
    collectionsApi([coleccionismo])
    await renderCollections()
    expect(await screen.findByText('1 colección · 1 en el inicio')).toBeInTheDocument()
  })

  it('says there are none', async () => {
    collectionsApi([])
    await renderCollections()
    expect(await screen.findByText('Sin colecciones')).toBeInTheDocument()
    expect(screen.getByText('Aún no hay colecciones')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Agrupa productos con una imagen y un texto, y muéstralos en el inicio de la tienda.',
      ),
    ).toBeInTheDocument()
  })

  it('shows an error with "Reintentar"', async () => {
    const user = userEvent.setup()
    collectionsApi()
    let fail = true
    server.use(
      http.get('/api/v1/admin/collections', () =>
        fail ? problem(500) : HttpResponse.json(pageOf([coleccionismo])),
      ),
    )
    await renderCollections()
    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    expect(screen.getByRole('alert')).toBeInTheDocument()

    fail = false
    await user.click(retry)
    expect(await rowOf('Coleccionismo')).toBeInTheDocument()
  })
})

describe('A11 · Colecciones: En el inicio', () => {
  it('cannot show a collection without products, but can hide a published one', async () => {
    const { calls } = collectionsApi([{ ...principal, status: 'PUBLISHED' }, proximamente], {
      'c-2': 0,
      'c-3': 0,
    })
    await renderCollections()
    await screen.findAllByText('Sin productos')

    const draft = screen.getByRole('switch', { name: 'En el inicio: Próximamente' })
    // `aria-disabled`, not `disabled`: it keeps the focus and the tooltip, and a click changes nothing.
    expect(draft).toHaveAttribute('aria-disabled', 'true')
    expect(draft).toHaveAttribute('title', 'Añade productos antes de mostrarla')
    draft.focus()
    expect(draft).toHaveFocus()
    await userEvent.click(draft)
    expect(draft).not.toBeChecked()
    expect(calls).toHaveLength(0)
    // Published with no products (the API allows it): it can always be taken off the home.
    const published = screen.getByRole('switch', { name: 'En el inicio: Bloque principal' })
    expect(published).not.toHaveAttribute('aria-disabled')
    await userEvent.click(published)
    expect(await screen.findByText('Ya no se muestra en el inicio')).toBeInTheDocument()
  })

  it('shows a collection, announces it and reads the list again', async () => {
    const user = userEvent.setup()
    const { calls, lists } = collectionsApi([coleccionismo, { ...proximamente, id: 'c-3' }], {
      'c-1': 3,
      'c-3': 2,
    })
    await renderCollections()
    const toggle = await screen.findByRole('switch', { name: 'En el inicio: Próximamente' })
    await waitFor(() => expect(toggle).toBeEnabled())
    const before = lists.length
    await user.click(toggle)

    expect(await screen.findByText('Se muestra en el inicio')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'PUT',
        path: '/api/v1/admin/collections/c-3/status',
        body: { status: 'PUBLISHED' },
      },
    ])
    await waitFor(() => expect(lists.length).toBeGreaterThan(before))
    await waitFor(() =>
      expect(screen.getByRole('switch', { name: 'En el inicio: Próximamente' })).toBeChecked(),
    )
    expect(screen.getByText('2 colecciones · 2 en el inicio')).toBeInTheDocument()
  })

  it('hides a collection', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi()
    await renderCollections()
    await user.click(await screen.findByRole('switch', { name: 'En el inicio: Coleccionismo' }))

    expect(await screen.findByText('Ya no se muestra en el inicio')).toBeInTheDocument()
    expect(calls[0].body).toEqual({ status: 'DRAFT' })
  })

  it('409 status-transition-not-allowed: says so until closed and reads the list again', async () => {
    const user = userEvent.setup()
    const { lists } = collectionsApi()
    server.use(
      http.put('/api/v1/admin/collections/:id/status', () =>
        problem(409, code('status-transition-not-allowed')),
      ),
    )
    await renderCollections()
    const toggle = await screen.findByRole('switch', { name: 'En el inicio: Coleccionismo' })
    const before = lists.length
    await user.click(toggle)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'Este cambio de estado ya no es posible. Actualizamos los datos.',
    )
    await waitFor(() => expect(lists.length).toBeGreaterThan(before))
    await user.click(within(alert).getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('A11 · Colecciones: el orden', () => {
  it('disables "Subir" on the first and "Bajar" on the last', async () => {
    collectionsApi()
    await renderCollections()
    await rowOf('Coleccionismo')
    expect(screen.getByRole('button', { name: 'Subir «Coleccionismo»' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Bajar «Coleccionismo»' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Bajar «Próximamente»' })).toBeDisabled()
  })

  it('moves a collection up: saves the two that change with all their fields and keeps the focus', async () => {
    const user = userEvent.setup()
    const { calls, store } = collectionsApi()
    await renderCollections()
    await user.click(await screen.findByRole('button', { name: 'Subir «Bloque principal»' }))

    expect(await screen.findByText('Orden del inicio actualizado')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'PUT',
        path: '/api/v1/admin/collections/c-2',
        body: {
          slug: 'bloque-principal',
          title: 'Bloque principal',
          description: null,
          imageUrl: null,
          position: 1,
        },
      },
      {
        method: 'PUT',
        path: '/api/v1/admin/collections/c-1',
        body: {
          slug: 'coleccionismo',
          title: 'Coleccionismo',
          description: 'Ediciones especiales para quienes guardan sus tomos.',
          imageUrl: 'https://example.com/coleccionismo.jpg',
          position: 2,
        },
      },
    ])
    expect(store.map(({ id, position }) => [id, position])).toEqual([
      ['c-1', 2],
      ['c-2', 1],
      ['c-3', 3],
    ])
    await waitFor(() =>
      expect(titles()).toEqual(['Bloque principal', 'Coleccionismo', 'Próximamente']),
    )
    // It is now first, so "Subir" is disabled and the focus goes to its "Bajar".
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Bajar «Bloque principal»' })).toHaveFocus(),
    )
  })

  it('moves a collection down', async () => {
    const user = userEvent.setup()
    const { store } = collectionsApi()
    await renderCollections()
    await user.click(await screen.findByRole('button', { name: 'Bajar «Coleccionismo»' }))

    await screen.findByText('Orden del inicio actualizado')
    expect(store.map(({ id, position }) => [id, position])).toEqual([
      ['c-1', 2],
      ['c-2', 1],
      ['c-3', 3],
    ])
  })

  it('numbers a list whose positions repeat, saving only what changes', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi([
      { ...coleccionismo, position: 1 },
      { ...principal, position: 1 },
      { ...proximamente, position: 5 },
    ])
    await renderCollections()
    // Same position 1: the API lists them by address, "bloque-principal" first. Swapping the
    // second with the first leaves "coleccionismo" on 1 (unchanged), so only the other two are saved.
    await user.click(await screen.findByRole('button', { name: 'Subir «Coleccionismo»' }))

    await screen.findByText('Orden del inicio actualizado')
    expect(calls.map(({ path, body }) => [path, (body as { position: number }).position])).toEqual([
      ['/api/v1/admin/collections/c-2', 2],
      ['/api/v1/admin/collections/c-3', 3],
    ])
  })

  it('a failed save in the middle says so, keeps what was saved and reads the list again', async () => {
    const user = userEvent.setup()
    const { calls, store, lists } = collectionsApi()
    let puts = 0
    server.use(
      http.put('/api/v1/admin/collections/:id', async ({ request, params }) => {
        puts += 1
        const body = await request.json()
        calls.push({ method: 'PUT', path: new URL(request.url).pathname, body })
        if (puts === 2) return problem(500)
        Object.assign(
          store.find(({ id }) => id === params.id)!,
          body,
        )
        return HttpResponse.json({})
      }),
    )
    await renderCollections()
    const before = lists.length
    await user.click(await screen.findByRole('button', { name: 'Subir «Bloque principal»' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar')
    expect(screen.queryByText('Orden del inicio actualizado')).not.toBeInTheDocument()
    expect(calls).toHaveLength(2)
    await waitFor(() => expect(lists.length).toBeGreaterThan(before + 1))
  })

  it('tells when the collection is no longer in the list', async () => {
    const user = userEvent.setup()
    collectionsApi()
    await renderCollections()
    const move = await screen.findByRole('button', { name: 'Subir «Bloque principal»' })
    // Another administrator deleted it after this screen loaded.
    server.use(
      http.get('/api/v1/admin/collections', () => HttpResponse.json(pageOf([coleccionismo]))),
    )
    await user.click(move)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El orden cambió mientras trabajabas. Actualizamos la lista.',
    )
    await waitFor(() => expect(screen.queryByText('Bloque principal')).not.toBeInTheDocument())
  })
})

describe('A11 · Colecciones: eliminar', () => {
  it('warns that a collection on the home leaves it, deletes it and reads the list again', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi()
    await renderCollections()
    await user.click(await screen.findByRole('button', { name: 'Eliminar Coleccionismo' }))

    const confirm = within(dialog())
    expect(confirm.getByText('¿Eliminar la colección «Coleccionismo»?')).toBeInTheDocument()
    expect(
      confirm.getByText(
        'Su página deja de existir y sale del inicio. Los productos no se eliminan. No se puede deshacer.',
      ),
    ).toBeInTheDocument()
    expect(confirm.getByRole('button', { name: 'Volver' })).toHaveFocus()
    await user.click(confirm.getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Colección eliminada')).toBeInTheDocument()
    expect(calls).toEqual([{ method: 'DELETE', path: '/api/v1/admin/collections/c-1' }])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.queryByText('Coleccionismo')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
  })

  it('does not mention the home for a hidden collection, and is never disabled', async () => {
    const user = userEvent.setup()
    collectionsApi()
    await renderCollections()
    const remove = await screen.findByRole('button', { name: 'Eliminar Próximamente' })
    expect(remove).toBeEnabled()
    await user.click(remove)

    expect(
      within(dialog()).getByText(
        'Su página deja de existir. Los productos no se eliminan. No se puede deshacer.',
      ),
    ).toBeInTheDocument()
  })

  it('says so inside the dialog when the delete fails', async () => {
    const user = userEvent.setup()
    collectionsApi()
    server.use(http.delete('/api/v1/admin/collections/:id', () => problem(500)))
    await renderCollections()
    await user.click(await screen.findByRole('button', { name: 'Eliminar Próximamente' }))
    await user.click(within(dialog()).getByRole('button', { name: 'Eliminar' }))

    expect(await within(dialog()).findByText(/No se pudo guardar/)).toBeInTheDocument()
    expect(screen.queryByText('Colección eliminada')).not.toBeInTheDocument()
  })
})
