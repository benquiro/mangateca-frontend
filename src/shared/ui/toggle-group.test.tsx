import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ToggleGroup } from './toggle-group'

const OPTIONS = [
  { value: 'all', label: 'Todo' },
  { value: 'MANGA', label: 'Manga', count: 12 },
  { value: 'COMIC', label: 'Cómics' },
]

describe('ToggleGroup', () => {
  it('is a named group of buttons where only the current option is pressed', () => {
    render(
      <ToggleGroup
        aria-label="Filtrar por tipo"
        options={OPTIONS}
        value="MANGA"
        onValueChange={() => {}}
      />,
    )

    const group = screen.getByRole('group', { name: 'Filtrar por tipo' })
    const buttons = Array.from(group.querySelectorAll('button'))
    expect(buttons).toHaveLength(3)
    expect(buttons.every((button) => button.type === 'button')).toBe(true)
    expect(screen.getByRole('button', { name: /Manga/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Todo' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Cómics' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('shows the optional count next to its label', () => {
    render(
      <ToggleGroup aria-label="Estado" options={OPTIONS} value="all" onValueChange={() => {}} />,
    )

    expect(screen.getByRole('button', { name: 'Manga 12' })).toBeVisible()
  })

  it('reports the chosen option on click and with the keyboard', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <ToggleGroup
        aria-label="Filtrar por tipo"
        options={OPTIONS}
        value="all"
        onValueChange={onValueChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Cómics' }))
    expect(onValueChange).toHaveBeenLastCalledWith('COMIC')

    // Focus stays on the clicked option; Shift+Tab moves to the previous one.
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: /Manga/ })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('MANGA')
  })

  it('stretches its options across the width with fullWidth', () => {
    render(
      <ToggleGroup
        aria-label="Periodo"
        variant="segmented"
        fullWidth
        options={OPTIONS}
        value="all"
        onValueChange={() => {}}
      />,
    )

    expect(screen.getByRole('group', { name: 'Periodo' })).toHaveClass('w-full')
    expect(screen.getByRole('button', { name: 'Todo' })).toHaveClass('flex-1')
  })
})
