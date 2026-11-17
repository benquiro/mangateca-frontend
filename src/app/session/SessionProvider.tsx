import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { onSessionExpired, setAccessToken } from '@/shared/api/access-token'
import { logout, me } from '@/shared/api/generated/endpoints/auth/auth'
import type { TokenResponse, UserResponse } from '@/shared/api/generated/model'
import { refreshAccessToken } from '@/shared/api/http-client'

import { expiredSessionUrl, isLoginRoute } from './expired-session-url'
import { SessionContext, type SessionStatus, type SessionValue } from './session-context'

interface SessionProviderProps {
  children: ReactNode
  /** Navigates inside the app. The router passes its own; the default reloads the page. */
  navigate?: (to: string) => void
}

export function SessionProvider({
  children,
  navigate = (to) => window.location.assign(to),
}: SessionProviderProps) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [user, setUser] = useState<UserResponse | null>(null)

  const anonymous = useCallback(() => {
    setAccessToken(null)
    setUser(null)
    setStatus('anonymous')
    queryClient.clear()
  }, [queryClient])

  // Recover the session on load. A visitor without a refresh cookie is simply anonymous.
  useEffect(() => {
    let cancelled = false
    async function restore() {
      try {
        if (!(await refreshAccessToken())) return !cancelled && anonymous()
        const account = await me()
        if (cancelled) return
        setUser(account)
        setStatus('authenticated')
      } catch {
        if (!cancelled) anonymous()
      }
    }
    void restore()
    return () => {
      cancelled = true
    }
  }, [anonymous])

  // The API client reports a session that could not be renewed.
  useEffect(
    () =>
      onSessionExpired(() => {
        anonymous()
        const { pathname, search } = window.location
        if (!isLoginRoute(pathname)) navigate(expiredSessionUrl(pathname + search))
      }),
    [anonymous, navigate],
  )

  const signIn = useCallback(async (token: TokenResponse) => {
    setAccessToken(token.access_token)
    const account = await me()
    setUser(account)
    setStatus('authenticated')
  }, [])

  const signOut = useCallback(async () => {
    try {
      await logout()
    } catch {
      // The local session ends even if the server could not be reached.
    }
    anonymous()
  }, [anonymous])

  const value = useMemo<SessionValue>(
    () => ({ status, user, signIn, signOut }),
    [status, user, signIn, signOut],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}
