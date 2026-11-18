import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Link2Off } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'

import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { isApiError } from '@/shared/api/api-error'
import { PROBLEM_MESSAGES, toUserMessage } from '@/shared/api/errors'
import { resetPassword } from '@/shared/api/generated/endpoints/auth/auth'
import { ResultScreen } from '@/shared/components/ResultScreen'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { PasswordInput, PasswordRule } from '@/shared/ui/password-input'

import { AuthForm } from './AuthForm'
import { resetPasswordSchema, type ResetPasswordValues } from './schemas'

// The catalog text is one message; the screen shows its first sentence as the title.
const [INVALID_TITLE, ...INVALID_REST] = PROBLEM_MESSAGES['invalid-recovery-token'].split('. ')

function InvalidLink() {
  return (
    <>
      <title>{`Mangateca · ${INVALID_TITLE}`}</title>
      <ResultScreen
        icon={<Link2Off />}
        stacked
        tone="muted"
        title={INVALID_TITLE}
        description={INVALID_REST.join('. ')}
        actions={
          <>
            <Button asChild size="lg" fullWidth>
              <Link to="/forgot-password">Pedir un enlace nuevo</Link>
            </Button>
            <Button asChild variant="ghost" fullWidth>
              <Link to="/login">Volver a iniciar sesión</Link>
            </Button>
          </>
        }
      />
    </>
  )
}

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [invalid, setInvalid] = useState(false)
  const [done, setDone] = useState(false)
  const [failure, setFailure] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '' },
  })
  const passwordLongEnough = (useWatch({ control, name: 'newPassword' }) ?? '').length >= 8

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    setFailure(null)
    try {
      await resetPassword({ token: token ?? '', newPassword })
      setDone(true)
    } catch (error) {
      if (isApiError(error) && error.type === 'invalid-recovery-token') setInvalid(true)
      else if (!applyApiErrors(setError, error, ['newPassword'])) setFailure(error)
    }
  })

  if (!token || invalid) return <InvalidLink />

  // Signing in is a separate step: the API closes every session when the password changes.
  if (done) {
    return (
      <>
        <title>Mangateca · Tu contraseña cambió</title>
        <ResultScreen
          icon={<Check />}
          tone="success"
          stacked
          title="Tu contraseña cambió"
          description="Ya puedes entrar con tu contraseña nueva. Por seguridad, cerramos la sesión en todos tus dispositivos."
          actions={
            <Button asChild size="lg" fullWidth>
              <Link to="/login">Iniciar sesión</Link>
            </Button>
          }
        />
      </>
    )
  }

  return (
    <AuthForm title="Crea una contraseña nueva">
      {failure !== null && (
        <Alert tone="error" className="mb-6">
          {toUserMessage(failure)}
        </Alert>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field
          label="Contraseña nueva"
          hint={<PasswordRule met={passwordLongEnough} />}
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
        <Button
          type="submit"
          size="lg"
          fullWidth
          className="mt-2"
          busy={isSubmitting}
          busyLabel="Guardando…"
        >
          Guardar contraseña
        </Button>
      </form>
    </AuthForm>
  )
}
