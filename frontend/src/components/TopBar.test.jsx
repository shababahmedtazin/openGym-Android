// @vitest-environment happy-dom
// The global top bar (components/TopBar.jsx): it renders the current view's registered
// config and nothing when no view registered one; the id-guarded clear leaves another
// view's config alone (the edge-swipe-back preview sets its own before the old page
// unmounts).
import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { useUI } from '../store/useUI.js'
import TopBar from './TopBar.jsx'

const render = () => renderToStaticMarkup(<MemoryRouter><TopBar /></MemoryRouter>)

describe('TopBar', () => {
  it('renders nothing with no registered config', () => {
    useUI.setState({ topbar: null })
    expect(render()).toBe('')
  })

  it('renders the registered title, subtitle and actions', () => {
    useUI.setState({ topbar: { id: '/home', title: 'Today', subtitle: 'Thursday, 4 December', back: false, actions: [{ icon: 'gear', label: 'Settings', dot: true, onClick: () => {} }] } })
    const html = render()
    expect(html).toContain('Today')
    expect(html).toContain('Thursday, 4 December')
    expect(html).toContain('Settings')
    expect(html).toContain('tab-dot')
    expect(html).not.toContain('Back')
  })

  it('shows a back chevron when the config asks for one', () => {
    useUI.setState({ topbar: { id: '/plan/r/1', title: 'Push day', subtitle: '', back: true, actions: [] } })
    expect(render()).toContain('Back')
  })

  it('clearTopBar only clears the config it was given', () => {
    useUI.setState({ topbar: { id: '/home', title: 'Today' } })
    useUI.getState().clearTopBar('/plan')
    expect(useUI.getState().topbar).toEqual({ id: '/home', title: 'Today' })
    useUI.getState().clearTopBar('/home')
    expect(useUI.getState().topbar).toBeNull()
  })
})
