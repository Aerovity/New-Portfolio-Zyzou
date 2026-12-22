/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The Cowboy. The camera drops to the slope in front of the horse, lets horse and rider leap over it against the sky, slides past the tail and rises through the dust into the pale sky behind them.
import { F, add, clamp, mix, smooth, track, unit, type Frame, type Shot, type V3, type View } from '@/engine/world'
import type { Scene } from '@/engine/scene'

const SPOT = [-.52, .74] as const, D = 30, OUT: V3 = [SPOT[0] * D / F, SPOT[1] * D / F, -D]                       // the open sky, well left of his back
type Key = [number, V3]
/** three smooth curves through the same moments */
const path = (keys: Key[]) => { const [x, y, z] = [0, 1, 2].map(i => track(keys.map(([p, e]) => [p, e[i]!] as const))); return (p: number): V3 => [x!(p), y!(p), z!(p)] }
const START: Key[] = [[0, [0, .3, 4]], [.10, [0, .10, .85]], [.20, [0, .02, .18]], [.30, [0, 0, 0]], [.38, [0, 0, 0]]]
const WIDE = path([...START, [.45, [.42, -.70, -1.05]], [.51, [1.05, -1.14, -2.35]], [.56, [1.42, -1.24, -3.05]], [.605, [1.55, -1.18, -3.50]], [.645, [.35, -.55, -3.95]], [.69, [-1.45, .75, -4.9]], [.76, [-2.5, 2.3, -8]], [.88, [-3.9, 5.0, -17]], [1, OUT]])
const TALL = path([[0, [0, .3, 3]], [.08, [0, .04, .1]], [.14, [0, 0, -.28]], [.22, [0, 0, -.2]], [.30, [0, 0, 0]], [.38, [0, 0, 0]], [.42, [.06, -.10, -.85]], [.46, [.30, -.42, -1.65]], [.51, [.80, -.86, -2.45]], [.56, [1.18, -1.06, -2.85]], [.605, [1.34, -1.08, -3.10]], [.645, [.35, -.50, -3.60]], [.69, [-1.45, .75, -4.7]], [.76, [-2.5, 2.3, -8]], [.88, [-3.9, 5.0, -17]], [1, OUT]])
const HIM: V3 = [-.05, .40, -6.2]                              // what the camera keeps its eye on: the rider's knee

function frame(v: View, p = 0): Frame {
  const low = smooth(.38, .54, p)
  if (v.tall) return { zoom: mix(.88, .65, low), shift: [mix(.057, -.16, low), mix(-.12, .16, low)] }
  const zoom = clamp(.80 * v.asp, 1.24, 1.42); return { zoom: mix(zoom, zoom * .97, low), shift: [mix(.25, .21, low), mix(-.16, -.06, low)] }
}
export const scene: Scene = {
  dir: '05', foot: 1.2, aspect: 860 / 1280, vig: 0, leave: { spot: SPOT, d: D }, frame: v => frame(v),
  camera(p: number, v: View): Shot {
    const eye = (v.tall ? TALL : WIDE)(p), on = smooth(.38, .51, p) * (1 - smooth(.635, .735, p)), him = unit(add(HIM, eye, -1)), up = smooth(.625, .745, p) * (1 - smooth(.86, 1, p))
    const dir = unit([mix(-.16 * up, him[0], on), mix(.26 * up, him[1], on), mix(-1, him[2], on)])
    return { eye, look: add(eye, dir, 10), roll: -.08 * smooth(.40, .56, p) * (1 - smooth(.61, .725, p)), frame: frame(v, p) }
  },
}
