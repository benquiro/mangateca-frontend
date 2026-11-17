import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { PriceTag } from './PriceTag'
import { ProductBadge } from './ProductBadge'
import { WishlistHeart } from './WishlistHeart'

describe('PriceTag', () => {
  it('a plain price', () => {
    render(<PriceTag price={8990} />)
    expect(screen.getByText('$8.990')).not.toHaveClass('text-destructive')
  })

  it('an offer: new price in red, the old one struck through and read as "Antes"', () => {
    render(<PriceTag price={6990} previousPrice={8990} />)
    expect(screen.getByText('$6.990')).toHaveClass('text-destructive')
    expect(screen.getByText('$8.990')).toHaveClass('line-through')
    expect(screen.getByText('$8.990').textContent).toBe('Antes $8.990')
  })

  it('sold out: grey and struck through, and no offer is shown', () => {
    render(<PriceTag price={6990} previousPrice={8990} soldOut />)
    expect(screen.getByText('$6.990')).toHaveClass('text-muted-foreground', 'line-through')
    expect(screen.queryByText(/Antes/)).not.toBeInTheDocument()
  })
})

describe('ProductBadge', () => {
  it.each([
    ['new', 'Novedad'],
    ['sale', 'Oferta'],
    ['last-units', 'Últimas unidades'],
    ['sold-out', 'Agotado'],
    ['upcoming', 'Próximamente'],
  ] as const)('%s says %s in words', (kind, text) => {
    render(<ProductBadge kind={kind} />)
    expect(screen.getByText(text)).toBeVisible()
  })

  it('a sale can show the percentage', () => {
    render(<ProductBadge kind="sale" discountPercent={20} />)
    expect(screen.getByText('−20 %')).toBeVisible()
  })
})

describe('WishlistHeart', () => {
  it('keeps its name and tells the state with aria-pressed', async () => {
    const onToggle = vi.fn()
    const { rerender } = render(<WishlistHeart name="Frieren" saved={false} onToggle={onToggle} />)
    const button = screen.getByRole('button', { name: 'Guardar Frieren en la lista de deseos' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(button)
    expect(onToggle).toHaveBeenCalledOnce()

    rerender(<WishlistHeart name="Frieren" saved onToggle={onToggle} />)
    expect(button).toHaveAttribute('aria-pressed', 'true')
  })
})
