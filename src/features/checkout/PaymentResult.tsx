import { Ban, Check, Timer } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

import type { OrderDetailResponse } from '@/shared/api/generated/model'
import { AddressCard } from '@/shared/domain/address'
import { formatClp, formatOrderRef } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

/** Final screens of the payment: thanks when paid, "El plazo para pagar terminó" when it expired. */
export function PaymentResult({
  kind,
  order,
}: {
  kind: 'paid' | 'expired' | 'cancelled'
  order: OrderDetailResponse
}) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const number = formatOrderRef(order.id ?? '')

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  const title =
    kind === 'paid'
      ? 'Gracias por tu compra'
      : kind === 'expired'
        ? 'El plazo para pagar terminó'
        : 'Este pedido fue cancelado'

  return (
    <section
      aria-live="polite"
      className="mx-auto mt-16 max-w-xl text-center motion-safe:animate-enter"
    >
      <span
        aria-hidden="true"
        className={
          kind === 'paid'
            ? 'mx-auto grid size-16 place-items-center rounded-full bg-primary text-primary-foreground motion-safe:animate-pop [&_svg]:size-7'
            : 'mx-auto grid size-16 place-items-center rounded-full bg-muted text-muted-foreground [&_svg]:size-7'
        }
      >
        {kind === 'paid' ? <Check /> : kind === 'expired' ? <Timer /> : <Ban />}
      </span>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="mt-6 text-3xl font-extrabold tracking-tight outline-none"
      >
        {title}
      </h1>
      {kind === 'paid' ? (
        <>
          <p className="mt-2 text-[0.9375rem] text-pretty text-muted-foreground">
            Tu pedido <span className="font-semibold text-foreground">{number}</span> está pagado.
            Te enviamos el detalle a tu correo y te avisaremos cuando salga a despacho.
          </p>
          <dl className="mt-8 grid gap-y-4 rounded-2xl bg-card p-6 text-start text-sm surface">
            <div>
              <dt className="text-[0.8125rem] text-muted-foreground">Total pagado</dt>
              <dd className="mt-0.5 font-semibold tabular-nums">{formatClp(order.total ?? 0)}</dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] text-muted-foreground">Envío a</dt>
              <dd className="mt-0.5 font-semibold [&_p]:text-foreground">
                <AddressCard variant="inline" address={order.shippingAddress ?? {}} />
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to={`/account/orders/${order.id}`}>Ver mi pedido</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/">Seguir comprando</Link>
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-[0.9375rem] text-pretty text-muted-foreground">
            {kind === 'expired' ? (
              <>
                Cancelamos el pedido <span className="font-semibold text-foreground">{number}</span>{' '}
                y no se hizo ningún cargo. Los productos volvieron a la tienda: si aún los quieres,
                agrégalos de nuevo al carrito.
              </>
            ) : (
              <>
                El pedido <span className="font-semibold text-foreground">{number}</span> ya no se
                puede pagar. Si aún quieres los productos, agrégalos de nuevo al carrito.
              </>
            )}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/">Volver a la tienda</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/account/orders">Ver mis pedidos</Link>
            </Button>
          </div>
        </>
      )}
    </section>
  )
}
