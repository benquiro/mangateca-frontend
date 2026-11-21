import type { AdminProductRequestAuthorRoles } from './adminProductRequestAuthorRoles';
import type { AdminProductRequestType } from './adminProductRequestType';

export interface AdminProductRequest {
  /** @minItems 1 */
  authorIds: string[];
  /**
     * Papel de los autores por id de autor (`STORY`, `ART` o `STORY_AND_ART`); solo puede incluir ids de `authorIds`. Los autores sin entrada quedan sin rol. Al reemplazar, la ausencia quita todos los roles.
     * @nullable
     */
  authorRoles?: AdminProductRequestAuthorRoles;
  /**
     * @minLength 0
     * @maxLength 2048
     * @pattern ^https://\S+$
     */
  coverUrl: string;
  /** @minItems 1 */
  genreIds: string[];
  isbn?: string;
  /**
     * @minLength 0
     * @maxLength 35
     */
  language: string;
  /** @exclusiveMinimum 0 */
  pageCount: number;
  /** @exclusiveMinimum 0 */
  price: number;
  publicationDate: string;
  publisherId: string;
  seriesId?: string;
  /** @minLength 1 */
  synopsis: string;
  /**
     * @minLength 0
     * @maxLength 300
     */
  title: string;
  type: AdminProductRequestType;
  /** @minimum 0 */
  version: number;
  /** @exclusiveMinimum 0 */
  volumeNumber?: number;
}
