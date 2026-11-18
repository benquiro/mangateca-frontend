import { render, screen } from '@testing-library/react'

import { Carousel } from './Carousel'

// jsdom does no layout: each slide is 100px wide and the row shows 250px of them.
const SLIDE = 100
const VIEWPORT = 250
const originals = {
  scrollWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth'),
  clientWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth'),
}

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.querySelectorAll('li').length * SLIDE
    },
  })
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.getAttribute('role') === 'region' ? VIEWPORT : 0
    },
  })
})

afterAll(() => {
  for (const [key, descriptor] of Object.entries(originals)) {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, key, descriptor)
    else Reflect.deleteProperty(HTMLElement.prototype, key)
  }
})

function slides(count: number) {
  return Array.from({ length: count }, (_, index) => <li key={index}>Tomo {index + 1}</li>)
}

function row(count: number, props: { resetKey?: string; dimmed?: boolean } = {}) {
  return (
    <Carousel label="Novedades" header={<h2>Novedades</h2>} {...props}>
      {slides(count)}
    </Carousel>
  )
}

describe('Carousel', () => {
  it('measures again when its slides change, so the arrows follow the new row', () => {
    const { rerender } = render(row(1))
    const next = screen.getByRole('button', { name: 'Siguientes en Novedades' })
    expect(next).toHaveAttribute('aria-disabled', 'true')

    rerender(row(6))

    expect(next).not.toHaveAttribute('aria-disabled')
  })

  it('goes back to the start when its resetKey changes, and only then', () => {
    const { rerender } = render(row(6, { resetKey: 'Todo' }))
    const region = screen.getByRole('region', { name: 'Novedades' })
    region.scrollLeft = 300

    rerender(row(6, { resetKey: 'Todo' }))
    expect(region.scrollLeft).toBe(300)

    rerender(row(6, { resetKey: 'Manga' }))
    expect(region.scrollLeft).toBe(0)
  })

  it('dims its list and marks it busy while dimmed', () => {
    const { rerender } = render(row(3))
    const list = screen.getByRole('list')
    expect(list).not.toHaveAttribute('aria-busy')
    expect(list).not.toHaveClass('opacity-40')

    rerender(row(3, { dimmed: true }))

    expect(list).toHaveAttribute('aria-busy', 'true')
    expect(list).toHaveClass('opacity-40')
  })
})
