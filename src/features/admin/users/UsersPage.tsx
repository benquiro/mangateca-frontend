import { keepPreviousData } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { useAdminListUsers } from '@/shared/api/generated/endpoints/admin-users/admin-users'
import {
  AdminListUsersRole,
  AdminListUsersStatus,
  type AdminListUsersParams,
  type AdminUserResponse,
} from '@/shared/api/generated/model'
import { DataTable, RowArrow, RowLink } from '@/shared/components/DataTable'
import { FilterBar } from '@/shared/components/FilterBar'
import { SearchInput } from '@/shared/components/SearchInput'
import { TablePagination } from '@/shared/components/TablePagination'
import { DEBOUNCE_MS } from '@/shared/hooks/useDebouncedValue'
import { formatDate, formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Select } from '@/shared/ui/select'

import { initials } from '../shared/initials'
import { useTitleFocus } from '../shared/useTitleFocus'
import { UserStatusPill } from './UserStatusPill'

const PAGE_SIZE = 20
const FILTER_KEYS = ['q', 'role', 'status'] as const
const ROLES = Object.values(AdminListUsersRole) as string[]
const STATUSES = Object.values(AdminListUsersStatus) as string[]
const ROLE_LABEL = { CUSTOMER: 'Cliente', ADMIN: 'Administrador' } as const

function UserRow({ user, isSelf }: { user: AdminUserResponse; isSelf: boolean }) {
  const admin = user.role === 'ADMIN'
  return (
    <tr className="group relative transition-colors duration-150 hover:bg-muted">
      <td className="py-2.5 ps-4 pe-2 sm:ps-5">
        <span className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold',
              admin ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground',
            )}
          >
            {initials(user.displayName)}
          </span>
          <span className="min-w-0">
            <RowLink to={`/admin/users/${user.id}`} className="block truncate font-semibold">
              {user.displayName}
              {isSelf && <span className="font-medium text-muted-foreground"> (tú)</span>}
            </RowLink>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
            {/* Narrow screens drop Rol, Estado and Alta: they are read here. */}
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 sm:hidden">
              <UserStatusPill status={user.status} temporarilyLocked={user.temporarilyLocked} />
              <span className="text-xs text-muted-foreground">
                {ROLE_LABEL[user.role]} · {formatDate(user.createdAt)}
              </span>
            </span>
          </span>
        </span>
      </td>
      <td className={cn('py-2.5 max-sm:hidden', admin ? 'font-semibold' : 'text-muted-foreground')}>
        {ROLE_LABEL[user.role]}
      </td>
      <td className="py-2.5 max-sm:hidden">
        <UserStatusPill status={user.status} temporarilyLocked={user.temporarilyLocked} />
      </td>
      <td className="py-2.5 whitespace-nowrap text-muted-foreground tabular-nums max-sm:hidden">
        <time dateTime={user.createdAt}>{formatDate(user.createdAt)}</time>
      </td>
      <RowArrow className="max-sm:hidden" />
    </tr>
  )
}

/** A12 · Usuarios (`/admin/users`): filters and page live in the URL; the order is fixed (newest first). */
export function UsersPage() {
  const { user: me } = useSession()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const rawRole = params.get('role') ?? ''
  const rawStatus = params.get('status') ?? ''
  const role = ROLES.includes(rawRole) ? rawRole : ''
  const status = STATUSES.includes(rawStatus) ? rawStatus : ''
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

  // shortcut: the search box reads the URL only on mount; "back" does not refill it, upgrade with a controlled field if it matters.
  const [searchKey, setSearchKey] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const onSearch = (value: string) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => change({ q: value.trim() || undefined }), DEBOUNCE_MS)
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

  const query: AdminListUsersParams = {
    size: PAGE_SIZE,
    ...(page > 1 && { page: page - 1 }),
    ...(q && { q }),
    ...(role && { role: role as AdminListUsersRole }),
    ...(status && { status: status as AdminListUsersStatus }),
  }
  const users = useAdminListUsers(query, { query: { placeholderData: keepPreviousData } })
  // shortcut: no summary endpoint, so the header reads `totalElements` of two one-row calls; upgrade if the API gains one.
  const accounts = useAdminListUsers({ size: 1 })
  const admins = useAdminListUsers({ size: 1, role: AdminListUsersRole.ADMIN })

  const total = users.data?.page?.totalElements ?? 0
  const rows = users.data?.content ?? []
  const accountCount = accounts.data?.page?.totalElements
  const adminCount = admins.data?.page?.totalElements
  const subtitle =
    accountCount === undefined || adminCount === undefined
      ? ''
      : accountCount === 0
        ? 'Sin cuentas'
        : `${formatNumber(accountCount)} ${accountCount === 1 ? 'cuenta' : 'cuentas'} · ${formatNumber(adminCount)} ${adminCount === 1 ? 'administrador' : 'administradores'}`

  return (
    <>
      <title>Mangateca · Usuarios</title>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-[1.75rem] font-extrabold tracking-tight outline-none"
      >
        Usuarios
      </h1>
      <p role="status" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
        {subtitle}
      </p>

      <FilterBar filtered={filtered} onClear={clearFilters}>
        <div className="w-80 max-w-full">
          <SearchInput
            key={searchKey}
            id="user-search"
            label="Buscar usuarios"
            placeholder="Buscar por nombre o correo"
            defaultValue={q}
            maxLength={100}
            // As tall as the selects beside it (the prototype uses 36px for the three).
            className="h-9"
            onChange={(event) => onSearch(event.target.value)}
          />
        </div>
        <label className="sr-only" htmlFor="user-role">
          Rol
        </label>
        <Select
          id="user-role"
          value={role}
          onChange={(event) => change({ role: event.target.value || undefined })}
        >
          <option value="">Todos los roles</option>
          <option value="CUSTOMER">Clientes</option>
          <option value="ADMIN">Administradores</option>
        </Select>
        <label className="sr-only" htmlFor="user-status">
          Estado
        </label>
        <Select
          id="user-status"
          value={status}
          onChange={(event) => change({ status: event.target.value || undefined })}
        >
          <option value="">Todos los estados</option>
          <option value="ENABLED">Habilitados</option>
          <option value="BLOCKED">Bloqueados</option>
        </Select>
      </FilterBar>

      <DataTable
        label="Usuarios"
        query={users}
        isEmpty={rows.length === 0}
        noResults={{
          title: 'Ningún usuario coincide',
          hint: 'Prueba con otro nombre o correo, o quita algún filtro.',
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
              <th scope="col" className="py-2.5 ps-4 text-start font-semibold sm:ps-5">
                Usuario
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold max-sm:hidden">
                Rol
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold max-sm:hidden">
                Estado
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold max-sm:hidden">
                Alta
              </th>
              <th scope="col" className="w-12 max-sm:hidden">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((user) => (
              <UserRow key={user.id} user={user} isSelf={user.id === me?.id} />
            ))}
          </tbody>
        </table>
      </DataTable>
      <p className="mt-3 text-xs text-muted-foreground">
        Las cuentas nuevas aparecen primero. El bloqueo se cambia desde la ficha de cada usuario.
      </p>
    </>
  )
}
