import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { server } from '@/test/server'
import { ADMIN, CUSTOMER, renderWithApp, signedIn, visitor } from '@/test/render'

import { AccountMenu } from './AccountMenu'

const button = () => screen.getByRole('button', { name: 'Mi cuenta' })
const linkNames = () => screen.getAllByRole('link').map((link) => link.textContent)

async function open() {
  await waitFor(() => expect(button()).toBeEnabled())
  await userEvent.click(button())
}

describe('AccountMenu', () => {
  it('offers a visitor to sign in or create an account', async () => {
    visitor()
    renderWithApp(<AccountMenu />)

    await open()

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/register')
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument()
  })

  it('offers a customer their account, orders, wishlist and sign out, without the admin link', async () => {
    signedIn(CUSTOMER)
    renderWithApp(<AccountMenu />)

    await waitFor(() => expect(button()).toBeEnabled())
    await userEvent.click(button())
    await screen.findByText('Camila Rojas')

    expect(screen.getByText('camila@ejemplo.cl')).toBeInTheDocument()
    expect(linkNames()).toEqual(['Mi cuenta', 'Mis pedidos', 'Lista de deseos'])
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
  })

  it('adds the link to the panel for an administrator', async () => {
    signedIn(ADMIN)
    renderWithApp(<AccountMenu />)

    await waitFor(() => expect(button()).toBeEnabled())
    await userEvent.click(button())
    await screen.findByText('Ana Admin')

    expect(linkNames()).toEqual([
      'Mi cuenta',
      'Mis pedidos',
      'Lista de deseos',
      'Panel de administración',
    ])
    expect(screen.getByRole('link', { name: 'Panel de administración' })).toHaveAttribute(
      'href',
      '/admin',
    )
  })

  it('is disabled while the session is being recovered', async () => {
    server.use(
      http.post('/api/v1/auth/refresh', async () => {
        await new Promise((resolve) => setTimeout(resolve, 80))
        return new HttpResponse(null, { status: 401 })
      }),
    )
    renderWithApp(<AccountMenu />)

    expect(button()).toBeDisabled()
    await waitFor(() => expect(button()).toBeEnabled())
  })

  it('signs out and closes the menu', async () => {
    signedIn(CUSTOMER)
    let loggedOut = false
    server.use(
      http.post('/api/v1/auth/logout', () => {
        loggedOut = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithApp(<AccountMenu />)
    await waitFor(() => expect(button()).toBeEnabled())
    await userEvent.click(button())

    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar sesión' }))

    await waitFor(() => expect(loggedOut).toBe(true))
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument()
    await open()
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeVisible()
  })

  it('closes with Escape, returning the focus to the button, and when clicking outside', async () => {
    visitor()
    renderWithApp(
      <>
        <AccountMenu />
        <p>Fuera</p>
      </>,
    )
    await open()
    expect(button()).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{Escape}')
    expect(button()).toHaveAttribute('aria-expanded', 'false')
    expect(button()).toHaveFocus()

    await userEvent.click(button())
    await userEvent.click(screen.getByText('Fuera'))
    expect(button()).toHaveAttribute('aria-expanded', 'false')
  })
})
