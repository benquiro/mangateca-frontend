import { Link, Outlet } from 'react-router'

import { Logo } from '@/shared/components/Logo'
import { Button } from '@/shared/ui/button'

const linkClass = 'rounded-sm hover:text-foreground'

/** Sign-in pages: only the logo, one centered box of 28rem and a one-line footer. */
export function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Button
        asChild
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50"
      >
        <a href="#main">Saltar al contenido</a>
      </Button>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center px-6 py-3.5">
          <Link to="/" aria-label="Mangateca, ir al inicio" className="flex rounded-md">
            <Logo />
          </Link>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto grid w-full max-w-7xl flex-1 place-items-center px-6 py-16 outline-none"
      >
        <section className="w-full max-w-[28rem] rounded-2xl bg-card p-10 shadow-border">
          <Outlet />
        </section>
      </main>
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-[0.8125rem] text-muted-foreground">
          <p>© 2026 Mangateca</p>
          <div className="flex gap-6">
            <Link to="/help/terms" className={linkClass}>
              Términos
            </Link>
            <Link to="/help/privacy" className={linkClass}>
              Privacidad
            </Link>
            <Link to="/help" className={linkClass}>
              Ayuda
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
