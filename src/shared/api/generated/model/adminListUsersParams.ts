import type { AdminListUsersRole } from './adminListUsersRole';
import type { AdminListUsersStatus } from './adminListUsersStatus';

export type AdminListUsersParams = {
  /**
   * Rol de la cuenta. Valor desconocido => 400 en `role`.
   * @nullable
   */
  role?: AdminListUsersRole;
  /**
   * Estado administrativo. Valor desconocido => 400 en `status`.
   * @nullable
   */
  status?: AdminListUsersStatus;
  /**
   * Texto contenido en el correo o el nombre visible, sin distinguir mayusculas. Se recorta; mas de 100 caracteres => 400 en `q`.
   * @minLength 0
   * @maxLength 100
   * @nullable
   */
  q?: string | null;
  /**
   * Pagina desde 0. Fuera de 0..500 => 400 en `page`.
   * @minimum 0
   * @maximum 500
   */
  page?: number;
  /**
   * Tamano de pagina (por defecto 20). Mayor que 100 se recorta a 100.
   * @minimum 1
   */
  size?: number;
};
