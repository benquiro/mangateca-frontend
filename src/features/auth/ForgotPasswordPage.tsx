import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft, Mail } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { requestPasswordRecovery } from '@/shared/api/generated/endpoints/auth/auth'
import { ResultScreen } from '@/shared/components/ResultScreen'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'

import { authLinkClass } from './auth-styles'
import { forgotPasswordSchema, type ForgotPasswordValues } from './schemas'

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [failure, setFailure] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  // Asking again unmounts the button that had the focus: put it back on the email field.
  const wasSent = useRef(false)
  useEffect(() => {
    if (sentTo !== null) wasSent.current = true
    else if (wasSent.current) setFocus('email')
  }, [sentTo, setFocus])

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null)
    try {
      await requestPasswordRecovery(values)
      setSentTo(values.email)
    } catch (error) {
      setFailure(error)
    }
  })

  // The answer is the same whether or not the email has an account.
  if (sentTo !== null) {
    return (
      <>
        <title>Mangateca · Revisa tu correo</title>
        <ResultScreen
          icon={<Mail />}
          stacked
          title="Revisa tu correo"
          description={
            <>
              Si <strong className="font-semibold text-foreground">{sentTo}</strong> tiene una
              cuenta en Mangateca, te llegará un enlace para crear una contraseña nueva. Vence en 30
              minutos.
            </>
          }
          actions={
            <Button asChild size="lg" fullWidth>
              <Link to="/login">Volver a iniciar sesión</Link>
            </Button>
          }
          footer={
            <>
              ¿No llegó? Revisa la carpeta de spam o{' '}
              <button type="button" onClick={() => setSentTo(null)} className={authLinkClass}>
                pídelo de nuevo
              </button>
              .
            </>
          }
        />
      </>
    )
  }

  return (
    <div className="motion-safe:animate-enter">
      <title>Mangateca · Recuperar contraseña</title>
      <Link
        to="/login"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Volver a iniciar sesión
      </Link>
      <h1 className="text-3xl font-extrabold tracking-tight">Recupera tu contraseña</h1>
      <p className="mt-1.5 mb-7 text-sm text-pretty text-muted-foreground">
        Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva.
      </p>
      {failure !== null && (
        <Alert tone="error" className="mb-6">
          {toUserMessage(failure)}
        </Alert>
      )}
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
        <Button
          type="submit"
          size="lg"
          fullWidth
          className="mt-2"
          busy={isSubmitting}
          busyLabel="Enviando…"
        >
          Enviar enlace
        </Button>
      </form>
    </div>
  )
}
