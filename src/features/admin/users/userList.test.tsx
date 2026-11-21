import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { camila, diego, ignacio, me, tomas } from './test-data'

function pageOf(content: unknown[], totalElements = content.length, number = 0) {
  return {
    content,
    page: { number, size: 20, totalElements, totalPages: Math.ceil(totalElements / 20) },
  }
}

/** `GET /admin/users` answers `reply`; the requests are kept to check the query asked. */
function usersApi(reply: (params: URLSearchParams) => unknown) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/admin/users', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      return HttpResponse.json(reply(params) as object)
    }),
  )
  return requests
}

async function renderUsers(route = '/admin/users') {
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Usuarios' })
  return router
}

const last = (requests: URLSearchParams[]) => requests[requests.length - 1]
/** The list asks 20 rows; the two header counts ask one. */
const listCalls = (requests: URLSearchParams[]) => requests.filter((p) => p.get('size') === '20')

describe('A12 · Usuarios', () => {
  it('lists the accounts with role, status and sign-up date, each row linking to its page', async () => {
    usersApi(() => pageOf([camila, diego, tomas, ignacio]))
    await renderUsers()

    const table = await screen.findByRole('region', { name: 'Usuarios' })
    expect(within(table).getByRole('link', { name: 'Camila Rojas' })).toHaveAttribute(
      'href',
      '/admin/users/u-10',
    )
    expect(within(table).getByText('camila.rojas@mail.cl')).toBeInTheDocument()
    // Every pill is drawn twice: in its column and, on narrow screens, under the name.
    expect(within(table).getAllByText('Bloqueado')).toHaveLength(2)
    expect(within(table).getAllByText('Bloqueo temporal')).toHaveLength(2)
    expect(within(table).getAllByText('Habilitado')).toHaveLength(4)
    expect(within(table).getByText('Administrador')).toHaveClass('font-semibold')
    expect(within(table).getAllByText('Cliente')).toHaveLength(3)
    expect(within(table).getAllByText('15 nov. 2026')[0]).toBeInTheDocument()
  })

  it('marks the own account with "(tú)"', async () => {
    signedIn(ADMIN)
    adminCounters()
    usersApi(() => pageOf([camila, me]))
    renderRoutes(routes, '/admin/users')
    const own = await screen.findByRole('link', { name: /Ana Admin/ })
    expect(own).toHaveTextContent('Ana Admin (tú)')
    expect(screen.getByRole('link', { name: 'Camila Rojas' })).not.toHaveTextContent('(tú)')
  })

  it('reads the header counts from two calls of one row: all accounts and the administrators', async () => {
    const requests = usersApi((params) =>
      pageOf([camila], params.get('role') === 'ADMIN' ? 2 : 1284),
    )
    await renderUsers()
    expect(await screen.findByText('1.284 cuentas · 2 administradores')).toBeInTheDocument()
    const counts = requests.filter((params) => params.get('size') === '1')
    expect(counts.map((params) => params.get('role'))).toEqual(
      expect.arrayContaining([null, 'ADMIN']),
    )
  })

  it('searches by name or email once the typing stops and arrives filled from ?q=', async () => {
    const requests = usersApi(() => pageOf([camila]))
    const router = await renderUsers('/admin/users?q=camila')
    expect(screen.getByRole('searchbox', { name: 'Buscar usuarios' })).toHaveValue('camila')
    await waitFor(() => expect(last(listCalls(requests)).get('q')).toBe('camila'))

    const box = screen.getByRole('searchbox', { name: 'Buscar usuarios' })
    await userEvent.clear(box)
    await userEvent.type(box, 'dfuentes')
    await waitFor(() => expect(last(listCalls(requests)).get('q')).toBe('dfuentes'))
    expect(router.state.location.search).toBe('?q=dfuentes')
    expect(listCalls(requests).filter((params) => params.get('q') === 'd')).toHaveLength(0)
  })

  it('filters by role and by status through the URL', async () => {
    const requests = usersApi(() => pageOf([camila]))
    const router = await renderUsers()

    await userEvent.selectOptions(screen.getByLabelText('Rol'), 'Administradores')
    await waitFor(() => expect(last(listCalls(requests)).get('role')).toBe('ADMIN'))
    await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Bloqueados')
    await waitFor(() => expect(last(listCalls(requests)).get('status')).toBe('BLOCKED'))
    expect(router.state.location.search).toBe('?role=ADMIN&status=BLOCKED')
  })

  it('ignores a role or status in the URL that the API does not know', async () => {
    const requests = usersApi(() => pageOf([camila]))
    await renderUsers('/admin/users?role=OWNER&status=GONE')
    await screen.findByRole('link', { name: 'Camila Rojas' })
    expect(last(listCalls(requests)).has('role')).toBe(false)
    expect(last(listCalls(requests)).has('status')).toBe(false)
  })

  it('clears every filter with "Limpiar filtros", which only shows while one is set', async () => {
    const requests = usersApi(() => pageOf([camila]))
    const router = await renderUsers()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()

    router.navigate('/admin/users?role=ADMIN&status=BLOCKED&page=2')
    await userEvent.click(await screen.findByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(last(listCalls(requests)).has('role')).toBe(false)
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Usuarios' })).toHaveFocus())
  })

  it('pages 20 at a time and starts again from page one when a filter changes', async () => {
    const requests = usersApi((params) => pageOf([camila], 45, Number(params.get('page') ?? 0)))
    const router = await renderUsers('/admin/users?page=2')
    await waitFor(() => expect(last(listCalls(requests)).get('page')).toBe('1'))
    expect(last(listCalls(requests)).get('size')).toBe('20')

    await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Habilitados')
    await waitFor(() => expect(router.state.location.search).toBe('?status=ENABLED'))
    expect(last(listCalls(requests)).has('page')).toBe(false)
  })

  it('says so when no account matches, and offers to clear the filters', async () => {
    usersApi(() => pageOf([]))
    await renderUsers('/admin/users?q=zzz')
    expect(await screen.findByRole('heading', { name: 'Ningún usuario coincide' })).toBeVisible()
    expect(
      screen.getByText('Prueba con otro nombre o correo, o quita algún filtro.'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Limpiar filtros' }).length).toBeGreaterThan(0)
  })

  it('shows the load error with "Reintentar"', async () => {
    let calls = 0
    usersApi(() => pageOf([camila]))
    server.use(
      http.get('/api/v1/admin/users', ({ request }) => {
        if (new URL(request.url).searchParams.get('size') !== '20')
          return HttpResponse.json(pageOf([]))
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(pageOf([camila]))
      }),
    )
    await renderUsers()
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('link', { name: 'Camila Rojas' })).toBeInTheDocument()
  })
})
