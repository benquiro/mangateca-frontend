import { Bell, Check } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { IconSwap } from '@/shared/ui/icon-swap'

import { useNotifyMe } from './useNotifyMe'

/**
 * "Avisarme" of a sold-out product: it becomes "Te avisaremos" once the product is on the
 * wishlist and stays at full opacity (`aria-disabled`, not `disabled`). `link` is the text link of a cart line; `button` is the small button of a card.
 */
export function NotifyButton({
  productId,
  name,
  returnTo,
  appearance = 'link',
  alreadyNotified = false,
  icon = false,
}: {
  productId: string
  name: string
  returnTo: string
  appearance?: 'link' | 'button'
  /** The product is already on the wishlist. */
  alreadyNotified?: boolean
  /** A bell before the text, on the home's upcoming cards. */
  icon?: boolean
}) {
  const { notified: justNotified, pending, notify } = useNotifyMe(returnTo)
  const notified = justNotified || alreadyNotified
  const onClick = () => {
    if (!pending && !notified) notify(productId)
  }
  if (appearance === 'button') {
    return (
      <Button
        variant="secondary"
        size="sm"
        aria-disabled={notified || pending || undefined}
        aria-label={notified ? undefined : `Avisarme cuando ${name} vuelva a estar disponible`}
        className={cn(notified && 'aria-disabled:opacity-100')}
        onClick={onClick}
      >
        {icon && (
          <IconSwap
            active={notified}
            off={<Bell aria-hidden="true" className="size-4" />}
            on={<Check aria-hidden="true" className="size-4" />}
          />
        )}
        {notified ? 'Te avisaremos' : 'Avisarme'}
      </Button>
    )
  }
  return (
    <button
      type="button"
      aria-disabled={notified || pending || undefined}
      aria-label={notified ? undefined : `Avisarme cuando ${name} vuelva a estar disponible`}
      onClick={onClick}
      className={cn(
        'rounded-sm font-semibold text-brand-ink underline-offset-4 hover:underline',
        notified && 'cursor-default text-muted-foreground hover:no-underline',
      )}
    >
      {notified ? 'Te avisaremos' : 'Avisarme'}
    </button>
  )
}
