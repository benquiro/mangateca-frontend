import { useMutation } from '@tanstack/react-query'
import { Check, Link2Off, Mail } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'

import { MessageLayout } from '@/app/layouts/MessageLayout'
import { isApiError } from '@/shared/api/api-error'
import { PROBLEM_MESSAGES, toUserMessage } from '@/shared/api/errors'
import { confirmNewsletterSubscription } from '@/shared/api/generated/endpoints/newsletter/newsletter'
import { ResultScreen } from '@/shared/components/ResultScreen'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

const BACK_TO_STORE = (
  <Button asChild variant="secondary" size="lg">
    <Link to="/">Volver a la tienda</Link>
  </Button>
)

// The catalog text is one message; the screen shows its first sentence as the title.
const [INVALID_TITLE, ...INVALID_REST] = PROBLEM_MESSAGES['newsletter-link-invalid'].split('. ')

function InvalidLink() {
  return (
    <ResultScreen
      icon={<Link2Off />}
      tone="muted"
      title={INVALID_TITLE}
      description={INVALID_REST.join('. ')}
      actions={
        <>
          <Button asChild size="lg">
            <Link to="/#newsletter">Suscribirme otra vez</Link>
          </Button>
          {BACK_TO_STORE}
        </>
      }
    />
  )
}

/** `/newsletter/confirm?token=`: confirms the subscription once, as soon as the page opens. */
export function NewsletterConfirmPage() {
  const token = useSearchParams()[0].get('token')
  const confirm = useMutation({
    mutationFn: (value: string) => confirmNewsletterSubscription({ token: value }),
  })
  // The token is single-use: StrictMode runs effects twice, a second call would answer 404.
  const sent = useRef(false)
  useEffect(() => {
    if (!token || sent.current) return
    sent.current = true
    confirm.mutate(token)
  }, [token, confirm])

  let screen
  if (
    !token ||
    (confirm.isError &&
      isApiError(confirm.error) &&
      confirm.error.type === 'newsletter-link-invalid')
  ) {
    screen = <InvalidLink />
  } else if (confirm.isSuccess) {
    screen = (
      <ResultScreen
        icon={<Check />}
        tone="success"
        title="Suscripción confirmada"
        description="Te enviaremos las novedades cada viernes. Puedes darte de baja cuando quieras desde el enlace de cualquier boletín."
        actions={BACK_TO_STORE}
      />
    )
  } else if (confirm.isError) {
    screen = (
      <>
        <Alert tone="error" className="mb-6">
          {toUserMessage(confirm.error, { intent: 'load' })}
        </Alert>
        <ResultScreen
          icon={<Mail />}
          title="No pudimos confirmar tu suscripción"
          description="Abre el enlace del correo otra vez en unos minutos."
          actions={BACK_TO_STORE}
        />
      </>
    )
  } else {
    screen = (
      <ResultScreen
        icon={<Mail />}
        focusTitle={false}
        title="Confirmando tu suscripción…"
        description="Un momento."
      />
    )
  }

  return (
    <MessageLayout>
      <title>Mangateca · Boletín</title>
      {screen}
    </MessageLayout>
  )
}
