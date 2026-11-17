import type { WishlistItemOffer } from './wishlistItemOffer';

export interface WishlistItemResponse {
  addedAt?: string;
  available?: boolean;
  coverUrl?: string;
  /** Oferta vigente del producto; ausente sin oferta o si el producto no está publicado. `price` ya es `salePrice`. */
  offer?: WishlistItemOffer;
  price?: number;
  productId?: string;
  title?: string;
}
