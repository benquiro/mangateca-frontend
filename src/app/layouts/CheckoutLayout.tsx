import { useState } from 'react'
import { Link, Outlet, useMatch } from 'react-router'

import { Logo } from '@/shared/components/Logo'
import { Stepper, type Step } from '@/shared/components/Stepper'
import { Button } from '@/shared/ui/button'

import type { CheckoutFinish, CheckoutProgressContext } from './checkout-progress'

const linkClass = 'rounded-sm hover:text-foreground'

/** Checkout: logo and steps only, so nothing pulls the customer out of the purchase; one-line footer. */
export function CheckoutLayout() {
  const [finish, setFinish] = useState<CheckoutFinish>(null)
  const onShipping = useMatch({ path: '/checkout', end: true }) !== null
  const locked = finish !== null

  const steps: Step[] = [
    {
      label: 'Carrito',
      state: 'done',
      to: locked ? undefined : '/cart',
      linkLabel: 'Volver al carrito',
    },
    onShipping
      ? { label: 'Envío', state: 'current' }
      : {
          label: 'Envío',
          state: 'done',
          to: locked ? undefined : '/checkout',
          linkLabel: 'Volver a envío y revisión',
        },
    { label: 'Pago', state: onShipping ? 'upcoming' : finish === 'paid' ? 'done' : 'current' },
  ]
  const context: CheckoutProgressContext = { setFinish }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Button
        asChild
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50"
      >
        <a href="#main">Saltar al contenido</a>
      </Button>
      <header className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl items-center gap-x-6 gap-y-3 px-6 py-3.5 md:grid-cols-[1fr_auto_1fr]">
          <Link
            to="/"
            aria-label="Mangateca, ir al inicio"
            className="flex w-fit justify-self-start rounded-md"
          >
            <Logo />
          </Link>
          <div className="justify-self-start md:justify-self-center">
            <Stepper steps={steps} label="Pasos de la compra" />
          </div>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-6 pb-24 outline-none"
      >
        <Outlet context={context} />
      </main>
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-[0.8125rem] text-muted-foreground">
          <p>© 2026 Mangateca</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/help/shipping" className={linkClass}>
              Envíos y entregas
            </Link>
            <Link to="/help/returns" className={linkClass}>
              Devoluciones
            </Link>
            <Link to="/help/terms" className={linkClass}>
              Términos
            </Link>
            <Link to="/contact" className={linkClass}>
              Contacto
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
