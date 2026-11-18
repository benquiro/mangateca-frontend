import { Check, Plus } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { Button, type ButtonProps } from '@/shared/ui/button'
import { IconSwap } from '@/shared/ui/icon-swap'

import { useAddToCart } from './useCartMutations'

const CONFIRMED_MS = 1600

interface AddToCartButtonProps extends Pick<
  ButtonProps,
  'variant' | 'size' | 'fullWidth' | 'className'
> {
  productId: string
  quantity?: number
  label?: string
  /** Only the icon, as on a product card; `name` then gives the accessible name. */
  iconOnly?: boolean
  name?: string
  /** Icon before the check: "+" on cards, the cart on the product page. */
  icon?: ReactNode
}

/**
 * Adds a product for the account or the visitor. It shows the "Añadido al carrito" card and turns
 * icon into a check for a moment (`IconSwap`); the label stays. Used by every product card and by the product page.
 */
export function AddToCartButton({
  productId,
  quantity = 1,
  label = 'Añadir al carrito',
  iconOnly = false,
  name,
  icon = <Plus aria-hidden="true" />,
  ...style
}: AddToCartButtonProps) {
  const add = useAddToCart()
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), CONFIRMED_MS)
    return () => clearTimeout(timer)
  }, [added])

  return (
    <Button
      {...style}
      busy={add.isPending}
      busyLabel={iconOnly ? '' : 'Añadiendo…'}
      aria-label={iconOnly ? `${label} ${name ?? ''}`.trim() : undefined}
      onClick={() => add.mutate({ productId, quantity }, { onSuccess: () => setAdded(true) })}
    >
      <IconSwap active={added} off={icon} on={<Check aria-hidden="true" />} />
      {!iconOnly && label}
    </Button>
  )
}
