
export type ListSeriesType = typeof ListSeriesType[keyof typeof ListSeriesType] | null;


export const ListSeriesType = {
  MANGA: 'MANGA',
  LIBRO: 'LIBRO',
  COMIC: 'COMIC',
} as const;
