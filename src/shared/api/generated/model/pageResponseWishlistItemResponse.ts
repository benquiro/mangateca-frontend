import type { PageMetadata } from './pageMetadata';
import type { WishlistItemResponse } from './wishlistItemResponse';

export interface PageResponseWishlistItemResponse {
  content?: WishlistItemResponse[];
  page?: PageMetadata;
}
