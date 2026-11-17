
export type AdminDeleteProductParams = {
  /**
   * Versión vigente del producto. Omitirla produce 400 con `errors[].field = version`.
   * @minimum 0
   */
  version: number;
};
