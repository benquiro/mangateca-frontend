import { X } from 'lucide-react'
import { Link } from 'react-router'

import { ProductCover } from '@/shared/domain/product/ProductCover'
import { Button } from '@/shared/ui/button'
import { IconButton } from '@/shared/ui/icon-button'

interface CartAddedCardProps {
  title: string
  coverUrl?: string | null
  onDismiss: () => void
}

/** Light card with the cover: stays until it is closed (docs/design/06-carrito.html). */
export function CartAddedCard({ title, coverUrl, onDismiss }: CartAddedCardProps) {
  return (
    <div className="flex w-80 items-center gap-3 rounded-xl bg-card p-3 shadow-lift">
      <ProductCover coverUrl={coverUrl} size="thumb" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">Añadido al carrito</p>
        <p className="truncate text-[0.8125rem] text-muted-foreground">{title}</p>
      </div>
      <Button asChild variant="ghost" size="sm" className="text-brand-ink">
        <Link to="/cart" onClick={onDismiss}>
          Ver carrito
        </Link>
      </Button>
      <IconButton label="Cerrar aviso" className="size-8" onClick={onDismiss}>
        <X className="size-4" />
      </IconButton>
    </div>
  )
}

export interface MessageAction {
  label: string
  onClick: () => void
}

/** Dark card for quick messages; it closes by itself after 5 seconds. */
export function MessageCard({
  text,
  action,
  onDismiss,
}: {
  text: string
  action?: MessageAction
  onDismiss: () => void
}) {
  return (
    <div className="flex w-80 items-center gap-3 rounded-xl bg-foreground p-3.5 text-[0.8125rem] text-background shadow-lift">
      <p className="min-w-0 flex-1 text-pretty">{text}</p>
      {action && (
        <button
          type="button"
          className="shrink-0 rounded-sm font-semibold text-primary underline-offset-4 hover:underline"
          onClick={() => {
            action.onClick()
            onDismiss()
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
