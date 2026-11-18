import { Badge } from '@/shared/ui/badge'

const KINDS = {
  new: { tone: 'brand', text: 'Novedad' },
  sale: { tone: 'danger', text: 'Oferta' },
  'last-units': { tone: 'warning', text: 'Últimas unidades' },
  'sold-out': { tone: 'danger-soft', text: 'Agotado' },
  upcoming: { tone: 'neutral', text: 'Próximamente' },
} as const

export type ProductBadgeKind = keyof typeof KINDS

/** Label over a cover. It always carries text: the colour never says it alone. */
export function ProductBadge({
  kind,
  discountPercent,
}: {
  kind: ProductBadgeKind
  /** With a sale, shows "−N%" instead of "Oferta" (product page, without shadow: it is not over a cover). */
  discountPercent?: number
}) {
  const { tone, text } = KINDS[kind]
  const percent = kind === 'sale' && discountPercent
  return (
    <Badge tone={tone} className={percent ? undefined : 'shadow-sm'}>
      {percent ? `−${discountPercent}%` : text}
    </Badge>
  )
}
