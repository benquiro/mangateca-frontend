
export interface Item {
  /**
     * Texto alternativo no vacío (hasta 300 caracteres)
     * @minLength 0
     * @maxLength 300
     */
  altText: string;
  /**
     * URL https de la imagen
     * @minLength 0
     * @maxLength 2048
     * @pattern ^https://\S+$
     */
  url: string;
}
