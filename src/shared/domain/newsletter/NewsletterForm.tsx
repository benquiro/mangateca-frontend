import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { useSubscribeNewsletter } from '@/shared/api/generated/endpoints/newsletter/newsletter'
import { fieldMessages, toUserMessage } from '@/shared/api/errors'
import { Button } from '@/shared/ui/button'

import { newsletterSchema, type NewsletterValues } from './schema'

/**
 * Subscribe form on the dark newsletter block. The API always answers 202, whether the email is
 * new, pending or already confirmed, so the confirmation text is the same for all of them.
 */
export function NewsletterForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<NewsletterValues>({ resolver: zodResolver(newsletterSchema) })
  const subscribe = useSubscribeNewsletter()

  if (subscribe.isSuccess) {
    return (
      <p className="w-full max-w-[28rem] text-sm leading-relaxed text-white/80" role="status">
        <strong className="text-white">Revisa tu correo.</strong> Te enviamos un enlace para
        confirmar la suscripción; vence en 7 días.
      </p>
    )
  }

  const onSubmit = handleSubmit((values) =>
    subscribe.mutateAsync({ data: values }).catch((error: unknown) => {
      const emailMessage = fieldMessages(error).email
      if (emailMessage) setError('email', { message: emailMessage })
    }),
  )
  const emailError = errors.email?.message
  const formError =
    subscribe.isError && !emailError ? toUserMessage(subscribe.error, { intent: 'save' }) : null

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-[28rem]">
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Correo electrónico
        </label>
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError || formError ? 'newsletter-error' : undefined}
          className="h-11 min-w-0 flex-1 rounded-md border border-white/15 bg-white/10 px-4 text-sm text-white transition-[border-color,box-shadow] placeholder:text-white/50 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none aria-invalid:border-white"
          {...register('email')}
        />
        <Button type="submit" size="lg" busy={subscribe.isPending} busyLabel="Enviando…">
          Suscribirme
        </Button>
      </div>
      {(emailError || formError) && (
        <p
          id="newsletter-error"
          role="alert"
          className="mt-3 flex items-start gap-2 text-sm text-white"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {emailError ?? formError}
        </p>
      )}
    </form>
  )
}
