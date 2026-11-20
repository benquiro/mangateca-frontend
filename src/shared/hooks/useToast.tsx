import { toast } from 'sonner'

import { CartAddedCard, MessageCard, type MessageAction } from '@/shared/components/ToastCards'

const CART_TOAST_ID = 'cart-added'
export const MESSAGE_DURATION_MS = 5000

export interface CartAddedToast {
  title: string
  coverUrl?: string | null
}

/** The same functions `useToast` returns, for code that runs outside a component. */
export const toasts = {
  /** "Añadido al carrito" with the cover. A new one replaces the previous one. */
  cartAdded({ title, coverUrl }: CartAddedToast) {
    toast.custom(
      (id) => (
        <CartAddedCard title={title} coverUrl={coverUrl} onDismiss={() => toast.dismiss(id)} />
      ),
      { id: CART_TOAST_ID, duration: Infinity },
    )
  },
  /** A short sentence without a final period, with an optional action such as "Deshacer". */
  message(text: string, options: { action?: MessageAction } = {}) {
    toast.custom(
      (id) => (
        <MessageCard text={text} action={options.action} onDismiss={() => toast.dismiss(id)} />
      ),
      { duration: MESSAGE_DURATION_MS },
    )
  },
}

/** The two toast formats of the guide. The returned object is stable between renders. */
export function useToast() {
  return toasts
}
