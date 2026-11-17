import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const css = readFileSync(path.join(root, 'src/styles/globals.css'), 'utf8')
// `docs/` is not versioned, so the comparison with the guide runs only where the folder exists.
const guidePath = path.join(root, 'docs/design/guia-de-diseno.md')
const hasGuide = existsSync(guidePath)
const guide = hasGuide ? readFileSync(guidePath, 'utf8') : ''

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim().toLowerCase()

/** Rows of the guide's "Color → Tokens" table: `| \`--token\` | \`value\` | ... |`. */
function guideColorTokens() {
  const section = guide.split('### Tokens')[1].split('### Reglas')[0]
  return [...section.matchAll(/^\| `(--[\w-]+)` \| `([^`]+)` \|/gm)].map(
    ([, name, value]) => [name, value] as const,
  )
}

function cssVariable(name: string) {
  const match = css.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'm'))
  return match ? normalize(match[1]) : undefined
}

describe('design tokens', () => {
  it.skipIf(!hasGuide)('defines every color token of the guide with the guide value', () => {
    const tokens = guideColorTokens()
    expect(tokens.length).toBeGreaterThanOrEqual(15)

    for (const [name, value] of tokens) {
      expect(cssVariable(name), name).toBe(normalize(value))
    }
  })

  it.skipIf(!hasGuide)('exposes every color token as a Tailwind utility color', () => {
    for (const [name] of guideColorTokens()) {
      const token = name.replace('--', '')
      expect(css, token).toContain(`--color-${token}: var(${name});`)
    }
  })

  it('defines the radius scale and the three shadows of the guide', () => {
    expect(cssVariable('--radius')).toBe('0.625rem')
    expect(css).toContain('--radius-md: calc(var(--radius) * 0.8);')
    expect(css).toContain('--radius-xl: calc(var(--radius) * 1.4);')
    expect(css).toContain('--radius-2xl: calc(var(--radius) * 1.8);')
    for (const shadow of ['--shadow-border', '--shadow-border-hover', '--shadow-lift']) {
      expect(cssVariable(shadow), shadow).toBeDefined()
    }
  })
})
