import Icon from './Icon.jsx'

// A picture that stands for something in the app (the warm-up flame, a medal, the advent tree):
// openGym's own icon, so it takes the accent or the colour around it and looks the same on every
// phone. Decorative either way: what it means is in the text beside it, or in `label`.
export default function Glyph({ icon, label, className = '' }) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }
  return <span className={'glyph ' + className} {...a11y}>
    {icon ? <Icon name={icon} /> : null}
  </span>
}

// A decorative emoji at the start or end of a translated line, taken off so the words are the
// UI: "Your 2026 in openGym is ready 🎉" → just the words. The emoji is never rendered anywhere
// (the old emoji mode is gone); the split only keeps the line clean. Used by WrappedEntry.jsx.
const EDGE = /^([\p{Extended_Pictographic}\u{FE0F}\u{200D}]+)\s*|\s*([\p{Extended_Pictographic}\u{FE0F}\u{200D}]+)$/gu
export function splitEmoji(text) {
  let emoji = ''
  const rest = String(text ?? '').replace(EDGE, (m, a, b) => { emoji += a || b || ''; return '' })
  return { text: rest, emoji }
}
