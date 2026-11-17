import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'

import { cn } from '@/shared/lib/utils'
import { Checkbox } from '@/shared/ui/choice'
import { Input } from '@/shared/ui/input'

import type { FilterOption } from './useFilterOptions'

const LIMIT = 6

interface OptionGroupProps {
  legend: string
  options: readonly FilterOption[]
  selected?: string
  onSelect: (id: string | undefined) => void
  /** Adds a box that narrows the list ("Buscar autor"). */
  searchLabel?: string
  loading?: boolean
}

/**
 * One filter group. The API takes a single value per group, so ticking another option replaces
 * the first and unticking clears it. Long lists show 6 and "Ver N más".
 */
export function OptionGroup({
  legend,
  options,
  selected,
  onSelect,
  searchLabel,
  loading,
}: OptionGroupProps) {
  const listId = useId()
  const [expanded, setExpanded] = useState(false)
  const [query, setQuery] = useState('')
  const needle = query.trim().toLocaleLowerCase('es')
  const matches = needle
    ? options.filter((option) => option.name.toLocaleLowerCase('es').includes(needle))
    : options
  // The chosen option always shows, even when it would fall under "Ver más".
  const ordered = selected
    ? [...matches.filter((o) => o.id === selected), ...matches.filter((o) => o.id !== selected)]
    : matches
  const limited = !needle && !expanded && ordered.length > LIMIT
  const visible = limited ? ordered.slice(0, LIMIT) : ordered
  const hidden = ordered.length - LIMIT

  return (
    <fieldset className="pb-3">
      <legend className="sr-only">{legend}</legend>
      {searchLabel && (
        <>
          <label htmlFor={`${listId}-q`} className="sr-only">
            {searchLabel}
          </label>
          <Input
            id={`${listId}-q`}
            type="search"
            autoComplete="off"
            placeholder={searchLabel}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mb-3 h-9"
          />
        </>
      )}
      {loading && !options.length ? (
        <p className="text-sm text-muted-foreground">Cargando…</p>
      ) : (
        <ul id={listId} className="space-y-2.5">
          {visible.map((option) => (
            <li key={option.id}>
              <Checkbox
                label={option.name}
                checked={option.id === selected}
                onChange={(event) => onSelect(event.target.checked ? option.id : undefined)}
              />
            </li>
          ))}
          {needle && !visible.length && (
            <li className="text-sm text-muted-foreground">Sin coincidencias</li>
          )}
        </ul>
      )}
      {!needle && ordered.length > LIMIT && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((open) => !open)}
          className="mt-3 inline-flex items-center gap-1 rounded-sm text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
        >
          {expanded ? 'Ver menos' : `Ver ${hidden} más`}
          <ChevronDown
            aria-hidden="true"
            className={cn('size-3.5 transition-[rotate]', expanded && 'rotate-180')}
          />
        </button>
      )}
    </fieldset>
  )
}
