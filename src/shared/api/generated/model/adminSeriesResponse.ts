import type { AdminSeriesResponseType } from './adminSeriesResponseType';
import type { NamedResponse } from './namedResponse';
import type { NextVolumeResponse } from './nextVolumeResponse';

export interface AdminSeriesResponse {
  authors?: NamedResponse[];
  /** @nullable */
  coverUrl?: string | null;
  description?: string;
  genres?: NamedResponse[];
  id?: string;
  name?: string;
  nextVolume?: NextVolumeResponse | null;
  productCount?: number;
  publisher?: NamedResponse | null;
  /** @nullable */
  type?: AdminSeriesResponseType;
  volumeCount?: number;
}
