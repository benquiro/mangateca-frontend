import { Heart, House, LogOut, MapPin, Package, Star, User } from 'lucide-react'

import { useSession } from '@/app/session/useSession'
import { SideNav, SIDE_LINK_CLASS, type SideNavItem } from '@/shared/components/SideNav'
import { SideNavLayout } from '@/shared/components/SideNavLayout'
import { cn } from '@/shared/lib/utils'

const ITEMS: readonly SideNavItem[] = [
  { label: 'Resumen', to: '/account', icon: House, end: true },
  { label: 'Mis pedidos', to: '/account/orders', icon: Package },
  { label: 'Datos personales', to: '/account/profile', icon: User },
  { label: 'Direcciones', to: '/account/addresses', icon: MapPin },
  { label: 'Lista de deseos', to: '/account/wishlist', icon: Heart },
  { label: 'Mis reseñas', to: '/account/reviews', icon: Star },
]

/** "Mi cuenta": name and email, the six sections and "Cerrar sesión", beside the current page. */
export function AccountLayout() {
  const { user, signOut } = useSession()
  return (
    <SideNavLayout
      nav={
        <SideNav
          label="Menú de la cuenta"
          items={ITEMS}
          header={
            <>
              <p className="px-3 text-sm font-bold">{user?.displayName}</p>
              <p className="mt-0.5 truncate px-3 text-[0.8125rem] text-muted-foreground">
                {user?.email}
              </p>
            </>
          }
          footer={
            <button
              type="button"
              className={cn(SIDE_LINK_CLASS, 'w-full')}
              onClick={() => void signOut()}
            >
              <LogOut aria-hidden="true" className="size-4" />
              Cerrar sesión
            </button>
          }
        />
      }
    />
  )
}
