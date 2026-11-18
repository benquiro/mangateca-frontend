import { keepPreviousData } from '@tanstack/react-query'
import { useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'

import { useGetSearchSuggestions } from '@/shared/api/generated/endpoints/products/products'
import { SearchInput } from '@/shared/components/SearchInput'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/lib/utils'

const MIN_CHARACTERS = 2

interface Option {
  id: string
  group: 'Títulos' | 'Autores' | 'Series'
  label: string
  to: string
  coverUrl?: string
}

/**
 * Header search with suggestions (ARIA combobox). Titles, authors and series arrive while the
 * visitor types; arrows move through them, Enter opens the chosen one or searches the text, and
 * Escape closes the list (a second Escape clears the field).
 */
export function SearchBox() {
  const navigate = useNavigate()
  const listId = useId()
  const wrapper = useRef<HTMLFormElement>(null)
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const text = value.trim()
  const debounced = useDebouncedValue(text)
  const enabled = text.length >= MIN_CHARACTERS && debounced.length >= MIN_CHARACTERS
  const suggestions = useGetSearchSuggestions(
    { q: debounced },
    { query: { enabled, staleTime: 60_000, placeholderData: keepPreviousData } },
  )

  const options = useMemo<Option[]>(() => {
    const data = suggestions.data
    if (!enabled || !data) return []
    return [
      ...(data.titles ?? []).flatMap((item) =>
        item.id && item.title
          ? [
              {
                id: `title-${item.id}`,
                group: 'Títulos' as const,
                label: item.title,
                to: `/products/${item.id}`,
                coverUrl: item.coverUrl,
              },
            ]
          : [],
      ),
      ...(data.authors ?? []).flatMap((item) =>
        item.id && item.name
          ? [
              {
                id: `author-${item.id}`,
                group: 'Autores' as const,
                label: item.name,
                to: `/authors/${item.id}`,
              },
            ]
          : [],
      ),
      ...(data.series ?? []).flatMap((item) =>
        item.id && item.name
          ? [
              {
                id: `series-${item.id}`,
                group: 'Series' as const,
                label: item.name,
                to: `/series/${item.id}`,
              },
            ]
          : [],
      ),
    ]
  }, [enabled, suggestions.data])

  const showPanel = open && enabled && suggestions.isSuccess
  const activeId = showPanel && active >= 0 ? `${listId}-${options[active]?.id}` : undefined

  const close = () => {
    setOpen(false)
    setActive(-1)
  }
  const go = (to: string) => {
    close()
    void navigate(to)
  }

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const chosen = showPanel ? options[active] : undefined
    if (chosen) {
      setValue('')
      return go(chosen.to)
    }
    if (text) go(`/search?${new URLSearchParams({ q: text })}`)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (options.length === 0) return
      event.preventDefault()
      setOpen(true)
      const step = event.key === 'ArrowDown' ? 1 : -1
      // -1 is "nothing chosen": arrows cycle through the options and that slot.
      const slots = options.length + 1
      setActive((current) => ((((current + 1 + step) % slots) + slots) % slots) - 1)
    } else if (event.key === 'Escape') {
      if (open) {
        event.preventDefault()
        close()
      } else if (value) {
        event.preventDefault()
        setValue('')
      }
    }
  }

  const onBlur = (event: FocusEvent) => {
    if (!wrapper.current?.contains(event.relatedTarget as Node | null)) close()
  }

  return (
    <form
      ref={wrapper}
      role="search"
      onSubmit={onSubmit}
      onBlur={onBlur}
      className="relative w-full max-w-md flex-1"
    >
      <SearchInput
        id="header-search"
        name="q"
        label="Buscar en Mangateca"
        placeholder="Título, autor o editorial"
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={showPanel ? listId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
      />

      <p role="status" className="sr-only">
        {showPanel
          ? options.length > 0
            ? `${options.length} sugerencias disponibles. Usa las flechas para elegir.`
            : 'No hay sugerencias.'
          : ''}
      </p>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 rounded-xl bg-card p-2 shadow-lift">
          {options.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              No encontramos sugerencias. Pulsa Intro para buscar «{text}».
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Sugerencias de búsqueda">
              {(['Títulos', 'Autores', 'Series'] as const).map((group) => {
                const items = options.filter((option) => option.group === group)
                if (items.length === 0) return null
                return (
                  <li key={group} role="presentation">
                    <p className="px-3 pt-2 pb-1 text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
                      {group}
                    </p>
                    <ul role="group" aria-label={group}>
                      {items.map((option) => (
                        <li
                          key={option.id}
                          id={`${listId}-${option.id}`}
                          role="option"
                          aria-selected={options[active]?.id === option.id}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setValue('')
                            go(option.to)
                          }}
                          className={cn(
                            'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-[background-color] duration-150',
                            options[active]?.id === option.id ? 'bg-accent' : 'hover:bg-accent',
                          )}
                        >
                          {option.coverUrl && (
                            <img
                              src={option.coverUrl}
                              alt=""
                              className="h-12 w-8 shrink-0 object-cover outline outline-offset-[-1px] outline-black/10"
                            />
                          )}
                          <span className="truncate">{option.label}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </form>
  )
}
