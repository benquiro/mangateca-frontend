import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { CartLine } from './CartLine'

describe('CartLine on mobile (K11, D2)', () => {
  it('puts the quantity selector and the total in the title column, below the title', () => {
    render(
      <MemoryRouter>
        <ul>
          <CartLine
            item={{ productId: 'p-1', title: 'Frieren, Vol. 11', quantity: 1, subtotal: 8990 }}
            busy={false}
            stockRefused={false}
            notify={null}
            onQuantityChange={() => undefined}
            onRemove={() => undefined}
          />
        </ul>
      </MemoryRouter>,
    )
    const body = screen
      .getByRole('heading', { name: 'Frieren, Vol. 11' })
      .closest('[data-line-body]')
    expect(body).not.toBeNull()
    const total = screen.getByText('$8.990')
    expect(body).toContainElement(total)
    expect(body).toContainElement(screen.getByRole('button', { name: /Quitar Frieren/ }))
  })
})
