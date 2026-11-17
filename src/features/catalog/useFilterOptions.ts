import { useQuery } from '@tanstack/react-query'

import {
  listAuthors,
  listGenres,
  listPublishers,
} from '@/shared/api/generated/endpoints/classifications/classifications'
import { listSeries } from '@/shared/api/generated/endpoints/series/series'

export interface FilterOption {
  id: string
  name: string
}

const PAGE = 100
/** Five pages of 100 is far more than the filter lists need; it stops a runaway loop. */
const MAX_PAGES = 5
const FIVE_MINUTES = 5 * 60_000

interface NamedPage {
  content?: { id?: string; name?: string }[]
  page?: { totalPages?: number }
}

/** The API pages its lists (100 at most), so the filter lists read every page, in order. */
async function readAll(read: (page: number) => Promise<NamedPage>): Promise<FilterOption[]> {
  const options: FilterOption[] = []
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = await read(page)
    for (const item of result.content ?? []) {
      if (item.id && item.name) options.push({ id: item.id, name: item.name })
    }
    if (page + 1 >= (result.page?.totalPages ?? 1)) break
  }
  return options
}

function useOptions(key: string, read: (page: number) => Promise<NamedPage>) {
  return useQuery({
    queryKey: ['filter-options', key],
    queryFn: () => readAll(read),
    staleTime: FIVE_MINUTES,
  })
}

/** Genres, authors, publishers and series for the filter column. */
export function useFilterOptions() {
  return {
    genres: useOptions('genres', (page) => listGenres({ page, size: PAGE })),
    authors: useOptions('authors', (page) => listAuthors({ page, size: PAGE })),
    publishers: useOptions('publishers', (page) => listPublishers({ page, size: PAGE })),
    series: useOptions('series', (page) => listSeries({ page, size: PAGE })),
  }
}
