import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { formatClp } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'

import { cardBrand, cardDigits, formatCardNumber, formatExpiry, isValidExpiry } from './card'
import { CardBrandLogos, CardBrandMark } from './CardBrandLogos'
import type { CardData } from './card-tokenizer'

const cardSchema = z.object({
  number: z
    .string()
    .refine((value) => cardDigits(value).length >= 15, 'Revisa el número de la tarjeta.'),
  name: z.string().trim().min(3, 'Ingresa el nombre como aparece en la tarjeta.'),
  expiry: z
    .string()
    .refine((value) => isValidExpiry(value), 'Revisa la fecha: mes y año, por ejemplo 08/29.'),
  cvc: z.string().regex(/^\d{3,4}$/, 'Ingresa el código de seguridad.'),
})

type CardValues = z.infer<typeof cardSchema>

interface CardFormProps {
  total: number
  /** The payment is being sent. */
  busy: boolean
  /** Raise it to move the focus to the card number (after a declined payment). */
  focusSignal: number
  onSubmit: (card: CardData) => void
}

/** "Tarjeta de crédito o débito". The data lives only in this form's memory; the page keeps just the token. */
export function CardForm({ total, busy, focusSignal, onSubmit }: CardFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    control,
    formState: { errors },
  } = useForm<CardValues>({
    resolver: zodResolver(cardSchema),
    defaultValues: { number: '', name: '', expiry: '', cvc: '' },
  })
  const brand = cardBrand(cardDigits(useWatch({ control, name: 'number' })))

  useEffect(() => {
    if (focusSignal > 0) setFocus('number')
  }, [focusSignal, setFocus])

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h2 id="card-title" className="text-lg font-bold">
          Tarjeta de crédito o débito
        </h2>
        <CardBrandLogos />
      </div>
      <form
        noValidate
        onSubmit={(event) => {
          if (busy) {
            event.preventDefault()
            return
          }
          void handleSubmit((values) =>
            onSubmit({
              number: values.number,
              name: values.name,
              expiry: values.expiry,
              cvc: values.cvc,
            }),
          )(event)
        }}
        className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2"
      >
        <Field label="Número de tarjeta" error={errors.number?.message} className="sm:col-span-2">
          {(c) => (
            <span className="relative block">
              <Input
                {...c}
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 5678 9012 3456"
                maxLength={23}
                className="pe-20 tracking-wide tabular-nums"
                {...register('number', {
                  onChange: (event) => {
                    const formatted = formatCardNumber(event.target.value)
                    event.target.value = formatted
                    setValue('number', formatted)
                  },
                })}
              />
              {brand && (
                <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2">
                  <CardBrandMark brand={brand} />
                </span>
              )}
            </span>
          )}
        </Field>
        <Field
          label="Nombre como aparece en la tarjeta"
          error={errors.name?.message}
          className="sm:col-span-2"
        >
          {(c) => (
            <Input
              {...c}
              autoComplete="cc-name"
              placeholder="Camila Rojas"
              className="uppercase placeholder:normal-case"
              {...register('name')}
            />
          )}
        </Field>
        <Field label="Vencimiento" error={errors.expiry?.message}>
          {(c) => (
            <Input
              {...c}
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/AA"
              maxLength={5}
              className="tabular-nums"
              {...register('expiry', {
                onChange: (event) => {
                  const formatted = formatExpiry(event.target.value)
                  event.target.value = formatted
                  setValue('expiry', formatted)
                },
              })}
            />
          )}
        </Field>
        <Field
          label="Código de seguridad"
          hint="3 dígitos al reverso (4 al frente en American Express)."
          error={errors.cvc?.message}
        >
          {(c) => (
            <Input
              {...c}
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              maxLength={4}
              className="tabular-nums"
              {...register('cvc', {
                onChange: (event) => {
                  const digits = event.target.value.replace(/\D/g, '').slice(0, 4)
                  event.target.value = digits
                  setValue('cvc', digits)
                },
              })}
            />
          )}
        </Field>
        <div className="mt-2 sm:col-span-2">
          <Button
            type="submit"
            fullWidth
            className="h-12 text-[0.9375rem]"
            busy={busy}
            busyLabel="Procesando tu pago…"
          >
            <Lock aria-hidden="true" className="size-4" />
            Pagar {formatClp(total)}
          </Button>
        </div>
      </form>
    </div>
  )
}
