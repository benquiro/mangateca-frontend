
/**
 * Posición destino. Si otra colección la ocupa, esa y las siguientes suben un puesto.
 */
export interface AdminCollectionPositionRequest {
  /** @minimum 0 */
  position: number;
}
