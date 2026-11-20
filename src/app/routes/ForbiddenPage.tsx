import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router'

import { MessageLayout } from '@/app/layouts/MessageLayout'
import { FORBIDDEN_MESSAGE } from '@/shared/api/errors'
import { ResultScreen } from '@/shared/components/ResultScreen'
import { Button } from '@/shared/ui/button'

/** Shown instead of `/admin` to a signed-in account that is not an administrator. */
export function ForbiddenPage() {
  return (
    <MessageLayout>
      <ResultScreen
        icon={<ShieldAlert />}
        tone="warning"
        eyebrow="Error 403"
        title="Esta página es solo para administradores"
        description={FORBIDDEN_MESSAGE}
        actions={
          <Button asChild size="lg">
            <Link to="/">Ir al inicio</Link>
          </Button>
        }
      />
    </MessageLayout>
  )
}
