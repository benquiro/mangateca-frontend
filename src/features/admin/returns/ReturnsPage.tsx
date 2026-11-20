import { keepPreviousData } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { useListReturnRequests } from '@/shared/api/generated/endpoints/admin-returns/admin-returns'
import { ListReturnRequestsStatus, type ReturnRequestResponse } from '@/shared/api/generated/model'
import { EmptyState } from '@/shared/components/EmptyState'
import { TablePagination } from '@/shared/components/TablePagination'
import { pluralize } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { ReturnCard, type ReturnAction } from './ReturnCard'
import { ReturnDecisionDialog } from './ReturnDecisionDialog'
import { ReturnReceiptDialog } from './ReturnReceiptDialog'

const PAGE_SIZE = 25
const STATUSES = Object.values(ListReturnRequestsStatus) as string[]

/** A7 · Devoluciones (`/admin/returns`): no `status` in the URL means pending, `ALL` means no filter. */
export function ReturnsPage() {
  const [params, setParams] = useSearchParams()
  const rawStatus = params.get('status') ?? ''
  const status = rawStatus === 'ALL' || STATUSES.includes(rawStatus) ? rawStatus : 'PENDING'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const [dialog, setDialog] = useState<{ request: ReturnRequestResponse; action: ReturnAction }>()
  const title = useRef<HTMLHeadingElement>(null)

  // After an action the card's buttons change or the card leaves the list: the focus goes to the title.
  const closeDialog = (changed: boolean) => {
    setDialog(undefined)
    if (changed) setTimeout(() => title.current?.focus(), 0)
  }

  const change = (patch: Record<string, string | undefined>) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined) next.delete(key)
        else next.set(key, value)
      }
      if (!('page' in patch)) next.delete('page')
      return next
    })

  const requests = useListReturnRequests(
    {
      size: PAGE_SIZE,
      ...(page > 1 && { page: page - 1 }),
      ...(status !== 'ALL' && { status: status as ListReturnRequestsStatus }),
    },
    { query: { placeholderData: keepPreviousData } },
  )
  // The same call as the sidebar counter: both read one cache entry.
  const pending = useListReturnRequests({ status: 'PENDING', size: 1 }).data?.page?.totalElements

  const rows = requests.data?.content ?? []
  const total = requests.data?.page?.totalElements ?? 0
  const subtitle =
    pending === undefined
      ? ''
      : pending === 0
        ? 'Nada pendiente'
        : pluralize(pending, 'solicitud pendiente', 'solicitudes pendientes')

  const options = [
    { value: 'PENDING', label: 'Pendientes', count: pending || undefined },
    { value: 'ACCEPTED', label: 'Por recibir' },
    { value: 'REFUND_FAILED', label: 'Reembolso fallido' },
    { value: 'REFUNDED', label: 'Reembolsadas' },
    { value: 'REJECTED', label: 'Rechazadas' },
    { value: 'ALL', label: 'Todas' },
  ]

  return (
    <>
      <title>Mangateca · Devoluciones</title>
      <h1
        ref={title}
        tabIndex={-1}
        className="text-[1.75rem] font-extrabold tracking-tight outline-none"
      >
        Devoluciones
      </h1>
      <p role="status" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
        {subtitle}
      </p>

      <div className="mt-5">
        <ToggleGroup
          variant="segmented"
          className="flex-wrap"
          aria-label="Estado"
          options={options}
          value={status}
          onValueChange={(value) => change({ status: value === 'PENDING' ? undefined : value })}
        />
      </div>

      <div className="mt-4 space-y-4" aria-busy={requests.isFetching || undefined}>
        {requests.isPending && (
          <>
            <Skeleton className="h-56 rounded-2xl" />
            <Skeleton className="h-56 rounded-2xl" />
          </>
        )}
        {requests.isError && (
          <Alert
            tone="error"
            action={
              <Button variant="ghost" size="sm" onClick={() => void requests.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(requests.error, { intent: 'load' })}
          </Alert>
        )}
        {requests.isSuccess &&
          (rows.length === 0 ? (
            status === 'PENDING' ? (
              <EmptyState icon={Check} title="No hay solicitudes pendientes">
                Cuando un cliente pida una devolución desde su pedido, aparecerá aquí.
              </EmptyState>
            ) : (
              <EmptyState icon={Check} title="No hay solicitudes">
                Prueba con otro estado.
              </EmptyState>
            )
          ) : (
            <>
              {rows.map((request) => (
                <ReturnCard
                  key={request.id}
                  request={request}
                  now={requests.dataUpdatedAt}
                  onAction={(action) => setDialog({ request, action })}
                />
              ))}
              <div className="overflow-hidden rounded-2xl bg-card surface">
                <TablePagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  total={total}
                  onChange={(next) => change({ page: next > 1 ? String(next) : undefined })}
                />
              </div>
            </>
          ))}
      </div>

      {dialog &&
        (dialog.action === 'receipt' ? (
          <ReturnReceiptDialog request={dialog.request} onClose={closeDialog} />
        ) : (
          <ReturnDecisionDialog
            request={dialog.request}
            kind={dialog.action}
            onClose={closeDialog}
          />
        ))}
    </>
  )
}
