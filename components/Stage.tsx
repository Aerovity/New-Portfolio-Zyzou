/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
'use client'
import { useEffect, useRef } from 'react'
import { createStage, type Stage as Engine } from '@/engine/stage'

const LADDER = [2, 1.5, 1.25, 1, .8, .65]               // sharpness steps, for devices that can't keep up

/** The page's first picture (the name) is on the screen. While a graphics driver compiles, some browsers can't show anything new, so the engine waits for this */
const shown = () => new Promise<void>(done => {
  setTimeout(done, 1500); try { new PerformanceObserver((l, o) => { if (l.getEntriesByName('first-contentful-paint').length) { o.disconnect(); setTimeout(done, 20) } }).observe({ type: 'paint', buffered: true }) } catch { requestAnimationFrame(() => requestAnimationFrame(() => done())) }
})

/** The canvas behind everything. Without WebGL2, with reduced motion or after an error it stays away and the page is a normal page. */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current, root = document.documentElement
    if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches || !('DecompressionStream' in window)) return root.classList.remove('soon')
    const w = window as { late?: ReturnType<typeof setTimeout> }; let gone = false, stop = () => {}
    clearTimeout(w.late); w.late = setTimeout(() => root.classList.remove('soon'), 10000)                      // the code is here: hold the still pictures back until the engine runs, or for 10 more seconds at most
    const off = () => { gone = true; stop(); clearTimeout(w.late); root.classList.remove('live', 'soon') }
    void (async () => {
      await shown(); if (gone) return; performance.mark('engine')
      const small = Math.min(innerWidth, innerHeight) < 600 || (navigator as { deviceMemory?: number }).deviceMemory === 2, name = document.querySelector<HTMLElement>('h1.painted')
      const s = await createStage(canvas, { small, name, house: () => import('@/scenes/03-vitruvius/load').then(m => m.load('/art/', small)) })
      if (gone) return s.dispose()
      performance.mark('live'); clearTimeout(w.late); root.classList.add('live'); root.classList.remove('soon'); if (small) document.querySelectorAll('[data-strokes]').forEach(e => { e.textContent = '16,384' })
      stop = run(s, canvas, off)
    })().catch(e => { console.error(e); off() })
    return off
  }, [])
  return <canvas ref={ref} className="stage" aria-hidden="true" style={{ userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }} />
}

function run(s: Engine, canvas: HTMLCanvasElement, fail: () => void) {
  const ends = new AbortController(), on = { signal: ends.signal, passive: true } as const, scenes = [...document.querySelectorAll<HTMLElement>('[data-scene]')], caps = scenes.map(e => [...e.querySelectorAll<HTMLElement>('.cap')].map(c => ({ c, from: +c.dataset['from']!, to: +c.dataset['to']!, was: -1 })))
  let box: { top: number; h: number }[] = [], step = LADDER.findIndex(d => d <= Math.max(1, Math.min(devicePixelRatio, 1.5))), frame = 0, last = 0, tau = -1, intro = 0, slow = 0, seen = 0, spin = s.SPIN, turn = 0, idle = 0, whirl = 0
  const goal = { x: 0, y: 0 }, eye = { x: 0, y: 0 }
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; box = scenes.map(e => { const r = e.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height } })
    const next = box[s.house + 1], end = box.at(-1); if (next) { next.top -= h; next.h += h } if (end) end.h -= h                      // the painting behind the wall starts while the wall still covers the screen; the last one is complete at the end of the page
    s.size(w, h, LADDER[step]!)
  }
  const at = (y: number) => { let t = 0; box.forEach((b, i) => { if (y >= b.top) t = i + Math.min((y - b.top) / b.h, i === box.length - 1 ? 1 : .99999) }); return t }
  // press and hold on a finished painting: the drawing under the paint
  const notes = document.querySelector<HTMLElement>('[data-under]'), button = document.querySelector<HTMLElement>('[data-xray]')
  const pins = scenes.map(e => [...e.querySelectorAll<HTMLElement>('[data-pin]')].map(e => ({ e, under: !!notes?.contains(e), at: e.dataset['pin']!.split(',').map(Number) as [number, number, number] })))
  let open = 0, wants = false, hx = 0, hy = 0, wait: ReturnType<typeof setTimeout> | undefined
  const part = () => tau - Math.floor(tau), still = () => { const i = Math.floor(tau), p = part(); return i === s.house ? p > .40 && p < .545 : i > 0 && p > .27 && p < .46 }, show = (yes: boolean, x = hx, y = hy) => { clearTimeout(wait); if (yes) { hx = x; hy = y } wants = yes; button?.setAttribute('aria-pressed', String(yes)) }
  canvas.addEventListener('pointerdown', e => { if (still() && e.button === 0) wait = setTimeout(() => show(true, e.clientX, e.clientY), 170) }, on); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (n !== 'pointerup' || wants) show(false); clearTimeout(wait) }, on)
  canvas.addEventListener('contextmenu', e => { if (wants) e.preventDefault() }, { signal: ends.signal })
  button?.addEventListener('click', () => { const r = button.getBoundingClientRect(); show(!wants, r.left + r.width / 2, r.top) }, on)
  // the pointer: look around, stir the paint, turn the house
  let px = 0, py = 0, pt = 0, held = false, next = 0
  const house = () => tau > s.house + .78 && tau < s.house + 1, lamp = () => scenes[Math.floor(tau)]?.id === 'watch'; let finger = false
  const move = (e: PointerEvent) => {
    const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2, dt = Math.max(8, e.timeStamp - pt); if (e.pointerType === 'mouse' || finger) { goal.x = x; goal.y = y }
    if (held && house()) { turn = (e.clientX - px) / innerWidth * 5.5; spin += turn; idle = 0 }
    else if (tau < .3 && pt) {
      const [u, v] = s.canvasSpot(x, y), [u0, v0] = s.canvasSpot(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), d = Math.hypot(u - u0, v - v0), speed = d / dt * 16
      if (d > .001) { const near = s.stir.find(q => Math.abs(q.w) > .02 && Math.hypot(q.x - u, q.y - v) < q.z * .8), q = near ?? s.stir[next++ % 4]!; if (!near) { q.set(u, v, .26, 0) } const side = Math.sign((u - q.x) * (v - v0) - (v - q.y) * (u - u0)) || 1; q.x += (u - q.x) * .06; q.y += (v - q.y) * .06; q.w = Math.max(-2.4, Math.min(2.4, q.w + side * Math.min(speed * 2.2, .30))) }
    }
    px = e.clientX; py = e.clientY; pt = e.timeStamp
  }
  addEventListener('pointermove', move, on); canvas.addEventListener('pointerdown', e => { held = true; px = e.clientX; py = e.clientY; pt = e.timeStamp }, on); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { held = false }, on)
  // a finger moves the lamp in the Night Watch, and it stays where it was put. Everywhere else a swipe must not make the view sway
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && lamp()) { finger = true; goal.x = e.clientX / innerWidth * 2 - 1; goal.y = 1 - e.clientY / innerHeight * 2 } }, on)
  canvas.addEventListener('webglcontextlost', () => fail(), on); document.fonts?.ready.then(() => { if (!ends.signal.aborted) s.renderName() })
  const draw = (now: number) => s.drawAt(tau, now / 1000, { intro, spin, whirl, now })
  new ResizeObserver(() => { fit(); if (tau >= 0) draw(last) }).observe(canvas); addEventListener('load', fit, on); fit()
  // the index leads to the finished painting, not to the loose paint a scene starts with
  const go = (id: string) => { const i = scenes.findIndex(e => e.id === id), b = box[i], e = scenes[i]; if (!b || !e) return false; scrollTo({ top: b.top + b.h * (i === 0 ? 0 : i === scenes.length - 1 ? 1 : i === s.house ? .46 : .42), behavior: 'instant' }); e.tabIndex = -1; e.focus({ preventScroll: true }); return true }
  document.addEventListener('click', e => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]'); if (a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && go(a.hash.slice(1))) { e.preventDefault(); history.replaceState(null, '', a.hash) } }, { signal: ends.signal })
  if (location.hash) requestAnimationFrame(() => go(location.hash.slice(1)))
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop); const dt = Math.min(100, now - last); last = now; const y = scrollY; if (document.hidden || !box.length) return
    const to = at(y), wall = box[s.house]!, hidden = y > wall.top + wall.h && y < box[s.house + 1]!.top; if (hidden) { tau = s.house + 1; void s.want(tau); return }              // the gallery wall covers everything: rest, and load what comes after it
    if (tau >= 0 && Math.abs(to - tau) > 1.6) tau = to + Math.sign(tau - to) * .25                                    // a jump from the index: don't fly through everything in between
    tau = tau < 0 ? to : Math.abs(to - tau) < 2e-5 ? to : tau + (to - tau) * (1 - Math.exp(-dt / 150)); if (intro === 0 && tau > .03) intro = 1; intro = Math.min(1, intro + dt / 3600)
    const k = 1 - Math.exp(-dt / 220); eye.x += (goal.x - eye.x) * k; eye.y += (goal.y - eye.y) * k; s.pointer(eye.x, eye.y); for (const q of s.stir) q.w *= Math.exp(-dt / 1500)
    if (!held) { idle += dt; turn *= Math.exp(-dt / 500); spin += turn + (house() && idle > 1200 ? dt * .00009 : 0) }
    if (wants && !still()) show(false)
    if (finger && !lamp()) { finger = false; goal.x = goal.y = 0 }
    if (wants || open > 0) {
      open = Math.min(1, Math.max(0, open + (wants ? dt / 750 : -dt / 420))); const e = 1 - (1 - open) ** 2.4; s.xray(hx, hy, open <= 0 ? 0 : 12 + e * Math.hypot(innerWidth, innerHeight) * 1.08)
      if (notes) notes.style.opacity = tau >= s.house && tau < s.house + 1 ? String(Math.min(1, Math.max(0, (open - .45) / .4))) : '0'
    }
    caps.forEach((list, i) => { const p = tau - i; for (const q of list) { const a = q.from <= 0 ? 1 : (p - q.from) / .028, b = q.to >= 1 ? 1 : (q.to - p) / .028, v = p < -.001 || p > 1 ? 0 : Math.round(Math.min(1, Math.max(0, Math.min(a, b))) * (1 - Math.min(1, open * 2)) * 100) / 100; if (v !== q.was) { q.was = v; q.c.style.opacity = String(v); } } })
    if (tau < s.house + .05) whirl += dt * .00005                                                                           // the waiting paint turns by itself until the building starts
    if (dt < 90 && ++seen > 40) { slow = slow * .95 + dt * .05; if (seen > 90 && slow > 21 && step < LADDER.length - 1) { step++; seen = 0; slow = 0; fit() } } else if (seen <= 40) slow = dt
    void s.want(tau); draw(now)                                                                                             // always after a change of size, because that empties the canvas
    for (const q of pins[Math.min(pins.length - 1, Math.floor(tau))] ?? []) if (!q.under || open > 0) { const [x, y] = s.pin(...q.at); q.e.style.setProperty('--x', x.toFixed(1) + 'px'); q.e.style.setProperty('--y', y.toFixed(1) + 'px') }
  }
  frame = requestAnimationFrame(loop)
  return () => { ends.abort(); cancelAnimationFrame(frame); caps.flat().forEach(q => { q.c.style.opacity = '' }); s.dispose() }
}
