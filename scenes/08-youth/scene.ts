/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The Voyage of Life: Youth. Down to the water behind the boat, between the youth and his angel, up the river, then over the trees to the castle in the sky.
import { F, add, clamp, mix, mixFrame, smooth, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'

const ASP = 1872 / 1280
const HORIZON = -.1953                                           // where the river would end, as v on the canvas: the painter looked down on it, so the water slopes away from the eye
const SLOPE = Math.atan(-HORIZON / F)
/** Height of the river at distance d (the same mirror as in art/08/maps.py) */
const water = (d: number) => (HORIZON * d - 2.906) / F

/** Laptop: the whole painting. Phone: castle and boat first, then a slow pan to the boat and the angel, the words below on the dark */
const tall = (v: View, u: number): Frame => { const zoom = .60; return { zoom, shift: [-u * zoom / v.asp, 1 - zoom] } }
export function frame(v: View): Frame { if (v.tall) return tall(v, -.36); const zoom = clamp(v.asp / ASP * 1.01, 1.01, 1.3); return { zoom, shift: [0, -.12 * (zoom - 1)] } }

// The way: sideways, height over the river, forward. The youth passes on the left, the angel close by on the right, the trees below us
const X = track([[.38, 0], [.44, .25], [.47, .50], [.50, .80], [.53, 1.02], [.555, .98], [.60, .08], [.63, -.95], [.66, -2.2], [.74, -5.2], [.84, -9.7], [1, -15.4]])
const UP = track([[.38, 1.058], [.44, .76], [.47, .58], [.50, .47], [.53, .42], [.56, .40], [.60, .50], [.63, .95], [.66, 1.9], [.74, 5.4], [.84, 9.9], [1, 15.8]])
const GO = track([[.38, 0], [.44, 1.1], [.47, 2.0], [.50, 2.95], [.53, 4.15], [.56, 5.4], [.60, 7.2], [.63, 8.9], [.66, 11.2], [.74, 17.5], [.84, 26], [1, 39]])
// Where we look. On a laptop the words stand on the left: we look a little to the left, so that the youth and the angel stand right of them. A phone sees less to the sides and follows the angel
const WIDE = track([[.38, 0], [.44, -.035], [.47, -.075], [.50, -.115], [.53, -.085], [.56, -.11], [.61, -.24], [.67, -.29], [.76, -.25], [.90, -.08], [1, 0]])
const TALL = track([[.38, 0], [.44, .07], [.47, .14], [.50, .17], [.53, .21], [.57, -.03], [.62, -.27], [.67, -.34], [.76, -.28], [.90, -.08], [1, 0]])
// low over the water we look up to the castle: seen this flat, the river keeps its reflections
const PITCH = track([[.42, 0], [.50, .02], [.53, .035], [.56, .105], [.60, .155], [.66, .19], [.74, .20], [.84, .15], [1, 0]])
const LENS = track([[.38, 1.1], [.47, 1.02], [.54, .95], [.60, 1.0], [.67, 1.1]])

export function camera(p: number, v: View): Shot {
  // arriving: we come down onto the painter's place along the lower edge of the picture, so that nothing below the canvas shows while the lens still opens
  const back = 1.6 * (1 - smooth(0, .30, p)), open = mix(.86, 1, smooth(.02, .28, p)), d = GO(p)
  const eye: V3 = p < .38 ? [0, ((1 / open - 1) * 3.1 + back / open) / F + .02 * back, back] : [X(p), water(d) + UP(p), -d]
  const yaw = (v.tall ? TALL : WIDE)(p), th = PITCH(p), dir: V3 = [Math.cos(th) * Math.sin(yaw), Math.sin(th), -Math.cos(th) * Math.cos(yaw)]
  // keep the river level when the view turns: the water is what lies flat here, not the canvas
  const s = Math.sin(SLOPE), c = Math.cos(SLOPE), n: V3 = [0, c, -s], x = dir[1] * n[2] - dir[2] * n[1], y = dir[2] * n[0] - dir[0] * n[2], roll = Math.atan2(-y, x) * smooth(.38, .46, p) * (1 - smooth(.80, .98, p))
  // a wider screen sees no further to the sides than 16:10 does: the painter cut the crown on the far left at the edge of his canvas, and that cut stays out of view. The boat keeps its place at the bottom
  const w = Math.max(1, v.asp / 1.6)
  const rest = v.tall ? tall(v, mix(-.36, .27, smooth(.26, .42, p))) : frame(v), near: Frame = v.tall ? { zoom: .66, shift: [0, .40] } : { zoom: LENS(p) * w, shift: [0, Math.min(.7 * (w - 1), .22) * smooth(.44, .50, p) * (1 - smooth(.53, .60, p))] }
  return { eye, look: add(eye, dir, 10), roll, frame: mixFrame(rest, near, smooth(.38, .52, p)) }
}
export const scene: Scene = { dir: '08', aspect: ASP, leave: { spot: [-.864, .69], d: 50 }, vig: .15, frame, camera }
