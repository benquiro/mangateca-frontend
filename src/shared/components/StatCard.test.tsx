import { render, screen } from '@testing-library/react'

import { StatCard } from './StatCard'

describe('StatCard', () => {
  it('shows the label and the figure', () => {
    render(<StatCard label="Ventas" value="$1.234.500" />)

    expect(screen.getByText('Ventas')).toBeVisible()
    expect(screen.getByText('$1.234.500')).toBeVisible()
  })

  it('announces a rise with its percentage and what it is compared with', () => {
    render(<StatCard label="Ventas" value="$10" change={14} against="30 días anteriores" />)

    expect(screen.getByText('Sube')).toHaveClass('sr-only')
    expect(screen.getByText('14 %')).toBeVisible()
    expect(screen.getByText(/vs\. 30 días anteriores/)).toBeVisible()
    expect(screen.getByText('14 %')).toHaveClass('text-trend-up')
  })

  it('announces a fall with the absolute percentage in the down color', () => {
    render(<StatCard label="Ventas" value="$10" change={-8} against="7 días anteriores" />)

    expect(screen.getByText('Baja')).toHaveClass('sr-only')
    expect(screen.getByText('8 %')).toHaveClass('text-trend-down')
  })

  it('counts no change as a rise of 0 %', () => {
    render(<StatCard label="Ventas" value="$10" change={0} against="7 días anteriores" />)

    expect(screen.getByText('Sube')).toBeInTheDocument()
    expect(screen.getByText('0 %')).toBeVisible()
  })

  it('shows no comparison when there is nothing to compare with', () => {
    render(<StatCard label="Ventas" value="$10" change={null} against="30 días anteriores" />)

    expect(screen.queryByText(/vs\./)).not.toBeInTheDocument()
    expect(screen.queryByText('Sube')).not.toBeInTheDocument()
  })
})
