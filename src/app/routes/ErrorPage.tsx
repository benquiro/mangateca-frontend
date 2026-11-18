import { TriangleAlert } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

import { MessageLayout } from '@/app/layouts/MessageLayout'
import { isApiError } from '@/shared/api/api-error'
import { GENERIC_LOAD_MESSAGE } from '@/shared/api/errors'
import { ResultScreen } from '@/shared/components/ResultScreen'
import { Button } from '@/shared/ui/button'

import { NotFoundPage } from './NotFoundPage'

/** Shown in place of the page that failed, without changing the address. */
export function ErrorPage({ boxed = false }: { boxed?: boolean }) {
  const error = useRouteError()
  const [retrying, setRetrying] = useState(false)
  const notFound = isRouteErrorResponse(error) && error.status === 404

  useEffect(() => {
    if (!notFound) console.error('[app] page failed to load', error)
  }, [error, notFound])

  if (notFound) return <NotFoundPage boxed={boxed} />

  const requestId = isApiError(error) ? error.requestId : null

  const Wrapper = boxed ? Fragment : MessageLayout
  return (
    <Wrapper>
      <ResultScreen
        stacked={boxed}
        icon={<TriangleAlert />}
        tone="warning"
        title="Algo salió mal"
        description={GENERIC_LOAD_MESSAGE}
        actions={
          <>
            <Button
              size="lg"
              busy={retrying}
              busyLabel="Reintentando…"
              onClick={() => {
                setRetrying(true)
                window.location.reload()
              }}
            >
              Reintentar
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link to="/">Ir al inicio</Link>
            </Button>
          </>
        }
        footer={
          <>
            <Link
              to="/contact"
              className="font-semibold text-brand-ink underline-offset-4 hover:underline"
            >
              Escríbenos
            </Link>
            {requestId && (
              <p className="mt-3 text-xs">
                Código de referencia: <span className="font-mono">{requestId}</span>
              </p>
            )}
          </>
        }
      />
    </Wrapper>
  )
}

/** The same error inside the auth box: no page padding, stacked actions. */
export function AuthErrorPage() {
  return <ErrorPage boxed />
}
