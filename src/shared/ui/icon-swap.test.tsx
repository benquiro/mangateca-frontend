import { render, screen } from '@testing-library/react'

import { IconSwap } from './icon-swap'

describe('IconSwap', () => {
  it('shows the "off" icon and hides the "on" one while inactive', () => {
    render(<IconSwap active={false} off={<span>off</span>} on={<span>on</span>} />)

    expect(screen.getByText('off').parentElement).not.toHaveAttribute('aria-hidden')
    expect(screen.getByText('on').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('swaps to the "on" icon when active', () => {
    render(<IconSwap active off={<span>off</span>} on={<span>on</span>} />)

    expect(screen.getByText('on').parentElement).not.toHaveAttribute('aria-hidden')
    expect(screen.getByText('off').parentElement).toHaveAttribute('aria-hidden', 'true')
  })
})
