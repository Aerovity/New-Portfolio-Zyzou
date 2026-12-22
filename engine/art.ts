/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Loading: stroke files (made by art/strokes.py) and pictures.
export interface Strokes { n: number; P: Float32Array; S: Float32Array; K: Float32Array; C: Uint8Array; aspect: number; ground?: Ground; rise?: Ground & { b: number[] } }
export interface Ground { nx: number; ny: number; box: [number, number, number, number]; d: number[] }
/** P: u, v, distance, angle. S: half length, half width, tilt along, tilt across. K: layer, kind, liveliness, birth. */

// Every art file carries the fingerprint of all art files (next.config.ts), so browsers may keep it for good and never mix two versions of a painting
let mark = ''; try { mark = process.env.ART ? '?v=' + process.env.ART : '' } catch { /* the test pages have no fingerprint */ }
export const asset = (url: string) => url + mark

/** The first painting's files, on their way since the page began (app/page.tsx). Each is used once */
function early(u: string) { const e = (globalThis as { early?: Record<string, Promise<Blob>> }).early, p = e?.[u]; if (!e || !p) return null; delete e[u]; return p.then(b => new Response(b), () => null) }

/** A mobile connection loses a file now and then, so ask three times before giving up */
export async function ask<T>(url: string, read: (r: Response) => Promise<T>): Promise<T> {
  for (let t = 0; ; t++) try { const u = asset(url), r = await early(u) ?? await fetch(u); if (!r.ok) throw new Error(`${url} ${r.status}`); return await read(r) } catch (e) { if (t > 1) throw e; await new Promise(r => setTimeout(r, 500 + t * 1500)) }
}

export async function gunzip(r: Response) {
  const b = new Uint8Array(await r.arrayBuffer()); if (b[0] !== 31 || b[1] !== 139) return b                                             // some servers unpack it on the way
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}

export async function loadStrokes(url: string): Promise<Strokes> {
  const [m, b] = await Promise.all([ask(url + '.json', r => r.json()), ask(url + '.bin', gunzip)])
  const n: number = m.n, P = new Float32Array(n * 4), S = new Float32Array(n * 4), K = new Float32Array(n * 4), C = new Uint8Array(n * 4)
  const col = (i: number) => b.subarray(i * n, (i + 1) * n)
  const u16 = (i: number, lo: number, hi: number, out: Float32Array, at: number, f = (x: number) => x) => {
    const a = col(i), c = col(i + 1); let v = 0
    for (let k = 0; k < n; k++) { v = (v + a[k]! + (c[k]! << 8)) & 65535; out[k * 4 + at] = f(lo + v / 65535 * (hi - lo)) }
  }
  const u8 = (i: number, lo: number, hi: number, out: Float32Array, at: number, f = (x: number) => x) => { const a = col(i); for (let k = 0; k < n; k++) out[k * 4 + at] = f(lo + a[k]! / 255 * (hi - lo)) }
  u16(0, -3, 3, P, 0); u16(2, -1.5, 1.5, P, 1); u16(4, m.d[0], m.d[1], P, 2, Math.exp); u8(6, 0, 2 * Math.PI * 255 / 256, P, 3)
  u8(7, m.len[0], m.len[1], S, 0, Math.exp); u8(8, m.wid[0], m.wid[1], S, 1, Math.exp); u8(9, -.5, .5, S, 2); u8(10, -.5, .5, S, 3)
  for (let c = 0; c < 3; c++) { const a = col(11 + c); let v = 0; for (let k = 0; k < n; k++) { v = (v + a[k]!) & 255; C[k * 4 + c] = v } }
  u8(14, 0, 1, K, 3); u8(16, 0, 1, K, 2)
  const fl = col(15); for (let k = 0; k < n; k++) { K[k * 4] = fl[k]! & 3; K[k * 4 + 1] = fl[k]! >> 2; C[k * 4 + 3] = 255 }
  return { n, P, S, K, C, aspect: m.aspect, ground: m.ground, rise: m.rise }
}

const WAY: ImageBitmapOptions = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }
let kind: 'avif' | 'webp' = 'avif'
/** Every .avif painting has a .webp copy beside it (art/webp.py), for browsers that can't open AVIF */
export const loadImage = async (url: string) => createImageBitmap(await ask(url.replace(/avif$/, kind), r => r.blob()), WAY)

// White above, black below
const TEST = { avif: 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAJAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAEAAAABAAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAALG1kYXQSAAoJGAz/2iAhoNCAMhVF4eHhiGEkkk+QACB1hHzp3vR7Z4A=', webp: 'data:image/webp;base64,UklGRigAAABXRUJQVlA4IBwAAABQAQCdASoQABAAAUAmJaQABHQAAP0x///sZQAA' }
/** Which kind of picture reaches the graphics card of this browser, and the right way up? If none does, the page stays as it is without the engine */
export async function canPaint(l: WebGL2RenderingContext) {
  for (const k of ['avif', 'webp'] as const) try {
    const i = await createImageBitmap(await (await fetch(TEST[k])).blob(), WAY), t = l.createTexture(), f = l.createFramebuffer(), px = new Uint8Array(1024)
    l.bindTexture(l.TEXTURE_2D, t); l.texImage2D(l.TEXTURE_2D, 0, l.RGBA, l.RGBA, l.UNSIGNED_BYTE, i); l.bindFramebuffer(l.FRAMEBUFFER, f); l.framebufferTexture2D(l.FRAMEBUFFER, l.COLOR_ATTACHMENT0, l.TEXTURE_2D, t, 0); l.readPixels(0, 0, 16, 16, l.RGBA, l.UNSIGNED_BYTE, px)
    l.bindFramebuffer(l.FRAMEBUFFER, null); l.bindTexture(l.TEXTURE_2D, null); l.deleteFramebuffer(f); l.deleteTexture(t); if (px[160]! < 100 && px[864]! > 150) { kind = k; return true }
  } catch { /* try the next one */ }
  return false
}

/** 0..n-1 sorted by key, smallest first. The number and its place travel in one float, so the browser's fast number sort does the work */
export function order(n: number, key: (i: number) => number) {
  const k = new Float64Array(n); let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { const v = key(i); k[i] = v; if (v < lo) lo = v; if (v > hi) hi = v }
  const f = 68719476736 / Math.max(hi - lo, 1e-9); for (let i = 0; i < n; i++) k[i] = Math.floor((k[i]! - lo) * f) * 65536 + i
  k.sort(); const out = new Uint32Array(n); for (let i = 0; i < n; i++) out[i] = k[i]! % 65536; return out
}

/** When each stroke lands, 0..1: in the order painted into the file, or else far things first. The strokes of a layer that is built keep their own time */
export function landing(b: Strokes, built: boolean) {
  const n = b.n, K = b.K.slice(); let told = false; for (let i = 0; i < n && !told; i++) told = K[i * 4 + 3]! > 0 && !(built && K[i * 4] === 1)
  const o = order(n, i => K[i * 4 + 1] === 5 ? -9 : told ? K[i * 4 + 3]! : -Math.log(b.P[i * 4 + 2]!) * .1)
  for (let r = 0; r < n; r++) { const i = o[r]!; if (!(built && K[i * 4] === 1)) K[i * 4 + 3] = r / n } return K
}

/** Decide which stroke of one painting becomes which stroke of the next. K: landing times of b. deep: the strokes around the spot fly furthest into the whirlpool */
export function pair(a: Strokes | null, b: Strokes | null, K: Float32Array | null, spot: readonly [number, number], deep: boolean, built: boolean) {
  const one = (a ?? b)!, n = Math.min(one.n, b?.n ?? one.n), block = 512, B_ = 1 / 6.2831854
  const phi = (s: Strokes, i: number, e: readonly [number, number]) => Math.atan2(s.P[i * 4 + 1]! - e[1], s.P[i * 4]! - e[0])
  const rank = (o: Uint32Array) => { const r = new Uint16Array(n); for (let j = 0; j < n; j++) r[o[j]!] = j / block; return r }
  const ra = a && rank(order(n, i => (deep ? -1 : 1) * Math.hypot(a.P[i * 4]! - spot[0], a.P[i * 4 + 1]! - spot[1]))), rb = b && K && rank(order(n, i => built && K[i * 4] === 1 ? 10 + K[i * 4 + 3]! : K[i * 4 + 3]!))
  const B0 = b ? order(n, i => rb![i]! + phi(b, i, [0, 0]) * B_ * .98) : null, A0 = a ? order(n, i => ra![i]! + phi(a, i, spot) * B_ * .98) : B0!, B = B0 ?? A0, T = new Float32Array(n * 2), src = a ?? b!, from = a ? spot : [0, 0] as const
  for (let o = 0; o < n; o += block) {
    const m = Math.min(block, n - o); let cs = 0, sn = 0; for (let j = 0; j < m; j++) { const e = phi(src, A0[o + j]!, from) - (j + .5) / m * 2 * Math.PI; cs += Math.cos(e); sn += Math.sin(e) }      // spread evenly round the circle, turned as little as possible
    const turn = Math.atan2(sn, cs); for (let j = 0; j < m; j++) { T[(o + j) * 2] = (o + ((j * 193) % m) + .5) / n; T[(o + j) * 2 + 1] = turn + (j + .5) / m * 2 * Math.PI }
  }
  return { n, A: A0, B, T }
}

/** Copy rows of an attribute in the order they will be drawn */
export function gather<T extends Float32Array | Uint8Array | Int16Array>(src: T, size: number, rows: ArrayLike<number>): T {
  const out = new (src.constructor as new (n: number) => T)(rows.length * size)
  for (let i = 0; i < rows.length; i++) { const f = rows[i]! * size; for (let c = 0; c < size; c++) out[i * size + c] = src[f + c]! }
  return out
}
/** The order to draw in: near strokes first, so the graphics chip can skip what they hide */
export const nearFirst = (P: Float32Array, rows: Uint32Array) => order(rows.length, i => P[rows[i]! * 4 + 2]!)
