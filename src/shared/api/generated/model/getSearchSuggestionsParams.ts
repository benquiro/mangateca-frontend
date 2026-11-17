
export type GetSearchSuggestionsParams = {
  /**
   * Texto a completar, de hasta 100 caracteres. Cada palabra es un prefijo («on pi» encuentra «One Piece»), sin distinguir mayúsculas ni tildes. Con menos de 2 caracteres útiles devuelve listas vacías.
   * @minLength 0
   * @maxLength 100
   */
  q: string;
};
