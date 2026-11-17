import { useId } from 'react'

import { Select } from '@/shared/ui/select'

export interface SortOption {
  value: string
  label: string
}

/** "Ordenar por" with the options the page gives it. */
export function SortSelect({
  value,
  options,
  onChange,
}: {
  value: string
  options: readonly SortOption[]
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-sm text-muted-foreground">
        Ordenar por
      </label>
      <Select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  )
}
