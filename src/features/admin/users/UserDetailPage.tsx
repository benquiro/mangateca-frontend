import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { useSession } from '@/app/session/useSession'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { useAdminGetUser } from '@/shared/api/generated/endpoints/admin-users/admin-users'
import type { AdminUserDetailResponse } from '@/shared/api/generated/model'
import { BackLink } from '@/shared/components/BackLink'
import { useToast } from '@/shared/hooks/useToast'
import { formatDateTime } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

import { initials } from '../shared/initials'
import { UserStatusDialog } from './UserStatusDialog'
import { UserStatusPill } from './UserStatusPill'
import { useUserStatus } from './userStatus'

const ROLE_LABEL = { CUSTOMER: 'Cliente', ADMIN: 'Administrador' } as const

function Card({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-2xl bg-card p-5 surface">
      <h2 id={id} className="text-base font-bold">
        {title}
      </h2>
      <div className="mt-3 text-[0.8125rem]">{children}</div>
    </section>
  )
}

/** "Acceso": what the account can do now and the one or two ways to change it. */
function AccessCard({
  user,
  isSelf,
  onBlock,
  onUnblock,
}: {
  user: AdminUserDetailResponse
  isSelf: boolean
  onBlock: () => void
  onUnblock: () => void
}) {
  const { change, busy } = useUserStatus(user)
  const toasts = useToast()
  const [error, setError] = useState<string>()

  async function liftLock() {
    setError(undefined)
    try {
      await change('ENABLED')
      toasts.message('Bloqueo temporal quitado')
    } catch (failure) {
      setError(toUserMessage(failure, { audience: 'admin' }))
    }
  }

  // An account that cannot change itself keeps its button, off but focusable, so the reason is found.
  const block = (variant: 'secondary' | 'ghost') => (
    <Button
      variant={variant}
      className="text-destructive"
      aria-disabled={isSelf || undefined}
      onClick={() => !isSelf && onBlock()}
    >
      Bloquear cuenta
    </Button>
  )

  return (
    <Card title="Acceso">
      {user.status === 'BLOCKED' ? (
        <>
          <p className="text-muted-foreground">
            La cuenta está bloqueada: no puede iniciar sesión ni comprar.
          </p>
          <Button variant="secondary" className="mt-4" onClick={onUnblock}>
            Desbloquear cuenta
          </Button>
        </>
      ) : user.temporarilyLocked ? (
        <>
          <p className="text-muted-foreground">
            Demasiados intentos fallidos de inicio de sesión. Se levanta solo al pasar el plazo, o
            puedes quitarlo ahora.
          </p>
          {error && (
            <Alert tone="error" className="mt-3">
              {error}
            </Alert>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              variant="secondary"
              busy={busy}
              busyLabel="Guardando…"
              onClick={() => void liftLock()}
            >
              Quitar bloqueo temporal
            </Button>
            {block('ghost')}
          </div>
        </>
      ) : (
        <>
          <p className="text-muted-foreground">
            Puede iniciar sesión y comprar. Al bloquearla, se cierran todas sus sesiones.
          </p>
          <div className="mt-4">{block('secondary')}</div>
        </>
      )}
    </Card>
  )
}

/** A13 · Detalle de usuario (`/admin/users/:userId`): who it is and whether it can sign in. The role is only shown. */
export function UserDetailPage() {
  const { userId = '' } = useParams()
  const { user: me } = useSession()
  const query = useAdminGetUser(userId)
  const [dialog, setDialog] = useState<'BLOCKED' | 'ENABLED' | null>(null)

  // A change can remove the very button that opened its dialog: the focus would fall to the page,
  // so it goes to the title instead.
  const title = useRef<HTMLHeadingElement>(null)
  const previousState = useRef<string>(undefined)
  // Lifting a temporary lock keeps the status, so both parts of the state count as a change.
  const state = query.data && `${query.data.status}:${query.data.temporarilyLocked}`
  useEffect(() => {
    if (
      previousState.current &&
      state !== previousState.current &&
      document.activeElement === document.body
    ) {
      title.current?.focus()
    }
    previousState.current = state
  }, [state])

  if (isApiError(query.error) && query.error.status === 404) return <NotFoundPage />

  const user = query.data
  const isSelf = Boolean(user && user.id === me?.id)

  return (
    <>
      <title>{`Mangateca · ${user?.displayName ?? 'Usuario'}`}</title>
      <BackLink to="/admin/users">Usuarios</BackLink>

      {query.isPending && <Skeleton className="mt-4 h-16 rounded-2xl" />}
      {query.isError && (
        <Alert
          tone="error"
          className="mt-4"
          action={
            <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(query.error, { intent: 'load' })}
        </Alert>
      )}

      {user && (
        <>
          <div className="mt-4 flex items-center gap-4">
            <span
              aria-hidden="true"
              className={cn(
                'grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold',
                user.role === 'ADMIN'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {initials(user.displayName)}
            </span>
            <div className="min-w-0">
              <h1
                ref={title}
                tabIndex={-1}
                className="text-[1.75rem] leading-tight font-extrabold tracking-tight break-words outline-none"
              >
                {user.displayName}
                {isSelf && (
                  <span className="text-lg font-semibold text-muted-foreground"> (tú)</span>
                )}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="break-all">{user.email}</span>
                <UserStatusPill status={user.status} temporarilyLocked={user.temporarilyLocked} />
              </p>
            </div>
          </div>

          {isSelf && (
            <Alert tone="neutral" className="mt-6 max-w-3xl">
              Es tu cuenta: no puedes bloquearte. Pídeselo a otro administrador.
            </Alert>
          )}

          <div className="mt-6 grid max-w-5xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <AccessCard
              user={user}
              isSelf={isSelf}
              onBlock={() => setDialog('BLOCKED')}
              onUnblock={() => setDialog('ENABLED')}
            />
            <div className="space-y-6">
              <Card title="Cuenta">
                <dl className="space-y-2">
                  {[
                    ['Alta', formatDateTime(user.createdAt)],
                    ['Última modificación', formatDateTime(user.updatedAt)],
                    ['Rol', ROLE_LABEL[user.role]],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="text-end font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
              <Card title="Actividad">
                <ul className="space-y-2">
                  {[
                    [
                      `/admin/orders?customer=${encodeURIComponent(user.email)}`,
                      'Ver sus pedidos',
                      user.orderCount,
                    ],
                    [`/admin/reviews?userId=${user.id}`, 'Ver sus reseñas', user.reviewCount],
                  ].map(([to, label, count]) => (
                    <li key={to} className="flex justify-between gap-4">
                      <Link
                        to={to as string}
                        className="font-semibold text-brand-ink underline-offset-4 hover:underline"
                      >
                        {label}
                      </Link>
                      <span className="text-muted-foreground tabular-nums">{count}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>

          {dialog && (
            <UserStatusDialog user={user} target={dialog} onClose={() => setDialog(null)} />
          )}
        </>
      )}
    </>
  )
}
