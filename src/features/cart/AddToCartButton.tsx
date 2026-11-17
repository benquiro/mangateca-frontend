import { Check, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button, type ButtonProps } from '@/shared/ui/button'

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
}

/**
 * Adds a product for the account or the visitor. It shows the "Añadido al carrito" card and turns
 * into a check for a moment. Used by every product card and by the product page.
 */
export function AddToCartButton({
  productId,
  quantity = 1,
  label = 'Añadir al carrito',
  iconOnly = false,
  name,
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
      {added ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
      {!iconOnly && (added ? 'Añadido' : label)}
    </Button>
  )
}
