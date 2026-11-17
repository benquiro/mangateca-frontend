import type { ListSeriesType } from './listSeriesType';

export type ListSeriesParams = {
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
   * Filtra series que tengan al menos un volumen publicado de este tipo (`MANGA`, `LIBRO`, `COMIC`).
   * @nullable
   */
  type?: ListSeriesType;
  /**
   * Filtra series que tengan al menos un volumen publicado con este género.
   * @nullable
   */
  genreId?: string | null;
  /**
   * Filtra series que tengan al menos un volumen publicado de este autor.
   * @nullable
   */
  authorId?: string | null;
  /**
   * Filtra series que tengan al menos un volumen publicado de esta editorial.
   * @nullable
   */
  publisherId?: string | null;
  /**
   * Texto de búsqueda sobre el nombre de la serie (hasta 100 caracteres, sin distinguir mayúsculas ni tildes); en blanco se ignora.
   * @minLength 0
   * @maxLength 100
   * @nullable
   */
  q?: string | null;
};
