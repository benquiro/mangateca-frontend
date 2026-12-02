import { Search } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'

import { useAdminListProducts } from '@/shared/api/generated/endpoints/admin-products/admin-products'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/input'

export interface PickedProduct {
  id: string
  title: string
  coverUrl?: string | null
}

const RESULTS = 10

/**
 * A search box over the admin products (`?q=` finds by title or ISBN) that adds the one chosen to
 * the collection. Products already in it are left out of the options. The chosen ones are listed
 * by the dialog, in the order they were added.
 */
export function ProductPicker({
  chosen,
  disabled,
  onAdd,
  ...control
}: {
  chosen: readonly PickedProduct[]
  disabled?: boolean
  onAdd: (product: PickedProduct) => void
  name?: string
  /** The id and ARIA props `Field` hands to its control. */
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}) {
  const listId = useId()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const search = useDebouncedValue(text.trim())
  const products = useAdminListProducts(
    { q: search || undefined, size: RESULTS },
    { query: { enabled: open && !disabled } },
  )

  const taken = new Set(chosen.map((product) => product.id))
  // The title as it is: it is what the collection lists once saved, and most already carry the volume.
  const options = (products.data?.content ?? []).flatMap(({ id, title }) =>
    id && title && !taken.has(id) ? [{ id, title }] : [],
  )

  // What the list says when it has no options. The region is always mounted, so a change of text is announced.
  const found = products.data?.content?.length ?? 0
  const note =
    !open || disabled || options.length > 0
      ? ''
      : products.isFetching || text.trim() !== search
        ? 'Buscando…'
        : !products.isSuccess
          ? ''
          : found > 0
            ? 'Ya añadiste todos los resultados.'
            : search
              ? `Ningún producto coincide con «${search}».`
              : 'No hay productos.'

  const add = (product: PickedProduct) => {
    onAdd(product)
    setText('')
    setActive(0)
    // The list floats over what is below, the chosen products and the buttons: it opens again on typing, ↓ or a click.
    setOpen(false)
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
      // Enter picks the highlighted product; it never submits the form from here.
      event.preventDefault()
      if (open && options[active]) add(options[active])
    } else if (event.key === 'Escape' && open) {
      // The dialog closes on Esc; here it only closes the list.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <Input
        {...control}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && options[active] ? `${listId}-${options[active].id}` : undefined
        }
        autoComplete="off"
        icon={<Search />}
        disabled={disabled}
        placeholder="Añadir por título o ISBN"
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      <ul
        id={listId}
        role="listbox"
        aria-label="Productos"
        hidden={!open || options.length === 0}
        className="absolute inset-x-0 top-[calc(100%+4px)] z-20 max-h-60 overflow-y-auto rounded-lg bg-card p-1.5 shadow-lift"
      >
        {options.map((product, index) => (
          <li
            key={product.id}
            id={`${listId}-${product.id}`}
            role="option"
            aria-selected={index === active}
            // mousedown, not click: the input must keep the focus or the list closes first.
            onMouseDown={(event) => {
              event.preventDefault()
              add(product)
            }}
            className="flex h-9 cursor-pointer items-center rounded-md px-2.5 text-sm hover:bg-accent aria-selected:bg-accent"
          >
            {product.title}
          </li>
        ))}
      </ul>
      <p
        role="status"
        className={cn(
          note
            ? 'absolute inset-x-0 top-[calc(100%+4px)] z-20 rounded-lg bg-card px-3.5 py-2.5 text-sm text-muted-foreground shadow-lift'
            : 'sr-only',
        )}
      >
        {note}
      </p>
    </div>
  )
}
