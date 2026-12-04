import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'

// The global top app bar (plan §5.1): one bar for the whole app, rendered by App.jsx's
// Page, its content owned by the current view. A view registers with useTopBar; a view
// that never registers keeps its own header and shows no bar, so the bar spreads one
// screen at a time instead of landing on all 39 at once. Workout and onboarding never
// register, so they never get a bar.
export function useTopBar({ title, subtitle, back = false, actions = [] }) {
  const { pathname } = useLocation()
  const ref = useRef(null)
  // The actions carry onClick closures, so the effect cannot depend on the object itself
  // (a new one every render would re-set every render). Only the stable parts gate a set;
  // the handlers close over stable things (nav), so the stored ones stay fresh.
  const key = JSON.stringify({ pathname, title, subtitle, back, actions: actions.map(a => [a.icon, a.label, !!a.dot, a.tour || '']) })
  useEffect(() => {
    if (ref.current === key) return
    ref.current = key
    useUI.getState().setTopBar({ id: pathname, title, subtitle, back, actions })
    return () => useUI.getState().clearTopBar(pathname)
  }, [pathname, key]) // eslint-disable-line react-hooks/exhaustive-deps
}

export default function TopBar() {
  const topbar = useUI(s => s.topbar)
  const nav = useNavigate()
  if (!topbar) return null
  const { title, subtitle, back, actions = [] } = topbar
  return (
    <header className="topbar">
      {back && <button className="iconbtn" onClick={() => nav(-1)} aria-label={t('Back')}><Icon name="chevronLeft" /></button>}
      <div className="topbar-titles">
        <h1>{title}</h1>
        {subtitle && <div className="topbar-sub">{subtitle}</div>}
      </div>
      {actions.slice(0, 2).map((a, i) => (
        <button key={a.icon + i} className="iconbtn" data-tour={a.tour} onClick={a.onClick}
          aria-label={a.dot ? a.label + ', ' + t('Connection problem') : a.label}>
          <Icon name={a.icon} />{a.dot && <span className="tab-dot" aria-hidden="true" />}
        </button>
      ))}
    </header>
  )
}
