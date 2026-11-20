import { Check, Mail } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'

import { MessageLayout } from '@/app/layouts/MessageLayout'
import { toUserMessage } from '@/shared/api/errors'
import { unsubscribeNewsletter } from '@/shared/api/generated/endpoints/newsletter/newsletter'
import { ResultScreen } from '@/shared/components/ResultScreen'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

/**
 * `/newsletter/unsubscribe?token=`. The link alone does not unsubscribe: mail filters open links,
 * so the person confirms. The API answers 204 for any token, so there is no "invalid link" here.
 */
export function NewsletterUnsubscribePage() {
  const token = useSearchParams()[0].get('token') ?? ''
  const unsubscribe = useMutation({ mutationFn: () => unsubscribeNewsletter({ token }) })

  if (unsubscribe.isSuccess) {
    return (
      <MessageLayout>
        <title>Mangateca · Boletín</title>
        <ResultScreen
          icon={<Check />}
          tone="success"
          title="Te diste de baja"
          description="Ya no te enviaremos el boletín. Puede llegarte alguno que ya estaba en camino."
          actions={
            <Button asChild variant="secondary" size="lg">
              <Link to="/">Volver a la tienda</Link>
            </Button>
          }
          footer={
            <>
              ¿Fue un error?{' '}
              <Link
                to="/#newsletter"
                className="font-semibold text-brand-ink underline-offset-4 hover:underline"
              >
                Suscríbete otra vez
              </Link>
            </>
          }
        />
      </MessageLayout>
    )
  }

  return (
    <MessageLayout>
      <title>Mangateca · Boletín</title>
      {unsubscribe.isError && (
        <Alert tone="error" className="mb-6">
          {toUserMessage(unsubscribe.error)}
        </Alert>
      )}
      <ResultScreen
        icon={<Mail />}
        title="¿Darte de baja del boletín?"
        description="Dejaremos de enviarte el boletín. Seguirás recibiendo los correos de tus pedidos y los avisos que pediste con Avisarme."
        actions={
          <>
            <Button size="lg" disabled={unsubscribe.isPending} onClick={() => unsubscribe.mutate()}>
              {unsubscribe.isPending ? 'Dándote de baja…' : 'Darme de baja'}
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link to="/">Seguir suscrito</Link>
            </Button>
          </>
        }
      />
    </MessageLayout>
  )
}
