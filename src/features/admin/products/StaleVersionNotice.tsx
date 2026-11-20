import { PROBLEM_MESSAGES } from '@/shared/api/errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

/**
 * `stale-version`: someone saved the product first. What the admin typed stays on screen until
 * they press "Recargar", which brings the current version. The first sentence is in bold.
 */
export function StaleVersionNotice({
  onReload,
  className,
}: {
  onReload: () => void
  className?: string
}) {
  const [first, ...rest] = PROBLEM_MESSAGES['stale-version'].split('. ')
  return (
    <Alert
      tone="error"
      className={className}
      action={
        <Button variant="secondary" size="sm" onClick={onReload}>
          Recargar
        </Button>
      }
    >
      <span className="font-semibold">{first}.</span> {rest.join('. ')}
    </Alert>
  )
}
