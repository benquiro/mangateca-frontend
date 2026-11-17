import type { Actor } from './actor';
import type { AdminAuditEntryResponseChangeType } from './adminAuditEntryResponseChangeType';
import type { Resource } from './resource';

export interface AdminAuditEntryResponse {
  actor: Actor;
  changeType: AdminAuditEntryResponseChangeType;
  id: string;
  newValue: string;
  /**
     * Solo en ajustes de stock y cambios de estado de orden.
     * @nullable
     */
  note?: string | null;
  occurredAt: string;
  /**
     * Nulo solo en el precio inicial de un producto.
     * @nullable
     */
  previousValue?: string | null;
  /**
     * Solo en ajustes de stock: RESTOCK, CORRECTION o LOSS.
     * @nullable
     */
  reason?: string | null;
  /**
     * Solo en cancelaciones de órdenes pagadas.
     * @nullable
     */
  refundReference?: string | null;
  resource: Resource;
}
