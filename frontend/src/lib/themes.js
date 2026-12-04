// The five fixed themes (UI revamp, Phase 1). A theme is a complete, pre-verified
// scheme: the values here are the same colours index.css puts on the page, so the
// JS side (theme picker, system bars, native rest alerts) and the CSS never drift.
// Contrast is enforced by lib/theme-contrast.test.js — change a colour there and
// here together, and let CI check the ratios.
//
// `dark` says whether the page is a dark scheme (system bars, theme-color meta).
// `bg` is the page background, `acc` the theme accent, `accInk` the text on it.
export const THEMES = [
  { id: 'super', name: 'Super Contrast', dark: true, bg: '#000000', acc: '#FFD400', accInk: '#000000', swatch: ['#000000', '#FFD400'] },
  { id: 'fiery', name: 'Fiery Ocean', dark: true, bg: '#002F49', acc: '#C1121F', accInk: '#FEF0D5', swatch: ['#002F49', '#C1121F'] },
  { id: 'summer', name: 'Refreshing Summer', dark: true, bg: '#023047', acc: '#FFB703', accInk: '#023047', swatch: ['#023047', '#FFB703'] },
  { id: 'olive', name: 'Olive Garden Feast', dark: true, bg: '#273617', acc: '#DCA15D', accInk: '#273617', swatch: ['#273617', '#DCA15D'] },
  { id: 'sage', name: 'Blush Sage', dark: false, bg: '#F7E1D6', acc: '#495758', accInk: '#FFFFFF', swatch: ['#F7E1D6', '#495758'] },
]
export const THEME_IDS = THEMES.map(t => t.id)
export const DEFAULT_THEME = 'super'
export const themeById = id => THEMES.find(t => t.id === id) || THEMES[0]

const HEX = /^#[0-9a-f]{6}$/i

/** The stored value a profile may hold, mapped onto today's themes. 'system' is
 *  still a choice (follow the OS); 'dark'/'light' are the old values. */
export function migrateTheme(v) {
  if (v === 'system') return 'system'
  if (THEME_IDS.includes(v)) return v
  if (v === 'dark') return 'super'
  if (v === 'light') return 'sage'
  return DEFAULT_THEME
}

/** The theme id the page actually wears: 'system' follows the OS (dark → Super
 *  Contrast, light → Blush Sage). `prefersDark` is read from matchMedia here
 *  unless the caller passes it (tests). */
export function resolveTheme(theme, prefersDark) {
  const t = migrateTheme(theme)
  if (t !== 'system') return t
  const dark = prefersDark ?? (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
  return dark ? 'super' : 'sage'
}

const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Black or white text on a fill: whichever clears 4.5:1. */
export function inkOn(hex) {
  return luminance(hex) > 0.179 ? '#000000' : '#ffffff'
}

/** The accent and its text colour for a theme id — or a '#rrggbb' of one's own
 *  (kept for callers that still pass a colour, e.g. a saved custom value).
 *  Anything else falls back to the default theme, never to a crash. */
export function themeColors(v) {
  if (typeof v === 'string' && HEX.test(v)) return { accent: v.toLowerCase(), ink: inkOn(v) }
  const t = THEMES.find(t => t.id === v)
  if (t) return { accent: t.acc, ink: t.accInk }
  const d = THEMES[0]
  return { accent: d.acc, ink: d.accInk }
}
