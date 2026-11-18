import { Truck } from 'lucide-react'
import type { ReactNode } from 'react'

import { OrderLineList, type OrderLine } from '@/shared/domain/order/OrderLineList'

/** "Tu pedido": how it ships and its lines; `action` is "Editar carrito" while the cart still exists. */
export function ReviewSection({ lines, action }: { lines: OrderLine[]; action?: ReactNode }) {
  return (
    <section aria-labelledby="review-title">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="review-title" className="text-lg font-bold">
          Tu pedido
        </h2>
        {action}
      </div>
      <div className="mt-4 rounded-2xl bg-card px-6 surface">
        <p className="flex items-center gap-2.5 border-b py-4 text-sm">
          <Truck aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <span>
            <span className="font-semibold">Despacho a todo Chile</span>{' '}
            <span className="text-muted-foreground">
              · El número de seguimiento aparecerá en tu pedido cuando lo enviemos
            </span>
          </span>
        </p>
        <OrderLineList lines={lines} />
      </div>
    </section>
  )
}
