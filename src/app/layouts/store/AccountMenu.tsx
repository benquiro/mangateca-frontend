import { LayoutDashboard, LogOut, User } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { useDismissable } from '@/shared/hooks/useDismissable'
import { IconButton } from '@/shared/ui/icon-button'

const itemClass =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-semibold transition-[background-color] duration-150 hover:bg-accent'

/**
 * Account icon. A visitor gets a plain link to the sign-in page, which returns to the current
 * page; a signed-in person gets a menu with account links and sign out.
 */
export function AccountMenu() {
  const { status, user, signOut } = useSession()
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  const dismiss = useCallback((reason: 'escape' | 'outside') => {
    setOpen(false)
    if (reason === 'escape') button.current?.focus()
  }, [])
  useDismissable(wrapper, open, dismiss)

  const close = () => setOpen(false)

  if (status === 'anonymous') return <SignInLink />

  return (
    <div ref={wrapper} className="relative">
      <IconButton
        ref={button}
        label="Mi cuenta"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? 'account-menu' : undefined}
        aria-busy={status === 'loading' || undefined}
        disabled={status === 'loading'}
        onClick={() => setOpen((current) => !current)}
      >
        <User />
      </IconButton>

      {open && (
        <div
          id="account-menu"
          className="absolute end-0 top-full z-40 mt-2 w-64 rounded-xl bg-card p-2 shadow-lift motion-safe:animate-menu"
        >
          {user && (
            <>
              <div className="border-b px-3 pt-2 pb-3">
                <p className="truncate text-sm font-bold">{user.displayName}</p>
                <p className="truncate text-[0.8125rem] text-muted-foreground">{user.email}</p>
              </div>
              <ul className="pt-2">
                <MenuLink to="/account" onNavigate={close}>
                  Mi cuenta
                </MenuLink>
                <MenuLink to="/account/orders" onNavigate={close}>
                  Mis pedidos
                </MenuLink>
                <MenuLink to="/account/wishlist" onNavigate={close}>
                  Lista de deseos
                </MenuLink>
                {user.role === 'ADMIN' && (
                  <MenuLink to="/admin" onNavigate={close} icon={<LayoutDashboard />}>
                    Panel de administración
                  </MenuLink>
                )}
                <li>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      close()
                      void signOut()
                    }}
                  >
                    <LogOut aria-hidden="true" className="size-4 text-brand-ink" />
                    Cerrar sesión
                  </button>
                </li>
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function SignInLink() {
  const { pathname, search } = useLocation()
  const origin = pathname + search
  const to = origin === '/' ? '/login' : `/login?redirect=${encodeURIComponent(origin)}`

  return (
    <IconButton asChild label="Mi cuenta">
      <Link to={to}>
        <User />
      </Link>
    </IconButton>
  )
}

function MenuLink({
  to,
  onNavigate,
  icon,
  children,
}: {
  to: string
  onNavigate: () => void
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <li>
      <Link to={to} onClick={onNavigate} className={itemClass}>
        {icon && (
          <span aria-hidden="true" className="text-brand-ink [&_svg]:size-4">
            {icon}
          </span>
        )}
        {children}
      </Link>
    </li>
  )
}
