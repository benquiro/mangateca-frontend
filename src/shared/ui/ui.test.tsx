import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { Breadcrumb } from './breadcrumb'
import { Button } from './button'
import { Field } from './field'
import { IconButton } from './icon-button'
import { Input } from './input'
import { Spinner } from './spinner'

describe('Button', () => {
  it('is a native button of 40px by default', () => {
    render(<Button>Ver novedades</Button>)

    const button = screen.getByRole('button', { name: 'Ver novedades' })
    expect(button.tagName).toBe('BUTTON')
    expect(button).toHaveClass('h-10')
  })

  it.each([
    ['primary', 'bg-primary'],
    ['secondary', 'shadow-border'],
    ['ghost', 'hover:bg-accent'],
    ['destructive', 'bg-destructive'],
    ['ghost-destructive', 'text-destructive'],
  ] as const)('has the %s variant', (variant, className) => {
    render(<Button variant={variant}>Acción</Button>)

    expect(screen.getByRole('button', { name: 'Acción' })).toHaveClass(className)
  })

  it.each([
    ['sm', 'h-8'],
    ['md', 'h-10'],
    ['lg', 'h-11'],
  ] as const)('has the %s size', (size, className) => {
    render(<Button size={size}>Acción</Button>)

    expect(screen.getByRole('button', { name: 'Acción' })).toHaveClass(className)
  })

  it('can fill the width', () => {
    render(<Button fullWidth>Acción</Button>)

    expect(screen.getByRole('button')).toHaveClass('w-full')
  })

  it('replaces its text with the busy label and cannot be pressed again while busy', async () => {
    const onClick = vi.fn()
    render(
      <Button busy busyLabel="Enviando…" onClick={onClick}>
        Enviar
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Enviando…' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Enviar')).not.toBeInTheDocument()
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders a link with the button styles when asChild is used', () => {
    render(
      <MemoryRouter>
        <Button asChild variant="secondary">
          <a href="/catalog">Ver catálogo</a>
        </Button>
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: 'Ver catálogo' })
    expect(link).toHaveAttribute('href', '/catalog')
    expect(link).toHaveClass('shadow-border')
  })
})

describe('IconButton', () => {
  it('is named by its label and is 40×40px', () => {
    render(
      <IconButton label="Buscar">
        <svg aria-hidden="true" />
      </IconButton>,
    )

    expect(screen.getByRole('button', { name: 'Buscar' })).toHaveClass('size-10')
  })

  it('names a link when asChild is used', () => {
    render(
      <IconButton asChild label="Carrito">
        <a href="/cart">
          <svg aria-hidden="true" />
        </a>
      </IconButton>,
    )

    expect(screen.getByRole('link', { name: 'Carrito' })).toHaveAttribute('href', '/cart')
  })
})

describe('Field', () => {
  it('connects the label, hint and error to the control', () => {
    render(
      <Field label="Correo" hint="Usa el de tu cuenta." error="Escribe un correo válido.">
        {(control) => <Input {...control} />}
      </Field>,
    )

    const input = screen.getByLabelText('Correo')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Escribe un correo válido.')
  })

  it('shows the hint when there is no error and marks optional fields', () => {
    render(
      <Field label="Teléfono" optional hint="Solo para el despacho.">
        {(control) => <Input {...control} />}
      </Field>,
    )

    expect(screen.getByLabelText(/Teléfono/)).toHaveAccessibleDescription('Solo para el despacho.')
    expect(screen.getByText('(opcional)')).toBeVisible()
    expect(screen.getByLabelText(/Teléfono/)).not.toHaveAttribute('aria-invalid')
  })
})

describe('Input', () => {
  it('hides its decorative icon and prefix from screen readers', () => {
    const { container } = render(<Input aria-label="Precio" prefix="$" icon={<svg />} />)

    expect(screen.getByRole('textbox', { name: 'Precio' })).toBeVisible()
    expect(container.querySelectorAll('[aria-hidden=true]')).toHaveLength(2)
  })
})

describe('Breadcrumb', () => {
  it('links every item but the last, which is the current page', () => {
    render(
      <MemoryRouter>
        <Breadcrumb
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Catálogo', to: '/catalog' },
            { label: 'Naruto' },
          ]}
        />
      </MemoryRouter>,
    )

    const nav = screen.getByRole('navigation', { name: 'Ruta de navegación' })
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/catalog')
    expect(screen.getByText('Naruto')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('link', { name: 'Naruto' })).not.toBeInTheDocument()
    // Two arrows between three items (lucide `ChevronRight`), hidden from screen readers.
    expect(nav.querySelectorAll('li[aria-hidden="true"] svg')).toHaveLength(2)
  })
})

describe('Spinner', () => {
  it('is hidden from screen readers unless it has a label', () => {
    const { rerender } = render(<Spinner />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    rerender(<Spinner label="Cargando" />)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
  })
})
