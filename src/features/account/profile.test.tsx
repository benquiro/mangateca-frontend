import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { CUSTOMER, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const PROFILE = {
  id: CUSTOMER.id,
  displayName: 'Camila Rojas',
  email: 'camila@ejemplo.cl',
  phone: '+56987654321',
  role: 'CUSTOMER',
}

function mockProfile({ restock = true } = {}) {
  signedIn(CUSTOMER)
  const calls = { patch: [] as unknown[], password: [] as unknown[], restock: [] as unknown[] }
  server.use(
    http.get('/api/v1/users/me', () => HttpResponse.json(PROFILE)),
    http.patch('/api/v1/users/me', async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>
      calls.patch.push(body)
      return HttpResponse.json({ ...PROFILE, ...body })
    }),
    http.get('/api/v1/users/me/restock-email-preference', () =>
      HttpResponse.json({ enabled: restock }),
    ),
    http.put('/api/v1/users/me/restock-email-preference', async ({ request }) => {
      const body = (await request.json()) as { enabled: boolean }
      calls.restock.push(body)
      return HttpResponse.json(body)
    }),
  )
  return calls
}

async function openProfile() {
  renderRoutes(routes, '/account/profile')
  await screen.findByRole('heading', { level: 1, name: 'Datos personales' })
  return screen.findByRole('textbox', { name: 'Nombre' })
}

describe('profile data (T24)', () => {
  it('enables "Guardar cambios" only after a change and never sends the email', async () => {
    const calls = mockProfile()
    const user = userEvent.setup()
    const name = await openProfile()

    expect(name).toHaveValue('Camila Rojas')
    const data = screen.getByRole('region', { name: 'Tus datos' })
    expect(within(data).getByText('camila@ejemplo.cl')).toBeInTheDocument()
    expect(
      within(data).getByText('El correo de la cuenta no se puede cambiar.'),
    ).toBeInTheDocument()
    const save = screen.getByRole('button', { name: 'Guardar cambios' })
    expect(save).toBeDisabled()

    await user.type(name, 'a')
    expect(save).toBeEnabled()
    await user.type(name, '{Backspace}')
    expect(save).toBeDisabled()

    await user.clear(name)
    await user.type(name, 'Camila Soto')
    await user.click(save)

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(calls.patch).toEqual([{ displayName: 'Camila Soto', phone: '+56987654321' }])
    expect(save).toBeDisabled()
    const menu = screen.getByRole('navigation', { name: 'Menú de la cuenta' })
    expect(menu).toHaveTextContent('Camila Soto')
  })

  it('shows the guide errors and sends nothing', async () => {
    const calls = mockProfile()
    const user = userEvent.setup()
    const name = await openProfile()

    await user.clear(name)
    const phone = screen.getByRole('textbox', { name: /Teléfono/ })
    await user.clear(phone)
    await user.type(phone, '123')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Escribe tu nombre.')).toBeInTheDocument()
    expect(screen.getByText('Usa el formato +56 9 1234 5678.')).toBeInTheDocument()
    expect(name).toHaveFocus()
    expect(calls.patch).toEqual([])
  })

  it('removes the phone when it is cleared', async () => {
    const calls = mockProfile()
    const user = userEvent.setup()
    await openProfile()

    await user.clear(screen.getByRole('textbox', { name: /Teléfono/ }))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await screen.findByText('Cambios guardados')
    expect(calls.patch).toEqual([{ displayName: 'Camila Rojas', phone: '' }])
  })
})

describe('password (T24)', () => {
  async function fillPassword(current: string, next: string) {
    const user = userEvent.setup()
    await openProfile()
    const card = screen.getByRole('region', { name: 'Contraseña' })
    await user.type(within(card).getByLabelText('Contraseña actual'), current)
    await user.type(within(card).getByLabelText('Contraseña nueva'), next)
    await user.click(within(card).getByRole('button', { name: 'Cambiar contraseña' }))
    return card
  }

  it('checks the fields before sending', async () => {
    mockProfile()
    const sent = vi.fn()
    server.use(http.put('/api/v1/users/me/password', sent))
    const user = userEvent.setup()
    await openProfile()
    const card = screen.getByRole('region', { name: 'Contraseña' })
    await user.click(within(card).getByRole('button', { name: 'Cambiar contraseña' }))

    expect(await within(card).findByText('Escribe tu contraseña actual.')).toBeInTheDocument()
    expect(within(card).getByText('Usa al menos 8 caracteres.')).toBeInTheDocument()

    await user.type(within(card).getByLabelText('Contraseña actual'), 'Mangateca2026!')
    await user.type(within(card).getByLabelText('Contraseña nueva'), 'Mangateca2026!')
    await user.click(within(card).getByRole('button', { name: 'Cambiar contraseña' }))
    expect(
      await within(card).findByText('La contraseña nueva debe ser distinta de la actual.'),
    ).toBeInTheDocument()
    expect(sent).not.toHaveBeenCalled()
  })

  it('signs out and goes to sign-in with the guide notice', async () => {
    mockProfile()
    const body = vi.fn()
    const loggedOut = vi.fn()
    server.use(
      http.put('/api/v1/users/me/password', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ access_token: 'new', token_type: 'Bearer', expires_in: 900 })
      }),
      http.post('/api/v1/auth/logout', () => {
        loggedOut()
        return new HttpResponse(null, { status: 204 })
      }),
    )
    await fillPassword('Mangateca2026!', 'OtraClave2026!')

    const notice = await screen.findByText('Cambiaste tu contraseña.', {}, { timeout: 3000 })
    expect(notice.closest('[role="status"]')).toHaveTextContent(
      'Cambiaste tu contraseña. Inicia sesión de nuevo con la contraseña nueva.',
    )
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(body).toHaveBeenCalledWith({
      currentPassword: 'Mangateca2026!',
      newPassword: 'OtraClave2026!',
    })
    await waitFor(() => expect(loggedOut).toHaveBeenCalled())
  })

  it('marks a wrong current password and empties it (invalid-current-password)', async () => {
    mockProfile()
    server.use(
      http.put('/api/v1/users/me/password', () =>
        problem(400, { type: 'urn:mangateca:problem:invalid-current-password' }),
      ),
    )
    const card = await fillPassword('incorrecta', 'OtraClave2026!')

    expect(
      await within(card).findByText('La contraseña actual no es correcta.'),
    ).toBeInTheDocument()
    const current = within(card).getByLabelText('Contraseña actual')
    expect(current).toHaveValue('')
    expect(current).toHaveFocus()
  })

  it('marks the new password when the API finds it equal (same-password)', async () => {
    mockProfile()
    server.use(
      http.put('/api/v1/users/me/password', () =>
        problem(400, {
          type: 'urn:mangateca:problem:same-password',
          errors: [{ field: 'newPassword', message: 'must differ' }],
        }),
      ),
    )
    const card = await fillPassword('Mangateca2026!', 'Mangateca2026?')

    expect(
      await within(card).findByText('Usa una contraseña distinta de la actual.'),
    ).toBeInTheDocument()
  })
})

describe('emails (T24)', () => {
  it('saves the restock preference with a toast', async () => {
    const calls = mockProfile({ restock: true })
    const user = userEvent.setup()
    await openProfile()
    const toggle = await screen.findByRole('switch', {
      name: /Avisarme cuando vuelva un producto de mi lista de deseos/,
    })
    await waitFor(() => expect(toggle).toBeChecked())

    await user.click(toggle)

    expect(await screen.findByText('Ya no te enviaremos esos correos.')).toBeInTheDocument()
    expect(calls.restock).toEqual([{ enabled: false }])
    expect(toggle).not.toBeChecked()
  })
})
