import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Checkbox, Radio } from './choice'
import { Collapsible } from './collapsible'
import { Select } from './select'
import { Switch } from './switch'

describe('Switch', () => {
  it('is a switch with its state, and the whole label toggles it', async () => {
    const onChange = vi.fn()
    render(<Switch label="Solo disponibles" checked={false} onChange={onChange} />)
    const toggle = screen.getByRole('switch', { name: 'Solo disponibles' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')

    await userEvent.click(screen.getByText('Solo disponibles'))
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('on is announced as checked', () => {
    render(<Switch label="En oferta" checked onChange={() => undefined} />)
    expect(screen.getByRole('switch', { name: 'En oferta' })).toBeChecked()
  })
})

describe('Checkbox and Radio', () => {
  it('are native controls named by their label', async () => {
    const onChange = vi.fn()
    render(
      <>
        <Checkbox label="Manga" checked={false} onChange={onChange} />
        <Radio label="Este año" name="when" checked={false} onChange={onChange} />
      </>,
    )
    await userEvent.click(screen.getByRole('checkbox', { name: 'Manga' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Este año' }))
    expect(onChange).toHaveBeenCalledTimes(2)
  })
})

describe('Collapsible', () => {
  it('is a details element that starts open or closed', () => {
    render(
      <>
        <Collapsible title="Tipo" defaultOpen>
          <p>Abierto</p>
        </Collapsible>
        <Collapsible title="Autor">
          <p>Cerrado</p>
        </Collapsible>
      </>,
    )
    expect(screen.getByText('Tipo').closest('details')).toHaveAttribute('open')
    expect(screen.getByText('Autor').closest('details')).not.toHaveAttribute('open')
  })
})

describe('Select', () => {
  it('is a native select', async () => {
    const onChange = vi.fn()
    render(
      <>
        <label htmlFor="s">Orden</label>
        <Select id="s" defaultValue="a" onChange={onChange}>
          <option value="a">A</option>
          <option value="b">B</option>
        </Select>
      </>,
    )
    await userEvent.selectOptions(screen.getByLabelText('Orden'), 'b')
    expect(onChange).toHaveBeenCalledOnce()
  })
})
