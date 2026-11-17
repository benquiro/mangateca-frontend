
export type AdminGetBestSellersReportParams = {
  /**
   * Inclusivo. Por defecto `to` − 29 días. Formato inválido => 400 en `from`.
   * @nullable
   */
  from?: string | null;
  /**
   * Inclusivo. Por defecto hoy. Formato inválido => 400 en `to`.
   * @nullable
   */
  to?: string | null;
  /**
   * Fuera de 1..50 => 400 en `limit` (FR-012).
   * @minimum 1
   * @maximum 50
   */
  limit?: number;
};
