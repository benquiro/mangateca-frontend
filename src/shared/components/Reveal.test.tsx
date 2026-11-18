import { act, render, screen } from '@testing-library/react'

import { Reveal } from './Reveal'

afterEach(() => vi.unstubAllGlobals())

describe('Reveal', () => {
  it('stays hidden until it scrolls into view, then shows once', () => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => undefined
    const disconnect = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: typeof notify) {
          notify = callback
        }
        observe = vi.fn()
        disconnect = disconnect
      },
    )
    render(
      <Reveal>
        <p>Novedades</p>
      </Reveal>,
    )
    const wrapper = screen.getByText('Novedades').parentElement
    expect(wrapper).not.toHaveAttribute('data-in')

    act(() => notify([{ isIntersecting: false }]))
    expect(wrapper).not.toHaveAttribute('data-in')

    act(() => notify([{ isIntersecting: true }]))
    expect(wrapper).toHaveAttribute('data-in')
    expect(disconnect).toHaveBeenCalled()
  })

  it('shows the content at once where IntersectionObserver does not exist', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(
      <Reveal>
        <p>Novedades</p>
      </Reveal>,
    )
    expect(screen.getByText('Novedades').parentElement).toHaveAttribute('data-in')
  })
})
