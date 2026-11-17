import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { server } from '@/test/server'
import { renderWithApp, visitor } from '@/test/render'

import { SearchBox } from './SearchBox'

const SUGGESTIONS = {
  titles: [
    { id: 't-1', title: 'Naruto, Vol. 1', coverUrl: 'https://img.test/naruto.jpg' },
    { id: 't-2', title: 'Naruto, Vol. 2' },
  ],
  authors: [{ id: 'a-1', name: 'Masashi Kishimoto' }],
  series: [{ id: 's-1', name: 'Naruto' }],
}

let requests: string[] = []

beforeEach(() => {
  visitor()
  requests = []
  server.use(
    http.get('/api/v1/search-suggestions', ({ request }) => {
      requests.push(new URL(request.url).searchParams.get('q') ?? '')
      return HttpResponse.json(SUGGESTIONS)
    }),
  )
})

const input = () => screen.getByRole('combobox', { name: 'Buscar en Mangateca' })

describe('SearchBox', () => {
  it('asks for suggestions once typing pauses, not on every keystroke', async () => {
    renderWithApp(<SearchBox />)

    await userEvent.type(input(), 'naru')

    expect(requests).toEqual([])
    await screen.findByRole('listbox')
    expect(requests).toEqual(['naru'])
  })

  it('shows titles, authors and series, each in its own group', async () => {
    renderWithApp(<SearchBox />)

    await userEvent.type(input(), 'naruto')

    const list = await screen.findByRole('listbox', { name: 'Sugerencias de búsqueda' })
    expect(screen.getByRole('group', { name: 'Títulos' })).toContainElement(
      screen.getByRole('option', { name: 'Naruto, Vol. 1' }),
    )
    expect(screen.getByRole('group', { name: 'Autores' })).toContainElement(
      screen.getByRole('option', { name: 'Masashi Kishimoto' }),
    )
    expect(screen.getByRole('group', { name: 'Series' })).toContainElement(
      screen.getByRole('option', { name: 'Naruto' }),
    )
    expect(list.querySelectorAll('[role=option]')).toHaveLength(4)
    expect(input()).toHaveAttribute('aria-expanded', 'true')
  })

  it('does not ask for suggestions with fewer than two characters', async () => {
    renderWithApp(<SearchBox />)

    await userEvent.type(input(), 'n')
    await new Promise((resolve) => setTimeout(resolve, 400))

    expect(requests).toEqual([])
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('moves through the suggestions with the arrows and opens the chosen one with Enter', async () => {
    renderWithApp(<SearchBox />)
    await userEvent.type(input(), 'naruto')
    await screen.findByRole('listbox')

    await userEvent.keyboard('{ArrowDown}{ArrowDown}')

    expect(screen.getByRole('option', { name: 'Naruto, Vol. 2' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(input()).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: 'Naruto, Vol. 2' }).id,
    )

    await userEvent.keyboard('{Enter}')

    expect(screen.getByTestId('location')).toHaveTextContent('/products/t-2')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('wraps around with the arrows, passing through "nothing chosen"', async () => {
    renderWithApp(<SearchBox />)
    await userEvent.type(input(), 'naruto')
    await screen.findByRole('listbox')

    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByRole('option', { name: 'Naruto' })).toHaveAttribute('aria-selected', 'true')

    await userEvent.keyboard('{ArrowDown}')
    expect(input()).not.toHaveAttribute('aria-activedescendant')
  })

  it('opens authors and series on their own pages', async () => {
    renderWithApp(<SearchBox />)
    await userEvent.type(input(), 'naruto')

    await userEvent.click(await screen.findByRole('option', { name: 'Masashi Kishimoto' }))

    expect(screen.getByTestId('location')).toHaveTextContent('/authors/a-1')
  })

  it('goes to /search?q= when sent without choosing a suggestion', async () => {
    renderWithApp(<SearchBox />)
    await userEvent.type(input(), 'one piece & más{Enter}')

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/search?q=one+piece+%26+m%C3%A1s'),
    )
  })

  it('does not search an empty field', async () => {
    renderWithApp(<SearchBox />)

    await userEvent.type(input(), '   {Enter}')

    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/)
  })

  it('closes the list with Escape and clears the field with a second Escape', async () => {
    renderWithApp(<SearchBox />)
    await userEvent.type(input(), 'naruto')
    await screen.findByRole('listbox')

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(input()).toHaveValue('naruto')

    await userEvent.keyboard('{Escape}')
    expect(input()).toHaveValue('')
  })

  it('tells the visitor when there are no suggestions and keeps Enter working', async () => {
    server.use(
      http.get('/api/v1/search-suggestions', () =>
        HttpResponse.json({ titles: [], authors: [], series: [] }),
      ),
    )
    renderWithApp(<SearchBox />)

    await userEvent.type(input(), 'zzzz')

    expect(
      await screen.findByText('No encontramos sugerencias. Pulsa Intro para buscar «zzzz».'),
    ).toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByTestId('location')).toHaveTextContent('/search?q=zzzz')
  })

  it('stays quiet when suggestions fail, so searching with Enter still works', async () => {
    server.use(http.get('/api/v1/search-suggestions', () => HttpResponse.error()))
    renderWithApp(<SearchBox />)

    await userEvent.type(input(), 'naruto')
    await new Promise((resolve) => setTimeout(resolve, 500))

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByTestId('location')).toHaveTextContent('/search?q=naruto')
  })
})
