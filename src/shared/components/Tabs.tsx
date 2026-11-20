import { useRef, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

export interface TabItem<T extends string> {
  value: T
  label: ReactNode
}

interface TabsProps<T extends string> {
  tabs: readonly TabItem<T>[]
  value: T
  onValueChange: (value: T) => void
  /** Names the ids: `{idPrefix}-tab-{value}` for each tab and `{idPrefix}-panel` for the panel. */
  idPrefix: string
  'aria-label': string
  /** The content of the selected tab. */
  children: ReactNode
  className?: string
}

/**
 * Content tabs (guide, "Pestañas"): one panel, the selected tab marked with a line. Arrow keys,
 * Home and End move and select; only the selected tab is in the tab order. Filters use `ToggleGroup`.
 */
export function Tabs<T extends string>({
  tabs,
  value,
  onValueChange,
  idPrefix,
  'aria-label': label,
  children,
  className,
}: TabsProps<T>) {
  const buttons = useRef(new Map<T, HTMLButtonElement>())

  function onKeyDown(event: KeyboardEvent) {
    const current = tabs.findIndex((tab) => tab.value === value)
    const last = tabs.length - 1
    const target =
      event.key === 'ArrowRight'
        ? (current + 1) % tabs.length
        : event.key === 'ArrowLeft'
          ? (current + last) % tabs.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (target === null) return
    event.preventDefault()
    const next = tabs[target].value
    onValueChange(next)
    buttons.current.get(next)?.focus()
  }

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex gap-6 border-b"
      >
        {tabs.map((tab) => {
          const selected = tab.value === value
          return (
            <button
              key={tab.value}
              ref={(element) => {
                if (element) buttons.current.set(tab.value, element)
                else buttons.current.delete(tab.value)
              }}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab.value}`}
              aria-controls={`${idPrefix}-panel`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onValueChange(tab.value)}
              className={cn(
                'relative inline-flex h-11 items-center gap-2 rounded-sm text-sm font-semibold transition-colors duration-150 ease-out',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                selected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                selected &&
                  "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-sm after:bg-foreground after:content-['']",
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`${idPrefix}-panel`} aria-labelledby={`${idPrefix}-tab-${value}`}>
        {children}
      </div>
    </div>
  )
}
