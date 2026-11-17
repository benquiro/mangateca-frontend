import { useEffect, useState } from 'react'

/** 300 ms across the whole project: searches and price filters apply when typing pauses. */
export const DEBOUNCE_MS = 300

export function useDebouncedValue<T>(value: T, delay = DEBOUNCE_MS) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
