import {
  ArrowUpRight,
  BookOpen,
  CircleUserRound,
  History,
  Home,
  Library,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Mail,
  MessageSquare,
  Package,
  RotateCcw,
  ShoppingBag,
  Star,
  Table2,
  Tags,
  Users,
} from 'lucide-react'
import { Link, NavLink } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { LogoMark } from '@/shared/components/Logo'
import { IconButton } from '@/shared/ui/icon-button'

import { type AdminCounters, useAdminCounters } from './useAdminCounters'

interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  counter?: keyof AdminCounters
}

const NAV: readonly { group: string | null; items: readonly NavItem[] }[] = [
  { group: null, items: [{ label: 'Panel', to: '/admin', icon: LayoutDashboard }] },
  {
    group: 'Catálogo',
    items: [
      { label: 'Productos', to: '/admin/products', icon: BookOpen },
      { label: 'Inventario', to: '/admin/inventory', icon: Package },
      { label: 'Series', to: '/admin/series', icon: Library },
      { label: 'Clasificaciones', to: '/admin/classifications', icon: Tags },
      { label: 'Colecciones', to: '/admin/collections', icon: Table2 },
    ],
  },
  {
    group: 'Ventas',
    items: [
      { label: 'Pedidos', to: '/admin/orders', icon: ShoppingBag, counter: 'orders' },
      { label: 'Devoluciones', to: '/admin/returns', icon: RotateCcw, counter: 'returns' },
    ],
  },
  {
    group: 'Clientes',
    items: [
      { label: 'Usuarios', to: '/admin/users', icon: Users },
      { label: 'Reseñas', to: '/admin/reviews', icon: Star },
      { label: 'Mensajes', to: '/admin/messages', icon: MessageSquare, counter: 'messages' },
      { label: 'Boletín', to: '/admin/newsletter', icon: Mail },
    ],
  },
  { group: 'Sistema', items: [{ label: 'Auditoría', to: '/admin/audit-log', icon: History }] },
]

// Prototype `.admin-link` (16-admin-panel.html:220): 36px row, grey until hovered, `--muted` when current.
const LINK_CLASS =
  'flex h-9 items-center gap-3 rounded-md px-3 text-sm font-semibold text-muted-foreground transition-[background-color,color] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-muted aria-[current=page]:text-foreground'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

/** `15rem` column of every admin page: groups of links with counters, the store link and the account. */
export function AdminSidebar() {
  const { user, signOut } = useSession()
  const counters = useAdminCounters()

  return (
    <aside className="flex flex-col border-b bg-card lg:sticky lg:top-0 lg:h-dvh lg:border-e lg:border-b-0">
      <Link to="/admin" className="flex items-center gap-2.5 px-5 pt-5 pb-2">
        <LogoMark className="size-8" />
        <span className="text-lg font-extrabold tracking-tight">Mangateca</span>
        <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[0.6875rem] font-bold text-muted-foreground">
          Admin
        </span>
      </Link>
      <nav aria-label="Administración" className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV.map(({ group, items }) => (
          <div key={group ?? 'main'}>
            {group ? (
              <p className="mt-6 mb-1.5 px-3 text-[0.6875rem] font-bold tracking-[0.08em] text-muted-foreground uppercase">
                {group}
              </p>
            ) : (
              <div className="h-3" />
            )}
            <ul className="space-y-0.5">
              {items.map(({ label, to, icon: Icon, counter }) => {
                const count = counter ? counters[counter] : undefined
                return (
                  <li key={to}>
                    <NavLink to={to} end={to === '/admin'} className={LINK_CLASS}>
                      <Icon aria-hidden="true" className="size-4" />
                      {label}
                      {count ? (
                        <span
                          aria-label={`${count} por atender`}
                          className="ms-auto grid h-5 min-w-5 place-items-center rounded-full bg-foreground px-1.5 text-[0.6875rem] font-bold text-background tabular-nums"
                        >
                          {count}
                        </span>
                      ) : null}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t p-3">
        <Link to="/" className={LINK_CLASS}>
          <Home aria-hidden="true" className="size-4" />
          Ver la tienda
          <ArrowUpRight aria-hidden="true" className="ms-auto size-3.5" />
        </Link>
        {user && (
          <div className="mt-2 flex items-center gap-3 px-3 py-2">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-brand-ink"
            >
              {initials(user.displayName) || <CircleUserRound className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.8125rem] font-semibold">{user.displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <IconButton
              label="Cerrar sesión"
              className="size-8 text-muted-foreground"
              onClick={() => void signOut()}
            >
              <LogOut aria-hidden="true" className="size-4" />
            </IconButton>
          </div>
        )}
      </div>
    </aside>
  )
}
