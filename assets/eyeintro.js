/* NORA² head and neck: the rotating eye. One model for the anatomy of the eye and for the three eye blocks
   (sub-Tenon's, peribulbar, retrobulbar).  export: mountEye(host, { view })
   Data (never changed here): media/model3d/hn/eye/eye.json + eye.bin (one part per structure) and eye.blocks.json
   (entry points, cannula and needle paths, fluid stages, coverage lists).
   Stored parts: Z-Anatomy (CC BY-SA 4.0), built on BodyParts3D (CC BY-SA 2.1 JP), and BodyParts3D 4.0. Parts whose record says
   "constructed" were constructed from published anatomy for the eye pack; their name tags say so.
   Every cut, window, opening, lift and indentation is made in the shader or on a copy in memory: the stored meshes stay as they are.
   All shader numbers are visual approximations, not tissue measurements. No dose or volume is drawn: the fluid stages are shapes only.
   Site frame, mm: +x patient's left, -y anterior, +z superior. Scene frame: x = x, y = z, z = -y, recentred on the centre of the globe
   (right eye: +x is nasal, +y is up, +z is anterior). */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { fibreEntry, muscleFibreGeometry, muscleFibreMaterial } from './musclefibre.js';

const EYE = new URL('../media/model3d/hn/eye-intro/', import.meta.url);
const getJ = n => fetch(new URL(n, EYE)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); });
const getB = n => fetch(new URL(n, EYE)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const LA_COL = '#58D6C4', ART_COL = '#C8372B', VEIN_COL = '#35529E';   /* local anaesthetic as on the erector spinae and head and neck block figures */
const STATE_COL = { blocked: '#58D6C4', variable: '#F2B84B', not_measured: '#8B98A6', spared: '#8B98A6' };
const STATE_TXT = { blocked: 'Covered', variable: 'Variable', not_measured: 'Not measured', spared: 'Not covered' };
const DEG = Math.PI / 180;

/* ---------- shader pieces ---------- */
const NOISE = `
float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 h33(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x), f.y), f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }
vec2 worley(vec3 p){ vec3 i = floor(p), f = fract(p); float d1 = 8., d2 = 8.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 g = vec3(float(x),float(y),float(z)); vec3 r = g + h33(i+g) - f; float d = dot(r,r); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; }
  return sqrt(vec2(d1,d2)); }
`;
const f3 = v => v.map(x => (+x).toFixed(5)).join(',');
/* the frame of the globe (centre at the origin), and the windows that can be opened in a membrane: a sector from the limbus back, and a round opening */
const frameGLSL = F => `
const vec3 GA = vec3(${f3(F.A)}); const vec3 GN = vec3(${f3(F.N)}); const vec3 GU = vec3(${f3(F.U)}); const float FATB = 1.; const float GR = ${F.R.toFixed(3)}; const float PUP = ${F.pup.toFixed(3)}; const float IRR = ${F.irr.toFixed(3)};
uniform vec4 uWin; uniform vec4 uHole; uniform vec4 uWin2;
float heWinSdW(vec3 p, vec4 W){ vec3 d = normalize(p); float ct = clamp(dot(d, GA), -1., 1.), th = acos(ct); float dp = atan(dot(d, GU), dot(d, GN)) - W.x; dp = abs(atan(sin(dp), cos(dp))) - W.y;
  vec2 q = vec2(dp * max(sin(th), .25), max(th - W.z, W.w - th)) * GR + 1.5; return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - 1.5; }   /* corners rounded to 1.5 mm */
float heWinSd(vec3 p){ float s = heWinSdW(p, uWin); if (uHole.w > 0.) s = min(s, distance(p, uHole.xyz) - uHole.w); return s; }
`;
const VPARS = `
varying vec3 vP;
#ifdef HE_LIFT
attribute vec3 a_dir; attribute vec4 a_lift; uniform vec4 uLiftA; uniform vec4 uLiftB; uniform vec4 uRev; uniform float uLiftT;
#ifdef HE_WALL
attribute float a_wall;
#endif
#endif
#ifdef HE_WIN
uniform float uCurl;
#endif
#ifdef HE_TENT
uniform vec4 uTentP[2]; uniform vec4 uTentD[2];
#endif
#ifdef HE_TUBE
attribute float rad; attribute float rmx; varying float vRad; varying float vRmx; varying vec2 vTu;
#endif
#ifdef HE_SLEEVE
attribute float a_fade; varying float vFade;
#endif
#ifdef HE_FRONT
uniform float uFront;
#endif
`;
const VMAIN = `
vP = position;
#ifdef HE_LIFT
{ float k = (1. - smoothstep(uRev.w - 1.2, uRev.w + 1.2, distance(position, uRev.xyz))) * uLiftT; float l = mix(dot(a_lift, uLiftA), dot(a_lift, uLiftB), k);
#ifdef HE_WALL
  l *= a_wall;
#endif
  transformed += a_dir * l; }
#endif
#ifdef HE_WIN
{ float sd = heWinSd(position); transformed += normalize(position) * uCurl * exp(-max(sd, 0.) / 1.9); }
#endif
#ifdef HE_TENT
for (int i = 0; i < 2; i++) { vec3 q = position - uTentP[i].xyz; float al = dot(q, uTentD[i].xyz); float r2 = dot(q, q) - al * al;
  transformed += uTentD[i].xyz * uTentP[i].w * exp(-r2 / (uTentD[i].w * uTentD[i].w)) * (1. - smoothstep(2.5, 6., abs(al))); }
#endif
#ifdef HE_TUBE
vRad = rad; vRmx = rmx; vTu = uv;
#endif
#ifdef HE_SLEEVE
vFade = a_fade;
#endif
`;
/* uMode: 0 a drawn part (removed where both cut planes say so); 1, 2 the stencil passes of plane A and B; 3, 4 the cut faces on plane A and B */
const FPARS = `
varying vec3 vP;
uniform vec4 uCutA; uniform vec4 uCutB; uniform float uMode; uniform float uFade; uniform float uHi; uniform float uBody; uniform float uSect; uniform float uSpecK;
uniform vec3 uHiCol; uniform vec3 uDirF; uniform vec3 uCol; uniform vec4 uRev; uniform vec3 uPtA; uniform vec4 uEdge;
bool heCut(vec3 p){ float a = dot(p, uCutA.xyz) - uCutA.w, b = dot(p, uCutB.xyz) - uCutB.w; if (uMode < .5) return a > 0. && b > 0.; if (uMode < 1.5) return a > 0.; if (uMode < 2.5) return b > 0.; if (uMode < 3.5) return b < 0.; return a < 0.; }
float heH = 0., heK = 0., heRo = 0., heNV = 1., hePx = .1, heFine = 1., heEm = 0., heDim = 1., heSd = 1e3, heFa = 1., heEdge = 1.;
vec3 heBump(vec3 n, vec3 P, float h, float k){ vec3 dpx = dFdx(P), dpy = dFdy(P); float dhx = dFdx(h), dhy = dFdy(h); vec3 r1 = cross(dpy, n), r2 = cross(n, dpx); float det = dot(dpx, r1);
  vec3 g = sign(det) * (dhx * r1 + dhy * r2); return normalize(abs(det) * n - k * g); }
#ifdef HE_TUBE
varying float vRad; varying float vRmx; varying vec2 vTu;
float nvHeight(vec2 t, float nf) { float drift = (fbm(vec3(t.y * .11, t.x * 3., 1.7)) - .5) * 1.3 / nf; return sin((t.x + drift) * 6.28318 * nf); }
#endif
#ifdef HE_SLEEVE
varying float vFade;
#endif
#ifdef HE_TENT
uniform vec4 uTentP[2]; uniform vec4 uTentD[2];
#endif
`;
const POLAR = `vec3 gd = normalize(vP); float gct = clamp(dot(gd, GA), -1., 1.), gth = acos(gct); vec2 gc2 = vec2(dot(gd, GN), dot(gd, GU)) / max(sqrt(1. - gct * gct), .05);`;
const FIBRE = `vec3 a1 = normalize(cross(uDirF, vec3(.31,.74,.6))), b1 = cross(uDirF, a1);`;
const FAT = `{ vec3 q = vP + .9 * vec3(vn(vP * .3), vn(vP * .3 + 7.), vn(vP * .3 + 13.)); vec2 w = worley(q * .34), w2 = worley(q * .8 + 5.);
  float sep = 1. - smoothstep(.0, .07, w.y - w.x), wide = 1. - smoothstep(.0, .30, w.y - w.x); float big = 1. - smoothstep(0., .9, w.x), dome = 1. - smoothstep(0., .85, w2.x);
  vec3 c = mix(vec3(.86,.63,.20), vec3(.97,.82,.40), .55 * big + .25 * dome + .20 * fbm(vP * .5));   /* butter yellow, lighter on the crown of each lobule */
  c *= 1. - .10 * wide;   /* a soft hollow between lobules */
  c = mix(c, vec3(.98,.91,.74), sep * .45);   /* thin pale septa */
  float ves = sep * smoothstep(.66, .82, vn(vP * .3 + 3.)); c = mix(c, vec3(.70,.26,.18), ves * .4);
  diffuseColor.rgb = c; heH = (big * .9 + dome * .3 * heFine - wide * .25) * FATB; heK = .9; heEm = .03; }`;
const GLAND = `{ vec2 w = worley(vP * 1.7 + 1.); float edge = smoothstep(.02, .2, w.y - w.x); diffuseColor.rgb = mix(vec3(.42,.20,.16), vec3(.62,.36,.28), edge * (1. - .5 * w.x)); heH = (1. - w.x) * edge; heK = 1.; }`;
/* kind: p = material properties, c = colour code (sets diffuseColor and the relief heH, heK), film = a clear wet film (highlights stay bright however clear it is) */
const KINDS = {
  plain: { p: {}, c: '' },
  flat: { p: { roughness: 0.5 }, c: `diffuseColor.rgb = uCol * (.86 + .28 * fbm(vP * 1.1)); heH = fbm(vP * 2.) * .15; heK = .5;` },
  sclera: { p: { roughness: 0.45, clearcoat: 0.2, clearcoatRoughness: 0.32 }, c: `{ ${POLAR}
  vec3 c = vec3(.72,.69,.64); c = mix(c, vec3(.62,.65,.68), (1. - smoothstep(.52, .9, gth)) * .5); c = mix(c, c * vec3(1.04,.97,.88), smoothstep(.4, .8, vn(vP * .22 + 6.)) * .5); c *= .94 + .1 * fbm(vP * .3); c = mix(c, vec3(.84,.74,.60), smoothstep(1.7, 2.7, gth) * .45);
  float dens = smoothstep(.56, 1.0, gth) * (1. - smoothstep(2.1, 2.7, gth));
  float n = vn(vec3(gc2 * 6., gth * 1.5) + 3.1) + .3 * (vn(vec3(gc2 * 17., gth * 4.) + 9.) - .5);
  float wpx = clamp(.10 / hePx, .5, 3.); float v = (1. - smoothstep(wpx * .5, wpx * .5 + 1., abs(n - .5) / max(fwidth(n), 1e-4))) * dens * smoothstep(.3, .7, vn(vP * .5 + 2.)) * clamp(.35 / hePx, 0., 1.);
  c = mix(c, vec3(.42,.12,.14), v * .45);
  diffuseColor.rgb = c; heH = fbm(vP * 1.7) * .12 + v * .05; heK = .5; }` },
  conj: { film: 1, p: { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.3, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }, c: `{ ${POLAR}
  float dens = smoothstep(.62, 1.0, gth);
  float n1 = vn(vec3(gc2 * 10., gth * 2.2) + 1.7) + .32 * (vn(vec3(gc2 * 29., gth * 7.) + 5.) - .5); float wpx = clamp(.13 / hePx, .5, 3.);
  float v1 = 1. - smoothstep(wpx * .5, wpx * .5 + 1., abs(n1 - .5) / max(fwidth(n1), 1e-4));
  float n2 = vn(vec3(gc2 * 24., gth * 5.5) + 8.3) + .3 * (vn(vP * 2.3) - .5); float v2 = (1. - smoothstep(wpx * .3, wpx * .3 + 1., abs(n2 - .5) / max(fwidth(n2), 1e-4))) * .5;
  float v = max(v1, v2) * dens * smoothstep(.25, .65, vn(vP * .42 + 4.)) * clamp(.4 / hePx, 0., 1.);
  float a = mix(uBody * (.5 + 1.6 * pow(1. - heNV, 2.)) + smoothstep(1.1, 1.5, gth) * .1, .85, v * v);
  diffuseColor.rgb = mix(vec3(.93,.80,.76), vec3(.62,.07,.06), smoothstep(0., .2, v)); diffuseColor.a *= clamp(a, 0., 1.); heH = vn(vP * 3.) * .05 + v * .08; heK = .6; }` },
  tenon: { film: 1, p: { roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, c: `{ ${POLAR} float w = fbm(vP * .7);
  float f1 = fbm(vec3(gc2 * 9. + .8 * vn(vP * .5), gth * 1.2)), f2 = vn(vec3(gc2 * 30., gth * 2.5 + f1) + 9.); float fib = smoothstep(.3, .8, f1 * .7 + f2 * .3);   /* fine fibres running back over the globe */
  float n1 = vn(vec3(gc2 * 8., gth * 2.) + 21.7) + .3 * (vn(vec3(gc2 * 23., gth * 6.) + 4.) - .5); float wpx = clamp(.12 / hePx, .5, 3.);
  float ves = (1. - smoothstep(wpx * .5, wpx * .5 + 1., abs(n1 - .5) / max(fwidth(n1), 1e-4))) * smoothstep(.45, .75, vn(vP * .35 + 11.)) * clamp(.4 / hePx, 0., 1.) * (1. - smoothstep(1.7, 2.3, gth));
  float a = uBody * (.66 + .4 * w + .22 * fib) + .5 * pow(1. - heNV, 1.7); a *= smoothstep(.66, .86, gth);
#ifdef HE_SLEEVE
  a = uBody * (.7 + .5 * w) + .5 * pow(1. - heNV, 1.7); a *= vFade; ves = 0.;
#endif
  vec3 c = mix(vec3(.63,.53,.46), vec3(.80,.73,.65), fib * .45 + w * .55); c = mix(c, vec3(.60,.15,.13), ves * .6);
  diffuseColor.rgb = c; diffuseColor.a *= clamp(max(a, ves * uBody * 1.2), 0., 1.); heH = w * .3 + f1 * .18; heK = .5; }` },
  cornea: { film: 1, p: { roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.376, envMapIntensity: 1.5 }, c: `{ ${POLAR} float e = smoothstep(.37, .525, gth);
  diffuseColor.rgb = mix(vec3(.45,.55,.62), vec3(.66,.65,.61), e * e); diffuseColor.a *= clamp(.012 + .6 * e * e * e + .10 * pow(1. - heNV, 3.), 0., 1.); }` },
  iris: { p: { roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 }, c: `{ float ax = dot(vP, GA); vec3 e3 = vP - GA * ax; float rho = length(e3); vec2 c2 = vec2(dot(e3, GN), dot(e3, GU)) / max(rho, 1e-3); float t = clamp((rho - PUP) / (IRR - PUP), 0., 1.);
  vec2 w2 = c2 * (1. + .05 * (vn(vec3(c2 * 3., t * 5.)) - .5)) + .012 * vec2(vn(vec3(c2 * 9., t * 7.)), vn(vec3(c2 * 9. + 4., t * 7.)));
  float f1 = fbm(vec3(w2 * 15., t * 1.1 + 2.)), f2 = vn(vec3(w2 * 36., t * 1.6 + 7.)), f3 = vn(vec3(w2 * 74., t * 2.4)); float fib = f1 * .55 + f2 * .28 + f3 * .17;   /* radial trabeculae that wander and break */
  float colT = .30 + .06 * (vn(vec3(c2 * 6., 1.)) - .5) + .02 * (vn(vec3(c2 * 21., 3.)) - .5); float col = exp(-pow((t - colT) / .04, 2.));                   /* collarette: an uneven ring */
  vec2 wc = worley(vec3(c2 * 8., t * 4.6)); float crypt = (1. - smoothstep(.16, .40, wc.x)) * smoothstep(colT - .10, colT + .02, t) * (1. - smoothstep(.56, .8, t));   /* crypts beside the collarette */
  float fur = smoothstep(.6, .97, sin((t + .035 * vn(vec3(c2 * 4., 2.))) * 36.)) * smoothstep(.55, .72, t) * (1. - smoothstep(.9, 1., t));                     /* contraction furrows */
  vec3 dark = vec3(.045,.02,.01), mid = vec3(.24,.115,.045), lite = vec3(.50,.29,.115), gold = vec3(.64,.42,.17);
  vec3 c = mix(dark, mid, smoothstep(.25, .6, fib)); c = mix(c, lite, smoothstep(.5, .85, fib) * (.4 + .45 * (1. - t))); c = mix(c, gold, col * .45);
  c = mix(c, c * 1.22 + vec3(.03,.015,0.), (1. - smoothstep(0., colT, t)) * .4); c *= 1. - crypt * .4; c *= 1. - fur * .25;
  c *= .82 + .36 * vn(vec3(c2 * 2.3, 5.));                                              /* sectors a little lighter and darker */
  c *= 1. - .82 * smoothstep(.84, 1., t); c = mix(vec3(.02,.008,.004), c, smoothstep(0., .055, t));   /* dark outer ring; pigment frill at the pupil */
  diffuseColor.rgb = c; heH = f1 * .45 + f2 * .15 - crypt * .5 + col * .5 - fur * .15; heK = .7 * heFine; }` },
  lens: { p: { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 }, c: `diffuseColor.rgb = mix(vec3(.006,.004,.004), vec3(.80,.74,.50), uSect) * (.95 + .1 * fbm(vP * .8));` },
  retina: { p: { roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }, c: `{ float n = fbm(vP * .8); vec3 c = vec3(.72,.33,.18) * (.88 + .24 * n); c = mix(c, vec3(.60,.23,.11), smoothstep(.45, .75, vn(vP * 2.2)) * .25); diffuseColor.rgb = c; heH = n * .1; heK = .4; }` },
  macula: { film: 1, p: { roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, c: `{ float r = distance(vP, uPtA); diffuseColor.rgb = mix(vec3(.30,.10,.04), vec3(.58,.30,.10), smoothstep(0., .9, r)); diffuseColor.a *= (1. - smoothstep(1.0, 2.6, r)) * .8; }` },
  disc: { film: 1, p: { roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, c: `{ float r = distance(vP, uPtA); diffuseColor.rgb = mix(vec3(.93,.80,.58), vec3(.90,.62,.40), smoothstep(.3, .9, r)); diffuseColor.a *= 1. - smoothstep(.75, .95, r); }` },
  zonule: { film: 1, p: { roughness: 0.4 }, c: `{ float ax = dot(vP, GA); vec3 e3 = vP - GA * ax; float rho = length(e3); vec2 c2 = vec2(dot(e3, GN), dot(e3, GU)) / max(rho, 1e-3); float f = vn(vec3(c2 * 55., rho * .5)); diffuseColor.rgb = vec3(.92,.92,.88); diffuseColor.a *= smoothstep(.4, .7, f) * .6; }` },
  fat: { soft: 1, p: { roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.3 }, c: FAT },
  gland: { p: { roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 }, c: GLAND },
  tendon: { p: { roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.25 }, c: `{ ${FIBRE} float n = vn(vec3(dot(vP, a1) * 2.2, dot(vP, b1) * 2.2, dot(vP, uDirF) * .15)); float n2 = vn(vec3(dot(vP, a1) * 5., dot(vP, b1) * 5., dot(vP, uDirF) * .3) + 4.);
  diffuseColor.rgb = mix(uCol * .74, uCol * .95, n * .6 + n2 * .4) * (.93 + .12 * fbm(vP * .4)); heH = n * .25 + n2 * .15; heK = .8; }` },
  membrane: { film: 1, p: { roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }, c: `{ float w = vn(vP * 3.) * .5 + vn(vP * 7. + 3.) * .5; diffuseColor.rgb = mix(uCol * .85, uCol * 1.05, w); diffuseColor.a *= clamp(uBody * (.6 + .5 * w) + .5 * pow(1. - heNV, 1.8), 0., 1.); heH = w * .3; heK = .6; }` },
  mucosa: { p: { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.1 }, c: `{ float n = vn(vP * 2.2) + .4 * (vn(vP * 6.) - .5); float v = smoothstep(.93, .99, 1. - abs(2. * n - 1.)); diffuseColor.rgb = mix(vec3(.55,.20,.18), vec3(.40,.06,.06), v * .7) * (.9 + .2 * fbm(vP * .7)); heH = vn(vP * 4.) * .1; heK = .5; }` },
  lidmargin: { p: { roughness: 0.45, clearcoat: 0.2, clearcoatRoughness: 0.4 }, c: `diffuseColor.rgb = uCol * (.9 + .2 * fbm(vP * 1.5)); heH = vn(vP * 5.) * .1; heK = .5;` },
  skin: { soft: 1, a2c: 1, p: { roughness: 0.52, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x8a5a40), clearcoat: 0.06, clearcoatRoughness: 0.5 }, c: `{ float m = fbm(vP * .22), p2 = vn(vP * 5.5);
  float rr = length(vec2(dot(vP, GN), dot(vP, GU))); vec3 c = uCol * (.86 + .3 * m); c *= mix(.80, 1., smoothstep(11., 24., rr)); c = mix(c, c * vec3(1.08,.9,.84), smoothstep(.5, .8, vn(vP * .6 + 9.)) * .3);
  vec2 po = worley(vP * 2.6 + 3.); float pore = 1. - smoothstep(.04, .22, po.x);                                   /* pores */
  float up = dot(vP, GU), crease = vn(vec3(dot(vP, GN) * .35, up * 2.6 + .5 * vn(vP * .4), dot(vP, GA) * .35) + 5.);   /* fine lines that run with the lid margins */
  float fold = (1. - smoothstep(.0, .3, abs(crease - .5))) * (1. - smoothstep(12., 26., rr));
  float mott = vn(vP * 1.3 + 2.) * .5 + vn(vP * 3.1 + 7.) * .5; c *= .93 + .14 * mott; c = mix(c, c * vec3(1.10,.86,.80), smoothstep(.62, .9, vn(vP * .9 + 15.)) * .22); c *= 1. - pore * .07 * heFine - fold * .05;
  heEdge = 1. - smoothstep(44., 58., length(vP * vec3(1., 1.15, .6))); if (heEdge < .004) discard;
  diffuseColor.rgb = c; heH = p2 * .04 * heFine - pore * .03 * heFine + m * .22; heK = .5; }` },
  bone: { a2c: 1, p: { roughness: 0.58 }, c: `{ float n1 = fbm(vP * .09), n2 = fbm(vP * .55 + 7.), n3 = vn(vP * 3.1); vec3 c = vec3(.66,.60,.48); c *= .88 + .2 * n1; c = mix(c, c * vec3(1.04,.97,.88), n2 * .6); c *= .97 + .06 * n3 * heFine;
  if (!gl_FrontFacing) { float tr = smoothstep(.44, .60, vn(vP * 2.7) * .55 + vn(vP * 5.6 + 4.) * .45) * (1. - smoothstep(.3, 1.0, hePx)); c = mix(vec3(.60,.49,.36), vec3(.36,.23,.16), tr * .8) * (.92 + .16 * n2); }
  float ed = 1. - smoothstep(uBody - 9., uBody, length((vP - uPtA) * vec3(1., 1., .8))); if (ed < .004) discard; heEdge = smoothstep(0., .9, ed); c *= .35 + .65 * smoothstep(.1, .7, ed);
  diffuseColor.rgb = c; heH = fbm(vP * 1.3) * .5 * heFine + fbm(vP * .22) * .5; heK = .45; }` },
  nerve: { p: { roughness: 0.5, clearcoat: 0.05, clearcoatRoughness: 0.45, specularIntensity: 0.6, envMapIntensity: 0.18, toneMapped: false }, c: `{ float nf = max(3., floor(vRmx * 5. + 2.5)); float st = nvHeight(vTu, nf); float fine = 1. - smoothstep(.12, .5, hePx);
  float groove = (1. - smoothstep(-1., -.15, st)) * fine; float fon = .5 + .5 * sin(vTu.y * 11. + st * .9);
  vec3 base = vec3(1.0,.70,.045), deep = vec3(.72,.43,.015), pale = vec3(1.0,.84,.26);
  vec3 c = mix(base, deep, groove * .4); c = mix(c, pale, smoothstep(.5, 1., st) * .3 * fine); c *= .97 + .04 * fon * fine; c *= .94 + .1 * fbm(vP * .3);
  diffuseColor.rgb = c; heH = st * .12 * min(vRad, 1.5) * fine + fbm(vP * 2.2) * .12 * fine; heK = 1.4; heEm = .14; }` },
  nervemesh: { p: { roughness: 0.5, clearcoat: 0.05, clearcoatRoughness: 0.45, specularIntensity: 0.6, envMapIntensity: 0.18, toneMapped: false }, c: `{ ${FIBRE} float st = vn(vec3(dot(vP, a1) * 4.5, dot(vP, b1) * 4.5, dot(vP, uDirF) * .22));
  vec3 base = vec3(1.0,.70,.045), deep = vec3(.72,.43,.015), pale = vec3(1.0,.84,.26); vec3 c = mix(base, deep, (1. - smoothstep(.25, .5, st)) * .4 * heFine); c = mix(c, pale, smoothstep(.6, .9, st) * .3 * heFine); c *= .94 + .1 * fbm(vP * .3);
  diffuseColor.rgb = c; heH = st * .2; heK = 1.; heEm = .14; }` },
  vessel: { p: { roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2 }, c: `diffuseColor.rgb = uCol * (.85 + .25 * fbm(vP * .5)); heEm = .08;` },
  fluid: { film: 1, p: { roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 }, c: `{ float fr = pow(1. - heNV, 2.2); diffuseColor.rgb = uCol * (.9 + .2 * vn(vP * .6));
  diffuseColor.a *= clamp(uBody * (.72 + .35 * fr) * smoothstep(0., 1.6, uRev.w - distance(vP, uRev.xyz)), 0., 1.); heEm = .32; }` },
  steel: { p: { roughness: 0.24, metalness: 1, envMapIntensity: 1.4 }, c: `diffuseColor.rgb = uCol;` },
  hub: { film: 1, p: { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 }, c: `diffuseColor.rgb = uCol; diffuseColor.a *= clamp(uBody + .6 * pow(1. - heNV, 2.), 0., 1.);` },
  /* cut faces */
  capflat: { p: { roughness: 0.45 }, c: `diffuseColor.rgb = uCol * (.92 + .16 * fbm(vP * 1.2)); heH = fbm(vP * 3.) * .1; heK = .4;` },
  capfat: { p: { roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3 }, c: FAT },
  capgland: { p: { roughness: 0.45 }, c: GLAND },
  capmuscle: { p: { roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.3 }, c: `{ vec2 w = worley(vP * 1.6 + 2.); float edge = smoothstep(.03, .2, w.y - w.x); vec2 w2 = worley(vP * .5 + 5.); float e2 = smoothstep(.02, .1, w2.y - w2.x);
  vec3 c = mix(vec3(.40,.09,.07), vec3(.55,.16,.12), 1. - w.x); c = mix(vec3(.70,.46,.40), c, edge * .7 + .3); c = mix(vec3(.80,.62,.54), c, e2 * .5 + .5); diffuseColor.rgb = c; heH = (1. - w.x) * edge * .5; heK = .8 * heFine; }` },
  capnerve: { p: { roughness: 0.5, toneMapped: false }, c: `{ vec2 w = worley(vP * 2.4 + 2.); float edge = smoothstep(.03, .22, w.y - w.x); diffuseColor.rgb = mix(vec3(.95,.86,.62), vec3(1.,.72,.08), edge) * (.94 + .1 * fbm(vP * .6)); heEm = .12; }` },
  caplens: { p: { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 }, c: `{ vec3 q = vP - uPtA; float ax = dot(q, GA); float r = length(q + GA * ax * 1.3); float l = .5 + .5 * sin(r * 9.); vec3 c = mix(vec3(.84,.78,.56), vec3(.93,.89,.72), l * .35); c = mix(vec3(.78,.66,.38), c, smoothstep(1.2, 3.4, r)); diffuseColor.rgb = c; }` },
  capspace: { film: 1, p: { roughness: 0.9, specularIntensity: 0, envMapIntensity: 0 }, c: `diffuseColor.rgb = uCol * .5; diffuseColor.a *= uBody;` },
};
const SKIN_LIT = THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
  '{ float ndl = dot( geometryNormal, directLight.direction ); vec3 sw = uWrap; vec3 scat = clamp( ( vec3( ndl ) + sw ) / ( ( 1. + sw ) * ( 1. + sw ) ), 0., 1. ); reflectedLight.directDiffuse += scat * directLight.color * BRDF_Lambert( material.diffuseColor ); }');

/* tube along polylines with its own radius at every point (parallel-transport frames); several lines are merged into one geometry */
function tubeGeo(lines, sides = 10, flat = 0.88) {
  const pos = [], nor = [], uv = [], rad = [], idx = []; let base = 0, rmax = 0; for (const L of lines) rmax = Math.max(rmax, ...L.R);
  lines.forEach((L, li) => { const P = L.P, R = L.R, n = P.length; if (n < 2) return; const ring = sides + 1, seed = li * 1.3;
    const T = P.map((p, i) => new THREE.Vector3().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize());
    const N = new THREE.Vector3(0, 1, 0); if (Math.abs(T[0].dot(N)) > 0.9) N.set(1, 0, 0); N.sub(T[0].clone().multiplyScalar(N.dot(T[0]))).normalize();
    const B = new THREE.Vector3(), q = new THREE.Quaternion(); let len = 0;
    for (let i = 0; i < n; i++) {
      if (i) { q.setFromUnitVectors(T[i - 1], T[i]); N.applyQuaternion(q).normalize(); len += P[i].distanceTo(P[i - 1]); }
      B.crossVectors(T[i], N); const r = R[i] * (L.plain ? 1 : 1 + 0.05 * Math.sin(len * 0.9 + seed) + 0.03 * Math.sin(len * 2.3 + seed * 1.7)), fl = L.plain ? 1 : flat;
      for (let s = 0; s <= sides; s++) { const a = s / sides * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
        const px = N.x * c + B.x * d * fl, py = N.y * c + B.y * d * fl, pz = N.z * c + B.z * d * fl, nx = N.x * c * fl + B.x * d, ny = N.y * c * fl + B.y * d, nz = N.z * c * fl + B.z * d, nl = Math.hypot(nx, ny, nz);
        pos.push(P[i].x + px * r, P[i].y + py * r, P[i].z + pz * r); nor.push(nx / nl, ny / nl, nz / nl); uv.push(s / sides, len); rad.push(R[i]); }
      if (i < n - 1) for (let s = 0; s < sides; s++) { const a2 = base + i * ring + s, b2 = a2 + 1, c2 = a2 + ring, d2 = b2 + ring; idx.push(a2, b2, c2, b2, d2, c2); }
    }
    const a0 = base + n * ring, b0 = a0 + 1; pos.push(P[0].x, P[0].y, P[0].z, P[n - 1].x, P[n - 1].y, P[n - 1].z); nor.push(-T[0].x, -T[0].y, -T[0].z, T[n - 1].x, T[n - 1].y, T[n - 1].z); uv.push(0.5, 0, 0.5, len); rad.push(R[0], R[n - 1]);
    for (let s = 0; s < sides; s++) { idx.push(a0, base + s + 1, base + s); idx.push(b0, base + (n - 1) * ring + s, base + (n - 1) * ring + s + 1); }
    base = b0 + 1; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('rad', new THREE.Float32BufferAttribute(rad, 1)); g.setAttribute('rmx', new THREE.Float32BufferAttribute(new Float32Array(rad.length).fill(rmax), 1)); g.setIndex(idx); return g;
}
function smoothLine(pts, radii, step = 0.6) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), len = c.getLength(), n = Math.max(2, Math.ceil(len / step));
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const P = [], R = [];
  for (let i = 0; i <= n; i++) { const u = i / n; P.push(c.getPointAt(u)); const s = u * cum[cum.length - 1]; let k = 1; while (k < cum.length - 1 && cum[k] < s) k++;
    const f = clamp((s - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1])); R.push(radii[k - 1] + (radii[k] - radii[k - 1]) * f); }
  return { P, R };
}
/* Taubin smoothing of a display copy (fluid bodies made on a coarse grid): keeps the volume, takes the steps off the surface */
function relax(g, iters = 8) {
  { const p0 = g.attributes.position.array, i0 = g.index.array, map = new Map(), remap = new Uint32Array(p0.length / 3), np = [];
    for (let i = 0; i < p0.length; i += 3) { const k = Math.round(p0[i] * 500) + ',' + Math.round(p0[i + 1] * 500) + ',' + Math.round(p0[i + 2] * 500); let j = map.get(k); if (j == null) { j = np.length / 3; map.set(k, j); np.push(p0[i], p0[i + 1], p0[i + 2]); } remap[i / 3] = j; }
    const ni = new Uint32Array(i0.length); for (let i = 0; i < i0.length; i++) ni[i] = remap[i0[i]]; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(np), 3)); g.setIndex(new THREE.BufferAttribute(ni, 1)); }
  const pos = g.attributes.position.array, ix = g.index.array, n = pos.length / 3, nb = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], c = ix[t + 2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const tmp = new Float32Array(pos.length);
  for (let it = 0; it < iters * 2; it++) { const f = it % 2 ? -0.42 : 0.5;
    for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const s = nb[i]; if (!s.size) { tmp[i * 3] = pos[i * 3]; tmp[i * 3 + 1] = pos[i * 3 + 1]; tmp[i * 3 + 2] = pos[i * 3 + 2]; continue; } for (const j of s) { x += pos[j * 3]; y += pos[j * 3 + 1]; z += pos[j * 3 + 2]; }
      tmp[i * 3] = pos[i * 3] + f * (x / s.size - pos[i * 3]); tmp[i * 3 + 1] = pos[i * 3 + 1] + f * (y / s.size - pos[i * 3 + 1]); tmp[i * 3 + 2] = pos[i * 3 + 2] + f * (z / s.size - pos[i * 3 + 2]); }
    pos.set(tmp); }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
}
/* first crossing of a line with a mesh (distance along the line, or null) */
function firstHit(g, o, d, t0, t1) {
  const p = g.attributes.position.array, ix = g.index.array; let best = null;
  for (let t = 0; t < ix.length; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3;
    const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
    const hx = d.y * e2z - d.z * e2y, hy = d.z * e2x - d.x * e2z, hz = d.x * e2y - d.y * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(det) < 1e-9) continue;
    const f = 1 / det, sx = o.x - p[a], sy = o.y - p[a + 1], sz = o.z - p[a + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d.x * qx + d.y * qy + d.z * qz); if (v < 0 || u + v > 1) continue;
    const tt = f * (e2x * qx + e2y * qy + e2z * qz); if (tt >= t0 && tt <= t1 && (best == null || tt < best)) best = tt; }
  return best;
}
function studioEnv(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(50, 32, 16), col = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 50, v = 0.04 + 0.42 * Math.pow(Math.max(0, y * 0.5 + 0.5), 1.6); col.set([v * 0.95, v * 0.97, v * 1.05], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (x, y, z, w, h, c, k, round) => { const m = new THREE.Mesh(round ? new THREE.CircleGeometry(w / 2, 40) : new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(-26, 24, 32, 17, 17, 0xfff1dc, 10, 1); panel(-27.5, 25.5, 33.6, 26, 26, 0xfff1dc, 1.6, 1); panel(30, 10, 24, 15, 15, 0xdfe9ff, 2.6, 1); panel(0, 36, -28, 40, 12, 0xffffff, 2.2); panel(8, -30, 10, 30, 30, 0x403a36, 1); panel(-36, -4, -10, 10, 30, 0xffe6cf, 1.6);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
}

KINDS.choroid = { p: { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }, c: `{ vec2 w1 = worley(vP * 1.15 + 3.), w2 = worley(vP * 2.6 + 11.); float v1 = 1. - smoothstep(.03, .20, w1.y - w1.x), v2 = 1. - smoothstep(.03, .16, w2.y - w2.x); float n = fbm(vP * .9);
  vec3 c = vec3(.17,.045,.04) * (.85 + .3 * n); c = mix(c, vec3(.30,.055,.045), v2 * .55 * heFine); c = mix(c, vec3(.40,.075,.055), v1 * .75); diffuseColor.rgb = c; heH = max(v1, v2 * .5) * .3; heK = .35 * heFine; }` };
const FATFADE = ` heEdge = 1. - smoothstep(uBody - 5., uBody, dot(vP, GA)); if (heEdge < .004) discard;`;
KINDS.sclera = { ...KINDS.sclera, c: KINDS.sclera.c + ` if (length(vP) < GR * .972) { diffuseColor.rgb = vec3(.80,.75,.66) * (.9 + .16 * fbm(vP * 1.3)); heH = fbm(vP * 2.4) * .12; }` };
KINDS.fatx = { ...KINDS.fat, a2c: 1, c: KINDS.fat.c + FATFADE }; KINDS.capfatx = { ...KINDS.capfat, a2c: 1, c: KINDS.capfat.c + FATFADE };
/* cut faces and surfaces of the introduction figure */
const WET = { roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.24 }, MATT = { roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.4 };
Object.assign(KINDS, {
  capsclera: { p: MATT, c: `{ float r = length(vP), w = fbm(vP * .9) * 2.2; float lam = heFine * sin((r * 17.) + w * 5. + 2.5 * vn(vP * 2.2)), l2 = sin(r * 34. + w * 9.); vec3 c = mix(vec3(.60,.56,.49), vec3(.93,.91,.85), .62 + .14 * lam + .08 * l2 * heFine); c = mix(c, vec3(.74,.50,.44), smoothstep(.70, .82, vn(vP * 1.9 + 5.)) * .35); diffuseColor.rgb = c * (.92 + .14 * fbm(vP * 3.)); heH = lam * .12; heK = .7 * heFine; }` },
  capchoroid: { p: WET, c: `{ vec2 w = worley(vP * 3.1 + 4.); float lum = 1. - smoothstep(.20, .36, w.x); vec3 c = mix(vec3(.17,.045,.035), vec3(.30,.08,.055), fbm(vP * 2.6)); c = mix(c, vec3(.62,.07,.05), lum * .85); diffuseColor.rgb = c; heH = -lum * .3; heK = .6; }` },
  capretina: { p: WET, c: `{ float r = length(vP) + .06 * vn(vP * 1.4); float b = sin(r * 30.) * heFine, b2 = 0.; vec3 c = mix(vec3(.80,.47,.27), vec3(.97,.80,.58), .5 + .5 * b); c = mix(c, vec3(.88,.42,.24), smoothstep(.2, .9, b2) * .25 * heFine); diffuseColor.rgb = c * (.9 + .18 * fbm(vP * 4.)); heH = b * .08; heK = .5; }` },
  capcornea: { p: { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }, c: `{ vec3 q = vP - GA * 5.; float r = length(q); float lam = sin(r * 24. + 3. * vn(vP * 1.2)); vec3 c = mix(vec3(.40,.53,.60), vec3(.70,.82,.86), .45 + .08 * lam * heFine + .3 * fbm(vP * 1.4)); diffuseColor.rgb = c; heH = lam * .05; heK = .4; }` },
  capuvea: { p: WET, c: `{ float n = fbm(vP * 2.4), s = vn(vP * 7.); vec3 c = mix(uCol * .55, uCol * 1.5, n); c = mix(c, uCol * .35, smoothstep(.55, .8, s) * .6); c = mix(c, vec3(.52,.13,.09), smoothstep(.70, .8, vn(vP * 3.7 + 8.)) * .5); diffuseColor.rgb = c; heH = n * .4 + s * .1; heK = .8; }` },
  capfibrous: { p: MATT, c: `{ float n = fbm(vP * 1.6), f = vn(vP * vec3(2.2,8.,8.) + 2.) * .5 + vn(vP * vec3(8.,2.,8.) + 6.) * .5; vec3 c = mix(uCol * .66, uCol * 1.06, f); c = mix(c, vec3(.60,.22,.18), smoothstep(.76, .84, vn(vP * 2.4 + 12.)) * .4); diffuseColor.rgb = c * (.86 + .24 * n); heH = f * .3 + n * .2; heK = .8; }` },
  captarsus: { p: MATT, c: `{ float f = fbm(vP * 3.); vec2 w = worley(vP * vec3(2.6, 1.0, 2.6) + 7.); float gl = 1. - smoothstep(.16, .34, w.x); vec3 c = mix(uCol * .72, uCol * 1.02, f); c = mix(c, vec3(.72,.58,.30), gl * .6); diffuseColor.rgb = c; heH = f * .25 + gl * .2; heK = .7; }` },
  capskin: { p: MATT, c: `{ float n = fbm(vP * 2.2), g = vn(vP * 5.5 + 3.); vec3 c = mix(vec3(.55,.30,.21), vec3(.78,.53,.40), n); c = mix(c, vec3(.36,.16,.10), smoothstep(.74, .84, g) * .6); c = mix(c, vec3(.92,.74,.42), smoothstep(.70, .80, vn(vP * 2.1 + 9.)) * .55); diffuseColor.rgb = c; heH = n * .25 + g * .1; heK = .7; }` },
  capspacest: { p: { roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2 }, c: `{ ${POLAR} if (gth < .692) discard; float s = vn(vec3(length(vP) * 1.2, vP.x * 2.6 + vP.z * 1.7, vP.y * 2.6)); float str = 1. - smoothstep(.0, .05, abs(s - .5)); vec3 c = mix(vec3(.05,.17,.22), vec3(.09,.27,.34), fbm(vP * 1.5)); c = mix(c, vec3(.52,.55,.52), str * .55 * heFine); diffuseColor.rgb = c; heH = str * .2; heK = .5; }` },
  capsule: { p: { roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.28, sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xfff0dc) }, c: `{ vec3 n = normalize(vP); ${POLAR} vec3 q = vP + 1.1 * vec3(vn(vP * .5), vn(vP * .5 + 5.), vn(vP * .5 + 9.));
  float f1 = fbm(vP * 1.4 + 3.), f2 = vn(vec3(dot(q, vec3(.7,.7,.1)) * 2.6, dot(q, vec3(-.7,.7,.2)) * .7, dot(q, vec3(.1,-.2,1.)) * 1.2)), f3 = vn(vec3(dot(q, vec3(-.6,.75,.3)) * 3.2, dot(q, vec3(.75,.6,.1)) * .8, dot(q, vec3(.2,.3,-.9)) * 1.4) + 5.);
  float fib = f1 * .34 + f2 * .36 + f3 * .30, w = fbm(vP * .55); vec3 c = mix(vec3(.55,.42,.33), vec3(.86,.74,.61), smoothstep(.28, .72, fib)); c *= .84 + .30 * w; c = mix(c, vec3(.60,.62,.62), (1. - smoothstep(.45, .6, w)) * .25);   /* thin places let the white of the eye through */
  float v = vn(vP * .75 + 1.3 * vec3(vn(vP * .9), vn(vP * .9 + 3.), 0.) + 21.); float ves = (1. - smoothstep(.0, .022, abs(v - .5))) * smoothstep(.42, .62, vn(vP * .28 + 11.)) * heFine; c = mix(c, vec3(.56,.13,.11), ves * .55);
  c = mix(c, vec3(.80,.66,.60), 1. - smoothstep(.69, .80, gth)); diffuseColor.rgb = c; heH = fib * .22 + w * .35; heK = .6; }` },
  capcapsule: { p: WET, c: `{ float f = vn(vP * 6.) * .6 + vn(vP * 13.) * .4; diffuseColor.rgb = mix(vec3(.74,.60,.44), vec3(.99,.88,.70), f); heH = f * .2; heK = .5; heEm = .10; }` },
  capconj: { p: WET, c: `{ float f = vn(vP * 7.); diffuseColor.rgb = mix(vec3(.62,.20,.18), vec3(.90,.50,.46), f); heH = f * .15; heK = .5; heEm = .05; }` },
  lidmuscle: { p: WET, c: `{ vec2 e = vec2((dot(vP, GN) - .7) / 1.32, dot(vP, GU)); float r = length(e), an = atan(e.y, e.x); float warp = 1.1 * (fbm(vec3(e * .28, an)) - .5); float a = sin((r + warp) * 8.5), b = sin((r + warp * 1.3) * 25. + 2. * vn(vP * .8)); float g = smoothstep(-.95, -.2, a);
  vec3 c = mix(vec3(.30,.055,.045), vec3(.56,.15,.11), g * (.7 + .3 * b)); c = mix(c, vec3(.74,.45,.36), (1. - g) * .35); c *= .84 + .3 * fbm(vP * .7); diffuseColor.rgb = c; heH = g * .35 + b * .08 * heFine; heK = .9; }` },
  tarsus: { p: WET, c: `{ float x = dot(vP, GN); float g = sin(x * 5.2 + .7 * vn(vP * .8)); vec3 c = mix(vec3(.66,.52,.40), vec3(.86,.75,.60), fbm(vP * 1.7)); c = mix(c, vec3(.92,.80,.50), smoothstep(.45, .95, g) * .5 * (.6 + .4 * vn(vP * 4.))); diffuseColor.rgb = c; heH = g * .1 + fbm(vP * 3.) * .15; heK = .7; }` },
  caruncle: { p: { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 }, c: `{ float n = fbm(vP * 2.); vec3 c = mix(vec3(.56,.17,.15), vec3(.80,.40,.35), n); if (uBody < .1) c = mix(c, vec3(.80,.52,.47), .6); vec2 w = worley(vP * 1.9 + 2.); c = mix(c, vec3(.90,.72,.46), (1. - smoothstep(.10, .24, w.x)) * uBody); float v = vn(vP * 3.1 + 6.); c = mix(c, vec3(.52,.05,.05), (1. - smoothstep(.0, .035, abs(v - .5))) * .5); diffuseColor.rgb = c; heH = n * .5 - w.x * .3; heK = .7; }` },
  hair: { p: { roughness: 0.45, specularIntensity: 0.6 }, c: `diffuseColor.rgb = vec3(.012,.008,.006); heK = 0.;` },
  vesselc: { p: WET, c: `diffuseColor.rgb = uCol * (.8 + .3 * fbm(vP * 3.));` },
});
KINDS.capspacesa = { ...KINDS.capspacest, c: KINDS.capspacest.c.replace('vec3(.05,.17,.22), vec3(.09,.27,.34)', 'vec3(.34,.44,.52), vec3(.46,.58,.66)') };
KINDS.capmuscle = { p: WET, c: `{ vec3 q = vP + .35 * vec3(vn(vP * 1.3), vn(vP * 1.3 + 4.), vn(vP * 1.3 + 8.)); vec2 w = worley(q * .72 + 5.), w1 = worley(q * 1.9 + 2.), w2 = worley(vP * 5.5); float per = smoothstep(.02, .10, w.y - w.x), en = smoothstep(.02, .13, w1.y - w1.x);
  vec3 c = mix(vec3(.30,.045,.038), vec3(.50,.105,.08), 1. - w1.x * .8); c *= mix(1., .84 + .32 * (1. - w2.x), heFine); c = mix(vec3(.46,.17,.13), c, en * .5 + .5); c = mix(vec3(.62,.38,.30), c, per * .7 + .3); c *= .86 + .26 * fbm(vP * .8); diffuseColor.rgb = c; heH = (1. - w1.x) * en * .25 + per * .12; heK = .6 * heFine; }` };
KINDS.conj.c = `{ ${POLAR} vec3 q = vP + .9 * vec3(vn(vP * .8), vn(vP * .8 + 4.), vn(vP * .8 + 8.)); float dens = smoothstep(.62, 1.05, gth);
  float n1 = vn(vec3(gc2 * 7. + .16 * q.xy, gth * 3.4) + 1.7), n2 = vn(q * 1.25 + 8.3); float v1 = 1. - smoothstep(.003, .013, abs(n1 - .5)), v2 = (1. - smoothstep(.002, .010, abs(n2 - .5))) * .55;
  float v = max(v1, v2) * dens * smoothstep(.35, .72, vn(vP * .42 + 4.)) * heFine; float a = mix(uBody * (.45 + 1.4 * pow(1. - heNV, 2.)) + smoothstep(1.1, 1.5, gth) * .12, .55, v);
  diffuseColor.rgb = mix(vec3(.74,.57,.52), vec3(.56,.09,.08), v); diffuseColor.a *= clamp(a, 0., 1.); heH = vn(vP * 3.) * .05 + v * .05; heK = .6; }`;
KINDS.capspace.c = `{ float w = fbm(vP * .5 + 1.5 * vn(vP * .3)); float st = smoothstep(.62, .9, vn(vec3(vP.x * .5, vP.y * 2.2 + 2. * w, vP.z * .5))); diffuseColor.rgb = uCol * (.30 + .45 * w) + vec3(.10) * st; diffuseColor.a *= uBody * (.7 + .7 * w + .5 * st); }`;
KINDS.capspace.p = { roughness: 0.12, clearcoat: 0.8, clearcoatRoughness: 0.1, envMapIntensity: 0.35 };
/* ---------- surfaces, second set ---------- */
const LIDFADE = ` { vec2 le = vec2((dot(vP, GN) - .6) / 23., dot(vP, GU) / (dot(vP, GU) > 0. ? 20.5 : 17.5)); heEdge = 1. - smoothstep(.84, .99, length(le)); if (heEdge < .004) discard; }`;
KINDS.sclera.c = KINDS.sclera.c.replace('c = mix(c, vec3(.42,.12,.14), v * .45);', 'c *= .975 + .05 * fbm(vP * 1.3);').replace('+ v * .05', '');
KINDS.choroid = { p: { roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.3 }, c: `{ ${POLAR} vec3 q = vec3(gc2 * 5.5, gth * 2.6) + .6 * vec3(vn(vP * .5), vn(vP * .5 + 3.), vn(vP * .5 + 7.));
  float a = vn(q * vec3(2.2, 2.2, .55) + 1.), b = vn(q * vec3(4.6, 4.6, 1.1) + 9.); float v1 = smoothstep(.36, .5, a) - smoothstep(.5, .64, a), v2 = smoothstep(.39, .5, b) - smoothstep(.5, .61, b);   /* soft bands: vessels that run from front to back and weave */
  vec3 c = vec3(.16,.045,.04) * (.85 + .3 * fbm(vP * .8)); c = mix(c, vec3(.36,.07,.055), v1 * .65); c = mix(c, vec3(.30,.06,.05), v2 * .45 * heFine); diffuseColor.rgb = c; heH = v1 * .22 + v2 * .1 * heFine; heK = .35; }` };
KINDS.capmuscle = { p: WET, c: `{ vec3 q = vP + .3 * vec3(vn(vP * 1.1), vn(vP * 1.1 + 4.), vn(vP * 1.1 + 8.)); vec2 w1 = worley(q * 4.2 + 2.), w = worley(q * .9 + 5.); float fine = 1. - w1.x, per = 1. - smoothstep(.0, .06, w.y - w.x);
  vec3 c = mix(vec3(.40,.075,.06), vec3(.56,.13,.10), fine * (.5 + .5 * heFine)); c *= .9 + .2 * fbm(vP * .7); c = mix(c, vec3(.66,.36,.30), per * .3); diffuseColor.rgb = c; heH = fine * .22 * heFine - per * .1; heK = .5; }` };
KINDS.lens = { p: { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04 }, c: `{ vec3 q = vP - uPtA; float ax = dot(q, GA); vec3 e3 = q - GA * ax; float an = atan(dot(e3, GU), dot(e3, GN)); float sut = .5 + .5 * sin(an * 34. + 2. * vn(vP * 1.5));
  vec3 c = mix(vec3(.82,.74,.47), vec3(.95,.91,.70), .55 + .18 * sut * heFine); c *= .94 + .1 * fbm(vP * .8); diffuseColor.rgb = mix(vec3(.006,.004,.004), c, uSect); heH = sut * .03; heK = .3; }` };
KINDS.caplens = { p: { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06 }, c: `{ vec3 q = vP - uPtA; float ax = dot(q, GA); float rr = length(q - GA * ax); float rn = length(vec2(rr / uCol.x, ax / uCol.y)); float lam = .5 + .5 * sin(rn * 44. + 1.5 * vn(vP * 2.));
  vec3 c = mix(vec3(.82,.68,.34), vec3(.94,.89,.67), smoothstep(.36, .62, rn)); c = mix(c, c * .93, lam * .5 * heFine * smoothstep(.3, .6, rn));   /* nucleus, then the layered cortex */
  c = mix(c, vec3(.72,.59,.30), (1. - smoothstep(.0, .035, abs(rn - .49))) * .3); c = mix(c, vec3(.99,.98,.93), smoothstep(.905, .955, rn));   /* edge of the nucleus; the capsule */
  diffuseColor.rgb = c; heH = lam * .03; heK = .3; }` };
KINDS.conj.c = `{ ${POLAR} float w = fbm(vP * .9); float a = uBody * (.42 + .25 * w + 1.3 * pow(1. - heNV, 2.)) + smoothstep(1.1, 1.5, gth) * .12;
  diffuseColor.rgb = mix(vec3(.80,.66,.62), vec3(.92,.80,.76), w); diffuseColor.a *= clamp(a, 0., 1.); heH = vn(vP * 3.) * .05; heK = .6; }`;
KINDS.captarsus = { p: MATT, c: `{ vec3 s = vec3(dot(vP, GN) * 3.2, dot(vP, GU) * .45, dot(vP, GA) * 2.2); float g = vn(s + 7.) * .6 + vn(s * 2.1 + 3.) * .4; float gl = smoothstep(.52, .68, g), f = fbm(vP * 3.);
  vec3 c = mix(uCol * .78, uCol * 1.04, f); c = mix(c, vec3(.90,.78,.44), gl * .7); diffuseColor.rgb = c; heH = f * .2 + gl * .2; heK = .7; }` };
Object.assign(KINDS, {
  /* Tenon's capsule: a thin, wet, translucent sheet with fine fibres; the sclera, its vessels and the muscles show through it */
  tenonf: { film: 1, p: { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.16, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, c: `{ ${POLAR} vec3 q = vP + .8 * vec3(vn(vP * .6), vn(vP * .6 + 5.), vn(vP * .6 + 9.));
  float f1 = vn(vec3(gc2 * 26. + .7 * vn(q * .8), gth * 2.2)), f2 = vn(vec3(gc2 * 60., gth * 4. + f1)); float fib = f1 * .6 + f2 * .4, w = fbm(vP * .45);
  float a = uBody * (.48 + .22 * w + .22 * smoothstep(.35, .8, fib) * heFine) + .30 * pow(1. - heNV, 2.2);
  vec3 c = mix(vec3(.80,.74,.68), vec3(.97,.94,.88), smoothstep(.3, .8, fib)); c = mix(c, vec3(.90,.80,.76), w * .3);
  diffuseColor.rgb = c; diffuseColor.a *= clamp(a, 0., 1.); heH = fib * .10 * heFine + w * .12; heK = .5; }` },
  /* the vitreous: a clear gel, seen by its shine */
  gel: { film: 1, p: { roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.336 }, c: `{ float w = fbm(vP * .4); diffuseColor.rgb = vec3(.80,.90,.95); diffuseColor.a *= clamp(.035 + .05 * w + .22 * pow(1. - heNV, 2.2), 0., 1.); heH = w * .08; heK = .3; }` },
  /* a space that can hold local anaesthetic: soft, clear blue */
  laspace: { film: 1, p: { roughness: 0.6, clearcoat: 0 }, c: `{ float fr = pow(1. - heNV, 1.6); diffuseColor.rgb = uCol * (.88 + .24 * fbm(vP * .35)); diffuseColor.a *= clamp(uBody * (.22 + .78 * pow(heNV, 1.4)), 0., 1.); heEm = .45; }` },
  laspaceg: { film: 1, p: { roughness: 0.6, clearcoat: 0 }, c: `{ ${POLAR} float fr = pow(1. - heNV, 1.6); diffuseColor.rgb = uCol * (.88 + .24 * fbm(vP * .35)); diffuseColor.a *= clamp(uBody * (.30 + .70 * pow(heNV, 1.2)), 0., 1.) * smoothstep(1.26, 1.62, gth); heEm = .45; }` },
  cvessel: { p: { roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }, c: `{ vec3 c = vec3(.60,.06,.05);
#ifdef HE_SLEEVE
  c = mix(vec3(.64,.065,.05), vec3(.34,.04,.09), vFade);
#endif
  diffuseColor.rgb = c * (.85 + .3 * fbm(vP * 2.)); heEm = .10; }` },
  lidfat: { ...KINDS.fat, a2c: 1, c: KINDS.fat.c + LIDFADE },
});
{ const flat = KINDS.fat.c.replace('* FATB', '* .3'); KINDS.capfat = { ...KINDS.capfat, c: flat }; KINDS.capfatx = { ...KINDS.capfatx, c: flat + FATFADE }; }
{ const b = KINDS.bone.c, i0 = b.indexOf('float ed ='), e1 = 'smoothstep(.1, .7, ed);', i1 = b.indexOf(e1) + e1.length; KINDS.bonep = { ...KINDS.bone, c: i0 > 0 && i1 > i0 ? b.slice(0, i0) + '{ float ed = 1. - smoothstep(uBody - 1.2, uBody, length(vP - uPtA)); if (ed < .004) discard; heEdge = ed; c *= 1.22; }' + b.slice(i1) : b }; }
KINDS.skin = { ...KINDS.skin, c: KINDS.skin.c.replace('heEdge = 1. - smoothstep(44., 58., length(vP * vec3(1., 1.15, .6))); if (heEdge < .004) discard;', LIDFADE) };
KINDS.lidmuscle = { ...KINDS.lidmuscle, a2c: 1, c: KINDS.lidmuscle.c + LIDFADE };
/* ---------- surfaces, third set ---------- */
/* Tenon's capsule: thin, matt, warm grey, fine fibres; no glare */
KINDS.tenonf = { film: 1, p: { roughness: 0.62, clearcoat: 0.18, clearcoatRoughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, c: `{ ${POLAR} vec3 q = vP + .8 * vec3(vn(vP * .6), vn(vP * .6 + 5.), vn(vP * .6 + 9.));
  float f1 = vn(vec3(gc2 * 26. + .7 * vn(q * .8), gth * 2.2)), f2 = vn(vec3(gc2 * 64., gth * 4. + f1)), f3 = vn(vec3(gc2 * 150., gth * 7. + f2)); float fib = f1 * .5 + f2 * .32 + f3 * .18 * heFine, w = fbm(vP * .45);
  float a = uBody * (.46 + .20 * w + .24 * smoothstep(.35, .8, fib) * heFine) + .20 * pow(1. - heNV, 2.2);
  vec3 c = mix(vec3(.38,.33,.29), vec3(.64,.585,.52), smoothstep(.3, .8, fib)); c = mix(c, vec3(.54,.43,.39), w * .3);
  diffuseColor.rgb = c; diffuseColor.a *= clamp(a, 0., 1.); heH = fib * .16 * heFine + w * .10; heK = .5; }` };
/* the sclera shows the space under the lifted edge of the capsule: a soft shadow, with the colour the space has on the cut faces */
KINDS.sclera = { ...KINDS.sclera, c: KINDS.sclera.c + ` diffuseColor.rgb *= vec3(.78,.82,.86); if (uWin2.y > 0.) { float s2 = heWinSdW(vP, uWin2); float g = s2 > 0. ? exp(-s2 / 1.3) : smoothstep(-1.1, 0., s2) * .6; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.045,.12,.16), g * .82); }` };
/* the conjunctiva: clear and faintly pink, so that the white of the eye keeps its detail under it */
KINDS.conj = { ...KINDS.conj, c: KINDS.conj.c.replace('mix(vec3(.80,.66,.62), vec3(.92,.80,.76), w)', 'mix(vec3(.50,.40,.38), vec3(.62,.51,.48), w)').replace('uBody * (.42 + .25 * w + 1.3 * pow(1. - heNV, 2.))', 'uBody * (.20 + .20 * w + 1.3 * pow(1. - heNV, 2.))') };
/* the three spaces: soft, even, never white */
KINDS.laspace = { film: 1, p: { roughness: 0.9, clearcoat: 0 }, c: `{ diffuseColor.rgb = uCol * (.92 + .16 * fbm(vP * .3)); diffuseColor.a *= clamp(uBody * (.46 + .40 * pow(heNV, 1.1)), 0., 1.); heEm = .26; }` };
KINDS.laspacep = { film: 1, p: { roughness: 0.9, clearcoat: 0 }, c: `{ diffuseColor.rgb = uCol * (.92 + .16 * fbm(vP * .3)); diffuseColor.a *= clamp(uBody * (.07 + .50 * pow(heNV, 1.8)), 0., 1.); heEm = .26; }` };
KINDS.laspaceg = { film: 1, p: { roughness: 0.9, clearcoat: 0 }, c: `{ ${POLAR} diffuseColor.rgb = uCol * (.92 + .16 * fbm(vP * .3)); diffuseColor.a *= clamp(uBody * (.46 + .40 * pow(heNV, 1.1)), 0., 1.) * smoothstep(1.26, 1.62, gth); heEm = .26; }` };
/* the retina: curved, slightly see-through, with fine vessels; the far wall, seen through the window, is darker and set back */
KINDS.retina = { p: { roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25 }, c: `{ ${POLAR} float n = fbm(vP * .8); vec3 c = vec3(.70,.31,.17) * (.90 + .20 * n); c = mix(c, vec3(.58,.21,.10), smoothstep(.45, .75, vn(vP * 2.2)) * .25);
  vec3 q = vec3(gc2 * 4.2, gth * 2.4) + .55 * vec3(vn(vP * .45), vn(vP * .45 + 3.), vn(vP * .45 + 7.)); float a = vn(q * vec3(2.4, 2.4, .7) + 2.), b = vn(q * vec3(5.2, 5.2, 1.5) + 11.);
  float v1 = 1. - smoothstep(.0, .028, abs(a - .5)), v2 = 1. - smoothstep(.0, .022, abs(b - .5)); c = mix(c, vec3(.50,.09,.07), v1 * .55 * heFine); c = mix(c, vec3(.46,.10,.08), v2 * .32 * heFine);   /* fine vessels */
  c = mix(c, vec3(.36,.10,.07), .16 * smoothstep(.4, .9, vn(vP * 1.3 + 5.)));   /* the choroid shows faintly through */
  c *= mix(.62, 1.06, pow(heNV, .7));   /* it curves away from the eye of the viewer */
  float rel = (vViewPosition.z + (viewMatrix * vec4(0., 0., 0., 1.)).z) / GR; float far = smoothstep(-.2, .85, rel); c = mix(c, vec3(.30,.09,.06), .55 * far); heDim = 1. - .62 * far;   /* the far wall: in shadow, deep inside the eye */
  diffuseColor.rgb = c; heH = n * .1 + (v1 + v2) * .06 * heFine; heK = .4; }` };
/* the ciliary body from outside: fine ridges that run from front to back */
KINDS.ciliary = { p: { roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 }, c: `{ ${POLAR} float an = atan(gc2.y, gc2.x); float wob = vn(vP * 1.1) * 2.4 + vn(vP * 3.3) * .8; float st = .5 + .5 * sin(an * 118. + wob); float fine = .5 + .5 * sin(an * 310. + 2. * wob);
  vec3 c = uCol * (.86 + .26 * fbm(vP * .9)); c = mix(c * .93, c * 1.09, st * (.4 + .6 * heFine)); c = mix(c, c * 1.06, fine * .3 * heFine); c = mix(c, c * vec3(1.12, 1.0, .9), fbm(vP * .4) * .5); diffuseColor.rgb = c; heH = st * .10 * heFine + fine * .04 * heFine + fbm(vP * 2.) * .10; heK = .55; }` };
/* cut nerve: yellow, without the glare */
KINDS.capnerve = { ...KINDS.capnerve, c: KINDS.capnerve.c.replace('vec3(.95,.86,.62), vec3(1.,.72,.08)', 'vec3(.90,.80,.54), vec3(.95,.69,.10)').replace('heEm = .12', 'heEm = .04') };
/* ---------- what is drawn ---------- */
const GLOBE = ['sclera', 'cornea', 'iris', 'lens'], INNER = ['choroid', 'retina', 'ciliary_body', 'zonule', 'macula', 'optic_disc'], SPACES = ['vitreous', 'anterior_chamber'];
const TEN = ['tenon_capsule'], MEMB = ['conjunctiva_bulbar', ...TEN];
const EOM = ['superior_rectus', 'inferior_rectus', 'medial_rectus', 'lateral_rectus', 'superior_oblique', 'inferior_oblique', 'levator_palpebrae_superioris'], MUS = [...EOM, 'common_tendinous_ring', 'trochlea'];
const LIDS = ['lid_skin', 'orbicularis_oculi_palpebral', 'tarsal_plate_upper', 'tarsal_plate_lower', 'conjunctiva_palpebral', 'lid_fat', 'eyelashes', 'lacrimal_caruncle', 'plica_semilunaris', 'levator_aponeurosis'];
const FATS = ['fat_extraconal', 'fat_intraconal'], ON = ['optic_nerve', 'optic_nerve_sheath', 'optic_nerve_arachnoid', 'subarachnoid_space', 'ciliary_ganglion'];
const BONES = ['bone_ethmoid', 'bone_frontal', 'bone_lacrimal_r', 'bone_maxilla_r', 'bone_nasal_r', 'bone_palatine_r', 'bone_sphenoid', 'bone_zygomatic_r'];
const NV_MOTOR = ['oculomotor_nerve', 'superior_branch_of_oculomotor_nerve', 'inferior_branch_of_oculomotor_nerve', 'abducens_nerve', 'trochlear_nerve_bp4'];
const NV_CIL = ['short_ciliary_nerves', 'long_ciliary_nerve', 'nasociliary_nerve', 'communicating_branch_of_nasociliary_nerve_with_ciliary_ganglion'];
const NV_OUT = ['frontal_nerve', 'supra_orbital_nerve', 'supratrochlear_nerve', 'lacrimal_nerve'];
const ART = ['ophthalmic_artery', 'lacrimal_artery', 'long_posterior_ciliary_arteries', 'short_posterior_ciliary_arteries', 'central_retinal_artery', 'central_retinal_artery_origin'], VEIN = ['central_retinal_vein', 'superior_ophthalmic_vein', 'inferior_ophthalmic_vein'];
/* left out on purpose: the vortex vein parts (placement not sourced; the dossier asks for the exit coordinates to be read first) and the stored
   suspensory ligament (it sits at mid-globe level in this pack). Both are listed in the viewer report. */
const SKIP = ['vortex_vein_exits', 'vortex_veins', 'suspensory_ligament', 'limbus', 'st_cannula', 'st_opening', 'pb_needle_inferotemporal', 'pb_needle_medial', 'rb_needle', 'rb_needle_first'];
const set = (ids, v, o = {}) => { for (const id of ids) o[id] = v; return o; };
/* kind, options and cut face of each part. cap: [kind, colour, order, options]; later caps win where two parts overlap on the cut */
const C3 = (r, g, b) => new THREE.Vector3(r, g, b);
function partSpec(m) {
  const id = m.id;
  if (id === 'tenon_capsule') return { kind: 'tenonf', cutOff: 3.4, specK: .16, body: .8, edge: new THREE.Vector4(.86, .80, .70, .5), flags: ['HE_WIN'], order: 44, noShadow: 1, cap: ['capcapsule', null, 40] };
  if (id === 'ciliary_body') return { kind: 'ciliary', col: C3(.27, .16, .12), cutOff: 0.9, cap: ['capuvea', C3(.24, .11, .08), 33] };
  if (id === 'vitreous') return { kind: 'gel', order: 39, noShadow: 1, specK: .8, cap: ['capspace', C3(.72, .84, .90), 60, { body: .11 }] };
  if (id === 'lid_fat') return { kind: 'lidfat', cap: ['capfat', null, 9] };
  if (id === 'ciliary_ganglion') return { kind: 'nervemesh', cap: ['capnerve', null, 47] };
  if (id === 'levator_aponeurosis') return { kind: 'tendon', col: C3(.86, .80, .68), dir: [0, 1, 0.15], cap: ['capfibrous', C3(.90, .84, .72), 22] };
  if (id === 'conjunctival_vessels') return { kind: 'cvessel', cutOff: 4.4, flags: ['HE_WIN', 'HE_SLEEVE'], edge: new THREE.Vector4(.6, .1, .1, .02), noShadow: 1 };
  if (id === 'episcleral_vessels') return { kind: 'cvessel', cutOff: 1.8, flags: ['HE_WIN', 'HE_SLEEVE'], edge: new THREE.Vector4(.6, .1, .1, .02), noShadow: 1 };
  if (id === 'la_subtenon' || id === 'la_peribulbar' || id === 'la_retrobulbar') return { kind: id === 'la_subtenon' ? 'laspaceg' : id === 'la_peribulbar' ? 'laspacep' : 'laspace', col: id === 'la_subtenon' ? C3(.20, .66, .92) : id === 'la_peribulbar' ? C3(.14, .40, .98) : C3(.44, .34, .98), body: id === 'la_subtenon' ? .78 : id === 'la_retrobulbar' ? .9 : .8, specK: .08, order: id === 'la_subtenon' ? 45 : 53, noShadow: 1 };
  if (id === 'frontal_bone_trochlear_fovea') return { kind: 'bonep', sheet: 1, body: 7.6 };
  if (id === 'tenon_capsule') return { kind: 'capsule', sheet: 1, cutOff: 3.4, edge: new THREE.Vector4(1.0, .86, .66, .34), flags: ['HE_WIN'], cap: ['capcapsule', null, 40] };
  if (id === 'sub_tenon_space') return { capOnly: 1, cutOff: 3.4, cap: ['capspacest', null, 12] };
  if (id === 'conjunctiva_bulbar') return { kind: 'conj', cutOff: 4.4, specK: .025, body: .1, edge: new THREE.Vector4(.80, .36, .32, .38), flags: ['HE_WIN'], order: 46, noShadow: 1, cap: ['capconj', null, 41] };
  if (id === 'conjunctiva_palpebral') return { kind: 'caruncle', body: 0, cap: ['capconj', null, 25] };
  if (id === 'lid_skin') return { kind: 'skin', col: C3(.235, .115, .068), cap: ['capskin', null, 24] };
  if (id === 'orbicularis_oculi_palpebral') return { kind: 'lidmuscle', cap: ['capmuscle', null, 21] };
  if (id === 'tarsal_plate_upper' || id === 'tarsal_plate_lower') return { kind: 'tarsus', cap: ['captarsus', C3(.60, .46, .33), 23] };
  if (id === 'lid_fat') return { kind: 'fat', cap: ['capfat', null, 9] };
  if (id === 'eyelashes') return { kind: 'hair' };
  if (id === 'lacrimal_caruncle' || id === 'plica_semilunaris') return { kind: 'caruncle', body: id === 'lacrimal_caruncle' ? .55 : 0, cap: ['capconj', null, 26] };
  if (id === 'iris') return { kind: 'iris', cap: ['capuvea', C3(.20, .10, .06), 34] };
  if (id === 'cornea') return { kind: 'cornea', cap: ['capcornea', null, 36], order: 48 };
  if (id === 'anterior_chamber') return { capOnly: 1, cap: ['capspace', C3(.62, .86, .98), 61, { body: .34 }] };
  if (id === 'vitreous') return { capOnly: 1, cap: ['capspace', C3(.72, .84, .90), 60, { body: .11 }] };
  if (id === 'ciliary_body') return { kind: 'flat', col: C3(.15, .08, .055), cutOff: 0.9, cap: ['capuvea', C3(.24, .11, .08), 33] };
  if (id === 'sclera') return { kind: 'sclera', cutOff: 1.8, flags: ['HE_WIN'], edge: new THREE.Vector4(.97, .96, .92, .3), cap: ['capsclera', null, 30] };
  if (id === 'choroid') return { kind: 'choroid', cutOff: 0.9, flags: ['HE_WIN'], edge: new THREE.Vector4(.42, .10, .08, .25), cap: ['capchoroid', null, 31] };
  if (id === 'retina') return { kind: 'retina', flags: ['HE_WIN'], edge: new THREE.Vector4(.95, .74, .50, .22), cap: ['capretina', null, 32] };
  if (id === 'sub_tenon_space') return { capOnly: 1, cutOff: 1.8, cap: ['capflat', C3(.10, .03, .03), 12] };
  if (id === 'optic_nerve_arachnoid') return { kind: 'tendon', col: C3(.80, .76, .70), cap: ['capfibrous', C3(.80, .72, .62), 46] };
  if (id === 'subarachnoid_space') return { capOnly: 1, cap: ['capspacesa', null, 43] };
  if (id === 'sclera') return { kind: 'sclera', cap: ['capflat', C3(.86, .84, .80), 30] };
  if (id === 'choroid') return { kind: 'flat', col: C3(.30, .085, .07), cap: ['capflat', C3(.36, .08, .06), 31] };
  if (id === 'retina') return { kind: 'retina', cap: ['capflat', C3(.93, .70, .42), 32] };
  if (id === 'ciliary_body') return { kind: 'flat', col: C3(.15, .08, .055), cap: ['capuvea', C3(.24, .11, .08), 33] };
  if (id === 'iris') return { kind: 'iris', cap: ['capflat', C3(.20, .10, .06), 34] };
  if (id === 'lens') return { kind: 'lens', cap: ['caplens', null, 35] };
  if (id === 'cornea') return { kind: 'cornea', cap: ['capflat', C3(.60, .73, .80), 36], order: 48 };
  if (id === 'zonule') return { kind: 'zonule', sheet: 1, order: 41 };
  if (id === 'macula') return { kind: 'macula', sheet: 1, order: 41 };
  if (id === 'optic_disc') return { kind: 'disc', sheet: 1, order: 41 };
  if (id === 'vitreous') return { capOnly: 1, cap: ['capspace', C3(.72, .82, .86), 60, { body: 0.16 }] };
  if (id === 'anterior_chamber') return { capOnly: 1, cap: ['capspace', C3(.70, .84, .90), 61, { body: 0.14 }] };
  if (id === 'conjunctiva_bulbar') return { kind: 'conj', sheet: 1, specK: 0.16, body: 0.1, edge: new THREE.Vector4(0.80, 0.36, 0.32, 0.38), flags: ['HE_LIFT', 'HE_WIN'], order: 46, noShadow: 1, cutOff: 4.4 };
  if (id === 'tenon_anterior' || id === 'tenon_posterior') return { kind: 'tenon', body: 0.42, edge: new THREE.Vector4(0.95, 0.90, 0.80, 0.6), flags: ['HE_LIFT', 'HE_WIN'], order: 44, noShadow: 1, cutOff: 3.4, cap: ['capflat', C3(.99, .76, .46), 40] };
  if (id === 'tenon_cuff') return { kind: 'tenon', body: 0.42, order: 44, noShadow: 1, cutOff: 3.4 };
  if (id === 'tenon_sleeves') return { kind: 'tenon', sheet: 1, body: 0.38, flags: ['HE_LIFT', 'HE_SLEEVE'], order: 43, noShadow: 1 };
  if (id === 'intermuscular_septum') return { kind: 'membrane', sheet: 1, col: C3(.85, .80, .70), body: 0.32, flags: ['HE_TENT'], order: 42, noShadow: 1 };
  if (id === 'periorbita') return { kind: 'membrane', sheet: 1, col: C3(.84, .78, .66), body: 0.22, order: 41, noShadow: 1 };
  if (id === 'orbital_septum') return { kind: 'membrane', sheet: 1, col: C3(.86, .80, .70), body: 0.5, flags: ['HE_TENT'], order: 50, noShadow: 1 };
  if (m.kind === 'muscle') return { muscle: 1, cap: ['capmuscle', null, id.startsWith('orbicularis') ? 21 : 20] };
  if (id === 'common_tendinous_ring' || id === 'trochlea') return { kind: 'tendon', col: C3(.84, .78, .66), cap: ['capfibrous', C3(.86, .80, .70), 22] };
  if (id === 'levator_aponeurosis') return { kind: 'tendon', col: C3(.84, .78, .66), dir: [0, -0.5, 1], cap: ['capfibrous', C3(.86, .80, .70), 22] };
  if (id.startsWith('check_ligament')) return { kind: 'tendon', col: C3(.80, .74, .62), cap: ['capflat', C3(.84, .78, .68), 22] };
  if (id.startsWith('tarsal_plate')) return { kind: 'tendon', col: C3(.72, .56, .44), dir: [0, 1, 0], cap: ['capflat', C3(.80, .64, .50), 23] };
  if (id === 'ciliary_ganglion') return { kind: 'nervemesh' };
  if (id === 'optic_nerve') return { kind: 'nervemesh', cap: ['capnerve', null, 45] };
  if (id === 'optic_nerve_sheath') return { kind: 'tendon', col: C3(.82, .78, .70), cap: ['capfibrous', C3(.90, .85, .76), 44] };
  if (id.startsWith('fat_')) return { kind: 'fat', flags: ['HE_TENT'], ghost: 52, cap: ['capfat', null, id === 'fat_extraconal' ? 10 : 11] };
  if (id === 'lacrimal_gland') return { kind: 'gland', cap: ['capgland', null, 12] };
  if (id === 'lacrimal_sac') return { kind: 'flat', col: C3(.52, .34, .28) };
  if (id === 'conjunctiva_palpebral') return { kind: 'mucosa', sheet: 1, flags: ['HE_TENT'] };
  if (id === 'lid_margins') return { kind: 'lidmargin', sheet: 1, col: C3(.30, .15, .115), flags: ['HE_FRONT'] };
  if (id === 'lid_skin') return { kind: 'skin', sheet: 1, col: C3(.235, .115, .068), flags: ['HE_TENT', 'HE_FRONT'], ghost: 54 };
  if (m.kind === 'bone') return { kind: 'bone', sheet: 1, body: 39 };
  if (m.kind === 'fluid') return { kind: 'fluid', col: new THREE.Color(LA_COL), body: 0.8, flags: ['HE_REV'], order: m.group === 'block_subtenon' ? 40 : 53, noShadow: 1, relax: m.group !== 'block_subtenon' };
  return null;
}
const MUSCLES = [
  { id: 'superior_rectus', n: 'Superior rectus', nerve: 'Oculomotor nerve (III), superior division', paths: ['superior_branch_of_oculomotor_nerve'], action: 'Elevation; also intorsion and adduction.', route: 'Inside the cone.' },
  { id: 'inferior_rectus', n: 'Inferior rectus', nerve: 'Oculomotor nerve (III), inferior division', paths: ['inferior_branch_of_oculomotor_nerve'], action: 'Depression; also extorsion and adduction.', route: 'Inside the cone.' },
  { id: 'medial_rectus', n: 'Medial rectus', nerve: 'Oculomotor nerve (III), inferior division', paths: ['inferior_branch_of_oculomotor_nerve'], action: 'Adduction.', route: 'Inside the cone.' },
  { id: 'lateral_rectus', n: 'Lateral rectus', nerve: 'Abducens nerve (VI)', paths: ['abducens_nerve'], action: 'Abduction.', route: 'Inside the cone.' },
  { id: 'superior_oblique', n: 'Superior oblique', nerve: 'Trochlear nerve (IV)', paths: ['trochlear_nerve_bp4'], action: 'Intorsion; also depression and abduction.', route: 'Outside the cone.' },
  { id: 'inferior_oblique', n: 'Inferior oblique', nerve: 'Oculomotor nerve (III), inferior division', paths: ['inferior_branch_of_oculomotor_nerve'], action: 'Extorsion; also elevation and abduction.', route: 'Inside the cone.' },
  { id: 'levator_palpebrae_superioris', n: 'Levator palpebrae superioris', nerve: 'Oculomotor nerve (III), superior division', paths: ['superior_branch_of_oculomotor_nerve'], action: 'Raises the upper lid.', route: 'Inside the cone.' },
];
const PATH_NAME = { oculomotor_nerve: 'Oculomotor nerve (III)', superior_branch_of_oculomotor_nerve: 'III, superior division', inferior_branch_of_oculomotor_nerve: 'III, inferior division', abducens_nerve: 'Abducens nerve (VI)', trochlear_nerve_bp4: 'Trochlear nerve (IV)',
  short_ciliary_nerves: 'Short ciliary nerves', long_ciliary_nerve: 'Long ciliary nerve', nasociliary_nerve: 'Nasociliary nerve', frontal_nerve: 'Frontal nerve', lacrimal_nerve: 'Lacrimal nerve', supra_orbital_nerve: 'Supra-orbital nerve', supratrochlear_nerve: 'Supratrochlear nerve',
  ophthalmic_artery: 'Ophthalmic artery', central_retinal_artery: 'Central retinal artery', superior_ophthalmic_vein: 'Superior ophthalmic vein', inferior_ophthalmic_vein: 'Inferior ophthalmic vein', central_retinal_vein: 'Central retinal vein', central_retinal_artery_origin: 'Central retinal artery' };
const PART_NAME = { lid_skin: 'Skin of the lids', orbicularis_oculi_palpebral: 'Orbicularis oculi', orbicularis_oculi_orbital: 'Orbicularis oculi', levator_palpebrae_superioris: 'Levator palpebrae superioris', conjunctiva_bulbar: 'Conjunctiva' };

/* ---------- the figure (introduction to the eye blocks: no needles, no cannula, no fluid) ---------- */
export async function mountEye(host, opts = {}) {
  const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const small = () => host.clientWidth < 560;
  host.innerHTML = `<div class="he"><div class="he-nav" role="group" aria-label="What to show"></div><div class="he-stage"><canvas role="img" aria-label="${esc(opts.label || 'Rotatable model of the right eye in its orbit, with its coats, the capsule round it, its muscles, nerves and fat')}"></canvas><svg class="he-lines" aria-hidden="true"></svg><div class="he-labels" aria-hidden="true"></div><p class="he-cap" hidden></p><span class="he-load">${esc(opts.loading || 'Loading the eye…')}</span></div><div class="he-side"></div></div>`;
  const CPATAG = 'constructed from published anatomy';
  host.querySelector('.he-stage').insertAdjacentHTML('beforeend', '<p class="he-key" hidden><em>\u25C6</em>constructed from published anatomy</p>'); const keyEl = host.querySelector('.he-stage .he-key');
  const stage = host.querySelector('.he-stage'), canvas = host.querySelector('canvas'), svg = host.querySelector('.he-lines'), labBox = host.querySelector('.he-labels'), capEl = host.querySelector('.he-cap'), sideEl = host.querySelector('.he-side'), navEl = host.querySelector('.he-nav');
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' }); if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2'); }
  catch (e) { host.innerHTML = '<p class="note">This 3D figure needs WebGL, which this browser has switched off.</p>'; return null; }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.88; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x05070a, 1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.environment = studioEnv(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 6, 1500); camera.position.set(-40, 20, 160);
  const key = new THREE.DirectionalLight(0xfff0dc, 1.7); key.position.set(-70, 95, 120); scene.add(key); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 40, far: 340 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.25; key.shadow.radius = 4;
  const fill = new THREE.DirectionalLight(0xfff3e4, 0.5); fill.position.set(100, 20, 60); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(30, 70, -120); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdfe6f2, 0x2a2420, 0.4));
  const head = new THREE.DirectionalLight(0xfff6ea, 0.5); head.position.set(-0.25, 0.35, 1); camera.add(head); camera.add(head.target); head.target.position.set(0, 0, -1); scene.add(camera);
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false; controls.minDistance = 35; controls.maxDistance = 520; controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.7;
  canvas.style.touchAction = 'pan-y';   /* OrbitControls sets none; a vertical swipe must still scroll the page */

  const [J, buf, BK] = await Promise.all([getJ('eye.json'), getB('eye.bin'), Promise.resolve({})]).catch(err => { const l = host.querySelector('.he-load'); if (l) l.textContent = opts.failed || 'The rotating eye could not be loaded. The text and tables on this page give the same anatomy in words.'; throw err; });
  const GF = J.globe_frame, C0 = GF.centre, LM = J.landmarks;
  const toS = p => new THREE.Vector3(p[0] - C0[0], p[2] - C0[2], -(p[1] - C0[1])), dirS = d => new THREE.Vector3(d[0], d[2], -d[1]).normalize();
  const A = dirS(GF.axis_anterior), Nn = dirS(GF.nasal), Uu = dirS(GF.up), GRAD = GF.outer_scleral_radius_mm;
  const gp = (th, ph, r = GRAD) => { th *= DEG; ph *= DEG; return A.clone().multiplyScalar(Math.cos(th)).addScaledVector(Nn, Math.sin(th) * Math.cos(ph)).addScaledVector(Uu, Math.sin(th) * Math.sin(ph)).multiplyScalar(r); };
  const scenePos = m => { const src = new Float32Array(buf, m.pos_offset, m.vert_count * 3), pos = new Float32Array(src.length); for (let i = 0; i < src.length; i += 3) { pos[i] = src[i] - C0[0]; pos[i + 1] = src[i + 2] - C0[2]; pos[i + 2] = -(src[i + 1] - C0[1]); } return pos; };
  const M = Object.fromEntries(J.meshes.map(m => [m.id, m]));
  const irisPos = scenePos(M.iris); let irr = 0; for (let i = 0; i < irisPos.length; i += 3) { const ax = irisPos[i] * A.x + irisPos[i + 1] * A.y + irisPos[i + 2] * A.z; irr = Math.max(irr, Math.hypot(irisPos[i] - A.x * ax, irisPos[i + 1] - A.y * ax, irisPos[i + 2] - A.z * ax)); }
  const FRAME = frameGLSL({ A: A.toArray(), N: Nn.toArray(), U: Uu.toArray(), R: GRAD, pup: J.dimensions_built_mm.pupil_diameter / 2, irr });
  const SH = { uCutA: { value: new THREE.Vector4(0, 1, 0, 1e9) }, uCutB: { value: new THREE.Vector4(0, 0, 0, -1e9) }, uSect: { value: 0 } };
  const STrev = { value: new THREE.Vector4(0, 0, 0, 0) }, STliftA = { value: new THREE.Vector4() }, STliftB = { value: new THREE.Vector4() }, STliftT = { value: 0 };
  const FRONT = { value: 0 }; const orbitMid = A.clone().multiplyScalar(-14);

  function tissue(kind, o = {}) {
    const K = KINDS[kind], pass = o.pass || 'main', flags = (o.flags || []).slice(); if (K.film) flags.push('HE_FILM'); if (o.tube) flags.push('HE_TUBE'); let m;
    if (pass === 'sb' || pass === 'sf') { const op = pass === 'sb' ? THREE.IncrementWrapStencilOp : THREE.DecrementWrapStencilOp;
      m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: pass === 'sb' ? THREE.BackSide : THREE.FrontSide, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op, transparent: !!o.trans }); }
    else { m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.5, ...K.p, side: o.side != null ? o.side : (o.sheet || pass === 'cap' ? THREE.DoubleSide : THREE.FrontSide) });
      if (K.film) { m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; }
      if (pass === 'cap') Object.assign(m, { stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp }); }
    const u = { uMode: { value: o.mode || 0 }, uFade: { value: 1 }, uHi: { value: 0 }, uHiCol: { value: new THREE.Color(LA_COL) }, uBody: { value: o.body == null ? 1 : o.body }, uSpecK: { value: o.specK == null ? 1 : o.specK }, uDirF: { value: o.dir ? new THREE.Vector3(...o.dir).normalize() : A.clone() },
      uCol: { value: o.col || new THREE.Vector3(1, 1, 1) }, uPtA: { value: o.pt || new THREE.Vector3() }, uWin: { value: new THREE.Vector4(0, -10, 0, 0) }, uEdge: { value: o.edge || new THREE.Vector4(0.80, 0.42, 0.36, 0.4) }, uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uWin2: { value: new THREE.Vector4(0, -10, 0, 0) }, uCurl: { value: 0 },
      uRev: o.rev || (flags.includes('HE_LIFT') ? STrev : { value: new THREE.Vector4(0, 0, 0, 1e6) }), uLiftA: STliftA, uLiftB: STliftB, uLiftT: STliftT, uWrap: { value: new THREE.Vector3(0.46, 0.2, 0.11).multiplyScalar(kind === 'fat' || kind === 'capfat' ? 0.7 : 1) },
      uTentP: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uTentD: { value: [new THREE.Vector4(0, 0, 1, 1), new THREE.Vector4(0, 0, 1, 1)] }, uFront: FRONT };
    if (o.cutU) Object.assign(u, o.cutU);
    if (K.a2c) m.alphaToCoverage = true;   /* soft edges where skin and bone are cropped: no speckle */
    m.userData.u = u; m.defines = Object.assign({}, m.defines, Object.fromEntries(flags.map(f => [f, 1])));
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, SH, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + FRAME + VPARS)      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VMAIN).replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef HE_FRONT\n{ vec4 hq = projectionMatrix * (mvPosition + vec4(0., 0., uFront, 0.)); gl_Position.z = hq.z / hq.w * gl_Position.w; }\n#endif');
      let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + FRAME + FPARS + (K.soft ? 'uniform vec3 uWrap;\n' : ''))
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (heCut(vP)) discard;
#ifdef HE_WIN
  heSd = heWinSd(vP); if (heSd < 0.) discard;
#endif
#ifdef HE_REV
  if (distance(vP, uRev.xyz) > uRev.w) discard;
#endif`);
      if (m.isMeshPhysicalMaterial) {
        if (K.soft) f = f.replace('#include <lights_physical_pars_fragment>', SKIN_LIT);
        f = f.replace('#include <color_fragment>', `#include <color_fragment>
  hePx = length(fwidth(vP)); heFine = 1. - smoothstep(.08, .45, hePx); heNV = abs(dot(normalize(vNormal), normalize(vViewPosition)));
  ${K.c}
#ifdef HE_WIN
  { float e = 1. - smoothstep(0., uEdge.w, heSd); e = e * e * (3. - 2. * e); diffuseColor.rgb = mix(diffuseColor.rgb, uEdge.rgb, e * .8); diffuseColor.a = max(diffuseColor.a, e * .92); heH += e * .5; }   /* the cut edge of the membrane: a rolled lip in its own colour */
#endif
  diffuseColor.rgb = mix(diffuseColor.rgb, uHiCol, uHi * .16);
#ifdef HE_FILM
  diffuseColor.a *= uFade;
#else
  heFa = uFade < .999 ? clamp(uFade * mix(.4 + 1.2 * pow(1. - heNV, 2.), 1., smoothstep(.5, 1., uFade)), 0., 1.) : 1.;
#endif`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + heRo, .02, 1.);')
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (heK > 0.) normal = heBump(normal, -vViewPosition, heH, heK);
#ifdef HE_TENT
  for (int i = 0; i < 2; i++) { vec3 q = vP - uTentP[i].xyz; float al = dot(q, uTentD[i].xyz); vec3 rv = q - al * uTentD[i].xyz; float r2 = uTentD[i].w * uTentD[i].w;
    float g = uTentP[i].w * exp(-dot(rv, rv) / r2) * (1. - smoothstep(2.5, 6., abs(al))); vec3 gv = (viewMatrix * vec4(-2. * g / r2 * rv, 0.)).xyz; vec3 dv = (viewMatrix * vec4(uTentD[i].xyz, 0.)).xyz;
    normal = normalize(normal - gv * dot(dv, normal)); }
#endif`)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * heEm + uHiCol * uHi * (.06 + .5 * pow(1. - heNV, 2.));')
          .replace('#include <opaque_fragment>', `outgoingLight *= heDim;
#ifdef HE_FILM
  { vec3 hb = totalDiffuse + totalEmissiveRadiance; vec3 sp = max(outgoingLight - hb, vec3(0.)) * uSpecK * uFade; float ha = diffuseColor.a; outgoingLight = hb * ha + sp; diffuseColor.a = clamp(ha + dot(sp, vec3(.3,.6,.1)) * .6, 0., 1.); }
#endif
#include <opaque_fragment>`)
          .replace('#include <premultiplied_alpha_fragment>', '#ifndef HE_FILM\n#include <premultiplied_alpha_fragment>\n#endif')
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifndef HE_FILM\n  gl_FragColor.a *= heFa * clamp(heEdge + (heEdge < .999 ? (h31(vec3(gl_FragCoord.xy, 2.3)) - .5) * .07 : 0.), 0., 1.);\n#endif');
      }
      sh.fragmentShader = f; };
    m.customProgramCacheKey = () => ['he', kind, pass, flags.join('.')].join('-');
    return m;
  }
  const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  depthMat.onBeforeCompile = sh => { Object.assign(sh.uniforms, SH);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec4 uCutA; uniform vec4 uCutB;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (dot(vP, uCutA.xyz) - uCutA.w > 0. && dot(vP, uCutB.xyz) - uCutB.w > 0.) discard;'); };
  depthMat.customProgramCacheKey = () => 'he-depth';

  /* ---------- parts ---------- */
  const root = new THREE.Group(), eyeball = new THREE.Group(); scene.add(root); root.add(eyeball);
  const parts = {}, paths = {}, caps = [];
  const capGeo = { A: new THREE.BufferGeometry(), B: new THREE.BufferGeometry() };
  for (const k of ['A', 'B']) { capGeo[k].setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); capGeo[k].setAttribute('normal', new THREE.BufferAttribute(new Float32Array(12), 3)); capGeo[k].setIndex([0, 1, 2, 0, 2, 3]); }
  const capQuad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const inEye = id => id === 'conjunctival_vessels' || id === 'episcleral_vessels' || id === 'la_subtenon' || GLOBE.includes(id) || INNER.includes(id) || SPACES.includes(id) || MEMB.includes(id) || M[id].group === 'block_subtenon';
  const lowQ = small() || (navigator.maxTouchPoints || 0) > 1;
  function geoOf(m) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(scenePos(m), 3));
    g.setIndex(new THREE.BufferAttribute(m.idx_type === 'u32' ? new Uint32Array(buf, m.idx_offset, m.tri_count * 3) : new Uint16Array(buf, m.idx_offset, m.tri_count * 3), 1));
    const at = m.attrs || {};
    if (at.dir) { const s = new Float32Array(buf, at.dir.offset, at.dir.count), d = new Float32Array(s.length); for (let i = 0; i < s.length; i += 3) { d[i] = s[i]; d[i + 1] = s[i + 2]; d[i + 2] = -s[i + 1]; } g.setAttribute('a_dir', new THREE.BufferAttribute(d, 3)); }
    if (at.lift) g.setAttribute('a_lift', new THREE.BufferAttribute(new Float32Array(buf, at.lift.offset, at.lift.count), 4));
    if (at.wall) g.setAttribute('a_wall', new THREE.BufferAttribute(new Float32Array(buf, at.wall.offset, at.wall.count), 1));
    if (at.fade) g.setAttribute('a_fade', new THREE.BufferAttribute(new Float32Array(buf, at.fade.offset, at.fade.count), 1));
    g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
  const MUSF = 'uniform vec4 uCutA; uniform vec4 uCutB; uniform float uFade;\n';
  async function muscleOf(m) {
    let e = null, g = null; try { e = await fibreEntry(m.id); if (e) g = await muscleFibreGeometry(e); } catch (err) { g = null; }
    if (!g || g.attributes.position.count !== m.vert_count) return null;
    g.setAttribute('position', new THREE.BufferAttribute(scenePos(m), 3)); if (m.attrs && m.attrs.ten) g.setAttribute('aTen', new THREE.BufferAttribute(new Float32Array(buf, m.attrs.ten.offset, m.attrs.ten.count), 1));
    g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    const mat = muscleFibreMaterial(e, { colour: m.id.startsWith('orbicularis') ? '#8E3A30' : '#9C3A2E', tendonColour: '#DAD0BC', quality: lowQ ? 'low' : 'high' }); mat.roughness = 0.42; mat.clearcoat = 0.4; mat.clearcoatRoughness = 0.28;
    const u = { uFade: { value: 1 } }, base = mat.onBeforeCompile, key0 = mat.customProgramCacheKey();
    mat.onBeforeCompile = (sh, r) => { base(sh, r); if (!r.capabilities.isWebGL2) return; Object.assign(sh.uniforms, SH, u);
      sh.fragmentShader = sh.fragmentShader.replace('uMfTendon * (1.0 + 0.05 * mfZc)', 'mix(uMfTendon, vec3(.72,.69,.64), smoothstep(.9, 1., vMfTen) * .8) * (0.92 + 0.13 * mfZc)').replace('mfTw = smoothstep(0.32, 0.68, vMfTen + 0.20 * z1 * tj)', 'mfTw = smoothstep(0.22, 0.78, vMfTen + (0.04 * z1 + 0.13 * z2) * tj)').replace('mfDH *= mix(1.0, 0.5, mfTw)', 'mfDH *= mix(1.0, 0.9, mfTw)').replace('- 0.16 * mfTw', '- 0.02 * mfTw').replace('#include <common>', '#include <common>\n' + MUSF).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (dot(vMfPos, uCutA.xyz) - uCutA.w > 0. && dot(vMfPos, uCutB.xyz) - uCutB.w > 0.) discard;')
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= uFade;'); };
    mat.customProgramCacheKey = () => key0 + '-he'; mat.userData.u = u; return { g, mat };
  }
  let capN = 0;
  function addCaps(P, spec, geo, flags) {
    const [ck, ccol, order, co = {}] = spec.cap, trans = !!KINDS[ck].film; P.caps = [];
    for (const pl of ['A', 'B']) { const base = (trans ? 400 : 100) + order * 4 + (pl === 'B' ? 2 : 0), md = pl === 'A' ? 1 : 2;
      const lf = (flags || []).filter(f => f === 'HE_LIFT' || f === 'HE_WALL');
      const sb = new THREE.Mesh(geo, tissue('plain', { pass: 'sb', mode: md, flags: lf, trans, cutU: spec.cutU })), sf = new THREE.Mesh(geo, tissue('plain', { pass: 'sf', mode: md, flags: lf, trans, cutU: spec.cutU }));
      const cm = tissue(ck, { pass: 'cap', mode: md + 2, col: ccol || undefined, body: co.body, pt: spec.pt, cutU: spec.cutU }); if (spec.cutU && !P.capGeo) P.capGeo = { A: capQuad(), B: capQuad() }; if (trans) cm.depthWrite = false;
      const cap = new THREE.Mesh(spec.cutU ? P.capGeo[pl] : capGeo[pl], cm); sb.renderOrder = sf.renderOrder = base; cap.renderOrder = base + 1; cap.receiveShadow = !trans;
      for (const x of [sb, sf, cap]) { x.visible = false; x.frustumCulled = false; root.add(x); } cap.onAfterRender = r => r.clearStencil(); P.caps.push({ pl, sb, sf, cap }); capN++; }
  }
  const lensC = new THREE.Vector3(), fovea = toS(LM.fovea), discC = toS(LM.optic_disc_centre);
  for (const m of J.meshes) {
    if (SKIP.includes(m.id)) continue; const spec = partSpec(m); if (!spec) continue; if (spec.cutOff) spec.cutU = { uCutA: { value: new THREE.Vector4(0, 1, 0, 1e9) }, uCutB: { value: new THREE.Vector4(0, 0, 0, -1e9) } };
    if (m.id === 'macula') spec.pt = fovea; if (m.id === 'optic_disc') spec.pt = discC; if (m.kind === 'bone') spec.pt = m.id === 'frontal_bone_trochlear_fovea' ? toS(M.trochlea.bbox[0].map((q, i) => (q + M.trochlea.bbox[1][i]) / 2)) : orbitMid;
    const P = { id: m.id, name: m.name, rec: m, spec, grp: inEye(m.id) ? eyeball : root, film: false, order: spec.order || 0, cutU: spec.cutU };
    let geo, mat;
    if (spec.muscle) { const mm = await muscleOf(m); if (mm) { geo = mm.g; mat = mm.mat; P.isMuscle = true; } else { geo = geoOf(m); mat = tissue('flat', { col: C3(.42, .12, .09) }); } }
    else { geo = geoOf(m); if (spec.relax) { relax(geo, 40); geo.computeBoundingSphere(); }
      if (m.id === 'lens') { geo.computeBoundingBox(); geo.boundingBox.getCenter(lensC); spec.pt = lensC.clone(); const pa = geo.attributes.position.array, lv = new THREE.Vector3(); let ma = 0, mr = 0; for (let i = 0; i < pa.length; i += 3) { lv.set(pa[i], pa[i + 1], pa[i + 2]).sub(lensC); const a = lv.dot(A); ma = Math.max(ma, Math.abs(a)); mr = Math.max(mr, lv.addScaledVector(A, -a).length()); } spec.cap = ['caplens', C3(mr, ma, 0), 35]; }
      if (m.id === 'optic_nerve' || m.id === 'optic_nerve_sheath') spec.dir = dirS(LM.orbital_axis.direction).toArray();
      if (m.id === 'conjunctiva_bulbar') { const pp = geo.attributes.position.array, nn = geo.attributes.normal.array; for (let i = 0; i < pp.length; i += 3) { const l = Math.hypot(pp[i], pp[i + 1], pp[i + 2]) || 1; nn[i] = pp[i] / l; nn[i + 1] = pp[i + 1] / l; nn[i + 2] = pp[i + 2] / l; } }   /* a thin sheet on the globe: its normal is the globe's */
      if (!spec.capOnly) mat = tissue(spec.kind, { ...spec, sheet: spec.sheet || m.sheet }); }
    P.geo = geo; P.cen = (geo.boundingSphere || (geo.computeBoundingSphere(), geo.boundingSphere)).center.clone();
    if (mat) { const mesh = new THREE.Mesh(geo, mat); mesh.name = m.id; mesh.visible = false; P.film = !!(KINDS[spec.kind] && KINDS[spec.kind].film); P.shadow = !spec.noShadow && !P.film;
      mesh.castShadow = P.shadow; mesh.receiveShadow = !P.film; mesh.customDepthMaterial = depthMat; if (P.film) mesh.renderOrder = P.order; P.grp.add(mesh); P.mesh = mesh; P.u = mat.userData.u; }
    if (spec.cap && (m.closed || spec.capOnly )) addCaps(P, spec, geo, spec.flags);
    parts[m.id] = P;
  }
  /* nerves and vessels as tubes on the stored and the constructed centre lines */
  const NPTS = []; for (const e of J.paths) if (e.group === 'nerves') e.l.forEach((L, li) => L.forEach(p => NPTS.push([toS(p), e.id + ':' + li])));
  const gangC = M.ciliary_ganglion ? toS(M.ciliary_ganglion.bbox[0].map((q, i) => (q + M.ciliary_ganglion.bbox[1][i]) / 2)) : null;
  const freeEnd = (p, tag) => { if (gangC && gangC.distanceTo(p) < 2.2) return false; for (const [q, t] of NPTS) if (t !== tag && q.distanceToSquared(p) < 0.64) return false; return true; };
  const taperFree = (sl, tag) => { const P = sl.P, R = sl.R, n = P.length; for (const end of [0, 1]) { const at = k => end ? n - 1 - k : k; if (!freeEnd(P[at(0)], tag)) continue; let acc = 0;
    for (let k = 0; k < n; k++) { if (k) acc += P[at(k)].distanceTo(P[at(k - 1)]); if (acc > 5) break; const t = acc / 5; R[at(k)] *= 0.34 + 0.66 * t * t * (3 - 2 * t); } } };
  for (const e of J.paths) {
    const kind = e.group === 'nerves' ? 'nerve' : 'vessel', lines = [];
    e.l.forEach((L, li) => { if (L.length < 2) return; const pts = L.map(p => toS(p)), rr = L.map(p => clamp(p[3] || 0.2, kind === 'nerve' ? 0.12 : 0.04, 0.62)); const sl = smoothLine(pts, rr, 0.6); if (kind === 'nerve') taperFree(sl, e.id + ':' + li); lines.push(sl); });
    if (!lines.length) continue; const geo = tubeGeo(lines, 10, kind === 'nerve' ? 0.88 : 1);
    const mat = tissue(kind, { tube: 1, col: kind === 'vessel' ? new THREE.Color(e.k === 'vein' ? VEIN_COL : ART_COL) : undefined });
    const mesh = new THREE.Mesh(geo, mat); mesh.visible = false; mesh.castShadow = true; mesh.receiveShadow = true; mesh.customDepthMaterial = depthMat; root.add(mesh);
    const P = { id: e.id, name: PATH_NAME[e.id] || e.n, rec: e, mesh, u: mat.userData.u, geo, lines, constructed: e.origin === 'constructed', kind };
    if (!lowQ) { P.caps = []; for (const pl of ['A', 'B']) { const md = pl === 'A' ? 1 : 2, base = 100 + 46 * 4 + (pl === 'B' ? 2 : 0);
      const sb = new THREE.Mesh(geo, tissue('plain', { pass: 'sb', mode: md })), sf = new THREE.Mesh(geo, tissue('plain', { pass: 'sf', mode: md })), cap = new THREE.Mesh(capGeo[pl], tissue(kind === 'nerve' ? 'capflat' : 'vesselc', { pass: 'cap', mode: md + 2, col: kind === 'nerve' ? C3(.80, .52, .05) : e.k === 'vein' ? C3(.10, .12, .30) : C3(.50, .05, .04) }));
      if (kind === 'nerve') cap.material.toneMapped = false; sb.renderOrder = sf.renderOrder = base; cap.renderOrder = base + 1; for (const x of [sb, sf, cap]) { x.visible = false; x.frustumCulled = false; root.add(x); } cap.onAfterRender = r => r.clearStencil(); P.caps.push({ pl, sb, sf, cap }); } }
    paths[e.id] = P;
  }

  /* no instruments in the introduction figure: the block parts of the 23 December engine are left out */
  const CAN = { entry: new THREE.Vector3(), tip: new THREE.Vector3(), grp: { visible: false }, upd() {} };
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.95, depthTest: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.13, 10, 48), ringMat); ring.visible = false; ring.renderOrder = 80;
  const ZAX = new THREE.Vector3(0, 0, 1), TENT = {}, BL = {};
  /* windows through the coats of the eye (Layer by layer): [part, half-width deg, from deg, to deg behind the corneal pole, state key] */
  const COATWIN = [['sclera', 30, 45, 92, 'ws'], ['episcleral_vessels', 30, 45, 92, 'ws'], ['choroid', 22, 62, 87, 'wch'], ['retina', 14, 66, 83, 'wr']];
  const inWin = (w, p) => { if (w.y <= 0) return false; const l = p.length() || 1, th = Math.acos(clamp(p.dot(A) / l, -1, 1)); let dp = Math.atan2(p.dot(Uu), p.dot(Nn)) - w.x; dp = Math.abs(Math.atan2(Math.sin(dp), Math.cos(dp))); return dp < w.y && th < w.z && th > w.w; };
  eyeball.add(ring);

  /* ---------- state ---------- */
  const P0 = { gaze: 0, ring: 0, holeC: 0, holeT: 0, can: -1, nd0: -1, nd1: -1, fl0: 0, fl1: 0, hi: 0, wc: 0, wt: 0, ws: 0, wch: 0, wr: 0, wphi: -45, terr: 0, tenA: 0.42, conjA: 0.1, sect: 0, cutA: 60, cutB: 60, skinTent: 1 };
  const cur = { op: {}, pop: {}, P: { ...P0 } }; let tw = null, dirty = true, vis = true, labels = [], labStale = true, lastMove = 0, camTw = null, block = null, cutN = null, hiMap = {}, ringAt = null, tAnim = 0;
  const shadowsDirty = () => { renderer.shadowMap.needsUpdate = true; dirty = true; };
  const gazeAxis = new THREE.Vector3().crossVectors(A, Uu.clone().sub(Nn).normalize()).normalize(), GAZE = 24 * DEG;
  function setCutPlane(k, n, w, U0, g0) { const U = U0 || (k === 'A' ? SH.uCutA : SH.uCutB); U.value.set(n.x, n.y, n.z, w); const g = g0 || capGeo[k], c = n.clone().multiplyScalar(w).addScaledVector(A, -10 + n.dot(A) * 10);
    const u = new THREE.Vector3().crossVectors(Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), n).normalize(), v = new THREE.Vector3().crossVectors(n, u), S = 75, pos = g.attributes.position.array, nor = g.attributes.normal.array;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { pos[i * 3] = c.x + (u.x * a + v.x * b) * S; pos[i * 3 + 1] = c.y + (u.y * a + v.y * b) * S; pos[i * 3 + 2] = c.z + (u.z * a + v.z * b) * S; nor[i * 3] = n.x; nor[i * 3 + 1] = n.y; nor[i * 3 + 2] = n.z; });
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; }
  const tentAmp = (s, tc, Am) => s < tc ? 0 : s < tc + Am ? s - tc : Am * (0.1 + 0.9 * Math.exp(-(s - tc - Am) / 0.3));
  function fluidApply(F, f, liftToo) {
    const n = F.ids.length, k = f <= 0 ? 0 : Math.min(n - 1, Math.ceil(f) - 1), t = f <= 0 ? 0 : clamp(f - k), R = (k ? F.rad[k - 1] : 0) + (F.rad[k] - (k ? F.rad[k - 1] : 0)) * t;
    F.rev.value.w = R;
    F.ids.forEach((id, i) => { const P = parts[id]; if (!P) return; const a = f <= 0 ? 0 : i === k ? 1 : i === k - 1 ? 1 - sstep(0, 0.45, t) : 0; P.mesh.visible = a > 0.01; P.u.uFade.value = a; });
    if (liftToo) { STrev.value.w = f <= 0 ? 0 : R; STliftT.value = sstep(0, 0.6, t); STliftA.value.set(0, 0, 0, 0); STliftB.value.set(0, 0, 0, 0); if (f > 0) { if (k > 0) STliftA.value.setComponent(k - 1, 1); STliftB.value.setComponent(k, 1); } }
  }
  function applyCur() {
    const Pm = cur.P, cutOn = !!cutN;
    if (cutOn) { setCutPlane('A', cutN.a, Pm.cutA); if (cutN.b) setCutPlane('B', cutN.b, Pm.cutB); else SH.uCutB.value.set(0, 0, 0, -1e9); } else { SH.uCutA.value.set(0, 1, 0, 1e9); SH.uCutB.value.set(0, 0, 0, -1e9); }
    for (const id in parts) { const P = parts[id], cu = P.cutU; if (!cu) continue; const d = P.spec.cutOff * Pm.terr;
      if (!cutOn) { cu.uCutA.value.set(0, 1, 0, 1e9); cu.uCutB.value.set(0, 0, 0, -1e9); continue; }
      if (P.capGeo) { setCutPlane('A', cutN.a, Pm.cutA + d, cu.uCutA, P.capGeo.A); if (cutN.b) setCutPlane('B', cutN.b, Pm.cutB + d, cu.uCutB, P.capGeo.B); } else { cu.uCutA.value.set(cutN.a.x, cutN.a.y, cutN.a.z, Pm.cutA + d); if (cutN.b) cu.uCutB.value.set(cutN.b.x, cutN.b.y, cutN.b.z, Pm.cutB + d); }
      if (!cutN.b) cu.uCutB.value.set(0, 0, 0, -1e9); }
    SH.uSect.value = Pm.sect;
    for (const id in parts) { const P = parts[id], o = cur.op[id] || 0, on = o > 0.004;
      if (P.mesh && !(P.rec.kind === 'fluid')) { P.mesh.visible = on; if (on) { P.u.uFade.value = o; if (!P.film) { const tr = o < 0.999, mt = P.mesh.material; if (mt.transparent !== tr) { mt.transparent = tr; mt.depthWrite = !tr; } P.mesh.renderOrder = tr ? (P.spec.ghost || 51) : 0; P.mesh.castShadow = !tr && P.shadow; } } }
      if (P.caps) for (const c of P.caps) { const v = cutOn && o > 0.99 && (c.pl === 'A' || !!cutN.b); c.sb.visible = c.sf.visible = c.cap.visible = v; } }
    for (const id in paths) { const P = paths[id], o = cur.pop[id] || 0; P.mesh.visible = o > 0.004; P.u.uFade.value = o; const tr = o < 0.999, mt = P.mesh.material; if (mt.transparent !== tr) { mt.transparent = tr; mt.depthWrite = !tr; } P.mesh.renderOrder = tr ? 51 : 0;
      if (P.caps) for (const c of P.caps) { const v = cutOn && o > 0.99 && (c.pl === 'A' || !!cutN.b); c.sb.visible = c.sf.visible = c.cap.visible = v; } }
    eyeball.quaternion.setFromAxisAngle(gazeAxis, Pm.gaze * GAZE); FRONT.value = 2.2 * Pm.gaze;
    /* membranes: the windows of the Membranes view, the opening of the sub-Tenon block */
    const cj = parts.conjunctiva_bulbar, ta = parts.tenon_capsule;
    cj.u.uBody.value = Pm.conjA; for (const id of TEN) parts[id].u.uBody.value = Pm.tenA;
    cj.u.uWin.value.set(Pm.wphi * DEG, Pm.wc > 0.001 ? Pm.wc * 58 * DEG : -10, 104 * DEG, 0); cj.u.uCurl.value = 1.5 * Math.max(Pm.wc, Pm.holeC * 0.4); { const cv = parts.conjunctival_vessels; if (cv) { cv.u.uWin.value.copy(cj.u.uWin.value); cv.u.uCurl.value = cj.u.uCurl.value; } }
    for (const T of [ta]) { T.u.uWin.value.set(Pm.wphi * DEG, Pm.wt > 0.001 ? Pm.wt * 40 * DEG : -10, 92 * DEG, 0); T.u.uCurl.value = 1.25 * Math.max(Pm.wt, Pm.holeT * 0.26); for (const id of ['sclera', 'episcleral_vessels']) if (parts[id] && parts[id].u && parts[id].u.uWin2) parts[id].u.uWin2.value.copy(T.u.uWin.value); }
    for (const [id, hw, t0, t1, k] of COATWIN) { const Pc = parts[id]; if (Pc && Pc.u) Pc.u.uWin.value.set(Pm.wphi * DEG, Pm[k] > 0.001 ? Pm[k] * hw * DEG : -10, t1 * DEG, t0 * DEG); }
    cj.u.uHole.value.set(CAN.entry.x, CAN.entry.y, CAN.entry.z, Pm.holeC * 1.5); ta.u.uHole.value.set(CAN.entry.x, CAN.entry.y, CAN.entry.z, Pm.holeT * 1.0);
    CAN.grp.visible = Pm.can > -0.5; if (CAN.grp.visible) CAN.upd(clamp(Pm.can));
    ring.visible = Pm.ring > 0.01 && !!ringAt; if (ring.visible) { ringMat.opacity = 0.95 * Pm.ring; ring.position.copy(ringAt.p); ring.quaternion.setFromUnitVectors(ZAX, ringAt.n); ring.scale.setScalar(ringAt.s || 1); if (ring.parent !== ringAt.grp) ringAt.grp.add(ring); }
    for (const id in TENT) if (parts[id]) for (let i = 0; i < 2; i++) parts[id].u.uTentP.value[i].w = 0;
    for (const vid in BL) { const X = BL[vid], on = block === vid;
      X.needles.forEach((nd, i) => { const pr = on ? Pm['nd' + i] : -1; nd.grp.visible = pr > -0.9; if (!nd.grp.visible) return; let s = pr * nd.depth, dv = nd.dir;
        /* a needle with two positions (retrobulbar): 0 to 1 runs in along the first line, 1 to 2 turns about the skin entry into the final line */
        if (nd.d1) { if (pr <= 1) { s = pr * nd.L1; dv = nd.d1; } else { const k = sstep(0, 1, pr - 1); dv = nd.d1.clone().lerp(nd.dir, k).normalize(); s = nd.L1 + (nd.depth - nd.L1) * k; } }
        nd.grp.position.copy(nd.skin).addScaledVector(dv, s); nd.grp.quaternion.setFromUnitVectors(ZAX, dv);
        for (const t of nd.tents) { const P = parts[t.id]; if (!P) continue; const c = nd.skin.clone().addScaledVector(nd.tdir, t.t); P.u.uTentP.value[t.slot].set(c.x, c.y, c.z, tentAmp(s, t.t, t.A)); P.u.uTentD.value[t.slot].set(nd.tdir.x, nd.tdir.y, nd.tdir.z, t.R); } });
      X.fluids.forEach((F, i) => fluidApply(F, on ? Pm['fl' + i] : 0, vid === 'sub-tenon')); }
    /* what lights up */
    for (const id in parts) { const P = parts[id], h = hiMap[id]; if (P.isMuscle) { if (h) P.mesh.material.emissive.set(h).multiplyScalar(0.2 * Pm.hi); else P.mesh.material.emissive.setRGB(0, 0, 0); } else if (P.u) { P.u.uHi.value = h ? Pm.hi * (P.film ? 0.5 : 1) : 0; if (h) P.u.uHiCol.value.set(h); } }
    for (const id in paths) { const P = paths[id], h = hiMap['path:' + id]; P.u.uHi.value = h ? Pm.hi * 0.9 : 0; if (h) P.u.uHiCol.value.set(P.kind === 'nerve' ? '#ffd23a' : h); }
    shadowsDirty();
  }
  /* go to a state: { parts, paths, P, cut, labels, hi, ringAt, block } over ms */
  function go(T, ms) {
    if (T.parts) { T.parts.conjunctival_vessels = T.parts.conjunctiva_bulbar ? 1 : 0; T.parts.episcleral_vessels = T.parts.sclera ? 1 : 0; }
    block = T.block || null; hiMap = T.hi || {}; ringAt = T.ringAt || null;
    const sameCut = cutN && T.cut && cutN.a.distanceTo(T.cut.a) < 1e-4 && (!!cutN.b === !!T.cut.b); const P1 = { ...P0, ...(T.P || {}) };
    if (T.cut && !sameCut) { cur.P.cutA = 60; cur.P.cutB = 60; } if (T.cut) { cutN = T.cut; if (P1.cutA === 60) P1.cutA = 0; if (P1.cutB === 60) P1.cutB = 0; } else { cutN = null; }
    setLabels(T.labels || []);
    const to = { op: { ...(T.parts || {}) }, pop: { ...(T.paths || {}) }, P: P1, seg: T.seg || {} };
    if (still || !ms) { cur.op = to.op; cur.pop = to.pop; cur.P = { ...P1 }; tw = null; applyCur(); return; }
    tw = { t0: performance.now(), ms, from: { op: { ...cur.op }, pop: { ...cur.pop }, P: { ...cur.P } }, to };
  }
  const settled = () => !tw && !camTw && !labStale;
  function stepTween(now) {
    const k = clamp((now - tw.t0) / tw.ms), F = tw.from, T = tw.to, e = ease(k), lerp = (a, b, x) => a + (b - a) * x;
    for (const key of ['op', 'pop']) { const o = {}; for (const id of new Set([...Object.keys(F[key]), ...Object.keys(T[key])])) { const v = lerp(F[key][id] || 0, T[key][id] || 0, e); if (v > 0.002) o[id] = v; } cur[key] = o; }
    for (const p in T.P) { const sg = T.seg[p], kk = sg ? clamp((k - sg[0]) / (sg[1] - sg[0])) : k, lin = /^(nd|can|fl)/.test(p); cur.P[p] = lerp(F.P[p] == null ? P0[p] : F.P[p], T.P[p], lin ? kk : ease(kk)); }
    if (k >= 1) { cur.op = T.op; cur.pop = T.pop; cur.P = { ...T.P }; tw = null; }
    applyCur();
  }

  /* ---------- camera ---------- */
  const camFor = ([dir, d0, tgt]) => { const t = tgt ? new THREE.Vector3(...tgt) : new THREE.Vector3(), d = new THREE.Vector3(...dir).normalize(), dist = d0 * Math.max(1, 1.25 / (camera.aspect || 1.3)); return { t, p: t.clone().addScaledVector(d, dist) }; };
  function fly(cam, ms = 900) { if (!cam) return; const to = camFor(cam); if (still || !ms) { controls.target.copy(to.t); camera.position.copy(to.p); controls.update(); camTw = null; dirty = true; return; }
    camTw = { t0: performance.now(), ms, p0: camera.position.clone(), t0v: controls.target.clone(), p1: to.p, t1: to.t }; }

  /* ---------- names with leader lines: two columns, each tag joined to a point on its own structure ---------- */
  const nearest = (arr, g) => { let best = 1e9, k = 0; for (let i = 0; i < arr.length; i += 3) { const d = (arr[i] - g.x) ** 2 + (arr[i + 1] - g.y) ** 2 + (arr[i + 2] - g.z) ** 2; if (d < best) { best = d; k = i; } } return new THREE.Vector3(arr[k], arr[k + 1], arr[k + 2]); };
  /* points of a structure, nearest first, spreading outwards from the asked point: the tag is tied to the first one the camera can see */
  const spread = (arr, g) => { const bins = Array.from({ length: 22 }, () => []); for (let i = 0; i < arr.length; i += 3) { const d = Math.hypot(arr[i] - g.x, arr[i + 1] - g.y, arr[i + 2] - g.z), b = Math.min(21, Math.floor(d / 0.7)); if (bins[b].length < 2 || (bins[b].length < 3 && (i / 3) % 7 === 0)) bins[b].push(new THREE.Vector3(arr[i], arr[i + 1], arr[i + 2])); }
    const out = [nearest(arr, g)]; for (const b of bins) out.push(...b); return out; };
  const qInv = new THREE.Quaternion(), ro_ = new THREE.Vector3(), rd_ = new THREE.Vector3(), hp_ = new THREE.Vector3();
  /* is anything solid between the camera and this point? (cut-away halves, cropped bone and faded or clear parts do not count) */
  function hitBefore(g, o, d, t1, ok) {
    const p = g.attributes.position.array, ix = g.index.array;
    for (let t = 0; t < ix.length; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3;
      const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
      const hx = d.y * e2z - d.z * e2y, hy = d.z * e2x - d.x * e2z, hz = d.x * e2y - d.y * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (det > -1e-9 && det < 1e-9) continue;
      const f = 1 / det, sx = o.x - p[a], sy = o.y - p[a + 1], sz = o.z - p[a + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d.x * qx + d.y * qy + d.z * qz); if (v < 0 || u + v > 1) continue;
      const tt = f * (e2x * qx + e2y * qy + e2z * qz); if (tt > 0.5 && tt < t1 && ok(tt)) return true; }
    return false;
  }
  let occl = [];
  function seen(pw, own, tol = 0.4) {
    const o = camera.position, dist = rd_.copy(pw).sub(o).length(); const dW = rd_.clone().multiplyScalar(1 / dist);
    let kd = 0; const kept = tt => { hp_.copy(o).addScaledVector(dW, tt); if (cutN) { const a = hp_.dot(cutN.a) - cur.P.cutA, b = cutN.b ? hp_.dot(cutN.b) - cur.P.cutB : 1e9; if (a > kd && b > kd) return false; } return true; };
    for (const oc of occl) { if (oc.P === own) continue; kd = ((oc.P.spec && oc.P.spec.cutOff) || 0) * (cur.P.terr || 0); const oo = oc.eye ? ro_.copy(o).applyQuaternion(qInv) : o, dd = oc.eye ? dW.clone().applyQuaternion(qInv) : dW, bs = oc.P.geo.boundingSphere;
      const vx = bs.center.x - oo.x, vy = bs.center.y - oo.y, vz = bs.center.z - oo.z, tca = vx * dd.x + vy * dd.y + vz * dd.z, d2 = vx * vx + vy * vy + vz * vz - tca * tca; if (d2 > bs.radius * bs.radius || tca - bs.radius > dist) continue;
      const ok0 = oc.bone ? tt => kept(tt) && hp_.clone().sub(orbitMid).multiply(new THREE.Vector3(1, 1, 0.8)).length() < oc.P.u.uBody.value - 5 : kept;
      const ok = oc.P.u && oc.P.spec && oc.P.spec.flags && oc.P.spec.flags.includes('HE_WIN') && oc.P.u.uWin.value.y > 0 ? tt => ok0(tt) && !inWin(oc.P.u.uWin.value, hp_) : ok0;
      if (hitBefore(oc.P.geo, oo, dd, dist - tol, ok)) return false; }
    return true;
  }
  const winSd = (W, p) => { const l = p.length() || 1, th = Math.acos(clamp(p.dot(A) / l, -1, 1)); let dp = Math.atan2(p.dot(Uu), p.dot(Nn)) - W.x; dp = Math.abs(Math.atan2(Math.sin(dp), Math.cos(dp))) - W.y;
    const qx = dp * Math.max(Math.sin(th), 0.25) * GRAD + 1.5, qy = Math.max(th - W.z, W.w - th) * GRAD + 1.5; return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - 1.5; };
  const rimCands = (P, g) => { const arr = P.geo.attributes.position.array, W = P.u.uWin.value, v = new THREE.Vector3(), out = []; for (let i = 0; i < arr.length; i += 3) { v.set(arr[i], arr[i + 1], arr[i + 2]); const sd = winSd(W, v); if (sd >= 0.02 && sd <= 0.45) out.push([g ? v.distanceTo(g) : 0, v.clone()]); }
    out.sort((a, b) => a[0] - b[0]); return out.slice(0, 90).map(x => x[1]); };
  const dq_ = new THREE.Vector3(), dr_ = new THREE.Vector3(), du_ = new THREE.Vector3(), dc_ = new THREE.Vector3(); let resolveMs = 0;
  /* the dot: the line of sight to the point and eight more round it (1.5 and 2.6 px). One pass over the triangles of each solid part: only those within reach of the dot are tried against the nine lines */
  function dotClear(pw0, own) {
    const o = camera.position, dz = dq_.copy(pw0).sub(o).dot(camera.getWorldDirection(dc_)), wpp = 2 * dz * Math.tan(camera.fov * DEG / 2) / ((stage.clientHeight || 1) * (camera.zoom || 1)); dr_.setFromMatrixColumn(camera.matrixWorld, 0); du_.setFromMatrixColumn(camera.matrixWorld, 1);
    const R = []; for (let i = -1; i < 8; i++) { const a = i * Math.PI / 4, rr = i < 0 ? 0 : (i % 2 ? 1.5 : 2.6) * wpp, q = pw0.clone().addScaledVector(dr_, Math.cos(a) * rr).addScaledVector(du_, Math.sin(a) * rr).sub(o), len = q.length(); R.push({ dW: q.multiplyScalar(1 / len), t1: len - 0.25, hit: false }); }
    const reach = 2.6 * wpp + 0.02, dist = R[0].t1 + 0.25, dW0 = R[0].dW; let blocked = 0;
    for (const oc of occl) { if (oc.P === own) continue; const kd = ((oc.P.spec && oc.P.spec.cutOff) || 0) * (cur.P.terr || 0), oo = oc.eye ? o.clone().applyQuaternion(qInv) : o, d0 = oc.eye ? dW0.clone().applyQuaternion(qInv) : dW0, bs = oc.P.geo.boundingSphere;
      const vx = bs.center.x - oo.x, vy = bs.center.y - oo.y, vz = bs.center.z - oo.z, tca = vx * d0.x + vy * d0.y + vz * d0.z, d2 = vx * vx + vy * vy + vz * vz - tca * tca, br = bs.radius + reach; if (d2 > br * br || tca - bs.radius > dist) continue;
      const win = oc.P.u && oc.P.spec && oc.P.spec.flags && oc.P.spec.flags.includes('HE_WIN') && oc.P.u.uWin.value.y > 0;
      const ok = (ry, tt) => { hp_.copy(o).addScaledVector(ry.dW, tt); if (cutN) { const a = hp_.dot(cutN.a) - cur.P.cutA, b = cutN.b ? hp_.dot(cutN.b) - cur.P.cutB : 1e9; if (a > kd && b > kd) return false; }
        if (oc.bone && !(hp_.clone().sub(orbitMid).multiply(new THREE.Vector3(1, 1, 0.8)).length() < oc.P.u.uBody.value - 5)) return false; return !(win && inWin(oc.P.u.uWin.value, hp_)); };
      for (const ry of R) ry.d = oc.eye ? ry.dW.clone().applyQuaternion(qInv) : ry.dW;
      const p = oc.P.geo.attributes.position.array, ix = oc.P.geo.index.array;
      for (let t = 0; t < ix.length; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3;
        const mx = (p[a] + p[b] + p[c]) / 3 - oo.x, my = (p[a + 1] + p[b + 1] + p[c + 1]) / 3 - oo.y, mz = (p[a + 2] + p[b + 2] + p[c + 2]) / 3 - oo.z, tm = mx * d0.x + my * d0.y + mz * d0.z; if (tm < 0 || tm > dist + 3) continue;
        const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
        const rt = Math.sqrt(Math.max(e1x * e1x + e1y * e1y + e1z * e1z, e2x * e2x + e2y * e2y + e2z * e2z)), lim = reach + rt; if (mx * mx + my * my + mz * mz - tm * tm > lim * lim) continue;
        for (const ry of R) { if (ry.hit) continue; const d = ry.d, hx = d.y * e2z - d.z * e2y, hy = d.z * e2x - d.x * e2z, hz = d.x * e2y - d.y * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (det > -1e-9 && det < 1e-9) continue;
          const f = 1 / det, sx = oo.x - p[a], sy = oo.y - p[a + 1], sz = oo.z - p[a + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d.x * qx + d.y * qy + d.z * qz); if (v < 0 || u + v > 1) continue;
          const tt = f * (e2x * qx + e2y * qy + e2z * qz); if (tt > 0.5 && tt < ry.t1 && ok(ry, tt)) { ry.hit = true; if (++blocked > 1) return false; } } } }
    return true;
  }
  /* a name of a coloured space asks that its line of sight meets none of the other coloured bodies, in front of the point or behind it, so that the colour under its dot is its own */
  function pureLine(pw0, ids) { if (!ids) return true; const o = camera.position;
    for (const id of ids) { const Q = parts[id]; if (!Q || !Q.mesh || !Q.mesh.visible || (cur.op[id] || 0) < 0.05) continue; const e = Q.grp === eyeball, oo = e ? o.clone().applyQuaternion(qInv) : o, dd = pw0.clone().sub(o).normalize(); if (e) dd.applyQuaternion(qInv); if (hitBefore(Q.geo, oo, dd, 1e9, () => true)) return false; }
    return true; }
  /* for checking only: the points of a structure that a name could be tied to in the present view, with where each falls on the stage */
  function clearPoints(on, n = 300, clear) { const P = on.startsWith('path:') ? paths[on.slice(5)] : parts[on], arr = P.geo.attributes.position.array, step = Math.max(1, Math.floor(arr.length / 3 / n)), out = [], w = stage.clientWidth, h = stage.clientHeight, q = new THREE.Vector3();
    const win = !!(P.u && P.u.uCurl && P.u.uWin && P.spec && P.spec.flags && P.spec.flags.includes('HE_WIN') && P.u.uWin.value.y > 0);
    for (let i = 0; i < arr.length; i += 3 * step) { let c = new THREE.Vector3(arr[i], arr[i + 1], arr[i + 2]); if (win) { const sd = winSd(P.u.uWin.value, c); if (sd < 0) continue; c.addScaledVector(q.copy(c).normalize(), P.u.uCurl.value * Math.exp(-sd / 1.9)); }
      const pw2 = c.clone(); if (P.grp === eyeball) pw2.applyQuaternion(eyeball.quaternion); if (cutN) { const a = pw2.dot(cutN.a) - cur.P.cutA, b = cutN.b ? pw2.dot(cutN.b) - cur.P.cutB : 1; if (a > -0.05 && b > -0.05) continue; }
      if (seen(pw2.clone(), P) && pureLine(pw2, clear) && dotClear(pw2.clone(), P)) { q.copy(pw2).project(camera); out.push([+arr[i].toFixed(2), +arr[i + 1].toFixed(2), +arr[i + 2].toFixed(2), Math.round((q.x * 0.5 + 0.5) * w), Math.round((-q.y * 0.5 + 0.5) * h)]); } }
    return out; }
  /* tie every tag to a point of its own structure that the camera can see; a structure wholly hidden loses its tag */
  function resolveLabels() {
    if (!labels.length || !names) return; qInv.copy(eyeball.quaternion).invert(); occl = [];
    for (const id in parts) { const P = parts[id]; if (!P.mesh || !P.mesh.visible || P.film || P.rec.kind === 'fluid' || (cur.op[id] || 0) < 0.6) continue; if (!P.geo.boundingSphere) P.geo.computeBoundingSphere(); occl.push({ P, eye: P.grp === eyeball, bone: P.rec.kind === 'bone' }); }
    for (const id in paths) { const P = paths[id]; if (!P.mesh.visible || (cur.pop[id] || 0) < 0.6) continue; if (!P.geo.boundingSphere) P.geo.computeBoundingSphere(); occl.push({ P, eye: false, bone: false }); }
    const t9 = performance.now();
    for (const l of labels) { l.hid = false; if (!l.cands) continue; const own = l.part || l.path; let got = null;
      const win = !!(own && own.u && own.u.uCurl && own.u.uWin && own.spec && own.spec.flags && own.spec.flags.includes('HE_WIN') && own.u.uWin.value.y > 0);
      for (const c0 of (l.rim && win ? rimCands(own, l.at0) : l.cands)) { let c = c0; if (l.back && Math.acos(clamp(c0.dot(A) / (c0.length() || 1), -1, 1)) < l.back) continue; if (win) { const sd = winSd(own.u.uWin.value, c0); if (sd < 0) continue; c = c0.clone().addScaledVector(pv.copy(c0).normalize(), own.u.uCurl.value * Math.exp(-sd / 1.9)); }
        pw.copy(c); if (l.grp) pw.applyQuaternion(eyeball.quaternion);
        if (cutN) { const kd0 = ((own.spec && own.spec.cutOff) || 0) * (cur.P.terr || 0) + (l.cands.length === 1 || l.x1 || c0 === l.v6 ? 0.3 : -0.05), a = pw.dot(cutN.a) - cur.P.cutA, b = cutN.b ? pw.dot(cutN.b) - cur.P.cutB : 1; if (a > kd0 && b > kd0) continue; }
        if (l.face && pv.copy(camera.position).sub(pw).dot(pw) <= 0) continue;
        if (seen(pw, own) && pureLine(pw, l.clear) && dotClear(pw, own)) { got = c; break; } }
      if (got) l.p = got; else l.hid = true; }
    resolveMs = performance.now() - t9;
  }
  const AT6 = {"d":{"open/0":{"Cornea":[-0.467,1.71,12.842],"Iris":[0.339,3.127,9.937],"Retina":[5.409,4.633,-8.017],"Skin of the upper lid":[-1.25,14.67,14.493],"Upper fornix":[2.03,13.82,3.074],"Optic nerve":[6.417,0.837,-13.839],"Central retinal vein, branch on the retina":[5.732,-2.011,-8.536]},"layers/0":{"Lacrimal caruncle":[12.63,-0.464,9.349],"Plica semilunaris":[9.519,-1.68,8.894]},"layers/1":{"Inferior oblique":[-2.11,-14.127,3.489]},"layers/2":{"Tenon's capsule":[12.076,-3.024,4.894]},"layers/4":{"Ciliary body":[6.186,-6.414,7.065]},"layers/5":{"Ciliary body":[6.186,-6.414,7.065]},"cut/0":{"Anterior chamber":[-0.571,1.958,10.952],"Iris":[0.331,3.13,9.936],"Retina":[2.311,6.764,-8.018],"Sub-Tenon space":[0.239,-11.559,-4.453],"Upper lid":[-0.489,13.303,14.27],"Superior rectus":[0.33,12.201,-6.479],"Inferior rectus":[0.327,-12.8,-2.0],"Fat inside the cone":[0.969,5.156,-18.677]},"cut/1":{"Orbicularis oculi":[-0.692,9.361,13.187],"Conjunctiva lining the lid":[-0.432,10.182,8.185],"Eyelashes":[0.638,6.17,16.753],"Anterior chamber":[-0.568,1.645,10.89],"Iris":[0.354,4.056,9.724],"Levator palpebrae superioris":[-0.278,13.627,5.181]},"cut/2":{"Iris":[-4.257,-0.335,9.586],"Retina":[-5.881,-2.091,-8.701],"Dural sheath of the nerve":[8.718,-0.164,-14.863],"Lateral rectus":[-11.839,-0.061,-5.568]},"cut/3":{"Retina":[8.747,6.524,-1.617],"Tenon's capsule":[-10.629,-7.547,-0.684],"Sub-Tenon space":[-11.18,4.54,-0.632]},"tenon/0":{"Cornea":[-5.105,1.416,11.141],"Lateral rectus":[-2.08,7.47,-18.34],"Optic nerve in its sheath":[11.37,6.388,-28.202]},"tenon/3":{"Lower fornix":[-0.349,-13.538,7.325],"Sub-Tenon space":[0.227,-11.757,-4.217],"Retina":[3.045,-9.936,-3.485],"Inferior oblique":[-0.081,-13.919,1.719]},"muscles/0":{"Superior rectus":[-0.737,12.305,-8.838],"Superior oblique":[12.9,14.422,-8.71],"Inferior oblique":[-8.274,-9.745,0.519],"Common tendinous ring":[16.668,12.218,-28.219],"Lacrimal nerve":[-8.059,13.077,-8.308]},"muscles/0/superior_oblique":{"Superior oblique":[16.08,10.67,-9.98]},"muscles/0/inferior_oblique":{"Inferior oblique":[-2.623,-12.441,3.89]},"cone/0":{"Superior rectus":[-2.46,12.499,-4.381],"Inferior rectus":[0.408,-11.805,-7.268],"Optic nerve in its sheath":[5.956,7.171,-16.735],"Ciliary ganglion":[0.857,4.375,-18.169],"Short ciliary nerves":[3.9,3.771,-14.275]},"cone/1":{"Frontal nerve":[7.118,15.686,-19.946],"Lacrimal nerve":[-7.507,13.012,-8.912],"Lateral rectus":[-12.401,2.954,-5.935],"Common tendinous ring":[16.565,12.072,-27.942],"Trochlea, fixed to the frontal bone":[14.493,17.228,11.798]},"cone/2":{"Dural sheath of the nerve":[6.209,8.917,-18.98]},"tenon/4":{"Optic nerve in its sheath":[6.799,2.604,-19.111]},"spaces/1":{"Retrobulbar space":[3.446,3.51,-20.868]}},"p":{"open/0":{"Cornea":[0.267,1.962,12.763],"Iris":[0.351,3.212,9.913],"Retina":[5.963,4.716,-7.612]},"layers/1":{"Conjunctiva":[7.113,-5.901,8.734],"Inferior oblique":[-1.237,-14.198,3.913]},"layers/2":{"Tenon's capsule":[11.191,-2.848,6.438]},"layers/4":{"Ciliary body":[6.112,-6.793,6.77]},"layers/5":{"Ciliary body":[6.112,-6.793,6.77]},"cut/0":{"Iris":[0.804,3.059,9.936]},"cut/1":{"Skin of the upper lid":[0.718,12.804,14.266],"Orbicularis oculi":[-0.716,7.995,13.657]},"cut/2":{"Cornea":[0.367,-3.78,11.359]},"cut/3":{"Retina":[5.83,-6.32,-6.57],"Tenon's capsule":[-10.681,-7.61,-0.718],"Sub-Tenon space":[-11.173,4.743,-0.634]},"tenon/0":{"Cornea":[-5.117,1.78,11.034],"Lateral rectus":[-5.69,4.139,-15.229]},"tenon/3":{"Conjunctiva":[5.577,-9.808,6.947],"Sub-Tenon space":[0.236,-11.538,-4.393]},"muscles/0":{"Superior rectus":[-0.122,12.402,-9.846],"Lateral rectus":[-12.34,3.571,-5.857],"Superior oblique":[12.921,14.448,-8.822],"Inferior oblique":[-7.451,-10.337,0.915],"Common tendinous ring":[17.247,13.078,-29.368]},"muscles/0/superior_oblique":{"Superior oblique":[-3.025,12.018,-3.267]},"muscles/0/inferior_oblique":{"Inferior oblique":[-1.923,-12.505,4.277]},"muscles/0/levator_palpebrae_superioris":{"Oculomotor nerve (III), superior division":[5.559,9.373,-16.133]},"cone/0":{"Superior rectus":[-2.151,11.954,-5.958],"Inferior rectus":[0.42,-11.774,-7.287],"Ciliary ganglion":[0.791,4.048,-17.834],"Short ciliary nerves":[3.231,3.315,-15.91]},"cone/1":{"Lacrimal nerve":[-7.702,13.061,-8.65],"Lateral rectus":[-12.467,4.311,-4.545]},"cone/2":{"Dural sheath of the nerve":[6.266,9.112,-19.365]},"tenon/4":{"Optic nerve in its sheath":[6.583,-0.39,-16.008]},"spaces/1":{"Retrobulbar space":[3.263,2.33,-20.882]}}};
  function setLabels(list) {
    const ov6 = st && st.cutW == null ? AT6[stage.clientWidth < 520 ? 'p' : 'd'][VL[st.v].id + '/' + st.sub + (st.sel ? '/' + st.sel : '')] : null;
    labels = list.map(l => { const o = { text: l.t, sub: l.sub || '', kind: l.kind || '', face: l.face, lip: l.lip, on: l.on, grp: null, p: null, rim: l.rim, clear: l.clear, back: l.back, at0: l.at && l.at.isVector3 ? l.at.clone() : null };
      if (l.on && l.on.startsWith('path:')) { const P = paths[l.on.slice(5)]; if (!P) return null; o.path = P; o.cands = spread(P.geo.attributes.position.array, l.at || P.geo.boundingSphere?.center || new THREE.Vector3()); o.p = o.cands[0]; if (P.constructed && !o.sub) o.sub = 'constructed from published anatomy'; o.kind = o.kind || (P.kind === 'nerve' ? 'nerve' : ''); }
      else if (l.on) { const P = parts[l.on]; if (!P) return null; o.part = P; if (l.exact) { o.p = l.at.clone(); if (P.mesh && !l.loose) o.cands = [o.p]; } else { o.cands = spread(P.geo.attributes.position.array, l.at || P.cen); o.p = o.cands[0]; } o.grp = P.grp === eyeball ? eyeball : null; if (P.rec.constructed && !o.sub && l.sub !== false) o.sub = 'constructed from published anatomy'; }
      else { o.p = l.at.clone(); o.grp = l.eye ? eyeball : null; }
      const v6 = ov6 && ov6[l.t] && !l.rim && l.on ? new THREE.Vector3(...ov6[l.t]) : null; if (v6) { if (o.cands) { o.x1 = o.cands.length === 1; o.cands = [v6, ...o.cands]; } o.p = v6; o.v6 = v6; }
      return o; }).filter(Boolean);
    labBox.innerHTML = labels.map((l, i) => `<span class="he-lab${l.kind ? ' he-' + l.kind : ''}" data-i="${i}"><b>${esc(l.text)}${l.sub === CPATAG ? '<em class="he-cpa" title="' + CPATAG + '">\u25C6</em>' : ''}</b>${l.sub && l.sub !== CPATAG ? `<i>${esc(l.sub)}</i>` : ''}</span>`).join(''); labels.forEach((l, i) => { l.el = labBox.children[i]; }); labStale = true; keyEl.hidden = !labels.some(l => l.sub === CPATAG);
  }
  const pv = new THREE.Vector3(), pw = new THREE.Vector3();
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!labels.length || !names) { svg.innerHTML = ''; for (const l of labels) if (l.el) l.el.style.display = 'none'; return; }
    const cd = camera.getWorldDirection(new THREE.Vector3()), items = [], max = w < 520 ? 6 : 24;
    for (const l of labels) { let on = items.length < max && !l.hid && !l.off;
      if (on && l.part && l.part.mesh) on = (cur.op[l.part.id] || 0) > 0.3 || (l.part.rec.kind === 'fluid' && l.part.mesh.visible); if (on && l.part && !l.part.mesh) on = !!cutN; if (on && l.path) on = (cur.pop[l.path.id] || 0) > 0.3;
      pw.copy(l.p); if (l.grp) pw.applyQuaternion(eyeball.quaternion);
      if (on && cutN && !l.lip) { const a = pw.dot(cutN.a) - cur.P.cutA, b = cutN.b ? pw.dot(cutN.b) - cur.P.cutB : 1; if (a > 0.6 && b > 0.6) on = false; }
      if (on && l.face) on = pv.copy(camera.position).sub(pw).dot(pw) > 0;
      let sx = 0, sy = 0; if (on) { const dz = pv.copy(pw).sub(camera.position).dot(cd); pv.copy(pw).project(camera); sx = (pv.x * 0.5 + 0.5) * w; sy = (-pv.y * 0.5 + 0.5) * h; on = dz > 0 && sx > 4 && sx < w - 4 && sy > 4 && sy < h - 4; }
      l.el.style.display = on ? '' : 'none'; if (on) items.push({ l, sx, sy }); }
    items.sort((p, q) => p.sx - q.sx); const capH = capEl.hidden ? 0 : capEl.offsetHeight + 12, H = h - capH; let d = '', nL = Math.ceil(items.length / 2);
    while (nL > 0 && nL > items.length / 2 - 3 && items[nL - 1].sx > w * .66) nL--; while (nL < items.length && nL < items.length / 2 + 3 && items[nL].sx < w * .34) nL++;
    for (const leftSide of [true, false]) { const col = leftSide ? items.slice(0, nL) : items.slice(nL), n = col.length; if (!n) continue; col.sort((p, q) => p.sy - q.sy);
      const wd = Math.max(...col.map(i => i.l.el.offsetWidth)), lim = leftSide ? Math.min(...col.map(i => i.sx)) - 6 : Math.max(...col.map(i => i.sx)) + 6, ex = leftSide ? Math.max(24, Math.min(wd + 26, lim)) : Math.min(w - 24, Math.max(w - wd - 26, lim));
      const gap = Math.min(54, (H - 40) / n), y0 = Math.max(20, Math.min(H - 20 - gap * (n - 1), col.reduce((s, i) => s + i.sy, 0) / n - gap * (n - 1) / 2)), Y = k => y0 + gap * k, len = (it, k) => Math.hypot(it.sx - ex, it.sy - Y(k));
      for (let it = 0, ch = true; ch && it < 60; it++) { ch = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (len(col[i], j) + len(col[j], i) + 1e-6 < len(col[i], i) + len(col[j], j)) { const t = col[i]; col[i] = col[j]; col[j] = t; ch = true; } }
      col.forEach((it, k) => { const y = Y(k), el = it.l.el; el.style.top = y + 'px'; el.style.left = leftSide ? '10px' : ''; el.style.right = leftSide ? '' : '10px'; el.style.textAlign = leftSide ? 'left' : 'right'; const x0 = leftSide ? 10 + el.offsetWidth + 6 : w - 16 - el.offsetWidth;
        d += `<path d="M${x0.toFixed(1)} ${y.toFixed(1)} L${ex.toFixed(1)} ${y.toFixed(1)} L${it.sx.toFixed(1)} ${it.sy.toFixed(1)}"/><circle cx="${it.sx.toFixed(1)}" cy="${it.sy.toFixed(1)}" r="2.6"/>`; }); }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = d;
  }

  /* ---------- views ---------- */
  /* ---------- views ---------- */
  const L = (t, on, at, x = {}) => ({ t, on, at, ...x }), CPA = 'constructed from published anatomy';
  const film = { conjunctiva_bulbar: 1, tenon_capsule: 1 };
  /* built, but held back until each has its own entry in the anatomy record; opts.release = [ids] shows one again */
  const HELD = new Set(['macula', 'lacrimal_gland', 'path:long_ciliary_nerve', 'path:ophthalmic_artery', 'path:central_retinal_artery_origin', 'path:superior_ophthalmic_vein', 'path:inferior_ophthalmic_vein', 'path:lacrimal_artery', 'path:long_posterior_ciliary_arteries', 'path:short_posterior_ciliary_arteries']);
  for (const id of opts.release || []) HELD.delete(id);
  const hold = T => { for (const id of HELD) { if (id.startsWith('path:')) { if (T.paths) delete T.paths[id.slice(5)]; } else if (T.parts) delete T.parts[id]; } if (T.labels) T.labels = T.labels.filter(l => !l.on || !HELD.has(l.on)); return T; };
  const COATS = ['sclera', 'cornea', 'iris', 'lens', 'choroid', 'retina', 'ciliary_body', 'zonule', 'macula', 'optic_disc', 'vitreous', 'anterior_chamber', 'sub_tenon_space'];
  const eyeOn = { ...set(GLOBE, 1), ...film }, globe = { ...set(COATS, 1), ...film }, NERVE = set(ON, 1), orbit = { ...eyeOn, conjunctiva_bulbar: 0, tenon_capsule: 0, ...set(MUS, 1), ...NERVE };
  const lids = set(LIDS, 1);
  const allIn = { ...globe, ...set(MUS, 1), ...NERVE, ...set(FATS, 1) };
  const nv = (ids, v = 1) => set(ids, v), vAll = { ...nv(NV_MOTOR), ...nv(NV_CIL), ...nv(NV_OUT) }, vess = { ...nv(ART), ...nv(VEIN) }, vIn = { central_retinal_artery: 1, central_retinal_vein: 1 };
  const mLab = (id, at) => L(MUSCLES.find(m => m.id === id).n, id, at);
  /* the opening view: one quarter of the globe and of the orbit lifted away. The upright cut passes through the corneal pole and the optic disc,
     so the lens and the optic nerve are both in section; the level cut lies just under the optic nerve. */
  const POLE = A.clone().multiplyScalar(GRAD), hA = discC.clone().sub(POLE); hA.addScaledVector(Uu, -hA.dot(Uu)).normalize();
  const nOpen = new THREE.Vector3().crossVectors(Uu, hA).normalize(); if (nOpen.dot(Nn) > 0) nOpen.negate();
  const wOpen = nOpen.dot(POLE), floorW = Math.min(-1.5, discC.dot(Uu) - 2.9), fwd = hA.clone().negate();
  const pA = (psi, rho) => { const rr = Math.sqrt(Math.max(0.01, rho * rho - wOpen * wOpen)); return nOpen.clone().multiplyScalar(wOpen).addScaledVector(fwd, rr * Math.cos(psi * DEG)).addScaledVector(Uu, rr * Math.sin(psi * DEG)); };
  const pB = (az, rho) => { const rr = Math.sqrt(Math.max(0.01, rho * rho - floorW * floorW)); return Uu.clone().multiplyScalar(floorW).addScaledVector(A, rr * Math.cos(az * DEG)).addScaledVector(Nn, -rr * Math.sin(az * DEG)); };
  const pBh = (az, rho, h) => { const z = floorW + h, rr = Math.sqrt(Math.max(0.01, rho * rho - z * z)); return Uu.clone().multiplyScalar(z).addScaledVector(A, rr * Math.cos(az * DEG)).addScaledVector(Nn, -rr * Math.sin(az * DEG)); }, LIP = { exact: 1, loose: 1, lip: 1 };
  /* a point on the free edge of a stepped layer, on the upright cut: a vertex of the part between lo and hi mm beyond the cut, nearest the angle psi (deg, from the front over the top) */
  const lipPt = (id, lo, hi, psi, outer) => { const q = parts[id].geo.attributes.position.array, v = new THREE.Vector3(); let best = null, bs = 1e9;
    for (let i = 0; i < q.length; i += 3) { v.set(q[i], q[i + 1], q[i + 2]); const a = v.dot(nOpen) - wOpen; if (a < lo || a > hi || v.dot(Uu) - floorW < 0.8) continue;
      const ang = Math.atan2(v.dot(Uu), v.dot(fwd)) / DEG, sc = Math.abs(ang - psi) + (outer ? -1 : 1) * v.length() * 6; if (sc < bs) { bs = sc; best = v.clone(); } }
    return best || pA(psi, GRAD); };
  const secC = {};
  const sec = (id, n, w, near, nb, wb = 0) => { const P = parts[id]; const key = [id, n.toArray().map(x => x.toFixed(3)), w.toFixed(2)].join(); let S = secC[key];
    if (!S) { S = []; const q = P.geo.attributes.position.array, ix = P.geo.index.array, D = i => q[i] * n.x + q[i + 1] * n.y + q[i + 2] * n.z - w; for (let t = 0; t < ix.length; t += 3) { const v = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3], d = v.map(D); if ((d[0] > 0) === (d[1] > 0) && (d[1] > 0) === (d[2] > 0)) continue; const g = []; for (let k = 0; k < 3; k++) { const a = k, b = (k + 1) % 3; if ((d[a] > 0) === (d[b] > 0)) continue; const f = d[a] / (d[a] - d[b]); g.push(new THREE.Vector3(q[v[a]] + (q[v[b]] - q[v[a]]) * f, q[v[a] + 1] + (q[v[b] + 1] - q[v[a] + 1]) * f, q[v[a] + 2] + (q[v[b] + 2] - q[v[a] + 2]) * f)); } if (g.length === 2) S.push(g); } secC[key] = S; }
    const e1 = new THREE.Vector3().crossVectors(Math.abs(n.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), n).normalize(), e2 = new THREE.Vector3().crossVectors(n, e1), tgt = near.clone().addScaledVector(n, w - near.dot(n)), okb = p => !nb || p.dot(nb) - wb > 0.35;
    const inP = p => { const x = p.dot(e1), y = p.dot(e2); let c = false; for (const [a, b] of S) { const ay = a.dot(e2), by = b.dot(e2); if ((ay > y) !== (by > y)) { const ax = a.dot(e1), bx = b.dot(e1); if (x < ax + (bx - ax) * (y - ay) / (by - ay)) c = !c; } } return c; };
    const cl = p => { let m = 1e9; for (const [a, b] of S) m = Math.min(m, a.distanceToSquared(p), b.distanceToSquared(p)); return Math.sqrt(m); };
    if (okb(tgt) && inP(tgt) && cl(tgt) > 0.5) return tgt; let Q = S.map(g => g[0].clone().lerp(g[1], .5)).filter(okb).sort((a, b) => a.distanceToSquared(tgt) - b.distanceToSquared(tgt)); if (!Q.length) return tgt; const p1 = Q[0]; let best = p1, bs = -1;
    for (const p0 of Q.slice(0, 14)) for (const p2 of Q) { const d = p2.distanceTo(p0); if (d > 6 || d < 0.05) continue; const m = p0.clone().lerp(p2, .5); if (m.distanceTo(p1) > 4 || Math.abs(d / 2) * 1.5 - m.distanceTo(p1) * .5 <= bs) continue; if (!inP(m)) continue; const c = cl(m) - m.distanceTo(p1) * .15; if (c > bs) { bs = c; best = m; } } return best; };
  /* the vertex of a part that best meets a score (lowest wins): for names on thin parts such as the zonular fibres */
  const vNear = (id, score) => { const q = parts[id].geo.attributes.position.array, v = new THREE.Vector3(); let best = null, bs = 1e9; for (let i = 0; i < q.length; i += 3) { v.set(q[i], q[i + 1], q[i + 2]); const sc = score(v); if (sc < bs) { bs = sc; best = v.clone(); } } return best; };
  const pNear = (id, score) => { const q = paths[id].geo.attributes.position.array, v = new THREE.Vector3(); let best = null, bs = 1e9; for (let i = 0; i < q.length; i += 3) { v.set(q[i], q[i + 1], q[i + 2]); const sc = score(v); if (sc < bs) { bs = sc; best = v.clone(); } } return best; };
  const lp = (x, y, z) => Nn.clone().multiplyScalar(x).addScaledVector(Uu, y).addScaledVector(A, z);
  /* the point of a part that lies furthest towards a direction (nose side, up, forwards): the face of the part that a viewer on that side sees */
  const ext = (id, d) => { const dv = lp(d[0], d[1], d[2]).normalize(); return vNear(id, v => -v.dot(dv)); };
  /* the middle of the face of a part that a viewer in direction d (scene axes, as in cam) sees: near the viewer, and near the middle of the part as seen */
  const seenF = (id, d) => { const dv = new THREE.Vector3(d[0], d[1], d[2]).normalize(), P = parts[id]; if (!P.geo.boundingSphere) P.geo.computeBoundingSphere(); const c = P.geo.boundingSphere.center, q = new THREE.Vector3();
    return vNear(id, v => { q.copy(v).sub(c); const al = q.dot(dv); return -al + 0.9 * q.addScaledVector(dv, -al).length(); }); };
  const fxU = () => vNear('conjunctiva_palpebral', v => Math.abs(v.dot(Nn)) * 4 - v.dot(Uu)), fxL = () => vNear('conjunctiva_palpebral', v => Math.abs(v.dot(Nn)) * 4 + v.dot(Uu));
  const NAX = (LM.optic_nerve_axis || []).map(p => toS(p));
  const nervePt = s => { let i = NAX.length - 1, acc = 0; while (i > 0) { const d = NAX[i].distanceTo(NAX[i - 1]); if (acc + d >= s) return NAX[i].clone().lerp(NAX[i - 1], (s - acc) / d); acc += d; i--; } return (NAX[0] || discC).clone(); };
  const onA = p => p.clone().addScaledVector(nOpen, wOpen - p.dot(nOpen)), atA = z => { for (let i = NAX.length - 1; i > 0; i--) if (NAX[i - 1].dot(A) < z) return NAX[i].clone(); return A.clone().multiplyScalar(z); };
  const CAMW = [[0.62, -0.5, 0.62], 100, [3, -3, 1]], CAMC = [[0.62, -0.5, 0.62], 64, [5, -5, 3]];
  const subT = L('Sub-Tenon space: between the capsule and the sclera', null, gp(92.4, -45, 12.08), { eye: 1 }), limb = ph => L('Limbus', 'sclera', gp(30.5, ph), { face: 1, sub: CPA });
  const peel = [
    { chip: 'From the front', title: 'The eye from the front', cam: [[-0.25, 0.1, 1], 105, [0, 0.5, 6]], text: ['Seen from the front: the clear cornea with the iris and pupil behind it, and the white of the eye covered by the conjunctiva, which reaches as far as the edge of the cornea.', 'At the inner corner lies the lacrimal caruncle, a small pink mound. The plica semilunaris, a low fold of conjunctiva, borders it on the side of the eyeball{wiedenmann2023}.'],
      P: {}, labs: () => [L('Cornea', 'cornea', gp(8, 150, 13)), L('Iris and pupil', 'iris', gp(14, -30, 10)), L('Conjunctiva over the white of the eye', 'conjunctiva_bulbar', gp(42, 178)), L('Upper lid', 'lid_skin', gp(40, 100, 17)), L('Lower lid', 'lid_skin', gp(42, -85, 17)), L('Eyelashes', 'eyelashes', gp(30, 70, 19)), L('Lacrimal caruncle', 'lacrimal_caruncle', gp(62, -3, 15)), L('Plica semilunaris', 'plica_semilunaris', gp(60, -5, 13.5))] },
    { chip: 'Conjunctiva', title: 'Layer 1: the conjunctiva', cam: CAMW, text: ['The conjunctiva is the thin, clear membrane over the white of the eye. It carries small blood vessels{anker}.', 'The view is from below and from the nose side: the lower inner quadrant, between medial rectus and inferior rectus.'],
      P: {}, labs: () => [L('Cornea', 'cornea', gp(8, -45, 13)), limb(-45), L('Conjunctiva', 'conjunctiva_bulbar', gp(50, -45), { face: 1 }), mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15)), mLab('inferior_oblique', gp(95, -120, 14))] },
    { chip: 'Tenon\'s capsule', title: 'Layer 2: Tenon\'s capsule', cam: CAMW, text: ['Under the conjunctiva lies Tenon\'s capsule, a thin fibrous sheet that surrounds the eyeball. It begins close to the limbus, the junction of cornea and sclera, and reaches back to the sheath of the optic nerve{anker}.'],
      P: { wc: 1 }, labs: () => [L('Cornea', 'cornea', gp(8, -45, 13)), limb(-45), L('Conjunctiva, folded back', 'conjunctiva_bulbar', gp(52, 24), { face: 1 }), L('Tenon\'s capsule', 'tenon_capsule', gp(70, -12), { face: 1 }), mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15))] },
    { chip: 'Sclera', title: 'Layer 3: the sclera', cam: CAMW, text: ['Under Tenon\'s capsule is the bare white sclera, the tough outer coat of the eye.', 'The gap between the capsule and the sclera is the sub-Tenon space. It is a potential space: the two layers lie together until fluid opens it{anker}.'],
      P: { wc: 1, wt: 1 }, labs: () => [L('Cornea', 'cornea', gp(8, -45, 13)), L('Conjunctiva, folded back', 'conjunctiva_bulbar', gp(52, 24), { face: 1 }), L('Tenon\'s capsule, cut edge', 'tenon_capsule', gp(93.0, -30, GRAD + 1.35), { face: 1, rim: 1 }), L('Bare sclera', 'sclera', gp(56, -50), { exact: 1, face: 1 }), subT, mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15))] },
    { chip: 'Choroid', title: 'Layer 4: the choroid', cam: CAMC, text: ['Under the sclera is the choroid, a dark layer packed with blood vessels{margolis}. Towards the front it continues as the ciliary body.'],
      P: { wc: 1, wt: 1, ws: 1 }, labs: () => [L('Tenon\'s capsule, cut edge', 'tenon_capsule', gp(93.0, -30, GRAD + 1.35), { face: 1, rim: 1 }), L('Sclera, cut edge', 'sclera', gp(70, -80), { exact: 1, face: 1 }), L('Choroid', 'choroid', gp(76, -45, 10.95), { face: 1 }), L('Ciliary body', 'ciliary_body', gp(53, -45, 10.9), { face: 1 }), mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15))] },
    { chip: 'Retina', title: 'Layer 5: the retina', cam: CAMC, text: ['Under the choroid is the retina, the light-sensitive inner coat of the eye.'],
      P: { wc: 1, wt: 1, ws: 1, wch: 1 }, labs: () => [L('Sclera, cut edge', 'sclera', gp(70, -80), { exact: 1, face: 1 }), L('Choroid, cut edge', 'choroid', gp(75, -70, 10.95), { face: 1 }), L('Retina', 'retina', gp(75, -45, 10.6), { face: 1 }), L('Ciliary body', 'ciliary_body', gp(53, -45, 10.9), { face: 1 }), mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15))] },
    { chip: 'Inside', title: 'Inside the eye', cam: CAMC, text: ['Inside the retina is the vitreous body, a clear gel that fills the eye behind the lens. Through the window you look across the inside of the eye to the retina on the far side.'],
      P: { wc: 1, wt: 1, ws: 1, wch: 1, wr: 1 }, labs: () => [L('Sclera, cut edge', 'sclera', gp(70, -80), { exact: 1, face: 1 }), L('Choroid, cut edge', 'choroid', gp(75, -70, 10.95), { face: 1 }), L('Retina, cut edge', 'retina', gp(75, -62, 10.6), { face: 1 }), L('Inside the eye: the vitreous body', null, gp(75, -45, 9.4)), mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15))] }];
  const sect = (parts, paths, cut, P, labels, hi) => ({ parts, paths, cut, P: { sect: 1, tenA: 0.9, conjA: 0.34, ...P }, labels, hi });
  const X1 = { exact: 1 }, nT = Nn.clone().negate();
  const cS = (t, id, at) => L(t, id, sec(id, nT, 0, at), X1), cH = (t, id, at) => L(t, id, sec(id, Uu, 0, at), X1), cF = (t, id, at, w = 0) => L(t, id, sec(id, A, w, at), X1);
  const oA = (t, id, at) => L(t, id, sec(id, nOpen, wOpen, at, Uu, floorW), LIP), oB = (t, id, at) => L(t, id, sec(id, Uu, floorW, at, nOpen, wOpen), LIP);
  const lq = (up, a) => Uu.clone().multiplyScalar(up).addScaledVector(A, a);
  const slides = [
    { chip: 'Side to side', cam: [[-1, 0.12, 0.30], 142, [0, 0, -4]], a: () => nT.clone(), slide: [-13, 22, 0, 'Through the centre of the eye', 'towards the temple', 'towards the nose'],
      labs: () => [cS('Cornea', 'cornea', gp(4, 90, 12.8)), cS('Anterior chamber', 'anterior_chamber', gp(6, 90, 11.4)), cS('Iris', 'iris', gp(20, 90, 10)), L('Lens', 'lens', lensC, X1), cS('Ciliary body', 'ciliary_body', gp(44, 90, 10.6)), cS('Vitreous body', 'vitreous', A.clone().multiplyScalar(-3)), cS('Retina', 'retina', gp(140, 90, 10.4)), cS('Choroid', 'choroid', gp(128, 90, 10.8)), cS('Sclera', 'sclera', gp(116, 90, 11.4)),
        cS('Tenon\'s capsule', 'tenon_capsule', gp(136, -90, 12.4)), cS('Sub-Tenon space', 'sub_tenon_space', gp(125, -90, 12.05)), cS('Conjunctiva', 'conjunctiva_bulbar', gp(56, -90, 12.3)), cS('Upper lid', 'lid_skin', lq(13, 14)), cS('Lower lid', 'lid_skin', lq(-12, 12)), cS('Superior rectus', 'superior_rectus', gp(118, 90, 13.4)), cS('Levator palpebrae superioris', 'levator_palpebrae_superioris', gp(95, 90, 17)), cS('Inferior rectus', 'inferior_rectus', gp(120, -90, 13.6)),
        cS('Fat inside the cone', 'fat_intraconal', gp(165, 90, 20)), cS('Fat outside the cone', 'fat_extraconal', gp(110, -90, 19))] },
    { chip: 'The lids', cam: [[-1, 0.05, 0.22], 104, [0, 1.5, 8]], a: () => nT.clone(), title: 'The lids in section', text: ['Each lid has the same layers from front to back: skin, orbicularis oculi, the tarsal plate and the conjunctiva{kim2016}{khan2014}.', 'In the upper lid the tendon sheet of levator palpebrae superioris, its aponeurosis, comes down in front of the tarsal plate.', 'The conjunctiva lines the back of each lid, turns at the fornix and passes on to the eyeball. The upper fornix is deeper than the lower{khan2014}. The upper tarsal plate is about twice as tall as the lower{kim2016}.', 'The anterior chamber is the fluid-filled space between the cornea and the iris.'],
      labs: () => [cS('Skin of the upper lid', 'lid_skin', lq(12.5, 15)), cS('Orbicularis oculi', 'orbicularis_oculi_palpebral', lq(10, 13.6)), cS('Upper tarsal plate', 'tarsal_plate_upper', lq(8.2, 11.6)), cS('Conjunctiva lining the lid', 'conjunctiva_palpebral', lq(10.4, 8.3)), cS('Upper fornix', 'conjunctiva_palpebral', fxU()), cS('Lower fornix', 'conjunctiva_palpebral', fxL()), cS('Levator aponeurosis', 'levator_aponeurosis', lq(9.6, 12.3)), cS('Lower tarsal plate', 'tarsal_plate_lower', lq(-7.2, 12)), cS('Orbicularis oculi, lower lid', 'orbicularis_oculi_palpebral', lq(-13, 11)), cS('Skin of the lower lid', 'lid_skin', lq(-14.5, 12)),
        cS('Fat and loose tissue of the lid', 'lid_fat', lq(-11, 9.6)), L('Eyelashes', 'eyelashes', new THREE.Vector3(0.66, 6.1, 16.56)), cS('Cornea', 'cornea', gp(3, 90, 12.8)), cS('Anterior chamber', 'anterior_chamber', gp(5, 90, 11.4)), cS('Iris', 'iris', gp(22, 90, 10)), L('Lens', 'lens', lensC, X1), cS('Conjunctiva on the eye', 'conjunctiva_bulbar', gp(50, -90, 12.2)), cS('Levator palpebrae superioris', 'levator_palpebrae_superioris', lq(15.4, 8))] },
    { chip: 'Top to bottom', cam: [[-0.12, 1, 0.3], 142, [0, 0, -7]], a: () => Uu.clone(), slide: [-13, 20, 0, 'Through the centre of the eye', 'above the centre', 'below the centre'],
      labs: () => [cH('Cornea', 'cornea', gp(4, 0, 12.8)), cH('Anterior chamber', 'anterior_chamber', gp(6, 180, 11.4)), cH('Iris', 'iris', gp(20, 180, 10)), L('Lens', 'lens', lensC, X1), cH('Ciliary body', 'ciliary_body', gp(44, 0, 10.6)), cH('Vitreous body', 'vitreous', A.clone().multiplyScalar(-3)), cH('Retina', 'retina', gp(140, 180, 10.4)), cH('Choroid', 'choroid', gp(130, 180, 10.8)), cH('Sclera', 'sclera', gp(120, 180, 11.4)), L('Optic disc', 'optic_disc', discC),
        cH('Optic nerve', 'optic_nerve', nervePt(5)), cH('Dural sheath of the nerve', 'optic_nerve_sheath', nervePt(8).addScaledVector(Nn, 2.4)), cH('Tenon\'s capsule', 'tenon_capsule', gp(150, 180, 12.4)), cH('Sub-Tenon space', 'sub_tenon_space', gp(136, 180, 12.05)), cH('Medial rectus', 'medial_rectus', gp(100, 0, 13.4)), cH('Lateral rectus', 'lateral_rectus', gp(112, 180, 13.6)),
        cH('Fat inside the cone', 'fat_intraconal', gp(160, 180, 20)), cH('Fat outside the cone', 'fat_extraconal', gp(90, 0, 17)), cH('Conjunctiva', 'conjunctiva_bulbar', gp(52, 180, 12.2))] },
    { chip: 'Front to back', cam: [[-0.3, 0.22, 1], 128, [0, 0, -6]], a: () => A.clone(), slide: [-32, 14, 0, 'Through the widest part of the eye', 'in front of the widest part', 'behind the widest part'],
      labs: () => [cF('Vitreous body', 'vitreous', Nn.clone().multiplyScalar(3)), cF('Retina', 'retina', gp(90, 40, 10.4)), cF('Choroid', 'choroid', gp(90, 25, 10.8)), cF('Sclera', 'sclera', gp(90, 130, 11.4)), cF('Tenon\'s capsule', 'tenon_capsule', gp(90, -140, 12.4)), cF('Sub-Tenon space', 'sub_tenon_space', gp(90, 150, 12.05)),
        cF('Superior rectus', 'superior_rectus', gp(90, 90, 12.8)), cF('Lateral rectus', 'lateral_rectus', gp(90, 180, 12.6)), cF('Inferior rectus', 'inferior_rectus', gp(90, -90, 12.8)), cF('Medial rectus', 'medial_rectus', gp(90, 0, 12.8)), cF('Levator palpebrae superioris', 'levator_palpebrae_superioris', gp(90, 90, 17)), cF('Superior oblique', 'superior_oblique', gp(90, 47, 19)), cF('Fat outside the cone', 'fat_extraconal', gp(90, -135, 18))] }];
  const VIEWS = [
    { id: 'open', chip: 'The eye, opened', hint: 'A quarter lifted away', title: 'The right eye in its orbit, opened', why: 'A long eye (more than 26 mm from front to back) is at greater risk of being pierced by a needle placed beside it, and it may have bulges in the sclera at the back or below{anker}.',
      text: ['This is a right eye, seen from the front, a little from above and from the temple side. One quarter of the eye and of the tissues round it has been lifted away. Drag to turn the model.', 'The wall of the eye has three coats: the white sclera outside, the dark choroid in the middle and the retina inside. The clear cornea is the front of the outer coat. The lens sits behind the iris, held by fine zonular fibres from the ciliary body, and the vitreous body fills the eye behind the lens.',
        'On the cut face the coats can be followed from the inside out: retina, choroid, sclera. Tenon\'s capsule is the thin fibrous sheet wrapped round the sclera. The narrow gap between the two is the sub-Tenon space; it is drawn a little open here so that it can be seen. Outside the capsule lie the muscles and the fat of the orbit, and in front the lids.'],
      subs: [{ chip: '', cam: [[-0.70, 0.38, 0.80], 112, [-1, 0.5, -1]], st: () => sect({ ...allIn, ...lids }, { ...nv(NV_CIL), ...vIn }, { a: nOpen.clone(), b: Uu.clone() }, { cutA: wOpen, cutB: floorW },
        [oA('Cornea', 'cornea', pA(8, 12.9)), oA('Anterior chamber', 'anterior_chamber', pA(8, 11.3)), oA('Iris', 'iris', pA(20, 10.2)), oA('Lens', 'lens', lensC.clone().addScaledVector(Uu, 1.5)), oA('Vitreous body', 'vitreous', pA(150, 5)),
          oA('Retina', 'retina', pA(148, 10.4)), oA('Choroid', 'choroid', pA(138, 10.8)), oA('Sclera', 'sclera', pA(126, 11.4)), oA('Sub-Tenon space', 'sub_tenon_space', pA(150, 12.0)), oA('Tenon\'s capsule', 'tenon_capsule', pA(138, 12.4)), oA('Conjunctiva', 'conjunctiva_bulbar', pA(52, 12.4)),
          oA('Skin of the upper lid', 'lid_skin', pA(48, 19.5)), oA('Orbicularis oculi', 'orbicularis_oculi_palpebral', pA(44, 17)), oA('Upper tarsal plate', 'tarsal_plate_upper', pA(36, 14.3)), oA('Upper fornix', 'conjunctiva_palpebral', pA(84, 14)),
          oA('Optic nerve', 'optic_nerve', onA(nervePt(5))), oA('Dural sheath of the nerve', 'optic_nerve_sheath', onA(nervePt(8)).addScaledVector(Uu, 2.4)), L('Central retinal artery, branch on the retina', 'path:central_retinal_artery', new THREE.Vector3(6.26, 1.71, -8.48)), L('Central retinal vein, branch on the retina', 'path:central_retinal_vein', new THREE.Vector3(6.2, -2.47, -8.25)),
          oB('Lateral rectus', 'lateral_rectus', pB(105, 13)), oA('Superior rectus', 'superior_rectus', pA(105, 13)), oA('Fat outside the cone', 'fat_extraconal', pA(110, 21)), L('Skin of the lower lid', 'lid_skin', gp(52, -105, 19))]) }] },
    { id: 'layers', chip: 'Layer by layer', hint: 'From the surface to the inside', title: 'Layer by layer', steps: 1, why: 'For a sub-Tenon block the conjunctiva and Tenon\'s capsule are lifted and opened together, a little way behind the limbus, to show the bare white sclera{anker}.',
      subs: peel.map((s, k) => ({ chip: s.chip, title: s.title, text: s.text, cam: s.cam, st: () => ({ parts: { ...(k ? {} : lids), ...globe, ...(k ? set(MUS, 1) : {}), ...(k ? NERVE : {}), inferior_oblique: !k || k > 2 ? 0 : 1 }, paths: k === 6 ? vIn : {}, P: { tenA: 0.8, conjA: 0.36, ...s.P }, labels: s.labs() }) })) },
    { id: 'cut', chip: 'Sliding cut', hint: 'Move a cut through the eye', title: 'A cut that slides through the eye and the orbit', why: 'On every cut the same order holds from the inside out: retina, choroid, sclera, the sub-Tenon space, Tenon\'s capsule, then the muscles and fat of the orbit.',
      text: ['Move the slider to pass the cut through the eye and the orbit. Each coat of the eye, the capsule round it, the muscles and the fat show on the cut face.'],
      subs: slides.map((s, k) => ({ chip: s.chip, title: s.title, text: s.text, cam: s.cam, slide: s.slide, st: (sel, w) => sect({ ...allIn, ...lids }, { ...vAll, ...vIn }, { a: s.a() }, { cutA: w == null ? (s.slide ? s.slide[2] : 0) : w }, w == null || Math.abs(w - s.slide[2]) < 0.26 ? s.labs() : []) })) },
    { id: 'tenon', chip: 'Tenon\'s capsule', hint: 'And the space under it', title: 'Tenon\'s capsule and the space under it', why: 'In a sub-Tenon block a blunt cannula is passed through a small opening in the conjunctiva and the capsule, and follows the curve of the eyeball in this space. The local anaesthetic is placed behind the widest part of the eye{anker}.',
      text: ['Tenon\'s capsule surrounds the eyeball. It arises close to the limbus, blends behind with the sheath of the optic nerve, and separates the eye from the fat of the orbit{anker}.', 'The eye muscles pass through the capsule to reach the sclera, and the capsule is carried back along each muscle as a sleeve{guise}.',
        'The sub-Tenon space lies between the capsule and the sclera. Local anaesthetic placed here spreads round the eye and reaches the nerves where they pass through the capsule{anker}.'],
      subs: [{ chip: 'The capsule', cam: [[-0.86, 0.3, -0.12], 138, [1, 0, -8]], st: () => ({ parts: { ...globe, conjunctiva_bulbar: 0, ...set(MUS, 1), ...NERVE, levator_palpebrae_superioris: 0 }, P: { tenA: 0.95 },
          labels: [L('Cornea', 'cornea', gp(10, 170, 13)), L('Front edge of the capsule, just behind the limbus', 'tenon_capsule', gp(42, 165), { face: 1 }), L('Tenon\'s capsule', 'tenon_capsule', gp(112, 150, 12.3), { face: 1 }), L('Sleeve of the capsule on lateral rectus', 'tenon_capsule', gp(128, 180, 16.5)),
            mLab('lateral_rectus', gp(150, 178, 22)), mLab('superior_rectus', gp(110, 90, 15)), mLab('inferior_oblique', gp(100, -130, 14)), L('Optic nerve in its sheath', 'optic_nerve_sheath', nervePt(9))] }) },
        { chip: 'Opened', cam: CAMW, st: () => ({ parts: { ...globe, ...set(MUS, 1), ...NERVE, inferior_oblique: 0 }, P: { wc: 1, wt: 1, tenA: 0.82, conjA: 0.36 },
          labels: [L('Cornea', 'cornea', gp(8, -45, 13)), limb(-45), L('Conjunctiva, folded back', 'conjunctiva_bulbar', gp(52, 24), { face: 1 }), L('Tenon\'s capsule, cut edge', 'tenon_capsule', gp(93.0, -30, GRAD + 1.35), { face: 1, rim: 1 }), L('Bare sclera', 'sclera', gp(56, -50), { exact: 1, face: 1 }), subT, mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15))] }) },
        { chip: 'The edge, close up', cam: [[0.74, -0.42, 0.52], 74, [6.5, -3.6, 4.6]], st: () => ({ parts: { ...globe, ...set(MUS, 1), ...NERVE, inferior_oblique: 0 }, P: { wc: 1, wt: 1, tenA: 0.82, conjA: 0.36 },
          labels: [L('Conjunctiva, cut edge', 'conjunctiva_bulbar', gp(58, 21), { face: 1, rim: 1 }), L('Tenon\'s capsule, cut edge', 'tenon_capsule', gp(93.0, -30, GRAD + 1.35), { face: 1, rim: 1 }), L('Sub-Tenon space: between the capsule and the sclera', null, gp(92.4, -45, 12.08), { eye: 1 }), L('Bare sclera', 'sclera', gp(58, -55), { exact: 1, face: 1 }), mLab('medial_rectus', gp(100, 5, 14.5))] }) },
        { chip: 'In section', cam: [[-1, -0.12, 0.16], 66, gp(96, -90, 12.4).toArray()], st: () => sect({ ...allIn, ...lids }, {}, { a: nT.clone() }, {},
          [cS('Conjunctiva', 'conjunctiva_bulbar', gp(56, -90, 12.3)), cS('Lower fornix', 'conjunctiva_palpebral', fxL()), cS('Tenon\'s capsule', 'tenon_capsule', gp(130, -90, 12.4)), cS('Sub-Tenon space', 'sub_tenon_space', gp(122, -90, 12.05)), cS('Sclera', 'sclera', gp(90, -90, 11.4)), cS('Choroid', 'choroid', gp(98, -90, 10.8)), cS('Retina', 'retina', gp(106, -90, 10.4)),
            cS('Vitreous body', 'vitreous', gp(100, -90, 7)), cS('Inferior rectus', 'inferior_rectus', gp(100, -90, 13.2)), cS('Inferior oblique', 'inferior_oblique', gp(84, -90, 13.8)), cS('Fat outside the cone', 'fat_extraconal', gp(110, -90, 18)), cS('Skin of the lower lid', 'lid_skin', lq(-14, 12))]) },
        { chip: 'From behind', cam: [[-0.5, 0.34, -0.8], 112, [6, 1.5, -15]], text: ['Seen from behind and from the temple side, with the muscles faded. At the back of the eye the capsule closes round the optic nerve and blends with its sheath{guise}.'], st: () => ({ parts: { ...globe, conjunctiva_bulbar: 0, ...set(MUS, 0.14), ...NERVE, ciliary_ganglion: 0 }, P: { tenA: 0.95 },
          labels: [L('The capsule meets the sheath of the optic nerve', 'tenon_capsule', nervePt(1.2).addScaledVector(Nn, -2.2).addScaledVector(Uu, 1.6)), L('Tenon\'s capsule, back of the eye', 'tenon_capsule', gp(140, 150, 12.4)), L('Optic nerve in its sheath', 'optic_nerve_sheath', nervePt(9))] }) }] },
    { id: 'muscles', chip: 'Muscles and nerves', hint: 'Choose a muscle', title: 'The eye muscles and their nerves', why: 'An injection inside the muscle cone can miss the trochlear nerve, which runs outside it, so the superior oblique may keep moving{anker}.',
      text: ['Six muscles move the eye: four recti and two obliques. A seventh, levator palpebrae superioris, lifts the upper lid. The four recti arise from a tendinous ring at the back of the orbit and attach to the sclera in front{anker}.', 'The oculomotor and abducens nerves run inside the cone formed by the recti and enter those muscles on their inner surfaces. The trochlear nerve runs outside the cone to superior oblique{anker}. Choose a muscle to see its nerve and its action.'],
      subs: [{ chip: '', cam: [[-0.78, 0.5, 0.42], 186, [3, 0, -10]], st: sel => { const mu = sel && MUSCLES.find(m => m.id === sel), ps = { ...set(GLOBE, 1), ...set(MUS, mu ? 0.16 : 1), ...NERVE, ciliary_ganglion: mu ? 0.16 : 1 }, pp = { ...nv(NV_MOTOR, mu ? 0.2 : 1), ...nv(NV_CIL, mu ? 0.2 : 1), ...nv(NV_OUT, mu ? 0.2 : 1) }, hi = {};
        if (mu) { ps[mu.id] = 1; hi[mu.id] = '#ffb86b'; for (const p of mu.paths) { pp[p] = 1; hi['path:' + p] = '#fff3b0'; } if (mu.id === 'superior_oblique') ps.trochlea = 1; }
        return { parts: ps, paths: pp, hi, P: { hi: mu ? 0.55 : 0 }, labels: mu ? [L(mu.n, mu.id), L(mu.nerve, 'path:' + mu.paths[0], pNear(mu.paths[0], v => Math.abs(v.distanceTo(parts[mu.id].cen) - (mu.id === 'superior_oblique' ? 13.5 : 9))))] :
          [mLab('superior_rectus', gp(110, 90, 15)), mLab('lateral_rectus', gp(115, 172, 15)), mLab('levator_palpebrae_superioris', gp(85, 92, 21)), mLab('superior_oblique', toS([-16, -150, 1541])), mLab('inferior_oblique', gp(95, -120, 14)), mLab('inferior_rectus', gp(120, -85, 15)), mLab('medial_rectus', gp(115, 5, 15)), L('Common tendinous ring', 'common_tendinous_ring'),
            L('Optic nerve in its sheath', 'optic_nerve_sheath', toS([-20, -138, 1531])), L('Ciliary ganglion', 'ciliary_ganglion', null, { kind: 'nerve' }), L('Oculomotor nerve (III)', 'path:oculomotor_nerve', toS([-17, -128, 1534])), L('Abducens nerve (VI)', 'path:abducens_nerve', toS([-24, -135, 1530])), L('Trochlear nerve (IV)', 'path:trochlear_nerve_bp4', toS([-17, -138, 1543])), L('Short ciliary nerves', 'path:short_ciliary_nerves', new THREE.Vector3(3.6, 3.75, -14.65)), L('Frontal nerve', 'path:frontal_nerve'), L('Lacrimal nerve', 'path:lacrimal_nerve', toS([-36, -150, 1540]))] }; } }] },
    { id: 'cone', chip: 'The muscle cone', hint: 'Inside it and outside it', title: 'Inside and outside the muscle cone', why: 'A peribulbar injection is placed outside the cone and a retrobulbar injection inside it. Because the cone is not sealed, local anaesthetic placed outside it spreads inwards to reach the nerves{anker}.',
      text: ['The four recti form a cone, with its tip at the back of the orbit and the eyeball at its base. Only a narrow membrane joins the muscles near the front, so the cone is incomplete{anker}.', 'Inside the cone lie the optic nerve, the ciliary ganglion{tesapirat2020} and the nerves to the recti. Outside it lie the frontal, lacrimal and trochlear nerves{natori1995}.'],
      subs: [{ chip: 'Inside the cone', cam: [[-0.95, -0.02, 0.3], 156, [2, 1, -9]], st: () => ({ parts: { ...eyeOn, conjunctiva_bulbar: 0, tenon_capsule: 0, ...set(MUS, 1), ...NERVE, levator_palpebrae_superioris: 0.14, superior_oblique: 0.14, inferior_oblique: 0.14, lateral_rectus: 0.14, fat_intraconal: 0.3 }, paths: { ...nv(NV_MOTOR.filter(i => i !== 'trochlear_nerve_bp4')), ...nv(NV_CIL) }, P: { tenA: 0.5 },
          labels: [mLab('superior_rectus', gp(110, 90, 15)), mLab('inferior_rectus', gp(120, -85, 15)), mLab('medial_rectus', gp(115, 5, 15)), L('Lateral rectus, faded', 'lateral_rectus', gp(115, 172, 15)), L('Fat inside the cone', 'fat_intraconal'), L('Optic nerve in its sheath', 'optic_nerve_sheath', new THREE.Vector3(6.27, 6.6, -16.44)), L('Ciliary ganglion', 'ciliary_ganglion', null, { kind: 'nerve' }),
            L('Short ciliary nerves', 'path:short_ciliary_nerves', toS([-26, -146, 1530])), L('Oculomotor nerve (III)', 'path:oculomotor_nerve', toS([-17, -128, 1534])), L('Abducens nerve (VI)', 'path:abducens_nerve', toS([-24, -135, 1530])), L('Nasociliary nerve', 'path:nasociliary_nerve', lp(4.6, 9.0, -19.5)), L('Superior division of the oculomotor nerve', 'path:superior_branch_of_oculomotor_nerve', pNear('superior_branch_of_oculomotor_nerve', v => v.distanceTo(lp(7.2, 10.1, -23.5))), { sub: CPA }), L('Common tendinous ring', 'common_tendinous_ring', new THREE.Vector3(15.21, 12.56, -28.97))] }) },
        { chip: 'Outside the cone', cam: [[-0.7, 0.62, 0.36], 190, [3, 0, -10]], st: () => ({ parts: { ...eyeOn, conjunctiva_bulbar: 0, tenon_capsule: 0, ...set(MUS, 1), ...NERVE, fat_extraconal: 0 }, paths: { ...nv(NV_OUT), trochlear_nerve_bp4: 1 }, P: { tenA: 0.5 },
          labels: [L('Frontal nerve', 'path:frontal_nerve'), L('Lacrimal nerve', 'path:lacrimal_nerve', toS([-36, -150, 1540])), L('Trochlear nerve (IV)', 'path:trochlear_nerve_bp4', toS([-17, -138, 1543])), mLab('levator_palpebrae_superioris', gp(85, 92, 21)), mLab('superior_oblique', new THREE.Vector3(12.74, 15.58, 2.7)), mLab('lateral_rectus', gp(115, 172, 15)), L('Common tendinous ring', 'common_tendinous_ring'), L('Trochlea, fixed to the frontal bone', 'trochlea')] }) },
        { chip: 'Cut across', cam: [[-0.28, 0.2, 1], 112, [2, 0, -19]], st: () => { const Z = -19, c0 = atA(Z - .5), k = (t, id, p) => cF(t, id, p, Z), o = (n, u) => c0.clone().addScaledVector(Nn, n).addScaledVector(Uu, u); return sect({ ...allIn }, { ...vAll, ...vIn }, { a: A.clone() }, { cutA: Z },
          [k('Optic nerve', 'optic_nerve', c0), k('Dural sheath of the nerve', 'optic_nerve_sheath', o(0, 2.5)), k('Superior rectus', 'superior_rectus', o(0, 6)), k('Inferior rectus', 'inferior_rectus', o(0, -8)), k('Medial rectus', 'medial_rectus', o(7, 0)), k('Lateral rectus', 'lateral_rectus', o(-8, 0)), k('Superior oblique', 'superior_oblique', o(8, 7)), k('Levator palpebrae superioris', 'levator_palpebrae_superioris', o(0, 9)),
            k('Fat inside the cone', 'fat_intraconal', o(-4, -3.5)), k('Fat outside the cone', 'fat_extraconal', o(-9, -12)), L('Ciliary ganglion', 'ciliary_ganglion', sec('ciliary_ganglion', A, Z, parts.ciliary_ganglion.cen), { exact: 1, kind: 'nerve' })]); } }] },
    { id: 'spaces', chip: 'Where the local anaesthetic goes', hint: 'Three spaces, three colours', title: 'Where the local anaesthetic goes', why: 'The cone of muscles is not sealed, so local anaesthetic placed outside it spreads inwards{anker}.',
      text: ['Three spaces round the eye can hold local anaesthetic. Each is shown in its own colour on the same model: the sub-Tenon space in light blue, the peribulbar space in deeper blue and the retrobulbar space in violet. The colour marks where a space lies; it does not show an amount.', 'The sub-Tenon space lies between Tenon\'s capsule and the sclera. Fluid placed in it spreads round the back of the eyeball{guise}.',
        'The peribulbar space is the fat outside the cone of the rectus muscles. It runs all the way round the cone; the colour marks only its lower outer part. The retrobulbar space is the fat inside the cone, behind the eyeball{anker}{ripart}.', 'The retrobulbar space is described in textbooks. A retrobulbar block is not taught on this site.'],
      subs: [['From the side', [[-0.9, -0.22, 0.38], 150, [2, -1, -8]], [-0.78, -0.42, -0.46], { lateral_rectus: 0.16, inferior_oblique: 0.16 }], ['From behind', [[-0.55, 0.5, -0.67], 150, [5, 1, -14]], [-0.62, 0.3, -0.72], { lateral_rectus: 0.16, inferior_oblique: 0.16 }],
        ['From below', [[0.66, -0.71, 0.24], 150, [4, -1, -12]], [0.5, -0.62, -0.6], { inferior_rectus: 0.16, medial_rectus: 0.16, inferior_oblique: 0.16 }, new THREE.Vector3(4.54, -13.26, -2.34)]].map(([chip, cam, d1, fade, p1]) => ({ chip, cam,
        st: () => ({ parts: { ...eyeOn, conjunctiva_bulbar: 0, tenon_capsule: 0, ...set(MUS, 1), ...NERVE, ...fade, la_subtenon: 1, la_peribulbar: 1, la_retrobulbar: 1 }, paths: {}, P: { tenA: 0.16 },
          labels: [L('Sub-Tenon space', 'la_subtenon', p1 || ext('la_subtenon', d1), { kind: 'la1', clear: ['la_peribulbar', 'la_retrobulbar'], back: 1.66, sub: 'between Tenon\'s capsule and the sclera' }), L('Peribulbar space', 'la_peribulbar', seenF('la_peribulbar', cam[0]), { kind: 'la2', clear: ['la_subtenon', 'la_retrobulbar'], sub: 'outside the muscle cone' }), L('Retrobulbar space', 'la_retrobulbar', seenF('la_retrobulbar', cam[0]), { kind: 'la3', sub: 'inside the muscle cone; described in textbooks, not a block taught on this site' })] }) })) },
  ];
  const VL = opts.views ? opts.views.map(id => VIEWS.find(v => v.id === id)).filter(Boolean) : VIEWS;


  /* ---------- the panel ---------- */
  let st = { v: Math.max(0, VL.findIndex(v => v.id === (opts.view || VL[0].id))), sub: 0, sel: null, cutW: null }, names = true;
  const view = () => VL[st.v], CITE = opts.cite || {};
  const rich = t => esc(t).replace(/\{(\w+)\}/g, (m, k) => CITE[k] ? `<a class="cite" href="#ref-${CITE[k]}">${CITE[k]}</a>` : '');
  function stateNow() { const V = view(), s = V.subs[st.sub]; return { T: hold(s.st(st.sel, st.cutW)), cam: s.cam, ms: 1100, s }; }
  const slideText = (s, w) => Math.abs(w - s.slide[2]) < 0.26 ? s.slide[3] : `${Math.abs(w - s.slide[2]).toFixed(1)} mm ${w > s.slide[2] ? s.slide[4] : s.slide[5]}`;
  function setSlide(w) { const s = view().subs[st.sub]; if (!s.slide) return; const was = st.cutW == null ? s.slide[2] : st.cutW; st.cutW = clamp(+w, s.slide[0], s.slide[1]); const c0 = Math.abs(was - s.slide[2]) < 0.26, c1 = Math.abs(st.cutW - s.slide[2]) < 0.26;
    if (c0 !== c1) { setLabels(c1 ? hold({ labels: s.st(null, st.cutW).labels }).labels : []); } cur.P.cutA = st.cutW; if (tw) tw.to.P.cutA = st.cutW; applyCur(); labStale = true; dirty = true; lastMove = performance.now() - 200;
    const o = sideEl.querySelector('.he-slide output'); if (o) o.textContent = slideText(s, st.cutW); const i = sideEl.querySelector('.he-slide input'); if (i && +i.value !== st.cutW) i.value = st.cutW; }
  function render(fast, keepCam) {
    const V = view(), { T, cam, ms, s } = stateNow(); go(T, fast ? 0 : ms); if (!keepCam) fly(cam, fast ? 0 : 1000);
    const act = document.activeElement, box = act && (sideEl.contains(act) ? sideEl : navEl.contains(act) ? navEl : null), fkey = box ? ['v', 's', 't', 'm'].map(k => act.dataset[k] != null ? `[data-${k}="${act.dataset[k]}"]` : '').join('') : '';
    navEl.innerHTML = VL.map((q, i) => `<button type="button" data-v="${i}" aria-pressed="${i === st.v}"><b>${esc(q.chip)}</b><span>${esc(q.hint)}</span></button>`).join('');
    let h = '';
    if (V.subs.length > 1) h += `<div class="he-row he-sub${V.steps ? ' he-steps' : ''}" role="group" aria-label="${V.steps ? 'Layer' : 'Choice'}">${V.subs.map((q, i) => `<button type="button" data-s="${i}" aria-pressed="${i === st.sub}">${V.steps ? `<i>${i + 1}</i>` : ''}${esc(q.chip)}</button>`).join('')}</div>`;
    h += `<div class="he-text"><h3>${esc(s.title || V.title)}</h3>${(s.text || V.text).map(t => `<p>${rich(t)}</p>`).join('')}</div>`;
    if (V.steps) h += `<div class="he-row he-tour" role="group" aria-label="Step"><button type="button" data-t="back" ${st.sub ? '' : 'disabled'}>Back</button><button type="button" data-t="next" ${st.sub < V.subs.length - 1 ? '' : 'disabled'}>Next layer</button><span class="he-count">Layer ${st.sub + 1} of ${V.subs.length}</span></div>`;
    if (s.slide) { const w = st.cutW == null ? s.slide[2] : st.cutW; h += `<div class="he-slide"><label for="he-slide-in">Move the cut</label><input id="he-slide-in" type="range" min="${s.slide[0]}" max="${s.slide[1]}" step="0.5" value="${w}"><output for="he-slide-in">${esc(slideText(s, w))}</output><div class="he-row"><button type="button" data-t="centre">Back to the start</button></div><p class="he-fine">Names show when the cut is at its starting place.</p></div>`; }
    if (V.id === 'muscles') { const mu = st.sel && MUSCLES.find(m => m.id === st.sel);
      h += `<div class="he-row he-sub" role="group" aria-label="Muscle">${MUSCLES.map(m => `<button type="button" data-m="${m.id}" aria-pressed="${m.id === st.sel}">${esc(m.n)}</button>`).join('')}</div>`;
      h += `<div class="he-card" aria-live="polite">${mu ? `<h4>${esc(mu.n)}</h4><dl><dt>Nerve</dt><dd>${esc(mu.nerve)}</dd><dt>Action</dt><dd>${esc(mu.action)}</dd><dt>Nerve runs</dt><dd>${esc(mu.route)}</dd></dl><p class="he-fine">Actions are from the primary position, the eye looking straight ahead, main action first.</p>` : '<p class="he-fine">No muscle chosen.</p>'}</div>`; }
    if (V.why) h += `<div class="he-card he-why"><h4>Why it matters for an eye block</h4><p>${rich(V.why)}</p></div>`;
    h += `<div class="he-row he-tools"><button type="button" data-t="names" aria-pressed="${names}">Names</button><button type="button" data-t="reset">Reset view</button></div>
      <p class="he-credit">${esc(J.caption)} ${opts.credit || 'Geometry: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan), as prepared in Z-Anatomy, the libre 3D atlas of anatomy (CC BY-SA 4.0); the ciliary ganglion and the named orbital nerve paths are from BodyParts3D 4.0 (CC BY-SA 2.1 Japan). Cranial nerve paths adapted from "Cranial Nerves and Foramina" by the University of Dundee, Centre for Anatomy and Human Identification (CAHID), CC BY 4.0. Parts marked \u25C6 were constructed from published anatomy for this figure; their sources are listed with it. Figure: CC BY-SA 4.0.'}</p>`;
    sideEl.innerHTML = h; if (fkey) { const el = box.querySelector(fkey); if (el) el.focus({ preventScroll: true }); }
    capEl.hidden = true; capEl.textContent = ''; if (opts.onState) opts.onState({ view: V.id, sub: st.sub });
    dirty = true;
  }
  navEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.v == null) return; st = { v: +b.dataset.v, sub: 0, sel: null, cutW: null }; render(); });
  sideEl.addEventListener('input', e => { if (e.target.matches('.he-slide input')) setSlide(e.target.value); });
  sideEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.s != null) { st.sub = +d.s; st.cutW = null; render(); }
    else if (d.m != null) { st.sel = st.sel === d.m ? null : d.m; render(false, true); }
    else if (d.t === 'back') { st.sub = Math.max(0, st.sub - 1); render(); } else if (d.t === 'next') { st.sub = Math.min(view().subs.length - 1, st.sub + 1); render(); }
    else if (d.t === 'centre') { st.cutW = null; render(false, true); }
    else if (d.t === 'names') { names = !names; labStale = true; render(true, true); } else if (d.t === 'reset') fly(stateNow().cam, 700); });


  /* ---------- loop ---------- */
  controls.addEventListener('change', () => { dirty = true; labStale = true; lastMove = performance.now(); }); controls.addEventListener('start', () => { camTw = null; });
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(stage); size();
  const io = window.IntersectionObserver ? new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; dirty = true; }) : null; if (io) io.observe(stage);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', () => { scene.environment = studioEnv(renderer); shadowsDirty(); });
  let raf = 0, dead = false; const ft = [];
  const tick = now => { if (dead) return; raf = requestAnimationFrame(tick); if (!vis) return;
    if (tw) stepTween(now);
    if (camTw) { const k = Math.min(1, (now - camTw.t0) / camTw.ms), e = ease(k); camera.position.lerpVectors(camTw.p0, camTw.p1, e); controls.target.lerpVectors(camTw.t0v, camTw.t1, e); if (k >= 1) camTw = null; dirty = true; }
    controls.update(); if (labStale && !tw && !camTw && now - lastMove > 160) { resolveLabels(); labStale = false; dirty = true; }
    if (dirty) { dirty = false; const t0 = performance.now(); renderer.render(scene, camera); layout(); ft.push(performance.now() - t0); if (ft.length > 120) ft.shift(); } };
  host.querySelector('.he-load').remove();
  render(true);
  raf = requestAnimationFrame(tick);

  const api = { THREE, scene, camera, controls, renderer, parts, paths, held: [...HELD], views: VL.map(v => ({ id: v.id, chip: v.chip, subs: v.subs.map(s => s.chip) })),
    show(id, sub = 0, fast) { const i = VL.findIndex(v => v.id === id); if (i < 0) return false; st = { v: i, sub: clamp(sub, 0, VL[i].subs.length - 1), sel: null, cutW: null }; render(fast); return true; },
    select(id) { st.sel = id; render(true, true); }, slide(w) { setSlide(w); }, state: () => ({ cut: cutN ? { a: cutN.a.toArray(), b: cutN.b ? cutN.b.toArray() : null } : null, P: { ...cur.P }, op: { ...cur.op }, pop: { ...cur.pop } }),
    get resolveMs() { return resolveMs; }, clearPoints,
    labels: () => labels.map(l => ({ text: l.text, sub: l.sub, on: l.part ? l.part.id : l.path ? 'path:' + l.path.id : null, shown: !!l.el && l.el.style.display !== 'none', p: l.p ? l.p.toArray() : null, exact: !l.cands || l.cands.length === 1 })), frame: { A: A.toArray(), N: Nn.toArray(), U: Uu.toArray(), R: GRAD },
    names(on) { names = !!on; labStale = true; render(true, true); }, settled, current: () => ({ view: view().id, ...st }), set(P) { Object.assign(cur.P, P); applyCur(); }, look(dir, dist, tgt) { fly([dir, dist, tgt], 0); },
    /* frame time: n full frames, each forced through the GPU by a one-pixel read */
    stats(n = 40) { const gl = renderer.getContext(), px = new Uint8Array(4), t = []; for (let i = 0; i < n; i++) { camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.02); camera.lookAt(controls.target); const t0 = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - t0); }
      t.sort((a, b) => a - b); const info = renderer.info.render; return { median_ms: +t[n >> 1].toFixed(2), p90_ms: +t[Math.floor(n * 0.9)].toFixed(2), calls: info.calls, triangles: info.triangles, size: [canvas.width, canvas.height], caps: capN }; },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); if (io) io.disconnect(); controls.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => m.dispose()); }); if (scene.environment) scene.environment.dispose(); renderer.dispose(); host.innerHTML = ''; } };
  if (opts.debug) window.__eyeintro = api;
  return api;
}

const css = document.createElement('style'); css.textContent = `
.he{position:relative;display:grid;gap:14px}.he-stage{position:relative;background:#05070a;border-radius:14px;overflow:hidden;aspect-ratio:4/3;min-height:420px}@media (max-width:700px){.he-stage{aspect-ratio:1/1;min-height:340px}}
.he-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}.he-stage canvas:active{cursor:grabbing}
.he-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.he-lines path{fill:none;stroke:rgba(190,226,240,.75);stroke-width:1}.he-lines circle{fill:#66e0ff;stroke:#05070a;stroke-width:1}
.he-labels{position:absolute;inset:0;pointer-events:none}.he-lab{position:absolute;transform:translateY(-50%);max-width:200px;color:#eaf3f9;font:600 12.5px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;text-shadow:0 1px 3px #000,0 0 8px #000}
.he-lab b{display:block;font-weight:650}.he-lab i{display:block;font-style:normal;font-weight:450;font-size:11px;color:#a9c3d1}.he-lab.he-nerve b{color:#ffe9a8}.he-lab.he-la b{color:#8ff0e0}
.he-cap{position:absolute;left:12px;right:12px;bottom:12px;margin:0 auto;max-width:640px;padding:9px 12px;border-radius:10px;background:rgba(8,14,30,.92);border:1px solid rgba(255,255,255,.2);border-left:4px solid #58D6C4;color:#fff;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;pointer-events:none}.he-cap b{display:block;font-weight:700;margin-bottom:2px}
.he-load{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#9fb0c3;font:500 14px/1.3 system-ui,sans-serif;text-align:center;max-width:80%}
.he-side{color:#dbe4ee;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}.he-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;align-items:center}
.he-row button,.he-cov button{appearance:none;border:1px solid #2b3a4c;background:#101822;color:#dbe4ee;border-radius:999px;padding:8px 14px;font-family:inherit;font-weight:600;font-size:14px;line-height:1.2;cursor:pointer}
.he-row button[aria-pressed="true"]{background:#e8f6ff;color:#06131d;border-color:#e8f6ff}.he-row button:focus-visible,.he-cov button:focus-visible{outline:2px solid #66e0ff;outline-offset:2px}.he-row button:disabled{opacity:.4;cursor:default}
.he-sub button{padding:6px 12px;font-size:13px}.he-text h3{margin:6px 0 6px;font-family:inherit;font-weight:700;font-size:18px;line-height:1.25;color:#fff}.he-text p{margin:0 0 8px;color:#c6d3df}
.he-card{border-left:3px solid #58D6C4;padding:2px 0 2px 12px;margin:4px 0 12px}.he-card h4{margin:0 0 4px;font-size:16px;line-height:1.3;color:#fff;font-weight:700}.he-card p{margin:0 0 6px;color:#c6d3df}.he-card dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:2px 12px}.he-card dt{color:#8ea3b5;font-size:13.5px}.he-card dd{margin:0;color:#e6eef5}
.he-fine{color:#8ea3b5 !important;font-size:13px}.he-count{color:#8ea3b5;font-size:13px;margin-left:4px}.he-tour button[data-t="play"]{background:#58D6C4;color:#04201c;border-color:#58D6C4}
.he-cov{list-style:none;margin:8px 0 6px;padding:0;display:grid;gap:6px}.he-cov button{display:grid;grid-template-columns:auto 1fr auto;gap:2px 8px;align-items:center;width:100%;text-align:left;border-radius:10px;padding:8px 10px;font-weight:500}.he-cov button[aria-pressed="true"]{border-color:#e8f6ff;background:#162231}
.he-cov b{font-weight:650;color:#fff}.he-cov em{font-style:normal;color:#a9c3d1;font-size:13px}.he-cov button>span:last-child:not(.he-dot){grid-column:2/4;color:#9fb3c4;font-size:13px}
.he-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:2px}.he-key{margin:0 0 10px;color:#a9c3d1;font-size:13px}.he-key .he-dot{margin-right:6px;vertical-align:-1px}
.he-tools button{padding:6px 12px;font-size:13px}@media (pointer:coarse),(max-width:700px){.he-row button{min-height:44px}.he-cov button{min-height:44px}}
@media (max-width:700px){.he-lab{font-size:11px;max-width:104px}.he-lab i{display:none}.he-cap{font-size:12.5px;padding:7px 10px;left:8px;right:8px;bottom:8px}}.he-credit{margin:8px 0 0;color:#7d8fa1;font-size:12px;line-height:1.4}
@media (min-width:980px){.he{grid-template-columns:minmax(0,1.75fr) minmax(280px,1fr);align-items:start}}
.he-nav{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.he-nav button{appearance:none;display:flex;flex-direction:column;gap:3px;align-items:flex-start;justify-content:center;text-align:left;min-height:68px;padding:12px 16px;border-radius:14px;border:1.5px solid #2b3a4c;background:#101822;color:#e6eef5;cursor:pointer;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.he-nav button b{font-weight:700;font-size:16px;line-height:1.2}.he-nav button span{font-weight:500;font-size:12.5px;line-height:1.3;color:#9fb3c4}
.he-nav button[aria-pressed="true"]{background:#e8f6ff;border-color:#e8f6ff;color:#06131d}.he-nav button[aria-pressed="true"] span{color:#33495a}.he-nav button:focus-visible{outline:2px solid #66e0ff;outline-offset:2px}
.he-steps button i{display:inline-block;min-width:1.5em;margin-right:6px;font-style:normal;font-weight:700;color:#58D6C4}.he-steps button[aria-pressed="true"] i{color:#0b6a5e}
.he-slide{margin:4px 0 12px;display:grid;gap:6px}.he-slide label{font-weight:650;color:#fff}.he-slide input{width:100%;accent-color:#58D6C4;min-height:32px}.he-slide output{color:#c6d3df;font-size:14px}
.he-why{border-left-color:#ffd23a}.he-text sup a,.he-card sup a{color:#8fd8ff;text-decoration:none;padding:0 1px}
@media (max-width:700px){.he-nav{grid-template-columns:repeat(2,minmax(0,1fr))}.he-nav button{min-height:56px;padding:10px 12px}.he-nav button b{font-size:15px}}

  .he-lab .he-cpa{font-style:normal;font-weight:400;font-size:.6em;display:inline;margin-left:4px;vertical-align:.22em;color:#9fb6c8}
  .he-key{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;bottom:8px;margin:0;font-size:11.5px;line-height:1.2;color:#a9bccd;pointer-events:none;z-index:3}.he-key em{font-style:normal;font-size:.72em;margin-right:5px;vertical-align:.12em;color:#9fb6c8}
  .he-lab.he-la1 b{color:#7fd0f6}.he-lab.he-la2 b{color:#6a9cff}.he-lab.he-la3 b{color:#ab9cff}
`;
document.head.appendChild(css);
