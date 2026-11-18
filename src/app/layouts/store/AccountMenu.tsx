import { LayoutDashboard, LogOut, User } from 'lucide-react'
import { useCallback, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { useDismissable } from '@/shared/hooks/useDismissable'
import { IconButton } from '@/shared/ui/icon-button'

const itemClass =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-semibold transition-[background-color] duration-150 hover:bg-accent'
const iconClass = 'size-4 text-brand-ink'

const ACCOUNT_LINKS = [
  { label: 'Mi cuenta', to: '/account' },
  { label: 'Mis pedidos', to: '/account/orders' },
  { label: 'Lista de deseos', to: '/account/wishlist' },
] as const

/**
 * "Mi cuenta" icon button with a `16rem` panel aligned to the end. A visitor gets sign-in and
 * sign-up (both return to the current page); a signed-in person gets their name and email, their
 * account pages and sign-out, plus the admin panel for an administrator. Closes with Escape
 * (focus returns to the button), on a press outside it and after choosing an option. Disabled
 * while the session is being recovered, so its content does not change once open.
 */
export function AccountMenu() {
  const { status, user, signOut } = useSession()
  const { pathname, search } = useLocation()
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  const close = useCallback(() => setOpen(false), [])
  const dismiss = useCallback((reason: 'escape' | 'outside') => {
    setOpen(false)
    if (reason === 'escape') button.current?.focus()
  }, [])
  useDismissable(wrapper, open, dismiss)

  const origin = pathname + search
  const redirect = origin === '/' ? '' : `?redirect=${encodeURIComponent(origin)}`
  const loading = status === 'loading'

  const onSignOut = async () => {
    setOpen(false)
    // The sign-out option disappears with the panel: keep the focus on the menu button.
    button.current?.focus()
    await signOut()
  }

  return (
    <div ref={wrapper} className="relative">
      <IconButton
        ref={button}
        label="Mi cuenta"
        disabled={loading}
        aria-busy={loading || undefined}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <User />
      </IconButton>

      {open && (
        <nav
          id={panelId}
          aria-label="Cuenta"
          className="absolute end-0 top-full z-40 mt-2 w-64 rounded-xl bg-card p-2 shadow-lift motion-safe:animate-menu"
        >
          {status === 'authenticated' && user ? (
            <>
              <div className="mb-2 border-b px-3 pt-1 pb-3">
                <p className="truncate text-sm font-bold">{user.displayName}</p>
                <p className="truncate text-[0.8125rem] text-muted-foreground">{user.email}</p>
              </div>
              <ul>
                {ACCOUNT_LINKS.map(({ label, to }) => (
                  <li key={to}>
                    <Link to={to} className={itemClass} onClick={close}>
                      {label}
                    </Link>
                  </li>
                ))}
                {user.role === 'ADMIN' && (
                  <li>
                    <Link to="/admin" className={itemClass} onClick={close}>
                      <LayoutDashboard aria-hidden="true" className={iconClass} />
                      Panel de administración
                    </Link>
                  </li>
                )}
                <li>
                  <button type="button" className={itemClass} onClick={() => void onSignOut()}>
                    <LogOut aria-hidden="true" className={iconClass} />
                    Cerrar sesión
                  </button>
                </li>
              </ul>
            </>
          ) : (
            <ul>
              <li>
                <Link to={`/login${redirect}`} className={itemClass} onClick={close}>
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link to={`/register${redirect}`} className={itemClass} onClick={close}>
                  Crear cuenta
                </Link>
              </li>
            </ul>
          )}
        </nav>
      )}
    </div>
  )
}
