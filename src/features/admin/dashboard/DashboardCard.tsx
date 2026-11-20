import { ChevronRight } from 'lucide-react'
import { type ReactNode, useId } from 'react'
import { Link } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

interface DashboardCardProps {
  title: string
  /** Grey line under the title, for example "8 pagados por enviar · 3 esperando pago". */
  meta?: string
  /** Link to the full list ("Ver pedidos"). */
  action?: ReactNode
  children: ReactNode
}

/** Panel card (prototype `card`, 16-admin-panel.html:497): title, meta and link, then the body edge to edge. */
export function DashboardCard({ title, meta, action, children }: DashboardCardProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-2xl bg-card shadow-border">
      <div className="flex items-baseline justify-between gap-4 px-5 pt-5">
        <div>
          <h2 id={id} className="text-base font-bold">
            {title}
          </h2>
          {meta && <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{meta}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/** "Ver pedidos ›" (prototype `seeAll`). */
export function SeeAllLink({ to, children }: { to: string; children: string }) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-1 rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {children}
      <ChevronRight aria-hidden="true" className="size-3.5" />
    </Link>
  )
}

interface CardQuery {
  isPending: boolean
  isError: boolean
  error: unknown
  refetch: () => unknown
}

/** What a card shows while its data loads or fails; `null` once there is data. */
export function CardLoadState({ query }: { query: CardQuery }) {
  if (query.isPending) {
    return (
      <div aria-busy="true" className="px-5 pt-3 pb-5">
        <Skeleton className="h-40 rounded-lg" />
      </div>
    )
  }
  if (query.isError) {
    return (
      <div className="px-5 pt-3 pb-5">
        <Alert
          tone="error"
          action={
            <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
              Reintentar
            </Button>
          }
        >
          {toUserMessage(query.error, { intent: 'load' })}
        </Alert>
      </div>
    )
  }
  return null
}

/** The sentence of a card with nothing to list. */
export function CardEmpty({ children }: { children: string }) {
  return <p className="px-5 pt-3 pb-5 text-sm text-muted-foreground">{children}</p>
}
