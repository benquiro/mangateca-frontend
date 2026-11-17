import type { CustomerOrderStatusRequestStatus } from './customerOrderStatusRequestStatus';

export interface CustomerOrderStatusRequest {
  /**
     * El cliente solo puede cancelar su orden.
     * @pattern CANCELLED
     */
  status: CustomerOrderStatusRequestStatus;
}
