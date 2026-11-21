import { cn } from '@/shared/lib/utils'

const PILL = {
  ENABLED: { label: 'Habilitado', className: 'bg-accent text-brand-ink' },
  BLOCKED: { label: 'Bloqueado', className: 'bg-notice-error-bg text-notice-error' },
  LOCKED: { label: 'Bloqueo temporal', className: 'bg-notice-warning-bg text-notice-warning' },
} as const

/**
 * Account status as a pill: Habilitado (green), Bloqueado (red) or Bloqueo temporal (amber, too
 * many failed sign-ins). A blocked account wins over a temporary lock.
 */
export function UserStatusPill({
  status,
  temporarilyLocked,
}: {
  status: 'ENABLED' | 'BLOCKED' | undefined
  temporarilyLocked?: boolean
}) {
  const key = status === 'BLOCKED' ? 'BLOCKED' : temporarilyLocked ? 'LOCKED' : 'ENABLED'
  const pill = PILL[key]
  return (
    <span
      title={key === 'LOCKED' ? 'Demasiados intentos fallidos de inicio de sesión' : undefined}
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap',
        pill.className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {pill.label}
    </span>
  )
}
