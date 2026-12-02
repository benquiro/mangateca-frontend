import { keepPreviousData } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router'

import { useListContactMessages } from '@/shared/api/generated/endpoints/admin-contact/admin-contact'
import type {
  ContactMessageSummaryResponse,
  ListContactMessagesParams,
} from '@/shared/api/generated/model'
import { DataTable } from '@/shared/components/DataTable'
import { TablePagination } from '@/shared/components/TablePagination'
import { formatNumber, formatTime } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { recentDay } from '../shared/recentDay'
import { useTitleFocus } from '../shared/useTitleFocus'
import { MessageDialog } from './MessageDialog'
import { MessageRef } from './MessageLinks'
import { SUBJECT_LABEL } from './subjects'

const PAGE_SIZE = 20
type Tab = 'PENDING' | 'HANDLED' | 'ALL'
const TABS: readonly Tab[] = ['PENDING', 'HANDLED', 'ALL']
const EMPTY: Record<Tab, { title: string; hint: string }> = {
  PENDING: {
    title: 'No hay mensajes por atender',
    hint: 'Los nuevos mensajes del formulario de contacto aparecerán aquí.',
  },
  HANDLED: { title: 'Sin mensajes', hint: 'Aún no hay mensajes atendidos.' },
  ALL: { title: 'Sin mensajes', hint: 'Los mensajes del formulario de contacto aparecerán aquí.' },
}

function MessageRow({
  message,
  onOpen,
}: {
  message: ContactMessageSummaryResponse
  onOpen: () => void
}) {
  const pending = message.status === 'PENDING'
  return (
    <li className="group relative flex items-start gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-muted">
      <span
        className={cn('mt-1.5 size-2 shrink-0 rounded-full', pending && 'bg-primary')}
        {...(pending ? { role: 'img', 'aria-label': 'Sin atender' } : { 'aria-hidden': true })}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2 text-[0.8125rem]">
          <button
            type="button"
            onClick={onOpen}
            className={cn(
              "rounded-sm text-start after:absolute after:inset-0 after:content-['']",
              pending ? 'font-bold' : 'font-medium',
            )}
          >
            {message.name}
          </button>
          <span className="truncate text-xs text-muted-foreground">{message.email}</span>
        </span>
        <span className="mt-1.5 flex items-center gap-3 text-xs">
          <span className="rounded-sm bg-muted px-1.5 py-0.5 font-semibold text-muted-foreground">
            {message.subject ? SUBJECT_LABEL[message.subject] : ''}
          </span>
          <MessageRef orderId={message.orderId} productId={message.productId} />
        </span>
        {message.messageExcerpt && (
          <span className="mt-1.5 line-clamp-2 block text-[0.8125rem] text-muted-foreground">
            {message.messageExcerpt}
          </span>
        )}
      </span>
      {message.createdAt && (
        <time
          dateTime={message.createdAt}
          className="shrink-0 text-end text-xs text-muted-foreground tabular-nums"
        >
          <span className="block">{recentDay(message.createdAt)}</span>
          <span className="block">{formatTime(message.createdAt)}</span>
        </time>
      )}
    </li>
  )
}

/** A14 · Mensajes (`/admin/messages`): the contact-form inbox, pending first; the filter and page live in the URL. */
export function MessagesPage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('status') as Tab
  const tab = TABS.includes(raw) ? raw : 'PENDING'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const [opened, setOpened] = useState<ContactMessageSummaryResponse>()
  // A handled message leaves the pending list and takes its row, and the focus, with it.
  const { titleRef, focusTitle } = useTitleFocus()

  const change = (patch: { status?: Tab; page?: number }) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      if ('status' in patch) {
        if (patch.status === 'PENDING') next.delete('status')
        else next.set('status', patch.status ?? '')
      }
      if (patch.page && patch.page > 1) next.set('page', String(patch.page))
      else next.delete('page')
      return next
    })

  const query: ListContactMessagesParams = {
    size: PAGE_SIZE,
    ...(page > 1 && { page: page - 1 }),
    ...(tab !== 'ALL' && { status: tab }),
  }
  const messages = useListContactMessages(query, { query: { placeholderData: keepPreviousData } })
  // Same request as the sidebar counter, so the number is the same one and costs nothing extra.
  const pending = useListContactMessages({ status: 'PENDING', size: 1 }).data?.page?.totalElements

  const rows = messages.data?.content ?? []
  const total = messages.data?.page?.totalElements ?? 0

  return (
    <>
      <title>Mangateca · Mensajes</title>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-[1.75rem] font-extrabold tracking-tight outline-none"
      >
        Mensajes
      </h1>
      <p role="status" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
        {pending === undefined
          ? ''
          : pending === 0
            ? 'Todo atendido'
            : `${formatNumber(pending)} sin atender`}
      </p>

      <div className="mt-6">
        <ToggleGroup
          variant="segmented"
          className="flex-wrap"
          aria-label="Filtrar mensajes"
          value={tab}
          options={[
            { value: 'PENDING', label: 'Sin atender', count: pending || undefined },
            { value: 'HANDLED', label: 'Atendidos' },
            { value: 'ALL', label: 'Todos' },
          ]}
          onValueChange={(status) => change({ status })}
        />
      </div>

      <DataTable
        label="Mensajes"
        query={messages}
        isEmpty={rows.length === 0}
        noResults={EMPTY[tab]}
        footer={
          <TablePagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            onChange={(next) => change({ page: next })}
          />
        }
      >
        <ul role="list" className="divide-y">
          {rows.map((message) => (
            <MessageRow key={message.id} message={message} onOpen={() => setOpened(message)} />
          ))}
        </ul>
      </DataTable>
      <p className="mt-3 text-xs text-muted-foreground">
        Los mensajes llegan desde el formulario de contacto. Responde por correo y márcalos como
        atendidos.
      </p>

      {opened && (
        <MessageDialog
          message={opened}
          onClose={(handled) => {
            setOpened(undefined)
            if (handled) focusTitle()
          }}
        />
      )}
    </>
  )
}
