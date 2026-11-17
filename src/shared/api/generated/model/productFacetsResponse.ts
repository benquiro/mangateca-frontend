import type { FacetCountResponse } from './facetCountResponse';

export interface ProductFacetsResponse {
  authors?: FacetCountResponse[];
  genres?: FacetCountResponse[];
  publishers?: FacetCountResponse[];
  series?: FacetCountResponse[];
  total?: number;
}
