import { Search } from 'lucide-react'
import type * as React from 'react'

import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/input'

interface SearchInputProps extends Omit<React.ComponentProps<'input'>, 'type' | 'prefix'> {
  /** Hidden from sight, read by screen readers. */
  label: string
}

/** Search field with a magnifier and a visually hidden label. Debounce the value where it is used. */
export function SearchInput({ label, id, className, ...props }: SearchInputProps) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Input
        id={id}
        type="search"
        autoComplete="off"
        icon={<Search />}
        // No native clear button (WebKit draws a blue ×): the guide's field has none.
        className={cn('[&::-webkit-search-cancel-button]:appearance-none', className)}
        {...props}
      />
    </>
  )
}
