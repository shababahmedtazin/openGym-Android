// @vitest-environment happy-dom
// The global top bar (components/TopBar.jsx): it renders the current view's registered
// config and nothing when no view registered one; the id-guarded clear leaves another
// view's config alone (the edge-swipe-back preview sets its own before the old page
// unmounts). Rendered in the DOM, not renderToStaticMarkup: zustand's server snapshot
// is the initial state, so a config set before an SSR render is invisible to it.
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { useUI } from '../store/useUI.js'
import TopBar from './TopBar.jsx'

const nav = vi.fn()
vi.mock('react-router-dom', () => ({ useNavigate: () => nav }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root
beforeEach(() => {
  nav.mockClear()
  useUI.setState({ topbar: null })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); useUI.setState({ topbar: null }) })

const mount = () => act(() => { root.render(<TopBar />) })

describe('TopBar', () => {
  it('renders nothing with no registered config', () => {
    mount()
    expect(host.innerHTML).toBe('')
  })

  it('renders the registered title, subtitle and actions', () => {
    useUI.setState({ topbar: { id: 'a', title: 'Today', subtitle: 'Thursday, 4 December', back: false, actions: [{ icon: 'gear', label: 'Settings', dot: true, onClick: () => {} }] } })
    mount()
    expect(host.textContent).toContain('Today')
    expect(host.textContent).toContain('Thursday, 4 December')
    expect(host.querySelector('[aria-label="Settings, Connection problem"]')).toBeTruthy()
    expect(host.querySelector('.tab-dot')).toBeTruthy()
    expect(host.querySelector('[aria-label="Back"]')).toBeNull()
  })

  it('shows a back chevron when the config asks for one, and it navigates back', () => {
    useUI.setState({ topbar: { id: 'b', title: 'Push day', subtitle: '', back: true, actions: [] } })
    mount()
    const back = host.querySelector('[aria-label="Back"]')
    expect(back).toBeTruthy()
    act(() => { back.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(nav).toHaveBeenCalledWith(-1)
  })

  it('navigates to a route when the config gives one as back', () => {
    useUI.setState({ topbar: { id: 'c', title: 'Explore muscles', subtitle: '', back: '/library', actions: [] } })
    mount()
    const back = host.querySelector('[aria-label="Back"]')
    expect(back).toBeTruthy()
    act(() => { back.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(nav).toHaveBeenCalledWith('/library')
  })

  it('clearTopBar only clears the config it was given', () => {
    useUI.setState({ topbar: { id: 'a', title: 'Today' } })
    useUI.getState().clearTopBar('b')
    expect(useUI.getState().topbar).toEqual({ id: 'a', title: 'Today' })
    useUI.getState().clearTopBar('a')
    expect(useUI.getState().topbar).toBeNull()
  })
})
