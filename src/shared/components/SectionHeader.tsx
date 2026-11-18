import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { Eyebrow } from './Eyebrow'

/** Small line over a section title, the title and an optional text link ("Ver la serie"). */
export function SectionHeader({
  eyebrow,
  title,
  level = 2,
  titleId,
  action,
}: {
  eyebrow?: string
  title: ReactNode
  level?: 2 | 3
  /** `id` of the heading, for a section that points at it with `aria-labelledby`. */
  titleId?: string
  action?: { label: string; to: string }
}) {
  const Heading = level === 2 ? 'h2' : 'h3'
  return (
    <div>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <div className="mt-1.5 flex items-baseline gap-4">
        <Heading id={titleId} className="text-2xl font-bold tracking-tight">
          {title}
        </Heading>
        {action && (
          <Link
            to={action.to}
            className="shrink-0 text-sm font-semibold whitespace-nowrap text-brand-ink underline-offset-4 hover:underline"
          >
            {action.label}
          </Link>
        )}
      </div>
    </div>
  )
}
