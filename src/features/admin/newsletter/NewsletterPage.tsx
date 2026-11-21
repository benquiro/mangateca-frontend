import { keepPreviousData } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import {
  useGetNewsletterSummary,
  useListNewsletterSubscriptions,
} from '@/shared/api/generated/endpoints/admin-newsletter/admin-newsletter'
import type {
  ListNewsletterSubscriptionsParams,
  NewsletterSubscriptionResponse,
} from '@/shared/api/generated/model'
import { DataTable } from '@/shared/components/DataTable'
import { InlineNotice } from '@/shared/components/InlineNotice'
import { SearchInput } from '@/shared/components/SearchInput'
import { TablePagination } from '@/shared/components/TablePagination'
import { DEBOUNCE_MS } from '@/shared/hooks/useDebouncedValue'
import { formatDate, formatNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { useTitleFocus } from '../shared/useTitleFocus'
import { downloadActiveSubscribers } from './exportCsv'

const PAGE_SIZE = 20
type Tab = 'ACTIVE' | 'UNSUBSCRIBED' | 'ALL'
const TABS: readonly Tab[] = ['ACTIVE', 'UNSUBSCRIBED', 'ALL']

const PILL = {
  ACTIVE: { label: 'Suscrito', className: 'bg-accent text-brand-ink' },
  UNSUBSCRIBED: { label: 'Dado de baja', className: 'bg-muted text-muted-foreground' },
  // Signed up but has not clicked the confirmation link yet: only the "Todos" view lists them.
  PENDING: { label: 'Sin confirmar', className: 'bg-notice-warning-bg text-notice-warning' },
} as const

const EMPTY: Record<Tab, { title: string; hint: string }> = {
  ACTIVE: {
    title: 'Aún no hay suscriptores',
    hint: 'Las personas que se suscriban desde la tienda aparecerán aquí.',
  },
  UNSUBSCRIBED: { title: 'Aún no hay bajas', hint: 'Quienes se den de baja aparecerán aquí.' },
  ALL: {
    title: 'Aún no hay suscriptores',
    hint: 'Las personas que se suscriban desde la tienda aparecerán aquí.',
  },
}

function Stat({ value, label }: { value: number | undefined; label: string }) {
  return (
    <div className="px-5">
      <p className="text-2xl font-extrabold tabular-nums">
        {value === undefined ? '—' : formatNumber(value)}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function SubscriptionRow({ subscription }: { subscription: NewsletterSubscriptionResponse }) {
  const pill = PILL[subscription.status ?? 'ACTIVE']
  const since = subscription.confirmedAt ?? subscription.createdAt
  return (
    <tr>
      <td className="py-2.5 ps-4 pe-2 sm:ps-5">
        {subscription.email ? (
          <span className="font-semibold break-all">{subscription.email}</span>
        ) : (
          // The API deletes the address when someone unsubscribes.
          <span className="text-muted-foreground">Correo eliminado</span>
        )}
        {/* Narrow screens drop "Suscrito el" and "Baja el": they are read here. */}
        <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums sm:hidden">
          {[
            since && `Suscrito el ${formatDate(since)}`,
            subscription.unsubscribedAt && `Baja el ${formatDate(subscription.unsubscribedAt)}`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </td>
      <td className="py-2.5">
        <span
          className={cn(
            'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap',
            pill.className,
          )}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {pill.label}
        </span>
      </td>
      <td className="py-2.5 whitespace-nowrap text-muted-foreground tabular-nums max-sm:hidden">
        {since ? formatDate(since) : '—'}
      </td>
      <td className="py-2.5 pe-5 whitespace-nowrap text-muted-foreground tabular-nums max-sm:hidden">
        {subscription.unsubscribedAt ? formatDate(subscription.unsubscribedAt) : '—'}
      </td>
    </tr>
  )
}

/** A15 · Boletín (`/admin/newsletter`): who is subscribed, and the CSV for the external mail tool. The panel does not send. */
export function NewsletterPage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('status') as Tab
  const tab = TABS.includes(raw) ? raw : 'ACTIVE'
  const q = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)

  /** A new filter starts again from page one. */
  const change = (patch: { status?: Tab; q?: string; page?: number }) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      if ('status' in patch) {
        if (patch.status === 'ACTIVE') next.delete('status')
        else next.set('status', patch.status ?? '')
      }
      if ('q' in patch) {
        if (patch.q) next.set('q', patch.q)
        else next.delete('q')
      }
      if (patch.page && patch.page > 1) next.set('page', String(patch.page))
      else next.delete('page')
      return next
    })

  // shortcut: the search box reads the URL only on mount; "back" does not refill it, upgrade with a controlled field if it matters.
  const [searchKey, setSearchKey] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const onSearch = (value: string) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => change({ q: value.trim() }), DEBOUNCE_MS)
  }
  // The button that clears the search disappears with it: the focus goes to the title.
  const { titleRef, focusTitle } = useTitleFocus()
  const clearSearch = () => {
    clearTimeout(timer.current)
    setSearchKey((key) => key + 1)
    change({ q: '' })
    focusTitle()
  }

  const query: ListNewsletterSubscriptionsParams = {
    size: PAGE_SIZE,
    ...(page > 1 && { page: page - 1 }),
    ...(tab !== 'ALL' && { status: tab }),
    ...(q && { q }),
  }
  const subscriptions = useListNewsletterSubscriptions(query, {
    query: { placeholderData: keepPreviousData },
  })
  const summary = useGetNewsletterSummary()

  const [exporting, setExporting] = useState(false)
  const [exportFailure, setExportFailure] = useState<unknown>()
  async function exportCsv() {
    setExporting(true)
    setExportFailure(undefined)
    try {
      await downloadActiveSubscribers()
    } catch (error) {
      setExportFailure(error)
    } finally {
      setExporting(false)
    }
  }

  const rows = subscriptions.data?.content ?? []
  const total = subscriptions.data?.page?.totalElements ?? 0
  const announcement =
    !subscriptions.isSuccess || subscriptions.isFetching
      ? ''
      : total === 0
        ? 'Ninguna suscripción'
        : `${formatNumber(total)} ${total === 1 ? 'suscripción' : 'suscripciones'}`
  const noResults = q
    ? {
        title: 'Ningún correo coincide',
        hint: 'Prueba con otro correo o quita la búsqueda.',
        onClear: clearSearch,
      }
    : EMPTY[tab]

  return (
    <>
      <title>Mangateca · Boletín</title>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="text-[1.75rem] font-extrabold tracking-tight outline-none"
          >
            Boletín
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Suscripciones desde el inicio y el pie de la tienda.
          </p>
        </div>
        <Button
          variant="secondary"
          className="h-10 px-4"
          busy={exporting}
          busyLabel="Exportando…"
          disabled={!summary.data?.activeCount}
          onClick={() => void exportCsv()}
        >
          <Download aria-hidden="true" />
          Exportar activos (CSV)
        </Button>
      </div>
      {exportFailure !== undefined && (
        <div role="alert" className="mt-2">
          <InlineNotice tone="error">
            {toUserMessage(exportFailure, { audience: 'admin' })}
          </InlineNotice>
        </div>
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>

      <section
        aria-label="Resumen"
        className="mt-6 grid grid-cols-1 divide-y rounded-2xl bg-card py-4 surface sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <Stat value={summary.data?.activeCount} label="Suscriptores activos" />
        <Stat value={summary.data?.signupsLast30Days} label="Altas en los últimos 30 días" />
        <Stat value={summary.data?.unsubscribesLast30Days} label="Bajas en los últimos 30 días" />
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ToggleGroup
          variant="segmented"
          aria-label="Filtrar suscripciones"
          value={tab}
          options={[
            { value: 'ACTIVE', label: 'Activos' },
            { value: 'UNSUBSCRIBED', label: 'Bajas' },
            { value: 'ALL', label: 'Todos' },
          ]}
          onValueChange={(status) => change({ status })}
        />
        <div className="w-80 max-w-full">
          <SearchInput
            key={searchKey}
            id="newsletter-search"
            label="Buscar por correo"
            placeholder="Buscar por correo"
            defaultValue={q}
            maxLength={254}
            className="h-9"
            onChange={(event) => onSearch(event.target.value)}
          />
        </div>
      </div>

      <DataTable
        label="Suscripciones"
        query={subscriptions}
        isEmpty={rows.length === 0}
        noResults={noResults}
        footer={
          <TablePagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            onChange={(next) => change({ page: next })}
          />
        }
      >
        <table className="w-full text-[0.8125rem]">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="py-2.5 ps-4 text-start font-semibold sm:ps-5">
                Correo
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold">
                Estado
              </th>
              <th scope="col" className="py-2.5 text-start font-semibold max-sm:hidden">
                Suscrito el
              </th>
              <th scope="col" className="py-2.5 pe-5 text-start font-semibold max-sm:hidden">
                Baja el
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((subscription) => (
              <SubscriptionRow key={subscription.id} subscription={subscription} />
            ))}
          </tbody>
        </table>
      </DataTable>
    </>
  )
}
