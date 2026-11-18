import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { problem, renderWithApp, visitor } from '@/test/render'
import { server } from '@/test/server'

import { ExploreMenu } from './ExploreMenu'

const GENRES = {
  content: [
    { id: 'g-1', name: 'Aventura' },
    { id: 'g-2', name: 'Ciencia ficción' },
    { id: 'g-3', name: 'Clásico' },
  ],
}

beforeEach(() => {
  visitor()
  server.use(http.get('/api/v1/genres', () => HttpResponse.json(GENRES)))
})

const trigger = () => screen.getByRole('button', { name: 'Explorar' })

describe('ExploreMenu', () => {
  it('is closed until the visitor asks for it', () => {
    renderWithApp(<ExploreMenu />)

    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Novedades' })).not.toBeInTheDocument()
  })

  it('points aria-controls at the panel only while it is open', async () => {
    renderWithApp(<ExploreMenu />)
    expect(trigger()).not.toHaveAttribute('aria-controls')

    await userEvent.hover(trigger())

    expect(trigger()).toHaveAttribute('aria-controls', 'explore-menu')
    expect(document.getElementById('explore-menu')).toBeInTheDocument()
  })

  it('keeps the closed panel mounted for its exit animation, but inert and hidden from assistive tech', async () => {
    renderWithApp(<ExploreMenu />)
    const layer = () => document.getElementById('explore-menu')?.parentElement as HTMLElement

    expect(layer()).toHaveAttribute('inert')
    expect(layer()).toHaveAttribute('aria-hidden', 'true')
    expect(layer()).not.toHaveAttribute('data-open')

    await userEvent.hover(trigger())
    expect(layer()).not.toHaveAttribute('inert')
    expect(layer()).not.toHaveAttribute('aria-hidden')
    expect(layer()).toHaveAttribute('data-open', 'true')

    await userEvent.unhover(trigger())
    expect(layer()).toBeInTheDocument()
    expect(layer()).toHaveAttribute('inert')
    expect(screen.queryByRole('link', { name: 'Novedades' })).not.toBeInTheDocument()
  })

  it('opens with the mouse and closes when the pointer leaves', async () => {
    renderWithApp(<ExploreMenu />)

    await userEvent.hover(trigger())
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Novedades' })).toBeVisible()

    await userEvent.unhover(trigger())
    expect(screen.queryByRole('link', { name: 'Novedades' })).not.toBeInTheDocument()
  })

  it('opens with the keyboard on focus and closes with Escape, returning the focus to the button', async () => {
    renderWithApp(<ExploreMenu />)

    await userEvent.tab()
    expect(trigger()).toHaveFocus()
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')

    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Novedades' })).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(trigger()).toHaveFocus()
  })

  it('opens with Enter and closes when the focus leaves the menu', async () => {
    renderWithApp(
      <>
        <ExploreMenu />
        <button>Otro</button>
      </>,
    )
    trigger().focus()
    await userEvent.keyboard('{Escape}')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')

    await userEvent.keyboard('{Enter}')
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Otro' }))
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens again on keyboard focus after Escape was pressed with the focus already on the button', async () => {
    renderWithApp(
      <>
        <button>Otro</button>
        <ExploreMenu />
      </>,
    )
    // jsdom ignores `inert`, so the way back to the button must not cross the closed panel.
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Escape}')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(screen.getByRole('button', { name: 'Otro' }))
    await userEvent.tab()

    expect(trigger()).toHaveFocus()
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
  })

  it('does not undo a click on the button', async () => {
    renderWithApp(<ExploreMenu />)

    await userEvent.click(trigger())

    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
  })

  it('shows Descubrir with its five links', async () => {
    renderWithApp(<ExploreMenu />)
    await userEvent.hover(trigger())

    const discover = screen.getByText('Descubrir').parentElement as HTMLElement
    const links = within(discover).getAllByRole('link')

    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Novedades', '/catalog?sort=createdAt,desc'],
      ['Más vendidos', '/best-sellers'],
      ['Mejor valorados', '/catalog?sort=rating'],
      ['Próximos lanzamientos', '/upcoming'],
      ['Series', '/series'],
    ])
  })

  it('lists the genres of the API, each filtering the catalog, plus a link to all of them', async () => {
    renderWithApp(<ExploreMenu />)
    await userEvent.hover(trigger())

    expect(await screen.findByRole('link', { name: 'Ciencia ficción' })).toHaveAttribute(
      'href',
      '/catalog?genreId=g-2',
    )
    expect(screen.getByRole('link', { name: 'Aventura' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver todos los géneros' })).toHaveAttribute(
      'href',
      '/catalog',
    )
  })

  it('asks for at most ten genres', async () => {
    let size: string | null = null
    server.use(
      http.get('/api/v1/genres', ({ request }) => {
        size = new URL(request.url).searchParams.get('size')
        return HttpResponse.json(GENRES)
      }),
    )
    renderWithApp(<ExploreMenu />)

    await userEvent.hover(trigger())
    await screen.findByRole('link', { name: 'Aventura' })

    expect(size).toBe('10')
  })

  it('keeps the menu usable when the genres fail to load', async () => {
    server.use(http.get('/api/v1/genres', () => problem(500)))
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    renderWithApp(<ExploreMenu />)

    await userEvent.hover(trigger())

    expect(
      await screen.findByText('No pudimos cargar los géneros. Puedes verlos todos en el catálogo.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Novedades' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver todos los géneros' })).toBeVisible()
    log.mockRestore()
  })

  it('closes after choosing a link', async () => {
    renderWithApp(<ExploreMenu />)
    await userEvent.hover(trigger())

    await userEvent.click(screen.getByRole('link', { name: 'Series' }))

    expect(screen.getByTestId('location')).toHaveTextContent('/series')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })
})
