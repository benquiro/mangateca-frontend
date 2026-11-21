import { describe, expect, it } from 'vitest'

import { slugify, SLUG_MAX } from './slug'

describe('slugify', () => {
  it('lowercases, drops accents and joins the words with one hyphen', () => {
    expect(slugify('Los Héroes de la Edición #1')).toBe('los-heroes-de-la-edicion-1')
    expect(slugify('  ¡Año Nuevo, Ñandú!  ')).toBe('ano-nuevo-nandu')
  })

  it('gives an empty address for a title with no letters or digits', () => {
    expect(slugify('¡¿?!')).toBe('')
    expect(slugify('')).toBe('')
  })

  it('stops at the address limit without leaving a trailing hyphen', () => {
    const slug = slugify(`${'a'.repeat(79)} bb`)
    expect(slug).toHaveLength(79)
    expect(slug.endsWith('-')).toBe(false)
    expect(slugify('word '.repeat(40)).length).toBeLessThanOrEqual(SLUG_MAX)
  })
})
