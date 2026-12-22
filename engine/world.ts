/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Numbers and curves shared by all scenes. No drawing here.
export const F = 2.747
export type V3 = [number, number, number]
export interface View { w: number; h: number; asp: number; tall: boolean }
export interface Frame { zoom: number; shift: [number, number] }
/** Where the camera is, which way it looks, how much it tilts sideways, and how the picture sits on the screen */
export interface Shot { eye: V3; look: V3; roll: number; frame: Frame }

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]

/** A smooth curve through the given points that never overshoots (monotone cubic) */
export function track(keys: readonly (readonly [number, number])[]) {
  const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]), d: number[] = [], m: number[] = []
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1]! - y[i]!) / (x[i + 1]! - x[i]!))
  for (let i = 0; i < n; i++) { const a = d[i - 1], b = d[i]; m.push(a === undefined || b === undefined ? 0 : a * b <= 0 ? 0 : 2 * a * b / (a + b)) }
  return (t: number) => {
    if (t <= x[0]!) return y[0]!; if (t >= x[n - 1]!) return y[n - 1]!
    let i = 0; while (t > x[i + 1]!) i++
    const h = x[i + 1]! - x[i]!, s = (t - x[i]!) / h, s2 = s * s, s3 = s2 * s
    return (2 * s3 - 3 * s2 + 1) * y[i]! + (s3 - 2 * s2 + s) * h * m[i]! + (3 * s2 - 2 * s3) * y[i + 1]! + (s3 - s2) * h * m[i + 1]!
  }
}
export const mixFrame = (a: Frame, b: Frame, k: number): Frame => ({ zoom: mix(a.zoom, b.zoom, k), shift: [mix(a.shift[0], b.shift[0], k), mix(a.shift[1], b.shift[1], k)] })
export const OPEN: Frame = { zoom: .86, shift: [0, 0] }        // the wide lens used while flying
