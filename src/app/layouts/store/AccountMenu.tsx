import { User } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { IconButton } from '@/shared/ui/icon-button'

/**
 * Account icon, as in the prototype: a plain link. A visitor goes to the sign-in page, which
 * returns to the current page; a signed-in person goes to their account.
 */
export function AccountMenu() {
  const { status } = useSession()
  const { pathname, search } = useLocation()

  // Until the session is recovered we do not know where the link should go.
  if (status === 'loading') {
    return (
      <IconButton label="Mi cuenta" aria-busy="true" disabled>
        <User />
      </IconButton>
    )
  }

  const origin = pathname + search
  const signIn = origin === '/' ? '/login' : `/login?redirect=${encodeURIComponent(origin)}`

  return (
    <IconButton asChild label="Mi cuenta">
      <Link to={status === 'authenticated' ? '/account' : signIn}>
        <User />
      </Link>
    </IconButton>
  )
}
