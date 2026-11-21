import type { AuthorCreditResponseRole } from './authorCreditResponseRole';

export interface AuthorCreditResponse {
  id?: string;
  name?: string;
  /**
     * Papel del autor en este producto: `STORY` (guion), `ART` (dibujo) o `STORY_AND_ART`; nulo si no está definido.
     * @nullable
     */
  role?: AuthorCreditResponseRole;
}
