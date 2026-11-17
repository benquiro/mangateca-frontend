import type { Customer } from './customer';
import type { ReturnRequestLineResponse } from './returnRequestLineResponse';
import type { ReturnRequestResponseReason } from './returnRequestResponseReason';
import type { ReturnRequestResponseStatus } from './returnRequestResponseStatus';

export interface ReturnRequestResponse {
  /**
     * Comentario del administrador; obligatorio al rechazar.
     * @nullable
     */
  adminComment?: string | null;
  /** @nullable */
  comment?: string | null;
  createdAt?: string;
  /** Cliente propietario del pedido. */
  customer?: Customer | null;
  /** @nullable */
  decidedAt?: string | null;
  /**
     * Correo del administrador que aceptó o rechazó la solicitud.
     * @nullable
     */
  decidedBy?: string | null;
  /**
     * Instante en que el pedido fue entregado.
     * @nullable
     */
  deliveredAt?: string | null;
  id?: string;
  /** En el orden de la orden. */
  lines?: ReturnRequestLineResponse[];
  orderId?: string;
  reason?: ReturnRequestResponseReason;
  /** @nullable */
  receivedAt?: string | null;
  /**
     * Suma de unitPrice × quantity de las líneas, en CLP.
     * @minimum 1
     */
  refundAmount?: number;
  /** @nullable */
  refundedAt?: string | null;
  status?: ReturnRequestResponseStatus;
}
