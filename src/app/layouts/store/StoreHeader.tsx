import { Heart, ShoppingCart, Truck } from 'lucide-react'
import { Link, NavLink } from 'react-router'

import { Logo } from '@/shared/components/Logo'
import { formatClp, pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { buttonVariants } from '@/shared/ui/button'
import { IconButton } from '@/shared/ui/icon-button'

import { AccountMenu } from './AccountMenu'
import { ExploreMenu } from './ExploreMenu'
import { SearchBox } from './SearchBox'

const FREE_SHIPPING_FROM = 50_000
const NAV = [
  { label: 'Manga', to: '/manga' },
  { label: 'Cómics', to: '/comics' },
  { label: 'Libros', to: '/books' },
] as const

const navClass = cn(
  buttonVariants({ variant: 'ghost' }),
  'px-3 aria-[current=page]:bg-accent lg:px-4',
)

export function AnnouncementBar() {
  return (
    <div className="bg-foreground text-background">
      <p className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-6 py-2 text-[0.8125rem] font-medium">
        <Truck aria-hidden="true" className="size-4 shrink-0 text-primary" />
        Envío gratis en compras desde {formatClp(FREE_SHIPPING_FROM)} · Despachos a todo Chile
      </p>
    </div>
  )
}

/** Logo, search, main sections, Explorar, Ofertas, wishlist, account and cart. */
export function StoreHeader({ cartCount }: { cartCount?: number }) {
  return (
    <header className="relative z-30 border-b bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3.5">
        <Link to="/" aria-label="Mangateca, ir al inicio" className="flex rounded-md">
          <Logo />
        </Link>

        <div className="order-3 w-full lg:order-none lg:w-auto lg:flex-1">
          <SearchBox />
        </div>

        <nav
          aria-label="Principal"
          className="order-4 flex w-full flex-wrap items-center gap-1 lg:order-none lg:w-auto"
        >
          {NAV.map(({ label, to }) => (
            <NavLink key={to} to={to} className={navClass}>
              {label}
            </NavLink>
          ))}
          <ExploreMenu />
          <NavLink to="/deals" className={navClass}>
            Ofertas
          </NavLink>
        </nav>

        <div className="order-2 ms-auto flex items-center gap-1 lg:order-none">
          <IconButton asChild label="Lista de deseos">
            <Link to="/account/wishlist">
              <Heart />
            </Link>
          </IconButton>
          <AccountMenu />
          <IconButton
            asChild
            label={cartCount ? `Carrito, ${pluralize(cartCount, 'unidad', 'unidades')}` : 'Carrito'}
            className="relative"
          >
            <Link to="/cart">
              <ShoppingCart />
              {cartCount ? (
                <span
                  key={cartCount}
                  aria-hidden="true"
                  className="absolute end-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.6875rem] font-bold text-primary-foreground tabular-nums motion-safe:animate-bump"
                >
                  {cartCount}
                </span>
              ) : null}
            </Link>
          </IconButton>
        </div>
      </div>
    </header>
  )
}
