/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Aurora Borealis. Down from the painter's hill, low over the ice to the ship, round it from the green light to the red one, then over its masts and up into the curtains.
import { F, add, clamp, mix, mixFrame, smooth, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Light, Scene } from '@/engine/scene'

const HORIZON = -.36875                                       // where the ice ends, on the canvas
const SLOPE = Math.atan(-HORIZON / F)                         // the painter looks up a little: the ice falls away from his level by this angle
const SHIP = { x: -1.848, z: -6.44 }
const RAD = Math.PI / 180
/** height of the ice round the ship at distance d, seen from the painter's eye (the curve of art/07/maps.py). In front of the ship the real ice lies .12 lower, room for the pointer to move the eye down by .14 */
const ice = (d: number) => (HORIZON - .44375 * (6.5 / Math.max(d, 1.2)) ** (1 / 1.2)) * Math.max(d, 1.2) / F

export function frame(v: View): Frame {
  if (v.tall) { const zoom = .74; return { zoom, shift: [(v.asp > .6 ? 1.10 - v.asp / zoom : .60) * zoom / v.asp, 1 - zoom] } }                 // ship, mountain and green light together
  const zoom = clamp(1.012 * v.asp / 1.48594, 1.03, 1.24); return { zoom, shift: [0, (zoom - 1) * .86] }
}

/** The path. Until .66 it is told from the ship: how far, from which side (degrees, 16 is the painter's own side), how high over the ice. Then it lets go of the ship. */
function path(tall: boolean) {
  const far = tall ? [6.70, 6.05, 4.9, 3.7, 2.75, 2.15, 1.90, 1.86] : [6.70, 5.85, 4.25, 2.75, 1.78, 1.25, 1.00, .98]
  const side = [16.0, 16.0, 15.4, 13.6, 9.6, 3.6, -4.0, -8.5], high = tall ? [1.13, .98, .70, .46, .30, .21, .17, .24] : [1.13, .95, .62, .36, .20, .122, .092, .125]
  const at = [.38, .42, .46, .50, .54, .58, .62, .66], X: [number, number][] = [], Z: [number, number][] = [], UP: [number, number][] = []
  at.forEach((p, i) => { const a = side[i]! * RAD; X.push([p, SHIP.x + far[i]! * Math.sin(a)]); Z.push([p, -SHIP.z - far[i]! * Math.cos(a)]); UP.push([p, high[i]!]) })
  X.push([.71, -1.98], [.76, -1.72], [.84, -1.1], [1, -.24]); Z.push([.71, 6.3], [.76, 8.6], [.84, 15.5], [1, 30]); UP.push([.71, .80], [.76, 2.2], [.84, 5.6], [1, 10])
  return { x: track(X), z: track(Z), up: track(UP), side: track(at.map((p, i) => [p, side[i]!] as const)) }
}
const WIDE = path(false), TALL = path(true)
const LIFT = track([[.38, 0], [.43, -.030], [.48, -.022], [.54, .024], [.61, .058], [.655, .064], [.72, .165], [.80, .15], [.90, .06], [1, 0]])       // how much we look up

/** The pointer. The engine lets the eye follow it, .26 sideways and .14 up. One step from the ship that would carry us into the ice or past the bow, so there two thirds of it are taken back. */
let hand = { x: 0, y: 0 }
const light = (_p: number, _time: number, at: { x: number; y: number }): Light => { hand = at; return { at: [0, 0, 0], reach: 1, dark: 0, colour: [1, 1, 1] } }          // no lamp here, this is where the engine tells a scene about the pointer

export function camera(p: number, v: View): Shot {
  const f0 = frame(v), near: Frame = v.tall ? { zoom: .80, shift: [0, .30] } : { zoom: 1.05, shift: [0, 0] }
  const back = 1 - smooth(0, .30, p), open = 1 - smooth(.02, .28, p), way = v.tall ? TALL : WIDE, z = way.z(p)
  const eye: V3 = p < .38 ? [0, .43 * 1.7 * back + .30 * open, 1.7 * back] : [way.x(p), mix(0, ice(z) + way.up(p), smooth(.38, .42, p)), -z]                       // we arrive a little higher and further back, so the front edge of the ice stays out of sight
  // the ship stands on the left third, the words have the right one
  const left = v.tall ? .10 * v.asp : Math.min(.34 * v.asp, .62), off = mix(16 * RAD, Math.atan(left / (F * near.zoom)), smooth(.40, .57, p)), yaw = p < .38 ? 0 : (off - way.side(p) * RAD) * (1 - smooth(.655, .84, p))
  const th = SLOPE + LIFT(p), c = Math.cos(SLOPE), s = Math.sin(SLOPE), f = Math.cos(th) * Math.cos(yaw), up = Math.sin(th)
  const dir: V3 = [Math.cos(th) * Math.sin(yaw), -s * f + c * up, -c * f - s * up]
  const roll = Math.atan(dir[0] * s / (dir[1] * s + dir[2] * c)) * (1 - smooth(.72, .95, p))          // keeps the horizon level, although the ice slopes
  const less = -.68 * smooth(.42, .56, p) * (1 - smooth(.68, .80, p)), step: V3 = [hand.x * .26 * less, hand.y * .14 * less, 0]
  return { eye: add(eye, step), look: add(add(eye, dir, 10), step, .25), roll, frame: mixFrame(f0, near, smooth(.38, .58, p)) }
}
export const scene: Scene = { dir: '07', aspect: 1902 / 1280, vig: .6, leave: { spot: [-.02, .42], d: 33 }, frame, camera, light }
