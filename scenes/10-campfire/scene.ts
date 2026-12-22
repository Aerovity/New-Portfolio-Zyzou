/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Laugh Kills Lonesome. Out of the dark, low over the grass, into the circle round the fire; then the camera leans back until the stars fill the screen.
import { F, clamp, smooth, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'

// The canvas is bigger than the real painting: 830 px of sky above, 420 px of prairie left and right, 130 px of grass below (art/10/maps.py). Everything here is written in metres and
// in units of the real painting; `on` and `see` turn that into the bigger canvas. The lens is never turned, only shifted, so this is exact.
const S = 2240 / 1280, E = (830 - 130) / 1280
const on = ([x, y, z]: V3): V3 => [x, y + E / F * z, S * z]
const see = (zoom: number, x: number, y: number): Frame => ({ zoom: S * zoom, shift: [x, y + zoom * E] })

const x = track([[.38, 0], [.62, .20], [1, 0]])                                          // a little to the right, so that nobody is hidden behind the man in front
const y = track([[0, 2.2], [.14, 1.15], [.30, 0], [.38, 0], [.48, -.27], [.56, -.31], [.66, -.14], [.82, .14], [1, .34]])
const z = track([[0, 2.2], [.14, .95], [.30, 0], [.38, 0], [.48, -.85], [.58, -1.55], [.66, -1.78], [.74, -1.35], [.86, .5], [1, 2.6]])
const lean = track([[.37, 0], [.44, .22], [.52, .50], [.60, .60], [.80, .64], [1, .64]])       // how far the horizon sinks: the words stand in the sky from .36 on, so everybody stays below the middle
const turn = track([[.38, 0], [.60, .09], [.68, .10], [.86, .04], [1, 0]])                        // looking to the right, at the fire
const lens = track([[.38, 0], [.62, 0], [1, 1]])

function rest(v: View): Frame {
  if (v.tall) return see(.64, -.64 * .60 / v.asp, .24)                                             // the fire, the standing cowboy and his horse
  const k = clamp(v.asp / 1.66, .97, 1.12); return see(k, 0, k < 1 ? k - 1 : (k - 1) * .35)
}
function frame(p: number, v: View): Frame {
  if (v.tall) { const k = .64 - .02 * lens(p), go = smooth(.38, .62, p); return see(k, -k / v.asp * (.60 - .24 * go), .24 - .14 * lens(p)) }
  const k0 = clamp(v.asp / 1.66, .97, 1.12), k = k0 + (.87 * Math.max(1, v.asp / 1.78) - k0) * lens(p); return see(k, -turn(p), (k0 < 1 ? k0 - 1 : (k0 - 1) * .35) * (1 - smooth(.38, .6, p)) - lean(p))
}
const FIRE = on([.10, -.08, -6.7])

export const scene: Scene = {
  dir: '10', aspect: 3006 / 2240, vig: .8, foot: .7,                      // foot: on a phone the grass goes on under the words
  leave: { spot: [.03, .10], d: 90 },
  frame: rest,
  camera(p: number, v: View): Shot { const eye = on([x(p), y(p), z(p)]); return { eye, look: [eye[0], eye[1], eye[2] - 14], roll: 0, frame: frame(p, v) } },
  light(p: number, t: number) {
    const f = 1 + .07 * Math.sin(t * 7.3) + .05 * Math.sin(t * 12.7 + 1.3) + .035 * Math.sin(t * 23.1 + .7), k = f
    return { at: [FIRE[0] + .10 * Math.sin(t * 5.1), FIRE[1] + .06 * Math.sin(t * 8.3), FIRE[2]], reach: 7.5 * (.7 + .3 * f), dark: .46 * smooth(.38, .56, p), colour: [1.13 * k, .95 * k, .73 * k] }
  },
}
