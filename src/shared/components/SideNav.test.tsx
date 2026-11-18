import { screen, within } from '@testing-library/react'
import { House, Package } from 'lucide-react'

import { renderWithApp } from '@/test/render'

import { SideNav, type SideNavItem } from './SideNav'

const ITEMS: SideNavItem[] = [
  { label: 'Resumen', to: '/account', icon: House, end: true },
  { label: 'Mis pedidos', to: '/account/orders', icon: Package, count: 3 },
]

describe('SideNav', () => {
  it('marks only the current page, also for a page inside a section, and takes "end" into account', () => {
    renderWithApp(<SideNav label="Menú" items={ITEMS} />, { route: '/account/orders/abc' })

    const nav = screen.getByRole('navigation', { name: 'Menú' })
    expect(within(nav).getByRole('link', { name: /Mis pedidos/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: /Resumen/ })).not.toHaveAttribute('aria-current')
  })

  it('shows a count with its own name, and the header and footer slots', () => {
    renderWithApp(
      <SideNav label="Menú" items={ITEMS} header={<p>Camila</p>} footer={<button>Salir</button>} />,
      { route: '/account' },
    )

    expect(screen.getByLabelText('3 sin leer')).toHaveTextContent('3')
    expect(screen.getByText('Camila')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Salir' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Resumen' })).toHaveAttribute('aria-current', 'page')
  })
})
