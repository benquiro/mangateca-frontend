import type { AdminGetSalesReportGroupBy } from './adminGetSalesReportGroupBy';

export type AdminGetSalesReportParams = {
  /**
   * Inclusivo. Por defecto `to` − 29 días. Formato inválido => 400 en `from`.
   * @nullable
   */
  from?: string | null;
  /**
   * Inclusivo. Por defecto hoy. Se aceptan fechas futuras. Formato inválido => 400 en `to`.
   * @nullable
   */
  to?: string | null;
  /**
   * Por defecto DAY. Valor desconocido => 400 en `groupBy`.
   * @nullable
   */
  groupBy?: AdminGetSalesReportGroupBy;
};
