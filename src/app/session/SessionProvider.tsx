import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { mergeVisitorCartInto } from '@/features/cart'
import { onSessionExpired, setAccessToken } from '@/shared/api/access-token'
import { logout, me } from '@/shared/api/generated/endpoints/auth/auth'
import type { TokenResponse, UserResponse } from '@/shared/api/generated/model'
import { refreshAccessToken, waitForRefresh } from '@/shared/api/http-client'

import { expiredSessionUrl, isLoginRoute } from './expired-session-url'
import { SessionContext, type SessionStatus, type SessionValue } from './session-context'

interface SessionProviderProps {
  children: ReactNode
  /** Navigates inside the app. The router passes its own; the default reloads the page. */
  navigate?: (to: string) => void
}

const reloadTo = (to: string) => window.location.assign(to)

export function SessionProvider({ children, navigate = reloadTo }: SessionProviderProps) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [user, setUser] = useState<UserResponse | null>(null)
  // Bumped by sign-in and sign-out so a slower restore on load never overrides them.
  const epoch = useRef(0)

  const anonymous = useCallback(
    // `clear` drops the cached data of the account that just left. The restore on load passes
    // `false`: nobody was signed in, and clearing would abort the requests the page already
    // started (a product page opened by its link would stay empty).
    ({ clear = true } = {}) => {
      setAccessToken(null)
      setUser(null)
      setStatus('anonymous')
      if (clear) queryClient.clear()
    },
    [queryClient],
  )

  // Recover the session on load. A visitor without a refresh cookie is simply anonymous.
  useEffect(() => {
    let cancelled = false
    const started = epoch.current
    const stale = () => cancelled || epoch.current !== started
    async function restore() {
      try {
        const result = await refreshAccessToken()
        if (stale()) return
        // A visitor, an expired cookie or a server that is down all start anonymous and silent.
        if (result.kind !== 'renewed') return anonymous({ clear: false })
        const account = await me()
        if (stale()) return
        setUser(account)
        setStatus('authenticated')
      } catch {
        if (!stale()) anonymous({ clear: false })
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

  const signIn = useCallback(
    async (token: TokenResponse) => {
      epoch.current += 1
      setAccessToken(token.access_token)
      try {
        const account = await me()
        // The visitor's cart joins the account before the screens ask for it, so they never see the old one.
        await mergeVisitorCartInto(queryClient)
        setUser(account)
        setStatus('authenticated')
      } catch (error) {
        setAccessToken(null)
        throw error
      }
    },
    [queryClient],
  )

  const signOut = useCallback(async () => {
    epoch.current += 1
    try {
      // A renewal that started earlier would rotate the cookie after the logout revoked it.
      await waitForRefresh()
      await logout()
    } catch {
      // The local session ends even if the server could not be reached.
    }
    anonymous()
  }, [anonymous])

  const updateUser = useCallback(
    (changes: Partial<UserResponse>) => setUser((current) => current && { ...current, ...changes }),
    [],
  )

  const value = useMemo<SessionValue>(
    () => ({ status, user, signIn, signOut, updateUser }),
    [status, user, signIn, signOut, updateUser],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}
