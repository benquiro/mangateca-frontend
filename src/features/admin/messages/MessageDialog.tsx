import { useQueryClient } from '@tanstack/react-query'
import { Mail } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import {
  getGetContactMessageQueryKey,
  getListContactMessagesQueryKey,
  useGetContactMessage,
  useUpdateContactMessageStatus,
} from '@/shared/api/generated/endpoints/admin-contact/admin-contact'
import type { ContactMessageSummaryResponse } from '@/shared/api/generated/model'
import { InlineNotice } from '@/shared/components/InlineNotice'
import { useToast } from '@/shared/hooks/useToast'
import { formatDateTime } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { Skeleton } from '@/shared/ui/skeleton'

import { initials } from '../shared/initials'
import { MessageAccount, MessageRef } from './MessageLinks'
import { SUBJECT_LABEL } from './subjects'

/**
 * The whole message. Answers go by e-mail ("Responder por correo" opens the mail client); the panel
 * only marks it as handled, or as pending again.
 */
export function MessageDialog({
  message,
  onClose,
}: {
  message: ContactMessageSummaryResponse
  /** `handled`: the status was just changed, so the message may have left the list the page shows. */
  onClose: (handled?: boolean) => void
}) {
  const id = message.id ?? ''
  const queryClient = useQueryClient()
  const toasts = useToast()
  const detail = useGetContactMessage(id)
  const mutation = useUpdateContactMessageStatus()
  const [failure, setFailure] = useState<unknown>()
  const close = useRef<HTMLButtonElement>(null)
  // The dialog opens in its own effect, which runs first: only then can a button take the focus.
  useEffect(() => close.current?.focus(), [])
  const subject = message.subject ? SUBJECT_LABEL[message.subject] : ''
  const pending = (detail.data?.status ?? message.status) === 'PENDING'

  async function markAs(status: 'HANDLED' | 'PENDING') {
    setFailure(undefined)
    try {
      const updated = await mutation.mutateAsync({ id, data: { status } })
      queryClient.setQueryData(getGetContactMessageQueryKey(id), updated)
      // The list and the sidebar counter share this key prefix.
      void queryClient.invalidateQueries({ queryKey: getListContactMessagesQueryKey() })
      toasts.message(status === 'HANDLED' ? 'Mensaje atendido' : 'Mensaje marcado como sin atender')
      onClose(true)
    } catch (error) {
      setFailure(error)
    }
  }

  const mailto = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${subject}`)}`

  return (
    <Dialog
      size="lg"
      title={
        <>
          {subject}
          {(message.orderId || message.productId) && (
            <>
              {' · '}
              <MessageRef
                orderId={message.orderId}
                productId={message.productId}
                className="font-bold text-brand-ink hover:underline"
              />
            </>
          )}
        </>
      }
      description={message.createdAt ? formatDateTime(message.createdAt) : undefined}
      onCancel={() => onClose()}
      footer={
        <>
          <Button ref={close} variant="secondary" onClick={() => onClose()}>
            Cerrar
          </Button>
          <Button
            variant={pending ? 'primary' : 'secondary'}
            busy={mutation.isPending}
            busyLabel="Guardando…"
            disabled={!detail.isSuccess}
            onClick={() => void markAs(pending ? 'HANDLED' : 'PENDING')}
          >
            {pending ? 'Marcar como atendido' : 'Marcar como sin atender'}
          </Button>
        </>
      }
    >
      <div className="mt-5 space-y-4">
        <div className="flex items-center gap-3 text-[0.8125rem]">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold text-muted-foreground"
          >
            {initials(message.name ?? '')}
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">
              {message.name} <MessageAccount userId={message.userId} />
            </span>
            <span className="block truncate text-muted-foreground">{message.email}</span>
          </span>
        </div>

        {detail.isPending && <Skeleton className="h-20 rounded-lg" />}
        {detail.isError && (
          <Alert
            tone="error"
            action={
              <Button variant="ghost" size="sm" onClick={() => void detail.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(detail.error, { intent: 'load' })}
          </Alert>
        )}
        {detail.isSuccess && (
          <p className="rounded-lg bg-muted/60 px-4 py-3 text-sm leading-relaxed whitespace-pre-line">
            {detail.data.message}
          </p>
        )}

        <Button asChild variant="secondary" size="sm">
          <a href={mailto}>
            <Mail aria-hidden="true" />
            Responder por correo
          </a>
        </Button>

        {failure !== undefined && (
          <div role="alert">
            <InlineNotice tone="error">
              {toUserMessage(failure, { audience: 'admin' })}
            </InlineNotice>
          </div>
        )}
      </div>
    </Dialog>
  )
}
