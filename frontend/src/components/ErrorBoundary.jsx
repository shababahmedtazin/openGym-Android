import { Component } from 'react'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import { markDiscarded } from '../lib/watch-sync.js'
import { Button } from './ui.jsx'
import EmptyState from './EmptyState.jsx'

/**
 * Last line of defence: one bad render used to blank the whole app, with no way back —
 * a workout referencing an exercise the build doesn't know would white-screen and, since
 * the running workout is persisted, do it again on every reload.
 *
 * Sits inside #app so the tab bar stays usable; the shell keys this subtree on the route,
 * so switching tabs re-mounts it and clears the error by itself.
 */
export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false, error: null, copied: false } }
  static getDerivedStateFromError(err) { return { failed: true, error: err } }
  componentDidCatch(err) { console.error('openGym render error:', err) }

  copyDetails = () => {
    const err = this.state.error
    const text = [location.href, err?.message || '', (err?.stack || '').split('\n').slice(0, 5).join('\n')].filter(Boolean).join('\n')
    const done = () => this.setState({ copied: true }, () => setTimeout(() => this.setState({ copied: false }), 2000))
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, done)
    else done()
  }

  render() {
    if (!this.state.failed) return this.props.children
    const active = useStore.getState().S.active
    return (
      <div className="narrow">
        <EmptyState icon="info" title={t('Something broke')} text={t('This screen could not be drawn. Your data is safe on this device.')}>
          {/* Back to Home, not a reload in place: a reload on the broken route draws the same
              broken screen again. The hash takes the router home, the reload clears the error
              even when Home itself is the broken route. */}
          <Button variant="primary" icon="house" onClick={() => { location.hash = '#/home'; location.reload() }}>{t('Back to Home')}</Button>
          <Button variant="ghost" icon="copy" onClick={this.copyDetails}>{this.state.copied ? t('Copied') : t('Copy details')}</Button>
          {active && <Button variant="danger" icon="trash" onClick={() => {
            // The watch hears it was discarded, not finished (#776).
            markDiscarded(useStore.getState().S.active?.id)
            useStore.getState().update(s => { s.active = null })
            location.reload()
          }}>{t('Discard the running workout')}</Button>}
        </EmptyState>
      </div>
    )
  }
}
