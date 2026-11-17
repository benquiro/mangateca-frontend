import type { NamedResponse } from './namedResponse';
import type { TitleSuggestion } from './titleSuggestion';

/**
 * Sugerencias de búsqueda: hasta 5 de cada tipo
 */
export interface SearchSuggestionsResponse {
  authors?: NamedResponse[];
  series?: NamedResponse[];
  titles?: TitleSuggestion[];
}
