/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The stage: one canvas, one camera, and paint that travels from painting to painting.
// drawAt(tau, time) always draws the same picture for the same numbers. tau = number of the scene + progress through it.
// Only what is near is kept in memory: want(tau) loads ahead and lets go of what is behind. What hasn't arrived yet stays dark, then paints itself.
import * as THREE from 'three'
import { canPaint, gather, landing, loadImage, loadStrokes, nearFirst, pair, type Ground, type Strokes } from './art'
import { FRAG, GLOW_FRAG, HALO_FRAG, PORT_VERT, PORT_FRAG, GLOW_VERT, GROUND_FRAG, GROUND_VERT, VERT } from './shaders'
import { paintName } from './name'
import { F, OPEN, add, clamp, mix, mix3, mixFrame, smooth, unit, type Shot, type V3, type View } from './world'
import { HOUSE, SCENES } from '@/scenes'
import * as sky from '@/scenes/01-opening/scene'
import * as tower from '@/scenes/03-vitruvius/scene'

export interface Lines { pos: Int16Array; half: Int16Array; stage: Uint8Array; weight: Uint8Array }
export interface House { group: THREE.Group; set(s: { lines: number; build: number; solid: number; spin: number; time: number }): void; dispose(): void }
export interface StageOptions { base?: string; small?: boolean; name?: HTMLElement | null; house?: () => Promise<{ house: House; lines: Lines }>; onReady?: () => void }

const N = SCENES.length, LAST = N - 1, CUT = .34               // CUT: where in a scene the next flight takes over. The painting is at rest there, so nobody sees it
/** How paint travels from scene L to L + 1. Times are in scenes, counted from the start of scene L.
 *  in: first landing, spread, time a stroke needs. out: first leaving, delay per distance from the spot, scatter, time needed */
interface Way { in: V3; out: [number, number, number, number]; tint: V3; twist: [number, number]; warm: [number, number]; fade: [number, number]; swap: number; dawn: [number, number]; tear: [number, number] }
const WAY: Way = { in: [.95, .17, .14], out: [.655, .06, .045, .16], tint: [.3, .3, .3], twist: [.55, .30], warm: [.78, 2.2], fade: [18, 60], swap: .95, dawn: [.80, 1.02], tear: [.67, .085] }
const WAYS: Way[] = ([
  { in: [.62, .46, .17], tint: [.20, .34, .66], twist: [-1.9, -.5], warm: [.52, 1.35], fade: [9, 34], swap: .55, dawn: [.84, 1.02], tear: [.325, .125] },
  { in: [.90, .16, .15], tint: [.62, .54, .42], twist: [-.9, -.4], fade: [30, 90], dawn: [.80, .96] },
  { in: [.96, .17, .16], tint: [.42, .48, .58], dawn: [.98, 1.18] },
  { tint: [.78, .66, .46], twist: [-.4, -.25] },
  { tint: [.50, .34, .16] },
  { tint: [.14, .46, .38], twist: [.3, .2] },
  { tint: [.36, .46, .20] },
  { tint: [.60, .42, .18], twist: [.35, .2] },
  { tint: [.80, .38, .12], twist: [.6, .3] },
] as Partial<Way>[]).map(w => ({ ...WAY, ...w }))
const from = (L: number) => L === HOUSE ? -1 : L               // after the house there is no paint to leave: the next painting comes out of the fog
const which = (tau: number) => { const i = Math.min(LAST, Math.floor(tau)), p = tau - i; return i === 0 ? 0 : i === LAST || i === HOUSE || p < CUT ? i - 1 : i }
const idle = () => new Promise<void>(r => typeof requestIdleCallback === 'function' ? requestIdleCallback(() => r(), { timeout: 200 }) : setTimeout(r, 12))

interface Pic { strokes?: Strokes; K?: Float32Array; paint?: THREE.Texture; guide?: THREE.Texture; back?: THREE.Texture; ground?: THREE.Mesh; rise?: THREE.Mesh; cards?: THREE.Mesh[]; box?: [number, number, number, number]; s1?: Promise<void>; s2?: Promise<void>; turn?: number }
interface Link { a?: THREE.Mesh; b: THREE.Mesh; mat: THREE.Material; since: number; p: ReturnType<typeof pair> }

export async function createStage(canvas: HTMLCanvasElement, o: StageOptions = {}) {
  const base = o.base ?? '/art/', small = o.small ?? false, tag = small ? '-s' : ''; let gone = false
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: !!(globalThis as { KEEP?: boolean }).KEEP })
  gl.setClearColor(new THREE.Color().setRGB(.043, .039, .051, THREE.LinearSRGBColorSpace), 1); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), view: View = { w: 1, h: 1, asp: 1, tall: false }, blank = new THREE.DataTexture(new Uint8Array([255, 128, 128, 255]), 1, 1); blank.needsUpdate = true
  const tex = (im: ImageBitmap | HTMLCanvasElement, mips = true, aniso = 1) => { const t = new THREE.Texture(im as unknown as HTMLImageElement); t.flipY = im instanceof HTMLCanvasElement; t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = false; t.needsUpdate = true; return t }
  const stir = [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, .3, 0)), v3 = (a: V3 = [0, 0, 0]) => ({ value: new THREE.Vector3(...a) })
  const U = {
    uTau: { value: 0 }, uTime: { value: 0 }, uF: { value: F }, uIntro: { value: 1 }, uLive: { value: 1 }, uPx: { value: .001 }, uSwing: { value: 0 }, uSwingPivot: { value: tower.PIVOT }, uThin: { value: 0 }, uFly: { value: 0 }, uWide: { value: 0 }, uStar: { value: 0 }, uBackTo: { value: 1.5 }, uPass: { value: 0 }, uWhirl: { value: 0 }, uDark: { value: 0 }, uLean: { value: 0 }, uXray: { value: new THREE.Vector4(0, 0, 0, 1) }, uVeil: { value: new THREE.Vector4(0, 1, 6, 0) },
    uOB: v3(), uE: v3(), uG: v3(), uEnd: v3(), uMid: v3(), uIn: v3(), uRise: v3(), uTint: v3(), uLampC: v3(), uLamp: { value: new THREE.Vector4(0, 0, 0, 1) }, uOut: { value: new THREE.Vector4() }, uSpot: { value: new THREE.Vector2() }, uTwist: { value: new THREE.Vector2() }, uWarm: { value: new THREE.Vector2() }, uHouse: v3(), uHouseK: v3([1, 0, 0]), uRing: { value: new THREE.Vector2(.8, .45) }, uFade: { value: new THREE.Vector2(9, 34) }, uStir: { value: stir },
    uBrush: { value: blank as THREE.Texture }, uPaint: { value: blank as THREE.Texture }, uGuide: { value: blank as THREE.Texture }, uBack: { value: blank as THREE.Texture }, uHasBack: { value: 0 }, uExact: { value: 0 }, uRelief: { value: 1 }, uAspect: { value: 1 }, uPic: { value: 0 }, uLight: { value: new THREE.Vector2(-.6, .8) }, uBackBox: { value: new THREE.Vector4(-1, -1, 2, 2) },
  }
  const material = (defines: Record<string, string>, extra: Record<string, THREE.IUniform> = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, defines, uniforms: { ...U, uName: { value: 0 }, uGlyphBox: { value: new THREE.Vector4(0, 0, 1, 1) }, ...extra }, alphaToCoverage: true, side: THREE.DoubleSide })
  const quad = () => new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2), index = () => new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 2, 1, 3]), 1), wide = new THREE.Sphere(new THREE.Vector3(), 1e4)      // every mesh owns its corners: throwing one mesh away must not take them from the others
  type Rows = Record<string, [Float32Array | Uint8Array | Int16Array, number, boolean?]>
  const cloud = (n: number, at: Rows, m: THREE.Material) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', quad()); g.setIndex(index()); for (const [k, [a, size, norm]] of Object.entries(at)) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, size, norm ?? false)); g.instanceCount = n; g.boundingSphere = wide
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; return mesh
  }
  const set = (p: string, s: Strokes, rows: Uint32Array, K = s.K): Rows => ({ [p + 'P']: [gather(s.P, 4, rows), 4], [p + 'S']: [gather(s.S, 4, rows), 4], [p + 'K']: [gather(K, 4, rows), 4], [p + 'C']: [gather(s.C, 4, rows), 4, true] })
  const drop = (m?: THREE.Mesh | null) => { if (m) { scene.remove(m); m.geometry.dispose() } }
  const show = async (m: THREE.Mesh) => { await gl.compileAsync(m, cam, scene).catch(() => {}); if (!gone) scene.add(m); return m }

  const glowAt = new THREE.Vector4(0, .1, 0, 1), glow = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', quad()).setIndex(index()), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, uniforms: { uGlow: { value: glowAt }, uWide: U.uWide }, depthTest: false, depthWrite: false })); glow.geometry.boundingSphere = wide; glow.frustumCulled = false; glow.renderOrder = -9; scene.add(glow)
  const port = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', quad()).setIndex(index()), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: PORT_VERT, fragmentShader: PORT_FRAG, uniforms: { ...U, uPaint: { value: blank }, uAspect: { value: 1 } }, depthWrite: false })); port.geometry.boundingSphere = wide; port.frustumCulled = false; port.renderOrder = 8; port.visible = false; scene.add(port)
  const haloAt = new THREE.Vector4(0, 0, .2, 1), far = new THREE.Vector3(), halo = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', quad()).setIndex(index()), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: GLOW_VERT, fragmentShader: HALO_FRAG, uniforms: { uHalo: { value: haloAt }, uStar: U.uStar }, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, depthTest: false, depthWrite: false })); halo.geometry.boundingSphere = wide; halo.frustumCulled = false; halo.renderOrder = 60; halo.visible = false; scene.add(halo)
  const pics: Pic[] = SCENES.map(() => ({})), links: (Link | undefined)[] = [], making: (Promise<void> | undefined)[] = [], round: number[] = SCENES.map(() => 0)      // round: which attempt is the current one, so an old one that finishes late is thrown away
  let solo: THREE.Mesh | null = null, lines: THREE.Mesh | null = null, name: THREE.Mesh | null = null, house: House | null = null, pieces: Lines | null = null, houseLoad: Promise<void> | null = null
  const lineMat = material({ LINES: '1', NOA: '1', STYLE: '1' }), nameMat = material({ NAME: '1', STYLE: '0' }, { uName: { value: 1 }, uGuide: { value: blank } }), rows = (n: number) => new Uint32Array(n).map((_, i) => i)

  // ---- the canvas under the strokes: a bent sheet that fills the gaps
  function sheet(g: Ground & { b?: number[] }, i: number, defines: Record<string, string>) {
    if (!g.b) { const K = .35, w = g.box[3] - g.box[1], low = g.d.slice(0, g.nx); g = { ...g, ny: g.ny + 1, d: [...low.map(d => -d * K), ...g.d], box: [g.box[0], g.box[1] - w / g.ny, g.box[2], g.box[3]] } }   // below the picture the land runs on towards us, into the dark
    const pos = new Float32Array(g.nx * g.ny * 3), ix: number[] = [], [u0, v0, u1, v1] = g.box
    for (let y = 0; y < g.ny; y++) for (let x = 0; x < g.nx; x++) { const k = y * g.nx + x, d = g.d[k]!, u = u0 + (x + .5) / g.nx * (u1 - u0), v = v0 + (y + .5) / g.ny * (v1 - v0); if (d < 0) pos.set([u / .35, (v + (v1 - v0) / g.ny) / .35, -d], k * 3); else pos.set([u, v, d], k * 3); if (x + 1 < g.nx && y + 1 < g.ny) ix.push(k, k + 1, k + g.nx, k + g.nx, k + 1, k + g.nx + 1) }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (g.b) b.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(g.b), 1)); b.setIndex(ix); return skin(b, i, defines)
  }
  function skin(b: THREE.BufferGeometry, i: number, defines: Record<string, string>) {
    b.boundingSphere = wide; const num = (x: number) => ({ value: x }), m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, defines, vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, side: THREE.DoubleSide, uniforms: { ...U, uPaint: { value: blank }, uGuide: { value: blank }, uBack: { value: blank }, uHasBack: num(0), uAspect: num(SCENES[i]!.aspect), uBackBox: { value: new THREE.Vector4(-1, -1, 2, 2) }, uAt: v3(), uShow: num(1), uStill: num(1), uTear: num(-9), uTearK: num(.1), uTurn: num(0), uRiseK: num(0), uDawn: num(1), uVeil: { value: new THREE.Vector4(0, 1, 6, 0) }, uHoleR: num(0), uVig: num(1.1), uFoot: num(2.2), uHole: { value: new THREE.Vector2(...SCENES[i]!.leave.spot) } } })
    const mesh = new THREE.Mesh(b, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false; void gl.compileAsync(mesh, cam, scene).catch(() => {}); scene.add(mesh); return mesh
  }
  /** The painted surface right behind the strokes of a front layer, shaped by the strokes themselves. It closes the small gaps that open between them when the camera leaves the painter's eye */
  function card(s: Strokes, i: number, k: number) {
    const e = .05, a = SCENES[i]!.aspect, nx = Math.ceil(2 * a / e) + 1, ny = Math.ceil(2 / e) + 1, sum = new Float32Array(nx * ny), n = new Float32Array(nx * ny); let some = 0
    for (let j = 0; j < s.n; j++) if (s.K[j * 4] === k && s.K[j * 4 + 1] !== 5) { const x = Math.round((s.P[j * 4]! + a) / e), y = Math.round((s.P[j * 4 + 1]! + 1) / e); if (x >= 0 && y >= 0 && x < nx && y < ny) { sum[y * nx + x]! += s.P[j * 4 + 2]!; n[y * nx + x]!++; some++ } }
    if (some < 40) return null; const d = sum.map((v, c) => n[c]! ? v / n[c]! : 0)
    for (let r = 0; r < 3; r++) { const was = d.slice(); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!was[y * nx + x]) { let t = 0, m = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const X = x + u, Y = y + v, w = X < 0 || Y < 0 || X >= nx || Y >= ny ? 0 : was[Y * nx + X]!; if (w) { t += w; m++ } } if (m) d[y * nx + x] = t / m } }
    const pos = new Float32Array(nx * ny * 3), ix: number[] = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const c = y * nx + x; pos.set([x * e - a, y * e - 1, d[c]! || 1], c * 3); if (x + 1 < nx && y + 1 < ny && d[c] && d[c + 1] && d[c + nx] && d[c + nx + 1]) ix.push(c, c + 1, c + nx, c + nx, c + 1, c + nx + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); return skin(g, i, { CARD: String(k) })
  }
  const own = (m: THREE.Mesh) => (m.material as THREE.RawShaderMaterial).uniforms as Record<string, THREE.IUniform>
  function dress(q: Pic) { for (const m of [q.ground, q.rise, ...q.cards ?? []]) if (m) { const u = own(m); u['uPaint']!.value = q.paint ?? blank; u['uGuide']!.value = q.guide ?? blank; u['uBack']!.value = q.back ?? blank; u['uHasBack']!.value = q.back ? 1 : 0; if (q.box) (u['uBackBox']!.value as THREE.Vector4).set(...q.box) } }

  // ---- loading: strokes, pictures, and the pairing of one painting's strokes with the next
  const strokes = (i: number) => pics[i]!.s1 ??= loadStrokes(`${base}${SCENES[i]!.dir}/strokes${tag}`).then(async s => {
    await idle(); if (gone) return; const q = pics[i]!, g = s.ground; q.K = landing(s, i === HOUSE); if (g) { q.ground = sheet(g, i, {}); q.box = [g.box[0], g.box[1], g.box[2] - g.box[0], g.box[3] - g.box[1]]; if (s.rise) q.rise = sheet(s.rise, i, { RISE: '1' }); await idle(); if (gone) return; q.cards = [1, 2, 3].flatMap(k => (s.rise && k === 1 ? null : card(s, i, k)) ?? []); dress(q) } q.strokes = s
  }).catch(e => { pics[i]!.s1 = undefined; console.warn(String(e)) })
  function pictures(i: number) {
    const q = pics[i]!, get = (f: string) => loadImage(`${base}${SCENES[i]!.dir}/${f}`).catch(() => null)
    return q.s2 ??= (async () => {
      const mine = q.turn = (q.turn ?? 0) + 1
      const [a, g, b] = await Promise.all([get(`paint${tag}.avif`), get('guide.webp'), get(`back${tag}.avif`)]), keep = () => !gone && q.turn === mine
      for (const [k, im] of [['back', b], ['guide', g], ['paint', a]] as const) { await idle(); if (!keep()) return; if (im) { const t = tex(im, k === 'paint', k === 'paint' ? 2 : 1); gl.initTexture(t); q[k] = t } } dress(q); if (!a) q.s2 = undefined
    })()
  }
  function forget(i: number) { const q = pics[i]!; if (!q.s2) return; q.s2 = undefined; q.turn = (q.turn ?? 0) + 1; for (const k of ['paint', 'guide', 'back'] as const) { q[k]?.dispose(); q[k] = undefined } dress(q) }
  function makeLink(L: number) {
    return making[L] ??= (async () => {
      const mine = ++round[L]!, old = () => gone || round[L] !== mine
      const f = from(L); await Promise.all([strokes(L + 1), f >= 0 ? strokes(f) : null]); await idle(); const a = f >= 0 ? pics[f]!.strokes ?? null : null, b = pics[L + 1]!.strokes, K = pics[L + 1]!.K; if (old()) return; if (!b || !K) { making[L] = undefined; return }
      const p = pair(a, b, K, SCENES[L]!.leave.spot, L === 0, L + 1 === HOUSE), mat = material({ STYLE: String(L), ...(a ? {} : { NOA: '1' }) }), ids = rows(p.n), pick = (s: Uint32Array, r: Uint32Array) => ids.map((_, i) => s[r[i]!]!)
      const mk = (r: Uint32Array) => cloud(p.n, { ...(a ? set('a', a, pick(p.A, r)) : {}), ...set('b', b, pick(p.B, r), K), aT: [gather(p.T, 2, r), 2] }, mat)
      await idle(); const A = a ? mk(nearFirst(a.P, p.A)) : undefined; await idle(); const B = mk(nearFirst(b.P, p.B)); await show(B); if (old()) { drop(A); drop(B); mat.dispose(); return } if (A) scene.add(A); links[L] = { a: A, b: B, mat, since: which(now) === L && !links[use(now)] ? -1 : -2, p }; if (L === 0) { drop(solo); solo = null } if (L === HOUSE - 1) drawing()
    })()
  }
  function cutLink(L: number) { const k = links[L]; making[L] = undefined; round[L]!++; if (!k) return; drop(k.a); drop(k.b); k.mat.dispose(); links[L] = undefined; if (L === HOUSE - 1) { drop(lines); lines = null } }
  function drawing() {                                           // the tower's strokes become the lines of the house
    const k = links[HOUSE - 1], b = pics[HOUSE]!.strokes, P = pieces, K = pics[HOUSE]!.K; if (!k || !b || !P || !K) return
    const { p } = k, r = nearFirst(b.P, p.B), pk = rows(p.n).map((_, i) => p.B[r[i]!]!), ck = new Uint8Array(p.n * 2), top = Math.max(1, P.stage.reduce((x, y) => Math.max(x, y), 1)); for (let i = 0; i < p.n; i++) { ck[i * 2] = Math.round(P.stage[r[i]!]! / top * 255); ck[i * 2 + 1] = P.weight[r[i]!]! }
    drop(lines); lines = cloud(p.n, { ...set('b', b, pk, K), aT: [gather(p.T, 2, r), 2], cP: [gather(P.pos, 3, r), 3, true], cV: [gather(P.half, 3, r), 3, true], cK: [ck, 2, true] }, lineMat); void show(lines)
  }
  const getHouse = () => houseLoad ??= o.house ? o.house().then(h => { if (gone) return h.house.dispose(); house = h.house; pieces = h.lines; house.group.visible = false; scene.add(house.group); drawing() }).catch(e => { houseLoad = null; console.warn('house', e) }) : Promise.resolve()
  async function alone() {                                       // the first painting, before the second has arrived
    const a = pics[0]!.strokes; if (!a || links[0] || solo) return; const p = pair(a, null, null, sky.SWIRL, true, false), r = nearFirst(a.P, p.A), pk = rows(a.n).map((_, i) => p.A[r[i]!]!), n4 = a.n * 4, never = new Float32Array(n4).map((_, i) => i % 4 === 0 ? 0 : i % 4 === 3 ? 99 : .01)
    const m = cloud(a.n, { ...set('a', a, pk), aT: [gather(p.T, 2, r), 2], bP: [new Float32Array(n4).fill(1), 4], bS: [new Float32Array(n4).fill(.01), 4], bK: [never, 4], bC: [gather(a.C, 4, pk), 4, true] }, material({ STYLE: '0' })); solo = m; performance.mark('strokes sorted'); await show(m); performance.mark('sky')
  }

  let now = 0, focus = '', turn = 0
  /** The flight that draws this moment. While the right one is still loading, its neighbour holds the painting still, so a fast scroller never sees it vanish */
  function use(tau: number) { const L = which(tau), i = Math.floor(tau); return links[L] || i === HOUSE ? L : L === i && i > 0 && links[i - 1] ? i - 1 : L === i - 1 && i < LAST && links[i] ? i : L }
  /** Load what this moment needs, then what comes next, then let go of the rest */
  async function plan(tau: number) {
    const me = ++turn, L = which(tau), second = tau - L >= WAYS[L]!.swap || from(L) < 0, here = second ? L + 1 : L, there = second ? L : L + 1, on = () => me === turn && !gone
    if (L === 0 && !links[0]) { await strokes(0); await alone() }
    await Promise.all([makeLink(L), pictures(here), Math.floor(tau) === HOUSE ? getHouse() : null]); if (!on()) return
    if (from(L) >= 0 || second === false) await pictures(there); if (!on()) return
    if (L + 1 >= HOUSE - 1 && L <= HOUSE) await getHouse(); if (!on()) return
    if (L < LAST - 1) { await makeLink(L + 1); if (!on()) return; if (second) await pictures(L + 2) } if (!on()) return
    if (L > 0) { await makeLink(L - 1); if (!on()) return; if (!second) await pictures(L - 1) } if (!on()) return
    for (let k = 0; k < N; k++) { if (k < L - (second ? 0 : 1) || k > L + (second ? 2 : 1)) forget(k); if (Math.abs(k - L) > 1 && k < LAST) cutLink(k) }
  }
  function want(tau: number) { now = tau; const L = which(tau), key = `${L}${tau - L >= WAYS[L]!.swap}${Math.floor(tau) === HOUSE}`; if (key === focus) return; focus = key; return plan(tau) }

  let oldName = false                                            // the name is painted over the heading where it stands on the screen, so it can only be measured while the opening is on the screen
  function renderName() {
    oldName = false; drop(name); name = null; if (!o.name || view.w < 2 || gone) return
    const n = paintName(o.name, view, sky.frame(view)); if (!n) return
    const r = nearFirst(n.s.P, rows(n.s.n)), T = new Float32Array(n.s.n * 2), far = new Float32Array(n.s.n * 4).fill(.01); for (let i = 0; i < n.s.n; i++) { T[i * 2] = (i * .61803) % 1; T[i * 2 + 1] = i * 2.399 }
    const g = tex(n.glyphs, true), u = nameMat.uniforms as Record<string, THREE.IUniform>; (u['uGuide']!.value as THREE.Texture).dispose(); u['uGuide']!.value = g; (u['uGlyphBox']!.value as THREE.Vector4).set(...n.box)
    name = cloud(n.s.n, { ...set('a', n.s, r), aT: [T, 2], bP: [far, 4], bS: [far, 4], bK: [new Float32Array(n.s.n * 4).map((_, i) => i % 4 === 0 ? 0 : i % 4 === 3 ? 99 : 0), 4], bC: [gather(n.s.C, 4, r), 4, true] }, nameMat); scene.add(name)
  }

  const point = { x: 0, y: 0 }, m4 = new THREE.Matrix4(); let origin: V3 = [0, 0, 0]
  function shoot(s: Shot) {
    const f = F * s.frame.zoom, n = .05, r = 260; cam.position.set(...s.eye); cam.up.set(Math.sin(s.roll), Math.cos(s.roll), 0); cam.lookAt(...s.look); cam.updateMatrixWorld()
    m4.set(f / view.asp, 0, -s.frame.shift[0], 0, 0, f, -s.frame.shift[1], 0, 0, 0, (r + n) / (n - r), 2 * r * n / (n - r), 0, 0, -1, 0); cam.projectionMatrix.copy(m4); cam.projectionMatrixInverse.copy(m4).invert(); U.uPx.value = 2 / (f * gl.domElement.height)
  }
  function drawAt(tau: number, time: number, opt: { intro?: number; live?: number; spin?: number; sharp?: number; whirl?: number; now?: number } = {}) {
    tau = clamp(tau, 0, N - 1e-5); const i = Math.floor(tau), p = tau - i, sc = SCENES[i]!, L = use(tau), w = WAYS[L]!, rel = tau - L, landed = L < i, leave = SCENES[L]!.leave, hs = i === HOUSE
    if (oldName && i === 0 && p < .45) renderName()
    // where the next painting's world lies, seen from the one we leave: its first camera spot meets our last one
    const start = SCENES[L + 1]!.camera(0, view).eye, OB: V3 = from(L) < 0 ? [0, 0, 0] : add(SCENES[L]!.camera(1, view).eye, start, -1), end = add(OB, start), at: V3 = landed ? OB : [0, 0, 0]; origin = at
    const raw = sc.camera(p, view), shot: Shot = { eye: [...raw.eye], look: [...raw.look], roll: raw.roll, frame: raw.frame }; if (i > 0) shot.frame = mixFrame(OPEN, shot.frame, smooth(.02, .28, p)); if (i > 0 && !hs && i < LAST) shot.frame = mixFrame(shot.frame, OPEN, smooth(.66, .95, p))
    const calm = i === 0 ? 1 - smooth(.06, .30, p) : smooth(0, .05, p) * (hs || i === LAST ? 1 : 1 - smooth(.8, 1, p)), amp = i === 0 ? [.10, .055] : hs ? [.42, .22] : [.26, .14], px = point.x * amp[0]! * calm, py = point.y * amp[1]! * calm
    shot.eye = [shot.eye[0] + px, shot.eye[1] + py, shot.eye[2]]; shot.look = [shot.look[0] + px * .25, shot.look[1] + py * .25, shot.look[2]]; const off = Math.hypot(...shot.eye); shot.eye = add(shot.eye, at); shot.look = add(shot.look, at); shoot(shot)
    const k = links[L]; if (k && k.since === -1 && opt.now) k.since = opt.now; const wake = k && k.since > 0 && opt.now ? clamp((opt.now - k.since) / 1500) : 1, intro = i === 0 ? opt.intro ?? 1 : wake
    const onB = from(L) < 0 || rel >= w.swap, pic = pics[onB ? L + 1 : L]!, spot = leave.spot, E: V3 = [spot[0] * leave.d / F, spot[1] * leave.d / F, -leave.d]
    U.uTau.value = rel; U.uTime.value = time; U.uIntro.value = intro; U.uLive.value = opt.live ?? 1; U.uOB.value.set(...OB); U.uEnd.value.set(...end); U.uMid.value.set(...(L === 0 ? end : mix3(end, shot.eye, .5))); U.uE.value.set(...E); U.uG.value.set(...unit(E)); U.uSpot.value.set(spot[0], spot[1])
    U.uIn.value.set(...w.in); U.uOut.value.set(...w.out); U.uTint.value.set(...w.tint); U.uTwist.value.set(...w.twist); U.uWarm.value.set(...w.warm); U.uFade.value.set(...w.fade); if (L === HOUSE - 1) U.uRise.value.set(1.055, .25, 1); else U.uRise.value.set(0, 0, 0)
    U.uPaint.value = pic.paint ?? blank; U.uGuide.value = pic.guide ?? blank; U.uBack.value = pic.back ?? blank; U.uHasBack.value = pic.back ? 1 : 0; U.uAspect.value = SCENES[onB ? L + 1 : L]!.aspect; U.uPic.value = onB ? 1 : 0; U.uExact.value = (pic.paint && pic.guide ? 1 : 0) * (opt.sharp ?? 1); U.uBackTo.value = !onB && L === 0 ? 1.5 : .5; if (pic.box) U.uBackBox.value.set(...pic.box)
    U.uPass.value = L === 0 && rel < 1 ? sky.passed(rel) : 1; U.uWhirl.value = opt.whirl ?? 0; U.uLean.value = point.x; U.uLight.value.set(-.6 + point.x * .7, .8 + point.y * .4).normalize(); U.uRing.value.set(view.asp / (F * .95), 1 / (F * .95))
    const li = sc.light?.(p, time, point), dark = li ? li.dark * smooth(0, .1, p) * (i === LAST ? 1 : 1 - smooth(.84, .98, p)) : 0; U.uDark.value = dark; if (li && dark > 0) { U.uLamp.value.set(li.at[0] + at[0], li.at[1] + at[1], li.at[2] + at[2], Math.max(.1, li.reach)); U.uLampC.value.set(...li.colour) }
    U.uSwing.value = hs ? tower.angle(p) : 0; U.uThin.value = hs ? tower.thin(p) : 0; U.uFly.value = hs ? tower.fly(p) : 0
    // the next painting as soft light behind the flying paint, so nothing is ever a black hole
    const next = pics[L + 1]!, lit = L === 0 ? smooth(.55, .70, rel) * (1 - smooth(1.02, 1.14, rel)) : smooth(.63, .69, rel) * (1 - smooth(1.12, 1.30, rel)); port.visible = lit > 0 && !!next.paint
    U.uStar.value = L === 0 && port.visible ? .96 * smooth(.55, .63, rel) * (1 - smooth(.68, .86, rel)) : 0
    halo.visible = U.uStar.value > 0; if (halo.visible) { cam.updateMatrixWorld(); far.set(...end).project(cam); haloAt.set(far.x, far.y, 2.5 * F * shot.frame.zoom / Math.max(.5, shot.eye[2] - end[2]), view.asp) }
    U.uVeil.value.set(port.visible ? lit * (wake < 1 ? smooth(0, .5, wake) : 1) : 0, L ? 1e4 : 3.3 + 30 * smooth(.84, .97, rel), mix(6.4, 3.4, L ? smooth(.8, 1.2, rel) : smooth(.62, .97, rel)) - (small ? 1 : 0), L ? 1 : smooth(.74, .94, rel)); if (port.visible) { const u = own(port); u['uPaint']!.value = next.paint; u['uAspect']!.value = SCENES[L + 1]!.aspect }
    // the canvas under the paint
    for (let n = 0; n < N; n++) {
      const q = pics[n]!, g = q.ground, A = n === L && from(L) >= 0, B = n === L + 1; if (!g) continue
      g.visible = !!q.paint && (A ? rel < (L === 0 ? .55 : 1) : B && rel >= w.dawn[0] && !(n === HOUSE && rel > 1.64)); if (q.rise) q.rise.visible = false; q.cards?.forEach(c => { c.visible = false }); if (!g.visible) continue; const u = own(g)
      ;(u['uAt']!.value as THREE.Vector3).set(...(A ? [0, 0, 0] as V3 : OB)); u['uShow']!.value = (n === 0 ? smooth(.55, 1, opt.intro ?? 1) : n === HOUSE ? 1 - smooth(1.525, 1.60, rel) : 1) * (wake < 1 && i > 0 ? smooth(.1, .7, wake) : 1); u['uDawn']!.value = A ? 1 : smooth(w.dawn[0], w.dawn[1], rel); if (A) (u['uVeil']!.value as THREE.Vector4).x = 0; else (u['uVeil']!.value as THREE.Vector4).copy(U.uVeil.value); u['uFoot']!.value = view.tall && n > 0 ? SCENES[n]!.foot ?? .014 : n ? 1 : 2.2
      const vig = SCENES[n]!.vig ?? (SCENES[n]!.aspect < 1 ? .2 : n ? 1.1 : 1.25); u['uVig']!.value = L === 0 && B ? mix(Math.min(.4, vig), vig, smooth(.93, 1.04, rel)) : vig; u['uHoleR']!.value = L === 0 && B && rel < .93 ? 3.2 + 9 * smooth(.85, .93, rel) : 0; u['uStill']!.value = n !== i || (n === HOUSE && p < .3) ? 0 : 1 - (n === 0 ? smooth(.008, .035, off) : smooth(.01, .06, off)); u['uTear']!.value = A ? rel - w.tear[0] : -9; u['uTearK']!.value = w.tear[1]; u['uTurn']!.value = n === 0 && A ? 1.9 * smooth(.16, .62, rel) : 0
      const card = A ? 1 : n === i ? smooth(.27, .33, p) : 0; if (q.cards && card > 0 && !(n === HOUSE && p > .53)) for (const c of q.cards) { c.visible = true; const r = own(c); for (const k of ['uShow', 'uTear', 'uTearK', 'uDawn'] as const) r[k]!.value = u[k]!.value; (r['uAt']!.value as THREE.Vector3).copy(u['uAt']!.value as THREE.Vector3); r['uShow']!.value *= card }
      if (q.rise && hs && p < .60) { q.rise.visible = true; const r = own(q.rise); (r['uAt']!.value as THREE.Vector3).set(...OB); r['uRiseK']!.value = p < .5 ? (p - .185) / .25 * 1.06 : 1.1 - 1.4 * smooth(.525, .60, p) }
    }
    const h = tower.house(view), hat = add(h.at, hs ? OB : [0, 0, 0]), spin = opt.spin ?? tower.SPIN, melt = hs ? tower.melt(p) : 0, drawn = hs && p > .46 && !!lines; U.uHouse.value.set(...hat); U.uHouseK.value.set(h.size, spin, melt)
    links.forEach((q, n) => { if (!q) return; const mine = n === L && !drawn; q.b.visible = mine && (onB || !q.a); if (q.a) q.a.visible = mine && !onB }); if (solo) solo.visible = L === 0; if (lines) lines.visible = drawn && (melt < 1 || !house)
    glow.visible = hs && p > .51; U.uWide.value = 1 - smooth(.62, .78, p); if (glow.visible) glowAt.set((hat[0] - shot.eye[0]) / (shot.eye[2] - hat[2]) * F * shot.frame.zoom / view.asp + shot.frame.shift[0], view.tall ? .42 : .06, smooth(.51, .53, p), view.asp); if (name) name.visible = L === 0 && rel < .45
    if (house) { house.group.visible = hs && p > .70; if (house.group.visible) { house.group.position.set(...hat); house.group.scale.setScalar(h.size); house.set({ lines: tower.drawn(p), build: tower.build(p), solid: tower.solid(p), spin, time }) } }
    gl.render(scene, cam)
  }

  // A graphics driver needs a second or two for a program it has never seen, so the first two start now, beside the downloads and the sorting of the first strokes
  const warm = (m: THREE.Material) => gl.compileAsync(new THREE.Mesh(new THREE.BufferGeometry(), m), cam, scene).catch(() => {}), kept = material({ STYLE: '0' })
  void strokes(0).then(alone)
  const [brush, able] = await Promise.all([loadImage(base + 'brush.webp'), canPaint(gl.getContext() as WebGL2RenderingContext).then(v => { gl.resetState(); return v }), warm(kept).then(() => performance.mark('sky program')), warm(nameMat).then(() => performance.mark('name program'))]); if (!able) { gl.dispose(); throw new Error('this browser cannot open the paintings, so the page stays still') } U.uBrush.value = tex(brush)
  return {
    drawAt, want, view, gl, SPIN: tower.SPIN, scenes: N, house: HOUSE,
    size(w: number, h: number, dpr: number) { if (w < 2 || h < 2) return; const was = view.w + 'x' + view.h; view.w = w; view.h = h; view.asp = w / h; view.tall = view.asp < .9; gl.setPixelRatio(dpr); gl.setSize(w, h, false); if (was !== w + 'x' + h) oldName = true },
    pointer(x: number, y: number) { point.x = x; point.y = y },
    /** where a spot on the screen is on the opening canvas */
    canvasSpot(x: number, y: number): [number, number] { const f = sky.frame(view); return [(x - f.shift[0]) * view.asp / f.zoom, (y - f.shift[1]) / f.zoom] },
    /** press and hold: opens the drawing under the paint. Centre and radius in CSS pixels, radius 0 closes it */
    xray(x: number, y: number, r: number) { const k = gl.getPixelRatio(); U.uXray.value.set(x * k, (view.h - y) * k, r * k, Math.min(90, r * .5) * k + .01) },
    /** where a spot of the painting we are in is on the screen right now, in CSS pixels: canvas position and distance from the painter */
    pin(u: number, v: number, d: number): [number, number] { const q = new THREE.Vector3(origin[0] + u * d / F, origin[1] + v * d / F, origin[2] - d).project(cam); return [(q.x * .5 + .5) * view.w, (.5 - q.y * .5) * view.h] },
    stir, renderName() { oldName = true },
    info: () => ({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, programs: gl.info.programs?.length ?? 0, textures: gl.info.memory.textures, links: links.map(l => l ? 1 : 0).join('') }),
    dispose() { gone = true; links.forEach((_, L) => cutLink(L)); drop(lines); drop(name); drop(solo); house?.dispose(); gl.dispose() },
  }
}
export type Stage = Awaited<ReturnType<typeof createStage>>
export { unit, type V3 }
