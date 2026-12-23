/* NORA² head and neck: the rotating eye. One model for the anatomy of the eye and for the three eye blocks
   (sub-Tenon's, peribulbar, retrobulbar).  export: mountEye(host, { view })
   Data (never changed here): media/model3d/hn/eye/eye.json + eye.bin (one part per structure) and eye.blocks.json
   (entry points, cannula and needle paths, fluid stages, coverage lists). Format: docs/nora2-ai/hn/eye/EYE-FORMAT.md.
   Stored parts: Z-Anatomy (CC BY-SA 4.0), built on BodyParts3D (CC BY-SA 2.1 JP), and BodyParts3D 4.0. Parts whose record says
   "constructed" were constructed from published anatomy for the eye pack; their name tags say so.
   Every cut, window, opening, lift and indentation is made in the shader or on a copy in memory: the stored meshes stay as they are.
   All shader numbers are visual approximations, not tissue measurements. No dose or volume is drawn: the fluid stages are shapes only.
   Site frame, mm: +x patient's left, -y anterior, +z superior. Scene frame: x = x, y = z, z = -y, recentred on the centre of the globe
   (right eye: +x is nasal, +y is up, +z is anterior). */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { fibreEntry, muscleFibreGeometry, muscleFibreMaterial } from './musclefibre.js';

const EYE = new URL('../media/model3d/hn/eye/', import.meta.url);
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
const vec3 GA = vec3(${f3(F.A)}); const vec3 GN = vec3(${f3(F.N)}); const vec3 GU = vec3(${f3(F.U)}); const float GR = ${F.R.toFixed(3)}; const float PUP = ${F.pup.toFixed(3)}; const float IRR = ${F.irr.toFixed(3)};
uniform vec4 uWin; uniform vec4 uHole;
float heWinSd(vec3 p){ vec3 d = normalize(p); float ct = clamp(dot(d, GA), -1., 1.), th = acos(ct); float dp = atan(dot(d, GU), dot(d, GN)) - uWin.x; dp = abs(atan(sin(dp), cos(dp))) - uWin.y;
  float s = max(dp * max(sin(th), .25), th - uWin.z) * GR; if (uHole.w > 0.) s = min(s, distance(p, uHole.xyz) - uHole.w); return s; }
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
{ float sd = heWinSd(position); transformed += normalize(position) * uCurl * exp(-max(sd, 0.) / 1.3); }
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
float heH = 0., heK = 0., heRo = 0., heNV = 1., hePx = .1, heFine = 1., heEm = 0., heSd = 1e3, heFa = 1., heEdge = 1.;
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
const FAT = `{ vec3 q = vP * .30 + .4 * vec3(vn(vP * .45), vn(vP * .45 + 7.), vn(vP * .45 + 13.)); vec2 w = worley(q); float edge = smoothstep(.015, .17, w.y - w.x), bulge = 1. - smoothstep(0., .75, w.x);
  float gr = vn(vP * 2.6) * .6 + vn(vP * 5.3 + 2.) * .4;
  vec3 c = mix(vec3(.84,.60,.20), vec3(.95,.78,.36), bulge * .6 + .4 * gr); c = mix(vec3(.84,.56,.30), c, edge * (.80 + .20 * gr)); c *= .95 + .1 * vn(vP * 1.1 + 4.);
  float ves = (1. - edge) * smoothstep(.55, .75, vn(vP * .3 + 3.)); c = mix(c, vec3(.60,.16,.11), ves * .45);
  diffuseColor.rgb = c; heH = (bulge * .9 + .1 * gr) * edge; heK = .8 * heFine + .2; heEm = .06; }`;
const GLAND = `{ vec2 w = worley(vP * 1.7 + 1.); float edge = smoothstep(.02, .2, w.y - w.x); diffuseColor.rgb = mix(vec3(.42,.20,.16), vec3(.62,.36,.28), edge * (1. - .5 * w.x)); heH = (1. - w.x) * edge; heK = 1.; }`;
/* kind: p = material properties, c = colour code (sets diffuseColor and the relief heH, heK), film = a clear wet film (highlights stay bright however clear it is) */
const KINDS = {
  plain: { p: {}, c: '' },
  flat: { p: { roughness: 0.5 }, c: `diffuseColor.rgb = uCol * (.86 + .28 * fbm(vP * 1.1)); heH = fbm(vP * 2.) * .15; heK = .5;` },
  sclera: { p: { roughness: 0.45, clearcoat: 0.2, clearcoatRoughness: 0.32 }, c: `{ ${POLAR}
  vec3 c = vec3(.56,.54,.505); c = mix(c, vec3(.50,.53,.57), (1. - smoothstep(.52, .9, gth)) * .5); c = mix(c, c * vec3(1.04,.97,.88), smoothstep(.4, .8, vn(vP * .22 + 6.)) * .5); c *= .94 + .1 * fbm(vP * .3); c = mix(c, vec3(.84,.74,.60), smoothstep(1.7, 2.7, gth) * .45);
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

/* ---------- what is drawn ---------- */
const GLOBE = ['sclera', 'cornea', 'iris', 'lens'], INNER = ['choroid', 'retina', 'ciliary_body', 'zonule', 'macula', 'optic_disc'], SPACES = ['vitreous', 'anterior_chamber'];
const TEN = ['tenon_anterior', 'tenon_posterior', 'tenon_cuff', 'tenon_sleeves'], MEMB = ['conjunctiva_bulbar', ...TEN];
const EOM = ['superior_rectus', 'inferior_rectus', 'medial_rectus', 'lateral_rectus', 'superior_oblique', 'inferior_oblique', 'levator_palpebrae_superioris'], MUS = [...EOM, 'common_tendinous_ring', 'trochlea'];
const LIDS = ['lid_skin', 'lid_margins', 'conjunctiva_palpebral', 'tarsal_plate_upper', 'tarsal_plate_lower', 'orbicularis_oculi_orbital', 'orbicularis_oculi_palpebral', 'levator_aponeurosis', 'orbital_septum', 'lacrimal_sac'];
const FATS = ['fat_extraconal', 'fat_intraconal'], ON = ['optic_nerve', 'optic_nerve_sheath', 'ciliary_ganglion'];
const BONES = ['bone_ethmoid', 'bone_frontal', 'bone_lacrimal_r', 'bone_maxilla_r', 'bone_nasal_r', 'bone_palatine_r', 'bone_sphenoid', 'bone_zygomatic_r'];
const NV_MOTOR = ['oculomotor_nerve', 'superior_branch_of_oculomotor_nerve', 'inferior_branch_of_oculomotor_nerve', 'abducens_nerve', 'trochlear_nerve_bp4'];
const NV_CIL = ['short_ciliary_nerves', 'long_ciliary_nerve', 'nasociliary_nerve', 'communicating_branch_of_nasociliary_nerve_with_ciliary_ganglion'];
const NV_OUT = ['frontal_nerve', 'lacrimal_nerve'];
const ART = ['ophthalmic_artery', 'lacrimal_artery', 'long_posterior_ciliary_arteries', 'short_posterior_ciliary_arteries', 'central_retinal_artery'], VEIN = ['superior_ophthalmic_vein', 'inferior_ophthalmic_vein'];
/* left out on purpose: the vortex vein parts (placement not sourced; the dossier asks for the exit coordinates to be read first) and the stored
   suspensory ligament (it sits at mid-globe level in this pack). Both are listed in the viewer report. */
const SKIP = ['vortex_vein_exits', 'vortex_veins', 'suspensory_ligament', 'limbus', 'sub_tenon_space', 'st_cannula', 'st_opening', 'pb_needle_inferotemporal', 'pb_needle_medial', 'rb_needle', 'rb_needle_first'];
const set = (ids, v, o = {}) => { for (const id of ids) o[id] = v; return o; };
/* kind, options and cut face of each part. cap: [kind, colour, order, options]; later caps win where two parts overlap on the cut */
const C3 = (r, g, b) => new THREE.Vector3(r, g, b);
function partSpec(m) {
  const id = m.id;
  if (id === 'sclera') return { kind: 'sclera', cap: ['capflat', C3(.86, .84, .80), 30] };
  if (id === 'choroid') return { kind: 'flat', col: C3(.30, .085, .07), cap: ['capflat', C3(.36, .08, .06), 31] };
  if (id === 'retina') return { kind: 'retina', cap: ['capflat', C3(.93, .70, .42), 32] };
  if (id === 'ciliary_body') return { kind: 'flat', col: C3(.15, .08, .055), cap: ['capflat', C3(.24, .12, .09), 33] };
  if (id === 'iris') return { kind: 'iris', cap: ['capflat', C3(.20, .10, .06), 34] };
  if (id === 'lens') return { kind: 'lens', cap: ['caplens', null, 35] };
  if (id === 'cornea') return { kind: 'cornea', cap: ['capflat', C3(.60, .73, .80), 36], order: 48 };
  if (id === 'zonule') return { kind: 'zonule', sheet: 1, order: 41 };
  if (id === 'macula') return { kind: 'macula', sheet: 1, order: 41 };
  if (id === 'optic_disc') return { kind: 'disc', sheet: 1, order: 41 };
  if (id === 'vitreous') return { capOnly: 1, cap: ['capspace', C3(.72, .82, .86), 60, { body: 0.16 }] };
  if (id === 'anterior_chamber') return { capOnly: 1, cap: ['capspace', C3(.70, .84, .90), 61, { body: 0.14 }] };
  if (id === 'conjunctiva_bulbar') return { kind: 'conj', sheet: 1, specK: 0.16, body: 0.1, edge: new THREE.Vector4(0.80, 0.36, 0.32, 0.38), flags: ['HE_LIFT', 'HE_WIN'], order: 46, noShadow: 1 };
  if (id === 'tenon_anterior' || id === 'tenon_posterior') return { kind: 'tenon', body: 0.42, edge: new THREE.Vector4(0.95, 0.90, 0.80, 0.6), flags: ['HE_LIFT', 'HE_WIN'], order: 44, noShadow: 1, cap: ['capflat', C3(.93, .91, .86), 40] };
  if (id === 'tenon_cuff') return { kind: 'tenon', body: 0.42, order: 44, noShadow: 1 };
  if (id === 'tenon_sleeves') return { kind: 'tenon', sheet: 1, body: 0.38, flags: ['HE_LIFT', 'HE_SLEEVE'], order: 43, noShadow: 1 };
  if (id === 'intermuscular_septum') return { kind: 'membrane', sheet: 1, col: C3(.85, .80, .70), body: 0.32, flags: ['HE_TENT'], order: 42, noShadow: 1 };
  if (id === 'periorbita') return { kind: 'membrane', sheet: 1, col: C3(.84, .78, .66), body: 0.22, order: 41, noShadow: 1 };
  if (id === 'orbital_septum') return { kind: 'membrane', sheet: 1, col: C3(.86, .80, .70), body: 0.5, flags: ['HE_TENT'], order: 50, noShadow: 1 };
  if (m.kind === 'muscle') return { muscle: 1, cap: ['capmuscle', null, id.startsWith('orbicularis') ? 21 : 20] };
  if (id === 'common_tendinous_ring' || id === 'trochlea') return { kind: 'tendon', col: C3(.84, .78, .66), cap: ['capflat', C3(.86, .80, .70), 22] };
  if (id === 'levator_aponeurosis') return { kind: 'tendon', col: C3(.84, .78, .66), dir: [0, -0.5, 1], cap: ['capflat', C3(.86, .80, .70), 22] };
  if (id.startsWith('check_ligament')) return { kind: 'tendon', col: C3(.80, .74, .62), cap: ['capflat', C3(.84, .78, .68), 22] };
  if (id.startsWith('tarsal_plate')) return { kind: 'tendon', col: C3(.72, .56, .44), dir: [0, 1, 0], cap: ['capflat', C3(.80, .64, .50), 23] };
  if (id === 'ciliary_ganglion') return { kind: 'nervemesh' };
  if (id === 'optic_nerve') return { kind: 'nervemesh', cap: ['capnerve', null, 45] };
  if (id === 'optic_nerve_sheath') return { kind: 'tendon', col: C3(.82, .78, .70), cap: ['capflat', C3(.88, .84, .76), 44] };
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
  ophthalmic_artery: 'Ophthalmic artery', central_retinal_artery: 'Central retinal artery', superior_ophthalmic_vein: 'Superior ophthalmic vein', inferior_ophthalmic_vein: 'Inferior ophthalmic vein' };
const PART_NAME = { lid_skin: 'Skin of the lids', orbicularis_oculi_palpebral: 'Orbicularis oculi', orbicularis_oculi_orbital: 'Orbicularis oculi', levator_palpebrae_superioris: 'Levator palpebrae superioris', conjunctiva_bulbar: 'Conjunctiva' };

/* ---------- the figure ---------- */
export async function mountEye(host, opts = {}) {
  const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const small = () => host.clientWidth < 560;
  host.innerHTML = `<div class="he"><div class="he-stage"><canvas role="img" aria-label="${esc(opts.label || 'Rotatable model of the right eye in its orbit, with the three eye blocks')}"></canvas><svg class="he-lines" aria-hidden="true"></svg><div class="he-labels" aria-hidden="true"></div><p class="he-cap" hidden></p><span class="he-load">${esc(opts.loading || 'Loading the eye…')}</span></div><div class="he-side"></div></div>`;
  const stage = host.querySelector('.he-stage'), canvas = host.querySelector('canvas'), svg = host.querySelector('.he-lines'), labBox = host.querySelector('.he-labels'), capEl = host.querySelector('.he-cap'), sideEl = host.querySelector('.he-side');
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

  const [J, buf, BK] = await Promise.all([getJ('eye.json'), getB('eye.bin'), getJ('eye.blocks.json')]).catch(err => { const l = host.querySelector('.he-load'); if (l) l.textContent = opts.failed || 'The rotating eye could not be loaded. The text and tables on this page give the same anatomy in words.'; throw err; });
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
      uCol: { value: o.col || new THREE.Vector3(1, 1, 1) }, uPtA: { value: o.pt || new THREE.Vector3() }, uWin: { value: new THREE.Vector4(0, -10, 0, 0) }, uEdge: { value: o.edge || new THREE.Vector4(0.80, 0.42, 0.36, 0.4) }, uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uCurl: { value: 0 },
      uRev: o.rev || (flags.includes('HE_LIFT') ? STrev : { value: new THREE.Vector4(0, 0, 0, 1e6) }), uLiftA: STliftA, uLiftB: STliftB, uLiftT: STliftT, uWrap: { value: new THREE.Vector3(0.46, 0.2, 0.11).multiplyScalar(kind === 'fat' || kind === 'capfat' ? 0.7 : 1) },
      uTentP: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uTentD: { value: [new THREE.Vector4(0, 0, 1, 1), new THREE.Vector4(0, 0, 1, 1)] }, uFront: FRONT };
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
  { float e = 1. - smoothstep(0., uEdge.w, heSd); diffuseColor.rgb = mix(diffuseColor.rgb, uEdge.rgb, e * .85); diffuseColor.a = max(diffuseColor.a, e * .95); heH += e * .8; }   /* the cut edge of the membrane: a rolled lip in its own colour */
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
          .replace('#include <opaque_fragment>', `#ifdef HE_FILM
  { vec3 hb = totalDiffuse + totalEmissiveRadiance; vec3 sp = max(outgoingLight - hb, vec3(0.)) * uSpecK * uFade; float ha = diffuseColor.a; outgoingLight = hb * ha + sp; diffuseColor.a = clamp(ha + dot(sp, vec3(.3,.6,.1)) * .6, 0., 1.); }
#endif
#include <opaque_fragment>`)
          .replace('#include <premultiplied_alpha_fragment>', '#ifndef HE_FILM\n#include <premultiplied_alpha_fragment>\n#endif')
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifndef HE_FILM\n  gl_FragColor.a *= heFa * clamp(heEdge + (heEdge < .999 ? (h31(vec3(gl_FragCoord.xy, 2.3)) - .5) * .22 : 0.), 0., 1.);\n#endif');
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
  const inEye = id => GLOBE.includes(id) || INNER.includes(id) || SPACES.includes(id) || MEMB.includes(id) || M[id].group === 'block_subtenon';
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
    const mat = muscleFibreMaterial(e, { colour: m.id.startsWith('orbicularis') ? '#8E3A30' : '#9C3A2E', tendonColour: '#E2D8C4', quality: lowQ ? 'low' : 'high' }); mat.roughness = 0.42; mat.clearcoat = 0.4; mat.clearcoatRoughness = 0.28;
    const u = { uFade: { value: 1 } }, base = mat.onBeforeCompile, key0 = mat.customProgramCacheKey();
    mat.onBeforeCompile = (sh, r) => { base(sh, r); if (!r.capabilities.isWebGL2) return; Object.assign(sh.uniforms, SH, u);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + MUSF).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (dot(vMfPos, uCutA.xyz) - uCutA.w > 0. && dot(vMfPos, uCutB.xyz) - uCutB.w > 0.) discard;')
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= uFade;'); };
    mat.customProgramCacheKey = () => key0 + '-he'; mat.userData.u = u; return { g, mat };
  }
  let capN = 0;
  function addCaps(P, spec, geo, flags) {
    const [ck, ccol, order, co = {}] = spec.cap, trans = !!KINDS[ck].film; P.caps = [];
    for (const pl of ['A', 'B']) { const base = (trans ? 400 : 100) + order * 4 + (pl === 'B' ? 2 : 0), md = pl === 'A' ? 1 : 2;
      const lf = (flags || []).filter(f => f === 'HE_LIFT' || f === 'HE_WALL');
      const sb = new THREE.Mesh(geo, tissue('plain', { pass: 'sb', mode: md, flags: lf, trans })), sf = new THREE.Mesh(geo, tissue('plain', { pass: 'sf', mode: md, flags: lf, trans }));
      const cm = tissue(ck, { pass: 'cap', mode: md + 2, col: ccol || undefined, body: co.body, pt: spec.pt }); if (trans) cm.depthWrite = false;
      const cap = new THREE.Mesh(capGeo[pl], cm); sb.renderOrder = sf.renderOrder = base; cap.renderOrder = base + 1; cap.receiveShadow = !trans;
      for (const x of [sb, sf, cap]) { x.visible = false; x.frustumCulled = false; root.add(x); } P.caps.push({ pl, sb, sf, cap }); capN++; }
  }
  const lensC = new THREE.Vector3(), fovea = toS(LM.fovea), discC = toS(LM.optic_disc_centre);
  for (const m of J.meshes) {
    if (SKIP.includes(m.id)) continue; const spec = partSpec(m); if (!spec) continue;
    if (m.id === 'macula') spec.pt = fovea; if (m.id === 'optic_disc') spec.pt = discC; if (m.kind === 'bone') spec.pt = orbitMid;
    const P = { id: m.id, name: m.name, rec: m, spec, grp: inEye(m.id) ? eyeball : root, film: false, order: spec.order || 0 };
    let geo, mat;
    if (spec.muscle) { const mm = await muscleOf(m); if (mm) { geo = mm.g; mat = mm.mat; P.isMuscle = true; } else { geo = geoOf(m); mat = tissue('flat', { col: C3(.42, .12, .09) }); } }
    else { geo = geoOf(m); if (spec.relax) { relax(geo, 40); geo.computeBoundingSphere(); }
      if (m.id === 'lens') { geo.computeBoundingBox(); geo.boundingBox.getCenter(lensC); spec.pt = lensC.clone(); }
      if (m.id === 'optic_nerve' || m.id === 'optic_nerve_sheath') spec.dir = dirS(LM.orbital_axis.direction).toArray();
      if (m.id === 'conjunctiva_bulbar') { const pp = geo.attributes.position.array, nn = geo.attributes.normal.array; for (let i = 0; i < pp.length; i += 3) { const l = Math.hypot(pp[i], pp[i + 1], pp[i + 2]) || 1; nn[i] = pp[i] / l; nn[i + 1] = pp[i + 1] / l; nn[i + 2] = pp[i + 2] / l; } }   /* a thin sheet on the globe: its normal is the globe's */
      if (!spec.capOnly) mat = tissue(spec.kind, { ...spec, sheet: spec.sheet || m.sheet }); }
    P.geo = geo; P.cen = (geo.boundingSphere || (geo.computeBoundingSphere(), geo.boundingSphere)).center.clone();
    if (mat) { const mesh = new THREE.Mesh(geo, mat); mesh.name = m.id; mesh.visible = false; P.film = !!(KINDS[spec.kind] && KINDS[spec.kind].film); P.shadow = !spec.noShadow && !P.film;
      mesh.castShadow = P.shadow; mesh.receiveShadow = !P.film; mesh.customDepthMaterial = depthMat; if (P.film) mesh.renderOrder = P.order; P.grp.add(mesh); P.mesh = mesh; P.u = mat.userData.u; }
    if (spec.cap && (m.closed || spec.capOnly || m.id === 'tenon_posterior')) addCaps(P, spec, geo, spec.flags);
    parts[m.id] = P;
  }
  /* nerves and vessels as tubes on the stored and the constructed centre lines */
  for (const e of J.paths) {
    const kind = e.group === 'nerves' ? 'nerve' : 'vessel', lines = [];
    for (const L of e.l) { if (L.length < 2) continue; const pts = L.map(p => toS(p)), rr = L.map(p => clamp(p[3] || 0.2, kind === 'nerve' ? 0.15 : 0.12, 0.62)); lines.push(smoothLine(pts, rr, 0.6)); }
    if (!lines.length) continue; const geo = tubeGeo(lines, 10, kind === 'nerve' ? 0.88 : 1);
    const mat = tissue(kind, { tube: 1, col: kind === 'vessel' ? new THREE.Color(e.k === 'vein' ? VEIN_COL : ART_COL) : undefined });
    const mesh = new THREE.Mesh(geo, mat); mesh.visible = false; mesh.castShadow = true; mesh.receiveShadow = true; mesh.customDepthMaterial = depthMat; root.add(mesh);
    const P = { id: e.id, name: PATH_NAME[e.id] || e.n, rec: e, mesh, u: mat.userData.u, geo, lines, constructed: e.origin === 'constructed', kind };
    if (kind === 'nerve' && !lowQ) { P.caps = []; for (const pl of ['A', 'B']) { const md = pl === 'A' ? 1 : 2, base = 100 + 46 * 4 + (pl === 'B' ? 2 : 0);
      const sb = new THREE.Mesh(geo, tissue('plain', { pass: 'sb', mode: md })), sf = new THREE.Mesh(geo, tissue('plain', { pass: 'sf', mode: md })), cap = new THREE.Mesh(capGeo[pl], tissue('capflat', { pass: 'cap', mode: md + 2, col: C3(1, .74, .1) }));
      cap.material.toneMapped = false; sb.renderOrder = sf.renderOrder = base; cap.renderOrder = base + 1; for (const x of [sb, sf, cap]) { x.visible = false; x.frustumCulled = false; root.add(x); } P.caps.push({ pl, sb, sf, cap }); } }
    paths[e.id] = P;
  }

  /* ---------- instruments (generic designs, no maker) ---------- */
  const steel = () => tissue('steel', { col: C3(.80, .83, .86) }), polymer = (c, b) => tissue('hub', { col: c, body: b, side: THREE.DoubleSide });
  function hubMesh() { const pts = [[0.3, 0], [0.95, 0.35], [1.3, 2.4], [1.55, 6.6], [2.15, 6.8], [2.15, 8.4], [1.7, 8.55], [1.7, 6.9]].map(p => new THREE.Vector2(p[0], p[1])); const g = new THREE.LatheGeometry(pts, 28); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, polymer(C3(.72, .80, .86), 0.3)); m.renderOrder = 56; return m; }
  function makeNeedle(len, r) {
    const grp = new THREE.Group(), sides = 14, bl = 2 * r / Math.tan(17 * DEG), pos = [], idx = [];
    const zs = [null, -bl - 0.02, -len]; for (let k = 0; k < 3; k++) for (let s = 0; s < sides; s++) { const a = s / sides * Math.PI * 2; pos.push(r * Math.cos(a), r * Math.sin(a), k ? zs[k] : -(1 + Math.cos(a)) * bl / 2); }
    for (let k = 0; k < 2; k++) for (let s = 0; s < sides; s++) { const a = k * sides + s, b = k * sides + (s + 1) % sides, c = a + sides, d = b + sides; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const shaft = new THREE.Mesh(g, steel()); shaft.castShadow = true; grp.add(shaft);
    const fp = [0, 0, -bl / 2], fi = []; for (let s = 0; s < sides; s++) { const a = s / sides * Math.PI * 2; fp.push(r * 0.62 * Math.cos(a), r * 0.62 * Math.sin(a), -(1 + 0.62 * Math.cos(a)) * bl / 2 + 0.01); } for (let s = 0; s < sides; s++) fi.push(0, 1 + s, 1 + (s + 1) % sides);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); lg.setIndex(fi); lg.computeVertexNormals(); grp.add(new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x0a0c10, side: THREE.DoubleSide })));
    const hub = hubMesh(); hub.position.z = -len; grp.add(hub); grp.visible = false; root.add(grp); return grp;
  }
  /* the blunt curved cannula slides in along its stored centre line; outside the eye the line is carried on straight */
  const CAN = (() => { const c = BK.blocks.sub_tenon.cannula, P0 = c.path.map(p => toS(p)), r = c.path[0][3], d0 = P0[0].clone().sub(P0[1]).normalize(), ext = [];
    const cum0 = [0]; for (let i = 1; i < P0.length; i++) cum0.push(cum0[i - 1] + P0[i].distanceTo(P0[i - 1]));
    const Lc = cum0[cum0.length - 1], Lu = Lc - cum0[c.first_point_under_capsule]; for (let k = 32; k >= 1; k--) ext.push(P0[0].clone().addScaledVector(d0, k * (Lu + 6) / 32)); const P = ext.concat(P0);
    const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal'), L = curve.getLength(), off = L - Lc, n = 72, sides = 14;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1 + 6) * (sides + 1) * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n + 1 + 6) * (sides + 1) * 3), 3));
    const idx = []; for (let i = 0; i < n + 6; i++) for (let s = 0; s < sides; s++) { const a = i * (sides + 1) + s, b = a + 1, c2 = a + sides + 1, d = c2 + 1; idx.push(a, b, c2, b, d, c2); } g.setIndex(idx);
    const mesh = new THREE.Mesh(g, steel()); mesh.castShadow = true; mesh.frustumCulled = false; const hub = hubMesh(), grp = new THREE.Group(); grp.add(mesh); grp.add(hub); grp.visible = false; eyeball.add(grp);
    const T = new THREE.Vector3(), Nv = new THREE.Vector3(), Bv = new THREE.Vector3(), pt = new THREE.Vector3(), q = new THREE.Quaternion(), T0 = new THREE.Vector3();
    const upd = s => { const a0 = off - (1 - s) * Lu, pos = g.attributes.position.array, nor = g.attributes.normal.array; let k = 0;
      for (let i = 0; i <= n + 6; i++) { const cap = i > n, u = clamp((a0 + Math.min(i, n) / n * Lc) / L, 0, 1); curve.getPointAt(u, pt); curve.getTangentAt(u, T);
        if (!i) { Nv.set(0, 1, 0); if (Math.abs(T.dot(Nv)) > 0.9) Nv.set(1, 0, 0); Nv.addScaledVector(T, -Nv.dot(T)).normalize(); hub.position.copy(pt); hub.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), T); } else { q.setFromUnitVectors(T0, T); Nv.applyQuaternion(q).normalize(); }
        T0.copy(T); Bv.crossVectors(T, Nv); const ca = cap ? (i - n) / 6 * Math.PI / 2 : 0, rr = r * Math.cos(ca), fw = r * Math.sin(ca);   /* rounded, blunt end */
        for (let s2 = 0; s2 <= sides; s2++) { const a = s2 / sides * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a), nx = Nv.x * cx + Bv.x * sx, ny = Nv.y * cx + Bv.y * sx, nz = Nv.z * cx + Bv.z * sx;
          pos[k] = pt.x + nx * rr + T.x * fw; pos[k + 1] = pt.y + ny * rr + T.y * fw; pos[k + 2] = pt.z + nz * rr + T.z * fw; const cn = Math.cos(ca), sn = Math.sin(ca); nor[k] = nx * cn + T.x * sn; nor[k + 1] = ny * cn + T.y * sn; nor[k + 2] = nz * cn + T.z * sn; k += 3; } }
      g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; };
    upd(1); return { grp, upd, out: P0[Math.max(0, c.first_point_under_capsule - 10)].clone(), tip: P0[P0.length - 1].clone(), entry: toS(BK.blocks.sub_tenon.entry.p), nrm: dirS(BK.blocks.sub_tenon.entry.normal) }; })();
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.95, depthTest: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.13, 10, 48), ringMat); ring.visible = false; ring.renderOrder = 80;
  const ZAX = new THREE.Vector3(0, 0, 1);
  /* the blocks: fluid stages, needles, what the needle crosses (for the tenting), what lights up */
  const TENT = { lid_skin: [1.7, 4.2], orbital_septum: [1.2, 2.6], conjunctiva_palpebral: [0.8, 2.2], fat_extraconal: [0.5, 2.2], fat_intraconal: [0.4, 2.2], intermuscular_septum: [0.7, 2.2] };
  const fluidSet = (ids, src) => { const rev = { value: new THREE.Vector4(src.x, src.y, src.z, 0) }, rad = [];
    for (const id of ids) { const P = parts[id]; if (!P) { rad.push(1); continue; } P.u.uRev = rev; P.mesh.material.userData.u.uRev = rev; const p = P.geo.attributes.position.array; let mx = 0; for (let i = 0; i < p.length; i += 3) mx = Math.max(mx, Math.hypot(p[i] - src.x, p[i + 1] - src.y, p[i + 2] - src.z)); rad.push(mx + 2); }
    return { ids, rev, rad, src }; };
  const BL = {};
  { const b = BK.blocks.sub_tenon; BL['sub-tenon'] = { def: b, fluids: [fluidSet(b.fluid_stages.map(s => s.part), CAN.tip)], needles: [] }; STrev.value.set(CAN.tip.x, CAN.tip.y, CAN.tip.z, 0); }
  for (const [vid, key2] of [['peribulbar', 'peribulbar'], ['retrobulbar', 'retrobulbar']]) { const b = BK.blocks[key2], X = { def: b, fluids: [], needles: [] };
    b.needles.forEach((n, i) => { const skin = toS(n.skin), dir = dirS(n.direction), depth = n.depth_from_skin_mm, f1 = n.first_position, d1 = f1 ? dirS(f1.direction) : null, L1 = f1 ? f1.depth_from_skin_mm : 0, tdir = d1 || dir, grp = makeNeedle(depth + 5, n.radius_mm), tents = [];
      for (const id in TENT) { const P = parts[id]; if (!P) continue; const t = firstHit(P.geo, skin, tdir, id === 'lid_skin' ? -3 : 0.5, f1 ? L1 : depth); if (t != null) tents.push({ id, t, A: TENT[id][0], R: TENT[id][1], slot: i }); }
      X.needles.push({ def: n, skin, dir, depth, d1, L1, tdir, grp, tents, tip: skin.clone().addScaledVector(dir, depth) }); X.fluids.push(fluidSet(n.fluid_stages.map(s => s.part), skin.clone().addScaledVector(dir, depth))); });
    BL[vid] = X; }
  eyeball.add(ring);

  /* ---------- state ---------- */
  const P0 = { gaze: 0, ring: 0, holeC: 0, holeT: 0, can: -1, nd0: -1, nd1: -1, fl0: 0, fl1: 0, hi: 0, wc: 0, wt: 0, tenA: 0.42, conjA: 0.1, sect: 0, cutA: 60, cutB: 60, skinTent: 1 };
  const cur = { op: {}, pop: {}, P: { ...P0 } }; let tw = null, dirty = true, vis = true, labels = [], labStale = true, lastMove = 0, camTw = null, block = null, cutN = null, hiMap = {}, ringAt = null, tAnim = 0;
  const shadowsDirty = () => { renderer.shadowMap.needsUpdate = true; dirty = true; };
  const gazeAxis = new THREE.Vector3().crossVectors(A, Uu.clone().sub(Nn).normalize()).normalize(), GAZE = 24 * DEG;
  function setCutPlane(k, n, w) { const U = k === 'A' ? SH.uCutA : SH.uCutB; U.value.set(n.x, n.y, n.z, w); const g = capGeo[k], c = n.clone().multiplyScalar(w).addScaledVector(A, -10 + n.dot(A) * 10);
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
    SH.uSect.value = Pm.sect;
    for (const id in parts) { const P = parts[id], o = cur.op[id] || 0, on = o > 0.004;
      if (P.mesh && !(P.rec.kind === 'fluid')) { P.mesh.visible = on; if (on) { P.u.uFade.value = o; if (!P.film) { const tr = o < 0.999, mt = P.mesh.material; if (mt.transparent !== tr) { mt.transparent = tr; mt.depthWrite = !tr; } P.mesh.renderOrder = tr ? (P.spec.ghost || 51) : 0; P.mesh.castShadow = !tr && P.shadow; } } }
      if (P.caps) for (const c of P.caps) { const v = cutOn && o > 0.99 && (c.pl === 'A' || !!cutN.b); c.sb.visible = c.sf.visible = c.cap.visible = v; } }
    for (const id in paths) { const P = paths[id], o = cur.pop[id] || 0; P.mesh.visible = o > 0.004; P.u.uFade.value = o; const tr = o < 0.999, mt = P.mesh.material; if (mt.transparent !== tr) { mt.transparent = tr; mt.depthWrite = !tr; } P.mesh.renderOrder = tr ? 51 : 0;
      if (P.caps) for (const c of P.caps) { const v = cutOn && o > 0.99 && (c.pl === 'A' || !!cutN.b); c.sb.visible = c.sf.visible = c.cap.visible = v; } }
    eyeball.quaternion.setFromAxisAngle(gazeAxis, Pm.gaze * GAZE); FRONT.value = 2.2 * Pm.gaze;
    /* membranes: the windows of the Membranes view, the opening of the sub-Tenon block */
    const cj = parts.conjunctiva_bulbar, ta = parts.tenon_anterior, tp = parts.tenon_posterior;
    cj.u.uBody.value = Pm.conjA; for (const id of TEN) parts[id].u.uBody.value = Pm.tenA * (id === 'tenon_sleeves' ? 0.9 : 1);
    cj.u.uWin.value.set(-45 * DEG, Pm.wc > 0.001 ? Pm.wc * 58 * DEG : -10, 104 * DEG, 0); cj.u.uCurl.value = 1.5 * Math.max(Pm.wc, Pm.holeC * 0.4);
    for (const T of [ta, tp]) { T.u.uWin.value.set(-45 * DEG, Pm.wt > 0.001 ? Pm.wt * 40 * DEG : -10, 92 * DEG, 0); T.u.uCurl.value = 0.8 * Math.max(Pm.wt, Pm.holeT * 0.4); }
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
  function seen(pw, own) {
    const o = camera.position, dist = rd_.copy(pw).sub(o).length(); const dW = rd_.clone().multiplyScalar(1 / dist);
    const kept = tt => { hp_.copy(o).addScaledVector(dW, tt); if (cutN) { const a = hp_.dot(cutN.a) - cur.P.cutA, b = cutN.b ? hp_.dot(cutN.b) - cur.P.cutB : 1; if (a > 0 && b > 0) return false; } return true; };
    for (const oc of occl) { if (oc.P === own) continue; const oo = oc.eye ? ro_.copy(o).applyQuaternion(qInv) : o, dd = oc.eye ? dW.clone().applyQuaternion(qInv) : dW, bs = oc.P.geo.boundingSphere;
      const vx = bs.center.x - oo.x, vy = bs.center.y - oo.y, vz = bs.center.z - oo.z, tca = vx * dd.x + vy * dd.y + vz * dd.z, d2 = vx * vx + vy * vy + vz * vz - tca * tca; if (d2 > bs.radius * bs.radius || tca - bs.radius > dist) continue;
      const ok = oc.bone ? tt => kept(tt) && hp_.clone().sub(orbitMid).multiply(new THREE.Vector3(1, 1, 0.8)).length() < oc.P.u.uBody.value - 5 : kept;
      if (hitBefore(oc.P.geo, oo, dd, dist - 0.4, ok)) return false; }
    return true;
  }
  /* tie every tag to a point of its own structure that the camera can see; a structure wholly hidden loses its tag */
  function resolveLabels() {
    if (!labels.length || !names) return; qInv.copy(eyeball.quaternion).invert(); occl = [];
    for (const id in parts) { const P = parts[id]; if (!P.mesh || !P.mesh.visible || P.film || P.rec.kind === 'fluid' || (cur.op[id] || 0) < 0.6) continue; if (!P.geo.boundingSphere) P.geo.computeBoundingSphere(); occl.push({ P, eye: P.grp === eyeball, bone: P.rec.kind === 'bone' }); }
    for (const l of labels) { l.hid = false; if (!l.cands) continue; const own = l.part || l.path; let got = null;
      for (const c of l.cands) { pw.copy(c); if (l.grp) pw.applyQuaternion(eyeball.quaternion);
        if (cutN) { const a = pw.dot(cutN.a) - cur.P.cutA, b = cutN.b ? pw.dot(cutN.b) - cur.P.cutB : 1; if (a > 0.3 && b > 0.3) continue; }
        if (l.face && pv.copy(camera.position).sub(pw).dot(pw) <= 0) continue;
        if (seen(pw, own)) { got = c; break; } }
      if (got) l.p = got; else l.hid = true; }
  }
  function setLabels(list) {
    labels = list.map(l => { const o = { text: l.t, sub: l.sub || '', kind: l.kind || '', face: l.face, on: l.on, grp: null, p: null };
      if (l.on && l.on.startsWith('path:')) { const P = paths[l.on.slice(5)]; if (!P) return null; o.path = P; o.cands = spread(P.geo.attributes.position.array, l.at || P.geo.boundingSphere?.center || new THREE.Vector3()); o.p = o.cands[0]; if (P.constructed && !o.sub) o.sub = 'constructed from published anatomy'; o.kind = o.kind || (P.kind === 'nerve' ? 'nerve' : ''); }
      else if (l.on) { const P = parts[l.on]; if (!P) return null; o.part = P; if (l.exact) { o.p = l.at.clone(); if (P.mesh && !l.loose) o.cands = [o.p]; } else { o.cands = spread(P.geo.attributes.position.array, l.at || P.cen); o.p = o.cands[0]; } o.grp = P.grp === eyeball ? eyeball : null; if (P.rec.constructed && !o.sub && l.sub !== false) o.sub = 'constructed from published anatomy'; }
      else { o.p = l.at.clone(); o.grp = l.eye ? eyeball : null; }
      return o; }).filter(Boolean);
    labBox.innerHTML = labels.map((l, i) => `<span class="he-lab${l.kind ? ' he-' + l.kind : ''}" data-i="${i}"><b>${esc(l.text)}</b>${l.sub ? `<i>${esc(l.sub)}</i>` : ''}</span>`).join(''); labels.forEach((l, i) => { l.el = labBox.children[i]; }); labStale = true;
  }
  const pv = new THREE.Vector3(), pw = new THREE.Vector3();
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!labels.length || !names) { svg.innerHTML = ''; for (const l of labels) if (l.el) l.el.style.display = 'none'; return; }
    const cd = camera.getWorldDirection(new THREE.Vector3()), items = [], max = w < 520 ? 6 : 18;
    for (const l of labels) { let on = items.length < max && !l.hid;
      if (on && l.part && l.part.mesh) on = (cur.op[l.part.id] || 0) > 0.3 || (l.part.rec.kind === 'fluid' && l.part.mesh.visible); if (on && l.part && !l.part.mesh) on = !!cutN; if (on && l.path) on = (cur.pop[l.path.id] || 0) > 0.3;
      pw.copy(l.p); if (l.grp) pw.applyQuaternion(eyeball.quaternion);
      if (on && cutN) { const a = pw.dot(cutN.a) - cur.P.cutA, b = cutN.b ? pw.dot(cutN.b) - cur.P.cutB : 1; if (a > 0.6 && b > 0.6) on = false; }
      if (on && l.face) on = pv.copy(camera.position).sub(pw).dot(pw) > 0;
      let sx = 0, sy = 0; if (on) { const dz = pv.copy(pw).sub(camera.position).dot(cd); pv.copy(pw).project(camera); sx = (pv.x * 0.5 + 0.5) * w; sy = (-pv.y * 0.5 + 0.5) * h; on = dz > 0 && sx > 4 && sx < w - 4 && sy > 4 && sy < h - 4; }
      l.el.style.display = on ? '' : 'none'; if (on) items.push({ l, sx, sy }); }
    const cx = w / 2, L = items.filter(i => i.sx < cx).sort((a, b) => a.sy - b.sy), R = items.filter(i => i.sx >= cx).sort((a, b) => a.sy - b.sy); let d = '';
    const capH = capEl.hidden ? 0 : capEl.offsetHeight + 12;
    for (const [col, leftSide] of [[L, true], [R, false]]) { const n = col.length; if (!n) continue; const H = h - capH, gap = Math.min(58, (H - 40) / n), y0 = Math.max(20, Math.min(H - 20 - gap * (n - 1), col.reduce((s, i) => s + i.sy, 0) / n - gap * (n - 1) / 2));
      col.forEach((it, k) => { const y = y0 + gap * k, el = it.l.el, x = leftSide ? 10 : w - 10; el.style.top = y + 'px'; el.style.left = leftSide ? x + 'px' : ''; el.style.right = leftSide ? '' : (w - x) + 'px'; el.style.textAlign = leftSide ? 'left' : 'right';
        const ex = leftSide ? x + el.offsetWidth + 6 : x - el.offsetWidth - 6; d += `<path d="M${ex.toFixed(1)} ${y.toFixed(1)} L${(ex + (leftSide ? 14 : -14)).toFixed(1)} ${y.toFixed(1)} L${it.sx.toFixed(1)} ${it.sy.toFixed(1)}"/><circle cx="${it.sx.toFixed(1)}" cy="${it.sy.toFixed(1)}" r="2.6"/>`; }); }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = d;
  }

  /* ---------- views ---------- */
  const BKL = Object.fromEntries(BK.labels.map(l => [l.id, toS(l.p)]));
  const L = (t, on, at, x = {}) => ({ t, on, at, ...x }), film = { conjunctiva_bulbar: 1, tenon_anterior: 1, tenon_posterior: 1, tenon_cuff: 1, tenon_sleeves: 1 };
  const eyeOn = { ...set(GLOBE, 1), ...film }, orbit = { ...eyeOn, ...set(MUS, 1), ...set(ON, 1) };
  const lidsOn = { ...set(LIDS, 1), tarsal_plate_upper: 0, tarsal_plate_lower: 0, levator_aponeurosis: 0, orbital_septum: 0, lacrimal_sac: 0, orbicularis_oculi_orbital: 0, orbicularis_oculi_palpebral: 0 };
  const allIn = { ...orbit, ...set(INNER, 1), ...set(SPACES, 1), ...set(FATS, 1), ...set(LIDS, 1), ...set(BONES, 1), lacrimal_gland: 1, intermuscular_septum: 1, periorbita: 0, check_ligament_lateral: 1, check_ligament_medial: 1 };
  const nv = (ids, v = 1) => set(ids, v), vAll = { ...nv(NV_MOTOR), ...nv(NV_CIL), ...nv(NV_OUT) }, vess = { ...nv(ART), ...nv(VEIN) };
  const mLab = (id, at) => L(MUSCLES.find(m => m.id === id).n, id, at);
  const VIEWS = [
    { id: 'eye', chip: 'The eye', title: 'The right eye in its orbit', text: ['The globe is about 23 mm long. The conjunctiva covers the front of the globe as far as the fornices, and Tenon\'s capsule wraps it from just behind the limbus back to the optic nerve.', 'Seven muscles lie in the orbit: the four recti, the two obliques and levator palpebrae superioris.'],
      subs: [{ chip: 'With the lids', cam: [[-0.3, 0.1, 1], 105, [0, 0.5, 6]], st: () => ({ parts: { ...eyeOn, ...lidsOn }, labels: [L('Cornea', 'cornea', gp(8, 150, 13)), L('Iris and pupil', 'iris', gp(14, -30, 10)), L('Conjunctiva over the sclera', 'conjunctiva_bulbar', gp(42, 178)), L('Upper lid', 'lid_skin', gp(40, 95, 17), { sub: false }), L('Lower lid', 'lid_skin', gp(48, -85, 16), { sub: false }), L('Lid margin', 'lid_margins', gp(32, -80, 13))] }) },
        { chip: 'Lids faded', cam: [[-0.55, 0.28, 0.85], 150, [2, 0, -10]], st: () => ({ parts: { ...orbit, lid_skin: 0.1, lacrimal_gland: 1 }, paths: { ...nv(NV_CIL) }, P: { tenA: 0.3 },
          labels: [L('Cornea', 'cornea', gp(8, 150, 13)), L('Conjunctiva', 'conjunctiva_bulbar', gp(48, 150)), L('Tenon\'s capsule', 'tenon_posterior', gp(105, 140)), mLab('lateral_rectus', gp(100, 175, 14)), mLab('superior_rectus', gp(100, 90, 15)), mLab('levator_palpebrae_superioris', gp(80, 92, 20)), mLab('inferior_oblique', gp(95, -120, 14)), L('Optic nerve in its sheath', 'optic_nerve_sheath', toS([-20, -138, 1531])), L('Lacrimal gland', 'lacrimal_gland')] }) }] },
    { id: 'membranes', chip: 'Membranes', title: 'The coverings of the globe', text: ['Tenon\'s capsule wraps the globe from just behind the limbus, where it merges with the conjunctiva, back to the optic nerve, where it fuses with the meninges around the nerve.', 'The sub-Tenon\'s (episcleral) space is a potential space between the capsule and the sclera. The tendons of the extraocular muscles pierce the capsule on their way to the globe.'],
      subs: [['Intact', 0, 0, 0], ['Conjunctiva back', 1, 0, 0], ['Tenon\'s capsule back', 1, 1, 0], ['Close view of the edges', 1, 1, 1]].map(([chip, wc, wt, close]) => ({ chip, cam: close ? [[0.74, -0.42, 0.52], 44, [6.5, -3.6, 4.6]] : [[0.62, -0.5, 0.62], 100, [3, -3, 1]],
        st: () => ({ parts: { ...orbit, levator_palpebrae_superioris: 0, inferior_oblique: wc ? 0.1 : 1 }, P: { wc, wt, tenA: 0.78, conjA: 0.34 },
        labels: close ? [L('Conjunctiva, cut edge', 'conjunctiva_bulbar', gp(58, 14), { face: 1 }), L('Tenon\'s capsule, cut edge', 'tenon_anterior', gp(66, -4), { face: 1 }), L('Sub-Tenon\'s space: between the capsule and the sclera', 'sclera', gp(80, -44), { exact: 1, face: 1, sub: false }), L('Bare sclera', 'sclera', gp(58, -55), { exact: 1, face: 1 }), mLab('medial_rectus', gp(100, 5, 14.5))] :
          [L('Cornea', 'cornea', gp(8, -45, 13)), L('Limbus', 'sclera', gp(30.5, -45), { face: 1 }), L('Conjunctiva', 'conjunctiva_bulbar', gp(50, wc ? 20 : -45), { face: 1 }), ...(wc ? [L('Tenon\'s capsule', 'tenon_anterior', gp(62, wt ? 0 : -45), { face: 1 })] : []),
          ...(wt ? [L('Bare sclera', 'sclera', gp(56, -50), { exact: 1, face: 1 }), L('Sub-Tenon\'s space: between the capsule and the sclera', 'sclera', gp(82, -45), { exact: 1, face: 1, sub: false })] : []), mLab('medial_rectus', gp(105, 5, 15)), mLab('inferior_rectus', gp(105, -85, 15)), ...(wc ? [] : [mLab('inferior_oblique', gp(95, -120, 14))])] }) })) },
    { id: 'muscles', chip: 'Muscles and nerves', title: 'The eye muscles and their nerves', text: ['Seven muscles lie in the orbit. Both divisions of the oculomotor nerve and the abducens nerve pass through the tendinous ring into the cone and enter the recti on their inner surfaces.', 'The trochlear nerve runs outside the cone to superior oblique. Choose a muscle to see its nerve and its action.'],
      subs: [{ chip: '', cam: [[-0.78, 0.5, 0.42], 180, [3, 1, -16]], st: sel => { const mu = sel && MUSCLES.find(m => m.id === sel), ps = { ...set(GLOBE, 1), ...set(MUS, mu ? 0.16 : 1), ...set(ON, 1) }, pp = { ...nv(NV_MOTOR, mu ? 0.2 : 1), ...nv(NV_CIL, mu ? 0.2 : 1), ...nv(NV_OUT, mu ? 0.2 : 1) }, hi = {};
        if (mu) { ps[mu.id] = 1; hi[mu.id] = '#ffb86b'; for (const p of mu.paths) { pp[p] = 1; hi['path:' + p] = '#fff3b0'; } }
        return { parts: ps, paths: pp, hi, P: { hi: mu ? 0.55 : 0 }, labels: mu ? [L(mu.n, mu.id), L(mu.nerve, 'path:' + mu.paths[0], parts[mu.id].cen)] :
          [mLab('superior_rectus', gp(110, 90, 15)), mLab('lateral_rectus', gp(115, 172, 15)), mLab('levator_palpebrae_superioris', gp(85, 92, 21)), mLab('superior_oblique', toS([-16, -150, 1541])), mLab('inferior_oblique', gp(95, -120, 14)), mLab('inferior_rectus', gp(120, -85, 15)), mLab('medial_rectus', gp(115, 5, 15)),
            L('Optic nerve in its sheath', 'optic_nerve_sheath', toS([-20, -138, 1531])), L('Ciliary ganglion', 'ciliary_ganglion', null, { kind: 'nerve' }), L('Oculomotor nerve (III)', 'path:oculomotor_nerve', toS([-17, -128, 1534])), L('Abducens nerve (VI)', 'path:abducens_nerve', toS([-24, -135, 1530])), L('Trochlear nerve (IV)', 'path:trochlear_nerve_bp4', toS([-17, -138, 1543])), L('Short ciliary nerves', 'path:short_ciliary_nerves', toS([-26, -146, 1530])), L('Frontal nerve', 'path:frontal_nerve'), L('Lacrimal nerve', 'path:lacrimal_nerve', toS([-36, -150, 1540]))] }; } }] },
    { id: 'cut', chip: 'Cut section', title: 'A cut through the globe and the orbit', text: ['From outside in, the wall of the globe is sclera, choroid and retina. Tenon\'s capsule lies outside the sclera and the conjunctiva covers the front.', 'Behind the globe the rectus muscles form a cone. No membrane seals the cone: the fat inside and outside it is one connected body.'],
      subs: [{ chip: 'Vertical cut', cam: [[-1, 0.16, 0.34], 150, [0, 0, -7]], cut: () => ({ a: Nn.clone().negate() }), labs: () => [L('Cornea', 'cornea', gp(4, 90, 13)), L('Anterior chamber', 'anterior_chamber', A.clone().multiplyScalar(10.6), { exact: 1 }), L('Iris', 'iris', gp(19, 90, 10)), L('Lens', 'lens', lensC, { exact: 1 }), L('Ciliary body', 'ciliary_body', gp(44, 90, 10.9)), L('Vitreous body', 'vitreous', A.clone().multiplyScalar(-3), { exact: 1 }),
        L('Retina', 'retina', gp(128, 90, 10.6)), L('Choroid', 'choroid', gp(140, 90, 10.9)), L('Sclera', 'sclera', gp(152, 90, 11.4)), L('Macula', 'macula', fovea), L('Tenon\'s capsule', 'tenon_posterior', gp(120, -90, 12.1)), L('Conjunctiva and lower fornix', 'conjunctiva_bulbar', gp(66, -90)), L('Superior rectus', 'superior_rectus', gp(118, 90, 14.5)), L('Levator palpebrae superioris', 'levator_palpebrae_superioris', gp(100, 90, 19)), L('Inferior rectus', 'inferior_rectus', gp(125, -90, 14.5)),
        L('Fat inside the cone', 'fat_intraconal', gp(165, 90, 22)), L('Fat outside the cone', 'fat_extraconal', gp(108, -90, 21)), L('Upper tarsal plate', 'tarsal_plate_upper', gp(34, 90, 14)), L('Orbicularis oculi', 'orbicularis_oculi_palpebral', gp(40, -90, 16))] },
      { chip: 'Horizontal cut', cam: [[-0.12, 1, 0.3], 150, [0, 0, -7]], cut: () => ({ a: Uu.clone() }), labs: () => [L('Cornea', 'cornea', gp(4, 0, 13)), L('Anterior chamber', 'anterior_chamber', A.clone().multiplyScalar(10.6), { exact: 1 }), L('Iris', 'iris', gp(19, 180, 10)), L('Lens', 'lens', lensC, { exact: 1 }), L('Ciliary body', 'ciliary_body', gp(44, 0, 10.9)), L('Vitreous body', 'vitreous', A.clone().multiplyScalar(-3), { exact: 1 }),
        L('Retina', 'retina', gp(120, 180, 10.6)), L('Choroid', 'choroid', gp(132, 180, 10.9)), L('Sclera', 'sclera', gp(144, 180, 11.4)), L('Macula', 'macula', fovea), L('Optic disc', 'optic_disc', discC), L('Optic nerve', 'optic_nerve', toS([-22, -144, 1527])), L('Optic nerve sheath', 'optic_nerve_sheath', toS([-19, -139, 1527])), L('Tenon\'s capsule', 'tenon_posterior', gp(112, 180, 12.1)),
        L('Medial rectus', 'medial_rectus', gp(118, 0, 14.5)), L('Lateral rectus', 'lateral_rectus', gp(118, 180, 14.5)), L('Fat inside the cone', 'fat_intraconal', gp(160, 180, 21)), L('Fat outside the cone', 'fat_extraconal', gp(110, 180, 20)), L('Conjunctiva', 'conjunctiva_bulbar', gp(52, 180))] },
      { chip: 'Quarter cut', cam: [[-0.72, 0.52, 0.5], 160, [0, 0, -7]], cut: () => ({ a: Nn.clone().negate(), b: Uu.clone() }), labs: () => [L('Cornea', 'cornea', gp(6, -30, 13)), L('Iris', 'iris', gp(19, 180, 10)), L('Lens', 'lens', lensC, { exact: 1 }), L('Vitreous body', 'vitreous', A.clone().multiplyScalar(-3), { exact: 1 }), L('Retina', 'retina', gp(128, 90, 10.6)), L('Choroid', 'choroid', gp(140, 90, 10.9)), L('Sclera', 'sclera', gp(152, 90, 11.4)),
        L('Optic nerve', 'optic_nerve', toS([-22, -144, 1527])), L('Superior rectus', 'superior_rectus', gp(118, 90, 14.5)), L('Lateral rectus', 'lateral_rectus', gp(118, 180, 14.5)), L('Fat inside the cone', 'fat_intraconal', gp(160, 180, 21)), L('Fat outside the cone', 'fat_extraconal', gp(110, 180, 20)), L('Tenon\'s capsule', 'tenon_posterior', gp(112, 180, 12.1))] }]
        .map(s => ({ chip: s.chip, cam: s.cam, st: () => ({ parts: { ...allIn }, paths: { ...vAll, ...vess }, cut: s.cut(), P: { sect: 1, tenA: 0.75, conjA: 0.3 }, labels: s.labs() }) })) },
  ];
  /* the block tours. Every caption is taken from the page that teaches the block or from the verified dossier. */
  const stageTxt = s => s.text.charAt(0).toUpperCase() + s.text.slice(1) + '.';
  const hiOf = b => { const h = {}; for (const it of b.blocked) { for (const id of it.parts) if (!(id in h)) h[id] = STATE_COL[it.state]; for (const p of it.paths) if (!('path:' + p in h)) h['path:' + p] = STATE_COL[it.state]; } return h; };
  const covLabels = (b, only) => { const out = [], seen = new Set(); for (const it of b.blocked) { if (only != null && it !== b.blocked[only]) continue;
    for (const id of it.parts) { if (seen.has(id) || !parts[id]) continue; seen.add(id); const mu = MUSCLES.find(m => m.id === id); if (mu || PART_NAME[id] || id === 'cornea') out.push(L(mu ? mu.n : (PART_NAME[id] || 'Cornea'), id, id === 'lid_skin' ? gp(48, -85, 16) : id === 'conjunctiva_bulbar' ? gp(50, 150) : null, { sub: false })); }
    for (const p of it.paths) { if (seen.has(p) || !paths[p] || p === 'oculomotor_nerve') continue; seen.add(p); out.push(L(PATH_NAME[p] || paths[p].name, 'path:' + p)); } } return out; };
  const stFilm = { conjunctiva_bulbar: 1, tenon_anterior: 1, tenon_posterior: 1, tenon_cuff: 1, tenon_sleeves: 1 };
  function tourSubTenon() {
    const b = BK.blocks.sub_tenon, F = b.fluid_stages, surf = { ...set(GLOBE, 1), conjunctiva_bulbar: 1, tenon_anterior: 1, ...lidsOn }, open = { ...set(GLOBE, 1), ...stFilm, ...set(MUS, 1), ...set(ON, 1) }, cil = nv(['short_ciliary_nerves', 'long_ciliary_nerve']);
    const rEntry = { p: CAN.entry, n: CAN.nrm, grp: eyeball, s: 1 }, in1 = [[0.05, -0.82, 0.57], 135, [2, -3, 0]], in2 = [[0.3, -0.9, 0.12], 150, [2, -3, -3]];   /* from below, so that the hub (below and nasal to the eye) is never seen across the cornea */
    const base = { block: 'sub-tenon' }, PF = { holeC: 1, holeT: 1, can: 1, tenA: 0.24 };
    const lab0 = [L('Limbus', 'sclera', gp(30.5, -45), { face: 1 }), L('Opening, inferonasal', 'conjunctiva_bulbar', CAN.entry, { exact: 1, sub: false }), L('Blunt curved cannula', null, CAN.out, { eye: 1 }), L('Tenon\'s capsule', 'tenon_posterior', gp(120, -10, 12)), mLab('medial_rectus', gp(105, 4, 14.5)), mLab('inferior_rectus', gp(118, -80, 14.5)), mLab('inferior_oblique', gp(100, -120, 14))];
    return [
      { t: 'Sub-Tenon\'s block at a glance', c: 'A blunt cannula lies under Tenon\'s capsule on the sclera, its tip behind the equator. The fluid tracks back round the globe.', cam: in1, st: { ...base, parts: open, paths: cil, P: { ...PF, fl0: 2 }, labels: [...lab0, L('Local anaesthetic under the capsule', 'st_fluid_2', gp(120, -45, 12.6), { kind: 'la', sub: 'illustrative: no volume is implied' }), L('Optic nerve in its sheath', 'optic_nerve_sheath', toS([-20, -138, 1531]))] } },
      { t: 'Where the eye looks', c: 'The patient looks up and out. This exposes the inferonasal quadrant.', cam: [[0.12, -0.08, 1], 120, [0, 0, 6]], ms: 1500, st: { ...base, parts: surf, P: { gaze: 1 }, labels: [L('Inferonasal quadrant', 'conjunctiva_bulbar', gp(52, -45), { sub: false }), L('Cornea', 'cornea', gp(6, 0, 13))] } },
      { t: 'The entry site', c: 'The opening is made in the inferonasal quadrant, about 5 to 6 mm behind the limbus: about 4:30 on a clock face for the right eye.', cam: [[0.35, -0.3, 1], 92, [2, -2, 8]], st: { ...base, parts: surf, ringAt: rEntry, P: { gaze: 1, ring: 1 }, labels: [L('Limbus', 'sclera', gp(30.5, -45), { face: 1 }), L('Entry site', 'conjunctiva_bulbar', CAN.entry, { exact: 1, sub: false })] } },
      { t: 'Conjunctiva and Tenon\'s capsule opened', c: 'The conjunctiva and Tenon\'s capsule are opened down to bare sclera. Keep the opening small.', cam: [[0.4, -0.34, 1], 66, [3, -3, 9]], ms: 2200, st: { ...base, parts: surf, ringAt: rEntry, seg: { holeC: [0.05, 0.5], holeT: [0.5, 0.95] }, P: { gaze: 1, ring: 0.5, holeC: 1, holeT: 1, tenA: 0.7, conjA: 0.2 }, labels: [L('Conjunctiva', 'conjunctiva_bulbar', gp(50, -62), { face: 1 }), L('Tenon\'s capsule', 'tenon_anterior', gp(60, -30), { face: 1 }), L('Bare sclera in the opening', 'sclera', CAN.entry, { face: 1 })] } },
      { t: 'The orbit opened', c: 'The lids and the orbital fat are taken away to follow the cannula. The eye is drawn looking straight ahead from here on.', cam: in1, ms: 1500, st: { ...base, parts: open, paths: cil, P: { ...PF, can: 0 }, labels: lab0.filter(l => l.t !== 'Blunt curved cannula') } },
      { t: 'The cannula follows the globe', c: 'Pass the blunt cannula back along the sclera beneath the capsule until the tip lies behind the equator. Do not push it fully home.', cam: in2, ms: 2600, st: { ...base, parts: open, paths: cil, P: { ...PF }, labels: [...lab0, L('Cannula tip, behind the equator', null, CAN.tip, { eye: 1 }), L('Equator', 'sclera', gp(90, -75), { face: 1 })] } },
      ...F.map((s, i) => ({ t: 'Spread ' + (i + 1) + ' of ' + F.length + ': ' + s.label.charAt(0).toLowerCase() + s.label.slice(1), c: stageTxt(s), cam: [in2, [[0.5, -0.45, -0.75], 125, [2, -2, -6]], [[0.45, 0.2, -1], 125, [0, 0, -8]], [[-0.55, 0.3, 0.8], 150, [0, 0, -8]]][i], ms: 2400,
        st: { ...base, parts: open, paths: cil, P: { ...PF, fl0: i + 1, tenA: i === 3 ? 0.2 : 0.24 }, labels: [L('Local anaesthetic', s.part, [gp(112, -45, 12.6), gp(135, -45, 12.6), gp(165, 60, 13), gp(100, 150, 13)][i], { kind: 'la', sub: 'illustrative: no volume is implied' }), L('Tenon\'s capsule, lifted', 'tenon_posterior', gp(125, i < 2 ? -20 : 120, 12)), L('Optic nerve in its sheath', 'optic_nerve_sheath', toS([-20, -138, 1531])), ...(i === 3 ? [L('Fluid along the muscle sleeves', 'tenon_sleeves', gp(112, 172, 15)), L('Conjunctiva, lifted', 'conjunctiva_bulbar', gp(50, 150))] : [L('Short ciliary nerves', 'path:short_ciliary_nerves', toS([-26, -146, 1530]))])] } })),
      { t: 'What is blocked', c: 'Fluid in the space blocks the ciliary nerves that carry sensation from the globe. Movement of the eye and the lids stops only as the fluid spreads along the muscle sheaths, so it is variable.', cam: [[-0.7, 0.45, 0.55], 240, [2, 0, -14]], blocked: 1,
        st: { ...base, parts: { ...open, lid_skin: 0.12, orbicularis_oculi_palpebral: 0.5 }, paths: { ...cil, ...nv(NV_MOTOR), ...nv(['frontal_nerve', 'supra_orbital_nerve', 'supratrochlear_nerve']) }, hi: hiOf(b), P: { ...PF, fl0: 4, hi: 1, tenA: 0.14 }, labels: covLabels(b) } },
    ];
  }
  function tourNeedle(vid) {
    const X = BL[vid], b = X.def, rb = vid === 'retrobulbar', n0 = X.needles[0], F0 = b.needles[0].fluid_stages;
    const face = { ...set(GLOBE, 1), conjunctiva_bulbar: 1, tenon_anterior: 1, ...lidsOn };
    const deep = { ...set(GLOBE, 1), ...stFilm, ...set(MUS, 1), ...set(ON, 1), lid_skin: 0.12, fat_extraconal: 0.2, fat_intraconal: 0.2, bone_maxilla_r: 1, bone_zygomatic_r: 0, intermuscular_septum: 1 };
    if (rb) deep.lateral_rectus = 0.3;
    deep.bone_maxilla_r = 1; deep.bone_zygomatic_r = 0;
    const lid = { ...deep, lid_skin: 0.16, orbicularis_oculi_orbital: 0.4, orbital_septum: 1, fat_extraconal: 0.3 };
    const base = { block: vid }, rSkin = { p: n0.skin, n: n0.tdir.clone().negate(), grp: root, s: 1.3 }, dn = (t) => t / (n0.L1 || n0.depth), ND = rb ? 2 : 1;
    const camF = [[-0.25, -0.1, 1], 150, [-2, -6, 6]], camE = [[-0.5, -0.35, 1], 120, [-4, -12, 8]], camS = [[-0.9, -0.25, 0.55], 80, n0.skin.clone().addScaledVector(n0.tdir, 3).toArray()], camL = [[-0.85, -0.42, 0.42], 195, [-2, -6, -6]], camB = [[-0.55, -0.8, 0.1], 200, [-2, -4, -8]];
    const septT = (n0.tents.find(t => t.id === 'orbital_septum') || { t: 10 }).t, pv2 = { ...nv(NV_CIL), ...nv(ART), ...nv(VEIN) }, tipL = L(rb ? 'Needle tip inside the cone' : 'Needle tip outside the cone', null, n0.tip);
    const labs = [tipL, mLab('inferior_rectus', gp(118, -85, 14.5)), mLab('inferior_oblique', gp(100, -120, 14)), mLab('lateral_rectus', gp(112, 172, 14.5)), L('Orbital floor', 'bone_maxilla_r', toS([-30, -155, 1506])), L('Optic nerve in its sheath', 'optic_nerve_sheath', toS([-20, -138, 1531])), L('Fat outside the cone', 'fat_extraconal', toS([-38, -160, 1511])), ...(rb ? [L('Ciliary ganglion', 'ciliary_ganglion', null, { kind: 'nerve' })] : [])];
    const steps = [
      { t: (rb ? 'Retrobulbar' : 'Peribulbar') + ' block at a glance', c: rb ? 'The needle passes below the globe, then turns up and medially into the muscle cone behind it. The fluid lies round the optic nerve, where the motor nerves enter the recti.' : 'The needle passes below the globe and stays outside the muscle cone. The fluid spreads through the fat round the globe.', cam: camL,
        st: { ...base, parts: deep, paths: pv2, P: { nd0: ND, fl0: 2, tenA: 0.3 }, labels: [...labs, L('Local anaesthetic', F0[1].part, null, { kind: 'la', sub: 'illustrative: no volume is implied' })] } },
      { t: 'Where the eye looks', c: rb ? 'The patient looks straight ahead. Do not ask the patient to look up and in: that position brings the optic nerve towards the needle.' : 'The patient lies supine and looks straight ahead.', cam: camF, st: { ...base, parts: face, labels: [L('Cornea', 'cornea', gp(6, 0, 13)), L('Lower lid', 'lid_skin', gp(48, -85, 16), { sub: false })] } },
      { t: 'The entry site', c: 'The needle goes through the skin of the lower lid just above the lower orbital rim, at the junction of its middle and outer thirds.', cam: camE, st: { ...base, parts: face, ringAt: rSkin, P: { ring: 1, nd0: dn(-7) }, labels: [L('Entry site', 'lid_skin', n0.skin, { sub: false }), L('Lower lid', 'lid_skin', gp(48, -85, 16), { sub: false })] } },
      { t: 'Through the skin', c: 'The skin tents ahead of the needle tip, then releases as the tip passes through.', cam: camS, ms: 2600, st: { ...base, parts: face, P: { nd0: dn(1.55) }, labels: [L('Skin of the lower lid', 'lid_skin', n0.skin.clone().add(new THREE.Vector3(0, 5, 0)), { sub: false })] } },
      { t: 'Through the lid into the orbit', c: 'The needle crosses the lid and passes through the orbital septum into the fat of the orbit.', cam: [[-0.95, -0.2, 0.3], 105, n0.skin.clone().addScaledVector(n0.tdir, septT).toArray()], ms: 2600, st: { ...base, parts: lid, P: { nd0: dn(septT + 3.2), tenA: 0.3 }, labels: [L('Orbital septum', 'orbital_septum', n0.skin.clone().addScaledVector(n0.tdir, septT).add(new THREE.Vector3(0, 4, 0))), L('Orbicularis oculi', 'orbicularis_oculi_orbital', n0.skin.clone().addScaledVector(n0.tdir, 9)), L('Fat outside the cone', 'fat_extraconal', toS([-38, -160, 1511]))] } },
      ...(rb ? [
        { t: 'The needle path: below the globe', c: 'The needle first runs back parallel to the orbital floor, below the globe, until the tip is past the equator.', cam: camL, ms: 2600, st: { ...base, parts: deep, paths: pv2, P: { nd0: 1, tenA: 0.3 }, labels: [L('Needle tip, past the equator', null, n0.skin.clone().addScaledVector(n0.tdir, n0.L1)), mLab('inferior_rectus', gp(118, -85, 14.5)), mLab('inferior_oblique', gp(100, -120, 14)), L('Orbital floor', 'bone_maxilla_r', toS([-30, -155, 1506])), L('Equator', 'sclera', gp(90, -120), { face: 1 })] } },
        { t: 'The needle path: into the cone', c: 'It is then turned upwards and medially so that the tip enters the muscle cone behind the globe. The tip stays less than 31 mm behind the orbital rim.', cam: camL, ms: 3000, st: { ...base, parts: deep, paths: pv2, P: { nd0: 2, tenA: 0.3 }, labels: [...labs, L('Equator', 'sclera', gp(90, -120), { face: 1 })] } }] : [
        { t: 'The needle path', c: 'The needle runs back parallel to the orbital floor, between the globe and the floor, to beyond the equator. The tip stays outside the cone.', cam: camL, ms: 2600, st: { ...base, parts: deep, paths: pv2, P: { nd0: 1, tenA: 0.3 }, labels: [...labs, L('Equator', 'sclera', gp(90, -120), { face: 1 })] } }]),
      ...F0.map((s, i) => ({ t: 'Spread ' + (i + 1) + ' of ' + F0.length + ': ' + s.label.charAt(0).toLowerCase() + s.label.slice(1), c: stageTxt(s), cam: camL, ms: 2400, st: { ...base, parts: deep, paths: pv2, P: { nd0: ND, fl0: i + 1, tenA: 0.3 }, labels: [L('Local anaesthetic', s.part, null, { kind: 'la', sub: 'illustrative: no volume is implied' }), tipL, mLab('inferior_rectus', gp(118, -85, 14.5)), mLab('lateral_rectus', gp(112, 172, 14.5)), L('Optic nerve in its sheath', 'optic_nerve_sheath', toS([-20, -138, 1531])), L('Fat inside the cone', 'fat_intraconal', toS([-27, -140, 1524]))] } })),
    ];
    if (X.needles[1]) { const n1 = X.needles[1], F1 = b.needles[1].fluid_stages, camM = [[0.75, 0.12, 0.65], 165, [6, 1, -2]], pm = { ...deep, bone_maxilla_r: 0.3, bone_zygomatic_r: 0, bone_ethmoid: 0.5, bone_lacrimal_r: 0.5, lid_skin: 0.14 };
      steps.push({ t: 'A second injection, if needed', c: 'If a second injection is needed, it goes into the less vascular medial compartment: between the caruncle and the medial canthus, back along the medial wall.', cam: camM, ms: 2600, st: { ...base, parts: pm, paths: pv2, ringAt: { p: n1.skin, n: n1.dir.clone().negate(), grp: root, s: 1.1 }, P: { nd0: ND, fl0: F0.length, nd1: 1, ring: 0.7, tenA: 0.3 }, labels: [L('Medial needle tip', null, n1.tip), mLab('medial_rectus', gp(100, 4, 14.5)), L('Medial wall of the orbit', 'bone_ethmoid', toS([-9, -150, 1528])), L('Medial canthus', 'lid_skin', toS(LM.medial_canthus), { sub: false })] } });
      steps.push({ t: 'Medial spread: ' + F1[F1.length - 1].label.charAt(0).toLowerCase() + F1[F1.length - 1].label.slice(1), c: stageTxt(F1[F1.length - 1]), cam: camM, ms: 2400, st: { ...base, parts: pm, paths: pv2, P: { nd0: ND, fl0: F0.length, nd1: 1, fl1: F1.length, tenA: 0.3 }, labels: [L('Local anaesthetic', F1[F1.length - 1].part, null, { kind: 'la', sub: 'illustrative: no volume is implied' }), L('Medial needle tip', null, n1.tip), mLab('medial_rectus', gp(100, 4, 14.5)), L('Medial wall of the orbit', 'bone_ethmoid', toS([-9, -150, 1528]))] } }); }
    steps.push({ t: 'What is blocked', c: rb ? 'The ciliary ganglion, the ciliary nerves and the motor nerves to the recti lie inside the cone. The trochlear nerve runs outside the cone, so superior oblique may keep moving.' : 'Fluid passes from the fat outside the cone into the cone and reaches the ciliary nerves. Movement of the eye is less reliably stopped than after a retrobulbar injection.', cam: [[-0.7, 0.45, 0.55], 240, [2, 0, -14]], blocked: 1,
      st: { ...base, parts: { ...set(GLOBE, 1), ...stFilm, ...set(MUS, 1), ...set(ON, 1), lid_skin: 0.12, orbicularis_oculi_palpebral: 0.5, fat_extraconal: 0.08, fat_intraconal: 0.08 }, paths: { ...nv(NV_CIL), ...nv(NV_MOTOR), ...nv(['frontal_nerve', 'supra_orbital_nerve', 'supratrochlear_nerve']) }, hi: hiOf(b), P: { nd0: ND, fl0: F0.length, nd1: X.needles[1] ? 1 : -1, fl1: X.needles[1] ? b.needles[1].fluid_stages.length : 0, hi: 1, tenA: 0.2 }, labels: covLabels(b) } });
    return steps;
  }
  VIEWS.push({ id: 'sub-tenon', chip: 'Sub-Tenon\'s block', title: 'Sub-Tenon\'s block', text: ['Sub-Tenon\'s block is done under direct vision. A blunt cannula is passed through a small opening in the conjunctiva and Tenon\'s capsule, back along the sclera, until its tip lies behind the equator.', 'Fluid given into the space tracks back round the globe and outlines the optic nerve.'], tour: tourSubTenon(), def: BK.blocks.sub_tenon });
  VIEWS.push({ id: 'peribulbar', chip: 'Peribulbar block', title: 'Peribulbar block', text: ['A peribulbar injection stays outside the muscle cone. The needle enters through the lower lid and runs back parallel to the orbital floor.', 'No membrane seals the cone, so the fluid passes into it with time.'], tour: tourNeedle('peribulbar'), def: BK.blocks.peribulbar });
  VIEWS.push({ id: 'retrobulbar', chip: 'Retrobulbar block', title: 'Retrobulbar block', text: ['A retrobulbar needle enters the muscle cone behind the globe. The ciliary ganglion, the ciliary nerves and the motor nerves to the recti lie inside the cone.', 'The trochlear nerve runs outside the cone, so superior oblique may keep moving.'], tour: tourNeedle('retrobulbar'), def: BK.blocks.retrobulbar });
  /* held: the retrobulbar view is not offered unless a page asks for it by name (its needle is tight in this model: see the data report) */
  const HELD = ['retrobulbar'];
  const VL = opts.views ? opts.views.map(id => VIEWS.find(v => v.id === id)).filter(Boolean) : VIEWS.filter(v => opts.all || !HELD.includes(v.id) || v.id === opts.view);

  /* ---------- the panel ---------- */
  let st = { v: Math.max(0, VL.findIndex(v => v.id === (opts.view || 'eye'))), sub: 0, step: 0, sel: null, cov: null }, names = true, playing = false, playT = 0;
  const view = () => VL[st.v];
  function stateNow() { const V = view(); if (V.tour) { const S = V.tour[st.step], T = { ...S.st }; if (S.blocked && st.cov != null) { const it = V.def.blocked[st.cov], h = {}; for (const id of it.parts) h[id] = STATE_COL[it.state]; for (const p of it.paths) h['path:' + p] = STATE_COL[it.state]; T.hi = h; T.labels = covLabels(V.def, st.cov); } return { T, cam: S.cam, ms: S.ms || 1200 }; }
    const s = V.subs[st.sub]; return { T: s.st(st.sel), cam: s.cam, ms: 1000 }; }
  function render(fast, keepCam) {
    const V = view(), { T, cam, ms } = stateNow(); go(T, fast ? 0 : ms); if (!keepCam) fly(cam, fast ? 0 : Math.max(900, ms * 0.8));
    const act = document.activeElement, fkey = act && sideEl.contains(act) ? ['v', 's', 't', 'm', 'c'].map(k => act.dataset[k] != null ? `[data-${k}="${act.dataset[k]}"]` : '').join('') : '';
    let h = `<div class="he-row" role="group" aria-label="What to show">${VL.map((q, i) => `<button type="button" data-v="${i}" aria-pressed="${i === st.v}">${esc(q.chip)}</button>`).join('')}</div>`;
    if (!V.tour && V.subs.length > 1) h += `<div class="he-row he-sub" role="group" aria-label="Step">${V.subs.map((q, i) => `<button type="button" data-s="${i}" aria-pressed="${i === st.sub}">${esc(q.chip)}</button>`).join('')}</div>`;
    h += `<div class="he-text"><h3>${esc(V.title)}</h3>${V.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
    if (V.id === 'muscles') { const mu = st.sel && MUSCLES.find(m => m.id === st.sel);
      h += `<div class="he-row he-sub" role="group" aria-label="Muscle">${MUSCLES.map(m => `<button type="button" data-m="${m.id}" aria-pressed="${m.id === st.sel}">${esc(m.n)}</button>`).join('')}</div>`;
      h += `<div class="he-card" aria-live="polite">${mu ? `<h4>${esc(mu.n)}</h4><dl><dt>Nerve</dt><dd>${esc(mu.nerve)}</dd><dt>Action</dt><dd>${esc(mu.action)}</dd><dt>Nerve runs</dt><dd>${esc(mu.route)}</dd></dl><p class="he-fine">Actions are from the primary position, the eye looking straight ahead, main action first.</p>` : '<p class="he-fine">No muscle chosen.</p>'}</div>`; }
    if (V.tour) { const S = V.tour[st.step], n = V.tour.length;
      h += `<div class="he-row he-tour" role="group" aria-label="Tour">${still ? '' : `<button type="button" data-t="play" aria-pressed="${playing}">${playing ? 'Pause' : (st.step >= n - 1 ? 'Play again' : 'Play tour')}</button>`}<button type="button" data-t="back" ${st.step ? '' : 'disabled'}>Back</button><button type="button" data-t="next" ${st.step < n - 1 ? '' : 'disabled'}>Next</button><span class="he-count">${st.step ? 'Step ' + st.step + ' of ' + (n - 1) : 'Overview'}</span></div>`;
      h += `<div class="he-card" aria-live="polite"><h4>${esc(S.t)}</h4><p>${esc(S.c)}</p>`;
      if (S.blocked) h += `<ul class="he-cov">${V.def.blocked.map((it, i) => `<li><button type="button" data-c="${i}" aria-pressed="${st.cov === i}"><span class="he-dot" style="background:${STATE_COL[it.state]}"></span><b>${esc(it.what)}</b><em>${STATE_TXT[it.state]}</em>${it.how && !/open question|figure plan/.test(it.how.split(';')[0]) ? `<span>${esc(it.how.split(';')[0].replace(/^./, c => c.toUpperCase()))}</span>` : ''}</button></li>`).join('')}</ul><p class="he-fine">Choose a line to see its muscles and nerves alone.</p>`;
      h += '</div><p class="he-key"><span class="he-dot" style="background:' + LA_COL + '"></span>Local anaesthetic (illustrative: no volume is implied)</p>'; }
    h += `<div class="he-row he-tools"><button type="button" data-t="names" aria-pressed="${names}">Names</button><button type="button" data-t="reset">Reset view</button></div>
      <p class="he-credit">${esc(BK.caption || J.caption)} ${opts.credit || 'Geometry: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan), as prepared in Z-Anatomy, the libre 3D atlas of anatomy (CC BY-SA 4.0); the ciliary ganglion, check ligaments, tarsal plates, levator aponeurosis and the named orbital nerve paths are from BodyParts3D 4.0 (CC BY-SA 2.1 Japan). Cranial nerve paths adapted from "Cranial Nerves and Foramina" by the University of Dundee, Centre for Anatomy and Human Identification (CAHID), CC BY 4.0. Parts whose name tags say "constructed from published anatomy" were built for this figure; their sources are listed with it. Figure: CC BY-SA 4.0.'}</p>`;
    sideEl.innerHTML = h; if (fkey) { const el = sideEl.querySelector(fkey); if (el) el.focus({ preventScroll: true }); }
    if (V.tour) { const S = V.tour[st.step]; capEl.hidden = false; capEl.innerHTML = `<b>${esc(S.t)}</b>${esc(S.c)}`; } else { capEl.hidden = true; capEl.textContent = ''; }
    dirty = true;
  }
  const stopPlay = () => { playing = false; clearTimeout(playT); };
  function goStep(i, fast) { const V = view(); if (!V.tour) return; st.step = clamp(i, 0, V.tour.length - 1); st.cov = null; render(fast); if (playing) schedule(); }
  function schedule() { clearTimeout(playT); const V = view(), S = V.tour[st.step]; if (st.step >= V.tour.length - 1) { playing = false; render(true, true); return; }
    playT = setTimeout(() => { if (playing) goStep(st.step + 1); }, (S.ms || 1200) + clamp(1700 + S.c.length * 42, 2600, 7000)); }
  sideEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.v != null) { stopPlay(); st = { v: +d.v, sub: 0, step: 0, sel: null, cov: null }; render(); }
    else if (d.s != null) { st.sub = +d.s; render(); }
    else if (d.m != null) { st.sel = st.sel === d.m ? null : d.m; render(false, true); }
    else if (d.c != null) { st.cov = st.cov === +d.c ? null : +d.c; render(true, true); }
    else if (d.t === 'play') { if (playing) { stopPlay(); render(true, true); } else { playing = true; const V = view(); goStep(st.step >= V.tour.length - 1 ? 1 : Math.max(1, st.step + 1)); } }
    else if (d.t === 'back') { stopPlay(); goStep(st.step - 1); } else if (d.t === 'next') { stopPlay(); goStep(st.step + 1); }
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
  render(true); if (opts.step != null && view().tour) goStep(+opts.step, true); else if (opts.sub != null && !view().tour) { st.sub = clamp(+opts.sub, 0, view().subs.length - 1); render(true); }
  raf = requestAnimationFrame(tick);

  const api = { THREE, scene, camera, controls, renderer, parts, paths, views: VL.map(v => ({ id: v.id, chip: v.chip, subs: v.subs ? v.subs.map(s => s.chip) : null, steps: v.tour ? v.tour.map(s => s.t) : null })),
    show(id, sub = 0, fast) { stopPlay(); const i = VL.findIndex(v => v.id === id); if (i < 0) return false; st = { v: i, sub: VL[i].tour ? 0 : sub, step: VL[i].tour ? sub : 0, sel: null, cov: null }; render(fast); return true; },
    step(i, fast) { stopPlay(); goStep(i, fast); }, select(id) { st.sel = id; render(true, true); }, cover(i) { st.cov = i; render(true, true); }, play() { const b = sideEl.querySelector('[data-t="play"]'); if (b) b.click(); }, pause: stopPlay,
    names(on) { names = !!on; labStale = true; render(true, true); }, settled, current: () => ({ view: view().id, ...st, playing }), set(P) { Object.assign(cur.P, P); applyCur(); }, look(dir, dist, tgt) { fly([dir, dist, tgt], 0); },
    /* frame time: n full frames, each forced through the GPU by a one-pixel read */
    stats(n = 40) { const gl = renderer.getContext(), px = new Uint8Array(4), t = []; for (let i = 0; i < n; i++) { camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.02); camera.lookAt(controls.target); const t0 = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - t0); }
      t.sort((a, b) => a - b); const info = renderer.info.render; return { median_ms: +t[n >> 1].toFixed(2), p90_ms: +t[Math.floor(n * 0.9)].toFixed(2), calls: info.calls, triangles: info.triangles, size: [canvas.width, canvas.height], caps: capN }; },
    destroy() { dead = true; stopPlay(); cancelAnimationFrame(raf); ro.disconnect(); if (io) io.disconnect(); controls.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => m.dispose()); }); if (scene.environment) scene.environment.dispose(); renderer.dispose(); host.innerHTML = ''; } };
  if (opts.debug) window.__hneye = api;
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
@media (min-width:980px){.he{grid-template-columns:minmax(0,1.75fr) minmax(280px,1fr);align-items:start}}`;
document.head.appendChild(css);
