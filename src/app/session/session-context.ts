import { createContext } from 'react'

import type { TokenResponse, UserResponse } from '@/shared/api/generated/model'

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous'

export interface SessionValue {
  status: SessionStatus
  user: UserResponse | null
  /** Stores the token returned by login or register and loads the account. */
  signIn: (token: TokenResponse) => Promise<void>
  /** Revokes the session on the server and wipes everything kept for the account. */
  signOut: () => Promise<void>
  /** Applies an account change saved elsewhere (for example the new name from Datos personales). */
  updateUser: (changes: Partial<UserResponse>) => void
}

export const SessionContext = createContext<SessionValue | null>(null)
