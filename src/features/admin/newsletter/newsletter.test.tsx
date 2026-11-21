import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import { adminCounters } from '@/test/admin'
import { ADMIN, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const ana = {
  id: 's-1',
  email: 'ana@mail.cl',
  status: 'ACTIVE',
  createdAt: '2026-11-16T10:00:00',
  confirmedAt: '2026-11-16T10:05:00',
  unsubscribedAt: null,
}
const tomas = {
  id: 's-2',
  email: 'tomas.h@mail.cl',
  status: 'UNSUBSCRIBED',
  createdAt: '2026-11-14T09:00:00',
  confirmedAt: '2026-11-14T09:02:00',
  unsubscribedAt: '2026-11-15T12:00:00',
}
const vale = {
  id: 's-3',
  email: 'vale@outlook.com',
  status: 'PENDING',
  createdAt: '2026-11-17T08:00:00',
  confirmedAt: null,
  unsubscribedAt: null,
}
const ALL = [vale, ana, tomas]
const SUMMARY = { activeCount: 3412, signupsLast30Days: 187, unsubscribesLast30Days: 24 }
const CSV = 'email,confirmedAt,createdAt\nana@mail.cl,2026-11-16T10:05:00,2026-11-16T10:00:00\n'

function pageOf(content: unknown[], totalElements = content.length) {
  return { content, page: { number: 0, size: 20, totalElements, totalPages: 1 } }
}

/** `GET /admin/newsletter-subscriptions` filters by `status` and `q` like the API; the requests are kept. */
function newsletterApi(summary: object = SUMMARY) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/v1/admin/newsletter-subscriptions/summary', () => HttpResponse.json(summary)),
    http.get('/api/v1/admin/newsletter-subscriptions/export', () => {
      return new HttpResponse(CSV, { headers: { 'Content-Type': 'text/csv' } })
    }),
    http.get('/api/v1/admin/newsletter-subscriptions', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      const status = params.get('status')
      const q = params.get('q')
      return HttpResponse.json(
        pageOf(ALL.filter((s) => (!status || s.status === status) && (!q || s.email.includes(q)))),
      )
    }),
  )
  return requests
}

async function renderNewsletter(route = '/admin/newsletter') {
  signedIn(ADMIN)
  adminCounters()
  const router = renderRoutes(routes, route)
  await screen.findByRole('heading', { level: 1, name: 'Boletín' })
  return router
}

/** jsdom's Blob has no `text()`; its FileReader does read it. */
const readText = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.readAsText(blob)
  })

const last = (requests: URLSearchParams[]) => requests[requests.length - 1]

describe('A15 · Boletín', () => {
  it('shows the three figures of the summary', async () => {
    newsletterApi()
    await renderNewsletter()

    const summary = await screen.findByRole('region', { name: 'Resumen' })
    await waitFor(() => expect(within(summary).getByText('3.412')).toBeInTheDocument())
    expect(within(summary).getByText('Suscriptores activos')).toBeInTheDocument()
    expect(within(summary).getByText('187')).toBeInTheDocument()
    expect(within(summary).getByText('Altas en los últimos 30 días')).toBeInTheDocument()
    expect(within(summary).getByText('24')).toBeInTheDocument()
    expect(within(summary).getByText('Bajas en los últimos 30 días')).toBeInTheDocument()
  })

  it('lists the active subscribers by default, with status, sign-up and unsubscribe dates', async () => {
    const requests = newsletterApi()
    await renderNewsletter()

    const table = await screen.findByRole('region', { name: 'Suscripciones' })
    expect(requests[0].get('status')).toBe('ACTIVE')
    expect(requests[0].get('size')).toBe('20')
    expect(await within(table).findByText('ana@mail.cl')).toBeInTheDocument()
    expect(within(table).getByText('Suscrito')).toBeInTheDocument()
    expect(within(table).getByText('16 nov. 2026')).toBeInTheDocument()
    expect(within(table).queryByText('tomas.h@mail.cl')).not.toBeInTheDocument()
    // No row has an action: unsubscribing is up to each person.
    expect(within(screen.getAllByRole('rowgroup')[1]).queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows the unsubscribed with their date, and everyone, with the unconfirmed ones marked', async () => {
    const requests = newsletterApi()
    const router = await renderNewsletter()

    await userEvent.click(screen.getByRole('button', { name: 'Bajas' }))
    const table = await screen.findByRole('region', { name: 'Suscripciones' })
    expect(await within(table).findByText('Dado de baja')).toBeInTheDocument()
    expect(within(table).getByText('15 nov. 2026')).toBeInTheDocument()
    expect(last(requests).get('status')).toBe('UNSUBSCRIBED')
    expect(router.state.location.search).toBe('?status=UNSUBSCRIBED')

    await userEvent.click(screen.getByRole('button', { name: 'Todos' }))
    expect(await within(table).findByText('Sin confirmar')).toBeInTheDocument()
    expect(last(requests).has('status')).toBe(false)

    await userEvent.click(screen.getByRole('button', { name: 'Activos' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('searches by e-mail from the URL, after a pause, and goes back to page one', async () => {
    const requests = newsletterApi()
    const router = await renderNewsletter('/admin/newsletter?page=2')

    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar por correo' }), 'ana')

    await waitFor(() => expect(router.state.location.search).toBe('?q=ana'))
    await waitFor(() => expect(last(requests).get('q')).toBe('ana'))
    expect(last(requests).has('page')).toBe(false)
    expect(await screen.findByText('ana@mail.cl')).toBeInTheDocument()
  })

  it('announces how many subscriptions match', async () => {
    newsletterApi()
    await renderNewsletter()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 suscripción'))

    await userEvent.click(screen.getByRole('button', { name: 'Todos' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('3 suscripciones'))
  })

  it('says the e-mail was deleted for someone who unsubscribed, instead of a bare dash', async () => {
    newsletterApi()
    server.use(
      http.get('/api/v1/admin/newsletter-subscriptions', () =>
        HttpResponse.json(pageOf([{ ...tomas, email: null }])),
      ),
    )
    await renderNewsletter('/admin/newsletter?status=UNSUBSCRIBED')
    expect(await screen.findByText('Correo eliminado')).toBeInTheDocument()
  })

  it('moves the focus to the title when the search is cleared', async () => {
    newsletterApi()
    await renderNewsletter('/admin/newsletter?q=zzz')
    await userEvent.click(await screen.findByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Boletín' })).toHaveFocus(),
    )
  })

  it('offers "Limpiar filtros" through the empty result of a search', async () => {
    newsletterApi()
    await renderNewsletter('/admin/newsletter?q=zzz')

    expect(await screen.findByRole('heading', { name: 'Ningún correo coincide' })).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(await screen.findByText('ana@mail.cl')).toBeInTheDocument()
  })

  it('shows the empty state and disables the export when there are no subscribers', async () => {
    server.use(
      http.get('/api/v1/admin/newsletter-subscriptions/summary', () =>
        HttpResponse.json({ activeCount: 0, signupsLast30Days: 0, unsubscribesLast30Days: 0 }),
      ),
      http.get('/api/v1/admin/newsletter-subscriptions', () => HttpResponse.json(pageOf([]))),
    )
    await renderNewsletter()

    expect(await screen.findByRole('heading', { name: 'Aún no hay suscriptores' })).toBeVisible()
    expect(
      screen.getByText('Las personas que se suscriban desde la tienda aparecerán aquí.'),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Exportar activos (CSV)' })).toBeDisabled(),
    )
  })

  it('downloads the CSV of /export as newsletter-subscriptions.csv', async () => {
    newsletterApi()
    const blobs: Blob[] = []
    URL.createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob)
      return 'blob:csv'
    })
    URL.revokeObjectURL = vi.fn()
    const downloads: string[] = []
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloads.push(`${this.download} ${this.href}`)
    })
    await renderNewsletter()

    const button = screen.getByRole('button', { name: 'Exportar activos (CSV)' })
    await waitFor(() => expect(button).toBeEnabled())
    await userEvent.click(button)

    await waitFor(() => expect(downloads).toEqual(['newsletter-subscriptions.csv blob:csv']))
    expect(await readText(blobs[0])).toBe(CSV)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:csv')
    click.mockRestore()
  })

  it('tells the person when the export fails', async () => {
    newsletterApi()
    server.use(http.get('/api/v1/admin/newsletter-subscriptions/export', () => problem(500)))
    await renderNewsletter()

    const button = screen.getByRole('button', { name: 'Exportar activos (CSV)' })
    await waitFor(() => expect(button).toBeEnabled())
    await userEvent.click(button)

    expect(await screen.findByRole('alert')).toBeVisible()
    expect(button).toBeEnabled()
  })

  it('shows the load error with "Reintentar"', async () => {
    newsletterApi()
    let calls = 0
    server.use(
      http.get('/api/v1/admin/newsletter-subscriptions', () => {
        calls += 1
        return calls === 1 ? problem(500) : HttpResponse.json(pageOf([ana]))
      }),
    )
    await renderNewsletter()
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('ana@mail.cl')).toBeInTheDocument()
  })
})
