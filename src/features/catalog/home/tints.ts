import type { ProductType } from '../listing'

/** Names of the `--tint-*` tokens that colour the wash behind a tile. */
export type Tint = 'teal' | 'red' | 'indigo' | 'sand' | 'ink'

/** One tint per type, as in the prototype: manga red, comics indigo, books sand. */
export const TYPE_TINT: Record<ProductType, Tint> = { MANGA: 'red', COMIC: 'indigo', LIBRO: 'sand' }

/** Genres are not fixed, so they take the prototype's sequence of tints in the order they come. */
const GENRE_TINTS: Tint[] = ['teal', 'indigo', 'red', 'teal', 'ink', 'sand']

export const genreTint = (index: number): Tint => GENRE_TINTS[index % GENRE_TINTS.length]
