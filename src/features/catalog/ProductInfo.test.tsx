import { render, screen } from '@testing-library/react'

import { Synopsis } from './ProductInfo'

function mockHeights(scrollHeight: number, clientHeight: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(clientHeight)
}

afterEach(() => vi.restoreAllMocks())

describe('Synopsis', () => {
  it('hides "Leer más" when the text fits in 4 lines', () => {
    mockHeights(80, 80)
    render(<Synopsis text="Corta." />)

    expect(screen.queryByRole('button', { name: /Leer más/ })).toBeNull()
  })

  it('shows "Leer más" when the text is cut', () => {
    mockHeights(200, 96)
    render(<Synopsis text="Larga." />)

    expect(screen.getByRole('button', { name: /Leer más/ })).toBeVisible()
  })
})
