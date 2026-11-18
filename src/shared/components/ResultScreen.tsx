import { useEffect, useRef, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

const TONES = {
  info: 'bg-accent text-brand-ink',
  success: 'bg-primary text-primary-foreground',
  muted: 'bg-muted text-muted-foreground',
  warning: 'bg-warning/10 text-warning',
} as const

interface ResultScreenProps {
  icon: ReactNode
  tone?: keyof typeof TONES
  /** Small grey line above the title, for example "Error 404". */
  eyebrow?: string
  title: string
  description: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  /** Inside a box (auth pages): full-width actions stacked, tighter text. */
  stacked?: boolean
  /** Moves the focus to the title when it appears, so keyboard and screen reader users land on it. */
  focusTitle?: boolean
}

/** Centered result: circle with an icon, title, one sentence and buttons (404, error, newsletter). */
export function ResultScreen({
  icon,
  tone = 'info',
  eyebrow,
  title,
  description,
  actions,
  footer,
  stacked = false,
  focusTitle = true,
}: ResultScreenProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (focusTitle) titleRef.current?.focus({ preventScroll: true })
  }, [focusTitle])

  return (
    <div className="text-center motion-safe:animate-enter">
      <span
        aria-hidden="true"
        className={cn(
          'mx-auto grid size-14 place-items-center rounded-full motion-safe:animate-pop [&_svg]:size-6',
          TONES[tone],
        )}
      >
        {icon}
      </span>
      {eyebrow && (
        <p className="mt-6 text-sm font-bold text-muted-foreground tabular-nums">{eyebrow}</p>
      )}
      <h1
        ref={titleRef}
        tabIndex={-1}
        className={cn(
          'text-2xl font-extrabold tracking-tight text-balance outline-none',
          eyebrow ? 'mt-1' : 'mt-6',
        )}
      >
        {title}
      </h1>
      <p
        className={cn(
          'mx-auto mt-2 text-sm text-pretty text-muted-foreground',
          !stacked && 'max-w-sm leading-relaxed',
        )}
      >
        {description}
      </p>
      {actions && (
        <div
          className={cn(
            'mt-8 gap-3',
            stacked ? 'grid [&>*]:w-full' : 'flex flex-wrap justify-center',
          )}
        >
          {actions}
        </div>
      )}
      {footer && <div className="mt-6 text-[0.8125rem] text-muted-foreground">{footer}</div>}
    </div>
  )
}
