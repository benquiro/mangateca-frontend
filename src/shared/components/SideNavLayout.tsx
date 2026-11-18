import type { ReactNode } from 'react'
import { Outlet } from 'react-router'

/** `14rem` side navigation and the section on its right (`Outlet`); stacked under `lg`. */
export function SideNavLayout({ nav }: { nav: ReactNode }) {
  return (
    <div className="grid items-start gap-6 pt-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12 lg:pt-10">
      {nav}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
