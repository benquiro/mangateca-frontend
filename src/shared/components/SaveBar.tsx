import type { ReactNode } from 'react'

import { Button } from '@/shared/ui/button'

interface SaveBarProps {
  /** What the bar says: "Cambios sin guardar" on an edit, "Nuevo producto · …" on a new one. */
  message: ReactNode
  /** "Descartar" or "Cancelar". */
  secondaryLabel: string
  onSecondary: () => void
  /** The submit button: "Guardar cambios" or "Crear borrador". */
  submitLabel: string
  busy: boolean
  busyLabel: string
}

/** Dark bar stuck to the bottom of a form page. The caller renders it only while there is something to save. */
export function SaveBar({
  message,
  secondaryLabel,
  onSecondary,
  submitLabel,
  busy,
  busyLabel,
}: SaveBarProps) {
  return (
    <div className="sticky bottom-4 z-30 mt-6">
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-foreground px-5 py-3 text-background shadow-lift">
        <p className="text-sm font-semibold">{message}</p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            className="px-4 text-background hover:bg-background/10"
            onClick={onSecondary}
          >
            {secondaryLabel}
          </Button>
          <Button type="submit" className="px-5" busy={busy} busyLabel={busyLabel}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
