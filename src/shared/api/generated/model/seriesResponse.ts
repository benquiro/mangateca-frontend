import type { NamedResponse } from './namedResponse';
import type { NextVolumeResponse } from './nextVolumeResponse';
import type { SeriesResponseType } from './seriesResponseType';

export interface SeriesResponse {
  authors?: NamedResponse[];
  /** @nullable */
  coverUrl?: string | null;
  description?: string;
  genres?: NamedResponse[];
  id?: string;
  name?: string;
  nextVolume?: NextVolumeResponse | null;
  publisher?: NamedResponse | null;
  /** @nullable */
  type?: SeriesResponseType;
  volumeCount?: number;
}
