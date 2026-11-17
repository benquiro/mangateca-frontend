
/**
 * @nullable
 */
export type AdminSeriesResponseType = typeof AdminSeriesResponseType[keyof typeof AdminSeriesResponseType] | null;


export const AdminSeriesResponseType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
