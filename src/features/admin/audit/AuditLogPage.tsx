import { keepPreviousData } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'

import { useAdminListAuditEntries } from '@/shared/api/generated/endpoints/admin-audit/admin-audit'
import { useAdminListUsers } from '@/shared/api/generated/endpoints/admin-users/admin-users'
import {
  AdminAuditEntryResponseChangeType,
  ResourceType,
  type AdminAuditEntryResponse,
  type AdminListAuditEntriesParams,
} from '@/shared/api/generated/model'
import { AppliedFilterTag } from '@/shared/components/AppliedFilterTag'
import { DataTable } from '@/shared/components/DataTable'
import { FilterBar } from '@/shared/components/FilterBar'
import { TablePagination } from '@/shared/components/TablePagination'
import { formatTime } from '@/shared/lib/format'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

import { recentDay } from '../shared/recentDay'
import {
  auditTarget,
  CHANGE_GROUPS,
  CHANGE_LABEL,
  formatAuditValue,
  STOCK_REASON,
} from './auditValue'

const PAGE_SIZE = 50
const FILTER_KEYS = ['changeType', 'actorId', 'from', 'to', 'resourceType', 'resourceId'] as const
const CHANGE_TYPES = Object.values(AdminAuditEntryResponseChangeType) as string[]
const RESOURCE_TYPES = Object.values(ResourceType) as string[]
const DAY = /^\d{4}-\d{2}-\d{2}$/
const ONE_RESOURCE = {
  PRODUCT: 'Solo un producto',
  ORDER: 'Solo un pedido',
  REVIEW: 'Solo una reseña',
  ACCOUNT: 'Solo una cuenta',
} as const

/** "Desde" is the start of that day and "Hasta" the start of the next one: the API's `to` is exclusive. */
function dayBounds(from: string, to: string) {
  const start = (day: string, plus = 0) => {
    const date = new Date(`${day}T00:00:00`)
    date.setDate(date.getDate() + plus)
    return date.toISOString()
  }
  return { ...(from && { from: start(from) }), ...(to && { to: start(to, 1) }) }
}

function detail(entry: AdminAuditEntryResponse) {
  return [
    entry.reason ? (STOCK_REASON[entry.reason] ?? entry.reason) : null,
    entry.refundReference ? `Reembolso ${entry.refundReference}` : null,
    entry.note,
  ]
    .filter(Boolean)
    .join(' · ')
}

function AuditRow({ entry }: { entry: AdminAuditEntryResponse }) {
  const target = auditTarget(entry)
  const extra = detail(entry)
  return (
    <tr className="align-top">
      <td className="py-2.5 ps-5 whitespace-nowrap">
        <time dateTime={entry.occurredAt}>
          <span className="block">{recentDay(entry.occurredAt)}</span>
          <span className="block text-xs text-muted-foreground tabular-nums">
            {formatTime(entry.occurredAt)}
          </span>
        </time>
      </td>
      <td className="py-2.5 pe-4 font-semibold whitespace-nowrap">
        {CHANGE_LABEL[entry.changeType]}
      </td>
      <td className="py-2.5 pe-4">
        <Link to={target.to} className="text-brand-ink hover:underline">
          {target.text}
        </Link>
      </td>
      <td className="py-2.5 pe-4">
        <span className="tabular-nums">
          {entry.previousValue ? (
            <>
              <span className="text-muted-foreground line-through decoration-1">
                {formatAuditValue(entry.changeType, entry.previousValue)}
              </span>
              {' → '}
            </>
          ) : (
            <>
              <span className="text-muted-foreground">Inicial:</span>{' '}
            </>
          )}
          <span className="font-semibold">
            {formatAuditValue(entry.changeType, entry.newValue)}
          </span>
        </span>
        {extra && <span className="mt-0.5 block text-xs text-muted-foreground">{extra}</span>}
      </td>
      <td className="py-2.5 pe-5 text-muted-foreground">{entry.actor.email}</td>
    </tr>
  )
}

/** A16 · Auditoría (`/admin/audit-log`): read-only record of administrator changes; filters and page live in the URL. */
export function AuditLogPage() {
  const [params, setParams] = useSearchParams()
  const rawType = params.get('changeType') ?? ''
  const changeType = CHANGE_TYPES.includes(rawType) ? rawType : ''
  const actorId = params.get('actorId') ?? ''
  const rawFrom = params.get('from') ?? ''
  const rawTo = params.get('to') ?? ''
  const from = DAY.test(rawFrom) ? rawFrom : ''
  const to = DAY.test(rawTo) ? rawTo : ''
  // The API takes both or neither: a lone half would answer 400.
  const rawResourceType = params.get('resourceType') ?? ''
  const resourceId = params.get('resourceId') ?? ''
  const resourceType = RESOURCE_TYPES.includes(rawResourceType) && resourceId ? rawResourceType : ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filtered = FILTER_KEYS.some((key) => params.has(key))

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
  const clearFilters = () =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const key of [...FILTER_KEYS, 'page']) next.delete(key)
      return next
    })

  const query: AdminListAuditEntriesParams = {
    size: PAGE_SIZE,
    ...(page > 1 && { page: page - 1 }),
    ...(changeType && { changeType: changeType as AdminListAuditEntriesParams['changeType'] }),
    ...(actorId && { actorId }),
    ...(resourceType && {
      resourceType: resourceType as AdminListAuditEntriesParams['resourceType'],
      resourceId,
    }),
    ...dayBounds(from, to),
  }
  const entries = useAdminListAuditEntries(query, { query: { placeholderData: keepPreviousData } })
  const admins = useAdminListUsers({ role: 'ADMIN', size: 100 })
  const adminList = admins.data?.content ?? []

  const rows = entries.data?.content ?? []
  const total = entries.data?.page?.totalElements ?? 0

  return (
    <>
      <title>Mangateca · Auditoría</title>
      <h1 className="text-[1.75rem] font-extrabold tracking-tight">Auditoría</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Cambios hechos por administradores en productos, pedidos, reseñas y cuentas.
      </p>

      <div className="mt-6">
        <FilterBar filtered={filtered} onClear={clearFilters}>
          <label className="sr-only" htmlFor="audit-type">
            Tipo de cambio
          </label>
          <Select
            id="audit-type"
            value={changeType}
            onChange={(event) => change({ changeType: event.target.value || undefined })}
          >
            <option value="">Todos los cambios</option>
            {CHANGE_GROUPS.map(([group, types]) => (
              <optgroup key={group} label={group}>
                {types.map((type) => (
                  <option key={type} value={type}>
                    {CHANGE_LABEL[type]}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
          <label className="sr-only" htmlFor="audit-actor">
            Administrador
          </label>
          <Select
            id="audit-actor"
            value={adminList.some((admin) => admin.id === actorId) ? actorId : ''}
            onChange={(event) => change({ actorId: event.target.value || undefined })}
          >
            <option value="">Todos los administradores</option>
            {adminList.map((admin) => (
              <option key={admin.id} value={admin.id}>
                {admin.email}
              </option>
            ))}
          </Select>
          <span className="flex w-full items-center gap-2 text-[0.8125rem] text-muted-foreground sm:w-auto">
            <label className="sr-only" htmlFor="audit-from">
              Desde
            </label>
            <span className="min-w-0 flex-1 sm:w-40 sm:flex-none">
              <Input
                id="audit-from"
                type="date"
                className="h-9"
                value={from}
                onChange={(event) => change({ from: event.target.value || undefined })}
              />
            </span>
            –
            <label className="sr-only" htmlFor="audit-to">
              Hasta
            </label>
            <span className="min-w-0 flex-1 sm:w-40 sm:flex-none">
              <Input
                id="audit-to"
                type="date"
                className="h-9"
                value={to}
                onChange={(event) => change({ to: event.target.value || undefined })}
              />
            </span>
          </span>
          {resourceType && (
            <AppliedFilterTag
              label={ONE_RESOURCE[resourceType as keyof typeof ONE_RESOURCE]}
              onRemove={() => change({ resourceType: undefined, resourceId: undefined })}
            />
          )}
        </FilterBar>
      </div>

      <DataTable
        label="Registro de cambios"
        query={entries}
        isEmpty={rows.length === 0}
        noResults={{
          title: 'Ningún cambio coincide',
          hint: 'Prueba con otras fechas o quita algún filtro.',
          onClear: filtered ? clearFilters : undefined,
        }}
        footer={
          <TablePagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            onChange={(next) => change({ page: next > 1 ? String(next) : undefined })}
          />
        }
      >
        <table className="w-full text-[0.8125rem]">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="py-2.5 ps-5 text-start font-semibold">
                Fecha
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold">
                Cambio
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold">
                Sobre
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold">
                Antes → después
              </th>
              <th scope="col" className="py-2.5 pe-5 text-start font-semibold">
                Administrador
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((entry) => (
              <AuditRow key={entry.id} entry={entry} />
            ))}
          </tbody>
        </table>
      </DataTable>
      <p className="mt-3 text-xs text-muted-foreground">
        El registro es de solo lectura: nadie puede editarlo ni borrarlo.
      </p>
    </>
  )
}
