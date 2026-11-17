
export interface AdminProductOfferResponse {
  /** Vigente ahora: `startsAt <= ahora < endsAt` */
  active?: boolean;
  endsAt?: string;
  id?: string;
  previousPrice?: number;
  salePrice?: number;
  startsAt?: string;
}
