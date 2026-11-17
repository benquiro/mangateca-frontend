import { act, render, renderHook, screen } from '@testing-library/react'

import { DEBOUNCE_MS, useDebouncedValue } from '@/shared/hooks/useDebouncedValue'

import { ResultScreen } from './ResultScreen'
import { SearchInput } from './SearchInput'

describe('ResultScreen', () => {
  it('shows eyebrow, title, description, actions and footer, and focuses the title', () => {
    render(
      <ResultScreen
        icon={<svg />}
        eyebrow="Error 404"
        title="No encontramos esta página"
        description="Revisa la dirección."
        actions={<button>Ir al inicio</button>}
        footer={<a href="/contact">Escríbenos</a>}
      />,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'No encontramos esta página' }),
    ).toHaveFocus()
    expect(screen.getByText('Error 404')).toBeVisible()
    expect(screen.getByText('Revisa la dirección.')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Ir al inicio' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Escríbenos' })).toBeVisible()
  })

  it('can leave the focus where it is', () => {
    render(<ResultScreen icon={<svg />} title="Hecho" description="Listo." focusTitle={false} />)

    expect(screen.getByRole('heading', { name: 'Hecho' })).not.toHaveFocus()
  })
})

describe('SearchInput', () => {
  it('has a hidden label that names the field', () => {
    render(<SearchInput id="q" label="Buscar productos" />)

    expect(screen.getByRole('searchbox', { name: 'Buscar productos' })).toBeVisible()
    expect(screen.getByText('Buscar productos')).toHaveClass('sr-only')
  })
})

describe('useDebouncedValue', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('uses 300 ms across the project', () => {
    expect(DEBOUNCE_MS).toBe(300)
  })

  it('applies the value only after typing pauses', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value), {
      initialProps: { value: 'n' },
    })

    rerender({ value: 'na' })
    act(() => void vi.advanceTimersByTime(200))
    rerender({ value: 'nar' })
    act(() => void vi.advanceTimersByTime(299))
    expect(result.current).toBe('n')

    act(() => void vi.advanceTimersByTime(1))
    expect(result.current).toBe('nar')
  })
})
