import { useEffect, useRef, useState } from 'react'

import { formatNumber } from '@/shared/lib/format'
import { Input } from '@/shared/ui/input'
import { cn } from '@/shared/lib/utils'
import { buttonVariants } from '@/shared/ui/button'

import { PRICE_PRESETS } from './listing'

/** Typing pauses this long before the price is applied (docs/design: 500 ms). */
export const PRICE_DEBOUNCE_MS = 500

const digits = (value: string) => Number(value.replace(/\D/g, '')) || undefined
const show = (value?: number) => (value ? formatNumber(value) : '')

interface PriceFilterProps {
  min?: number
  max?: number
  onChange: (range: { min?: number; max?: number }) => void
}

/** Two `$` fields (thousands dots as you type) and three shortcuts. */
export function PriceFilter({ min, max, onChange }: PriceFilterProps) {
  const [fields, setFields] = useState({ min: show(min), max: show(max) })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // The range the URL holds because of what was typed here: it tells our own edits from outside ones.
  const applied = useRef({ min, max })

  // The URL changed from elsewhere (a tag, "Quitar filtros", a shortcut): follow it.
  useEffect(() => {
    if (applied.current.min === min && applied.current.max === max) return
    applied.current = { min, max }
    clearTimeout(timer.current)
    setFields({ min: show(min), max: show(max) })
  }, [min, max])

  useEffect(() => () => clearTimeout(timer.current), [])

  function type(field: 'min' | 'max', raw: string) {
    const next = { ...fields, [field]: show(digits(raw)) }
    setFields(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const range = { min: digits(next.min), max: digits(next.max) }
      applied.current = range
      onChange(range)
    }, PRICE_DEBOUNCE_MS)
  }

  return (
    <div className="pb-4">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <label htmlFor="price-min" className="sr-only">
            Precio mínimo
          </label>
          <Input
            id="price-min"
            inputMode="numeric"
            prefix="$"
            placeholder="Mín."
            value={fields.min}
            onChange={(event) => type('min', event.target.value)}
            className="h-9 tabular-nums"
          />
        </div>
        <span aria-hidden="true" className="text-muted-foreground">
          –
        </span>
        <div className="flex-1">
          <label htmlFor="price-max" className="sr-only">
            Precio máximo
          </label>
          <Input
            id="price-max"
            inputMode="numeric"
            prefix="$"
            placeholder="Máx."
            value={fields.max}
            onChange={(event) => type('max', event.target.value)}
            className="h-9 tabular-nums"
          />
        </div>
      </div>
      <div role="group" aria-label="Rangos de precio" className="mt-3 flex flex-wrap gap-1.5">
        {PRICE_PRESETS.map((preset) => {
          const presetMin = 'min' in preset ? preset.min : undefined
          const presetMax = 'max' in preset ? preset.max : undefined
          const pressed = min === presetMin && max === presetMax
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={pressed}
              onClick={() =>
                onChange(
                  pressed ? { min: undefined, max: undefined } : { min: presetMin, max: presetMax },
                )
              }
              className={cn(
                buttonVariants({ variant: null, size: 'sm' }),
                'h-7 rounded-full px-2.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                pressed
                  ? 'bg-foreground text-background'
                  : 'bg-card text-muted-foreground shadow-border hover:text-foreground',
              )}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
