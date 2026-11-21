import { useState } from 'react'

import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import type { AdminUserDetailResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { useToast } from '@/shared/hooks/useToast'

import { useUserStatus } from './userStatus'

const COPY = {
  BLOCKED: {
    title: (name: string) => `¿Bloquear la cuenta de ${name}?`,
    description:
      'No podrá iniciar sesión ni comprar, y se cerrarán sus sesiones. Sus pedidos en curso siguen su curso.',
    confirm: 'Bloquear',
    variant: 'destructive',
    toast: 'Cuenta bloqueada',
  },
  ENABLED: {
    title: (name: string) => `¿Desbloquear la cuenta de ${name}?`,
    description: 'Podrá volver a iniciar sesión y comprar.',
    confirm: 'Desbloquear',
    variant: 'secondary',
    toast: 'Cuenta desbloqueada',
  },
} as const

/** Confirms blocking or unblocking an account. `last-admin` and `self-administration` stay in the dialog. */
export function UserStatusDialog({
  user,
  target,
  onClose,
}: {
  user: AdminUserDetailResponse
  target: 'BLOCKED' | 'ENABLED'
  onClose: () => void
}) {
  const { change, busy } = useUserStatus(user)
  const toasts = useToast()
  const [failure, setFailure] = useState<unknown>()
  const copy = COPY[target]

  async function confirm() {
    setFailure(undefined)
    try {
      await change(target)
      toasts.message(copy.toast)
      onClose()
    } catch (error) {
      setFailure(error)
    }
  }

  return (
    <ConfirmDialog
      title={copy.title(user.displayName)}
      description={copy.description}
      confirmLabel={copy.confirm}
      confirmVariant={copy.variant}
      busyLabel="Guardando…"
      busy={busy}
      // Retrying cannot change the answer: the account is the last enabled administrator.
      confirmDisabled={isApiError(failure) && failure.type === 'last-admin'}
      error={failure ? toUserMessage(failure, { audience: 'admin' }) : undefined}
      onConfirm={() => void confirm()}
      onClose={onClose}
    />
  )
}
