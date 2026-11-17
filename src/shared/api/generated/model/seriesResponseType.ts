
/**
 * @nullable
 */
export type SeriesResponseType = typeof SeriesResponseType[keyof typeof SeriesResponseType] | null;


export const SeriesResponseType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
