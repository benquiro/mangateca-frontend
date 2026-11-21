import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { berserk, draft, pageOf, seriesApi, single, tableCalls, writesApi } from './test-data'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })
const dialog = () => screen.getByRole('dialog')
const last = (requests: URLSearchParams[]) => tableCalls(requests).at(-1)!

async function renderSeries(route = '/admin/series') {
  signedIn(ADMIN)
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Series' })
  return router
}

describe('A10 · Series: la lista', () => {
  it('shows each series with its type, description and volumes, and counts them in the header', async () => {
    seriesApi((params) => (params.get('size') === '1' ? pageOf([], 12) : pageOf([berserk, draft])))
    await renderSeries()

    expect(await screen.findByText('12 series')).toBeInTheDocument()
    const row = (await screen.findByRole('rowheader', { name: /Berserk/ })).closest('tr')!
    expect(row).toHaveTextContent('Manga')
    expect(row).toHaveTextContent('Un mercenario cargado de venganza')
    expect(within(row).getByRole('link', { name: '41 tomos de Berserk' })).toHaveAttribute(
      'href',
      '/admin/products?seriesId=s-1',
    )
    expect(row).toHaveTextContent('38 publicados')

    const empty = screen.getByRole('rowheader', { name: /Frieren/ }).closest('tr')!
    expect(empty).toHaveTextContent('Sin tomos')
    expect(within(empty).queryByRole('link')).toBeNull()
    expect(
      screen.getByText(
        /Los tomos se asignan desde cada producto, con la serie y el número de volumen/,
      ),
    ).toBeInTheDocument()
  })

  it('says "1 serie" in the singular and leaves out "publicados" when all are published', async () => {
    seriesApi((params) => (params.get('size') === '1' ? pageOf([], 1) : pageOf([single])))
    await renderSeries()
    expect(await screen.findByText('1 serie')).toBeInTheDocument()
    const row = (await screen.findByRole('rowheader', { name: /Dune/ })).closest('tr')!
    expect(row).not.toHaveTextContent('publicado')
  })

  it('says there are none and offers the first one; the search is not shown', async () => {
    seriesApi(() => pageOf([]))
    await renderSeries()

    expect(await screen.findByText('Sin series')).toBeInTheDocument()
    expect(screen.getByText('Aún no hay series')).toBeInTheDocument()
    expect(
      screen.getByText('Crea una serie y después asígnala a sus tomos desde cada producto.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nueva serie' })).toBeInTheDocument()
    expect(screen.queryByRole('searchbox')).toBeNull()
  })

  it('searches by name after a pause and goes back to page one', async () => {
    const user = userEvent.setup()
    const requests = seriesApi((params) =>
      params.get('size') === '1' ? pageOf([], 60) : pageOf([berserk], 60),
    )
    await renderSeries('/admin/series?page=2')
    await screen.findByRole('rowheader', { name: /Berserk/ })
    expect(last(requests).get('page')).toBe('1')

    await user.type(screen.getByRole('searchbox', { name: 'Buscar series' }), 'bers')
    await waitFor(() => expect(last(requests).get('q')).toBe('bers'))
    expect(last(requests).has('page')).toBe(false)
  })

  it('pages 25 at a time', async () => {
    const user = userEvent.setup()
    const requests = seriesApi((params) =>
      params.get('size') === '1' ? pageOf([], 60) : pageOf([berserk], 60),
    )
    const router = await renderSeries()
    await screen.findByRole('rowheader', { name: /Berserk/ })
    expect(screen.getByText('1–25 de 60')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(last(requests).get('page')).toBe('1'))
    expect(router.state.location.search).toBe('?page=2')
  })

  it('says nothing matches and clears the search only while one is set', async () => {
    const user = userEvent.setup()
    seriesApi((params) => (params.get('size') === '1' ? pageOf([], 5) : pageOf([])))
    const router = await renderSeries('/admin/series?q=zzz')

    expect(await screen.findByText('Ninguna serie coincide')).toBeInTheDocument()
    expect(screen.getByText('Prueba con otro nombre o crea una serie nueva.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(screen.getByRole('searchbox', { name: 'Buscar series' })).toHaveValue('')
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
  })

  it('shows an error with "Reintentar"', async () => {
    const user = userEvent.setup()
    seriesApi(() => pageOf([berserk]))
    let fail = true
    server.use(
      http.get('/api/v1/admin/series', ({ request }) =>
        fail && new URL(request.url).searchParams.get('size') === '25'
          ? problem(500)
          : HttpResponse.json(pageOf([berserk])),
      ),
    )
    await renderSeries()
    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    expect(screen.getByRole('alert')).toBeInTheDocument()

    fail = false
    await user.click(retry)
    expect(await screen.findByRole('rowheader', { name: /Berserk/ })).toBeInTheDocument()
  })
})

describe('A10 · Series: eliminar', () => {
  it('makes "Eliminar" unavailable while it has volumes, keeps it focusable and says how many', async () => {
    const user = userEvent.setup()
    seriesApi(() => pageOf([berserk, single, draft]))
    await renderSeries()

    const withVolumes = await screen.findByRole('button', { name: 'Eliminar Berserk' })
    expect(withVolumes).toHaveAttribute('aria-disabled', 'true')
    withVolumes.focus()
    expect(withVolumes).toHaveFocus()
    expect(withVolumes.parentElement).toHaveAttribute(
      'title',
      'No se puede eliminar: tiene 41 tomos',
    )
    await user.click(withVolumes)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(withVolumes).toHaveAccessibleDescription('No se puede eliminar: tiene 41 tomos')
    expect(screen.getByRole('button', { name: 'Eliminar Dune' })).toHaveAccessibleDescription(
      'No se puede eliminar: tiene 1 tomo',
    )
    expect(screen.getByRole('button', { name: 'Eliminar Frieren' })).not.toHaveAttribute(
      'aria-disabled',
    )
  })

  it('confirms with the name, deletes, announces it and reads the list again', async () => {
    const user = userEvent.setup()
    const requests = seriesApi(() => pageOf([draft]))
    const deleted: string[] = []
    server.use(
      http.delete('/api/v1/admin/series/:id', ({ params }) => {
        deleted.push(String(params.id))
        return new HttpResponse(null, { status: 204 })
      }),
    )
    await renderSeries()
    const before = requests.length
    await user.click(await screen.findByRole('button', { name: 'Eliminar Frieren' }))

    const confirm = within(dialog())
    expect(confirm.getByText('¿Eliminar la serie «Frieren»?')).toBeInTheDocument()
    expect(confirm.getByText('No tiene tomos. No se puede deshacer.')).toBeInTheDocument()
    expect(confirm.getByRole('button', { name: 'Volver' })).toHaveFocus()
    await user.click(confirm.getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Serie eliminada')).toBeInTheDocument()
    expect(deleted).toEqual(['s-2'])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
  })

  it('409 classification-in-use: says so inside the dialog and reads the list again', async () => {
    const user = userEvent.setup()
    const requests = seriesApi(() => pageOf([draft]))
    server.use(
      http.delete('/api/v1/admin/series/:id', () => problem(409, code('classification-in-use'))),
    )
    await renderSeries()
    await user.click(await screen.findByRole('button', { name: 'Eliminar Frieren' }))
    const before = requests.length
    await user.click(within(dialog()).getByRole('button', { name: 'Eliminar' }))

    expect(
      await within(dialog()).findByText('Hay productos que lo usan, así que no se puede eliminar.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    expect(screen.queryByText('Serie eliminada')).not.toBeInTheDocument()
  })
})

describe('A10 · Series: crear y editar', () => {
  it('creates a series: asks for both fields, sends them trimmed and announces it', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    seriesApi(() => pageOf([berserk]))
    await renderSeries()
    await user.click(await screen.findByRole('button', { name: 'Nueva serie' }))

    const form = within(dialog())
    expect(form.getByText('Nueva serie', { selector: 'h2' })).toBeInTheDocument()
    expect(form.getByText('Después, asígnala a sus tomos desde cada producto.')).toBeInTheDocument()
    expect(
      form.getByPlaceholderText('De qué trata la serie, en dos o tres líneas'),
    ).toBeInTheDocument()
    expect(form.getByText('Se muestra en la página de la serie en la tienda.')).toBeInTheDocument()
    await user.click(form.getByRole('button', { name: 'Crear serie' }))
    expect(await form.findByText('Escribe el nombre.')).toBeInTheDocument()
    expect(form.getByText('Escribe una descripción.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveFocus()
    expect(calls).toHaveLength(0)

    await user.type(form.getByRole('textbox', { name: 'Nombre' }), '  Vagabond ')
    await user.type(form.getByRole('textbox', { name: 'Descripción' }), ' Un espadachín. ')
    await user.click(form.getByRole('button', { name: 'Crear serie' }))

    expect(await screen.findByText('Serie creada')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'POST',
        path: '/api/v1/admin/series',
        body: { name: 'Vagabond', description: 'Un espadachín.' },
      },
    ])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('edits a series from its row and says how many volumes show the change', async () => {
    const user = userEvent.setup()
    const calls = writesApi()
    seriesApi(() => pageOf([berserk]))
    await renderSeries()
    await user.click(await screen.findByRole('button', { name: 'Editar Berserk' }))

    const form = within(dialog())
    expect(form.getByText('Editar serie', { selector: 'h2' })).toBeInTheDocument()
    expect(
      form.getByText('Los cambios se ven en la página de la serie y en sus 41 tomos.'),
    ).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveValue('Berserk')
    expect(form.getByRole('textbox', { name: 'Descripción' })).toHaveValue(berserk.description)
    await user.clear(form.getByRole('textbox', { name: 'Descripción' }))
    await user.type(form.getByRole('textbox', { name: 'Descripción' }), 'Nueva descripción.')
    await user.click(form.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls).toEqual([
      {
        method: 'PUT',
        path: '/api/v1/admin/series/s-1',
        body: { name: 'Berserk', description: 'Nueva descripción.' },
      },
    ])
  })

  it('409 classification-name-already-in-use: under the name, worded for a series', async () => {
    const user = userEvent.setup()
    seriesApi(() => pageOf([berserk]))
    server.use(
      http.post('/api/v1/admin/series', () =>
        problem(409, code('classification-name-already-in-use')),
      ),
    )
    await renderSeries()
    await user.click(await screen.findByRole('button', { name: 'Nueva serie' }))
    const form = within(dialog())
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Berserk')
    await user.type(form.getByRole('textbox', { name: 'Descripción' }), 'Otra')
    await user.click(form.getByRole('button', { name: 'Crear serie' }))

    expect(await form.findByText('Ya existe una serie con ese nombre.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveFocus()
    expect(form.getByRole('textbox', { name: 'Nombre' })).toHaveAttribute('aria-invalid', 'true')
  })

  it('400 on the description: puts the API message under the field', async () => {
    const user = userEvent.setup()
    seriesApi(() => pageOf([berserk]))
    server.use(
      http.post('/api/v1/admin/series', () =>
        problem(400, {
          ...code('validation-failed'),
          errors: [{ field: 'description', message: 'la descripción es obligatoria' }],
        }),
      ),
    )
    await renderSeries()
    await user.click(await screen.findByRole('button', { name: 'Nueva serie' }))
    const form = within(dialog())
    await user.type(form.getByRole('textbox', { name: 'Nombre' }), 'Vagabond')
    await user.type(form.getByRole('textbox', { name: 'Descripción' }), 'x')
    await user.click(form.getByRole('button', { name: 'Crear serie' }))

    expect(await form.findByText('La descripción es obligatoria.')).toBeInTheDocument()
    expect(form.getByRole('textbox', { name: 'Descripción' })).toHaveFocus()
  })
})
