import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { routes } from '@/app/routes'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { accepted, failed, pageOf, pending, returnsApi } from './test-data'
import { useReturnActions } from './useReturnActions'

const code = (type: string) => ({ type: `urn:mangateca:problem:${type}` })

/** The returns screen with `rows` listed; the PUT calls are kept to check what was sent. */
async function renderReturns(rows: object[] = [pending]) {
  const requests = returnsApi(() => pageOf(rows))
  const calls = { status: [] as unknown[], receipt: [] as string[] }
  server.use(
    http.put('/api/v1/admin/return-requests/:id/status', async ({ request }) => {
      calls.status.push(await request.json())
      return HttpResponse.json({ ...pending, status: 'ACCEPTED' })
    }),
    http.put('/api/v1/admin/return-requests/:id/receipt', ({ params }) => {
      calls.receipt.push(String(params.id))
      return HttpResponse.json({ ...accepted, status: 'REFUNDED' })
    }),
  )
  signedIn(ADMIN)
  renderRoutes(routes, '/admin/returns?status=ALL')
  await screen.findByRole('heading', { level: 1, name: 'Devoluciones' })
  await screen.findAllByRole('article')
  return { requests, calls }
}

// The card's buttons carry the request: "Aceptar solicitud #A1000000".
const open = (name: string) =>
  userEvent.click(screen.getByRole('button', { name: new RegExp(`^${name}`) }))
const dialog = () => screen.getByRole('dialog')

describe('A7 · Acciones de devolución', () => {
  describe('Aceptar', () => {
    it('sends the note, closes, announces it, reads the lists again and puts the focus on the title', async () => {
      const { requests, calls } = await renderReturns()
      const before = requests.length
      await open('Aceptar')

      const form = within(dialog())
      expect(form.getByText('¿Aceptar la solicitud #A1000000?')).toBeInTheDocument()
      expect(
        form.getByText('El cliente ve en su pedido que la solicitud fue aceptada y le avisamos por correo.'),
      ).toBeInTheDocument()
      await userEvent.type(
        form.getByRole('textbox', { name: 'Nota para el cliente (opcional)' }),
        '  Te enviamos el tomo correcto ',
      )
      await userEvent.click(form.getByRole('button', { name: 'Aceptar' }))

      expect(await screen.findByText('Solicitud #A1000000 aceptada')).toBeInTheDocument()
      expect(calls.status).toEqual([
        { status: 'ACCEPTED', comment: 'Te enviamos el tomo correcto' },
      ])
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      await waitFor(() => expect(requests.length).toBeGreaterThan(before))
      await waitFor(() =>
        expect(screen.getByRole('heading', { level: 1, name: 'Devoluciones' })).toHaveFocus(),
      )
    })

    it('sends no comment when the note is empty', async () => {
      const { calls } = await renderReturns()
      await open('Aceptar')
      await userEvent.click(within(dialog()).getByRole('button', { name: 'Aceptar' }))

      expect(await screen.findByText('Solicitud #A1000000 aceptada')).toBeInTheDocument()
      expect(calls.status).toEqual([{ status: 'ACCEPTED' }])
    })

    it('closes with "Volver" and sends nothing', async () => {
      const { calls } = await renderReturns()
      await open('Aceptar')
      await userEvent.click(within(dialog()).getByRole('button', { name: 'Volver' }))

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(calls.status).toHaveLength(0)
    })
  })

  describe('Rechazar', () => {
    it('asks for the reason before sending anything', async () => {
      const { calls } = await renderReturns()
      await open('Rechazar')

      const form = within(dialog())
      expect(form.getByText('Rechazar la solicitud #A1000000')).toBeInTheDocument()
      expect(form.getByText('El cliente ve este motivo en su pedido y le avisamos por correo.')).toBeInTheDocument()
      await userEvent.type(form.getByRole('textbox', { name: 'Motivo del rechazo' }), '   ')
      await userEvent.click(form.getByRole('button', { name: 'Rechazar solicitud' }))

      expect(await form.findByText('Escribe el motivo del rechazo.')).toBeInTheDocument()
      expect(form.getByRole('textbox', { name: 'Motivo del rechazo' })).toHaveFocus()
      expect(calls.status).toHaveLength(0)
    })

    it('sends the reason, closes and announces it', async () => {
      const { calls } = await renderReturns()
      await open('Rechazar')

      const form = within(dialog())
      await userEvent.type(
        form.getByRole('textbox', { name: 'Motivo del rechazo' }),
        ' Sin daños visibles ',
      )
      await userEvent.click(form.getByRole('button', { name: 'Rechazar solicitud' }))

      expect(await screen.findByText('Solicitud #A1000000 rechazada')).toBeInTheDocument()
      expect(calls.status).toEqual([{ status: 'REJECTED', comment: 'Sin daños visibles' }])
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    })

    it('puts the API message about the comment under its field', async () => {
      await renderReturns()
      server.use(
        http.put('/api/v1/admin/return-requests/:id/status', () =>
          problem(400, {
            ...code('validation-failed'),
            errors: [{ field: 'comment', message: 'el motivo es obligatorio' }],
          }),
        ),
      )
      await open('Rechazar')
      const form = within(dialog())
      await userEvent.type(form.getByRole('textbox', { name: 'Motivo del rechazo' }), 'Nada')
      await userEvent.click(form.getByRole('button', { name: 'Rechazar solicitud' }))

      expect(await form.findByText('El motivo es obligatorio.')).toBeInTheDocument()
      expect(form.getByRole('textbox', { name: 'Motivo del rechazo' })).toHaveFocus()
    })

    it('shows a 400 about anything else as the dialog error', async () => {
      await renderReturns()
      server.use(
        http.put('/api/v1/admin/return-requests/:id/status', () =>
          problem(400, {
            ...code('validation-failed'),
            errors: [{ field: 'status', message: 'estado no válido' }],
          }),
        ),
      )
      await open('Aceptar')
      await userEvent.click(within(dialog()).getByRole('button', { name: 'Aceptar' }))

      expect(await within(dialog()).findByRole('alert')).toBeInTheDocument()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })

  describe('Registrar recepción y reembolsar', () => {
    it('refunds, closes, announces it and reads the lists again', async () => {
      const { requests, calls } = await renderReturns([accepted])
      const before = requests.length
      await open('Registrar recepción y reembolsar')

      const form = within(dialog())
      expect(form.getByText('¿Registrar la recepción de #A3000000?')).toBeInTheDocument()
      expect(
        form.getByText(
          'Reembolsamos $19.980 al cliente por la pasarela de pago y devolvemos las unidades al stock. Le avisamos por correo.',
        ),
      ).toBeInTheDocument()
      await userEvent.click(form.getByRole('button', { name: 'Reembolsar' }))

      expect(await screen.findByText('Solicitud #A3000000 reembolsada')).toBeInTheDocument()
      expect(calls.receipt).toEqual([accepted.id])
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    })

    it('retries a failed refund with the same dialog', async () => {
      const { calls } = await renderReturns([failed])
      await open('Reintentar reembolso')
      await userEvent.click(within(dialog()).getByRole('button', { name: 'Reembolsar' }))

      expect(await screen.findByText('Solicitud #A4000000 reembolsada')).toBeInTheDocument()
      expect(calls.receipt).toEqual([failed.id])
    })
  })

  describe('when the API refuses', () => {
    it('409 return-request-state: says so inside the dialog and reads the list again', async () => {
      const { requests } = await renderReturns()
      server.use(
        http.put('/api/v1/admin/return-requests/:id/status', () =>
          problem(409, code('return-request-state')),
        ),
      )
      const before = requests.length
      await open('Aceptar')
      await userEvent.click(within(dialog()).getByRole('button', { name: 'Aceptar' }))

      expect(
        await within(dialog()).findByText(
          'Esta solicitud cambió de estado. Actualizamos los datos.',
        ),
      ).toBeInTheDocument()
      await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    })

    it('502 refund-failed: says so inside the dialog and reads the list again', async () => {
      const { requests } = await renderReturns([accepted])
      server.use(
        http.put('/api/v1/admin/return-requests/:id/receipt', () =>
          problem(502, code('refund-failed')),
        ),
      )
      const before = requests.length
      await open('Registrar recepción y reembolsar')
      await userEvent.click(within(dialog()).getByRole('button', { name: 'Reembolsar' }))

      expect(
        await within(dialog()).findByText(
          'La pasarela no pudo hacer el reembolso. La solicitud quedó con reembolso fallido; puedes reintentarlo.',
        ),
      ).toBeInTheDocument()
      await waitFor(() => expect(requests.length).toBeGreaterThan(before))
    })
  })
})

describe('useReturnActions', () => {
  it('after a refund, also refreshes the stock screens of each product and the order', async () => {
    server.use(
      http.put('/api/v1/admin/return-requests/:id/receipt', () =>
        HttpResponse.json({ ...accepted, status: 'REFUNDED' }),
      ),
    )
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(() => useReturnActions(), { wrapper })

    await result.current.receive(accepted)

    const keys = invalidate.mock.calls.map(([filters]) => (filters?.queryKey as string[])[0])
    expect(keys).toEqual(
      expect.arrayContaining([
        '/api/v1/admin/return-requests',
        '/api/v1/admin/stock-levels',
        '/api/v1/admin/reports/low-stock-products',
        '/api/v1/admin/products',
        '/api/v1/admin/products/p-1/stock',
        '/api/v1/admin/products/p-1/stock-movements',
        `/api/v1/admin/orders/${accepted.orderId}`,
      ]),
    )
  })

  it('does not touch the stock when the refund fails', async () => {
    server.use(
      http.put('/api/v1/admin/return-requests/:id/receipt', () =>
        problem(502, code('refund-failed')),
      ),
    )
    const client = new QueryClient()
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(() => useReturnActions(), { wrapper })

    await expect(result.current.receive(accepted)).rejects.toBeTruthy()

    const keys = invalidate.mock.calls.map(([filters]) => (filters?.queryKey as string[])[0])
    expect(keys).toEqual(['/api/v1/admin/return-requests'])
  })
})
