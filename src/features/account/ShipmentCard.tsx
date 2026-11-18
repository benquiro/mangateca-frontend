import { Check, Copy, ExternalLink, Truck } from 'lucide-react'
import { useState } from 'react'

import type { ShipmentResponse } from '@/shared/api/generated/model'
import { Button } from '@/shared/ui/button'
import { IconSwap } from '@/shared/ui/icon-swap'

/** Carrier, tracking number (with a copy button) and the link to follow the shipment. */
export function ShipmentCard({ shipment }: { shipment: ShipmentResponse }) {
  const [copied, setCopied] = useState(false)
  const number = shipment.trackingNumber ?? ''

  async function copy() {
    try {
      await navigator.clipboard.writeText(number)
    } catch {
      // Without clipboard access the number is still on screen to copy by hand.
    }
    setCopied(true)
  }

  return (
    <section
      aria-label="Envío"
      className="flex flex-wrap items-center gap-4 rounded-2xl bg-card px-6 py-4 surface"
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-brand-ink"
      >
        <Truck className="size-[1.125rem]" />
      </span>
      <div className="min-w-48 flex-1 text-sm">
        <p className="font-semibold">{shipment.carrierName}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[0.8125rem] text-muted-foreground">
          N.º de seguimiento
          <span className="font-semibold text-foreground tabular-nums">{number}</span>
          <Button
            variant="ghost"
            aria-label={copied ? 'Número copiado' : 'Copiar número de seguimiento'}
            className="size-7 px-0"
            onClick={() => void copy()}
          >
            <IconSwap
              active={copied}
              off={<Copy className="size-3.5" />}
              on={<Check className="size-3.5 text-brand-ink" />}
            />
          </Button>
        </p>
      </div>
      {shipment.trackingUrl && (
        <Button asChild variant="secondary" size="sm">
          <a href={shipment.trackingUrl} target="_blank" rel="noopener noreferrer">
            Seguir envío
            <span className="sr-only"> (se abre en otra pestaña)</span>
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        </Button>
      )}
    </section>
  )
}
