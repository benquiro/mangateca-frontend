import type { AddressResponseRegion } from './addressResponseRegion';

export interface AddressResponse {
  commune: string;
  /** @nullable */
  complement: string | null;
  createdAt: string;
  id: string;
  isDefault: boolean;
  phone: string;
  /** @nullable */
  postalCode: string | null;
  recipient: string;
  region: AddressResponseRegion;
  street: string;
  updatedAt: string;
}
