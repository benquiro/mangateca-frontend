import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type { WishlistItemResponse } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

const item = (overrides: WishlistItemResponse): WishlistItemResponse => ({
  addedAt: '2026-11-10T10:00:00Z',
  available: true,
  coverUrl: undefined,
  price: 8990,
  ...overrides,
})

const DANDADAN = item({ productId: 'p-1', title: 'Dandadan 9' })
const BERSERK = item({
  productId: 'p-2',
  title: 'Berserk 41',
  price: 9990,
  offer: { salePrice: 9990, previousPrice: 11990, endsAt: '2026-12-01T00:00:00Z' },
})
const VAGABOND = item({ productId: 'p-3', title: 'Vagabond 1', available: false })
const MONSTER = item({ productId: 'p-4', title: 'Monster 1', available: false, price: undefined })

function mockWishlist(initial: WishlistItemResponse[]) {
  signedIn(CUSTOMER)
  let list = [...initial]
  const calls = { removed: [] as string[], added: [] as string[] }
  server.use(
    http.get('/api/v1/users/me/wishlist-items', () =>
      HttpResponse.json({
        content: list,
        page: { number: 0, size: 100, totalElements: list.length, totalPages: 1 },
      }),
    ),
    http.delete('/api/v1/users/me/wishlist-items/:id', ({ params }) => {
      calls.removed.push(String(params.id))
      list = list.filter((entry) => entry.productId !== params.id)
      return new HttpResponse(null, { status: 204 })
    }),
    http.put('/api/v1/users/me/wishlist-items/:id', ({ params }) => {
      calls.added.push(String(params.id))
      const back = initial.find((entry) => entry.productId === params.id)
      if (back) list = [back, ...list]
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return calls
}

async function openWishlist() {
  renderRoutes(routes, '/account/wishlist')
  await screen.findByRole('heading', { level: 1, name: 'Lista de deseos' })
}

const products = () =>
  within(screen.getByRole('list', { name: 'Productos guardados' })).getAllByRole('listitem')

describe('wishlist (T26)', () => {
  it('shows each product with its price, offer and availability, never the stock', async () => {
    mockWishlist([DANDADAN, BERSERK, VAGABOND, MONSTER])
    await openWishlist()

    await waitFor(() => expect(products()).toHaveLength(4))
    expect(screen.getByText('4 productos')).toBeInTheDocument()
    const [dandadan, berserk, vagabond, monster] = products()

    expect(dandadan).toHaveTextContent('$8.990')
    expect(within(dandadan).getByRole('button', { name: /Añadir al carrito/ })).toBeInTheDocument()

    // Like the catalog: the offer price, and the previous one struck through for readers as "Antes".
    expect(berserk).toHaveTextContent('$9.990')
    expect(berserk).toHaveTextContent('Antes $11.990')

    expect(vagabond).toHaveTextContent('Agotado')
    expect(vagabond).toHaveTextContent('Te avisaremos cuando vuelva')
    expect(within(vagabond).queryByRole('button', { name: /Añadir al carrito/ })).toBeNull()

    expect(monster).toHaveTextContent('Ya no está a la venta')
    expect(monster).not.toHaveTextContent('$')
    expect(monster).not.toHaveTextContent('Te avisaremos')

    expect(within(dandadan).getByRole('link', { name: 'Dandadan 9' })).toHaveAttribute(
      'href',
      '/products/p-1',
    )
  })

  describe('removal', () => {
    // The DELETE waits as long as the "Deshacer" toast: 5 seconds.
    beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
    afterEach(() => vi.useRealTimers())
    const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const waitOut = () => act(() => vi.advanceTimersByTime(5000))

    it('hides the product at once and undoes it in place, without asking the API', async () => {
      const calls = mockWishlist([DANDADAN, BERSERK])
      const user = setup()
      await openWishlist()
      await waitFor(() => expect(products()).toHaveLength(2))

      await user.click(
        screen.getByRole('button', { name: 'Quitar Dandadan 9 de la lista de deseos' }),
      )

      expect(products()).toHaveLength(1)
      expect(await screen.findByText('Quitaste Dandadan 9.')).toBeInTheDocument()
      expect(screen.getByText('1 producto')).toBeInTheDocument()
      expect(calls.removed).toEqual([])

      await user.click(screen.getByRole('button', { name: 'Deshacer' }))

      expect(products()).toHaveLength(2)
      expect(products()[0]).toHaveTextContent('Dandadan 9')
      await waitOut()
      expect(calls.removed).toEqual([])
      expect(calls.added).toEqual([])
    })

    it('removes it from the API once the toast is gone', async () => {
      const calls = mockWishlist([DANDADAN, BERSERK])
      const user = setup()
      await openWishlist()
      await waitFor(() => expect(products()).toHaveLength(2))

      await user.click(
        screen.getByRole('button', { name: 'Quitar Dandadan 9 de la lista de deseos' }),
      )
      await waitOut()

      await waitFor(() => expect(calls.removed).toEqual(['p-1']))
      expect(products()).toHaveLength(1)
    })

    it('also undoes a withdrawn product, which the API would not let add again', async () => {
      const calls = mockWishlist([MONSTER])
      const user = setup()
      await openWishlist()
      await waitFor(() => expect(products()).toHaveLength(1))

      await user.click(
        screen.getByRole('button', { name: 'Quitar Monster 1 de la lista de deseos' }),
      )
      await user.click(await screen.findByRole('button', { name: 'Deshacer' }))

      expect(products()).toHaveLength(1)
      await waitOut()
      expect(calls.removed).toEqual([])
    })

    it('sends a pending removal when the customer leaves the page', async () => {
      const calls = mockWishlist([DANDADAN, BERSERK])
      const user = setup()
      await openWishlist()
      await waitFor(() => expect(products()).toHaveLength(2))

      await user.click(
        screen.getByRole('button', { name: 'Quitar Dandadan 9 de la lista de deseos' }),
      )
      const menu = screen.getByRole('navigation', { name: 'Menú de la cuenta' })
      await user.click(within(menu).getByRole('link', { name: 'Resumen' }))

      await waitFor(() => expect(calls.removed).toEqual(['p-1']))
    })

    it('puts the product back when the removal fails', async () => {
      mockWishlist([DANDADAN])
      server.use(http.delete('/api/v1/users/me/wishlist-items/:id', () => problem(500)))
      const user = setup()
      await openWishlist()
      await waitFor(() => expect(products()).toHaveLength(1))

      await user.click(
        screen.getByRole('button', { name: 'Quitar Dandadan 9 de la lista de deseos' }),
      )
      await waitOut()

      await waitFor(() => expect(products()).toHaveLength(1))
    })
  })

  it('shows the empty list', async () => {
    mockWishlist([])
    await openWishlist()

    expect(await screen.findByText('Tu lista de deseos está vacía')).toBeInTheDocument()
    expect(
      screen.getByText('Toca el corazón de un producto para guardarlo aquí.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar el catálogo' })).toHaveAttribute(
      'href',
      '/catalog',
    )
  })

  it('offers to retry when the list cannot load', async () => {
    mockWishlist([])
    server.use(http.get('/api/v1/users/me/wishlist-items', () => problem(500)))
    await openWishlist()

    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })
})
