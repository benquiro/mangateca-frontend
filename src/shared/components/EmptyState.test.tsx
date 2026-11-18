import { render, screen } from '@testing-library/react'
import { Search } from 'lucide-react'
import { describe, expect, it } from 'vitest'

import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('illustration variant shows the art above the title inside a card', () => {
    render(
      <EmptyState
        variant="illustration"
        illustration={<svg data-testid="art" aria-hidden="true" />}
        title="Tu carrito está vacío"
      >
        Toda gran colección empieza con un primer tomo.
      </EmptyState>,
    )
    const heading = screen.getByRole('heading', { name: 'Tu carrito está vacío' })
    const art = screen.getByTestId('art')
    expect(art.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByText(/primer tomo/)).toBeInTheDocument()
  })

  it('keeps the icon variants with an 18px icon', () => {
    const { container } = render(<EmptyState variant="page" icon={Search} title="Nada" />)
    expect(container.querySelector('svg')).toHaveClass('size-[1.125rem]')
  })
})
