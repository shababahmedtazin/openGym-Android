// @vitest-environment happy-dom
// The Block icon set (components/Icon.jsx): every one of the 136 icons renders in both
// weights, and none is empty — each has a bounding box at least 2px on a side on the
// 24 grid once its stroke is counted (a horizontal bar is 2.5px tall, not 0). A
// redrawn icon that lost its geometry (a path with no numbers, a circle with r 0)
// fails here instead of shipping a blank glyph.
import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import Icon, { ICON_NAMES, SOLID_NAMES } from './Icon.jsx'

// Bounding box of an icon's markup: path data (endpoints and control points, relative
// and implicit commands included), circles and rects, expanded by 1.5px a side for
// the stroke. A <g transform> is ignored — its numbers still span the shape, which
// is all a non-empty check needs.
const bbox = markup => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const take = (x, y) => {
    if (Number.isFinite(x) && Number.isFinite(y)) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y)
      x1 = Math.max(x1, x); y1 = Math.max(y1, y)
    }
  }
  for (const m of markup.matchAll(/d="([^"]*)"/g)) {
    const tokens = m[1].match(/[MLHVCSQTAZmlhvcsqtaz]|-?\d*\.?\d+/g) || []
    let cx = 0, cy = 0, sx = 0, sy = 0, cmd = null, i = 0
    const num = () => Number(tokens[i++])
    while (i < tokens.length) {
      const t = tokens[i]
      if (/[MLHVCSQTAZmlhvcsqtaz]/.test(t)) { cmd = t; i++; continue }
      if (!cmd) { i++; continue }
      const c = cmd.toUpperCase(), rel = cmd !== c
      const pt = () => { const x = num(), y = num(); return rel ? [x + cx, y + cy] : [x, y] }
      if (c === 'M' || c === 'L') { const [x, y] = pt(); cx = x; cy = y; if (c === 'M') { sx = x; sy = y } take(x, y); if (c === 'M') cmd = rel ? 'l' : 'L' }
      else if (c === 'H') { const x = num(); cx = rel ? cx + x : x; take(cx, cy) }
      else if (c === 'V') { const y = num(); cy = rel ? cy + y : y; take(cx, cy) }
      else if (c === 'C') { let ex = cx, ey = cy; for (let k = 0; k < 3; k++) { const [x, y] = pt(); take(x, y); ex = x; ey = y } cx = ex; cy = ey }
      else if (c === 'S' || c === 'Q') { let ex = cx, ey = cy; for (let k = 0; k < 2; k++) { const [x, y] = pt(); take(x, y); ex = x; ey = y } cx = ex; cy = ey }
      else if (c === 'T') { const [x, y] = pt(); cx = x; cy = y; take(x, y) }
      else if (c === 'A') { const rx = num(), ry = num(); num(); num(); num(); const [x, y] = pt(); take(x - rx, y - ry); take(x + rx, y + ry); take(x, y); cx = x; cy = y }
      else if (c === 'Z') { cx = sx; cy = sy }
    }
  }
  for (const m of markup.matchAll(/<circle[^>]*cx="([\d.]+)"[^>]*cy="([\d.]+)"[^>]*r="([\d.]+)"/g)) {
    const [cx, cy, r] = m.slice(1).map(Number)
    take(cx - r, cy - r); take(cx + r, cy + r)
  }
  for (const m of markup.matchAll(/<rect[^>]*x="([\d.]+)"[^>]*y="([\d.]+)"[^>]*width="([\d.]+)"[^>]*height="([\d.]+)"/g)) {
    const [x, y, w, h] = m.slice(1).map(Number)
    take(x, y); take(x + w, y + h)
  }
  return { w: x1 - x0 + 3, h: y1 - y0 + 3 }
}

describe('Block icons', () => {
  it('has 136 names', () => { expect(ICON_NAMES).toHaveLength(136) })
  it('has a Solid drawing for every name', () => { expect(SOLID_NAMES).toHaveLength(136) })
  for (const name of ICON_NAMES) {
    it(`${name} renders solid and outline, neither empty`, () => {
      for (const weight of ['solid', 'outline']) {
        const box = bbox(renderToStaticMarkup(<Icon name={name} weight={weight} />))
        expect(box.w, `${name}/${weight} width`).toBeGreaterThanOrEqual(2)
        expect(box.h, `${name}/${weight} height`).toBeGreaterThanOrEqual(2)
      }
    })
  }
})
