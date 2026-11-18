import { Navigate, Outlet, useLocation } from 'react-router'

import { Spinner } from '@/shared/ui/spinner'

import { useSession } from './useSession'

/** Routes that need a signed-in customer: without a session they go to sign-in and come back. */
export function RequireAuth() {
  const { status } = useSession()
  const { pathname, search } = useLocation()

  if (status === 'loading') {
    return (
      <div aria-busy="true" className="grid min-h-dvh place-items-center">
        <Spinner size="lg" label="Cargando" />
      </div>
    )
  }
  if (status === 'anonymous') {
    return <Navigate to={`/login?redirect=${encodeURIComponent(pathname + search)}`} replace />
  }
  return <Outlet />
}
