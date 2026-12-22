/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Paints the words of a heading with real strokes, exactly where the heading stands on the page.
import { type Strokes } from './art'
import { type Frame, type View } from './world'
export interface Name { s: Strokes; glyphs: HTMLCanvasElement; box: [number, number, number, number] }
const INK = [[255, 247, 226], [252, 238, 200], [249, 226, 160], [245, 208, 112], [236, 240, 220]] as const
export function paintName(el: HTMLElement, v: View, f: Frame, depth = 1.7): Name | null {
  const cs = getComputedStyle(el), size = parseFloat(cs.fontSize), words: { t: string; r: DOMRect }[] = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) for (const m of (n.textContent ?? '').matchAll(/\S+/g)) { const q = document.createRange(); q.setStart(n, m.index); q.setEnd(n, m.index + m[0].length); words.push({ t: m[0], r: q.getBoundingClientRect() }) }
  if (!words.length || !size) return null
  const pad = size * .22, x0 = Math.min(...words.map(w => w.r.left)) - pad, y0 = Math.min(...words.map(w => w.r.top)) - pad, x1 = Math.max(...words.map(w => w.r.right)) + pad, y1 = Math.max(...words.map(w => w.r.bottom)) + pad
  const k = Math.min(2, 2040 / (x1 - x0)), g = document.createElement('canvas'); g.width = Math.ceil((x1 - x0) * k); g.height = Math.ceil((y1 - y0) * k)
  const c = g.getContext('2d', { willReadFrequently: true })!; c.scale(k, k); c.fillStyle = '#000'; c.fillRect(0, 0, g.width, g.height); c.fillStyle = '#fff'; c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
  for (const w of words) c.fillText(w.t, w.r.left - x0, w.r.top - y0 + c.measureText(w.t).fontBoundingBoxAscent)
  // a small soft copy tells which way the letter's own strokes run
  const s = 160 / size, sw = Math.ceil((x1 - x0) * s), sh = Math.ceil((y1 - y0) * s), q = document.createElement('canvas'); q.width = sw; q.height = sh; const d = q.getContext('2d', { willReadFrequently: true })!; d.imageSmoothingQuality = 'high'; d.drawImage(g, 0, 0, sw, sh)
  const raw = d.getImageData(0, 0, sw, sh).data, hard = new Float32Array(sw * sh); for (let i = 0; i < hard.length; i++) hard[i] = raw[i * 4]! / 255
  let soft = hard; for (let pass = 0; pass < 2; pass++) { const R = 4, a = new Float32Array(sw * sh), b = new Float32Array(sw * sh); for (let y = 0; y < sh; y++) for (let x = 0, t = 0; x < sw + R; x++) { t += x < sw ? soft[y * sw + x]! : 0; if (x > 2 * R) t -= soft[y * sw + x - 2 * R - 1]!; if (x >= R) a[y * sw + x - R] = t / (2 * R + 1) } for (let x = 0; x < sw; x++) for (let y = 0, t = 0; y < sh + R; y++) { t += y < sh ? a[y * sw + x]! : 0; if (y > 2 * R) t -= a[(y - 2 * R - 1) * sw + x]!; if (y >= R) b[(y - R) * sw + x] = t / (2 * R + 1) } soft = b }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rows: number[][] = []
  for (const [step, len, wid, back] of [[9, 19, 7.6, .006], [8, 17, 5.2, .003], [5.4, 11.5, 3.2, 0]] as const) for (let y = 2; y < sh - 2; y += step) for (let x = 2; x < sw - 2; x += step) {
    const px = x + (rnd() - .5) * step, py = y + (rnd() - .5) * step, i = Math.round(clampi(py, 1, sh - 2)) * sw + Math.round(clampi(px, 1, sw - 2)); if (soft[i]! < .16) continue
    const gx = soft[i + 1]! - soft[i - 1]!, gy = soft[i + sw]! - soft[i - sw]!, l = Math.hypot(gx, gy), a = l > .012 ? Math.atan2(gx, gy) : 1.15 + (rnd() - .5) * .5     // along the edge of the letter
    rows.push([px / s + x0, py / s + y0, a + (rnd() - .5) * .22, len * (.75 + rnd() * .5) / s, wid * (.8 + rnd() * .4) / s, back])
  }
  const n = rows.length, P = new Float32Array(n * 4), S = new Float32Array(n * 4), K = new Float32Array(n * 4), C = new Uint8Array(n * 4), U = (x: number) => (x / v.w * 2 - 1 - f.shift[0]) * v.asp / f.zoom, Vv = (y: number) => (1 - y / v.h * 2 - f.shift[1]) / f.zoom, px = 2 / v.h / f.zoom
  rows.forEach((r, i) => { const o = i * 4, low = clampi((r[1]! - y0 - pad) / Math.max(1, y1 - y0 - 2 * pad), 0, 1), ink = INK[rnd() < .10 ? 4 : Math.round(clampi(low * 2.2 + rnd() * 1.5 - .5, 0, 3))]!; P[o] = U(r[0]!); P[o + 1] = Vv(r[1]!); P[o + 2] = depth * (1 + r[5]! * 2 + rnd() * .002); P[o + 3] = r[2]!; S[o] = r[3]! * px; S[o + 1] = r[4]! * px; for (let j = 0; j < 3; j++) C[o + j] = clampi(ink[j]! * (.90 + rnd() * .14), 0, 255); C[o + 3] = 255 })
  return { s: { n, P, S, K, C, aspect: 1 }, glyphs: g, box: [U(x0), Vv(y1), U(x1) - U(x0), Vv(y0) - Vv(y1)] }
}
const clampi = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
