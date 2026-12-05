import { useEffect, useId, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'

// The global top app bar (plan §5.1): one bar for the whole app, rendered by App.jsx's
// Page, its content owned by the current view. A view registers with useTopBar; a view
// that never registers keeps its own header and shows no bar, so the bar spreads one
// screen at a time instead of landing on all 39 at once. Workout and onboarding never
// register, so they never get a bar.
export function useTopBar({ title, subtitle, back = false, actions = [] }) {
  // The id is per view instance, not the route: the hook must not need the router (the
  // Home tests mock react-router-dom with useNavigate alone, and a router here would
  // break every one of them). The id only guards the clear — during an edge-swipe back
  // the page underneath already set its own config, and the leaving page's cleanup must
  // not wipe it.
  const id = useId()
  const ref = useRef(null)
  // The actions carry onClick closures, so the effect cannot depend on the object itself
  // (a new one every render would re-set every render). Only the stable parts gate a set;
  // the handlers close over stable things (nav), so the stored ones stay fresh.
  const key = JSON.stringify({ title, subtitle, back, actions: actions.map(a => [a.icon, a.label, !!a.dot, a.tour || '']) })
  useEffect(() => {
    if (ref.current === key) return
    ref.current = key
    useUI.getState().setTopBar({ id, title, subtitle, back, actions })
    return () => useUI.getState().clearTopBar(id)
  }, [id, key]) // eslint-disable-line react-hooks/exhaustive-deps
}

export default function TopBar() {
  const topbar = useUI(s => s.topbar)
  const nav = useNavigate()
  if (!topbar) return null
  const { title, subtitle, back, actions = [] } = topbar
  return (
    <header className="topbar">
      {/* data-back on a named route is what App.jsx's capture-phase click handler reads to know
          where a back tap lands, so the page it goes to comes back scrolled where it was: without
          it a TopBar back pushed its page at the top, the way the old .hdr buttons used to before
          they carried one. A plain back goes back in history (a POP), which App.jsx already
          restores, so it needs no destination. */}
      {back && <button className="iconbtn" data-back={typeof back === 'string' ? back : undefined} onClick={() => (typeof back === 'string' ? nav(back) : nav(-1))} aria-label={t('Back')}><Icon name="chevronLeft" /></button>}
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
