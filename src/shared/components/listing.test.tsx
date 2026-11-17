import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { Pagination } from './Pagination'
import { EmptyState } from './EmptyState'
import { ResultCount } from './ResultCount'
import { ClearFiltersButton } from './ClearFiltersButton'
import { AppliedFilterTag } from './AppliedFilterTag'
import { SortSelect } from './SortSelect'
import { PageHeader } from './PageHeader'

describe('Pagination', () => {
  it('is not drawn with a single page', () => {
    render(<Pagination page={1} pages={1} onChange={() => undefined} />)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('shows first, last and the neighbours of the current page, with an ellipsis for the gap', () => {
    render(<Pagination page={10} pages={50} onChange={() => undefined} />)
    const names = screen.getAllByRole('button').map((button) => button.textContent)
    expect(names).toEqual(['Anterior', '1', '9', '10', '11', '50', 'Siguiente'])
    expect(screen.getByRole('button', { name: 'Página 10' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getAllByText('…')).toHaveLength(2)
  })

  it('writes four-digit pages with a thousands dot', () => {
    render(<Pagination page={1} pages={1200} onChange={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Página 1200' })).toHaveTextContent('1.200')
  })

  it('moves with the numbers and with Anterior / Siguiente, which stop at the ends', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<Pagination page={1} pages={3} onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await userEvent.click(screen.getByRole('button', { name: 'Página 3' }))
    expect(onChange.mock.calls).toEqual([[2], [3]])

    rerender(<Pagination page={3} pages={3} onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })
})

describe('EmptyState', () => {
  it('card: icon, title, sentence and one action', () => {
    render(
      <EmptyState title="No hay títulos" action={<button type="button">Quitar filtros</button>}>
        Prueba con otros filtros.
      </EmptyState>,
    )
    expect(screen.getByRole('heading', { name: 'No hay títulos' })).toBeVisible()
    expect(screen.getByText('Prueba con otros filtros.')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Quitar filtros' })).toBeVisible()
  })

  it('inline is only text, without a heading', () => {
    render(
      <EmptyState variant="inline" title="Sin reseñas todavía.">
        Sé el primero.
      </EmptyState>,
    )
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.getByText('Sin reseñas todavía.')).toBeVisible()
  })
})

describe('ResultCount', () => {
  it.each([
    [undefined, ''],
    [0, 'Sin resultados'],
    [1, '1 título'],
    [3214, '3.214 títulos'],
  ])('%s → %j', (total, text) => {
    const { container } = render(<ResultCount total={total} />)
    expect(container.firstChild).toHaveTextContent(text)
    expect(container.firstChild).toHaveAttribute('aria-live', 'polite')
  })
})

describe('filter controls', () => {
  it('"Quitar filtros" is invisible and unreachable without active filters', () => {
    const { rerender } = render(<ClearFiltersButton active={false} onClick={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Quitar filtros', hidden: true })).toBeDisabled()
    rerender(<ClearFiltersButton active onClick={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Quitar filtros' })).toBeEnabled()
  })

  it('an applied tag names what it removes', async () => {
    const onRemove = vi.fn()
    render(<AppliedFilterTag label="Fantasía" onRemove={onRemove} />)
    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtro Fantasía' }))
    expect(onRemove).toHaveBeenCalledOnce()
  })

  it('the sort select has a visible label and reports the new value', async () => {
    const onChange = vi.fn()
    render(
      <SortSelect
        value="a"
        options={[
          { value: 'a', label: 'Uno' },
          { value: 'b', label: 'Dos' },
        ]}
        onChange={onChange}
      />,
    )
    await userEvent.selectOptions(screen.getByLabelText('Ordenar por'), 'b')
    expect(onChange).toHaveBeenCalledWith('b')
  })
})

describe('PageHeader', () => {
  it('has the breadcrumb, the h1 and the subtitle', () => {
    render(
      <MemoryRouter>
        <PageHeader
          breadcrumb={[{ label: 'Inicio', to: '/' }, { label: 'Ofertas' }]}
          title="Ofertas"
          subtitle="Rebajas."
        />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Ofertas' })).toBeVisible()
    expect(screen.getByText('Ofertas', { selector: '[aria-current="page"]' })).toBeVisible()
    expect(screen.getByText('Rebajas.')).toBeVisible()
  })
})
