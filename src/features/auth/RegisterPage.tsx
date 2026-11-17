import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { safeRedirect } from '@/app/session/expired-session-url'
import { useSession } from '@/app/session/useSession'
import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { login, register as registerAccount } from '@/shared/api/generated/endpoints/auth/auth'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { PasswordInput, PasswordRule } from '@/shared/ui/password-input'

import { AuthForm } from './AuthForm'
import { authLinkClass } from './auth-styles'
import { registerSchema, type RegisterValues } from './schemas'

const underline = 'font-semibold underline underline-offset-2'

export function RegisterPage() {
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))
  const search = redirect === '/' ? '' : `?redirect=${encodeURIComponent(redirect)}`
  const navigate = useNavigate()
  const { signIn } = useSession()
  const [emailTaken, setEmailTaken] = useState(false)
  const [failure, setFailure] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '' },
  })
  const passwordLongEnough = (useWatch({ control, name: 'password' }) ?? '').length >= 8

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null)
    setEmailTaken(false)
    try {
      await registerAccount(values)
    } catch (error) {
      if (isApiError(error) && error.type === 'email-already-in-use') {
        setEmailTaken(true)
        setFocus('email')
      } else if (!applyApiErrors(setError, error, ['displayName', 'email', 'password'])) {
        setFailure(error)
      }
      return
    }
    try {
      await signIn(await login({ email: values.email, password: values.password }))
      await navigate(redirect, { replace: true })
    } catch {
      // The account exists but the automatic sign-in failed: the person can sign in by hand.
      await navigate({ pathname: '/login', search })
    }
  })

  const emailError =
    errors.email?.message ??
    (emailTaken ? (
      <>
        Ya hay una cuenta con este correo.{' '}
        <Link to={{ pathname: '/login', search }} className={underline}>
          Inicia sesión
        </Link>{' '}
        o{' '}
        <Link to="/forgot-password" className={underline}>
          recupera tu contraseña
        </Link>
        .
      </>
    ) : undefined)

  return (
    <AuthForm title="Crear cuenta">
      {failure !== null && (
        <Alert tone="error" className="mb-6">
          {toUserMessage(failure)}
        </Alert>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field
          label="Nombre"
          hint="Así te saludaremos en la tienda y en los correos."
          error={errors.displayName?.message}
        >
          {(control) => (
            <Input
              {...control}
              autoComplete="given-name"
              maxLength={100}
              placeholder="Camila"
              {...register('displayName')}
            />
          )}
        </Field>
        <Field label="Correo" error={emailError}>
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
          hint={<PasswordRule met={passwordLongEnough} />}
          error={errors.password?.message}
        >
          {(control) => (
            <PasswordInput
              {...control}
              autoComplete="new-password"
              maxLength={64}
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
          busyLabel="Creando tu cuenta…"
        >
          Crear cuenta
        </Button>
        <p className="text-center text-xs leading-relaxed text-pretty text-muted-foreground">
          Al crear tu cuenta aceptas los{' '}
          <Link to="/help/terms" className="underline underline-offset-2 hover:text-foreground">
            Términos
          </Link>{' '}
          y la{' '}
          <Link to="/help/privacy" className="underline underline-offset-2 hover:text-foreground">
            Política de privacidad
          </Link>
          .
        </p>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{' '}
        <Link to={{ pathname: '/login', search }} className={authLinkClass}>
          Inicia sesión
        </Link>
      </p>
    </AuthForm>
  )
}
