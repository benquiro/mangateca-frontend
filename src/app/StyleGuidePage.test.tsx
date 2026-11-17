import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { server } from '@/test/server'

import { StyleGuidePage } from './StyleGuidePage'

describe('StyleGuidePage', () => {
  it('shows the button variants of the design guide', () => {
    render(<StyleGuidePage />)

    expect(screen.getByRole('button', { name: 'Ver novedades' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Ver catálogo' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Deshabilitado' })).toBeDisabled()
  })

  it('has MSW active so tests never reach the real API', async () => {
    server.use(http.get('/api/v1/genres', () => HttpResponse.json([{ id: 1, name: 'Shonen' }])))

    const response = await fetch(new URL('/api/v1/genres', window.location.origin))

    expect(await response.json()).toEqual([{ id: 1, name: 'Shonen' }])
  })

  it('fails requests that have no handler', async () => {
    await expect(fetch(new URL('/api/v1/unmocked', window.location.origin))).rejects.toThrow()
  })
})
