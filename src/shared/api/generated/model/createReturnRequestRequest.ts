import type { CreateReturnRequestLine } from './createReturnRequestLine';
import type { CreateReturnRequestRequestReason } from './createReturnRequestRequestReason';

export interface CreateReturnRequestRequest {
  /**
     * Opcional. Se recorta antes de guardar; en blanco queda sin comentario.
     * @minLength 0
     * @maxLength 1000
     * @nullable
     */
  comment?: string | null;
  /**
     * Entre 1 y 50 líneas de la orden, sin repetir.
     * @minItems 0
     * @maxItems 50
     */
  lines: CreateReturnRequestLine[];
  reason: CreateReturnRequestRequestReason;
}
