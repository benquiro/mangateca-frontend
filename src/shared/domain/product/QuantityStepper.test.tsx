import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { QuantityStepper } from './QuantityStepper'

const NAME = 'Frieren, Vol. 11'

function setup(props: Partial<React.ComponentProps<typeof QuantityStepper>> = {}) {
  const onChange = vi.fn()
  const onRemove = vi.fn()
  render(
    <QuantityStepper value={2} name={NAME} onChange={onChange} onRemove={onRemove} {...props} />,
  )
  return { onChange, onRemove }
}

describe('QuantityStepper', () => {
  it('adds and removes one unit', async () => {
    const { onChange } = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Añadir una unidad' }))
    await userEvent.click(screen.getByRole('button', { name: 'Quitar una unidad' }))
    expect(onChange.mock.calls).toEqual([[3], [1]])
    expect(screen.getByRole('group', { name: `Cantidad de ${NAME}` })).toBeInTheDocument()
  })

  it('stops at the maximum without losing the focus', async () => {
    const { onChange } = setup({ value: 10 })
    const plus = screen.getByRole('button', { name: 'Añadir una unidad' })
    plus.focus()
    await userEvent.click(plus)
    expect(plus).toHaveAttribute('aria-disabled', 'true')
    expect(plus).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('in the product page `−` stops at one', async () => {
    const { onChange, onRemove } = setup({ value: 1, mode: 'detail' })
    const minus = screen.getByRole('button', { name: 'Quitar una unidad' })
    expect(minus).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(minus)
    expect(onChange).not.toHaveBeenCalled()
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('in the cart, one unit turns `−` into the trash can', async () => {
    const { onChange, onRemove } = setup({ value: 1, mode: 'cart' })
    await userEvent.click(screen.getByRole('button', { name: `Quitar ${NAME} del carrito` }))
    expect(onRemove).toHaveBeenCalledOnce()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('a line that cannot be bought only offers the trash can', async () => {
    const { onRemove } = setup({ mode: 'cart', removeOnly: true })
    expect(screen.queryByRole('button', { name: 'Añadir una unidad' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: `Quitar ${NAME} del carrito` }))
    expect(onRemove).toHaveBeenCalledOnce()
  })
})
