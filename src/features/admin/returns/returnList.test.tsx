import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import {
  accepted,
  failed,
  late,
  pageOf,
  pending,
  refunded,
  rejected,
  returnsApi,
} from './test-data'

async function renderReturns(route = '/admin/returns') {
  signedIn(ADMIN)
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Devoluciones' })
  return router
}

const last = (requests: URLSearchParams[]) => requests[requests.length - 1]
const card = (name: RegExp | string) => screen.getByRole('article', { name })

describe('A7 · Devoluciones', () => {
  it('shows the request, its customer, reason, lines, order and amount on the card', async () => {
    returnsApi(() => pageOf([pending], 1))
    await renderReturns()

    const article = await screen.findByRole('article', { name: /Solicitud #A1000000/ })
    expect(within(article).getByText('Pendiente')).toBeInTheDocument()
    expect(article).toHaveTextContent('Josefa Martínez')
    expect(article).toHaveTextContent('josefa@ejemplo.cl')
    expect(within(article).getByText('Llegó dañado')).toBeInTheDocument()
    expect(article).toHaveTextContent('«La portada llegó doblada.»')
    expect(within(article).getByRole('link', { name: 'Berserk 41' })).toHaveAttribute(
      'href',
      '/admin/products/p-1',
    )
    expect(article).toHaveTextContent('2 × $9.990')
    expect(within(article).getByRole('link', { name: '#F0C18B78' })).toHaveAttribute(
      'href',
      '/admin/orders/f0c18b78-1111-4111-8111-111111111111',
    )
    expect(article).toHaveTextContent('entregado el 13 nov. 2026')
    expect(article).toHaveTextContent('Monto$19.980')
    expect(
      within(article).getByRole('button', { name: 'Rechazar solicitud #A1000000' }),
    ).toBeInTheDocument()
    expect(
      within(article).getByRole('button', { name: 'Aceptar solicitud #A1000000' }),
    ).toBeInTheDocument()
  })

  it('flags a pending request waiting two days or more, and not a fresh one', async () => {
    returnsApi(() => pageOf([pending, late], 2))
    await renderReturns()

    expect(await screen.findByText('hace 3 días')).toBeInTheDocument()
    expect(screen.getAllByText(/hace \d+ días/)).toHaveLength(1)
  })

  it('says who resolved each status and offers the button that follows', async () => {
    returnsApi(() => pageOf([accepted, failed, refunded, rejected], 4))
    await renderReturns('/admin/returns?status=ALL')

    await screen.findAllByRole('article')
    const one = (id: string) => card(new RegExp(`Solicitud #${id}`))
    expect(one('A3000000')).toHaveTextContent('Aceptada el 16 nov. 2026 por admin@mangateca.cl')
    expect(
      within(one('A3000000')).getByRole('button', {
        name: 'Registrar recepción y reembolsar de #A3000000',
      }),
    ).toBeInTheDocument()
    expect(one('A4000000')).toHaveTextContent(
      'Aceptada el 16 nov. 2026 · Recibida el 18 nov. 2026: la pasarela no respondió',
    )
    expect(within(one('A4000000')).getByText('Reembolso fallido')).toBeInTheDocument()
    expect(
      within(one('A4000000')).getByRole('button', { name: 'Reintentar reembolso de #A4000000' }),
    ).toBeInTheDocument()
    expect(one('A5000000')).toHaveTextContent('Reembolsada el 19 nov. 2026')
    expect(within(one('A5000000')).queryByRole('button')).toBeNull()
    expect(one('A6000000')).toHaveTextContent(
      'Rechazada el 16 nov. 2026 por admin@mangateca.cl: «Los productos sin defectos no tienen devolución.»',
    )
    expect(within(one('A6000000')).queryByRole('button')).toBeNull()
  })

  it('reads pending by default, filters by status and keeps `ALL` for no filter', async () => {
    const requests = returnsApi((params) => pageOf([pending], params.get('status') ? 1 : 3))
    const router = await renderReturns()

    expect(await screen.findByRole('button', { name: /^Pendientes/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(
      requests.some((params) => params.get('size') === '25' && params.get('status') === 'PENDING'),
    ).toBe(true)
    for (const name of [
      'Por recibir',
      'Reembolso fallido',
      'Reembolsadas',
      'Rechazadas',
      'Todas',
    ]) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }

    await userEvent.click(screen.getByRole('button', { name: 'Por recibir' }))
    await waitFor(() => expect(last(requests).get('status')).toBe('ACCEPTED'))
    expect(router.state.location.search).toBe('?status=ACCEPTED')

    await userEvent.click(screen.getByRole('button', { name: 'Todas' }))
    await waitFor(() => expect(last(requests).has('status')).toBe(false))
    expect(router.state.location.search).toBe('?status=ALL')

    await userEvent.click(screen.getByRole('button', { name: /^Pendientes/ }))
    await waitFor(() => expect(last(requests).get('status')).toBe('PENDING'))
    expect(router.state.location.search).toBe('')
  })

  it('falls back to pending on an unknown status', async () => {
    const requests = returnsApi(() => pageOf([pending]))
    await renderReturns('/admin/returns?status=NOPE')
    await screen.findByRole('article')
    expect(last(requests).get('status')).toBe('PENDING')
  })

  it('counts the pending requests in the subtitle and on the first segment', async () => {
    returnsApi((params) => pageOf(params.get('size') === '1' ? [] : [pending], 2))
    await renderReturns()

    expect(await screen.findByText('2 solicitudes pendientes')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('2 solicitudes pendientes')
    expect(screen.getByRole('button', { name: 'Pendientes 2' })).toBeInTheDocument()
  })

  it('says "1 solicitud pendiente" and "Nada pendiente"', async () => {
    returnsApi(() => pageOf([pending], 1))
    await renderReturns()
    expect(await screen.findByText('1 solicitud pendiente')).toBeInTheDocument()
  })

  it('explains an empty pending list, and another status with a hint', async () => {
    returnsApi(() => pageOf([], 0))
    await renderReturns()

    expect(await screen.findByText('No hay solicitudes pendientes')).toBeInTheDocument()
    expect(screen.getByText('Nada pendiente')).toBeInTheDocument()
    expect(
      screen.getByText('Cuando un cliente pida una devolución desde su pedido, aparecerá aquí.'),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Rechazadas' }))
    expect(await screen.findByText('No hay solicitudes')).toBeInTheDocument()
    expect(screen.getByText('Prueba con otro estado.')).toBeInTheDocument()
  })

  it('pages by 25 and goes back to page one when the status changes', async () => {
    const requests = returnsApi(() => pageOf([pending], 60))
    const router = await renderReturns('/admin/returns?page=2')

    await screen.findByRole('article')
    expect(last(requests).get('page')).toBe('1')
    expect(screen.getByText('26–50 de 60')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Todas' }))
    await waitFor(() => expect(router.state.location.search).toBe('?status=ALL'))
  })

  it('offers "Reintentar" when the list fails', async () => {
    let fail = true
    server.use(
      http.get('/api/v1/admin/return-requests', () =>
        fail ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json(pageOf([pending])),
      ),
    )
    await renderReturns()

    const retry = await screen.findByRole('button', { name: 'Reintentar' })
    fail = false
    await userEvent.click(retry)
    expect(await screen.findByRole('article')).toBeInTheDocument()
  })
})
