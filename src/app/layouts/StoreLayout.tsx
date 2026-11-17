import { Outlet } from 'react-router'

import { Button } from '@/shared/ui/button'

import { AnnouncementBar, StoreHeader } from './store/StoreHeader'
import { StoreFooter } from './store/StoreFooter'

/** Store pages: skip link, announcement bar, header, content and footer. */
export function StoreLayout() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Button
        asChild
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50"
      >
        <a href="#main">Saltar al contenido</a>
      </Button>
      <AnnouncementBar />
      <StoreHeader />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-6 pb-24 outline-none"
      >
        <Outlet />
      </main>
      <StoreFooter />
    </div>
  )
}
