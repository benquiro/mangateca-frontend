import { X } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'

import { useAdminListAuthors } from '@/shared/api/generated/endpoints/admin-classifications/admin-classifications'
import { AUTHOR_ROLE_LABELS, AUTHOR_ROLES } from '@/shared/domain/product/authorRoles'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/lib/utils'

export interface AuthorOption {
  id: string
  name: string
  /** `STORY`, `ART`, `STORY_AND_ART`, or empty when the author has no role on this product. */
  role: string
}

interface AuthorComboboxProps {
  /** The id and ARIA props `Field` hands to its control. */
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
  value: AuthorOption[]
  onChange: (authors: AuthorOption[]) => void
}

const RESULTS = 10

/** Authors as tags with a search box: the list is the admin `/authors?q=`, minus the ones already chosen. */
export function AuthorCombobox({ value, onChange, ...control }: AuthorComboboxProps) {
  const listId = useId()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const search = useDebouncedValue(text.trim())
  const authors = useAdminListAuthors(
    { q: search || undefined, size: RESULTS },
    { query: { enabled: open } },
  )

  const chosen = new Set(value.map((author) => author.id))
  const options = (authors.data?.content ?? []).flatMap(({ id, name }) =>
    id && name && !chosen.has(id) ? [{ id, name }] : [],
  )

  const add = (author: Pick<AuthorOption, 'id' | 'name'>) => {
    onChange([...value, { ...author, role: '' }])
    setText('')
    setActive(0)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      if (options.length) {
        setActive(
          (current) =>
            (current + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length,
        )
      }
    } else if (event.key === 'Enter') {
      // Enter picks the highlighted author; it never submits the form from here.
      event.preventDefault()
      if (open && options[active]) add(options[active])
    } else if (event.key === 'Escape') {
      setOpen(false)
    } else if (event.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className="relative">
      <div
        className={cn(
          'flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 transition-shadow duration-150',
          'focus-within:ring-4 focus-within:ring-foreground/10',
          control['aria-invalid'] && 'border-destructive',
        )}
      >
        {value.map((author) => (
          <span
            key={author.id}
            className="inline-flex h-7 items-center gap-1 rounded-full bg-muted ps-2.5 pe-1.5 text-[0.8125rem] font-semibold"
          >
            {author.name}
            <select
              aria-label={`Papel de ${author.name}`}
              value={author.role}
              onChange={(event) =>
                onChange(
                  value.map((entry) =>
                    entry.id === author.id ? { ...entry, role: event.target.value } : entry,
                  ),
                )
              }
              className="h-5 max-w-28 rounded-sm bg-transparent text-xs font-medium text-muted-foreground"
            >
              <option value="">Sin papel</option>
              {AUTHOR_ROLES.map((role) => (
                <option key={role} value={role}>
                  {AUTHOR_ROLE_LABELS[role]}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label={`Quitar ${author.name}`}
              onClick={() => onChange(value.filter(({ id }) => id !== author.id))}
              className="grid size-5 place-items-center rounded-full text-muted-foreground hover:bg-border hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          {...control}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && options[active] ? `${listId}-${options[active].id}` : undefined
          }
          autoComplete="off"
          placeholder={value.length ? 'Añadir otro' : 'Busca un autor'}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="h-7 min-w-32 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <ul
        id={listId}
        role="listbox"
        aria-label="Autores"
        hidden={!open || options.length === 0}
        className="absolute inset-x-0 top-[calc(100%+4px)] z-20 max-h-60 overflow-y-auto rounded-lg bg-card p-1.5 shadow-lift"
      >
        {options.map((author, index) => (
          <li
            key={author.id}
            id={`${listId}-${author.id}`}
            role="option"
            aria-selected={index === active}
            // mousedown, not click: the input must keep the focus or the list closes first.
            onMouseDown={(event) => {
              event.preventDefault()
              add(author)
            }}
            className="flex h-9 cursor-pointer items-center rounded-md px-2.5 text-sm hover:bg-accent aria-selected:bg-accent"
          >
            {author.name}
          </li>
        ))}
      </ul>
    </div>
  )
}
