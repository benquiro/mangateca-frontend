import { useListSeriesVolumes } from '@/shared/api/generated/endpoints/series/series'

/** Volumes per request. A series longer than this shows its first volumes only. */
const VOLUMES_SIZE = 100

/**
 * Hook shared by the page header ("Volumen 11 de 13") and the carousel, so the series is asked
 * once. Disabled when the product has no series.
 */
export function useSeriesVolumes(seriesId: string | undefined) {
  return useListSeriesVolumes(
    seriesId ?? '',
    { size: VOLUMES_SIZE, sort: 'volumeNumber,asc' },
    { query: { enabled: seriesId !== undefined } },
  )
}
