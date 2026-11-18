import type { ReactNode } from 'react'
import { Link } from 'react-router'

/** Small line over a section title, the title and an optional text link ("Ver la serie"). */
export function SectionHeader({
  eyebrow,
  title,
  level = 2,
  action,
}: {
  eyebrow?: string
  title: ReactNode
  level?: 2 | 3
  action?: { label: string; to: string }
}) {
  const Heading = level === 2 ? 'h2' : 'h3'
  return (
    <div>
      {eyebrow && (
        <p className="text-xs font-bold tracking-widest text-brand-ink uppercase">{eyebrow}</p>
      )}
      <div className="mt-1.5 flex items-baseline gap-4">
        <Heading className="text-2xl font-bold tracking-tight">{title}</Heading>
        {action && (
          <Link
            to={action.to}
            className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
          >
            {action.label}
          </Link>
        )}
      </div>
    </div>
  )
}
