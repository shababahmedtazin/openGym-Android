// The five fixed themes, enforced as numbers (UI revamp, Phase 1).
//
// index.css holds one :root[data-theme="<id>"] block per theme (super is also the
// base :root). This test parses those blocks, merges each theme over the base
// tokens, and asserts every text pair clears WCAG AA — so a token change that
// breaks contrast fails CI instead of shipping unreadable text.
//
// Bars: body/secondary text 4.5:1 on every surface, accent-ink and status inks
// 4.5:1, text on an accent fill 4.5:1, body text 7:1 on the page, accent fill
// 3:1 against the page (or a defined --acc-edge that clears 3:1, as Fiery needs:
// its red accent is 2.2:1 on navy, so accent fills carry a cream edge there).
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const cssPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.css')
const css = readFileSync(cssPath, 'utf8')

const THEMES = ['super', 'fiery', 'summer', 'olive', 'sage']
const SURFACES = ['--bg', '--bg-el', '--surface', '--surface-2', '--surface-3', '--surface-raised']
const LABELS = ['--label', '--label-2', '--label-3', '--label-4', '--label-dim']
const STATUS = ['--green-ink', '--red-ink', '--orange-ink', '--teal-ink', '--blue-ink', '--gold-ink', '--win-ink', '--streak-ink', '--green', '--red', '--orange']

// Line-based parser: the sheet is flat declarations inside :root blocks, so no
// brace matching is needed. Single-line :root{...} rules are skipped.
function parseBlocks(text) {
  const lines = text.split('\n')
  const blocks = {}
  let current = null
  for (const line of lines) {
    const open = line.match(/^:root(?:\[data-theme="([a-z]+)"\])? \{$/)
    if (open && !line.includes('}')) {
      current = { name: open[1] || 'base', vars: {} }
      continue
    }
    if (current && line === '}') {
      if (current.name === 'base') {
        if (!blocks.base) blocks.base = current.vars
      } else {
        if (blocks[current.name]) throw new Error(`theme ${current.name} defined twice`)
        blocks[current.name] = current.vars
      }
      current = null
      continue
    }
    if (current) {
      const m = line.match(/^\s*(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/)
      if (m) current.vars[m[1]] = m[2].toLowerCase()
    }
  }
  return blocks
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const blocks = parseBlocks(css)
const themeVars = id => ({ ...blocks.base, ...blocks[id] })

describe('theme system', () => {
  it('has exactly the five fixed themes and no trace of the old system', () => {
    expect(Object.keys(blocks).sort()).toEqual(['base', ...THEMES].sort())
    expect(css).not.toContain('[data-accent=')
    expect(css).not.toContain('[data-theme="light"]')
    expect(css).not.toContain('[data-theme="dark"]')
  })

  it.each(THEMES)('%s: every label clears 4.5:1 on every surface', id => {
    const v = themeVars(id)
    for (const label of LABELS) {
      for (const surface of SURFACES) {
        expect(ratio(v[label], v[surface]), `${label} on ${surface}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it.each(THEMES)('%s: body text targets 7:1 on the page', id => {
    const v = themeVars(id)
    expect(ratio(v['--label'], v['--bg'])).toBeGreaterThanOrEqual(7)
  })

  it.each(THEMES)('%s: accent text and text on accent fills clear 4.5:1', id => {
    const v = themeVars(id)
    for (const surface of SURFACES) {
      expect(ratio(v['--acc-ink'], v[surface]), `acc-ink on ${surface}`).toBeGreaterThanOrEqual(4.5)
    }
    expect(ratio(v['--on-acc'], v['--acc']), 'on-acc on acc').toBeGreaterThanOrEqual(4.5)
    expect(ratio(v['--on-green'], v['--green']), 'on-green on green').toBeGreaterThanOrEqual(4.5)
  })

  it.each(THEMES)('%s: status inks clear 4.5:1 on the page', id => {
    const v = themeVars(id)
    for (const ink of STATUS) {
      expect(ratio(v[ink], v['--bg']), `${ink} on bg`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(THEMES)('%s: accent fill clears 3:1 against the page, or its edge does', id => {
    const v = themeVars(id)
    const fill = ratio(v['--acc'], v['--bg'])
    const edge = v['--acc-edge'] && v['--acc-edge'] !== 'transparent' ? ratio(v['--acc-edge'], v['--bg']) : 0
    expect(Math.max(fill, edge), `acc ${fill.toFixed(2)} / edge ${edge.toFixed(2)}`).toBeGreaterThanOrEqual(3)
  })
})
