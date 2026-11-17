import type { AdminListOrdersStatusItem } from './adminListOrdersStatusItem';

export type AdminListOrdersParams = {
  /**
   * Uno o más estados (`?status=PAID&status=SHIPPED`). Valor desconocido => 400 en `status`.
   * @nullable
   */
  status?: AdminListOrdersStatusItem[] | null;
  /**
   * Texto contenido en el correo del cliente, sin distinguir mayúsculas. Más de 254 => 400 en `customer`.
   * @minLength 0
   * @maxLength 254
   * @nullable
   */
  customer?: string | null;
  /**
   * Fecha de creación desde (inclusive, 00:00 America/Santiago). Formato inválido => 400 en `from`.
   * @nullable
   */
  from?: string | null;
  /**
   * Fecha de creación hasta (inclusive, todo el día en America/Santiago). Formato inválido => 400 en `to`. `from` posterior a `to` => 400 en `from`.
   * @nullable
   */
  to?: string | null;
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
};
