import { useQueries } from '@tanstack/react-query'

import {
  getListSeriesQueryOptions,
  useListSeries,
} from '@/shared/api/generated/endpoints/series/series'
import type { ListSeriesParams, SeriesResponse } from '@/shared/api/generated/model'

/** The API's largest page. */
const SIZE = 100

/**
 * Every series that matches `filters`, across all pages: the A–Z index needs the whole list to
 * know which letters are empty. The first page says how many more to ask for.
 */
export function useAllSeries(filters: Omit<ListSeriesParams, 'page' | 'size'>) {
  const first = useListSeries({ ...filters, page: 0, size: SIZE })
  const pages = first.data?.page?.totalPages ?? 1
  const rest = useQueries({
    queries: Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
      getListSeriesQueryOptions({ ...filters, page: index + 1, size: SIZE }),
    ),
  })
  const series: SeriesResponse[] = [
    ...(first.data?.content ?? []),
    ...rest.flatMap((query) => query.data?.content ?? []),
  ]
  return {
    series,
    total: first.data?.page?.totalElements,
    isPending: first.isPending || rest.some((query) => query.isPending),
    isError: first.isError || rest.some((query) => query.isError),
    error: first.error ?? rest.find((query) => query.error)?.error,
    refetch: () => {
      void first.refetch()
      rest.forEach((query) => void query.refetch())
    },
  }
}
