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
