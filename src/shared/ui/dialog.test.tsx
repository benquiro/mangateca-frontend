import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'

import { Dialog } from './dialog'

function Harness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Abrir</button>
      {open && (
        <Dialog title="Ajustar" onCancel={() => setOpen(false)}>
          <button onClick={() => setOpen(false)}>Cerrar</button>
        </Dialog>
      )}
    </>
  )
}

describe('Dialog', () => {
  it('lets the footer buttons wrap, so a long label never pushes one out of a 320px dialog', () => {
    render(
      <Dialog title="Mensaje" onCancel={() => {}} footer={<button>Marcar como atendido</button>} />,
    )
    expect(screen.getByRole('button', { name: 'Marcar como atendido' }).parentElement).toHaveClass(
      'flex-wrap',
    )
  })

  it('gives the focus back to what opened it when it closes', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Abrir' })

    await user.click(opener)
    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('gives the focus back when it closes with Esc', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Abrir' })

    await user.click(opener)
    // As in a browser, the focus moves inside the dialog when it opens.
    screen.getByRole('button', { name: 'Cerrar' }).focus()
    screen
      .getByRole('dialog')
      .dispatchEvent(new Event('cancel', { bubbles: false, cancelable: true }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(opener).toHaveFocus()
  })

  it('keeps a tall dialog from scrolling the page behind it', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    expect(screen.getByRole('dialog')).toHaveClass('overscroll-contain')
  })
})
