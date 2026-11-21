import { useState, type FormEvent } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import {
  getAdminListSeriesQueryKey,
  useAdminCreateSeries,
  useAdminUpdateSeries,
} from '@/shared/api/generated/endpoints/admin-series/admin-series'
import type { AdminSeriesResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { useToast } from '@/shared/hooks/useToast'
import { formatNumber } from '@/shared/lib/format'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'
import { useQueryClient } from '@tanstack/react-query'

import { ApiError } from '@/shared/api/api-error'
import { fieldErrors, focusFirstError } from '../orders/orderActions'

const NAME_MAX = 100
const FIELDS = ['name', 'description'] as const

/** Creates a series or edits its name and description. Its volumes are assigned from each product. */
export function SeriesDialog({
  series,
  onClose,
}: {
  /** The row being edited; without it the dialog creates a new series. */
  series?: AdminSeriesResponse
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const create = useAdminCreateSeries()
  const update = useAdminUpdateSeries()
  const toasts = useToast()
  const [name, setName] = useState(series?.name ?? '')
  const [description, setDescription] = useState(series?.description ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()

  const volumes = series?.productCount ?? 0
  const help = !series
    ? 'Después, asígnala a sus tomos desde cada producto.'
    : volumes === 0
      ? 'Los cambios se ven en la página de la serie.'
      : `Los cambios se ven en la página de la serie y en ${volumes === 1 ? 'su tomo' : `sus ${formatNumber(volumes)} tomos`}.`

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = { name: name.trim(), description: description.trim() }
    const invalid: Record<string, string> = {}
    if (!data.name) invalid.name = 'Escribe el nombre.'
    if (!data.description) invalid.description = 'Escribe una descripción.'
    setFailure(undefined)
    setErrors(invalid)
    if (Object.keys(invalid).length > 0) return focusFirstError(form, invalid, FIELDS)

    try {
      if (series) await update.mutateAsync({ id: series.id ?? '', data })
      else await create.mutateAsync({ data })
      toasts.message(series ? 'Cambios guardados' : 'Serie creada')
      onClose()
    } catch (error) {
      const taken = error instanceof ApiError && error.type === 'classification-name-already-in-use'
      const fields = taken
        ? { name: toUserMessage(error, { subject: 'series' }) }
        : fieldErrors(error, FIELDS)
      if (Object.keys(fields).length === 0)
        return setFailure(toUserMessage(error, { audience: 'admin' }))
      setErrors(fields)
      focusFirstError(form, fields, FIELDS)
    } finally {
      void queryClient.invalidateQueries({ queryKey: getAdminListSeriesQueryKey() })
    }
  }

  return (
    <FormDialog
      size="md"
      title={series ? 'Editar serie' : 'Nueva serie'}
      description={help}
      dirty={
        name.trim() !== (series?.name ?? '') || description.trim() !== (series?.description ?? '')
      }
      discardSubject="cambio"
      cancelLabel="Volver"
      submitLabel={series ? 'Guardar cambios' : 'Crear serie'}
      busy={create.isPending || update.isPending}
      busyLabel="Guardando…"
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={onClose}
    >
      <div className="space-y-5">
        <Field label="Nombre" error={errors.name}>
          {(control) => (
            <Input
              {...control}
              name="name"
              maxLength={NAME_MAX}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </Field>
        <Field
          label="Descripción"
          hint="Se muestra en la página de la serie en la tienda."
          error={errors.description}
        >
          {(control) => (
            <Textarea
              {...control}
              name="description"
              rows={4}
              placeholder="De qué trata la serie, en dos o tres líneas"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          )}
        </Field>
      </div>
    </FormDialog>
  )
}
