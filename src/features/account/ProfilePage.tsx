import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'

import { useSession } from '@/app/session/useSession'
import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { isApiError } from '@/shared/api/api-error'
import { PROBLEM_MESSAGES, toUserMessage } from '@/shared/api/errors'
import {
  getGetMyProfileQueryKey,
  useChangePassword,
  useGetMyProfile,
  useUpdateMyProfile,
} from '@/shared/api/generated/endpoints/profile/profile'
import {
  getGetRestockEmailPreferenceQueryKey,
  useGetRestockEmailPreference,
  useUpdateRestockEmailPreference,
} from '@/shared/api/generated/endpoints/restock-alerts/restock-alerts'
import type { ProfileResponse } from '@/shared/api/generated/model'
import { useToast } from '@/shared/hooks/useToast'
import { isPhone, passwordSchema } from '@/shared/lib/schemas'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { PasswordInput, PasswordRule } from '@/shared/ui/password-input'
import { Skeleton } from '@/shared/ui/skeleton'
import { Switch } from '@/shared/ui/switch'

const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Escribe tu nombre.')
    .max(100, 'Usa como máximo 100 caracteres.'),
  // Optional: an empty phone removes it.
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isPhone(value), 'Usa el formato +56 9 1234 5678.'),
})
type ProfileValues = z.infer<typeof profileSchema>

const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Escribe tu contraseña actual.').max(128),
    newPassword: passwordSchema,
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'La contraseña nueva debe ser distinta de la actual.',
  })
type PasswordValues = z.infer<typeof passwordChangeSchema>

function Card({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-2xl bg-card p-6 surface">
      <h2 id={id} className="text-base font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}

const FORM_GRID = 'mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2'
const FORM_FOOTER = 'flex flex-wrap items-center gap-4 border-t pt-5 sm:col-span-2'

function DataForm({ profile }: { profile: ProfileResponse }) {
  const queryClient = useQueryClient()
  const { updateUser } = useSession()
  const update = useUpdateMyProfile()
  const [saved, setSaved] = useState(false)
  const [failure, setFailure] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: profile.displayName, phone: profile.phone ?? '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null)
    try {
      // `email` is never sent: the API rejects it (the account email cannot change).
      const updated = await update.mutateAsync({ data: values })
      queryClient.setQueryData(getGetMyProfileQueryKey(), updated)
      updateUser({ displayName: updated.displayName })
      reset({ displayName: updated.displayName, phone: updated.phone ?? '' })
      setSaved(true)
    } catch (error) {
      if (!applyApiErrors(setError, error, ['displayName', 'phone'])) setFailure(error)
    }
  })

  return (
    <form onSubmit={onSubmit} onInput={() => setSaved(false)} noValidate className={FORM_GRID}>
      {failure !== null && (
        <Alert tone="error" className="sm:col-span-2">
          {toUserMessage(failure)}
        </Alert>
      )}
      <Field label="Nombre" error={errors.displayName?.message}>
        {(control) => (
          <Input
            {...control}
            autoComplete="given-name"
            maxLength={100}
            {...register('displayName')}
          />
        )}
      </Field>
      <Field label="Teléfono" optional error={errors.phone?.message}>
        {(control) => (
          <Input
            {...control}
            type="tel"
            autoComplete="tel"
            placeholder="+56 9 1234 5678"
            maxLength={20}
            className="tabular-nums"
            {...register('phone')}
          />
        )}
      </Field>
      <div className="sm:col-span-2">
        <p className="text-[0.8125rem] font-semibold">Correo</p>
        <p className="mt-1.5 text-sm">{profile.email}</p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          El correo de la cuenta no se puede cambiar.
        </p>
      </div>
      <div className={FORM_FOOTER}>
        <Button type="submit" disabled={!isDirty} busy={isSubmitting} busyLabel="Guardando…">
          Guardar cambios
        </Button>
        <p role="status" className="text-[0.8125rem] font-semibold text-brand-ink">
          {saved ? 'Cambios guardados' : ''}
        </p>
      </div>
    </form>
  )
}

function PasswordForm() {
  const navigate = useNavigate()
  const { signOut } = useSession()
  const change = useChangePassword()
  const [failure, setFailure] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  })
  const longEnough = (useWatch({ control, name: 'newPassword' }) ?? '').length >= 8

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null)
    try {
      await change.mutateAsync({ data: values })
    } catch (error) {
      if (isApiError(error) && error.type === 'invalid-current-password') {
        setValue('currentPassword', '')
        setError('currentPassword', { message: PROBLEM_MESSAGES['invalid-current-password'] })
        setFocus('currentPassword')
      } else if (isApiError(error) && error.type === 'same-password') {
        setError('newPassword', { message: PROBLEM_MESSAGES['same-password'] })
        setFocus('newPassword')
      } else if (!applyApiErrors(setError, error, ['currentPassword', 'newPassword'])) {
        setFailure(error)
      }
      return
    }
    // The API closes every session, this one too: leave the protected page first, then end it here.
    await navigate('/login?reason=password-changed', { replace: true })
    await signOut()
  })

  return (
    <form onSubmit={onSubmit} noValidate className={FORM_GRID}>
      {failure !== null && (
        <Alert tone="error" className="sm:col-span-2">
          {toUserMessage(failure)}
        </Alert>
      )}
      <Field label="Contraseña actual" error={errors.currentPassword?.message}>
        {(control) => (
          <PasswordInput
            {...control}
            autoComplete="current-password"
            maxLength={128}
            {...register('currentPassword')}
          />
        )}
      </Field>
      <Field
        label="Contraseña nueva"
        hint={<PasswordRule met={longEnough} />}
        error={errors.newPassword?.message}
      >
        {(control) => (
          <PasswordInput
            {...control}
            autoComplete="new-password"
            maxLength={64}
            {...register('newPassword')}
          />
        )}
      </Field>
      <div className={FORM_FOOTER}>
        <Button type="submit" variant="secondary" busy={isSubmitting} busyLabel="Cambiando…">
          Cambiar contraseña
        </Button>
        <p className="text-[0.8125rem] text-pretty text-muted-foreground">
          Al cambiarla, cerraremos tu sesión en todos tus dispositivos, también en este.
        </p>
      </div>
    </form>
  )
}

function RestockEmailSwitch() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const preference = useGetRestockEmailPreference()
  const update = useUpdateRestockEmailPreference()
  const key = getGetRestockEmailPreferenceQueryKey()

  const onChange = (enabled: boolean) => {
    const previous = preference.data
    queryClient.setQueryData(key, { enabled })
    update.mutate(
      { data: { enabled } },
      {
        onSuccess: () =>
          toast.message(
            enabled
              ? 'Te avisaremos por correo cuando vuelvan.'
              : 'Ya no te enviaremos esos correos.',
          ),
        onError: (error) => {
          queryClient.setQueryData(key, previous)
          toast.message(toUserMessage(error))
        },
      },
    )
  }

  if (preference.isError) {
    return (
      <Alert
        tone="error"
        className="mt-4"
        action={
          <Button variant="ghost" size="sm" onClick={() => void preference.refetch()}>
            Reintentar
          </Button>
        }
      >
        {toUserMessage(preference.error, { intent: 'load' })}
      </Alert>
    )
  }
  return (
    <Switch
      className="mt-4 items-start gap-6"
      label="Avisarme cuando vuelva un producto de mi lista de deseos"
      description="Te escribimos cuando un producto agotado de tu lista vuelve a estar disponible."
      checked={preference.data?.enabled ?? false}
      disabled={preference.isPending || update.isPending}
      onChange={(event) => onChange(event.target.checked)}
    />
  )
}

/** T24 · `/account/profile`: name and phone, password and the restock email preference. */
export function ProfilePage() {
  const profile = useGetMyProfile()

  return (
    <>
      <title>Mangateca · Datos personales</title>
      <h1 className="text-3xl font-extrabold tracking-tight">Datos personales</h1>
      <div className="mt-8 max-w-[42rem] space-y-6">
        <Card id="data-title" title="Tus datos">
          {profile.isPending && <Skeleton className="mt-5 h-40 rounded-xl" />}
          {profile.isError && (
            <Alert
              tone="error"
              className="mt-5"
              action={
                <Button variant="ghost" size="sm" onClick={() => void profile.refetch()}>
                  Reintentar
                </Button>
              }
            >
              {toUserMessage(profile.error, { intent: 'load' })}
            </Alert>
          )}
          {profile.data && <DataForm profile={profile.data} />}
        </Card>
        <Card id="password-title" title="Contraseña">
          <PasswordForm />
        </Card>
        <Card id="mail-title" title="Correos">
          <RestockEmailSwitch />
        </Card>
      </div>
    </>
  )
}
