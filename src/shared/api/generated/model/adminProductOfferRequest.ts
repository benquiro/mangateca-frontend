
export interface AdminProductOfferRequest {
  /** Fin de la vigencia, exclusivo: en este instante la oferta ya no rige; debe ser posterior a `startsAt` */
  endsAt: string;
  /**
     * Precio anterior que se muestra tachado; debe ser mayor que `salePrice`
     * @minimum 2
     */
  previousPrice: number;
  /**
     * Precio de venta durante la oferta, en pesos chilenos (CLP)
     * @minimum 1
     */
  salePrice: number;
  /** Inicio de la vigencia, inclusivo (ISO 8601 con zona) */
  startsAt: string;
}
