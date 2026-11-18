import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'

import { renderWithApp, visitor } from '@/test/render'

import { StoreHeader } from './StoreHeader'

function Harness() {
  const [count, setCount] = useState(1)
  return (
    <>
      <StoreHeader cartCount={count} />
      <button onClick={() => setCount((value) => value + 1)}>Añadir</button>
    </>
  )
}

const counter = () => screen.getByRole('link', { name: /^Carrito/ }).querySelector('span')

describe('StoreHeader', () => {
  it('replays the bump animation of the cart counter on every change', async () => {
    visitor()
    renderWithApp(<Harness />)
    const first = counter()
    expect(first).toHaveClass('motion-safe:animate-bump')
    expect(first).toHaveTextContent('1')

    await userEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    const second = counter()
    expect(second).toHaveTextContent('2')
    expect(second).toHaveClass('motion-safe:animate-bump')
    // A new element restarts the keyframe; reusing the old one would not.
    expect(second).not.toBe(first)
  })
})
