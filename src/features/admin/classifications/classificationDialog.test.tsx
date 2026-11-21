import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { classificationsApi, free, pageOf, profileApi, used, writesApi } from './test-data'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })
const dialog = () => screen.getByRole('dialog')

async function renderTab(tab: 'genres' | 'authors' | 'publishers', rows = [used]) {
  classificationsApi(() => pageOf(rows))
  signedIn(ADMIN)
  const route = tab === 'genres' ? '/admin/classifications' : `/admin/classifications?tab=${tab}`
  const router = renderRoutes(routes, route)
  await screen.findByRole('rowheader', { name: rows[0].name })
  return router
}

const author = { id: 'g-1', name: 'Seinen', productCount: 12 }
const miura = {
  id: 'a-1',
  name: 'Kentaro Miura',
  biography: 'Autor de Berserk.',
  imageUrl: 'https://example.com/miura.jpg',
  publishedTitleCount: 41,
}

describe('A9 · Clasificaciones: crear', () => {
  it('creates a genre: asks for the name, sends it trimmed, announces it and reads the list again', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    await renderTab('genres')
    await user.click(screen.getByRole('button', { name: 'Nuevo género' }))

    const form = within(dialog())
    expect(form.getByText('Nuevo género', { selector: 'h2' })).toBeInTheDocument()
    expect(form.queryByRole('textbox', { name: /Imagen/ })).toBeNull()
    await user.click(form.getByRole('button', { name: 'Crear género' }))
    expect(await form.findByText('Escribe el nombre.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveFocus()
    expect(calls).toHaveLength(0)

    await user.type(form.getByRole('textbox', { name: 'Nombre' }), '  Mecha  ')
    await user.click(form.getByRole('button', { name: 'Crear género' }))
    expect(await screen.findByText('Género creado')).toBeInTheDocument()
    expect(calls).toEqual([
      { method: 'POST', path: '/api/v1/admin/genres', body: { name: 'Mecha' } },
    ])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('creates an author with its image and biography in a second call', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    await renderTab('authors')
    await user.click(screen.getByRole('button', { name: 'Nuevo autor' }))

    const form = within(dialog())
    expect(form.getByText('Puede haber dos autores con el mismo nombre.')).toBeInTheDocument()
    expect(form.getByPlaceholderText('Unas líneas sobre el autor y sus obras')).toBeInTheDocument()
    expect(
      form.getByText('Se muestra en su página de la tienda. Hasta 1.000 caracteres.'),
    ).toBeInTheDocument()
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Eiichiro Oda')
    await user.type(form.getByRole('textbox', { name: /Imagen/ }), 'https://example.com/oda.jpg')
    expect(form.getByRole('img', { name: 'Imagen de Eiichiro Oda' })).toHaveAttribute(
      'src',
      'https://example.com/oda.jpg',
    )
    await user.type(form.getByRole('textbox', { name: /Biografía/ }), 'Creador de One Piece.')
    expect(form.getByText('21 / 1.000')).toBeInTheDocument()
    await user.click(form.getByRole('button', { name: 'Crear autor' }))

    expect(await screen.findByText('Autor creado')).toBeInTheDocument()
    expect(calls).toEqual([
      { method: 'POST', path: '/api/v1/admin/authors', body: { name: 'Eiichiro Oda' } },
      {
        method: 'PUT',
        path: '/api/v1/admin/authors/new-1/profile',
        body: { biography: 'Creador de One Piece.', imageUrl: 'https://example.com/oda.jpg' },
      },
    ])
  })

  it('creates an author with only a name in a single call', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    await renderTab('authors')
    await user.click(screen.getByRole('button', { name: 'Nuevo autor' }))
    await user.type(within(dialog()).getByRole('textbox', { name: 'Nombre' }), 'Oda')
    await user.click(within(dialog()).getByRole('button', { name: 'Crear autor' }))

    expect(await screen.findByText('Autor creado')).toBeInTheDocument()
    expect(calls.map(({ path }) => path)).toEqual(['/api/v1/admin/authors'])
  })

  it('creates a publisher in the feminine, with its text sent as `description`', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    await renderTab('publishers', [{ id: 'p-1', name: 'Norma', productCount: 3 }])
    await user.click(screen.getByRole('button', { name: 'Nueva editorial' }))

    const form = within(dialog())
    expect(form.getByPlaceholderText('Unas líneas sobre la editorial')).toBeInTheDocument()
    expect(form.queryByText(/dos autores/)).toBeNull()
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Panini')
    await user.type(form.getByRole('textbox', { name: /Biografía/ }), 'Editorial italiana.')
    await user.click(form.getByRole('button', { name: 'Crear editorial' }))

    expect(await screen.findByText('Editorial creada')).toBeInTheDocument()
    expect(calls[1]).toEqual({
      method: 'PUT',
      path: '/api/v1/admin/publishers/new-1/profile',
      body: { description: 'Editorial italiana.', imageUrl: null },
    })
  })

  it('refuses an image address that does not start with https:// and sends nothing', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    await renderTab('authors')
    await user.click(screen.getByRole('button', { name: 'Nuevo autor' }))
    const form = within(dialog())
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Oda')
    await user.type(form.getByRole('textbox', { name: /Imagen/ }), 'http://example.com/oda.jpg')
    await user.click(form.getByRole('button', { name: 'Crear autor' }))

    expect(
      await form.findByText('La URL de la imagen tiene que empezar por https://.'),
    ).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: /Imagen/ })).toHaveFocus()
    expect(calls).toHaveLength(0)
  })
})

describe('A9 · Clasificaciones: editar', () => {
  it('renames a genre and says how many products show the change', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    await renderTab('genres', [author, free])
    await user.click(screen.getByRole('button', { name: 'Editar Seinen' }))

    const form = within(dialog())
    expect(form.getByText('Editar género', { selector: 'h2' })).toBeInTheDocument()
    expect(form.getByText('Los cambios se ven en sus 12 productos.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveValue('Seinen')
    await user.clear(form.getByRole('textbox', { name: 'Nombre' }))
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Seinen clásico')
    await user.click(form.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls).toEqual([
      { method: 'PUT', path: '/api/v1/admin/genres/g-1', body: { name: 'Seinen clásico' } },
    ])
  })

  it('fills an author from the public profile before it can be saved', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    profileApi('authors', miura)
    await renderTab('authors', [{ id: 'a-1', name: 'Kentaro Miura', productCount: 1 }])
    await user.click(screen.getByRole('button', { name: 'Editar Kentaro Miura' }))

    // The dialog is replaced when the profile arrives: take it only then.
    expect(await screen.findByRole('textbox', { name: 'Nombre' })).toHaveValue('Kentaro Miura')
    const form = within(dialog())
    expect(form.getByRole('textbox', { name: /Biografía/ })).toHaveValue('Autor de Berserk.')
    expect(form.getByRole('textbox', { name: /Imagen/ })).toHaveValue(
      'https://example.com/miura.jpg',
    )
    expect(form.getByText('Los cambios se ven en su producto.')).toBeInTheDocument()

    // Only the text changes: no rename, and the image is sent again so the API does not clear it.
    await user.clear(form.getByRole('textbox', { name: /Biografía/ }))
    await user.type(
      form.getByRole('textbox', { name: /Biografía/ }),
      'Autor de Berserk (1966–2021).',
    )
    await user.click(form.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'PUT',
        path: '/api/v1/admin/authors/a-1/profile',
        body: {
          biography: 'Autor de Berserk (1966–2021).',
          imageUrl: 'https://example.com/miura.jpg',
        },
      },
    ])
  })

  it('clears the image and the text with null, and renames in the same save', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    profileApi('publishers', {
      id: 'p-1',
      name: 'Norma',
      description: 'Editorial de Barcelona.',
      imageUrl: 'https://example.com/norma.png',
      publishedTitleCount: 3,
    })
    await renderTab('publishers', [{ id: 'p-1', name: 'Norma', productCount: 3 }])
    await user.click(screen.getByRole('button', { name: 'Editar Norma' }))

    expect(await screen.findByRole('textbox', { name: /Biografía/ })).toHaveValue(
      'Editorial de Barcelona.',
    )
    const form = within(dialog())
    await user.clear(form.getByRole('textbox', { name: 'Nombre' }))
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Norma Editorial')
    await user.clear(form.getByRole('textbox', { name: /Biografía/ }))
    await user.clear(form.getByRole('textbox', { name: /Imagen/ }))
    await user.click(form.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls).toEqual([
      { method: 'PUT', path: '/api/v1/admin/publishers/p-1', body: { name: 'Norma Editorial' } },
      {
        method: 'PUT',
        path: '/api/v1/admin/publishers/p-1/profile',
        body: { description: null, imageUrl: null },
      },
    ])
  })

  it('says it is loading while the profile is read', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('/api/v1/authors/:id', async () => {
        await delay('infinite')
        return HttpResponse.json(miura)
      }),
    )
    await renderTab('authors', [{ id: 'a-1', name: 'Kentaro Miura', productCount: 1 }])
    await user.click(screen.getByRole('button', { name: 'Editar Kentaro Miura' }))

    expect(await within(dialog()).findByRole('status')).toHaveTextContent('Cargando…')
    expect(within(dialog()).queryByRole('textbox', { name: 'Nombre' })).toBeNull()
  })

  it('does not open the form without the profile: it waits, and offers "Reintentar" on an error', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    let fail = true
    server.use(
      http.get('/api/v1/authors/:id', () => (fail ? problem(500) : HttpResponse.json(miura))),
    )
    await renderTab('authors', [{ id: 'a-1', name: 'Kentaro Miura', productCount: 1 }])
    await user.click(screen.getByRole('button', { name: 'Editar Kentaro Miura' }))

    const form = within(dialog())
    expect(await form.findByRole('alert')).toBeInTheDocument()
    expect(form.queryByRole('textbox', { name: 'Nombre' })).toBeNull()
    expect(form.queryByRole('button', { name: 'Guardar cambios' })).toBeNull()

    fail = false
    await user.click(form.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('textbox', { name: 'Nombre' })).toHaveValue('Kentaro Miura')
    expect(calls).toHaveLength(0)
  })
})

describe('A9 · Clasificaciones: errores del formulario', () => {
  const fill = async (tab: 'genres' | 'publishers', label: string, name: string) => {
    const user = userEvent.setup()
    await renderTab(tab)
    await user.click(screen.getByRole('button', { name: label }))
    await user.type(within(dialog()).getByRole('textbox', { name: 'Nombre' }), name)
    await user.click(within(dialog()).getByRole('button', { name: /^Crear / }))
    return within(dialog())
  }

  it('409 classification-name-already-in-use: under the name, worded for a genre', async () => {
    server.use(
      http.post('/api/v1/admin/genres', () =>
        problem(409, code('classification-name-already-in-use')),
      ),
    )
    const form = await fill('genres', 'Nuevo género', 'Seinen')
    expect(await form.findByText('Ya existe un género con ese nombre.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveFocus()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('409 classification-name-already-in-use: under the name, worded for a publisher', async () => {
    server.use(
      http.post('/api/v1/admin/publishers', () =>
        problem(409, code('classification-name-already-in-use')),
      ),
    )
    const form = await fill('publishers', 'Nueva editorial', 'Norma')
    expect(await form.findByText('Ya existe una editorial con ese nombre.')).toBeInTheDocument()
  })

  it('400 on the name: puts the API message under the field', async () => {
    server.use(
      http.post('/api/v1/admin/genres', () =>
        problem(400, {
          ...code('validation-failed'),
          errors: [{ field: 'name', message: 'el nombre no puede superar los 100 caracteres' }],
        }),
      ),
    )
    const form = await fill('genres', 'Nuevo género', 'Algo')
    expect(
      await form.findByText('El nombre no puede superar los 100 caracteres.'),
    ).toBeInTheDocument()
  })

  it('400 on the biography and on the image: puts each under its field', async () => {
    const user = userEvent.setup()
    writesApi()
    server.use(
      http.put('/api/v1/admin/authors/:id/profile', () =>
        problem(400, {
          ...code('validation-failed'),
          errors: [
            { field: 'biography', message: 'la biografía es muy larga' },
            { field: 'imageUrl', message: 'la dirección no es válida' },
          ],
        }),
      ),
    )
    await renderTab('authors')
    await user.click(screen.getByRole('button', { name: 'Nuevo autor' }))
    const form = within(dialog())
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Oda')
    await user.type(form.getByRole('textbox', { name: /Biografía/ }), 'Texto')
    await user.click(form.getByRole('button', { name: 'Crear autor' }))

    expect(await form.findByText('La biografía es muy larga.')).toBeInTheDocument()
    expect(form.getByText('La dirección no es válida.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: /Imagen/ })).toHaveFocus()
  })

  it('creates once: a failed profile keeps the dialog open and a retry sends only the profile', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    let fail = true
    server.use(
      http.put('/api/v1/admin/authors/:id/profile', async ({ request }) => {
        calls.push({
          method: 'PUT',
          path: new URL(request.url).pathname,
          body: await request.json(),
        })
        return fail ? problem(500) : HttpResponse.json({ id: 'new-1' })
      }),
    )
    await renderTab('authors')
    await user.click(screen.getByRole('button', { name: 'Nuevo autor' }))
    const form = within(dialog())
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Oda')
    await user.type(form.getByRole('textbox', { name: /Biografía/ }), 'Texto')
    await user.click(form.getByRole('button', { name: 'Crear autor' }))

    expect(await form.findByText(/No se pudo guardar/)).toBeInTheDocument()
    expect(screen.queryByText('Autor creado')).not.toBeInTheDocument()

    fail = false
    await user.click(form.getByRole('button', { name: 'Crear autor' }))
    expect(await screen.findByText('Autor creado')).toBeInTheDocument()
    expect(calls.map(({ method, path }) => `${method} ${path}`)).toEqual([
      'POST /api/v1/admin/authors',
      'PUT /api/v1/admin/authors/new-1/profile',
      'PUT /api/v1/admin/authors/new-1/profile',
    ])
  })
})
