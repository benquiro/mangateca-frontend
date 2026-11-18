import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { server } from '@/test/server'
import { ADMIN, CUSTOMER, renderWithApp, signedIn, visitor } from '@/test/render'

import { AccountMenu } from './AccountMenu'

const button = () => screen.findByRole('button', { name: 'Mi cuenta' })
const panel = () => screen.getByRole('navigation', { name: 'Cuenta' })

async function openMenu() {
  const trigger = await button()
  await userEvent.click(trigger)
  return trigger
}

describe('AccountMenu', () => {
  it('is closed until the person asks for it', async () => {
    visitor()
    renderWithApp(<AccountMenu />)

    expect(await button()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).not.toBeInTheDocument()
  })

  it('offers a visitor to sign in or create an account, returning to the current page', async () => {
    visitor()
    renderWithApp(<AccountMenu />, { route: '/catalog?genre=shonen' })

    const trigger = await openMenu()

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const links = within(panel()).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual(['Iniciar sesión', 'Crear cuenta'])
    expect(links[0]).toHaveAttribute('href', '/login?redirect=%2Fcatalog%3Fgenre%3Dshonen')
    expect(links[1]).toHaveAttribute('href', '/register?redirect=%2Fcatalog%3Fgenre%3Dshonen')
  })

  it('sends a visitor on the home page to the plain sign-in page', async () => {
    visitor()
    renderWithApp(<AccountMenu />)

    await openMenu()

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/register')
  })

  it('shows a customer their name, email and account options', async () => {
    signedIn(CUSTOMER)
    renderWithApp(<AccountMenu />, { route: '/catalog' })

    await openMenu()

    expect(within(panel()).getByText('Camila Rojas')).toBeVisible()
    expect(within(panel()).getByText('camila@ejemplo.cl')).toBeVisible()
    const links = within(panel()).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Mi cuenta', '/account'],
      ['Mis pedidos', '/account/orders'],
      ['Lista de deseos', '/account/wishlist'],
    ])
    expect(within(panel()).getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Panel de administración' })).not.toBeInTheDocument()
  })

  it('adds the admin panel before sign-out for an administrator', async () => {
    signedIn(ADMIN)
    renderWithApp(<AccountMenu />)

    await openMenu()

    const options = within(panel())
      .getAllByRole('listitem')
      .map((item) => item.textContent)
    expect(options).toEqual([
      'Mi cuenta',
      'Mis pedidos',
      'Lista de deseos',
      'Panel de administración',
      'Cerrar sesión',
    ])
    expect(screen.getByRole('link', { name: 'Panel de administración' })).toHaveAttribute(
      'href',
      '/admin',
    )
  })

  it('closes with Escape and returns the focus to the button', async () => {
    visitor()
    renderWithApp(<AccountMenu />)
    const trigger = await openMenu()

    await userEvent.keyboard('{Escape}')

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes when the person presses outside it', async () => {
    visitor()
    renderWithApp(<AccountMenu />)
    const trigger = await openMenu()

    await userEvent.click(screen.getByTestId('location'))

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).not.toBeInTheDocument()
  })

  it('closes after choosing an option', async () => {
    signedIn(CUSTOMER)
    renderWithApp(<AccountMenu />)
    const trigger = await openMenu()

    await userEvent.click(screen.getByRole('link', { name: 'Mis pedidos' }))

    expect(screen.getByTestId('location')).toHaveTextContent('/account/orders')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('signs out through the session and then offers to sign in again', async () => {
    let loggedOut = 0
    signedIn(CUSTOMER)
    server.use(
      http.post('/api/v1/auth/logout', () => {
        loggedOut += 1
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithApp(<AccountMenu />)
    const trigger = await openMenu()

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    await vi.waitFor(() => expect(loggedOut).toBe(1))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    expect(await screen.findByRole('link', { name: 'Iniciar sesión' })).toBeVisible()
  })

  it('is disabled while the session is being recovered', async () => {
    server.use(
      http.post('/api/v1/auth/refresh', async () => {
        await new Promise((resolve) => setTimeout(resolve, 80))
        return new HttpResponse(null, { status: 401 })
      }),
    )
    renderWithApp(<AccountMenu />)

    expect(screen.getByRole('button', { name: 'Mi cuenta' })).toBeDisabled()
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Mi cuenta' })).toBeEnabled())
  })
})
