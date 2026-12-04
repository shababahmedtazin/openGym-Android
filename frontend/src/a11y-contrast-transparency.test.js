import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (f) => readFileSync(resolve(process.cwd(), 'src', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

// The body of the first top-level block whose prelude matches `head`, braces counted.
function block(css, head) {
  const at = css.search(head)
  if (at < 0) return ''
  const open = css.indexOf('{', at)
  let depth = 0
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}' && --depth === 0) return css.slice(open + 1, i)
  }
  return ''
}
const rule = (css, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return css.match(new RegExp(`(?:^|[}\\s])${esc}\\s*\\{([^}]*)\\}`))?.[1] || ''
}
const token = (decls, name) => decls.match(new RegExp(`${name}:\\s*([^;}]+)`))?.[1]?.trim()

const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) }
const rgba = (v) => { const m = v.match(/rgba\(([^)]+)\)/); const p = m[1].split(',').map(Number); return { rgb: p.slice(0, 3), a: p[3] } }
const lum = (rgb) => { const l = rgb.map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] }
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const over = ({ rgb, a }, bg) => rgb.map((c, i) => c * a + bg[i] * (1 - a))
const parse = v => v.startsWith('#') ? { rgb: hex(v), a: 1 } : rgba(v)
const mix = (a, b, p) => a.map((c, i) => c * p + b[i] * (1 - p))
const text = (c, bg) => ratio(over(parse(c), bg), bg)
const css = read('index.css')
// The five fixed themes: Super Contrast is the base :root, the rest are data-theme blocks.
const themes = [
  ['super', rule(css, ':root')],
  ['fiery', rule(css, ':root[data-theme="fiery"]')],
  ['summer', rule(css, ':root[data-theme="summer"]')],
  ['olive', rule(css, ':root[data-theme="olive"]')],
  ['sage', rule(css, ':root[data-theme="sage"]')],
]
// The high-contrast block firms the tertiary text into the secondary one, for every theme
// at once (one selector list, so it applies under each theme's own rules).
const more = block(css, /@media\s*\(prefers-contrast:\s*more\)/)
// A token, following var() references through the high-contrast block into the theme's own
// block (a token the block leaves alone falls back to the theme's value).
const resolveToken = (decls, fallback, name, seen = new Set()) => {
  const v = token(decls, name) ?? token(fallback, name)
  if (!v) return undefined
  const m = v.match(/^var\((--[\w-]+)\)$/)
  if (m && !seen.has(m[1])) { seen.add(m[1]); return resolveToken(decls, fallback, m[1], seen) }
  return v
}
const hc = (base, name) => parse(resolveToken(more, base, name))
const baseVal = (base, name) => parse(resolveToken(base, base, name))

describe('Increase Contrast (#707)', () => {
  it.each(themes)('%s: secondary text reads at 4.5:1 on a card, hairlines get firmer', (_t, base) => {
    expect(more).not.toBe('')
    const card = hex(token(base, '--surface'))
    // In high contrast the tertiary text is the secondary one: it reads, and the hairlines
    // are the same opaque colours the themes already use.
    expect(ratio(over(hc(base, '--label-2'), card), card)).toBeGreaterThanOrEqual(4.5)
    expect(ratio(over(hc(base, '--label-3'), card), card)).toBeGreaterThanOrEqual(4.5)
    for (const k of ['--label-2', '--label-3', '--sep', '--sep-op']) {
      expect(hc(base, k).a, k).toBeGreaterThanOrEqual(baseVal(base, k).a)
    }
  })

  it('every theme keeps a 4.5:1 label on its filled accent button', () => {
    for (const [name, base] of themes) {
      expect(ratio(hex(token(base, '--on-acc')), hex(token(base, '--acc'))), name).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('Reduce Transparency (#708)', () => {
  // Every blurred surface in a sheet has to be listed in that sheet's own
  // prefers-reduced-transparency block, with the blur off. A new frosted bar that forgets it
  // stays see-through for the people who asked for less of exactly that.
  it.each(['index.css', 'coach.css'])('%s: no surface keeps its blur', (file) => {
    const css = read(file)
    const reduce = block(css, /@media\s*\(prefers-reduced-transparency:\s*reduce\)/)
    const off = [...reduce.matchAll(/([^{}]+)\{[^}]*(?:^|;)\s*backdrop-filter:none/g)]
      .flatMap((m) => m[1].split(',').map((s) => s.trim()))
    const blurred = [...css.matchAll(/([^{}]+)\{[^}]*backdrop-filter:[^;}]*blur\(/g)]
      .flatMap((m) => m[1].split(',').map((s) => s.trim()))
      .filter((s) => !s.startsWith('@'))
    expect(blurred.length).toBeGreaterThan(0)
    for (const sel of blurred) expect(off, sel).toContain(sel)
  })
})

describe('Text that was under 4.5:1 (Liquid Glass pass)', () => {
  it('dialog small note (--label-dim) reads on the dialog fill', () => {
    for (const [name, base] of themes) {
      expect(text(token(base, '--label-dim'), hex(token(base, '--surface-raised'))), name).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('"Sign in" ink reads on its 16% tint in every theme', () => {
    for (const [name, base] of themes) {
      const bg = hex(token(base, '--bg'))
      const acc = hex(token(base, '--acc'))
      // Sage darkens the ink 80% toward black (its own conn-a rule); the rest use --acc-ink.
      const ink = name === 'sage' ? mix(hex(token(base, '--acc-ink')), [0, 0, 0], 0.8) : hex(token(base, '--acc-ink'))
      const pill = mix(acc, bg, 0.16)
      expect(ratio(ink, pill), name).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('a ticked set keeps its text at 4.5:1 once faded', () => {
    const k = +rule(css, '.setrow.done>*:not(.n)').match(/opacity:\s*([\d.]+)/)[1]
    for (const [name, base] of themes) {
      const card = hex(token(base, '--surface')), label = hex(token(base, '--label'))
      expect(ratio(mix(label, card, k), card), name).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('search placeholders read on the grey field', () => {
    for (const [name, base] of themes) {
      const field = over({ rgb: [118, 118, 128], a: 0.12 }, hex(token(base, '--bg')))
      const ink = name === 'sage'
        ? over(rgba(rule(css, ':root[data-theme="sage"] .search .input::placeholder,:root[data-theme="sage"] .searchf .field::placeholder').match(/color:\s*(rgba\([^)]+\))/)[1]), field)
        : hex(token(base, '--label-2'))
      expect(ratio(ink, field), name).toBeGreaterThanOrEqual(4.5)
    }
  })
})

// QA 1.4.5, measured in the browser on the light theme: the heatmap's month names and legend were
// 1.7:1 (tertiary label on a white card), a finished challenge's "4 / 4" 3.5:1.
describe('small text that is read, not decoration', () => {
  it('the heatmap month names and legend use the secondary label, not the tertiary one', () => {
    expect(rule(css, '.hm-months span')).toContain('color:var(--label-2)')
    expect(rule(css, '.hm-legend')).toContain('color:var(--label-2)')
  })
  it('the "done" green reads at 4.5:1 on its card in every theme', () => {
    for (const [name, base] of themes) {
      expect(ratio(hex(token(base, '--win-ink')), hex(token(base, '--surface'))), name).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('status colours as words use their ink shade (light theme, QA 1.4.5)', () => {
  const src = f => readFileSync(resolve(process.cwd(), 'src', f), 'utf8')
  it('the running clock inside the tab bar\'s Start circle', () => {
    // The clock moved inside the volt disc (Phase 3b), so it is the disc's own ink now,
    // not an orange word on the bar — the old --orange-ink rule is gone with it. The disc
    // and its ink still have to read at 4.5:1 in every theme.
    expect(rule(read('index.css'), '#tabbar button.start .tab-time')).toContain('color:var(--on-acc)')
    for (const [name, base] of themes) {
      expect(ratio(hex(token(base, '--on-acc')), hex(token(base, '--acc'))), name).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('Home\'s Resume tag and the balance check\'s verdicts', () => {
    expect(src('views/Home.jsx')).toMatch(/className="tag" style=\{\{ color: 'var\(--orange-ink\)'/)
    const sb = src('views/StructuralBalance.jsx')
    for (const ink of ['--green-ink', '--gold-ink', '--red-ink']) expect(sb).toContain(`var(${ink})`)
    expect(sb).not.toMatch(/balanced: 'var\(--green\)'/)
  })
})
