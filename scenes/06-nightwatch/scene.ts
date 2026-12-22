/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The Night Watch. The hall goes dark and a lantern follows the pointer through the crowd. The camera stoops, comes up to the captain and the lieutenant, and leaves over their shoulders into the black arch.
import { F, OPEN, clamp, mix, mixFrame, smooth, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Light, Scene } from '@/engine/scene'

const ASPECT = 1544 / 1280, SPOT = [.02, .52] as const, HALL = 25
type Path = { x(p: number): number; y(p: number): number; z(p: number): number; yaw(p: number): number; pitch(p: number): number }
// eye: right, up, towards us. yaw to the right and pitch up, in degrees
const WIDE: Path = {
  x: track([[0, 0], [.30, 0], [.38, 0], [.47, -.46], [.55, -.66], [.62, -.46], [.66, -.24], [.70, .06], [.76, .15], [.84, .12], [1, 0]]),
  y: track([[0, .3], [.30, 0], [.38, 0], [.47, -.12], [.55, -.22], [.62, -.19], [.66, -.04], [.70, .17], [.76, .48], [.84, 1.15], [1, 3.1]]),
  z: track([[0, 5], [.06, 2.8], [.12, 1.4], [.20, .42], [.30, 0], [.38, 0], [.47, -.60], [.55, -1.12], [.62, -1.56], [.66, -2.0], [.70, -2.76], [.76, -4.1], [.84, -6.9], [1, -17]]),
  yaw: track([[0, 0], [.38, 0], [.47, 3], [.55, 7], [.62, 8], [.70, 4], [.80, 1], [1, 0]]),
  pitch: track([[0, 0], [.38, 0], [.47, 1], [.55, 2.5], [.62, 3.5], [.72, 7], [.84, 8], [1, 0]]),
}
const TALL: Path = {
  x: track([[0, 0], [.30, 0], [.38, 0], [.47, -.26], [.55, -.40], [.62, -.28], [.66, -.12], [.70, .07], [.76, .15], [.84, .12], [1, 0]]),
  y: track([[0, .3], [.30, 0], [.38, 0], [.47, -.08], [.55, -.16], [.62, -.16], [.66, .0], [.70, .27], [.76, .56], [.84, 1.18], [1, 3.1]]),
  z: track([[0, 5], [.06, 2.8], [.12, 1.4], [.20, .42], [.30, 0], [.38, 0], [.47, -.26], [.55, -.52], [.62, -.92], [.66, -1.50], [.70, -2.74], [.76, -4.1], [.84, -6.9], [1, -17]]),
  yaw: track([[0, 0], [.38, 0], [.47, 4], [.55, 7], [.62, 6], [.70, 3], [.80, 1], [1, 0]]),
  pitch: track([[0, 0], [.38, 0], [.47, 0], [.55, 1], [.62, 2.5], [.72, 7], [.84, 8], [1, 0]]),
}
let screen: View = { w: 1600, h: 1000, asp: 1.6, tall: false }                                    // the last screen the camera was asked for: the lantern needs it too

/** On a laptop the crowd fills the screen edge to edge, feet on the lower edge. On a phone the captain, the lieutenant and the girl */
function frame(v: View): Frame {
  if (v.tall) { const zoom = clamp(v.asp * 1.88, .74, 1); return { zoom, shift: [.077 * zoom / v.asp, .50] } }
  const zoom = clamp(v.asp / ASPECT * 1.012, 1, 1.52); return { zoom, shift: [0, zoom - 1] }
}
function camera(p: number, v: View): Shot {
  screen = v; const k = v.tall ? TALL : WIDE, eye: V3 = [k.x(p), k.y(p), k.z(p)], a = k.yaw(p) * Math.PI / 180, b = k.pitch(p) * Math.PI / 180
  const look: V3 = [eye[0] + Math.sin(a) * Math.cos(b) * 10, eye[1] + Math.sin(b) * 10, eye[2] - Math.cos(a) * Math.cos(b) * 10]
  return { eye, look, roll: .022 * smooth(.40, .54, p) * (1 - smooth(.60, .74, p)), frame: mixFrame(frame(v), v.tall ? { zoom: .86, shift: [0, .30] } : { zoom: 1.16, shift: [0, .10] }, smooth(.38, .54, p)) }
}

// ---- the lantern
/** How far away the crowd is, seen from the painter's eye: NX x NY spots from the lower left to the upper right of the canvas */
const NX = 15, NY = 11, CROWD = [
  3.8, 3.8, 3.8, 3.8, 3.8, 3.9, 3.4, 3.5, 3.5, 3.5, 3.7, 3.8, 3.8, 3.9, 3.8,
  4.6, 4.5, 4.4, 4.4, 4.7, 4.8, 3.6, 3.4, 3.4, 3.5, 4.1, 4.6, 4.8, 4.7, 4.2,
  4.5, 4.8, 4.3, 4.4, 5.1, 4.5, 3.5, 3.3, 3.3, 3.2, 3.9, 5.7, 6.2, 4.4, 3.8,
  5.1, 6.3, 4.5, 4.3, 5, 3.8, 3.3, 3.2, 3.4, 3.3, 4.2, 5.4, 6.4, 4.6, 3.8,
  6.2, 6.5, 4.8, 4.3, 5.6, 4.8, 3.9, 3.4, 4.2, 3.6, 4.9, 6.2, 7.1, 5.6, 4.5,
  6.6, 7.7, 6.7, 5.4, 7.2, 7.6, 6.8, 4.4, 4.8, 4.4, 6.6, 7.3, 7, 6, 5.8,
  7.8, 9.9, 9, 8, 8.6, 8.8, 9.4, 7.8, 8.1, 8.3, 10.5, 10.8, 10, 7.7, 7.4,
  10.8, 11.1, 8.8, 9.2, 10.6, 11, 11.3, 11, 11, 11.1, 11.5, 11.5, 11.5, 10.7, 10.4,
  11.5, 11, 8.7, 10.6, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.4,
  11.5, 10.9, 8.9, 10.9, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5,
  11.5, 11.5, 10.9, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5, 11.5,
] as number[]
function crowd(u: number, v: number) {
  if (!CROWD.length) return 5
  const x = clamp((u / ASPECT * .5 + .5) * NX - .5, 0, NX - 1.001), y = clamp((v * .5 + .5) * NY - .5, 0, NY - 1.001), i = Math.floor(x), j = Math.floor(y), at = (i: number, j: number) => CROWD[j * NX + i]!
  return mix(mix(at(i, j), at(i + 1, j), x - i), mix(at(i, j + 1), at(i + 1, j + 1), x - i), y - j)
}
// where it wanders by itself, always a little in front of the faces: the girl, the captain, the lieutenant, the men who point, the drum, and back. [u, v, distance]
const ROUND = [[-.45, -.19, 4.8], [-.25, -.09, 3.9], [-.03, .00, 3.05], [.11, -.03, 3], [.24, -.09, 2.95], [.62, .00, 5], [.98, .06, 5.2], [1.04, -.24, 3.6], [.68, -.24, 4], [.22, -.22, 2.95], [-.04, -.18, 2.95], [-.28, -.20, 3.9]] as const
const CLOSE = [[-.43, -.19, 4.6], [-.24, -.06, 3.6], [-.05, .02, 3], [.06, -.01, 2.95], [.22, -.06, 2.95], [.12, -.17, 2.95], [-.08, -.17, 3], [-.27, -.16, 3.8]] as const
function walk(way: readonly (readonly [number, number, number])[], t: number): V3 {
  const n = way.length, s = ((t % 1) + 1) % 1 * n, i = Math.floor(s), k = s - i, at = (j: number) => way[(i + j + n) % n]!, a = at(-1), b = at(0), c = at(1), d = at(2)
  const f = (x: 0 | 1 | 2) => .5 * (2 * b[x] + (c[x] - a[x]) * k + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * k * k + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * k * k * k), far = f(2); return [f(0) * far / F, f(1) * far / F, -far]
}
/** the place in the crowd under a point of the screen */
function under(p: number, v: View, x: number, y: number): V3 {
  const s = camera(p, v), e: V3 = [s.eye[0] + x * .26, s.eye[1] + y * .14, s.eye[2]], f = mixFrame(s.frame, OPEN, smooth(.66, .95, p)), g = [s.look[0] - s.eye[0], s.look[1] - s.eye[1], s.look[2] - s.eye[2]].map(q => q / 10) as V3, l = Math.hypot(g[0], g[2])
  const r: V3 = [-g[2] / l, 0, g[0] / l], up: V3 = [r[1] * g[2] - r[2] * g[1], r[2] * g[0] - r[0] * g[2], r[0] * g[1] - r[1] * g[0]], a = (x - f.shift[0]) * v.asp / (F * f.zoom), b = (y - f.shift[1]) / (F * f.zoom), d = [0, 1, 2].map(i => g[i]! + r[i]! * a + up[i]! * b) as V3
  let t = 3, at: V3 = [0, 0, -4]
  for (let i = 0; i < 7; i++) { at = [e[0] + d[0] * t, e[1] + d[1] * t, Math.min(e[2] + d[2] * t, -.4)]; const far = -at[2]; t = Math.max(.7, t + (crowd(at[0] * F / far, at[1] * F / far) * .86 - far) * .7 / Math.max(-d[2], .2)) }
  return at
}
const GATE: V3 = [SPOT[0] * 11 / F, SPOT[1] * 11 / F, -11]                                        // in front of the arch
let first = -1                                                                                    // when the pointer was first used. Until then, and on phones between touches, the lantern walks its round
function light(p: number, time: number, at: { x: number; y: number }): Light {
  const v = screen, far = Math.hypot(at.x, at.y); if (far > .03 && first < 0) first = time; if (far < .001 && v.tall) first = -1
  const hand = first < 0 ? 0 : v.tall ? smooth(0, .08, far) : smooth(0, 1.4, time - first) + (time < first ? 1 : 0), a = walk(ROUND, time / 40 + .12), b = walk(CLOSE, time / 26 + .12), k = v.tall ? 1 : smooth(.45, .57, p)
  const to = hand > 0 ? under(p, v, at.x, at.y) : a, pos = [0, 1, 2].map(i => mix(mix(a[i]!, b[i]!, k), to[i]!, hand)) as V3, deep = -pos[2], ahead = smooth(.650, .705, p), flame = 1 + .025 * Math.sin(time * 7.3) + .02 * Math.sin(time * 11.9 + 1)
  // just before the paint comes loose the lantern flies ahead of us, past the faces at the back, into the arch: the two men in front turn into shadows
  return { at: [0, 1, 2].map(i => mix(pos[i]!, GATE[i]!, ahead)) as V3, reach: mix(.62 + .24 * deep, 5.4, ahead) * flame, dark: .77 * smooth(.385, .50, p) * (1 - smooth(.70, .80, p)), colour: [1.32, 1.08, .78] }
}
export const scene: Scene = { dir: '06', aspect: ASPECT, leave: { spot: SPOT, d: HALL }, frame, camera, light }
