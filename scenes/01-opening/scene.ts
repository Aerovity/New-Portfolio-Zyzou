/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The Starry Night. The camera flies straight at the eye of the big whirlpool, falls through it and lands in front of the next painting.
import { F, OPEN, add, clamp, mix, mix3, mixFrame, smooth, track, unit, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'
export const ASPECT = 1.24913
export const SWIRL = [0, .3157] as const                       // the seam between the two hooks of the big whirlpool, on the canvas
const D = 37
export const EYE: V3 = [0, SWIRL[1] * D / F, -D]
export const AXIS: V3 = unit(EYE)
export const NEXT: V3 = [0, EYE[1] + 2, EYE[2] - 26.3]           // where the whirlpool ends
const FAR = Math.hypot(...EYE), LONG = 26.8
const travel = track([[0, 0], [.05, .03], [.12, .5], [.19, 2.0], [.26, 5.2], [.33, 10], [.41, 16.5], [.49, 23.5], [.57, 31], [.65, 38.5], [.74, 46], [.84, 53.8], [.93, 60.6], [1, FAR + LONG]])
/** How far we are through the whirlpool, 0..1 */
export const passed = (p: number) => clamp((travel(p) - FAR) / LONG)
export function bez(t: number): V3 {
  const m = 1 - t, a = EYE, b = add(EYE, AXIS, 9), c = add(NEXT, [0, 0, 9]), d = NEXT, w = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]
  return [0, 1, 2].map(i => a[i]! * w[0]! + b[i]! * w[1]! + c[i]! * w[2]! + d[i]! * w[3]!) as V3
}
/** How the painting sits on the screen: big on laptops with loose edges at the sides, full height on phones */
export function frame(v: View): Frame {
  if (v.tall) { const zoom = 1.05; return { zoom, shift: [clamp(.16 * zoom / v.asp, -.4, .4), 0] } }
  const zoom = clamp(.86 * v.asp / ASPECT, 1.03, 1.2); return { zoom, shift: [0, -(zoom - 1) * .62] }
}
export function camera(p: number, v: View): Shot {
  const x = travel(p), inside = clamp((x - FAR) / LONG), e = .02
  const eye: V3 = x <= FAR ? add([0, 0, 0], AXIS, x) : bez(inside)
  const ahead: V3 = x <= FAR ? AXIS : unit(add(bez(Math.min(inside + e, 1)), bez(Math.max(inside - e, 0)), -1)), dir = unit(mix3([0, 0, -1], ahead, smooth(.10, .34, p) * (1 - smooth(.90, 1, p))))
  const f = mixFrame(frame(v), OPEN, smooth(.12, .46, p))
  return { eye, look: add(eye, dir, 10), roll: .30 * smooth(.38, .66, p) * (1 - smooth(.72, .97, p)), frame: f }
}
export const scene: Scene = { dir: '01', aspect: ASPECT, leave: { spot: SWIRL, d: D }, frame, camera }
