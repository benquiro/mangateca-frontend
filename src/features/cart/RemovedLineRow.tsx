import { useEffect, useRef } from 'react'

/** Replaces a removed line. The focus lands on "Deshacer" so keyboard users do not lose their place. */
export function RemovedLineRow({ name, onUndo }: { name: string; onUndo: () => void }) {
  const undo = useRef<HTMLButtonElement>(null)
  useEffect(() => undo.current?.focus({ preventScroll: true }), [])

  return (
    <li className="flex items-center justify-between gap-4 py-5 text-sm">
      <p className="text-muted-foreground">
        Quitaste <span className="font-semibold text-foreground">{name}</span> del carrito.
      </p>
      <button
        ref={undo}
        type="button"
        onClick={onUndo}
        className="rounded-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
      >
        Deshacer
      </button>
    </li>
  )
}
