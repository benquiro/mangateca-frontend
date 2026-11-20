import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { WaitingFlag } from './WaitingFlag'

const NOW = Date.parse('2026-11-20T12:00:00Z')
const DAY = 24 * 3_600_000
const ago = (ms: number) => new Date(NOW - ms).toISOString()

describe('WaitingFlag', () => {
  it('reads in lowercase after text of the same sentence when asked to', () => {
    render(<WaitingFlag since={ago(3 * DAY)} lowercase now={NOW} />)
    expect(screen.getByText('hace 3 días')).toBeInTheDocument()
  })

  it('is late after more than one day by default', () => {
    const { container } = render(<WaitingFlag since={ago(DAY + 1000)} label="Pagado" now={NOW} />)
    expect(screen.getByText('Pagado hace 1 día')).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('stays plain under the default limit', () => {
    const { container } = render(<WaitingFlag since={ago(DAY / 2)} label="Pagado" now={NOW} />)
    expect(screen.getByText('Pagado hace 12 h')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeNull()
  })

  it('uses `lateAfter` as the limit and hides a `lateOnly` flag until then', () => {
    const { container, rerender } = render(
      <WaitingFlag since={ago(DAY + 1000)} lateOnly lateAfter={2 * DAY} now={NOW} />,
    )
    expect(container).toBeEmptyDOMElement()
    rerender(<WaitingFlag since={ago(2 * DAY + 1000)} lateOnly lateAfter={2 * DAY} now={NOW} />)
    expect(screen.getByText('Hace 2 días')).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeNull()
  })
})
