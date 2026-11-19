import { useWatch, type UseFormReturn } from 'react-hook-form'

import { COMMUNES, REGIONS } from '@/shared/lib/chile'
import type { AddressFormValues } from '@/shared/lib/schemas'
import { Checkbox } from '@/shared/ui/choice'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { cn } from '@/shared/lib/utils'

interface AddressFormProps {
  form: UseFormReturn<AddressFormValues>
  /** The checkout offers to save the address; "Mis direcciones" always does. */
  showSaveOption?: boolean
  /** Visually hidden title when the form is the only thing to show. */
  hideTitle?: boolean
  /** Only the fields, without the card and its title: for a dialog that has its own. */
  bare?: boolean
  /** "Mis direcciones": only "Usar como dirección predeterminada". */
  showDefaultOption?: boolean
  /** The first address and the default one: the option stays checked and cannot change. */
  lockDefault?: boolean
}

/** Every field of an address, with region → commune. The parent owns the form and its submit. */
export function AddressForm({
  form,
  showSaveOption = false,
  hideTitle = false,
  bare = false,
  showDefaultOption = false,
  lockDefault = false,
}: AddressFormProps) {
  const {
    register,
    setValue,
    control,
    formState: { errors },
  } = form
  const region = useWatch({ control, name: 'region' })
  const save = useWatch({ control, name: 'save' })
  const communes = region ? (COMMUNES[region] ?? []) : []

  const fields = (
    <>
      <div className={cn('grid gap-x-5 gap-y-4 sm:grid-cols-2', !bare && 'mt-5')}>
        <Field label="Destinatario" error={errors.recipient?.message}>
          {(c) => <Input {...c} autoComplete="name" maxLength={100} {...register('recipient')} />}
        </Field>
        <Field label="Teléfono" hint="Para coordinar la entrega." error={errors.phone?.message}>
          {(c) => (
            <Input
              {...c}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+56 9 1234 5678"
              maxLength={20}
              className="tabular-nums"
              {...register('phone')}
            />
          )}
        </Field>
        <Field label="Región" error={errors.region?.message}>
          {(c) => (
            <Select
              {...c}
              variant="field"
              autoComplete="address-level1"
              {...register('region', { onChange: () => setValue('commune', '') })}
            >
              <option value="">Elige una región</option>
              {REGIONS.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Comuna" error={errors.commune?.message}>
          {(c) => (
            <Select
              {...c}
              variant="field"
              autoComplete="address-level2"
              disabled={!region}
              {...register('commune')}
            >
              <option value="">{region ? 'Elige una comuna' : 'Elige primero la región'}</option>
              {communes.map((commune) => (
                <option key={commune} value={commune}>
                  {commune}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Calle y número" error={errors.street?.message} className="sm:col-span-2">
          {(c) => (
            <Input
              {...c}
              autoComplete="address-line1"
              maxLength={150}
              placeholder="Av. Providencia 1234"
              {...register('street')}
            />
          )}
        </Field>
        <Field label="Depto., oficina o referencia" optional error={errors.complement?.message}>
          {(c) => (
            <Input
              {...c}
              autoComplete="address-line2"
              maxLength={100}
              placeholder="Depto. 502"
              {...register('complement')}
            />
          )}
        </Field>
        <Field label="Código postal" optional error={errors.postalCode?.message}>
          {(c) => (
            <Input
              {...c}
              autoComplete="postal-code"
              inputMode="numeric"
              maxLength={7}
              className="tabular-nums"
              {...register('postalCode')}
            />
          )}
        </Field>
      </div>
      {showDefaultOption && (
        <div className="mt-5 border-t pt-5">
          <Checkbox
            label="Usar como dirección predeterminada"
            disabled={lockDefault}
            {...register('makeDefault')}
          />
        </div>
      )}
      {showSaveOption && (
        <div className="mt-5 space-y-3 border-t pt-5">
          <Checkbox label="Guardar en mis direcciones" {...register('save')} />
          <Checkbox
            label="Usar como dirección predeterminada"
            disabled={!save}
            {...register('makeDefault')}
          />
        </div>
      )}
    </>
  )

  if (bare) return fields
  return (
    <div className="rounded-2xl bg-card p-6 surface">
      <h3 className={hideTitle ? 'sr-only' : 'text-base font-bold'}>Nueva dirección</h3>
      {fields}
    </div>
  )
}
