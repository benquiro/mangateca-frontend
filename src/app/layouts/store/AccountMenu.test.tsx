import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { server } from '@/test/server'
import { ADMIN, CUSTOMER, renderWithApp, signedIn, visitor } from '@/test/render'

import { AccountMenu } from './AccountMenu'

const link = () => screen.findByRole('link', { name: 'Mi cuenta' })

describe('AccountMenu', () => {
  it('links a visitor straight to the sign-in page, with no menu', async () => {
    visitor()
    renderWithApp(<AccountMenu />)

    expect(await link()).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('makes the sign-in return to the page the visitor is on', async () => {
    visitor()
    renderWithApp(<AccountMenu />, { route: '/catalog?genre=shonen' })

    expect(await link()).toHaveAttribute('href', '/login?redirect=%2Fcatalog%3Fgenre%3Dshonen')
  })

  it.each([
    ['a customer', CUSTOMER],
    ['an administrator', ADMIN],
  ])('links %s straight to their account, with no menu', async (_name, user) => {
    signedIn(user)
    renderWithApp(<AccountMenu />, { route: '/catalog' })

    expect(await link()).toHaveAttribute('href', '/account')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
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
    expect(await link()).toBeVisible()
  })
})
