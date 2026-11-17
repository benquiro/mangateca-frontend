
export type ListSeriesVolumesParams = {
  /**
   * @minimum 0
   * @maximum 500
   */
  page?: number;
  /**
   * @minimum 1
   * @maximum 100
   */
  size?: number;
  /**
   * `true` deja solo volúmenes con stock disponible; `false` o ausente no filtra.
   * @nullable
   */
  available?: boolean | null;
  /**
   * Orden por número de volumen: `volumeNumber` (o `volumeNumber,asc`) o `volumeNumber,desc`. Por defecto `volumeNumber,asc`.
   * @nullable
   * @pattern ^volumeNumber(,(asc|desc))?$
   */
  sort?: string | null;
};
