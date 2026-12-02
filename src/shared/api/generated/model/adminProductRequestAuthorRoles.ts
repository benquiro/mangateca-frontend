
/**
 * Papel de los autores por id de autor (`STORY`, `ART` o `STORY_AND_ART`); solo puede incluir ids de `authorIds`. Los autores sin entrada quedan sin rol. Al reemplazar, la ausencia quita todos los roles.
 * @nullable
 */
export type AdminProductRequestAuthorRoles = {[key: string]: 'STORY' | 'ART' | 'STORY_AND_ART'} | null;
