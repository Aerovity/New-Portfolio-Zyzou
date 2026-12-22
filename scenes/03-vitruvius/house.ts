/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The real Vitruvius house as a plaster model at dusk. Everything is baked by art/house/build_house.py; this file only shows it.
// One unit is the house's long side. The house stands on y = 0 and turns around x = z = 0. The light is part of the model and turns with it.
import * as THREE from 'three'
import { ask, gunzip } from '@/engine/art'

export interface HouseState {
  /** 0..1 the drawing draws itself, line by line. The lines stay, thinner, on the finished house */ lines: number
  /** 0..1 the house goes up in the 20 stages of the real building */ build: number
  /** 0..1 from glass to plaster */ solid: number
  /** radians */ spin: number
  /** seconds, only used for the fire on the terrace */ time: number
}

interface Part { id: number; at: number; from: number; count: number; hidden: number; move: [number, number, number]; stage: number }
interface Info {
  scale: number; atlas: [number, number]; rooms: number; roomsFrom: number; range: [number, number, number]; vertices: number; indices: number; lines: number; garden: number
  took: number; baseId: number; gardenAt: number; top: [number, number]; rim: [number, number]; second: number[]; bare: [number, number]; parts: Part[]; stageAt: number[]; sun: [number, number, number]; key: [number, number, number]; glows: number[][]; light: string[]
}

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const step = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const settle = (x: number) => 1 - (1 - clamp(x)) ** 3 // quick at first, then slower and slower. It never bounces
const linear = (hex: string, k = 1) => new THREE.Vector3(...([1, 3, 5].map(i => (((parseInt(hex.slice(i, i + 2), 16) / 255 + .055) / 1.055) ** 2.4) * k) as [number, number, number]))

/** The look. Three lights are baked apart, so their colours can be chosen here, and changed while it runs */
export const LIGHT = { sun: linear('#ffc080', 2.0), sky: linear('#5877bd', .64), lamp: linear('#ffa444', 2.25) }

const COMMON = /* glsl */ `
precision highp float; precision highp int;
uniform mat4 modelViewMatrix, projectionMatrix;`
const TONE = /* glsl */ `
precision highp float; precision highp int;
uniform vec3 uSun, uSky, uLamp; uniform vec2 uGlow;                      // uGlow: lamps outside, lamps in the rooms
vec3 tone(vec3 x) { x = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); }   // the result is ready for the screen
const vec3 PLASTER = vec3(.888, .800, .680);`

const HOUSE_VERT = COMMON + /* glsl */ `
in vec4 position; in vec2 uv;                                             // position.w: which part, + 128 inside a room
uniform vec4 uPart[PARTS]; uniform float uScale; uniform vec2 uAtlas; uniform vec4 uSecondA; uniform vec2 uSecondB;
out vec3 vP; out float vA, vY; centroid out vec2 vUv; flat out float vIn; out vec2 vUv2;
void main() {
  float part = floor(position.w * 32767. + .5), inside = step(128., part); vec4 m = uPart[int(part - 128. * inside + .5)];
#ifdef GHOST
  m = vec4(0., 0., 0., 1.);                                               // where the parts will stand: decides which lines are hidden
#endif
  vec3 p = position.xyz * uScale + m.xyz;
  vUv = uv / uAtlas; vIn = inside; vA = m.w; vY = p.y; vUv2 = vec2(dot(p.xz, uSecondA.xy) + uSecondB.x, dot(p.xz, uSecondA.zw) + uSecondB.y);
  vec4 v = modelViewMatrix * vec4(p, 1.); vP = v.xyz; gl_Position = m.w > 0. ? projectionMatrix * v : vec4(2., 2., 2., 1.);
}`

// GROUND: the round base, whose shadow grows with the house. SOFT: parts on the move and the glassy house.
const HOUSE_FRAG = TONE + /* glsl */ `
in vec3 vP; in float vA, vY; centroid in vec2 vUv; flat in float vIn; in vec2 vUv2; out vec4 o;
uniform sampler2D uLight, uGrain; uniform vec3 uRange; uniform vec4 uRooms; uniform float uStage, uSolid, uFade; uniform vec2 uBare;
void main() {
  vec3 l = texture(uLight, vUv).rgb; l *= l;
#ifdef GROUND
  if (uStage < 20.) {                                                     // open ground, then the house, then the garden
    vec3 t = texture(uLight, vUv2).rgb; vec2 k = smoothstep(t.rg * 19. - .6, t.rg * 19. + 1.4, vec2(uStage)); l.r = mix(uBare.x, l.r, k.x); l.g = mix(mix(uBare.y, t.b * t.b, k.y), l.g, smoothstep(13., 14.2, uStage));
  }
  float ice = texture(uGrain, vUv * GRAIN * .62).g; l *= vec3(.98 + .22 * ice, .97 + .35 * ice, .90 + 2.6 * ice);                          // frost on the lawn: it sparkles where the lamps are
#else
  if (uRooms.z > 0. && vUv.y > uRooms.x) { vec3 e = texture(uLight, vUv + vec2(0., uRooms.y)).rgb; l = mix(l, e * e, uRooms.z); }     // rooms before the roof is on
#endif
  l *= uRange * (.94 + .12 * texture(uGrain, vUv * GRAIN).r); vec3 c = PLASTER * (l.r * uSun + l.g * uSky + l.b * uLamp * mix(uGlow.x, uGlow.y, vIn));
#ifdef RIM
  c *= mix(.12, 1., smoothstep(-.044, -.002, vY));                        // the base melts into the dark
#endif
#ifdef SOFT
  if (vY < -.0002 && GROUNDED > 0) discard;                               // walls grow out of the base
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float f = 1. - abs(dot(n, normalize(vP))); f *= f * f;
  vec3 glass = c * .55 + mix(vec3(.010, .018, .060), vec3(.30, .42, .95), f); o = vec4(tone(mix(glass, c, uSolid)), vA * uFade * mix(.20 + .60 * f + .5 * min(1., l.b * vIn), 1., uSolid));
#else
  o = vec4(tone(c), 1.);
#endif
}`
const DEPTH_FRAG = /* glsl */ `precision highp float; in float vY; void main() { if (vY < -.0002 && GROUNDED > 0) discard; }`

// Bushes and boulders are drawn as true balls on small cards: a ray from the eye meets an egg shape.
const GARDEN_VERT = COMMON + /* glsl */ `
in vec2 position; in vec4 at, size, probe, lamp; uniform float uScale, uBuild, uTook; out vec3 vRay; flat out vec3 vEye, vC, vR, vProbe, vLamp; flat out float vG;
void main() {
  float g = clamp((uBuild - at.w) / uTook, 0., 1.); g = 1. - (1. - g) * (1. - g) * (1. - g); vR = size.xyz * uScale * max(g, 1e-4); vC = at.xyz * uScale; vC.y -= vR.y * (1. - g) * .5; vG = g; vProbe = probe.xyz; vLamp = lamp.xyz * 2. - 1.;
  mat4 inv = inverse(modelViewMatrix); vEye = (inv * vec4(0., 0., 0., 1.)).xyz; vec3 d = normalize(vC - vEye), x = normalize(cross(d, vec3(0., 1., 0.))), y = cross(x, d); float r = max(vR.x, max(vR.y, vR.z)) * 1.06;
  vec3 p = vC + (x * position.x + y * position.y) * r; vRay = p - vEye; gl_Position = g > 0. ? projectionMatrix * modelViewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 1.);
}`
const GARDEN_FRAG = TONE + /* glsl */ `
in vec3 vRay; flat in vec3 vEye, vC, vR, vProbe, vLamp; flat in float vG; out vec4 o; uniform mat4 modelViewMatrix, projectionMatrix; uniform vec3 uDir, uKey, uRange; uniform float uSolid, uFade;
void main() {
  vec3 e = (vEye - vC) / vR, d = vRay / vR; float a = dot(d, d), b = dot(e, d), c = dot(e, e) - 1., q = b * b - a * c, w = q / max(fwidth(q), 1e-9); if (w < -.5) discard;
  float t = (-b - sqrt(max(q, 0.))) / a; vec3 n = normalize((e + d * t) / vR), p = vEye + vRay * t; if (p.y < 0.) discard;
  vec4 h = projectionMatrix * modelViewMatrix * vec4(p, 1.); gl_FragDepth = h.z / h.w * .5 + .5;
  vec3 pr = vProbe * vProbe * uRange; float sun = max(0., dot(n, uDir)) * pr.x, sky = pr.y * (.62 + .42 * max(0., dot(n, uKey)) + .22 * n.y), lamp = pr.z * max(.12, 1. + 2.2 * dot(n, vLamp)), low = smoothstep(-.2, 1., p.y / vR.y);
  vec3 col = PLASTER * (sun * uSun + sky * (.55 + .45 * low) * uSky + lamp * uLamp * uGlow.x); float f = 1. - max(0., -dot(n, normalize(vRay))); f *= f * f;
  o = vec4(tone(mix(col * .5 + vec3(.10, .15, .36) * f, col, uSolid)), clamp(w + .5, 0., 1.) * uFade * mix(.25 + .6 * f, 1., uSolid));
}`

const LINE_VERT = COMMON + /* glsl */ `
in vec2 position; in vec4 a, b; uniform float uScale, uLines, uOver, uWidth, uNear; uniform vec2 uView; uniform vec3 uSkip;    // uSkip: lines lighter than x are left out, and those between y and z
out float vS, vW, vI; out vec2 vEnd;
void main() {
  vec2 k = vec2(a.w, b.w); float s = clamp((uLines * 1.30 - k.x) / .30, 0., 1.), size = length(modelViewMatrix[0].xyz); s = 1. - (1. - s) * (1. - s); float keep = smoothstep(uSkip.x - .04, uSkip.x + .02, k.y) * (k.y > uSkip.y && k.y < uSkip.z ? 0. : 1.); if (keep <= 0.) s = 0.; vec3 A = a.xyz * uScale, B = b.xyz * uScale, d = normalize(B - A); float main_ = smoothstep(.72, .95, k.y), over = uOver * main_; A -= d * over; B = mix(A, B + d * over, s);
  vec4 va = modelViewMatrix * vec4(A, 1.), vb = modelViewMatrix * vec4(B, 1.); float mid = length(modelViewMatrix[3].xyz); vec3 e = mix(va.xyz, vb.xyz, position.x); float away = (length(e) - mid) / (.75 * size);
  va.xyz *= 1. - uNear; vb.xyz *= 1. - uNear; vec4 ca = projectionMatrix * va, cb = projectionMatrix * vb; vec2 t = cb.xy / cb.w * uView - ca.xy / ca.w * uView; t = t / max(length(t), 1e-4); vec2 n = vec2(-t.y, t.x);
  float px = min(uView.y, uView.x * 1.3) / 900., w = max(.9, uWidth * px * mix(.75, 1.7, k.y) * mix(1.15, .85, clamp(away * .5 + .5, 0., 1.))); vec4 c = mix(ca, cb, position.x);
  c.xy += (n * position.y * (w + 1.1)) / uView * c.w; gl_Position = s > 0. ? c : vec4(2., 2., 2., 1.);
  vS = position.y * (w + 1.1) * .5; vW = w * .5; vI = keep * mix(.22, 1., k.y) * mix(1.12, .42, clamp(away * .5 + .5, 0., 1.)) * clamp(uWidth * px * mix(.75, 1.7, k.y) / .9, .35, 1.); vEnd = vec2(position.x, over / max(distance(A, B), 1e-4));
}`
const LINE_FRAG = /* glsl */ `
precision highp float; in float vS, vW, vI; in vec2 vEnd; out vec4 o; uniform float uInk; uniform vec3 uCream;
void main() { float e = min(vEnd.x, 1. - vEnd.x), a = clamp(vW + .5 - abs(vS), 0., 1.) * vI * uInk; if (vEnd.y > 0.) a *= mix(.0, 1., clamp(e / vEnd.y, 0., 1.)); o = vec4(uCream, a); }`

// A little haze around each lamp, and one small flame in the bowl on the terrace.
const GLOW_VERT = COMMON + /* glsl */ `
in vec2 position; in vec4 at; in float power; uniform float uGlowAll; out vec2 vQ; flat out float vK, vFire;
void main() {
  vQ = position; vK = abs(power) * uGlowAll; vFire = step(power, 0.); vec4 v = modelViewMatrix * vec4(at.xyz, 1.); float r = at.w * length(modelViewMatrix[0].xyz);
  v.xyz *= 1. - r * .35 / length(v.xyz); v.xy += position * r * mix(vec2(1.), vec2(.8, 1.), vFire) + vec2(0., r * .42 * vFire); gl_Position = projectionMatrix * v;
}`
const GLOW_FRAG = /* glsl */ `
precision highp float; in vec2 vQ; flat in float vK, vFire; uniform float uTime; out vec4 o;
float tongue(float x, float y, float at, float tall, float wide, float t) {                                                               // one tongue of the fire
  float h = clamp(y / tall, 0., 1.); x -= at * (1. - h * .55) + h * (.13 * sin(h * 4.6 - t * 5.3 + at * 17.) + .06 * sin(h * 10. - t * 9.1 + at * 31.));
  float w = wide * (1. - h) * sqrt(h + .10) * 1.9; return smoothstep(w + .015, w * .15, abs(x)) * step(h, .999);
}
void main() {
  float r = 1. - min(1., dot(vQ, vQ)); vec3 c = vec3(1., .62, .24) * r * r * r * vK;
  if (vFire > .5) {
    float t = uTime, y = vQ.y * .5 + .5, f = tongue(vQ.x, y, .04, .74 + .06 * sin(t * 7.7) * sin(t * 3.1), .40, t);
    f = max(f, max(tongue(vQ.x, y, -.30, .46 + .05 * sin(t * 6.1 + 2.), .24, t + 1.7), tongue(vQ.x, y, .33, .53 + .05 * sin(t * 5.3 + 4.), .25, t + 3.1))) * smoothstep(.0, .10, y);
    c = c * .6 + mix(vec3(1., .30, .05), vec3(1., .80, .42), f * (1. - y)) * f * vK * 1.7;
  }
  o = vec4(c, 0.);
}`

/** fetch a gzip file and unpack it */
export const unpack = (url: string) => ask(url, gunzip)

/** columns of 16 bit numbers, stored as differences, low bytes first, then high bytes */
export function columns(b: Uint8Array, at: number, n: number, cols: number, out: Int16Array | Uint16Array) {
  for (let c = 0; c < cols; c++) {
    let v = 0; const lo = at + c * 2 * n, hi = lo + n
    for (let i = 0; i < n; i++) { const z = b[lo + i]! | (b[hi + i]! << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; out[i * cols + c] = v }
  }
  return at + cols * 2 * n
}

/** threes become fours: graphics cards read those directly */
function wide<T extends Int16Array | Uint8Array>(a: T, size: number, last: (i: number) => number): T {
  const n = a.length / size, out = new (a.constructor as new (n: number) => T)(n * (size + 1)); for (let i = 0; i < n; i++) { for (let c = 0; c < size; c++) out[i * (size + 1) + c] = a[i * size + c]!; out[i * (size + 1) + size] = Math.round(last(i)) }
  return out
}

/** a little tile of noise, always the same one. Red: the small unevenness of plaster put on by hand. Green: ice crystals, few and bright */
function plasterGrain(n = 128) {
  const out = new Float32Array(n * n), hash = (x: number, y: number, k: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
  for (const [cells, power] of [[5, .34], [13, .26], [37, .22], [128, .18]] as const) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * cells, v = y / n * cells, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), h = (p: number, q: number) => hash((i + p) % cells, (j + q) % cells, cells)
    out[y * n + x]! += power * ((h(0, 0) * (1 - s) + h(1, 0) * s) * (1 - t) + (h(0, 1) * (1 - s) + h(1, 1) * s) * t)
  }
  const two = new Uint8Array(n * n * 2); for (let i = 0; i < n * n; i++) { two[i * 2] = Math.round(clamp((out[i]! - .5) * 1.5 + .5) * 255); two[i * 2 + 1] = Math.round(clamp((hash(i % n, i / n | 0, 7) - .90) / .10) ** 1.5 * 255) }
  const map = new THREE.DataTexture(two, n, n, THREE.RGFormat, THREE.UnsignedByteType, THREE.UVMapping, THREE.RepeatWrapping, THREE.RepeatWrapping, THREE.LinearFilter, THREE.LinearMipmapLinearFilter)
  map.generateMipmaps = true; map.unpackAlignment = 1; map.needsUpdate = true; return map
}

async function picture(urls: string[]) {
  for (const url of urls) {
    try { return await createImageBitmap(await ask(url, r => r.blob()), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) } catch { /* this browser can't read the format: try the next one */ }
  }
  throw new Error('The light of the house could not be loaded: ' + urls.join(', '))
}

/** `small`: lighter files for phones */
export async function createHouse(base = '/art/03', small = false): Promise<{ group: THREE.Group; set(s: HouseState): void; dispose(): void }> {
  const root = base.replace(/\/$/, ''), tag = small ? '-s' : '', info = await ask(`${root}/house${tag}.json`, r => r.json()) as Info
  const [b, bitmap] = await Promise.all([unpack(`${root}/house${tag}.bin`), picture(info.light.map(f => `${root}/${f}`))])

  // ---- unpack ----
  const nv = info.vertices, ni = info.indices, nl = info.lines, ng = info.garden; let at = 0
  const pos = new Int16Array(nv * 3), uv = new Uint16Array(nv * 2), index = new Uint16Array(ni), ends = new Int16Array(nl * 6), eggs = new Int16Array(ng * 6)
  at = columns(b, at, nv, 3, pos); at = columns(b, at, nv, 2, uv); at = columns(b, at, ni, 1, index); at = columns(b, at, nl, 6, ends); at = columns(b, at, ng, 6, eggs)
  const bytes = (n: number, size: number) => { const out = new Uint8Array(n * size); for (let c = 0; c < size; c++) for (let i = 0; i < n; i++) out[i * size + c] = b[at + c * n + i]!; at += n * size; return out }
  const part = bytes(nv, 1), ink = bytes(nl, 2), probe = bytes(ng, 3), lamp = bytes(ng, 3), start = bytes(ng, 1)

  const grain = plasterGrain(), light = new THREE.Texture(bitmap); light.colorSpace = THREE.NoColorSpace; light.generateMipmaps = false; light.minFilter = light.magFilter = THREE.LinearFilter; light.flipY = false; light.needsUpdate = true

  // ---- three lists of triangles: all of them, those still visible when the house is finished, and the big ones, which are enough to hide lines ----
  const parts = info.parts, lists = (pick: (tri: number) => boolean) => { const out = new Uint16Array(ni), ends = [0]; let n = 0; for (const p of parts) { for (let t = p.from; t < p.from + p.count; t += 3) if (pick(t)) { out[n++] = index[t]!; out[n++] = index[t + 1]!; out[n++] = index[t + 2]! } ends.push(n) } return { list: out.slice(0, n), ends } }
  const big = (t: number) => { const [a, b, c] = [index[t]! * 3, index[t + 1]! * 3, index[t + 2]! * 3], k = info.scale / 32767, d = (i: number, j: number, q: number) => (pos[j + q]! - pos[i + q]!) * k, x = d(a, b, 1) * d(a, c, 2) - d(a, b, 2) * d(a, c, 1), y = d(a, b, 2) * d(a, c, 0) - d(a, b, 0) * d(a, c, 2), z = d(a, b, 0) * d(a, c, 1) - d(a, b, 1) * d(a, c, 0); return x * x + y * y + z * z > 3e-8 }
  let at0 = 0; const last = parts.map(p => p.from + p.count - p.hidden), bulk = lists(big), final = lists(t => { while (t >= parts[at0]!.from + parts[at0]!.count) at0++; return t < last[at0]! })

  // ---- what all shaders share ----
  const PARTS = Math.max(...info.parts.map(p => p.id)) + 1, where = new Float32Array(PARTS * 4), u = {
    uPart: { value: where }, uScale: { value: info.scale }, uAtlas: { value: new THREE.Vector2(info.atlas[0] * 16, info.atlas[1] * 16) }, uLight: { value: light }, uGrain: { value: grain }, uRange: { value: new THREE.Vector3(...info.range) },
    uSecondA: { value: new THREE.Vector4(info.second[0], info.second[1], info.second[2], info.second[3]) }, uSecondB: { value: new THREE.Vector2(info.second[4], info.second[5]) }, uRooms: { value: new THREE.Vector4(info.roomsFrom, info.rooms, 0, 0) },
    uSun: { value: LIGHT.sun }, uSky: { value: LIGHT.sky }, uLamp: { value: LIGHT.lamp }, uGlow: { value: new THREE.Vector2(1, 1) }, uStage: { value: 20 }, uSolid: { value: 1 }, uFade: { value: 1 }, uBare: { value: new THREE.Vector2(...info.bare) },
    uBuild: { value: 1 }, uTook: { value: info.took }, uDir: { value: new THREE.Vector3(...info.sun) }, uKey: { value: new THREE.Vector3(...info.key) }, uView: { value: new THREE.Vector2(1600, 900) }, uLines: { value: 1 }, uOver: { value: 0 }, uWidth: { value: 1 }, uNear: { value: .0022 },
    uCream: { value: new THREE.Vector3(.957, .945, .918) }, uGlowAll: { value: 1 }, uTime: { value: 0 },
  }
  const made: { dispose(): void }[] = [light, grain]
  const material = (name: string, vertexShader: string, fragmentShader: string, more: THREE.ShaderMaterialParameters = {}, extra = {}) => { const m = new THREE.RawShaderMaterial({ name, glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: { ...u, ...extra }, toneMapped: false, ...more }); made.push(m); return m }
  const all = new THREE.Sphere(new THREE.Vector3(), 1), shape = (list = aIndex) => { const g = new THREE.BufferGeometry(); g.boundingSphere = all; g.setAttribute('position', aPos); g.setAttribute('uv', aUv); g.setIndex(list); made.push(g); return g }
  const aPos = new THREE.BufferAttribute(wide(pos, 3, i => part[i]!), 4, true), aUv = new THREE.BufferAttribute(uv, 2), aIndex = new THREE.BufferAttribute(index, 1), aBulk = new THREE.BufferAttribute(bulk.list, 1), aFinal = new THREE.BufferAttribute(final.list, 1)
  const card = (x0: number) => new THREE.BufferAttribute(new Float32Array([x0, -1, 1, -1, 1, 1, x0, 1]), 2), cardIndex = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1)
  const cards = (n: number, x0 = -1) => { const g = new THREE.InstancedBufferGeometry(); g.boundingSphere = all; g.setAttribute('position', card(x0)); g.setIndex(cardIndex); g.instanceCount = n; made.push(g); return g }
  const group = new THREE.Group(), turn = new THREE.Group(); group.name = 'Vitruvius house'; group.add(turn)
  const add = (g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; turn.add(o); return o }

  // ---- the solid house ----
  const D = { PARTS, GROUNDED: 1, GRAIN: `vec2(${(info.atlas[0] / 72).toFixed(3)}, ${(info.atlas[1] / 72).toFixed(3)})` }, still0 = { ...D, GROUNDED: 0 }, blend: THREE.ShaderMaterialParameters = { transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth }
  const ground = material('ground', HOUSE_VERT, HOUSE_FRAG, { defines: { ...D, GROUND: 1 } }), firm = { uSolid: { value: 1 } }, groundSoft = material('ground, fading in', HOUSE_VERT, HOUSE_FRAG, { ...blend, depthWrite: true, defines: { ...still0, GROUND: 1, SOFT: 1 } }, firm)
  const rim = material('rim', HOUSE_VERT, HOUSE_FRAG, { defines: { ...D, RIM: 1 } }), rimSoft = material('rim, fading in', HOUSE_VERT, HOUSE_FRAG, { ...blend, depthWrite: true, defines: { ...still0, RIM: 1, SOFT: 1 } }, firm)
  const plaster = material('plaster', HOUSE_VERT, HOUSE_FRAG, { defines: D }), glassy = material('settling', HOUSE_VERT, HOUSE_FRAG, { ...blend, defines: { ...D, SOFT: 1 } }), depth = material('settling, depth', HOUSE_VERT, DEPTH_FRAG, { transparent: true, colorWrite: false, defines: D })
  const ghostly = material('hidden lines', HOUSE_VERT, DEPTH_FRAG, { transparent: true, colorWrite: false, defines: { ...still0, GHOST: 1 } })
  const top = add(shape(), ground, 0), side = add(shape(), rim, 0), done = add(shape(), plaster, 0), whole_ = add(shape(aFinal), plaster, 0), movingDepth = add(shape(aBulk), depth, 1), moving = add(shape(), glassy, 2), ghost = add(shape(aBulk), ghostly, 3.5)
  top.geometry.setDrawRange(...info.top); side.geometry.setDrawRange(...info.rim)

  // ---- garden ----
  const gg = cards(ng), eggBuffer = new THREE.InstancedInterleavedBuffer(wide(eggs, 3, i => i % 2 ? 0 : start[i >> 1]! * 128.498), 8), four = (a: Uint8Array) => new THREE.InstancedBufferAttribute(wide(a, 3, () => 0), 4, true)
  gg.setAttribute('at', new THREE.InterleavedBufferAttribute(eggBuffer, 4, 0, true)); gg.setAttribute('size', new THREE.InterleavedBufferAttribute(eggBuffer, 4, 4, true)); gg.setAttribute('probe', four(probe)); gg.setAttribute('lamp', four(lamp))
  const garden = add(gg, material('garden', GARDEN_VERT, GARDEN_FRAG, { transparent: true, depthWrite: true }), 3)

  // ---- the drawing: once for what you see, once, fainter, for the lines behind the glass ----
  const lg = cards(nl, 0), endBuffer = new THREE.InstancedInterleavedBuffer(wide(ends, 3, i => ink[i]! * 128.498), 8); lg.setAttribute('a', new THREE.InterleavedBufferAttribute(endBuffer, 4, 0, true)); lg.setAttribute('b', new THREE.InterleavedBufferAttribute(endBuffer, 4, 4, true))
  const inkFront = { uInk: { value: 1 }, uSkip: { value: new THREE.Vector3(0, 9, 9) } }, inkBehind = { uInk: { value: 0 }, uSkip: { value: new THREE.Vector3(0, .38, .48) } }, thin: THREE.ShaderMaterialParameters = { transparent: true, depthWrite: false, side: THREE.DoubleSide }
  const front = add(lg, material('lines', LINE_VERT, LINE_FRAG, thin, inkFront), 5), behind = add(lg, material('lines behind', LINE_VERT, LINE_FRAG, { ...thin, depthFunc: THREE.GreaterDepth }, inkBehind), 4)

  // ---- a little haze around the lamps ----
  const hg = cards(info.glows.length), glowData = new Float32Array(info.glows.flat()), glowBuffer = new THREE.InstancedInterleavedBuffer(glowData, 5); hg.setAttribute('at', new THREE.InterleavedBufferAttribute(glowBuffer, 4, 0)); hg.setAttribute('power', new THREE.InterleavedBufferAttribute(glowBuffer, 1, 4))
  const haze = add(hg, material('haze', GLOW_VERT, GLOW_FRAG, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 6)

  const box = new THREE.Vector4(); for (const o of [front, behind]) o.onBeforeRender = r => { r.getCurrentViewport(box); u.uView.value.set(box.z, box.w) }

  const end = (i: number) => parts[i]!.from + parts[i]!.count, stages = info.stageAt, n = parts.length
  function set(s: HouseState) {
    const build = clamp(s.build), solid = clamp(s.solid), lines = clamp(s.lines); turn.rotation.y = s.spin
    let still = 0, going = 0                                                                        // parts are stored in the order they arrive
    for (let i = 0; i < n; i++) {
      const p = parts[i]!, x = clamp((build - p.at) / info.took), e = settle(x), o = p.id * 4; if (x >= 1 && still === i) still = i + 1; if (x > 0) going = i + 1
      where[o] = p.move[0] * (1 - e); where[o + 1] = p.move[1] * (1 - e); where[o + 2] = p.move[2] * (1 - e); where[o + 3] = x > 0 ? step(0, .55, x) : 0
    }
    let k = 0; while (k < stages.length - 1 && build >= stages[k + 1]!) k++                          // which stage we are in, with a fraction
    u.uStage.value = build >= 1 ? 20 : build <= stages[0]! ? -2 : k + clamp((build - stages[k]!) / ((stages[k + 1] ?? 1) - stages[k]!))
    const stage = u.uStage.value, roof = step(4.6, 7, stage), evening = step(.80, 1, build), whole = solid >= .999
    u.uRooms.value.z = 1 - roof; u.uGlow.value.set(evening, .55 + .45 * roof); u.uBuild.value = build; u.uSolid.value = solid; u.uFade.value = 1
    const floor = step(0, info.parts[0]!.at + .02, build), clear = floor >= 1 && whole; top.visible = side.visible = floor > 0; top.material = clear ? ground : groundSoft; side.material = clear ? rim : rimSoft; top.renderOrder = side.renderOrder = clear ? 0 : 1.5; firm.uSolid.value = Math.max(solid, floor);   // while the walls are glass they are drawn before the disc, so its far edge never shows through them
    where[info.baseId * 4 + 3] = floor
    const first = whole ? still : 0; whole_.visible = whole && still === n; done.visible = whole && still > 0 && still < n; if (done.visible) done.geometry.setDrawRange(0, end(still - 1))   // parts at rest
    moving.visible = movingDepth.visible = going > first; if (moving.visible) { const a = first ? end(first - 1) : 0; moving.geometry.setDrawRange(a, end(going - 1) - a); movingDepth.geometry.setDrawRange(bulk.ends[first]!, bulk.ends[going]! - bulk.ends[first]!) }
    ghost.visible = lines > 0 && still < n; if (ghost.visible) ghost.geometry.setDrawRange(bulk.ends[still]!, bulk.ends[n]! - bulk.ends[still]!)                                       // parts that are only drawn so far
    garden.visible = build > info.gardenAt
    front.visible = lines > 0; behind.visible = lines > 0 && (solid < .98 || build < 1); u.uLines.value = lines; u.uOver.value = .011 * (1 - solid); u.uWidth.value = 1.05 - .35 * solid * build; inkFront.uSkip.value.x = .36 * solid * build; inkFront.uInk.value = .95 - .52 * solid * build; inkBehind.uInk.value = .26 * (1 - solid * build)
    haze.visible = evening > 0; u.uGlowAll.value = evening * (.35 + .65 * solid); u.uTime.value = s.time % 1000
  }
  set({ lines: 1, build: 1, solid: 1, spin: 0, time: 0 })
  return { group, set, dispose() { group.removeFromParent(); for (const m of made) m.dispose(); bitmap.close() } }
}
