import type { DecideReturnRequestRequestStatus } from './decideReturnRequestRequestStatus';

export interface DecideReturnRequestRequest {
  /**
     * Obligatorio con REJECTED; se recorta antes de guardar.
     * @minLength 0
     * @maxLength 1000
     * @nullable
     */
  comment?: string | null;
  status: DecideReturnRequestRequestStatus;
}
