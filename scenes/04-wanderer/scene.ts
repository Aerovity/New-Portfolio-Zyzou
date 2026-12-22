/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Wanderer above the Sea of Fog. The camera circles the man to his left, low, until he stands tall against the sky,
// rises over his shoulder until it sees what he sees, and flies out over the fog into the light beside the mountain.
import { F, clamp, mix, smooth, track, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'
const SPOT = [-.13, .385] as const, D = 48                        // the bright sky left of his head, above the mountain's shoulder
type Keys = readonly (readonly [number, number])[]
const path = (x: Keys, y: Keys, z: Keys, yaw: Keys, pitch: Keys) => ({ x: track(x), y: track(y), z: track(z), yaw: track(yaw), pitch: track(pitch) })
const out = (z: number): V3 => { const k = (-z - 4.2) / (D - 4.2), a: V3 = [-.36, .54, 0]; return [mix(a[0], SPOT[0] * D / F, k), mix(a[1], SPOT[1] * D / F, k), z] }
const FAR = [[.74, -6.2], [.80, -11], [.87, -19], [.94, -29], [1, -36]] as const, fly = (i: 0 | 1): Keys => FAR.map(([p, z]) => [p, out(z)[i]] as const)
const wide = path(
  [[0, .12], [.30, 0], [.38, 0], [.46, -.47], [.54, -.98], [.60, -.76], [.655, -.43], [.70, -.36], ...fly(0)],
  [[0, .34], [.30, 0], [.38, 0], [.46, -.15], [.53, -.33], [.60, .05], [.655, .43], [.70, .54], ...fly(1)],
  [[0, 5], [.30, 0], [.38, 0], [.46, -.64], [.54, -1.72], [.60, -2.56], [.655, -3.24], [.70, -4.2], ...FAR],
  [[0, 0], [.38, 0], [.46, 8], [.54, 18], [.60, 18.5], [.655, 14], [.70, 5], [.76, -1.5], [.88, -1.5], [1, 0]],
  [[0, 0], [.38, 0], [.46, 1.8], [.53, 5], [.60, 3.4], [.655, 1], [.76, 3.5], [.88, 2.5], [1, 0]])
const tall = path(
  [[0, .12], [.30, 0], [.38, 0], [.46, -.60], [.54, -1.24], [.60, -.98], [.655, -.48], [.70, -.36], ...fly(0)],
  [[0, .34], [.30, 0], [.38, 0], [.46, -.12], [.53, -.26], [.60, .06], [.655, .42], [.70, .54], ...fly(1)],
  [[0, 5], [.30, 0], [.38, 0], [.46, -.40], [.54, -1.06], [.60, -1.95], [.655, -2.88], [.70, -4.2], ...FAR],
  [[0, 0], [.38, 0], [.46, 9.5], [.54, 22.5], [.60, 24], [.655, 18.5], [.70, 7], [.76, -1.5], [.88, -1.5], [1, 0]],
  [[0, 0], [.38, 0], [.46, .7], [.53, .7], [.60, .2], [.655, .2], [.76, 3.2], [.88, 2.5], [1, 0]])
const calm = (asp: number, p: number) => clamp(1 + (asp - 1.6) * 10, 0, 9) * smooth(.47, .59, p) * (1 - smooth(.65, .70, p))   // wide screens turn less, so the painted sky always reaches their right edge
function frame(v: View): Frame {
  if (v.tall) return { zoom: 1.05, shift: [0, 0] }               // the painting as it is, the words stand on the dark rock below his feet
  const zoom = clamp(.78 * v.asp, 1.16, 1.36); return { zoom, shift: [.25, .06] }
}
export const scene: Scene = {
  dir: '04', aspect: 1.5, leave: { spot: SPOT, d: D }, vig: 0, frame,
  camera(p: number, v: View): Shot {
    const k = v.tall ? tall : wide, eye: V3 = [k.x(p), k.y(p), k.z(p)], a = (k.yaw(p) - (v.tall ? 0 : calm(v.asp, p))) * Math.PI / 180, b = k.pitch(p) * Math.PI / 180, f = frame(v), s = smooth(.55, .67, p)
    return { eye, look: [eye[0] + Math.sin(a) * 10, eye[1] + Math.tan(b) * 10, eye[2] - Math.cos(a) * 10], roll: 0, frame: { zoom: f.zoom, shift: [f.shift[0] * (1 - s), f.shift[1] * (1 - s)] } }
  },
}
