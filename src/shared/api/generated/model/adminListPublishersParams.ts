
export type AdminListPublishersParams = {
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
   * Texto de búsqueda por nombre (hasta 100 caracteres, sin distinguir mayúsculas ni tildes); en blanco se ignora.
   * @minLength 0
   * @maxLength 100
   * @nullable
   */
  q?: string | null;
};
