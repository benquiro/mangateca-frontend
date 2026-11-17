import { Outlet, useNavigate } from 'react-router'

import { Toaster } from '@/shared/components/Toaster'

import { SessionProvider } from './session/SessionProvider'

/** Root of every route: the session lives here because expiry navigates with the router. */
export function RootLayout() {
  const navigate = useNavigate()
  return (
    <SessionProvider navigate={(to) => void navigate(to)}>
      <Outlet />
      <Toaster />
    </SessionProvider>
  )
}
