
/**
 * Papel del autor en este producto: `STORY` (guion), `ART` (dibujo) o `STORY_AND_ART`; nulo si no está definido.
 * @nullable
 */
export type AuthorCreditResponseRole = typeof AuthorCreditResponseRole[keyof typeof AuthorCreditResponseRole] | null;


export const AuthorCreditResponseRole = {
  STORY: 'STORY',
  ART: 'ART',
  STORY_AND_ART: 'STORY_AND_ART',
} as const;
