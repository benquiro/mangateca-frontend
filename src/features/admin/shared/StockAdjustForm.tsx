import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'

import { isApiError } from '@/shared/api/api-error'
import { fieldMessages, toUserMessage } from '@/shared/api/errors'
import { getAdminGetLowStockReportQueryKey } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { getAdminListProductsQueryKey } from '@/shared/api/generated/endpoints/admin-products/admin-products'
import {
  getGetStockQueryKey,
  getListStockLevelsQueryKey,
  getListStockMovementsQueryKey,
  useCreateStockMovement,
} from '@/shared/api/generated/endpoints/admin-stock/admin-stock'
import type { StockResponse } from '@/shared/api/generated/model'
import { useToast } from '@/shared/hooks/useToast'
import { formatNumber, pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'
import { ToggleGroup } from '@/shared/ui/toggle-group'

const MAX_UNITS = 100_000

const REASONS = [
  { value: 'RESTOCK', label: 'Reposición', description: 'Llegaron unidades nuevas. Suma.' },
  { value: 'CORRECTION', label: 'Corrección', description: 'El conteo no coincide. Suma o resta.' },
  { value: 'LOSS', label: 'Pérdida', description: 'Se dañó o se perdió. Resta.' },
] as const

type Reason = (typeof REASONS)[number]['value']

const SIGNS = [
  { value: 'add', label: 'Sumar' },
  { value: 'subtract', label: 'Restar' },
] as const

interface StockAdjustFormProps {
  productId: string
  /** The stock as the API holds it; its `version` travels with the adjustment. */
  stock: StockResponse
  /** "Recargar" after a stale-stock-version: the caller fetches the stock again. */
  onReload: () => void
  /** The adjustment was applied (the history goes back to its first page). */
  onApplied?: () => void
  /** Adds "Cancelar" beside the submit button (the Inventory dialog). */
  onCancel?: () => void
  /** Inside a dialog that already has a title: no heading, no top border. */
  embedded?: boolean
}

/** "Ajustar stock": reason, units, note and a preview of what is left. Shared by the product's Stock tab and the Inventory dialog. */
export function StockAdjustForm({
  productId,
  stock,
  onReload,
  onApplied,
  onCancel,
  embedded,
}: StockAdjustFormProps) {
  const queryClient = useQueryClient()
  const toasts = useToast()
  const adjust = useCreateStockMovement()
  const unitsField = useRef<HTMLInputElement>(null)
  const [reason, setReason] = useState<Reason>('RESTOCK')
  const [sign, setSign] = useState<(typeof SIGNS)[number]['value']>('add')
  const [units, setUnits] = useState('')
  const [note, setNote] = useState('')
  const [unitsError, setUnitsError] = useState<string>()
  const [noteError, setNoteError] = useState<string>()
  const [notice, setNotice] = useState<{ stale: boolean; text?: string }>()

  const quantity = stock.quantity ?? 0
  const count = Number(units)
  const direction = reason === 'RESTOCK' ? 1 : reason === 'LOSS' ? -1 : sign === 'add' ? 1 : -1
  const left = quantity + direction * count
  const onlyHave = `Solo hay ${pluralize(quantity, 'unidad', 'unidades')}.`

  const hint = !count ? (
    'Cuántas unidades sumas o restas.'
  ) : left < 0 ? (
    <span className="font-semibold text-inline-error">{onlyHave}</span>
  ) : (
    <>
      Quedará en{' '}
      <span className="font-semibold text-foreground tabular-nums">
        {pluralize(left, 'unidad', 'unidades')}
      </span>
      .
    </>
  )

  function problemWith(message: string) {
    setUnitsError(message)
    unitsField.current?.focus()
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    setUnitsError(undefined)
    setNotice(undefined)
    if (!(count >= 1)) return problemWith('Escribe cuántas unidades, un número mayor que 0.')
    if (count > MAX_UNITS) return problemWith('Hasta 100.000 unidades por ajuste.')
    if (left < 0) {
      return problemWith(
        `No puedes restar ${formatNumber(count)}: solo hay ${pluralize(quantity, 'unidad', 'unidades')}.`,
      )
    }
    adjust.mutate(
      {
        id: productId,
        data: {
          delta: direction * count,
          reason,
          ...(note.trim() && { note: note.trim() }),
          version: stock.version ?? 0,
        },
      },
      {
        onSuccess: async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: getGetStockQueryKey(productId) }),
            queryClient.invalidateQueries({ queryKey: getListStockMovementsQueryKey(productId) }),
            queryClient.invalidateQueries({ queryKey: getAdminListProductsQueryKey() }),
            // The Inventory table and the figures (also on the Panel) show this stock too.
            queryClient.invalidateQueries({ queryKey: getListStockLevelsQueryKey() }),
            queryClient.invalidateQueries({ queryKey: getAdminGetLowStockReportQueryKey() }),
          ])
          toasts.message(
            `Stock actualizado: ${pluralize(quantity + direction * count, 'unidad', 'unidades')}`,
          )
          setReason('RESTOCK')
          setSign('add')
          setUnits('')
          setNote('')
          onApplied?.()
        },
        onError: (error) => {
          const type = isApiError(error) ? error.type : null
          const fields = fieldMessages(error)
          if (type === 'stale-stock-version') setNotice({ stale: true, text: toUserMessage(error) })
          else if (type === 'insufficient-stock') problemWith(toUserMessage(error))
          else if (fields.delta || fields.note) {
            if (fields.delta) problemWith(fields.delta)
            if (fields.note) setNoteError(fields.note)
          } else setNotice({ stale: false, text: toUserMessage(error) })
        },
      },
    )
  }

  return (
    <form noValidate onSubmit={onSubmit} className={cn(!embedded && 'mt-6 border-t pt-5')}>
      {!embedded && <h3 className="text-sm font-bold">Ajustar stock</h3>}
      {notice && (
        <Alert
          tone="error"
          className="mt-3"
          action={
            notice.stale ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setNotice(undefined)
                  onReload()
                }}
              >
                Recargar
              </Button>
            ) : undefined
          }
        >
          {notice.text}
        </Alert>
      )}
      <fieldset className="mt-3">
        <legend className="mb-1.5 text-[0.8125rem] font-semibold">Motivo</legend>
        <div className="grid gap-2">
          {REASONS.map(({ value, label, description }) => (
            <label
              key={value}
              className={cn(
                'relative flex cursor-pointer items-center gap-3 rounded-md bg-card px-3 py-2.5 text-start text-sm font-semibold shadow-border transition-shadow duration-150 hover:shadow-border-hover',
                'has-checked:shadow-[0_0_0_2px_var(--foreground)] has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring',
              )}
            >
              <input
                type="radio"
                name="reason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
                className="absolute inset-0 opacity-0"
              />
              <span>
                <span className="block">{label}</span>
                <span className="block text-xs font-medium text-muted-foreground">
                  {description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {reason === 'CORRECTION' && (
        <ToggleGroup
          variant="segmented"
          fullWidth
          aria-label="Sumar o restar"
          className="mt-4"
          options={SIGNS}
          value={sign}
          onValueChange={setSign}
        />
      )}
      <Field
        className="mt-4"
        label="Unidades"
        hint={<span aria-live="polite">{hint}</span>}
        error={unitsError}
      >
        {(control) => (
          <Input
            {...control}
            ref={unitsField}
            type="number"
            min={1}
            max={MAX_UNITS}
            inputMode="numeric"
            placeholder="0"
            className="tabular-nums"
            value={units}
            onChange={(event) => {
              setUnits(event.target.value)
              setUnitsError(undefined)
            }}
          />
        )}
      </Field>
      <Field className="mt-4" label="Nota" optional error={noteError}>
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            maxLength={500}
            placeholder="Por ejemplo, factura 4521 de Norma"
            value={note}
            onChange={(event) => {
              setNote(event.target.value)
              setNoteError(undefined)
            }}
          />
        )}
      </Field>
      <div className={cn('mt-5', onCancel && 'flex justify-end gap-2')}>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" fullWidth={!onCancel} busy={adjust.isPending} busyLabel="Aplicando…">
          Aplicar ajuste
        </Button>
      </div>
    </form>
  )
}
