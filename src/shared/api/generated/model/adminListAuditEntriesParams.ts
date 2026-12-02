import type { AdminListAuditEntriesChangeType } from './adminListAuditEntriesChangeType';
import type { AdminListAuditEntriesResourceType } from './adminListAuditEntriesResourceType';

export type AdminListAuditEntriesParams = {
  /**
   * Tipo de cambio. Valor desconocido => 400.
   * @nullable
   */
  changeType?: AdminListAuditEntriesChangeType;
  /**
   * Administrador autor.
   * @nullable
   */
  actorId?: string | null;
  /**
   * Tipo de recurso; solo o junto con `resourceId`.
   * @nullable
   */
  resourceType?: AdminListAuditEntriesResourceType;
  /**
   * Identificador del recurso. Exige `resourceType` (sin él, 400).
   * @nullable
   */
  resourceId?: string | null;
  /**
   * Desde, inclusivo (ISO-8601 con zona).
   * @nullable
   */
  from?: string | null;
  /**
   * Hasta, exclusivo (ISO-8601 con zona).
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
