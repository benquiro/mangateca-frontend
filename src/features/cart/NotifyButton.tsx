import { useNotifyMe } from './useNotifyMe'

/** "Avisarme" of a sold-out line: it becomes "Te avisaremos" once the product is on the wishlist. */
export function NotifyButton({
  productId,
  name,
  returnTo,
}: {
  productId: string
  name: string
  returnTo: string
}) {
  const { notified, pending, notify } = useNotifyMe(returnTo)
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
