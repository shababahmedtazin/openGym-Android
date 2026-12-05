// @vitest-environment happy-dom
// Full QA 146: with the Community button (LIBRARY=on) the Library header held three buttons in a row
// that could not wrap: at 360 px "By muscle" broke in two and Ladders ran off the screen. The header
// is the TopBar now (plan §6.6): the title, the count as the subtitle, and the navigation as icon
// actions — the bar shows at most two — so there is no row of text buttons left to wrap.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Library from './Library.jsx'
import { useUI } from '../store/useUI.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => {
  const state = { S: null }
  state.snapshot = () => ({ S: state.S, user: null, update: mut => { const next = structuredClone(state.S); mut(next); state.S = next } })
  return state
})
vi.mock('../store/useStore.js', () => {
  const useStore = selector => selector ? selector(mocks.snapshot()) : mocks.snapshot()
  useStore.getState = mocks.snapshot
  return { useStore }
})
vi.mock('react-router-dom', () => ({ useNavigate: () => () => {} }))
vi.mock('../sheets.jsx', () => ({ exerciseDetailSheet: vi.fn(), addToRoutineSheet: vi.fn(), customExSheet: vi.fn() }))

let host, root
beforeEach(() => {
  mocks.S = { unit: 'kg', lang: 'en', routines: [], workouts: [], customEx: [], exWeights: {}, equipProfiles: [], activeEquipId: null, equipFilterOn: false }
  document.body.innerHTML = ''
  useUI.setState({ topbar: null })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); useUI.setState({ topbar: null }) })

describe('the Library header', () => {
  it('is the TopBar: title, count subtitle, icon actions — no .hdr to wrap', () => {
    act(() => root.render(<Library />))
    expect(host.querySelector('.hdr')).toBeNull()
    const bar = useUI.getState().topbar
    expect(bar.title).toBe('Exercises')
    expect(bar.subtitle).toContain('exercises with animations')
    expect(bar.actions.map(a => a.icon)).toEqual(['figureStrength', 'stairs'])
  })
})
