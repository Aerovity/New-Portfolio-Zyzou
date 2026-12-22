/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Gallery of the Louvre. The camera walks into the room past the front group, climbs along the back wall where the owner's projects hang, and dives through the doorway into the long hall.
import { F, clamp, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'
const ASPECT = 1874 / 1280
/** the middle of the doorway on the canvas */
const DOOR = [-.1594, -.262] as const, END = 21
// The path, in the painting's own space (NOTES.md): the wall stands at z = -9, the front group at -4.8, the doorway is 1.23 wide. One arc: over the heads of the front group to the
// right column (AeroPlanar, CVision, LabelFlow), up and over the door (Arctic Sense, Bobe Florian), down to the left (Tentacle 3D) and in through the doorway
const x = track([[0, 0], [.38, 0], [.44, .28], [.49, .92], [.53, 1.38], [.565, 1.10], [.60, .12], [.64, -.80], [.70, -.56], [.80, -.70], [1, DOOR[0] * END / F]])
const y = track([[0, .3], [.30, 0], [.38, 0], [.44, -.10], [.49, .02], [.53, .30], [.565, .92], [.595, 1.20], [.64, .02], [.69, -.42], [.80, -.91], [1, DOOR[1] * END / F]])
const z = track([[0, 5], [.12, 2.7], [.30, 0], [.38, 0], [.44, -2.0], [.49, -4.2], [.53, -5.5], [.565, -5.75], [.60, -5.85], [.64, -6.35], [.70, -8.6], [.80, -12.4], [1, -END]])
/** left and right, up and down, in radians */
const yaw = track([[0, 0], [.45, 0], [.51, .05], [.57, -.08], [.63, -.17], [.70, 0], [1, 0]]), pitch = track([[0, 0], [.52, 0], [.59, .08], [.645, -.11], [.70, -.08], [.82, 0], [1, 0]])
/** a narrow screen shows one column of pictures at a time: the camera stands right in front of it */
const aside = track([[0, 0], [.42, 0], [.50, .42], [.54, .40], [.60, -.55], [.64, -.20], [.70, 0], [1, 0]])
/** on a wide screen the statue at the right would stand behind the last words: there the camera turns a little to the left while it passes */
const turn = track([[0, 0], [.38, 0], [.45, 1], [.50, 1], [.54, 0], [1, 0]]), wide = (v: View) => .08 * clamp((v.asp - 1.5) / .87, 0, 1)
export const scene: Scene = {
  dir: '09', aspect: ASPECT, leave: { spot: DOOR, d: END }, vig: .8,
  frame(v: View): Frame {
    if (v.tall) { const zoom = .62; return { zoom, shift: [-.012 * zoom / v.asp, 1 - zoom] } }             // doorway in the middle, all six projects around it, words below
    const zoom = clamp(v.asp / ASPECT, 1.06, 1.10); return { zoom, shift: [0, .972 * zoom - 1] }             // edge to edge, with the feet of the front pair just above the lower edge
  },
  camera(p: number, v: View): Shot {
    const eye: V3 = [x(p) + (v.tall ? aside(p) : 0), y(p), z(p)], a = yaw(p) - wide(v) * turn(p), b = pitch(p)
    return { eye, look: [eye[0] + Math.sin(a) * Math.cos(b) * 10, eye[1] + Math.sin(b) * 10, eye[2] - Math.cos(a) * Math.cos(b) * 10], roll: 0, frame: this.frame(v) }
  },
}
