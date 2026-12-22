/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The School of Athens. In through the painted arch, up the steps over the heads of the front groups, to Plato and Aristotle, then between them, under the vaults and out into the sky.
// Every line of the hall runs to one point on the canvas. Whoever walks towards that point keeps all lines straight, so the camera never turns: it only walks, and the lens slides.
import { F, add, clamp, mixFrame, smooth, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'
const ASPECT = 1836 / 1280, VANISH = [.0813, -.3422] as const, END = 34
const INTO: V3 = [VANISH[0] / F, VANISH[1] / F, -1]                                              // one step into the hall
const walk = track([[0, -1.25], [.15, -.46], [.30, 0], [.38, 0], [.45, .75], [.52, 1.95], [.58, 2.5], [.64, 2.8], [.67, 3.05], [.70, 3.7], [.75, 5.6], [.80, 8.8], [.87, 16.5], [.93, 25], [1, END]])      // up to .66 the crowd stays at a distance where every face is sharp, then the paint tears loose and we go through
const rise = track([[0, .50], [.10, .38], [.20, .17], [.30, 0], [.38, 0], [.47, .06], [.58, .32], [.68, .30], [.80, .34], [.90, .55], [1, 0]])
/** The lens for the walk: the point where all lines meet stays put on the screen */
const stroll = (v: View): Frame => { const zoom = v.tall ? .92 : clamp(v.asp / 1.6, 1.02, 1.55), at = v.tall ? [0, .02] : [.05, -.21]; return { zoom, shift: [at[0]! - VANISH[0] * zoom / v.asp, at[1]! - VANISH[1] * zoom] } }
export const scene: Scene = {
  dir: '02', aspect: ASPECT, leave: { spot: VANISH, d: END }, vig: .55,
  frame(v: View): Frame {
    if (v.tall) { const zoom = .84; return { zoom, shift: [-VANISH[0] * zoom / v.asp, 1 - zoom] } }   // a phone shows the vaults and the two in the middle, full height
    const zoom = clamp(v.asp / 1.66, 1.05, 1.5); return { zoom, shift: [0, zoom - 1 - .008] }          // a laptop shows the whole wall, down to the tiles
  },
  camera(p: number, v: View): Shot {
    const eye = add(add([0, 0, 0], INTO, walk(p)), [0, 1, 0], rise(p))
    return { eye, look: add(eye, [0, 0, -10]), roll: 0, frame: mixFrame(this.frame(v), stroll(v), smooth(.38, .56, p)) }
  },
}
