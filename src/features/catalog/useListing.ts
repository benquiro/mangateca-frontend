import { useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { parseFilters, withoutFilters, withPatch, type ListingPreset } from './listing'

/**
 * Filters, order and page live in the URL, so a reload or a shared link shows the same result and
 * "back" undoes the last change. `preset` must be a constant: it is part of the memo.
 */
export function useListing(preset: ListingPreset) {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params, preset), [params, preset])
  return {
    filters,
    /** Values replace the old ones; `undefined` removes the param. */
    apply: (patch: Record<string, string | undefined>) =>
      setParams(withPatch(params, patch, preset)),
    clear: () => setParams(withoutFilters(params)),
  }
}
