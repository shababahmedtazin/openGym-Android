// @vitest-environment happy-dom
// Onboarding (§6.9): three screens, one idea each — "Your gym, offline", "Log a set in
// 2 taps", "Pick a theme" (live preview, Super Contrast default) — then "Let's go".
// The local-vs-server choice is gone: no server button anywhere in the wizard.
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { useStore } from '../store/useStore.js'
import { _setLangState } from '../lib/i18n-core.js'
import MobileOnboarding from './MobileOnboarding.jsx'

let root, host
const btn = label => [...host.querySelectorAll('button')].find(b => b.textContent.trim() === label)
const swatch = name => host.querySelector(`[aria-label="${name}"]`)

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  _setLangState('en', null, null, null)
  useStore.setState({
    S: { theme: 'super' },
    chooseLocalMode: vi.fn(),
    update: mut => { const S = { ...useStore.getState().S }; mut(S); useStore.setState({ S }) },
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove() })

describe('MobileOnboarding wizard', () => {
  it('walks three screens and finishes with the picked theme', () => {
    act(() => root.render(<MobileOnboarding />))
    expect(host.textContent).toContain('Your gym, offline')
    expect(host.textContent).not.toContain('Connect to my server')
    act(() => btn('Next').click())
    expect(host.textContent).toContain('Log a set in 2 taps')
    act(() => btn('Next').click())
    expect(host.textContent).toContain('Pick a theme')
    // Live preview: picking a theme writes S.theme at once.
    expect(swatch('Super Contrast').getAttribute('aria-pressed')).toBe('true')
    act(() => swatch('Fiery Ocean').click())
    expect(useStore.getState().S.theme).toBe('fiery')
    expect(swatch('Fiery Ocean').getAttribute('aria-pressed')).toBe('true')
    act(() => btn('Let’s go').click())
    expect(useStore.getState().chooseLocalMode).toHaveBeenCalled()
  })
})
