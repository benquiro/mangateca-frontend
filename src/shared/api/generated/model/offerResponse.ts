
/**
 * Oferta vigente: `salePrice` es el precio actual (igual al `price` del producto), `previousPrice` el precio anterior y `endsAt` el instante exacto en que termina
 */
export interface OfferResponse {
  endsAt?: string;
  previousPrice?: number;
  salePrice?: number;
}
