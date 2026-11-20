import { cn } from '@/shared/lib/utils'

const STATUS_PILL = {
  PUBLISHED: { label: 'Publicado', className: 'bg-accent text-brand-ink' },
  DRAFT: { label: 'Borrador', className: 'bg-muted text-muted-foreground' },
  UNPUBLISHED: { label: 'Retirado', className: 'bg-notice-warning-bg text-notice-warning' },
} as const

/** Product status as a pill: Publicado (green), Borrador (grey), Retirado (amber). */
export function StatusPill({ status }: { status: keyof typeof STATUS_PILL | undefined }) {
  const pill = STATUS_PILL[status ?? 'DRAFT']
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold',
        pill.className,
      )}
    >
      {pill.label}
    </span>
  )
}
