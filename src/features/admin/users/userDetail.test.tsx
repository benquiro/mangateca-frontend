import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { camila, detail, diego, ignacio, me, tomas } from './test-data'

type Detail = ReturnType<typeof detail>

/** `GET /admin/users/:id` answers `user`; `PUT …/status` is answered by `change`, which also keeps the bodies sent. */
function userApi(user: Detail, change?: (body: { status: string }) => Response) {
  const bodies: { status: string }[] = []
  let current = user
  server.use(
    http.get('/api/v1/admin/users/:id', () => HttpResponse.json(current)),
    http.put('/api/v1/admin/users/:id/status', async ({ request }) => {
      const body = (await request.json()) as { status: string }
      bodies.push(body)
      if (change) return change(body)
      current = { ...current, status: body.status, temporarilyLocked: false }
      return HttpResponse.json(current)
    }),
  )
  return bodies
}

async function renderUser(user: Detail, change?: (body: { status: string }) => Response) {
  const bodies = userApi(user, change)
  signedIn(ADMIN)
  adminCounters()
  renderRoutes(routes, `/admin/users/${user.id}`)
  await screen.findByRole('heading', { level: 1, name: new RegExp(user.displayName) })
  return bodies
}

describe('A13 · Detalle de usuario', () => {
  it('shows who the account is, its dates and its role, and the way to its orders', async () => {
    await renderUser(detail(camila))

    // The sidebar has its own "Usuarios" link: the way back is the one in the page.
    const back = screen
      .getAllByRole('link', { name: 'Usuarios' })
      .filter((link) => link.className.includes('inline-flex'))
    expect(back).toHaveLength(1)
    expect(back[0]).toHaveAttribute('href', '/admin/users')
    expect(screen.getByText('camila.rojas@mail.cl')).toBeInTheDocument()
    expect(screen.getByText('Habilitado')).toBeInTheDocument()
    const account = screen.getByRole('region', { name: 'Cuenta' })
    expect(within(account).getByText('Alta').nextSibling).toHaveTextContent('15 nov. 2026')
    expect(within(account).getByText('Última modificación').nextSibling).toHaveTextContent(
      '16 nov. 2026',
    )
    expect(within(account).getByText('Rol').nextSibling).toHaveTextContent('Cliente')
    expect(screen.getByRole('link', { name: 'Ver sus pedidos' })).toHaveAttribute(
      'href',
      '/admin/orders?customer=camila.rojas%40mail.cl',
    )
    expect(screen.getByRole('link', { name: 'Ver sus reseñas' })).toHaveAttribute(
      'href',
      '/admin/reviews?userId=u-10',
    )
    const activity = screen.getByRole('region', { name: 'Actividad' })
    expect(activity).toHaveTextContent('Ver sus pedidos4')
    expect(activity).toHaveTextContent('Ver sus reseñas2')
  })

  it('does not offer to change the role', async () => {
    const roleCalls: string[] = []
    server.use(
      http.put('/api/v1/admin/users/:id/role', ({ request }) => {
        roleCalls.push(request.url)
        return HttpResponse.json({})
      }),
    )
    await renderUser(detail(ignacio))

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /rol/i })).not.toBeInTheDocument()
    expect(roleCalls).toEqual([])
    expect(
      within(screen.getByRole('region', { name: 'Cuenta' })).getByText('Administrador'),
    ).toBeInTheDocument()
  })

  it('blocks an enabled account after a confirmation, and says so', async () => {
    const bodies = await renderUser(detail(camila))
    expect(
      screen.getByText(
        'Puede iniciar sesión y comprar. Al bloquearla, se cierran todas sus sesiones.',
      ),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Bloquear cuenta' }))
    const dialog = await screen.findByRole('dialog', {
      name: '¿Bloquear la cuenta de Camila Rojas?',
    })
    expect(
      within(dialog).getByText(
        'No podrá iniciar sesión ni comprar, y se cerrarán sus sesiones. Sus pedidos en curso siguen su curso.',
      ),
    ).toBeInTheDocument()
    // Nothing is sent until the person confirms.
    expect(bodies).toEqual([])

    await userEvent.click(within(dialog).getByRole('button', { name: 'Bloquear' }))
    expect(await screen.findByText('Cuenta bloqueada')).toBeInTheDocument()
    expect(bodies).toEqual([{ status: 'BLOCKED' }])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.getByText('La cuenta está bloqueada: no puede iniciar sesión ni comprar.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Bloqueado')).toBeInTheDocument()
    // The button that opened the dialog is gone: the focus goes to the title, not to the page.
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('keeps "Volver" safe: closing the dialog sends nothing', async () => {
    const bodies = await renderUser(detail(camila))
    await userEvent.click(screen.getByRole('button', { name: 'Bloquear cuenta' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Volver' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(bodies).toEqual([])
  })

  it('unblocks a blocked account after a confirmation', async () => {
    const bodies = await renderUser(detail(tomas))
    expect(
      screen.getByText('La cuenta está bloqueada: no puede iniciar sesión ni comprar.'),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Desbloquear cuenta' }))
    const dialog = await screen.findByRole('dialog', {
      name: '¿Desbloquear la cuenta de Tomás Herrera?',
    })
    expect(within(dialog).getByText('Podrá volver a iniciar sesión y comprar.')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Desbloquear' }))

    expect(await screen.findByText('Cuenta desbloqueada')).toBeInTheDocument()
    expect(bodies).toEqual([{ status: 'ENABLED' }])
    expect(screen.getByRole('button', { name: 'Bloquear cuenta' })).toBeInTheDocument()
  })

  it('lifts a temporary lock at once, with no confirmation, and still offers to block', async () => {
    const bodies = await renderUser(detail(diego))
    expect(screen.getByText('Bloqueo temporal')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bloquear cuenta' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Quitar bloqueo temporal' }))
    expect(await screen.findByText('Bloqueo temporal quitado')).toBeInTheDocument()
    expect(bodies).toEqual([{ status: 'ENABLED' }])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Quitar bloqueo temporal' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Habilitado')).toBeInTheDocument()
  })

  it('moves the focus to the title when lifting the lock removes the button that had it', async () => {
    await renderUser(detail(diego))
    await userEvent.click(screen.getByRole('button', { name: 'Quitar bloqueo temporal' }))
    await screen.findByText('Bloqueo temporal quitado')
    expect(
      screen.queryByRole('button', { name: 'Quitar bloqueo temporal' }),
    ).not.toBeInTheDocument()
    // The status stays "Habilitado": only the lock goes away, and the focus must not fall to the page.
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('shows "last-admin" inside the dialog and leaves the button disabled', async () => {
    await renderUser(detail(ignacio), () =>
      problem(409, { type: 'urn:mangateca:problem:last-admin' }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Bloquear cuenta' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Bloquear' }))

    expect(
      await within(dialog).findByText('No se puede: es el último administrador habilitado.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Bloquear' })).toBeDisabled()
    expect(within(dialog).getByRole('button', { name: 'Volver' })).toHaveFocus()
  })

  it('shows "self-administration" inside the dialog', async () => {
    await renderUser(detail(camila), () =>
      problem(409, { type: 'urn:mangateca:problem:self-administration' }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Bloquear cuenta' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Bloquear' }))

    expect(
      await within(dialog).findByText('No puedes bloquear tu propia cuenta ni cambiar tu rol.'),
    ).toBeInTheDocument()
  })

  it('shows the error of a lock that could not be lifted, next to the button', async () => {
    await renderUser(detail(diego), () => problem(500))
    await userEvent.click(screen.getByRole('button', { name: 'Quitar bloqueo temporal' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.',
    )
    expect(screen.getByRole('button', { name: 'Quitar bloqueo temporal' })).toBeEnabled()
  })

  it('on the own account says why, and does not let it be blocked', async () => {
    const bodies = await renderUser(detail(me))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ana Admin (tú)')
    expect(
      screen.getByText('Es tu cuenta: no puedes bloquearte. Pídeselo a otro administrador.'),
    ).toBeInTheDocument()

    const block = screen.getByRole('button', { name: 'Bloquear cuenta' })
    expect(block).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(block)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(bodies).toEqual([])
  })

  it('shows the not-found page for an account that does not exist', async () => {
    server.use(
      http.get('/api/v1/admin/users/:id', () =>
        problem(404, { type: 'urn:mangateca:problem:user-not-found' }),
      ),
    )
    signedIn(ADMIN)
    adminCounters()
    renderRoutes(routes, '/admin/users/nope')
    expect(await screen.findByText('No encontramos esta página')).toBeInTheDocument()
  })

  it('shows the load error with "Reintentar"', async () => {
    let calls = 0
    server.use(
      http.get('/api/v1/admin/users/:id', () => {
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(detail(camila))
      }),
    )
    signedIn(ADMIN)
    adminCounters()
    renderRoutes(routes, '/admin/users/u-10')
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Camila Rojas' }),
    ).toBeInTheDocument()
  })
})
