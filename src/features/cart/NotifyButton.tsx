import { Bell } from 'lucide-react'

import { Button } from '@/shared/ui/button'

import { useNotifyMe } from './useNotifyMe'

/**
 * "Avisarme" of a sold-out product: it becomes "Te avisaremos" once the product is on the
 * wishlist. `link` is the text link of a cart line; `button` is the small button of a card.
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
  if (appearance === 'button') {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled={notified}
        aria-disabled={pending || undefined}
        aria-label={notified ? undefined : `Avisarme cuando ${name} vuelva a estar disponible`}
        onClick={() => {
          if (!pending) notify(productId)
        }}
      >
        {icon && <Bell aria-hidden="true" className="size-4" />}
        {notified ? 'Te avisaremos' : 'Avisarme'}
      </Button>
    )
  }
  return (
    <button
      type="button"
      disabled={notified}
      aria-disabled={pending || undefined}
      aria-label={notified ? undefined : `Avisarme cuando ${name} vuelva a estar disponible`}
      onClick={() => {
        if (!pending) notify(productId)
      }}
      className="rounded-sm font-semibold text-brand-ink underline-offset-4 hover:underline disabled:text-muted-foreground disabled:no-underline"
    >
      {notified ? 'Te avisaremos' : 'Avisarme'}
    </button>
  )
}
