import { Link } from 'react-router'

import { Logo } from '@/shared/components/Logo'

const COLUMNS = [
  {
    title: 'Tienda',
    links: [
      ['Manga', '/manga'],
      ['Cómics', '/comics'],
      ['Libros', '/books'],
      ['Series', '/series'],
      ['Novedades', '/catalog?sort=createdAt,desc'],
      ['Coleccionismo', '/collections/coleccionismo'],
      ['Ofertas', '/deals'],
    ],
  },
  {
    title: 'Ayuda',
    links: [
      ['Envíos y entregas', '/help/shipping'],
      ['Devoluciones', '/help/returns'],
      ['Seguimiento de pedido', '/account/orders'],
      ['Contacto', '/contact'],
    ],
  },
  {
    title: 'Mi cuenta',
    links: [
      ['Mis pedidos', '/account/orders'],
      ['Lista de deseos', '/account/wishlist'],
      ['Mis reseñas', '/account/reviews'],
    ],
  },
] as const

const linkClass = 'rounded-sm hover:text-foreground'

export function StoreFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" aria-label="Mangateca, ir al inicio" className="flex w-fit rounded-md">
            <Logo />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Tu librería especializada en manga, cómics y libros en español.
          </p>
        </div>
        {COLUMNS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="text-sm font-bold">{title}</p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-[0.8125rem] text-muted-foreground">
          <p>© 2026 Mangateca</p>
          <div className="flex gap-6">
            <Link to="/help/privacy" className={linkClass}>
              Privacidad
            </Link>
            <Link to="/help/privacy#cookies" className={linkClass}>
              Cookies
            </Link>
            <Link to="/help/terms" className={linkClass}>
              Términos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
