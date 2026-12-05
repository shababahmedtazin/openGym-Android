import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { t, tn } from '../lib/i18n.js'
import { WorkoutRow, DayNoteRow, workoutDetailSheet, logPastWorkoutSheet, shareWorkoutSheet, confirmSheet } from '../sheets.jsx'
import { Button, SearchField } from '../components/ui.jsx'
import SwipeRow from '../components/SwipeRow.jsx'
import Icon from '../components/Icon.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { dayNoteOf } from '../lib/day-notes.js'
import { reportSheet } from '../components/ReportSheet.jsx'
import { recoverySessionsOf } from '../lib/recovery-sessions.js'
import { recoverySheet, RecoveryRow } from '../components/RecoverySheet.jsx'
import { activitiesOf } from '../lib/activities.js'
import { ActivityRow } from '../components/ActivitySheet.jsx'
import { fmtDate, fmtVol, weekKey, weekStartOf, exerciseNameText } from '../lib/format.js'
import { exOr } from '../lib/exercises.js'
import { sessionVolume } from '../lib/history.js'
import { sameWorkout } from '../lib/workout-date.js'
import { workoutControls } from '../lib/workout-controls.js'

// Newest first: every workout, and in between them the days off you left a note on (#261) and the
// recovery sessions (sauna, ice bath, lib/recovery-sessions.js). A note on a day that has a workout
// too stays in the day sheet; the workout speaks for that day. A recovery session is always its own row,
// and so is an activity (a run, a match: lib/activities.js).
export function historyRows(S) {
  const trained = new Set((S.workouts || []).map(w => w?.d))
  const notes = Object.keys(S.dayNotes || {}).filter(d => !trained.has(d)).map(d => ({ d, note: dayNoteOf(S, d) })).filter(x => x.note)
  const rows = [...(S.workouts || []).map(w => ({ d: w.d, w })), ...notes, ...recoverySessionsOf(S).map(r => ({ d: r.d, rec: r })), ...activitiesOf(S).map(a => ({ d: a.d, act: a }))]
  // Stable, so workouts keep the order they are stored in (by day, then start) within a day.
  return rows.map((r, i) => [r, i]).sort((a, b) => (a[0].d < b[0].d ? 1 : a[0].d > b[0].d ? -1 : b[1] - a[1])).map(([r]) => r)
}

// The shown rows grouped by week, newest week first, each with a header that folds the
// week away. The header names the week's workouts and their total volume.
function HistoryWeeks({ rows, S, closed, setClosed, swipe, deleteWorkout }) {
  const ws = weekStartOf(S)
  const groups = []
  const byWeek = new Map()
  for (const r of rows) {
    const k = weekKey(r.d, ws)
    if (!byWeek.has(k)) { byWeek.set(k, []); groups.push(k) }
    byWeek.get(k).push(r)
  }
  return <div className="hist-weeks">{groups.map(k => {
    const rs = byWeek.get(k)
    const ws_ = rs.filter(r => r.w)
    const vol = ws_.reduce((n, r) => n + sessionVolume(r.w, S), 0)
    const isClosed = !!closed[k]
    return <div key={k} className="hist-week">
      <button type="button" className="hist-week-h" aria-expanded={!isClosed}
        onClick={() => setClosed(c => ({ ...c, [k]: !c[k] }))}>
        <span className="grow">{t('Week of {0}', fmtDate(k, true))}</span>
        <span className="dim">{tn('{0} workout', '{0} workouts', ws_.length)}{vol > 0 ? ' · ' + fmtVol(vol, S.unit) : ''}</span>
        <Icon name={isClosed ? 'chevronDown' : 'chevronUp'} className="chev" />
      </button>
      {!isClosed && <div className="list">{rs.map((r, i) => r.w
        ? (swipe
          ? <SwipeRow key={r.w.id} deleteLabel={t('Delete')} copyLabel={t('Share')} copyIcon="share"
              deleteName={t('Delete workout')} copyName={t('Share workout')}
              onDelete={() => deleteWorkout(r.w)} onCopy={() => shareWorkoutSheet(r.w)}>
              <WorkoutRow w={r.w} tour={i === 0 ? 'history-row' : undefined} onClick={() => workoutDetailSheet(r.w)} />
            </SwipeRow>
          : <WorkoutRow key={r.w.id} w={r.w} tour={i === 0 ? 'history-row' : undefined} onClick={() => workoutDetailSheet(r.w)} />)
        : r.rec ? <RecoveryRow key={'rec-' + r.rec.id} r={r.rec} />
        : r.act ? <ActivityRow key={'act-' + r.act.id} a={r.act} />
        : <DayNoteRow key={'note-' + r.d} iso={r.d} note={r.note} />)}</div>}
    </div>
  })}</div>
}

// The list grows as it is scrolled: the first PAGE rows, then PAGE more whenever its end comes
// within a screen or so. A 400-workout history rendered every row (some 1500 components) on each
// open. How far it had grown is kept for the session, so coming back (the back button, the edge
// swipe) renders the same rows and the page lands where it was scrolled to.
export const HISTORY_PAGE = 60
let grownTo = HISTORY_PAGE

export default function History() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const rows = historyRows(S)
  const [shown, setShown] = useState(() => Math.max(HISTORY_PAGE, grownTo))
  const end = useRef(null)
  // Search by exercise name: only workouts whose exercises match stay; notes, recovery
  // sessions and activities have no exercises, so a search hides them.
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const filtered = needle
    ? rows.filter(r => r.w && (r.w.entries || []).some(e => exerciseNameText(exOr(e.id)).toLowerCase().includes(needle)))
    : rows
  const more = filtered.length > shown
  // Which weeks are folded away (by the ISO of the week's first day). All open at first.
  const [closed, setClosed] = useState({})
  // Swipe actions are a setting (Settings → Swipe actions), as on Plan's lists.
  const swipe = workoutControls(S).swipeSets
  const deleteWorkout = w => confirmSheet({
    title: t('Delete workout?'),
    message: t('This removes it from your history for good.'),
    confirmText: t('Delete'), danger: true,
    onConfirm: () => {
      update(s => { s.workouts = s.workouts.filter(x => !sameWorkout(x, w)) })
      useUI.getState().toast(t('Workout deleted'))
    },
  })
  useEffect(() => { grownTo = Math.max(grownTo, shown) }, [shown])
  useEffect(() => {
    if (!more) return
    const IO = typeof window !== 'undefined' ? window.IntersectionObserver : undefined
    // Without an observer (an old engine) the list is simply whole, as before.
    if (typeof IO !== 'function') { setShown(Infinity); return }
    const io = new IO(es => { if (es.some(e => e.isIntersecting)) setShown(n => n + HISTORY_PAGE) }, { rootMargin: '0px 0px 1200px 0px' })
    if (end.current) io.observe(end.current)
    return () => io.disconnect()
  }, [more, shown])
  return <>
    <div className="hdr"><button className="iconbtn" data-back="/stats" data-tour="history-back" onClick={() => nav('/stats')} aria-label={t('Stats')}><Icon name="chevronLeft" /></button>
      <div style={{ flex: 1, marginInlineStart: 12 }}><h1>{t('History')}</h1><div className="sub">{tn('{0} workout', '{0} workouts', S.workouts.length)}</div></div>
      {/* A sauna, an ice bath (components/RecoverySheet.jsx): logged from here, listed below with the workouts. */}
      {rows.length > 0 && <button className="iconbtn" onClick={() => recoverySheet()} aria-label={t('Log recovery')} title={t('Log recovery')} style={{ marginInlineEnd: 8 }}><Icon name="sparkles" /></button>}
      {S.workouts.length > 0 && <button className="iconbtn" onClick={reportSheet} aria-label={t('Performance report')} title={t('Performance report')}><Icon name="note" /></button>}</div>
    {rows.length > 0 && <Button icon="plus" data-tour="history-add" onClick={logPastWorkoutSheet} style={{ marginBottom: 12 }}>{t('Log a past workout')}</Button>}
    {rows.length > 0 && <div style={{ marginBottom: 12 }}><SearchField value={q} onChange={e => setQ(e.target.value)} onClear={() => setQ('')}
      placeholder={t('Search by exercise')} aria-label={t('Search history by exercise')} /></div>}
    {rows.length ? (filtered.length ? <><HistoryWeeks rows={more ? filtered.slice(0, shown) : filtered} S={S}
        closed={closed} setClosed={setClosed} swipe={swipe} deleteWorkout={deleteWorkout} />
      {more && <div ref={end} aria-hidden="true" style={{ height: 1 }} />}</>
      : <EmptyState icon="magnifier" text={t('No workout has that exercise.')} />)
      : <EmptyState icon="history" text={t('No workouts yet. Your first one will land here.')}>
        <Button variant="tinted" icon="plus" data-tour="history-add" onClick={logPastWorkoutSheet}>{t('Log a past workout')}</Button>
        <div style={{ height: 8 }} />
        <Button variant="ghost" icon="sparkles" onClick={() => recoverySheet()}>{t('Log recovery')}</Button>
      </EmptyState>}
  </>
}
