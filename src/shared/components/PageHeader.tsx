import type { ReactNode } from 'react'

import { Breadcrumb, type BreadcrumbItem } from '@/shared/ui/breadcrumb'

/** Breadcrumb, `h1` and a one-line subtitle: the top of every listing page. */
export function PageHeader({
  breadcrumb,
  title,
  subtitle,
}: {
  breadcrumb: BreadcrumbItem[]
  title: string
  subtitle?: ReactNode
}) {
  return (
    <div className="pt-8">
      <Breadcrumb items={breadcrumb} />
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  )
}
