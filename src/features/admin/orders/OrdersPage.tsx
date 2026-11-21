import { keepPreviousData } from '@tanstack/react-query'
import { PackageOpen } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { useAdminGetPendingOrdersReport } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { useAdminListOrders } from '@/shared/api/generated/endpoints/admin-orders/admin-orders'
import {
  AdminListOrdersStatusItem,
  type AdminListOrdersParams,
  type AdminOrderSummaryResponse,
} from '@/shared/api/generated/model'
import { DataTable, RowArrow, RowLink } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/EmptyState'
import { FilterBar } from '@/shared/components/FilterBar'
import { SearchInput } from '@/shared/components/SearchInput'
import { TablePagination } from '@/shared/components/TablePagination'
import { OrderStatusBadge } from '@/shared/domain/order/OrderStatusBadge'
import { DEBOUNCE_MS } from '@/shared/hooks/useDebouncedValue'
import {
  formatClp,
  formatDate,
  formatNumber,
  formatOrderRef,
  formatTime,
} from '@/shared/lib/format'
import { Input } from '@/shared/ui/input'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { WaitingFlag } from '../shared/WaitingFlag'
import { useTitleFocus } from '../shared/useTitleFocus'
import { CANCELLATION_REASON } from './labels'

const PAGE_SIZE = 25
const FILTER_KEYS = ['status', 'customer', 'from', 'to'] as const
const STATUSES = Object.values(AdminListOrdersStatusItem) as string[]
const PERIOD_ERROR = 'Revisa las fechas: "Desde" no puede ser posterior a "Hasta".'

/** A day from the URL, or nothing: the API answers 400 to anything but `yyyy-MM-dd`. */
const asDay = (value: string | null) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : ''

/** The status of an order with what goes under it: how long a paid one has waited, or who cancelled. */
function OrderStatus({ order, now }: { order: AdminOrderSummaryResponse; now: number }) {
  return (
    <>
      <OrderStatusBadge status={order.status} />
      {order.status === 'PAID' && (
        // shortcut: the list has no payment date, so the wait counts from creation (payment is due within 30 minutes); upgrade if the summary gains `paidAt`.
        <WaitingFlag
          since={order.createdAt ?? ''}
          lateOnly
          now={now}
          className="mt-1 flex w-fit text-xs"
        />
      )}
      {order.status === 'CANCELLED' && order.cancellationReason && (
        <span className="mt-1 block text-xs text-muted-foreground">
          {CANCELLATION_REASON[order.cancellationReason]}
        </span>
      )}
    </>
  )
}

function OrderRow({ order, now }: { order: AdminOrderSummaryResponse; now: number }) {
  const createdAt = order.createdAt ?? ''
  return (
    <tr className="group relative transition-colors duration-150 hover:bg-muted">
      <td className="py-2.5 ps-4 pe-2 sm:ps-5">
        <RowLink to={`/admin/orders/${order.id}`} className="block font-semibold tabular-nums">
          {formatOrderRef(order.id ?? '')}
        </RowLink>
        {/* Narrow screens drop the Fecha and Estado columns and read both here. */}
        <span className="block text-xs text-muted-foreground sm:hidden">
          {formatDate(createdAt)}
        </span>
        <div className="mt-1.5 sm:hidden">
          <OrderStatus order={order} now={now} />
        </div>
      </td>
      <td className="py-2.5 whitespace-nowrap max-sm:hidden">
        <time dateTime={createdAt}>{formatDate(createdAt)}</time>
        <span className="block text-xs text-muted-foreground">{formatTime(createdAt)}</span>
      </td>
      <td className="max-w-24 py-2.5 sm:max-w-56">
        <span className="block truncate">{order.customerName}</span>
        <span className="block truncate text-xs text-muted-foreground">{order.customerEmail}</span>
      </td>
      <td className="py-2.5 text-end tabular-nums max-sm:hidden">{order.totalQuantity}</td>
      <td className="py-2.5 ps-2 text-end whitespace-nowrap tabular-nums sm:ps-0">
        {formatClp(order.total ?? 0)}
      </td>
      <td className="py-2.5 ps-8 max-sm:hidden">
        <OrderStatus order={order} now={now} />
      </td>
      <RowArrow className="max-sm:hidden" />
    </tr>
  )
}

function DateFilter({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="text-[0.8125rem] font-semibold">
          {label}
        </label>
        <div className="w-40">
          <Input
            id={id}
            type="date"
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

/** A5 · Pedidos (`/admin/orders`): filters and page live in the URL; the order is fixed (newest first). */
export function OrdersPage() {
  const [params, setParams] = useSearchParams()
  const rawStatus = params.get('status') ?? ''
  const status = STATUSES.includes(rawStatus) ? rawStatus : ''
  const customer = params.get('customer') ?? ''
  const from = asDay(params.get('from'))
  const to = asDay(params.get('to'))
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filtered = FILTER_KEYS.some((key) => params.has(key))
  const invalidPeriod = Boolean(from && to && from > to)

  /** A new filter starts again from page one unless the patch sets the page. */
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

  // shortcut: the search box reads the URL only on mount; "back" does not refill it, upgrade with a controlled field if it matters.
  const [searchKey, setSearchKey] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const onSearch = (value: string) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => change({ customer: value.trim() || undefined }), DEBOUNCE_MS)
  }
  // The button that clears the filters disappears with them: the focus goes to the title.
  const { titleRef, focusTitle } = useTitleFocus()
  // The button that clears the filters disappears with them: the focus goes to the title.
  const clearFilters = () => {
    clearTimeout(timer.current)
    setSearchKey((key) => key + 1)
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const key of [...FILTER_KEYS, 'page']) next.delete(key)
      return next
    })
    focusTitle()
  }

  const query: AdminListOrdersParams = {
    size: PAGE_SIZE,
    ...(page > 1 && { page: page - 1 }),
    ...(status && { status: [status as AdminListOrdersStatusItem] }),
    ...(customer && { customer }),
    ...(from && { from }),
    ...(to && { to }),
  }
  const orders = useAdminListOrders(query, {
    query: { placeholderData: keepPreviousData, enabled: !invalidPeriod },
  })
  const pending = useAdminGetPendingOrdersReport()

  const total = orders.data?.page?.totalElements
  const rows = orders.data?.content ?? []
  const noOrdersAtAll = total === 0 && !filtered

  const subtitle =
    invalidPeriod || total === undefined
      ? ''
      : total === 0
        ? filtered
          ? 'Sin resultados'
          : 'Sin pedidos'
        : `${formatNumber(total)} ${filtered ? (total === 1 ? 'resultado' : 'resultados') : 'pedidos'}`

  const statusOptions = [
    { value: '', label: 'Todos' },
    { value: 'PAID', label: 'Por enviar', count: pending.data?.paidCount },
    { value: 'PENDING_PAYMENT', label: 'Esperando pago', count: pending.data?.pendingPaymentCount },
    { value: 'SHIPPED', label: 'Enviados' },
    { value: 'DELIVERED', label: 'Entregados' },
    { value: 'CANCELLED', label: 'Cancelados' },
  ]

  return (
    <>
      <title>Mangateca · Pedidos</title>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-[1.75rem] font-extrabold tracking-tight outline-none"
      >
        Pedidos
      </h1>
      {/* Always mounted: a filter or a page change is announced. */}
      <p role="status" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
        {subtitle}
      </p>

      {noOrdersAtAll ? (
        <div className="mx-auto mt-10 max-w-sm">
          <EmptyState variant="page" icon={PackageOpen} title="Aún no hay pedidos">
            Cuando un cliente compre en la tienda, su pedido aparecerá aquí.
          </EmptyState>
        </div>
      ) : (
        <>
          {/* Six segments do not fit a phone: the control wraps onto more rows. */}
          <div className="mt-5">
            <ToggleGroup
              variant="segmented"
              className="flex-wrap"
              aria-label="Estado"
              options={statusOptions}
              value={status}
              onValueChange={(value) => change({ status: value || undefined })}
            />
          </div>
          <FilterBar filtered={filtered} onClear={clearFilters}>
            <div className="w-80 max-w-full">
              <SearchInput
                key={searchKey}
                id="order-search"
                label="Buscar por cliente"
                placeholder="Correo del cliente"
                defaultValue={customer}
                maxLength={254}
                onChange={(event) => onSearch(event.target.value)}
              />
            </div>
            <DateFilter
              id="order-from"
              label="Desde"
              value={from}
              error={invalidPeriod ? PERIOD_ERROR : undefined}
              onChange={(value) => change({ from: value || undefined })}
            />
            <DateFilter
              id="order-to"
              label="Hasta"
              value={to}
              onChange={(value) => change({ to: value || undefined })}
            />
          </FilterBar>

          {!invalidPeriod && (
            <DataTable
              label="Pedidos"
              query={orders}
              isEmpty={rows.length === 0}
              noResults={{
                title: 'Ningún pedido coincide',
                hint: 'Prueba con otro cliente, otras fechas o quita algún filtro.',
                onClear: clearFilters,
              }}
              footer={
                <TablePagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  total={total ?? 0}
                  onChange={(next) => change({ page: next > 1 ? String(next) : undefined })}
                />
              }
            >
              <table className="w-full text-[0.8125rem]">
                <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="py-2.5 ps-4 text-start font-semibold sm:ps-5">
                      Pedido
                    </th>
                    <th scope="col" className="py-2.5 text-start font-semibold max-sm:hidden">
                      Fecha
                    </th>
                    <th scope="col" className="py-2.5 text-start font-semibold">
                      Cliente
                    </th>
                    <th scope="col" className="py-2.5 text-end font-semibold max-sm:hidden">
                      Unidades
                    </th>
                    <th scope="col" className="py-2.5 text-end font-semibold">
                      Total
                    </th>
                    <th scope="col" className="py-2.5 ps-8 text-start font-semibold max-sm:hidden">
                      Estado
                    </th>
                    <th scope="col" className="w-12 max-sm:hidden">
                      <span className="sr-only">Abrir</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.map((order) => (
                    <OrderRow key={order.id} order={order} now={orders.dataUpdatedAt} />
                  ))}
                </tbody>
              </table>
            </DataTable>
          )}
        </>
      )}
    </>
  )
}
