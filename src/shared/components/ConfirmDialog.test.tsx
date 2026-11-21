import { render, screen } from '@testing-library/react'

import { ConfirmDialog } from './ConfirmDialog'

const props = {
  title: '¿Eliminar?',
  description: 'No se puede deshacer.',
  confirmLabel: 'Eliminar',
  busyLabel: 'Eliminando…',
  busy: false,
  onConfirm: () => {},
  onClose: () => {},
}

describe('ConfirmDialog', () => {
  it('opens with the focus on "Volver"', () => {
    render(<ConfirmDialog {...props} />)
    expect(screen.getByRole('button', { name: 'Volver' })).toHaveFocus()
  })

  it('gives the focus back to "Volver" when the action fails', () => {
    const { rerender } = render(<ConfirmDialog {...props} busy />)
    // The busy button is disabled, so the focus has gone to the page.
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(screen.getByRole('button', { name: 'Volver' })).not.toHaveFocus()

    rerender(<ConfirmDialog {...props} error="No se pudo eliminar." />)

    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo eliminar.')
    expect(screen.getByRole('button', { name: 'Volver' })).toHaveFocus()
  })
})
