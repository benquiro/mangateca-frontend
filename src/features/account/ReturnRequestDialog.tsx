import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'

import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { getGetMyOrderQueryKey } from '@/shared/api/generated/endpoints/orders/orders'
import { useCreateReturnRequest } from '@/shared/api/generated/endpoints/returns/returns'
import type { ReturnRequestResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { formatDayMonth, formatOrderRef } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { CharacterCounter } from '@/shared/ui/character-counter'
import { ChoiceControl, Radio } from '@/shared/ui/choice'
import { Field } from '@/shared/ui/field'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

import {
  RETURN_REASONS,
  RETURN_WINDOW_DAYS,
  type ReturnableLine,
  type ReturnReason,
} from './return-window'

const COMMENT_MAX_LENGTH = 1000

/** The answers that mean the order cannot be returned any more: the page explains and closes the form. */
const BLOCKING = new Set(['order-not-delivered', 'return-window-closed'])

interface ReturnRequestDialogProps {
  orderId: string
  lines: ReturnableLine[]
  /** Last day to ask for it. */
  deadline: Date | null
  onSent: (request: ReturnRequestResponse) => void
  /** The order can no longer be returned: the message goes to the page. */
  onBlocked: (message: string) => void
  onClose: () => void
}

/**
 * "Solicitar devolución": which products (and how many units), why, and an optional comment. The
 * units come from `lines` (what no other request holds); nothing is sent without a product and a
 * reason, and the group that fails gets the focus.
 */
export function ReturnRequestDialog({
  orderId,
  lines,
  deadline,
  onSent,
  onBlocked,
  onClose,
}: ReturnRequestDialogProps) {
  const queryClient = useQueryClient()
  const create = useCreateReturnRequest()
  const [picked, setPicked] = useState<Record<string, number>>({})
  const [reason, setReason] = useState<ReturnReason | null>(null)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState<{ lines?: string; reason?: string }>({})
  const [failure, setFailure] = useState<string | null>(null)
  const linesGroup = useRef<HTMLFieldSetElement>(null)
  const reasonGroup = useRef<HTMLFieldSetElement>(null)

  const dirty = Object.keys(picked).length > 0 || reason !== null || comment.trim() !== ''

  function toggle(line: ReturnableLine, checked: boolean) {
    setErrors((current) => ({ ...current, lines: undefined }))
    setPicked((current) => {
      const next = { ...current }
      if (checked) next[line.id] = line.left
      else delete next[line.id]
      return next
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const chosen = lines.filter((line) => picked[line.id] !== undefined)
    const next = {
      lines: chosen.length === 0 ? 'Elige al menos un producto.' : undefined,
      reason: reason === null ? 'Elige un motivo.' : undefined,
    }
    setErrors(next)
    if (next.lines) return linesGroup.current?.querySelector('input')?.focus()
    if (next.reason || reason === null) return reasonGroup.current?.querySelector('input')?.focus()

    setFailure(null)
    const trimmed = comment.trim()
    try {
      const request = await create.mutateAsync({
        orderId,
        data: {
          lines: chosen.map((line) => ({
            orderLineId: line.id,
            quantity: Math.min(picked[line.id], line.left),
          })),
          reason,
          ...(trimmed ? { comment: trimmed } : {}),
        },
      })
      onSent(request)
    } catch (error) {
      const type = isApiError(error) ? error.type : null
      // The order changed under the customer's feet: reload it so the page shows the real state.
      if (type) void queryClient.invalidateQueries({ queryKey: getGetMyOrderQueryKey(orderId) })
      if (type && BLOCKING.has(type)) return onBlocked(toUserMessage(error))
      setFailure(toUserMessage(error))
    }
  }

  return (
    <FormDialog
      size="lg"
      title="Solicitar devolución"
      description={
        <>
          Pedido {formatOrderRef(orderId)}
          {deadline ? (
            <>
              {' · Puedes pedirla hasta el '}
              <span className="font-semibold text-foreground">{formatDayMonth(deadline)}</span>
              {`, ${RETURN_WINDOW_DAYS} días después de la entrega.`}
            </>
          ) : null}
        </>
      }
      dirty={dirty}
      discardSubject="solicitud"
      submitLabel="Enviar solicitud"
      busy={create.isPending}
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={onClose}
    >
      <fieldset ref={linesGroup} aria-describedby={errors.lines ? 'return-lines-error' : undefined}>
        <legend className="mb-1.5 text-[0.8125rem] font-semibold">¿Qué quieres devolver?</legend>
        <ul role="list" className="divide-y rounded-xl px-4 shadow-border">
          {lines.map((line) => {
            const checked = picked[line.id] !== undefined
            return (
              <li key={line.id} className="flex items-center gap-3 py-3">
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <ChoiceControl
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => toggle(line, event.target.checked)}
                  />
                  <ProductCover coverUrl={line.coverUrl} size="thumb" className="w-9" />
                  <span className="truncate text-sm font-semibold">{line.title}</span>
                </label>
                {line.left > 1 ? (
                  <Select
                    aria-label={`Unidades de ${line.title}`}
                    disabled={!checked}
                    value={picked[line.id] ?? line.left}
                    className="tabular-nums"
                    onChange={(event) =>
                      setPicked((current) => ({
                        ...current,
                        [line.id]: Number(event.target.value),
                      }))
                    }
                  >
                    {Array.from({ length: line.left }, (_, index) => (
                      <option key={index + 1} value={index + 1}>
                        {index + 1} de {line.left}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <span className="text-[0.8125rem] text-muted-foreground">1 unidad</span>
                )}
              </li>
            )
          })}
        </ul>
        {errors.lines && (
          <p id="return-lines-error" className="mt-1.5 text-xs font-semibold text-destructive">
            {errors.lines}
          </p>
        )}
      </fieldset>

      <fieldset
        ref={reasonGroup}
        aria-describedby={errors.reason ? 'return-reason-error' : undefined}
      >
        <legend className="mb-1.5 text-[0.8125rem] font-semibold">Motivo</legend>
        <div className={cn('grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2')}>
          {(Object.entries(RETURN_REASONS) as [ReturnReason, string][]).map(([value, label]) => (
            <Radio
              key={value}
              name="reason"
              value={value}
              label={label}
              checked={reason === value}
              onChange={() => {
                setReason(value)
                setErrors((current) => ({ ...current, reason: undefined }))
              }}
            />
          ))}
        </div>
        {errors.reason && (
          <p id="return-reason-error" className="mt-1.5 text-xs font-semibold text-destructive">
            {errors.reason}
          </p>
        )}
      </fieldset>

      <Field
        label="Comentario"
        optional
        aside={<CharacterCounter length={comment.length} max={COMMENT_MAX_LENGTH} />}
      >
        {(field) => (
          <Textarea
            rows={3}
            maxLength={COMMENT_MAX_LENGTH}
            placeholder="Cuéntanos qué pasó. Si llegó dañado, describe el daño."
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            {...field}
          />
        )}
      </Field>
    </FormDialog>
  )
}
