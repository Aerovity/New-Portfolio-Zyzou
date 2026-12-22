/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// One program paints everything. A stroke is always somewhere between three places:
//   A  its spot in the painting we are leaving,   T  loose paint,   B  its spot in the next painting.
// STYLE says how loose paint moves: 0 whirlpool, 1 whirlwind that becomes a tower, 2 fog, 3 dust, 4 lances, 5 curtains of light, 6 river, 7 frames, 8 sparks.
// NOA: nothing before T. LINES: C (a piece of a drawing) comes after B.
export const VERT = /* glsl */ `
precision highp float; precision highp int;
in vec2 position; in vec2 aT; in vec4 bP, bS, bK, bC;
#ifdef LINES
in vec3 cP, cV; in vec2 cK;
#endif
#ifndef NOA
in vec4 aP, aS, aK, aC;
#endif
uniform mat4 projectionMatrix, viewMatrix; uniform vec3 cameraPosition;
uniform float uTau, uTime, uF, uIntro, uLive, uPx, uSwing, uThin, uFly, uName, uSwingPivot, uPass, uWhirl, uDark, uLean; uniform vec3 uOB, uE, uG, uEnd, uMid, uHouse, uIn, uRise, uTint, uLampC; uniform vec4 uOut, uLamp; uniform vec2 uRing, uFade, uSpot, uTwist, uWarm; uniform vec4 uStir[4]; uniform vec3 uHouseK;
out vec3 vH, vC, vLit; out vec2 vQ; out float vSide; out float vK, vD, vCut; flat out vec4 vI; flat out vec2 vR;

struct Q { vec3 c, x, y; };                                   // centre, half length, half width
vec3 h3(float n) { return fract(sin(vec3(n, n + 17.13, n + 41.7)) * vec3(43758.5453, 22578.1459, 19642.349)); }
Q place(vec4 P, vec4 S) {                                     // a stroke lying on the painting's surface, seen from the painter's eye
  vec2 R = vec2(cos(P.w), sin(P.w)), N = vec2(-R.y, R.x); float s = P.z / uF;
  return Q(vec3(P.xy * s, -P.z), vec3((R * S.x + P.xy * S.z) * s, -P.z * S.z), vec3((N * S.y + P.xy * S.w) * s, -P.z * S.w));
}
vec3 bez(float t) { vec3 a = uE, b = uE + uG * 9., c = uEnd + vec3(0., 0., 9.), d = uEnd; float m = 1. - t; return m * m * m * a + 3. * m * m * t * b + 3. * m * t * t * c + t * t * t * d; }
const float SPIN = 7.;
vec3 whirl(float turn, vec3 r, float level, out vec3 bend) {   // the tower's paint waits in a whirlwind over the building site: angle, radius, height. The lowest floors hang at its foot
  float h = pow(level, .8), a = h * 4.2 - uTau * 5. + uTime * .22; bend = vec3(sin(a), 0., cos(a) * .7) * (1.15 - .75 * h);
  return vec3(turn + .10 * sin(uTime * .45 + r.x * 6.28), .32 + (11.4 * pow(h, 1.55) + .30) * (.62 + .76 * r.z), mix(-2.7, 7.3, h) + (r.x - .5) * (.7 + 1.6 * h));
}
Q ring(vec2 T, vec3 r, bool low, float spin) {                // paint waiting around the edge of the view
  float ang = low ? -1.5708 + (fract(T.y * .159155) - .5) * 2.6 : T.y + uTime * (.10 + .10 * r.x) + spin, z = 2.6 + 4.6 * r.z; vec2 cs = vec2(cos(ang), sin(ang)); vec3 x = normalize(vec3(-cs.y * uRing.x, cs.x * uRing.y, 0.) + (r - .5) * .5);
  return Q(uMid + vec3(cs * uRing * z * (1.02 + .85 * r.x * r.x), -z), x * .20 * (.45 + r.y), normalize(cross(vec3(0., 0., 1.), x)) * .030 * (.5 + r.x));
}
#if STYLE == 0
Q tunnel(vec2 T, vec3 r, bool low, out vec2 seen) {           // the inside of the whirlpool, from the painted sky to the next painter's eye
  float s = clamp(T.x + (r.y - .5) * .05, 0., 1.), t = min(s / .9, 1.), pass = uPass - t, late = smoothstep(.80, 1.02, uTau); seen = vec2(1., late);
  vec3 c = bez(t), d = normalize(bez(min(t + .02, 1.02)) - bez(t - .02)), up = normalize(cross(vec3(1., 0., 0.), d));
  float ang = T.y + 5.5 * s + uTime * (.10 + .10 * r.x) + uTau * 3.4 * (1. - late * .6), rad = (2.5 + 7.5 * exp(-t * 10.) + .8 * smoothstep(.75, 1., t)) * (1. + (r.z - .5) * .34);
  vec2 cs = vec2(cos(ang), sin(ang)); vec3 out_ = vec3(1., 0., 0.) * cs.x + up * cs.y, side = vec3(1., 0., 0.) * -cs.y + up * cs.x, p = c + out_ * rad, along = normalize(d * (.55 + .5 * r.x) + side * .75);
  Q e = ring(T, r, low, 5.5 * s + uTau * 3.4 * (1. - late * .6)); vec3 rside = normalize(e.x), go = normalize(e.c - p + 1e-4); if (dot(go, along) < 0.) go = -go; along = normalize(mix(along, go, min(late * (1. - late) * 6., 1.)));
  p = mix(p, e.c, late); along = normalize(mix(along, dot(rside, along) < 0. ? -rside : rside, late * late)); out_ = normalize(mix(out_, vec3(0., 0., 1.), late * .85));
  return Q(p, along * mix(.30, .20, late) * (.45 + r.y), normalize(cross(out_, along)) * mix(.046, .030, late) * (.5 + r.x));
}
#elif STYLE > 1
Q drift(vec2 T, vec3 r) {                                     // where loose paint waits, which way it points, how long and wide it is. Seen from uMid, looking along -z
  float a = fract(T.y * .1591549), t = uTime, z = 1.8 + 11. * r.z * r.z + 1.2 * r.x; vec2 w = uRing * (z + 2.) * 1.2, k = vec2(.3, .04); vec3 p, d;
#if STYLE == 2                                                // fog: level banks sliding past each other
  float bank = floor(T.x * 6.999), h = fract(T.x * 6.999), way_ = mod(bank, 2.) < 1. ? 1. : -1.; a = fract(a + bank * .37 + way_ * t * (.006 + .010 * fract(bank * .61))); float x = a * 2. - 1., g = x * 4. + bank * 2.1 + t * .25;
  p = vec3(x * w.x, (-1. + 1.75 * (bank + 1.3 * h) / 7. + .10 * sin(g)) * w.y, -z); d = vec3(w.x, .40 * cos(g) * w.y, 0.); k = vec2(.62, .072);
#elif STYLE == 3                                              // dust: a gust up the slope
  a = fract(a - t * (.030 + .040 * r.x)); float x = a * 2. - 1., g = x * 3.1 + r.y * 6.28 + t * .7; w = uRing * (z + 4.) * 1.25;
  p = vec3(x * w.x, (T.x * 2.3 - 1.25 - .34 * x + .15 * sin(g)) * w.y, -z); d = vec3(-w.x, (.34 - .46 * cos(g)) * w.y, 0.); k = vec2(.30, .032);
#elif STYLE == 4                                              // lances standing in the dark
  float l = floor(a * 71.99), zz = 3.2 + 10. * fract(l * .377), lean = (fract(l * .713) - .5) * .5, s = (T.x * 2. - 1.) * 1.5 + .04 * sin(t * .4 + l); w = uRing * (zz + 2.) * 1.15;
  p = vec3(((fract(l * .618) * 2. - 1.) + lean * s * .5) * w.x + (r.x - .5) * .010 * zz, s * w.y, -zz + (r.y - .5) * .1); d = vec3(lean * .5 * w.x, w.y, 0.); k = vec2(.42, .024 + .018 * r.y);
#elif STYLE == 5                                              // curtains of light
  float c = floor(r.z * 3.999), x = a * 2. - 1., zz = 4.2 + 3. * c + 1.3 * sin(x * 3.3 + c * 1.9 + t * .22) + .45 * sin(x * 9. + t * .35 + c); w = uRing * (zz + 3.) * 1.25; float top = .95 + .35 * sin(x * 5. + c * 2.4 + t * .3);
  p = vec3((x + .05 * sin(x * 14. + t * .5 + c)) * w.x, (-.75 + 1.6 * T.x * top) * w.y, -zz); d = vec3(.12 * sin(x * 7. + t * .3 + c) + uLean * .2, 1., 0.); k = vec2(.60, .028);
#elif STYLE == 6                                              // a river, with leaves in the air over it
  float zz = 1.6 + 17. * fract(T.x + a * .13 + t * (.010 + .012 * r.x)), bow = 2.4 * smoothstep(1., 9., zz); bool leaf = r.y > .74;
  p = leaf ? vec3((a * 2. - 1.) * (3. + zz * .9), -1. + pow(r.x, 1.6) * (1.2 + .42 * zz) + .2 * sin(t * .8 + a * 40.), -zz) : vec3(bow * sin(zz * .34 + t * .12) + (a * 2. - 1.) * (1.5 + .20 * zz), -1.12 + .07 * sin(zz * 2. + a * 20. + t), -zz);
  d = leaf ? vec3(cos(a * 40. + t), sin(t * .9 + a * 30.), -.6) : vec3(bow * .34 * cos(zz * .34 + t * .12), 0., -1.); k = leaf ? vec2(.10, .036) : vec2(.44, .052);
#elif STYLE == 7                                              // paintings hanging in the dark, turning slowly
  float f = floor(T.x * 13.99), zz = 5. + 8. * fract(f * .377), sw = .34 * sin(t * .3 + f), cs = cos(sw), sn = sin(sw), ro = f * 2.4, rd = .30 + .78 * sqrt(fract(f * .618)); vec2 half_ = vec2(.15 + .08 * fract(f * .83), .12 + .07 * fract(f * .47)) * zz, m, e;
  if (r.z < .5) { float u = a * 3.9999, q = fract(u) * 2. - 1., o = 1. + r.x * .20; int n = int(u); m = n == 0 ? vec2(q, 1.) : n == 1 ? vec2(1., -q) : n == 2 ? vec2(-q, -1.) : vec2(-1., q); e = n == 0 || n == 2 ? vec2(1., 0.) : vec2(0., 1.); m *= o; k = vec2(.14, .038); } else { m = vec2(a * 2. - 1., r.y * 2. - 1.) * .90; e = vec2(-m.y, m.x) + .15; k = vec2(.12, .032); }
  p = vec3(cos(ro) * rd * uRing.x * zz * 1.05, sin(ro) * rd * uRing.y * zz * .95 + .08 * sin(t * .4 + f * 2.), -zz) + vec3(m.x * half_.x * cs, m.y * half_.y, m.x * half_.x * sn); d = vec3(e.x * cs, e.y, e.x * sn);
#else                                                         // sparks rising from a fire and spreading into a sky
  float h = fract(T.x * 1.7 + r.x * .3 + t * (.014 + .020 * r.x)), g = h * 7. + r.y * 6.28 + t * .6, x = a * 2. - 1., zz = 4.2 + 5. * r.z; x *= .35 + .95 * abs(x);
  p = vec3((x * (.24 + 1.7 * h * h) + .10 * sin(g)) * uRing.x * (zz + 1.5), (-1.25 + 2.7 * h) * uRing.y * (zz + 1.5), -zz); d = vec3((x * 3.4 * h + .70 * cos(g)) * uRing.x, 2.7 * uRing.y, 0.); k = vec2(.13, .024);
#endif
  d = normalize(d); return Q(uMid + p, d * k.x * (.45 + r.y), normalize(cross(vec3(0., 0., 1.), d) + 1e-5) * k.y * (.5 + r.x));
}
#endif
vec3 way(float e, vec2 from, vec2 to, float turn, vec2 deep, float lead, vec3 e1, vec3 e2, vec3 o, vec3 g) { float f = from.y + to.y * e + turn * sin(e * 3.14159265), r = mix(from.x, to.x, e); return o + e1 * cos(f) * r + e2 * sin(f) * r + g * mix(deep.x, deep.y, pow(e, lead)); }
Q ride(Q a, Q b, float k, float e, vec3 c, vec3 go) {          // in flight every stroke points where it is going, gets longer and thinner, and half faces us
  float la = length(a.x), lb = length(b.x), wa = length(a.y), wb = length(b.y), fly = smoothstep(0., .16, k) * (1. - smoothstep(.72, 1., k)); vec3 xa = a.x / la, xb = b.x / lb, ya = a.y / wa, yb = b.y / wb; if (dot(xa, xb) < 0.) xb = -xb; if (dot(ya, yb) < 0.) yb = -yb;
  vec3 x = normalize(mix(xa, xb, e) + 1e-5), y = normalize(mix(ya, yb, e) + 1e-5); go = normalize(go + 1e-6); if (dot(go, x) < 0.) go = -go; x = normalize(mix(x, go, fly * .92));
  vec3 face = normalize(cross(x, c - cameraPosition) + 1e-5); if (dot(face, y) < 0.) face = -face; y = normalize(mix(y, face, fly * .7)); return Q(c, x * mix(la, lb, e) * (1. + .9 * fly), y * mix(wa, wb, e) * (1. - .42 * fly));
}
Q blend(Q a, Q b, float k, vec3 o, vec3 g, float turn, float lead) {   // travel around an axis, never straight through the viewer
  if (k <= 0.) return a; if (k >= 1.) return b;
  vec3 e1 = vec3(1., 0., 0.), e2 = normalize(cross(e1, g)), pa = a.c - o, pb = b.c - o; vec2 qa = vec2(dot(pa, e1), dot(pa, e2)), qb = vec2(dot(pb, e1), dot(pb, e2)), deep = vec2(dot(pa, g), dot(pb, g));
  float fa = atan(qa.y, qa.x), fb = atan(qb.y, qb.x), df = mod(fb - fa + 3.14159265, 6.2831853) - 3.14159265, e = k * k * (3. - 2. * k); vec2 from = vec2(length(qa), fa), to = vec2(length(qb), df);
  return ride(a, b, k, e, way(e, from, to, turn, deep, lead, e1, e2, o, g), way(min(e + .02, 1.), from, to, turn, deep, lead, e1, e2, o, g) - way(max(e - .02, 0.), from, to, turn, deep, lead, e1, e2, o, g));
}
vec3 wound(float e, vec3 a, vec3 b) { vec3 q = mix(a, b, e); return vec3(cos(q.x) * q.y, q.z, sin(q.x) * q.y); }
Q pour(Q a, Q b, float k, vec3 w, float start, vec3 o, vec3 bend) {         // out of the whirlwind and round the tower, always the same way round, down to its place in the wall
  if (k <= 0.) return a; if (k >= 1.) return b;
  vec3 q = b.c - o, to = vec3(start + mod(atan(q.z, q.x) - start, 6.2831853), length(q.xz), q.y); float e = k * k * (3. - 2. * k); return ride(a, b, k, e, o + bend * (1. - e) + wound(e, w, to), wound(min(e + .02, 1.), w, to) - wound(max(e - .02, 0.), w, to));
}
vec2 stirred(vec2 uv, inout float turn, float much) {
  for (int i = 0; i < 4; i++) { vec2 e = uv - uStir[i].xy; float g = exp(-dot(e, e) / (uStir[i].z * uStir[i].z)) * much, a = uStir[i].w * g, s = sin(a), c = cos(a); uv = uStir[i].xy + vec2(c * e.x - s * e.y, s * e.x + c * e.y); turn += a; }
  return uv;
}
Q alive(inout vec4 P, vec4 S, vec4 K, vec3 r, out float shine, out float wet) {   // a painting that never quite holds still
  shine = 1.; float grow = 1., turn = 0.; P.z *= 1. + (r.z - .5) * .005;
  if (K.y == 1. || K.y == 2.) { float ph = fract(uTime * (.055 + .035 * r.x) + r.y); grow = mix(1., smoothstep(0., .25, ph) * (1. - smoothstep(.75, 1., ph)), uLive); P.xy += vec2(cos(P.w), sin(P.w)) * (ph - .5) * .075 * K.z * uLive; if (K.y == 2.) shine = 1. + .10 * uLive * sin(uTime * 1.3 + P.x * 9. + P.y * 5.); }
  if (K.y == 3.) { float w = sin(uTime * .8 + P.y * 4.2) * .65 + sin(uTime * 1.55 + P.y * 10. + P.x * 8.) * .35; P.x += w * K.z * .016 * uLive; }
  if (K.y == 4.) shine = 1. + uLive * .30 * (sin(uTime * (2.1 + r.x * 2.) + r.y * 40.) * sin(uTime * 3.7 + r.z * 40.));
  if (K.y == 6.) { float ph = fract(uTime * (.55 + .5 * r.x) + r.y); grow = mix(1., .55 + .9 * sin(ph * 3.14159), uLive); P.y += (ph - .35) * .05 * K.z * uLive; P.x += .010 * sin(uTime * 5. + r.z * 20.) * K.z * uLive; shine = 1. + uLive * .30 * sin(uTime * (6. + 5. * r.x) + r.y * 40.); }
  if (K.y == 7.) { float g = P.x * 5. + uTime * .30, wave = sin(g) * .6 + sin(g * 2.3 + 1.7 + uTime * .17) * .4; P.x += (.020 * wave + uLean * .05 * max(P.y, 0.)) * K.z * uLive; P.y += .012 * sin(g * 1.7 + uTime * .4) * K.z * uLive; shine = 1. + uLive * K.z * .40 * (.5 * sin(P.x * 11. - uTime * .9 + r.x) + .5 * sin(P.x * 4.3 + uTime * .55)); }
  P.xy = stirred(P.xy, turn, K.x == 0. ? 1. : .35); P.w += turn; S.xy *= grow;
  float fine = 1. - clamp(log2(max(S.x, .004) / .010) * .24, 0., 1.), late = .30 * min(length(P.xy - uSpot) / 1.7, 1.) + .34 * fine + .12 * r.x + .06 * step(.5, K.x);
  float g = uName > .5 ? clamp(uIntro * 3.2 - 1.75 - r.x * .22 - (P.x + 1.3) * .30, 0., 1.) : clamp((uIntro - late) / .16, 0., 1.); wet = 1. - smoothstep(.55, 1., g); g = 1. - (1. - g) * (1. - g);
  P.xy -= vec2(cos(P.w), sin(P.w)) * S.x * (1. - g); S.x *= max(g, .001); S.y *= smoothstep(0., .12, g) * mix(.72, 1., g);
  return place(P, S);
}

void main() {
  vec3 r = h3(aT.x * 911.7 + 3.1), r2 = h3(aT.x * 377.9 + 9.7); vec2 q = position; Q s; vec3 col; float loose, shine = 1., pic = 0., layer, dark = 0., cutout = 0.; vec4 P0, S0;
  float bLayer = bK.x, kOut = 1., kIn; bool built = uRise.z > .5 && bLayer == 1.; vec2 seen = vec2(1., 0.); vec3 bend = vec3(0.), w = vec3(0.); float turn0 = aT.y + uWhirl; Q t;
#if STYLE == 0
  t = tunnel(aT, r, bLayer > .5, seen);
#elif STYLE == 1
  if (built) { w = whirl(turn0 + SPIN * uTau, r, bK.w, bend); vec3 x = normalize(vec3(-sin(w.x), -.16 + (r.y - .5) * .3, cos(w.x))); t = Q(uOB + bend + vec3(cos(w.x) * w.y, w.z, sin(w.x) * w.y - uSwingPivot), x * .28 * (.45 + r.y), normalize(cross(vec3(0., 0., 1.), x) + 1e-5) * .045 * (.5 + r.x)); } else t = ring(aT, r, bLayer > .5, uTau * 1.4);
#else
  t = drift(aT, r);
#endif
  vec4 Pb = bP; float sh2, wetA = 0., wetB; Q b = alive(Pb, bS, bK, r, sh2, wetB);
  if (bLayer == 0. && uSwing != 0.) { float far = smoothstep(18., 60., bP.z) * .72 * uSwing, cs = cos(far), sn = sin(far); mat3 m = mat3(cs, 0., -sn, 0., 1., 0., sn, 0., cs); vec3 pv = vec3(0., 0., -uSwingPivot); b.c = m * (b.c - pv) + pv; b.x = m * b.x; b.y = m * b.y; }   // distant land follows the viewer a little
  b.c += uOB; float arrive = built ? uRise.x + bK.w * uRise.y + r.x * .012 : uIn.x + uIn.y * bK.w + r.x * .04, took = built ? .125 : uIn.z;
#ifdef NOA
  Q a = t; vec3 ca = bC.rgb;
#else
  vec2 off = aP.xy - uSpot; vec4 Pa = aP; float took0 = uOut.w;
#if STYLE == 0
  float out0 = aK.x == 0. ? .315 + .125 * length(off) + r.y * .035 : aK.x == 3. ? .30 + r.y * .10 : .36 + r.y * .12; if (uName > .5) out0 = .03 + .11 * r.y + .03 * r.x;
  float spin = 1.9 * smoothstep(.16, .62, uTau) * exp(-dot(off, off) / .22) * step(aK.x, .5), cs0 = cos(-spin), sn0 = sin(-spin); Pa.xy = uSpot + vec2(cs0 * off.x - sn0 * off.y, sn0 * off.x + cs0 * off.y); Pa.w -= spin;
#else
  float out0 = uOut.x + uOut.y * min(length(off), 2.4) + r.y * uOut.z; arrive = max(arrive, out0 + took0);
#endif
  kOut = clamp((uTau - out0) / took0, 0., 1.); Q a = alive(Pa, aS, aK, r, shine, wetA); vec3 ca = aC.rgb;
#endif
  kIn = clamp((uTau - arrive) / took, 0., 1.);
  if (kIn > 0.) { if (built) s = pour(t, b, kIn, w, turn0 + SPIN * arrive, uOB - vec3(0., 0., uSwingPivot), bend); else s = blend(t, b, kIn, uOB, vec3(0., 0., -1.), uTwist.y * (1. - (r.x - .5)), 1.35); loose = 1. - smoothstep(.72, 1., kIn); pic = 1.; layer = bLayer; shine = mix(1., sh2, step(1., kIn)); P0 = bP; S0 = bS; dark = bK.y == 5. ? bK.z : 0.; }
  else { s = blend(a, t, kOut, uE, uG, uTwist.x - .3 * r.x * sign(-uTwist.x), 1.9); loose = smoothstep(0., .22, kOut);
#ifdef NOA
    layer = 0.; P0 = bP; S0 = bS;
#else
    layer = aK.x; P0 = aP; S0 = aS; dark = aK.y == 5. ? aK.z : 0.;
#endif
  }
  float deep = 1. - smoothstep(.12, .34, dot(ca, vec3(.3, .59, .11))); ca = mix(ca, uTint * (.65 + .75 * r2.x), deep * .8 * smoothstep(.0, .35, kOut) * (1. - uName));
  float warm = smoothstep(.10, .80, aT.x * .75 + (uTau - uWarm.x) * uWarm.y + (r2.y - .5) * .5), pick = r2.z; vec3 tun = mix(ca, bC.rgb, warm); tun = mix(tun, mix(vec3(.96, .80, .38), vec3(.97, .90, .72), warm), step(.93, pick) * .8);
  col = kIn > 0. ? mix(tun, bC.rgb, smoothstep(.2, .85, kIn)) : mix(ca, tun, smoothstep(0., .55, kOut));
  vec2 S1 = S0.xy;
#ifdef LINES
  if (uThin > 0.) {                                          // the paint thins to a drawing, then the lines fly off and become the house
    float cs = cos(uHouseK.y), sn = sin(uHouseK.y); mat3 m = mat3(cs, 0., -sn, 0., 1., 0., sn, 0., cs); vec3 cc = uHouse + m * cP * uHouseK.x, cx = m * cV * (.05 * uHouseK.x); float th = clamp(uThin * 1.6 - r.x * .6, 0., 1.), wpx = uPx * distance(s.c, cameraPosition), kf = clamp(uFly * 2.05 - (.80 * cK.x + .25 * r.z), 0., 1.);
    s.y = normalize(s.y) * mix(length(s.y), wpx * (.55 + .45 * r.y) * mix(bLayer == 1. ? 1.7 : .9, 1., smoothstep(0., .6, kf)), smoothstep(0., 1., th)); s.x *= mix(1., .62, th);
    vec3 cy = normalize(cross(cx, uHouse + m * cP * uHouseK.x - cameraPosition) + 1e-6) * uPx * distance(cc, cameraPosition) * mix(.45, .95, cK.y);
    s = blend(s, Q(cc, cx, cy), kf, vec3(uHouse.xy, 0.) , vec3(0., 0., -1.), 1.1 * (r.x - .3), 1.); loose = max(loose, th); vec3 ink = mix(vec3(.957, .945, .918), vec3(.76, .79, .90), r.y * .5) * mix(bLayer == 1. ? 1. : .34, 1., smoothstep(0., .6, kf));
    col = mix(col, ink, smoothstep(.42, 1., th)); s.y *= 1. - uHouseK.z; layer = mix(layer, 0., step(.02, th)); cutout = th; dark *= 1. - th;       // the tower is drawn in chalk, what is around it stays faint
  }
#endif
  float dist = distance(s.c, cameraPosition), len = length(s.x), size = mix(min(1., (dark > 0. ? .16 : .42) * dist / len), min(1., .17 * dist / len), loose) * mix(1., smoothstep(.25, .9, dist), loose);
  size *= mix(seen.x, 1., kIn); if (dark > 0.) size *= 1. - smoothstep(.35, 1., dark) * r.y * .9;
#ifndef NOA
#if STYLE == 0
  if (aK.x > .5 && uName < .5 && kIn <= 0.) size *= max(1. - smoothstep(0., .10, kOut), smoothstep(.70, 1., kOut));
#else
  if (aK.y == 5. && kIn <= 0.) size *= smoothstep(0., .2, kOut);
#endif
#endif
  if (uName > .5) size *= 1. - smoothstep(.55, .95, kOut);
  if (bK.y == 5. && kIn > 0.) size *= 1. - smoothstep(.7, 1., kIn) * (1. - smoothstep(0., .25, cutout));                 // beyond the frame the canvas itself carries on
  float away = kIn > 0. ? smoothstep(4., 20., dist) : 0.;                       // paint that is far off is fine as dust
  s.x *= size * mix(1., min(1., (uName > .5 ? .055 : kIn > 0. ? mix(.036, .014, away) : .10) * dist / max(len * size, 1e-4)), loose); s.y *= size * mix(1., min(1., (uName > .5 ? .0085 : kIn > 0. ? mix(.0056, .0034, away) : .0135) * dist / max(length(s.y) * size, 1e-5)), loose); vec3 p = s.c + s.x * q.x + s.y * q.y; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  Q h = place(P0, S0); vH = h.c + h.x * q.x + h.y * q.y; vQ = q; vK = uName > .5 ? smoothstep(.05, .45, kOut) : max(loose, wetA); vD = dist; vCut = cutout; vI = vec4(floor(r2.y * 7.99), layer, pic, r.x); vec3 vx = mat3(viewMatrix) * s.x; vR = normalize(vx.xy + 1e-5);
  float fog = smoothstep(uFade.x, uFade.y, dist) * loose * (1. - cutout) * (1. - max(seen.y, smoothstep(0., .25, kIn))); vC = mix(col * shine * (1. + (r - .5) * .07), vec3(.043, .039, .051), max(fog * .85, dark * dark * .8 * (1. - loose)));
  vSide = dark; vLit = uDark <= 0. ? vec3(1.) : mix(vec3(1.), vec3(.05, .055, .08) + uLampC * exp(-pow(distance(s.c, uLamp.xyz) / uLamp.w, 2.)), uDark);
}`

// Press and hold: the drawing under the paint. Pencil is where the picture is darker than its own blur
// The next painting as soft light behind the flying paint: it fills the end of the whirlpool, whatever the shape of the screen, and comes into focus on the way there.
// Beyond the picture only its colours go on, and below it the dark
const VEIL = /* glsl */ `
uniform vec4 uVeil;      // how strong, how wide the opening is, how blurred, how much it already stands where it will hang
uniform float uStar;     // a warm light at the far end of the first whirlpool, before the next painting shows in it
vec3 veil(vec3 v, sampler2D pic, float aspect, vec3 eye, vec3 end, float f) {
  const vec3 night = vec3(.043, .039, .051); if (uVeil.x <= 0.) return night;
  vec2 h = eye.xy + v.xy * ((end.z - eye.z) / v.z) - end.xy, s = mix(h * .30, v.xy / -v.z * f, uVeil.w), st = vec2(s.x / aspect, s.y) * .5 + .5; float low = max(-1. - s.y, 0.), off = max(max(abs(s.x) - aspect, s.y - 1.), low), lod = uVeil.z + 3. * smoothstep(0., .22, off), px = exp2(lod) / float(textureSize(pic, 0).y); vec3 c = vec3(0.);
  for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 12.) * 1.5; vec2 t = st + vec2(cos(a) / aspect, sin(a)) * r * px; c += textureLod(pic, 1. - abs(1. - mod(t, 2.)), lod).rgb; }
  vec3 o = mix(night, c / 12., uVeil.x * (1. - smoothstep(uVeil.y * .55, uVeil.y, length(h))) * (1. - smoothstep(-.12, .34, -1. - s.y))); float k = dot(h, h); return mix(o, mix(vec3(1., .87, .56), vec3(1., .98, .90), exp(-k * .45)), uStar * exp(-k * .035));
}`
const UNDER = /* glsl */ `
uniform vec4 uXray;                                          // centre, radius and soft edge in pixels. Radius 0 is closed
float under() { return uXray.z <= 0. ? 0. : 1. - smoothstep(uXray.z - uXray.w, uXray.z, length(gl_FragCoord.xy - uXray.xy)); }
vec3 pencil(vec2 st, float seen) {
  const vec3 w = vec3(.3, .59, .11); float l = dot(texture(uPaint, st).rgb, w), b = dot(textureLod(uPaint, st, 4.6).rgb, w), line = 1. - smoothstep(.40, .96, l / (b + .03)), shade = (1. - smoothstep(.10, .52, b)) * .34;
  return mix(vec3(.925, .885, .800), vec3(.200, .145, .125), clamp(max(line, shade) * seen, 0., 1.) * .92);
}`

export const FRAG = /* glsl */ `
precision highp float;
in vec3 vH, vC, vLit; in vec2 vQ; in float vSide; in float vK, vD, vCut; flat in vec4 vI; flat in vec2 vR; out vec4 o;
uniform sampler2D uBrush, uPaint, uGuide, uBack; uniform float uExact, uRelief, uF, uAspect, uPic, uHasBack, uName, uBackTo; uniform vec2 uLight; uniform vec4 uGlyphBox, uBackBox;${UNDER}
void main() {
  vec4 b = texture(uBrush, vec2(vQ.x * .5 + .5, (vI.x + clamp(vQ.y * .5 + .5, .03, .97)) / 8.));
  vec2 uv = vH.xy * uF / -vH.z, st = vec2(uv.x / uAspect, uv.y) * .5 + .5; float a = clamp((b.a - .5) / max(fwidth(b.a), 1e-3) + .5, 0., 1.);
  a = mix(a, 1. - smoothstep(.75, 1., abs(vQ.x)), vCut);
  vec3 g = texture(uGuide, uName > .5 ? (uv - uGlyphBox.xy) / uGlyphBox.zw : st).rgb; float still = (1. - smoothstep(.0, .5, vK)) * uExact * step(abs(vI.z - uPic), .5);
  vec2 n = b.rg * 2. - 1.; n = vec2(vR.x * n.x - vR.y * n.y, vR.y * n.x + vR.x * n.y); float lit = dot(n, uLight); vec3 col = vC * (.80 + .42 * b.b);
#ifdef NAME
  a *= mix(1., smoothstep(.44, .56, g.r), 1. - smoothstep(.35, 1., vK)); if (a < .04) discard; float lum = dot(col, vec3(.3, .59, .11)); col *= 1. + lit * .42; col += pow(max(lit, 0.), 3.) * .10 * col;
#else
  float edge = min(min(st.x, 1. - st.x) * uAspect, 1. - st.y), inside = smoothstep(-.002, .022, edge - .17 * vI.w * vI.w), l = vI.y, own = l < .5 ? 1. : l < 1.5 ? g.r : l < 2.5 ? g.g : g.b, over = l > 2.5 ? 0. : l < .5 ? max(g.r, max(g.g, g.b)) : l < 1.5 ? max(g.g, g.b) : g.b;
  a *= mix(1., clamp((own - .5) / max(fwidth(own), .004) + .5, 0., 1.), step(.5, still)); if (a < .04) discard;
  float k = still * (1. - smoothstep(.10, .62, vSide + (vI.w - .5) * .30)), hid = smoothstep(.47, .53, over) * inside; vec3 real = col;
  if (k > .002) { vec3 t = texture(uPaint, st).rgb; float e = dot(t - texture(uPaint, st + uLight * vec2(.0011 / uAspect, .0011)).rgb, vec3(.34)), seen = inside * (1. - hid); real = t * (1. + clamp(e * 1.1, -.18, .22) * uRelief);
    if (l < uBackTo) { if (seen < .998) real = mix(mix(col, textureLod(uBack, (uv - uBackBox.xy) / uBackBox.zw, 0.).rgb, uHasBack), real, seen); real = mix(real, vec3(.043, .039, .051), vSide * vSide * .8); } else k *= 1. - hid; }
  float lum = dot(col, vec3(.3, .59, .11)); col *= 1. + lit * (.34 - .18 * lum); col += pow(max(lit, 0.), 4.) * .05 * (.3 + col); real *= 1. + lit * .09 * uRelief; col = mix(col, real, k); if (vCut > 0.) col = mix(col, vC, vCut);
  float x = under() * (1. - vCut); if (x > 0.) col = mix(col, pencil(st, smoothstep(.0, .06, edge) * (1. - hid)) * (1. + lit * .10), x);
#endif
  o = vec4(col * vLit, a);
}`

// The canvas under the strokes: it fills every gap, tears open with the whirlpool and comes back with the next painting.
export const GROUND_VERT = /* glsl */ `
precision highp float; in vec3 position; uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uAt, cameraPosition; uniform float uF, uSwing, uSwingPivot, uTurn; uniform vec2 uHole; out vec3 vH, vP; out float vDist;
#ifdef RISE
in float aB; out float vB;
void main() { vB = aB; vH = vec3(position.xy * position.z / uF, -position.z) * 1.012; vec3 p = vH + uAt; vP = p; vDist = distance(p, cameraPosition); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }
#else
#ifdef CARD
const float BEHIND = 1.012;
#else
const float BEHIND = 1.02;
#endif
void main() { vec2 off = position.xy - uHole; float a = -uTurn * exp(-dot(off, off) / .22), c0 = cos(a), s0 = sin(a); vec2 t = uHole + vec2(c0 * off.x - s0 * off.y, s0 * off.x + c0 * off.y); vH = vec3(position.xy * position.z / uF, -position.z) * BEHIND; vec3 p = vec3(t * position.z / uF, -position.z) * BEHIND; if (uSwing != 0.) { float far = smoothstep(18., 60., position.z) * .72 * uSwing, cs = cos(far), sn = sin(far); vec3 pv = vec3(0., 0., -uSwingPivot); p = mat3(cs, 0., -sn, 0., 1., 0., sn, 0., cs) * (p - pv) + pv; }
  p += uAt; vP = p; vDist = distance(p, cameraPosition); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }
#endif`
export const GROUND_FRAG = /* glsl */ `
precision highp float; in vec3 vH, vP; in float vDist; out vec4 o; uniform sampler2D uPaint, uBack, uGuide; uniform vec3 uAt, uEnd, cameraPosition, uLampC; uniform float uF, uAspect, uHasBack, uShow, uStill, uTear, uTearK, uRiseK, uDawn, uHoleR, uVig, uFoot, uDark; uniform vec4 uBackBox, uLamp; uniform vec2 uHole;${UNDER}${VEIL}
#ifdef RISE
in float vB;
#endif
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1., 0.), vec2(127.1, 311.7)), dot(i + vec2(0., 1.), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.5453); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
void main() { vec2 uv = vH.xy * uF / -vH.z, st = vec2(uv.x / uAspect, uv.y) * .5 + .5; float n = n2(uv * vec2(9., 26.)) * .6 + n2(uv * vec2(31., 70.)) * .4;
#ifdef RISE
  vec3 m = texture(uGuide, st).rgb; if (m.r < .53 || max(m.g, m.b) > .5 || vB + (n - .5) * .07 > uRiseK) discard; { float x = under(); o = vec4(texture(uPaint, st).rgb * .97, 1.); if (x > 0.) o.rgb = mix(o.rgb, pencil(st, 1.), x); return; }
#endif
  if (uTear - uTearK * length(uv - uHole) - n * .035 > 0. || n > uShow * 1.02) discard;
  vec3 g = texture(uGuide, st).rgb;
#ifdef CARD
  if ((CARD == 1 ? g.r : CARD == 2 ? g.g : g.b) < .54 || (CARD == 1 ? max(g.g, g.b) : CARD == 2 ? g.b : 0.) > .5 || st.x < 0. || st.x > 1. || st.y < 0. || st.y > 1.) discard;
  o = vec4(texture(uPaint, st).rgb * .985, 1.); if (uDark > 0.) o.rgb *= mix(vec3(1.), vec3(.05, .055, .08) + uLampC * exp(-pow(distance(vP, uLamp.xyz) / uLamp.w, 2.)), uDark); { float x = under(); if (x > 0.) o.rgb = mix(o.rgb, pencil(st, 1.), x); } return;
#endif
  float edge = min(min(st.x, 1. - st.x) * uAspect, 1. - st.y), inside = smoothstep(-.002, .022, edge), over = smoothstep(.47, .53, max(g.r, max(g.g, g.b))) * (1. - uStill), side = max(max(abs(uv.x) - uAspect, 0.) / .9, max(max(uv.y - 1., 0.) / .5, max(-1. - uv.y + (uFoot < .1 ? (n - .35) * .05 : 0.), 0.) / uFoot)), dawn = uDawn * smoothstep(0., .20, min(min(uv.x - uBackBox.x, uBackBox.x + uBackBox.z - uv.x), uBackBox.y + uBackBox.w - uv.y) + (n - .5) * .10);      // no hard rim: the canvas runs out into the dark
 
  if (uHoleR > 0.) { vec3 v = vP - cameraPosition; vec2 h = cameraPosition.xy + v.xy * ((uEnd.z - cameraPosition.z) / v.z) - uEnd.xy; dawn *= 1. - smoothstep(uHoleR * .78, uHoleR, length(h)); }                 // only seen through the far end of the whirlpool
  vec2 w = uv; if (w.y < uBackBox.y) w.y = 2. * uBackBox.y - w.y; vec3 b = textureLod(uBack, (w - uBackBox.xy) / uBackBox.zw, 0.).rgb * uHasBack, c = mix(b, texture(uPaint, st).rgb, inside * (1. - over)); float gone = 1. - (1. - clamp(max(side * uVig, smoothstep(.9, 2.5, (-1. - uv.y) / uFoot)), 0., 1.)) * dawn; if (uv.y < -1. && gone > .72 + .28 * n) discard; o = vec4(gone > .004 ? mix(c, veil(vP - cameraPosition, uPaint, uAspect, cameraPosition, uEnd, uF), gone) : c, 1.); if (uDark > 0.) o.rgb *= mix(vec3(1.), vec3(.05, .055, .08) + uLampC * exp(-pow(distance(vP, uLamp.xyz) / uLamp.w, 2.)), uDark); { float x = under(); if (x > 0.) o.rgb = mix(o.rgb, pencil(st, smoothstep(.0, .06, edge) * (1. - over)), x); } }`

// A deep blue glow behind the house
export const GLOW_VERT = /* glsl */ `in vec2 position; out vec2 q; void main() { q = position; gl_Position = vec4(position, 1., 1.); }`
export const GLOW_FRAG = /* glsl */ `precision highp float; in vec2 q; out vec4 o; uniform vec4 uGlow; uniform float uWide; void main() { vec2 p = (q - uGlow.xy) * vec2(uGlow.w, 1.); float g = mix(exp(-dot(p, p) * .9), 1. - .22 * dot(q, q) * .5, uWide) * uGlow.z, n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); o = vec4(mix(vec3(.043, .039, .051), vec3(.082, .129, .341), g) + (n - .5) / 255., 1.); }`
// That light spilling over the strokes around it
export const HALO_FRAG = /* glsl */ `precision highp float; in vec2 q; out vec4 o; uniform vec4 uHalo; uniform float uStar; void main() { float r = length((q - uHalo.xy) * vec2(uHalo.w, 1.)) / uHalo.z; float e = max(r - .82, 0.); o = vec4(vec3(1., .84, .50) * uStar * (.80 * exp(-e * e * 2.6) + .20 * exp(-e * .8)), 1.); }`
export const PORT_VERT = /* glsl */ `in vec2 position; uniform mat4 projectionMatrix, viewMatrix; out vec3 vD; void main() { vec4 q = inverse(projectionMatrix) * vec4(position, 1., 1.); vD = transpose(mat3(viewMatrix)) * (q.xyz / q.w); gl_Position = vec4(position, 1., 1.); }`
export const PORT_FRAG = /* glsl */ `precision highp float; in vec3 vD; out vec4 o; uniform sampler2D uPaint; uniform vec3 cameraPosition, uEnd; uniform float uAspect, uF, uDark;${VEIL}
void main() { o = vec4(veil(vD, uPaint, uAspect, cameraPosition, uEnd, uF) * mix(vec3(1.), vec3(.05, .055, .08), uDark), 1.); }`
