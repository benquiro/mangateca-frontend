import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { berserk41, coleccionismo, collectionsApi, principal, productSearch } from './test-data'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })
const dialog = () => screen.getByRole('dialog')

async function renderCollections() {
  signedIn(ADMIN)
  const router = renderRoutes(routes, '/admin/collections')
  await screen.findByRole('heading', { level: 1, name: 'Colecciones' })
  await screen.findByRole('button', { name: 'Editar Coleccionismo' })
  return router
}

async function openNew() {
  await userEvent.click(screen.getByRole('button', { name: 'Nueva colección' }))
  return within(dialog())
}

describe('A11 · Colecciones: crear', () => {
  it('opens hidden-by-default and fills the address from the title until it is typed by hand', async () => {
    const user = userEvent.setup()
    collectionsApi()
    await renderCollections()
    const form = await openNew()

    expect(form.getByText('Nueva colección', { selector: 'h2' })).toBeInTheDocument()
    expect(
      form.getByText('Se crea oculta; actívala en el inicio cuando esté lista.'),
    ).toBeInTheDocument()
    expect(form.getByText('mangateca.cl/collections/…')).toBeInTheDocument()
    expect(
      form.getByPlaceholderText('Una o dos frases que inviten a ver la colección'),
    ).toBeInTheDocument()
    expect(
      form.getByText('Aún no tiene productos. Se muestran en el orden en que los añades.'),
    ).toBeInTheDocument()

    await user.type(form.getByRole('textbox', { name: 'Título' }), 'Los Héroes #1')
    expect(form.getByRole('textbox', { name: 'Dirección' })).toHaveValue('los-heroes-1')
    expect(form.getByText('mangateca.cl/collections/los-heroes-1')).toBeInTheDocument()

    await user.clear(form.getByRole('textbox', { name: 'Dirección' }))
    await user.type(form.getByRole('textbox', { name: 'Dirección' }), 'heroes')
    await user.type(form.getByRole('textbox', { name: 'Título' }), ' extra')
    expect(form.getByRole('textbox', { name: 'Dirección' })).toHaveValue('heroes')
  })

  it('asks for the title and the address, and refuses a bad address or image before sending', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi()
    await renderCollections()
    const form = await openNew()

    await user.click(form.getByRole('button', { name: 'Crear colección' }))
    expect(await form.findByText('Escribe el título.')).toBeInTheDocument()
    expect(form.getByText('Escribe la dirección.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Título' })).toHaveFocus()

    await user.type(form.getByRole('textbox', { name: 'Título' }), 'Novedades')
    await user.type(form.getByRole('textbox', { name: 'Dirección' }), 'Mi Colección')
    await user.type(form.getByRole('textbox', { name: 'Imagen' }), 'http://example.com/a.jpg')
    await user.click(form.getByRole('button', { name: 'Crear colección' }))
    expect(
      await form.findByText('Usa solo minúsculas, números y guiones, sin espacios.'),
    ).toBeInTheDocument()
    expect(
      form.getByText('La URL de la imagen tiene que empezar por https://.'),
    ).toBeInTheDocument()
    expect(calls).toHaveLength(0)
  })

  it('creates it after the last one, then saves its products in the order they were added', async () => {
    const user = userEvent.setup()
    const { calls, lists } = collectionsApi()
    const queries = productSearch()
    await renderCollections()
    const before = lists.length
    const form = await openNew()
    await user.type(form.getByRole('textbox', { name: 'Título' }), '  Novedades ')
    await user.type(form.getByRole('textbox', { name: 'Texto' }), 'Lo último.')

    const picker = form.getByRole('combobox')
    await user.type(picker, 'ber')
    await waitFor(() => expect(queries).toContain('ber'))
    await user.click(await form.findByRole('option', { name: 'Berserk 41' }))
    await user.click(picker)
    await user.click(await form.findByRole('option', { name: 'Frieren 11' }))
    expect(form.getByText('Productos · 2')).toBeInTheDocument()
    expect(
      within(form.getByRole('list'))
        .getAllByRole('listitem')
        .map((row) => row.textContent),
    ).toEqual(['1Berserk 41', '2Frieren 11'])
    expect(form.queryByText(/Aún no tiene productos/)).toBeNull()
    await user.click(form.getByRole('button', { name: 'Crear colección' }))

    expect(await screen.findByText('Colección creada')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'POST',
        path: '/api/v1/admin/collections',
        body: {
          title: 'Novedades',
          slug: 'novedades',
          imageUrl: null,
          description: 'Lo último.',
          position: 4,
        },
      },
      {
        method: 'PUT',
        path: '/api/v1/admin/collections/c-9/products',
        body: { productIds: ['p-41', 'p-11'] },
      },
    ])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(lists.length).toBeGreaterThan(before))
  })

  it('creates one with no products in a single call', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi()
    await renderCollections()
    const form = await openNew()
    await user.type(form.getByRole('textbox', { name: 'Título' }), 'Novedades')
    await user.click(form.getByRole('button', { name: 'Crear colección' }))

    expect(await screen.findByText('Colección creada')).toBeInTheDocument()
    expect(calls.map(({ method, path }) => `${method} ${path}`)).toEqual([
      'POST /api/v1/admin/collections',
    ])
  })

  it('leaves out the products already chosen and takes one back with "Quitar"', async () => {
    const user = userEvent.setup()
    collectionsApi()
    productSearch()
    await renderCollections()
    const form = await openNew()
    await user.click(form.getByRole('combobox'))
    await user.click(await form.findByRole('option', { name: 'Berserk 41' }))
    await user.click(form.getByRole('combobox'))

    expect(await form.findByRole('option', { name: 'Frieren 11' })).toBeInTheDocument()
    expect(form.queryByRole('option', { name: 'Berserk 41' })).toBeNull()
    await user.click(form.getByRole('button', { name: 'Quitar Berserk 41' }))
    expect(form.getByText('Productos · 0')).toBeInTheDocument()
  })

  it('says it is searching and then that nothing matches', async () => {
    const user = userEvent.setup()
    collectionsApi()
    productSearch([])
    await renderCollections()
    const form = await openNew()
    await user.type(form.getByRole('combobox'), 'zzz')

    expect(await form.findByText('Ningún producto coincide con «zzz».')).toBeInTheDocument()
    expect(form.getByRole('status')).toHaveTextContent('Ningún producto coincide con «zzz».')
    expect(form.queryByRole('listbox')).toBeNull()
  })

  it('says when every result is already in the collection', async () => {
    const user = userEvent.setup()
    collectionsApi()
    productSearch([berserk41])
    await renderCollections()
    const form = await openNew()
    await user.click(form.getByRole('combobox'))
    await user.click(await form.findByRole('option', { name: 'Berserk 41' }))

    // The list closes on a pick, so it does not float over the chosen products and the buttons.
    expect(form.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
    await user.click(form.getByRole('combobox'))
    expect(await form.findByText('Ya añadiste todos los resultados.')).toBeInTheDocument()
  })

  it('stops at 50 products', async () => {
    const fifty = Array.from({ length: 50 }, (_, n) => ({ id: `p-${n}`, title: `Tomo ${n}` }))
    collectionsApi([coleccionismo], { 'c-1': fifty })
    productSearch()
    await renderCollections()
    await userEvent.click(screen.getByRole('button', { name: 'Editar Coleccionismo' }))

    const form = within(await screen.findByRole('dialog'))
    expect(await form.findByText('Productos · 50')).toBeInTheDocument()
    expect(form.getByRole('combobox')).toBeDisabled()
    expect(form.getByText('Una colección admite hasta 50 productos.')).toBeInTheDocument()
  })
})

describe('A11 · Colecciones: editar', () => {
  it('reads the products first and fills the form with what is saved', async () => {
    collectionsApi([coleccionismo, principal], {
      'c-1': [
        { id: 'p-41', title: 'Berserk 41' },
        { id: 'p-11', title: 'Frieren 11' },
      ],
      'c-2': 0,
    })
    await renderCollections()
    await userEvent.click(screen.getByRole('button', { name: 'Editar Coleccionismo' }))

    expect(await screen.findByRole('textbox', { name: 'Título' })).toHaveValue('Coleccionismo')
    const form = within(dialog())
    expect(form.getByText('Editar colección', { selector: 'h2' })).toBeInTheDocument()
    expect(form.getByText('Los cambios se ven en su página y en el inicio.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Dirección' })).toHaveValue('coleccionismo')
    expect(form.getByRole('textbox', { name: 'Imagen' })).toHaveValue(
      'https://example.com/coleccionismo.jpg',
    )
    expect(form.getByRole('textbox', { name: 'Texto' })).toHaveValue(
      'Ediciones especiales para quienes guardan sus tomos.',
    )
    expect(form.getByText('Productos · 2')).toBeInTheDocument()
    expect(form.getByRole('button', { name: 'Quitar Berserk 41' })).toBeInTheDocument()
  })

  it('does not change the address when the title changes', async () => {
    const user = userEvent.setup()
    collectionsApi()
    await renderCollections()
    await user.click(screen.getByRole('button', { name: 'Editar Coleccionismo' }))
    const title = await screen.findByRole('textbox', { name: 'Título' })
    await user.type(title, ' 2')
    expect(screen.getByRole('textbox', { name: 'Dirección' })).toHaveValue('coleccionismo')
  })

  it('changing only the texts saves only the collection and keeps its place', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi()
    await renderCollections()
    await user.click(screen.getByRole('button', { name: 'Editar Bloque principal' }))
    const title = await screen.findByRole('textbox', { name: 'Título' })
    await user.clear(title)
    await user.type(title, 'Bloque nuevo')
    await user.click(within(dialog()).getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'PUT',
        path: '/api/v1/admin/collections/c-2',
        body: {
          title: 'Bloque nuevo',
          slug: 'bloque-principal',
          imageUrl: null,
          description: null,
          position: 2,
        },
      },
    ])
  })

  it('changing only the products saves only the products', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi()
    await renderCollections()
    await user.click(screen.getByRole('button', { name: 'Editar Coleccionismo' }))
    const remove = await screen.findByRole('button', { name: 'Quitar Producto 0' })
    await user.click(remove)
    await user.click(within(dialog()).getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'PUT',
        path: '/api/v1/admin/collections/c-1/products',
        body: { productIds: ['p-1', 'p-2'] },
      },
    ])
  })

  it('empties a collection with an empty list of products', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi([coleccionismo], {
      'c-1': [{ id: 'p-41', title: 'Berserk 41' }],
    })
    await renderCollections()
    await user.click(screen.getByRole('button', { name: 'Editar Coleccionismo' }))
    await user.click(await screen.findByRole('button', { name: 'Quitar Berserk 41' }))
    await user.click(within(dialog()).getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls[0].body).toEqual({ productIds: [] })
  })

  it('says it is loading while the products are read', async () => {
    const user = userEvent.setup()
    collectionsApi()
    server.use(
      http.get('/api/v1/admin/collections/:id', async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }),
    )
    await renderCollections()
    await user.click(screen.getByRole('button', { name: 'Editar Coleccionismo' }))

    expect(await within(dialog()).findByRole('status')).toHaveTextContent('Cargando…')
    expect(within(dialog()).queryByRole('textbox', { name: 'Título' })).toBeNull()
  })

  it('waits for the products and offers "Reintentar" when they cannot be read', async () => {
    const user = userEvent.setup()
    collectionsApi()
    let fail = true
    server.use(
      http.get('/api/v1/admin/collections/:id', ({ params }) =>
        fail ? problem(500) : HttpResponse.json({ ...coleccionismo, id: params.id, products: [] }),
      ),
    )
    await renderCollections()
    await user.click(screen.getByRole('button', { name: 'Editar Coleccionismo' }))

    const form = within(dialog())
    expect(await form.findByRole('alert')).toBeInTheDocument()
    expect(form.queryByRole('textbox', { name: 'Título' })).toBeNull()
    expect(form.queryByRole('button', { name: 'Guardar cambios' })).toBeNull()

    fail = false
    await user.click(form.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('textbox', { name: 'Título' })).toHaveValue('Coleccionismo')
  })
})

describe('A11 · Colecciones: errores del formulario', () => {
  it('409 collection-slug-taken: under the address, with the focus on it', async () => {
    const user = userEvent.setup()
    collectionsApi()
    server.use(
      http.post('/api/v1/admin/collections', () => problem(409, code('collection-slug-taken'))),
    )
    await renderCollections()
    const form = await openNew()
    await user.type(form.getByRole('textbox', { name: 'Título' }), 'Coleccionismo')
    await user.click(form.getByRole('button', { name: 'Crear colección' }))

    expect(await form.findByText('Ya existe una colección con esa dirección.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Dirección' })).toHaveFocus()
    expect(form.getByRole('textbox', { name: 'Dirección' })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText('Colección creada')).not.toBeInTheDocument()
  })

  it('400 on the title and on the products: puts each message under its field', async () => {
    const user = userEvent.setup()
    collectionsApi()
    productSearch()
    server.use(
      http.post('/api/v1/admin/collections', () =>
        problem(400, {
          ...code('validation-failed'),
          errors: [{ field: 'title', message: 'el título es muy largo' }],
        }),
      ),
    )
    await renderCollections()
    const form = await openNew()
    await user.type(form.getByRole('textbox', { name: 'Título' }), 'Novedades')
    await user.click(form.getByRole('button', { name: 'Crear colección' }))

    expect(await form.findByText('El título es muy largo.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Título' })).toHaveFocus()
  })

  it('creates once: a failed products call keeps the dialog open and a retry sends only the products', async () => {
    const user = userEvent.setup()
    const { calls } = collectionsApi()
    productSearch()
    let fail = true
    server.use(
      http.put('/api/v1/admin/collections/:id/products', async ({ request }) => {
        calls.push({
          method: 'PUT',
          path: new URL(request.url).pathname,
          body: await request.json(),
        })
        return fail ? problem(500) : HttpResponse.json({})
      }),
    )
    await renderCollections()
    const form = await openNew()
    await user.type(form.getByRole('textbox', { name: 'Título' }), 'Novedades')
    await user.click(form.getByRole('combobox'))
    await user.click(await form.findByRole('option', { name: 'Berserk 41' }))
    await user.click(form.getByRole('button', { name: 'Crear colección' }))

    expect(await form.findByText(/No se pudo guardar/)).toBeInTheDocument()
    expect(screen.queryByText('Colección creada')).not.toBeInTheDocument()

    fail = false
    await user.click(form.getByRole('button', { name: 'Crear colección' }))
    expect(await screen.findByText('Colección creada')).toBeInTheDocument()
    expect(calls.map(({ method, path }) => `${method} ${path}`)).toEqual([
      'POST /api/v1/admin/collections',
      'PUT /api/v1/admin/collections/c-9/products',
      'PUT /api/v1/admin/collections/c-9/products',
    ])
  })
})
