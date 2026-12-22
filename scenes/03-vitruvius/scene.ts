/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The Tower of Babel. The camera swings around while the tower is built, then the paint becomes a drawing and the drawing becomes the house.
import { add, clamp, mix, mixFrame, smooth, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'
export const ASPECT = 1746 / 1280
export const PIVOT = 17.7                                       // distance to the middle of the tower
const swing = track([[0, 0], [.10, 0], [.17, -.17], [.27, -.05], [.37, .15], [.45, 0], [1, 0]]), rise = track([[0, 0], [.10, 0], [.20, .5], [.34, 1.3], [.45, 0], [1, 0]]), near = track([[0, 0], [.10, 0], [.24, 2.2], [.36, 1.4], [.45, 0], [1, 0]])
export function frame(v: View): Frame {
  if (v.tall) { const zoom = .72; return { zoom, shift: [-.04 * zoom / v.asp, 1 - zoom] } }            // the painting fills the top, the words stand below it
  const zoom = clamp(.90 * v.asp / ASPECT, 1.02, 1.17); return { zoom, shift: [0, -(zoom - 1) * .55] }
}
export const angle = (p: number) => swing(p)
/** The house stands in the middle and right on a laptop, in the upper half on a phone */
export function house(v: View): { at: V3; size: number } { return v.tall ? { at: [0, .62, -11], size: 3.12 } : { at: [clamp(v.asp - 1, .2, 1.1) * 1.55, -1.02, -11], size: 6.1 } }
export function camera(p: number, v: View): Shot {
  const a = swing(p), r = PIVOT - near(p), pivot: V3 = [0, 0, -PIVOT], up = rise(p), late = smooth(.52, .72, p)
  const eye = add(pivot, [Math.sin(a) * r, up + late * 2.1, Math.cos(a) * r]), look: V3 = [0, mix(0, -.9, late), -PIVOT]
  return { eye, look, roll: 0, frame: mixFrame(frame(v), { zoom: v.tall ? .9 : 1, shift: [0, 0] }, late) }
}
// The end of the scene, in order: paint thins to a drawing, the lines fly off, they become the house's own drawing, the house goes up stage by stage, glass turns to plaster
export const thin = (p: number) => smooth(.525, .60, p), fly = (p: number) => clamp((p - .61) / .165)
export const drawn = (p: number) => smooth(.735, .79, p), melt = (p: number) => smooth(.785, .815, p), build = (p: number) => clamp((p - .775) / .145), solid = (p: number) => smooth(.82, .92, p)
/** How far the house is turned to begin with: this side catches the light best */
export const SPIN = -.56
export const scene: Scene = { dir: '03', aspect: ASPECT, leave: { spot: [0, 0], d: 11 }, frame, camera, swing: angle, pivot: PIVOT }
