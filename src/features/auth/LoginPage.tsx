import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { safeRedirect } from '@/app/session/expired-session-url'
import { useSession } from '@/app/session/useSession'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { login } from '@/shared/api/generated/endpoints/auth/auth'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { PasswordInput } from '@/shared/ui/password-input'

import { AuthForm } from './AuthForm'
import { authLinkClass } from './auth-styles'
import { loginSchema, type LoginValues } from './schemas'

/** The same notice for a wrong password, an unknown email and a locked account. */
function LoginFailure({ error }: { error: unknown }) {
  const type = isApiError(error) ? error.type : null
  if (type === 'invalid-credentials' || type === 'account-locked') {
    return (
      <Alert tone="error">
        <strong>El correo o la contraseña no son correctos.</strong> Revísalos e inténtalo otra vez,
        o{' '}
        <Link to="/forgot-password" className="font-semibold underline underline-offset-2">
          crea una contraseña nueva
        </Link>
        .
      </Alert>
    )
  }
  return <Alert tone="error">{toUserMessage(error)}</Alert>
}

function LoginNotice({ reason, checkout }: { reason: string | null; checkout: boolean }) {
  if (reason === 'password-changed') {
    return (
      <Alert tone="info">
        <strong>Cambiaste tu contraseña.</strong> Inicia sesión de nuevo con la contraseña nueva.
      </Alert>
    )
  }
  if (reason === 'expired') {
    return (
      <Alert tone="info">
        <strong>Tu sesión terminó.</strong> Por seguridad, la cerramos tras un tiempo sin actividad.
        Inicia sesión para seguir donde estabas.
      </Alert>
    )
  }
  if (checkout) {
    return (
      <Alert tone="info">
        <strong>Inicia sesión para finalizar tu compra.</strong> Los productos de tu carrito se
        suman a tu cuenta.
      </Alert>
    )
  }
  return null
}

export function LoginPage() {
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))
  const navigate = useNavigate()
  const { signIn } = useSession()
  const [failure, setFailure] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null)
    try {
      await signIn(await login(values))
      await navigate(redirect, { replace: true })
    } catch (error) {
      setFailure(error)
      setValue('password', '')
      setFocus('password')
    }
  })

  return (
    <AuthForm title="Iniciar sesión">
      <div className="mb-6 space-y-3 empty:hidden">
        <LoginNotice reason={params.get('reason')} checkout={redirect === '/checkout'} />
        {failure !== null && <LoginFailure error={failure} />}
      </div>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field label="Correo" error={errors.email?.message}>
          {(control) => (
            <Input
              {...control}
              type="email"
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              placeholder="nombre@correo.cl"
              {...register('email')}
            />
          )}
        </Field>
        <Field
          label="Contraseña"
          error={errors.password?.message}
          aside={
            <Link to="/forgot-password" className={`text-[0.8125rem] ${authLinkClass}`}>
              ¿La olvidaste?
            </Link>
          }
        >
          {(control) => (
            <PasswordInput
              {...control}
              autoComplete="current-password"
              maxLength={128}
              {...register('password')}
            />
          )}
        </Field>
        <Button
          type="submit"
          size="lg"
          fullWidth
          className="mt-2"
          busy={isSubmitting}
          busyLabel="Entrando…"
        >
          Iniciar sesión
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        ¿Primera vez en Mangateca?{' '}
        <Link
          to={{
            pathname: '/register',
            search: redirect === '/' ? '' : `?redirect=${encodeURIComponent(redirect)}`,
          }}
          className={authLinkClass}
        >
          Crea tu cuenta
        </Link>
      </p>
    </AuthForm>
  )
}
