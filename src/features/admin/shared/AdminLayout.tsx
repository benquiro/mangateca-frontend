import { Outlet } from 'react-router'

import { Button } from '@/shared/ui/button'

import { AdminSidebar } from './AdminSidebar'

/** Frame of every `/admin` page: the sidebar and the content, with no top bar. */
export function AdminLayout() {
  return (
    <div className="grid min-h-dvh grid-cols-1 overflow-x-clip lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Button
        asChild
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50"
      >
        <a href="#main">Saltar al contenido</a>
      </Button>
      <AdminSidebar />
      <main
        id="main"
        tabIndex={-1}
        className="min-w-0 px-5 pt-6 pb-16 outline-none sm:px-10 sm:pt-8"
      >
        <Outlet />
      </main>
    </div>
  )
}
