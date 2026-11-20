import { Outlet } from 'react-router'

import { ForbiddenPage } from '../routes/ForbiddenPage'
import { useSession } from './useSession'

/**
 * Admin routes, nested inside `RequireAuth` (so the account is already loaded). The API enforces the
 * role too; this only keeps the panel from rendering for a customer.
 */
export function RequireAdmin() {
  const { user } = useSession()
  return user?.role === 'ADMIN' ? <Outlet /> : <ForbiddenPage />
}
