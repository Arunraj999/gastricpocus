/* NORA² head and neck: the skull, its openings and the nerves that leave through them.
   Geometry: media/model3d/hn/skull.bin (one part per bone; Z-Anatomy, CC BY-SA 4.0, built on BodyParts3D, CC BY-SA 2.1 JP), never changed here:
   every opening, window and cut is made in the shader, so the source mesh stays as it is.
   Shading only: skull_ao.bin (docs/nora2-ai/hn/scripts/hn_skull_ao.py). Openings: foramina.json (hn_foramina.py, measured on the meshes).
   Nerve paths: paths_hn_r.json (source curves; cranial nerves adapted from "Cranial Nerves and Foramina", University of Dundee CAHID, CC BY 4.0)
   plus hn_nerves_built.json (constructed from published anatomy; each entry carries its sources).
   Site frame, mm: +x patient's left, -y anterior, +z superior. Scene frame: x = x, y = z, z = -y (y up, the face looks at +z), recentred. */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const HN = new URL('../media/model3d/hn/', import.meta.url);
const getJ = n => fetch(new URL(n, HN)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); });
const getB = n => fetch(new URL(n, HN)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); });

/* ---------- frame ---------- */
export const C0 = [-0.6, -105, 1510];
export const toScene = (p, out = new THREE.Vector3()) => out.set(p[0] - C0[0], p[2] - C0[2], -(p[1] - C0[1]));
export const dirScene = (d, out = new THREE.Vector3()) => out.set(d[0], d[2], -d[1]).normalize();
export const toSite = v => [v.x + C0[0], -v.z + C0[1], v.y + C0[2]];
const MIRX = -0.6, mir = p => [2 * MIRX - p[0], p[1], p[2]], baseToScene = toScene;
/* A recorded reshaping of the source anatomy (format nora2-hn-morph/1): a displacement lattice in site millimetres.
   Reading rule: morphed p = p + trilinear interpolation of the lattice displacement at p; outside the lattice the nearest node is used. */
export async function loadMorph(name) {
  let J, buf; try { [J, buf] = await Promise.all([getJ(name + '.json'), getB(name + '.bin')]); } catch (e) { return null; }
  const { min, step, dims } = J.lattice, sc = J.lattice.scale_mm, D = new Int16Array(buf), nx = dims[0], ny = dims[1], nz = dims[2]; if (D.length < nx * ny * nz * 3) return null;
  const f = (x, y, z, out = [0, 0, 0]) => {
    let fx = (x - min[0]) / step[0], fy = (y - min[1]) / step[1], fz = (z - min[2]) / step[2]; fx = Math.min(nx - 1, Math.max(0, fx)); fy = Math.min(ny - 1, Math.max(0, fy)); fz = Math.min(nz - 1, Math.max(0, fz));
    const i = Math.min(nx - 2, fx | 0), j = Math.min(ny - 2, fy | 0), k = Math.min(nz - 2, fz | 0), tx = fx - i, ty = fy - j, tz = fz - k; let dx = 0, dy = 0, dz = 0;
    for (let c = 0; c < 8; c++) { const a = c & 1, b = (c >> 1) & 1, d = (c >> 2) & 1, w = (a ? tx : 1 - tx) * (b ? ty : 1 - ty) * (d ? tz : 1 - tz), o = (((k + d) * ny + (j + b)) * nx + (i + a)) * 3; dx += D[o] * w; dy += D[o + 1] * w; dz += D[o + 2] * w; }
    out[0] = x + dx * sc; out[1] = y + dy * sc; out[2] = z + dz * sc; return out; };
  f.info = J; f.array = pos => { const o = [0, 0, 0]; for (let i = 0; i < pos.length; i += 3) { f(pos[i], pos[i + 1], pos[i + 2], o); pos[i] = o[0]; pos[i + 1] = o[1]; pos[i + 2] = o[2]; } return pos; };
  return f;
}

/* ---------- shader pieces ---------- */
const MAXF = 40, MAXT = 28, NPL = 4, NBX = 4;
const NOISE = `
float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x), f.y), f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }
`;
/* what is taken out of a bone: round openings, flat cuts, boxes, and a trough along a path. Returns true when the fragment is removed. */
const CUTS = `
varying vec3 vP;
uniform vec4 uFor[${MAXF}]; uniform vec4 uForAx[${MAXF}]; uniform int uForN; uniform float uForOn;
uniform vec4 uCut[${NPL}]; uniform float uCutM[${NPL}];
uniform vec3 uBoxA[${NBX}]; uniform vec3 uBoxB[${NBX}]; uniform float uBoxM[${NBX}];
uniform vec4 uTr[${MAXT}]; uniform int uTrN; uniform float uTrOn; uniform vec3 uTrDir;
float gRim = 0.;
bool hnCut(vec3 p) {
  if (uForOn > .5) for (int i = 0; i < ${MAXF}; i++) { if (i >= uForN) break;
    vec3 d = p - uFor[i].xyz; float al = dot(d, uForAx[i].xyz); if (abs(al) > uForAx[i].w) continue;
    float r = length(d - al * uForAx[i].xyz) / uFor[i].w; if (r < 1.) return true; gRim = max(gRim, 1. - smoothstep(1., 2.1, r)); }
  for (int i = 0; i < ${NPL}; i++) if (uCutM[i] > .5 && dot(p, uCut[i].xyz) > uCut[i].w) return true;
  for (int i = 0; i < ${NBX}; i++) if (uBoxM[i] > .5 && all(greaterThan(p, uBoxA[i])) && all(lessThan(p, uBoxB[i]))) return true;
  if (uTrOn > .5) for (int i = 0; i < ${MAXT - 1}; i++) { if (i >= uTrN - 1) break;
    vec3 a = uTr[i].xyz, b = uTr[i + 1].xyz, ab = b - a; float t = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); vec3 c = a + ab * t, d = p - c;
    float rr = mix(uTr[i].w, uTr[i + 1].w, t), lat = dot(d, uTrDir), dl = length(d - lat * uTrDir); if (dl < rr && lat > -.4 * rr && lat < 16.) return true;
    if (lat > -.4 * rr && lat < 16.) gRim = max(gRim, (1. - smoothstep(rr, rr * 1.3, dl)) * .5); }
  return false;
}
#ifdef HN_CAPS
/* additive (block figures): a true cut face for boxes, troughs and every flat cut. hnSd is the distance (mm) into the removed volumes that have a wall
   (round openings are left out); a face seen from inside the bone takes the pattern and the normal of the point of that wall on its line of sight,
   so the opening reads as a flat cut through solid bone. Depth is left alone, so nothing that lies in front is covered. */
float hnSd(vec3 p) { float d = 1e9;
  for (int i = 0; i < ${NPL}; i++) if (uCutM[i] > .5) d = min(d, uCut[i].w - dot(p, uCut[i].xyz));
  for (int i = 0; i < ${NBX}; i++) if (uBoxM[i] > .5) { vec3 q = abs(p - .5 * (uBoxA[i] + uBoxB[i])) - .5 * (uBoxB[i] - uBoxA[i]); d = min(d, length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.)); }
  if (uTrOn > .5) for (int i = 0; i < ${MAXT - 1}; i++) { if (i >= uTrN - 1) break;
    vec3 a = uTr[i].xyz, b = uTr[i + 1].xyz, ab = b - a; float t = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); vec3 e = p - (a + ab * t);
    float rr = mix(uTr[i].w, uTr[i + 1].w, t), lat = dot(e, uTrDir), dl = length(e - lat * uTrDir); d = min(d, max(dl - rr, max(-.4 * rr - lat, lat - 16.))); }
  return d; }
vec3 gCapQ = vec3(0.), gCapN = vec3(0., 1., 0.); float gCapOn = 0.;
void hnCap(vec3 p, vec3 eye) { vec3 rd = normalize(p - eye); float t = 0., d = 1.;
  for (int i = 0; i < 48; i++) { d = hnSd(p - rd * t); if (d < .02) break; t += max(d, .04); if (t > 70.) return; }
  if (d >= .02) return; gCapQ = p - rd * t; const vec2 k = vec2(.05, -.05);
  gCapN = -normalize(k.xyy * hnSd(gCapQ + k.xyy) + k.yyx * hnSd(gCapQ + k.yyx) + k.yxy * hnSd(gCapQ + k.yxy) + k.xxx * hnSd(gCapQ + k.xxx)); gCapOn = 1.; }
#endif`;

function boneMaterial(kind, U) {
  const tooth = kind === 'tooth';
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: tooth ? 0.26 : 0.58, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;\nvarying float vAo;\nvarying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo = ao; vP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vAo; uniform float uFade; uniform float uTooth; uniform vec4 uCap;
${NOISE}${CUTS}`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (hnCut(vP)) discard;')
      /* colour: ivory, warmer and darker in the hollows, fine mottling; faces seen from inside the bone are cut (cancellous) bone */
      .replace('#include <color_fragment>', `#include <color_fragment>
  float a = clamp(vAo, 0., 1.); float px = length(fwidth(vP)); float n1 = fbm(vP * .09), n2 = fbm(vP * .55 + 7.), n3 = vn(vP * 3.1);
  vec3 lightC = mix(vec3(.72,.655,.53), vec3(.86,.84,.78), uTooth), deepC = mix(vec3(.24,.165,.105), vec3(.55,.47,.36), uTooth);
  vec3 c = mix(deepC, lightC, smoothstep(0.03, .78, a));
  c *= .88 + .2 * n1; c = mix(c, c * vec3(1.04,.97,.88), n2 * .6); c *= .97 + .06 * n3 * (1. - smoothstep(.1, .35, px));
  c = mix(c, c * vec3(.40,.28,.20), gRim * .8);
  if (!gl_FrontFacing) { vec3 q = vP;
#ifdef HN_CAPS
    hnCap(vP, cameraPosition); if (gCapOn > .5) q = gCapQ; else
#endif
    if (uCap.w > .5) { vec3 rd = normalize(vP - cameraPosition); float den = dot(rd, uCap.xyz); if (abs(den) > 1e-4) q = cameraPosition + rd * ((uCap.w - 1000. - dot(cameraPosition, uCap.xyz)) / den); }
    float tr = smoothstep(.44, .60, vn(q * 2.7) * .55 + vn(q * 5.6 + 4.) * .45) * (1. - smoothstep(.3, 1.0, px));
    c = mix(vec3(.66,.545,.40), vec3(.40,.255,.18), tr * .8) * (.92 + .16 * n2); }
  diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + .2 * (fbm(vP * .7 + 3.) - .5) + (1. - clamp(vAo,0.,1.)) * .2 + (gl_FrontFacing ? 0. : .3), .12, 1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef HN_CAPS
  if (!gl_FrontFacing && gCapOn > .5) normal = normalize((viewMatrix * vec4(gCapN, 0.)).xyz); else
#endif
  if (!gl_FrontFacing && uCap.w > .5) normal = normalize((viewMatrix * vec4(uCap.xyz, 0.)).xyz);
  else { float px2 = length(fwidth(vP)); float hgt = fbm(vP * 1.3) * .5 * (1. - smoothstep(.25, .8, px2)) + vn(vP * 5.5) * .16 * (1. - smoothstep(.06, .2, px2)) + fbm(vP * .22) * .5;
    vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float dhx = dFdx(hgt), dhy = dFdy(hgt); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
    vec3 g = sign(det) * (dhx * r1 + dhy * r2); normal = normalize(abs(det) * normal - mix(.5, .2, uTooth) * g); }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
  { float o = gl_FrontFacing ? clamp(vAo, 0., 1.) : .8; float amb = mix(.10, 1., o*o); reflectedLight.indirectDiffuse *= amb; reflectedLight.indirectSpecular *= amb;
    reflectedLight.directDiffuse *= mix(.38, 1., smoothstep(0., .55, o)); reflectedLight.directSpecular *= mix(.2, 1., smoothstep(0., .5, o)); }`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= uFade;');
  };
  return m;
}
function depthMaterial(U) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + CUTS).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (hnCut(vP)) discard;'); };
  return m;
}

/* tube along a polyline with its own radius at every point (parallel-transport frames). A nerve is not a hose: the section is a little
   flattened and the calibre varies gently along the length. uv = (round the trunk 0..1, length in mm); rad = local radius. */
export function tubeGeo(P, R, sides = 12, flat = 0.86, seed = 0, wide = null) {
  const n = P.length, ring = sides + 1, nv = n * ring + 2, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), rad = new Float32Array(nv), idx = [];
  const T = P.map((p, i) => new THREE.Vector3().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize());
  const N = wide ? wide.clone() : new THREE.Vector3(0, 1, 0); if (Math.abs(T[0].dot(N)) > 0.9 * N.length()) N.set(1, 0, 0); N.sub(T[0].clone().multiplyScalar(N.dot(T[0]))).normalize();
  const B = new THREE.Vector3(), q = new THREE.Quaternion(); let len = 0;
  for (let i = 0; i < n; i++) {
    if (i) { q.setFromUnitVectors(T[i - 1], T[i]); N.applyQuaternion(q).normalize(); len += P[i].distanceTo(P[i - 1]); }
    B.crossVectors(T[i], N); const r = R[i] * (1 + 0.05 * Math.sin(len * 0.9 + seed) + 0.03 * Math.sin(len * 2.3 + seed * 1.7));
    for (let s = 0; s <= sides; s++) { const a = s / sides * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), k = i * ring + s;
      const px = N.x * c + B.x * d * flat, py = N.y * c + B.y * d * flat, pz = N.z * c + B.z * d * flat, nx = N.x * c * flat + B.x * d, ny = N.y * c * flat + B.y * d, nz = N.z * c * flat + B.z * d, nl = Math.hypot(nx, ny, nz);
      pos[k * 3] = P[i].x + px * r; pos[k * 3 + 1] = P[i].y + py * r; pos[k * 3 + 2] = P[i].z + pz * r; nor[k * 3] = nx / nl; nor[k * 3 + 1] = ny / nl; nor[k * 3 + 2] = nz / nl; uv[k * 2] = s / sides; uv[k * 2 + 1] = len; rad[k] = R[i]; }
    if (i < n - 1) for (let s = 0; s < sides; s++) { const a2 = i * ring + s, b2 = a2 + 1, c2 = a2 + ring, d2 = b2 + ring; idx.push(a2, b2, c2, b2, d2, c2); }
  }
  const a0 = n * ring, b0 = a0 + 1; pos.set([P[0].x, P[0].y, P[0].z, P[n - 1].x, P[n - 1].y, P[n - 1].z], a0 * 3); nor.set([-T[0].x, -T[0].y, -T[0].z, T[n - 1].x, T[n - 1].y, T[n - 1].z], a0 * 3); uv.set([0.5, 0, 0.5, len], a0 * 2); rad[a0] = R[0]; rad[b0] = R[n - 1];
  for (let s = 0; s < sides; s++) { idx.push(a0, s + 1, s); idx.push(b0, (n - 1) * ring + s, (n - 1) * ring + s + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('rad', new THREE.BufferAttribute(rad, 1)); g.setAttribute('rmx', new THREE.BufferAttribute(new Float32Array(nv).fill(Math.max(...R)), 1)); g.setIndex(idx); return g;
}
/* nerve tissue: clear yellow, bundles of fascicles showing through the sheath as fine ridges, a faint cross-banding, thread-like vessels on the
   large trunks, and a moist sheen. Divisions are told apart by their names, not by colour. */
function nerveMaterial(ncut) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, clearcoat: 0.05, clearcoatRoughness: 0.45, specularIntensity: 0.6, envMapIntensity: 0.18, toneMapped: false });
  const u = { uHi: { value: 0 }, uDim: { value: 0 }, uNf: { value: 0 }, uVes: { value: 1 }, uNCut: ncut || { value: new THREE.Vector4(0, 1, 0, 1e9) } }; m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float rad;\nattribute float rmx;\nvarying float vRad;\nvarying float vRmx;\nvarying vec2 vTu;\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRad = rad; vRmx = rmx; vTu = uv; vP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vRad; varying float vRmx; varying vec2 vTu; varying vec3 vP; uniform vec4 uNCut; uniform float uHi; uniform float uDim; uniform float uNf; uniform float uVes;
${NOISE}
float nvHeight(vec2 t, float nf) { float drift = (fbm(vec3(t.y * .11, t.x * 3., 1.7)) - .5) * 1.3 / nf; return sin((t.x + drift) * 6.28318 * nf); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  if (dot(vP, uNCut.xyz) > uNCut.w) discard;
  float nf = uNf > 0. ? uNf : max(3., floor(vRmx * 5. + 2.5)); float st = nvHeight(vTu, nf); float px = length(fwidth(vP)); float fine = 1. - smoothstep(.12, .5, px);
  float groove = smoothstep(-.15, -1., st) * fine; float fon = .5 + .5 * sin(vTu.y * 11. + st * .9);
  vec3 base = vec3(1.0,.70,.045), deep = vec3(.72,.43,.015), pale = vec3(1.0,.84,.26);
  vec3 c = mix(base, deep, groove * .4); c = mix(c, pale, smoothstep(.5, 1., st) * .3 * fine); c *= .97 + .04 * fon * fine; c *= .94 + .1 * fbm(vP * .3);
  if (vRad > .9 && uVes > .5) { float w = .010 + .006 / vRad; float vx = fract(vTu.x + .07 * sin(vTu.y * .31) + .1 * (fbm(vec3(vTu.y * .2, 2.3, 0.)) - .5)); float vx2 = fract(vTu.x + .43 + .05 * sin(vTu.y * .47 + 2.) + .12 * (fbm(vec3(vTu.y * .16, 7.1, 0.)) - .5));
    float vl = max(1. - smoothstep(0., w, abs(vx - .5)), (1. - smoothstep(0., w * .7, abs(vx2 - .5))) * .8) * fine; c = mix(c, vec3(.55,.09,.05), vl * .6); }
  c *= 1. - uDim * .2; c *= 1. + uHi * .1;
  diffuseColor.rgb = c;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float nf2 = uNf > 0. ? uNf : max(3., floor(vRmx * 5. + 2.5)); float px2 = length(fwidth(vP)); float hgt = nvHeight(vTu, nf2) * .12 * min(vRad, 1.5) * (1. - smoothstep(.12, .5, px2)) + fbm(vP * 2.2) * .12 * (1. - smoothstep(.1, .4, px2));
    vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float dhx = dFdx(hgt), dhy = dFdy(hgt); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
    vec3 g = sign(det) * (dhx * r1 + dhy * r2); normal = normalize(abs(det) * normal - 1.4 * g); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * (.14 + uHi * .08);')
      .replace('#include <tonemapping_fragment>', '{ float mx = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); gl_FragColor.rgb *= mix(1., .95 / max(mx, 1e-3), smoothstep(.7, 1.2, mx)); }\n#include <tonemapping_fragment>'); };
  return m;
}
/* resample a site-frame line [[x,y,z,r],...] to an even, smooth scene-frame polyline; radius follows the source taper, scaled to the drawn calibre */
export function smoothLine(L, cal, step = 0.8, conv = toScene) {
  const pts = L.map(p => conv(p)), c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), len = c.getLength(), n = Math.max(2, Math.ceil(len / step));
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const rmax = Math.max(...L.map(p => p[3] || 0.3)), P = [], R = [];
  for (let i = 0; i <= n; i++) { const u = i / n; P.push(c.getPointAt(u)); const s = u * cum[cum.length - 1]; let k = 1; while (k < cum.length - 1 && cum[k] < s) k++;
    const f = Math.min(1, Math.max(0, (s - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]))), rs = (L[k - 1][3] || 0.3) + ((L[k][3] || 0.3) - (L[k - 1][3] || 0.3)) * f;
    R.push(cal ? cal * (0.38 + 0.62 * rs / rmax) : Math.max(0.3, rs)); }
  return { P, R };
}

function studioEnv(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(50, 32, 16), col = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 50, v = 0.05 + 0.5 * Math.pow(Math.max(0, y * 0.5 + 0.5), 1.6); col.set([v * 0.95, v * 0.97, v * 1.05], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (x, y, z, w, h, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(-28, 26, 30, 30, 22, 0xfff1dc, 7); panel(34, 8, 18, 16, 30, 0xdfe9ff, 2.6); panel(0, 34, -30, 40, 12, 0xffffff, 2.2); panel(8, -30, 10, 30, 30, 0x403a36, 1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture; p.dispose(); return t;
}

/* drawn calibre (radius, mm) of each source path. The source curves carry line widths, not nerve sizes; see the build record for the published ranges. */
const CAL = { 'Trigeminal nerve (V)': 2.0, 'Ophthalmic nerve': 1.1, 'Maxillary nerve': 1.25, 'Anterior division of mandibular nerve': 1.3, 'Posterior division of mandibular nerve': 1.9,
  'Buccal nerve': 0.75, 'Lingual nerve': 1.2, 'Inferior alveolar nerve': 1.25, 'Mental nerve': 0.85, 'Nerve to mylohyoid muscle': 0.6, 'Frontal nerve': 1.0, 'Supra-orbital nerve': 0.8,
  'Supratrochlear nerve': 0.6, 'Lacrimal nerve': 0.55, 'Nasociliary nerve': 0.7, 'Infratrochlear nerve': 0.5, 'Anterior ethmoidal nerve': 0.45, 'Posterior ethmoidal nerve': 0.4,
  'Auriculotemporal nerve': 0.65, 'Facial nerve (VII)': 0.9, 'Optic nerve (II)': 2.0 };
const GROUPS = {
  v1: ['Ophthalmic nerve', 'Frontal nerve', 'Supra-orbital nerve', 'Supratrochlear nerve', 'Lacrimal nerve', 'Nasociliary nerve', 'Infratrochlear nerve', 'Anterior ethmoidal nerve', 'Posterior ethmoidal nerve'],
  v2: ['Maxillary nerve'],
  v3: ['Anterior division of mandibular nerve', 'Posterior division of mandibular nerve', 'Buccal nerve', 'Lingual nerve', 'Inferior alveolar nerve', 'Mental nerve', 'Nerve to mylohyoid muscle', 'Meningeal branch of maxillary nerve'],
  root: ['Trigeminal nerve (V)'],
};
const SKIP = /brachial plexus|scapular|Subclavian|Long thoracic|BodyParts3D 4\.0\)|oculomotor|Oculomotor|Trochlear|Abducens|^(Short|Long) ciliary|ciliary ganglion|Sympathetic|Glossopharyngeal|Vagus|Accessory|Hypoglossal/;


/* ---------- what the figure can show ---------- */
const CRAN = ['frontal_bone', 'parietal_bone_r', 'parietal_bone_l', 'occipital_bone', 'temporal_bone_r', 'temporal_bone_l', 'sphenoid_bone', 'ethmoid_bone'];
const ARCH = { a: [-72, -141, 1507], b: [-49, -104, 1523], on: ['temporal_bone_r'] };            /* zygomatic process of the temporal bone */
const RAMUS = { a: [-56, -147, 1481], b: [-29, -108.5, 1512], on: ['mandible'] };                 /* coronoid process and upper ramus; the condyle stays */
const LAT = ['zygomatic_bone_r'];
export const PRESETS = [
  { id: 'all', chip: 'Main openings', views: [
    { id: 'front', chip: 'Face', cam: [24, 3, 470, [-0.6, -150, 1505]], both: true, nerves: ['v1', 'v2', 'v3'], labels: ['supraorbital_notch', 'frontal_notch', 'infraorbital_foramen', 'mental_foramen', 'supraorbital_notch_l', 'frontal_notch_l!', 'infraorbital_foramen_l', 'mental_foramen_l!'],
      title: 'Three ways out onto the face', text: ['The supra-orbital notch, the infra-orbital foramen and the mental foramen each let one branch of the trigeminal nerve reach the skin: forehead, mid-face and chin.', 'They lie roughly one above the other. On CT the infra-orbital foramen lay about 6 mm lateral to a vertical line dropped from the supra-orbital notch.'] },
    { id: 'base', chip: 'From below', cam: [0, -80, 430, [-0.6, -112, 1505]], both: true, hide: ['mandible', 'teeth_lower'], nerves: ['Mandibular nerve (V3), trunk'], labels: ['foramen_ovale', 'foramen_spinosum#1', 'carotid_canal', 'jugular_foramen', 'stylomastoid_foramen', 'hypoglossal_canal#0', 'greater_palatine_foramen', 'lesser_palatine_foramen', 'incisive_fossa'],
      title: 'The base of the skull from below', text: ['The lower jaw is taken away and the front of the skull is at the top. Foramen ovale lies at the root of the lateral pterygoid plate, but where the base of the plate ends against it varies. Foramen spinosum lies behind and outside it.'] },
    { id: 'inside', chip: 'From inside', cam: [180, 72, 360, [-0.6, -108, 1520]], both: true, planes: [{ n: [0, 0, 1], at: [0, -100, 1553], on: CRAN }], nerves: ['root', 'v1', 'v2', 'v3'], labels: ['optic_canal', 'foramen_rotundum', 'foramen_ovale', 'foramen_spinosum#0', 'internal_acoustic_meatus', 'jugular_foramen', 'hypoglossal_canal#1'],
      title: 'The floor of the skull from above', text: ['The vault is cut away. In a curve running back and outwards on each side: optic canal, superior orbital fissure, foramen rotundum, foramen ovale, foramen spinosum.', 'The superior orbital fissure opens forwards into the orbit under the lesser wing of the sphenoid, so the lesser wing covers it in this view. The Trigeminal ganglion view shows it.'] },
    { id: 'side', chip: 'From the side', cam: [74, 6, 215, [-27, -142, 1513]], hide: ['mandible', 'teeth_lower'], ghost: { zygomatic_bone_r: 0.22 }, boxes: [ARCH], trough: { lines: [['Maxillary nerve', 0, [-16.4, -131.1, 1526.4], [-27.98, -166.29, 1502.84]]], r: 3.4, dir: [-0.75, -0.1, 0.65], on: ['maxilla_r'] }, nerves: ['v2', 'root'], hi: ['v2'], labels: ['zygomaticotemporal_foramen', 'zygomatico_orbital_foramen!', 'zygomaticofacial_foramen', 'inferior_orbital_fissure', 'pterygomaxillary_fissure', 'posterior_superior_alveolar_foramina', 'infraorbital_foramen!'],
      title: 'Openings beside and behind the upper jaw', text: ['The lower jaw and the zygomatic arch are taken away and the cheek bone is made see-through. The inferior orbital fissure lies between the greater wing of the sphenoid and the maxilla. The pterygomaxillary fissure lies between the maxilla and the pterygoid process of the sphenoid.', 'The two end branches of the zygomatic nerve enter the cheek bone on its orbital surface. The zygomaticotemporal nerve leaves it on the side facing the temple and the zygomaticofacial nerve leaves it on the face. The posterior superior alveolar nerve enters small openings on the back of the maxilla.'] } ] },
  { id: 'gang', chip: 'Trigeminal ganglion', cam: [118, 40, 165, [-18.5, -110, 1523]], planes: [{ n: [0, 0, 1], at: [0, -100, 1553], on: CRAN }], nerves: ['root', 'v1', 'v2', 'v3'],
    labels: ['superior_orbital_fissure', 'foramen_rotundum', 'foramen_ovale', { t: 'Trigeminal ganglion', at: [-17.0, -103.0, 1523.6], on: 'Trigeminal ganglion' }, { t: 'Sensory root', at: [-9.37, -91.77, 1528.62], on: 'Sensory root of the trigeminal nerve' }, { t: 'Ophthalmic nerve (V1)', at: [-15.4, -113.2, 1528.2], on: 'Ophthalmic nerve (V1), first part' }, { t: 'Maxillary nerve (V2)', at: [-18.3, -113, 1526], on: 'Maxillary nerve (V2), first part' }, { t: 'Mandibular nerve (V3)', at: [-22.3, -109.5, 1519], on: 'Mandibular nerve (V3), trunk' }],
    title: 'One ganglion, three ways out', text: ['The ganglion lies in a shallow hollow near the tip of the petrous temporal bone, in a pocket of dura (Meckel\'s cave), inside the skull.', 'Its three divisions leave by three separate openings: V1 by the superior orbital fissure, V2 by foramen rotundum, V3 by foramen ovale.'] },
  { id: 'v1', chip: 'V1 · forehead', cam: [14, 58, 250, [-22, -150, 1540]], planes: [{ n: [0, 0, 1], at: [0, -100, 1558], on: CRAN }], boxes: [{ a: [-47, -171.5, 1534], b: [-5, -127, 1560], on: ['frontal_bone'] }], nerves: ['v1', 'root'], hi: ['v1'],
    labels: ['superior_orbital_fissure', 'supraorbital_notch!', 'frontal_notch!', 'anterior_ethmoidal_foramen', 'posterior_ethmoidal_foramen', { t: 'Frontal nerve', at: [-23.4, -140, 1543], on: 'Frontal nerve' }, { t: 'Supra-orbital nerve', at: [-27, -162, 1551], on: 'Supra-orbital nerve' }, { t: 'Supratrochlear nerve', at: [-19.5, -162, 1548.5], on: 'Supratrochlear nerve' }, { t: 'Lacrimal nerve', at: [-33, -147, 1539.5], on: 'Lacrimal nerve' }, { t: 'Nasociliary nerve', at: [-17.26, -139.77, 1535.49], on: 'Nasociliary nerve' }],
    title: 'Ophthalmic division: the roof of the orbit opened', text: ['V1 divides into the frontal, lacrimal and nasociliary nerves at or just before the superior orbital fissure. The three branches pass through the fissure into the orbit.', 'The frontal nerve runs forward under the roof and ends as the supra-orbital and supratrochlear nerves, which turn up over the rim to the forehead and scalp.'] },
  { id: 'v2', chip: 'V2 · mid-face', cam: [74, 6, 215, [-27, -142, 1513]], hide: ['mandible', 'teeth_lower'], ghost: { zygomatic_bone_r: 0.22 }, boxes: [ARCH], trough: { lines: [['Maxillary nerve', 0, [-16.4, -131.1, 1526.4], [-27.98, -166.29, 1502.84]]], r: 3.4, dir: [-0.75, -0.1, 0.65], on: ['maxilla_r'] }, nerves: ['v2', 'root'], hi: ['v2'],
    labels: ['infraorbital_foramen!', { t: 'Maxillary nerve (V2)', at: [-19.2, -135.3, 1520.6], on: 'Maxillary nerve' }, { t: 'Pterygopalatine ganglion', at: [-16.37, -132.1, 1520.86], on: 'Pterygopalatine ganglion' }, { t: 'Zygomatic nerve', at: [-35.18, -146.66, 1522.22], on: 'Zygomatic nerve' }, { t: 'Zygomaticotemporal nerve', at: [-50.5, -149.8, 1535.6], on: 'Zygomaticotemporal nerve' }, { t: 'Zygomaticofacial nerve', at: [-43.3, -152.8, 1517.3], on: 'Zygomaticofacial nerve' }, { t: 'Posterior superior alveolar nerve', at: [-27.2, -138.4, 1505], on: 'Posterior superior alveolar nerve' }, { t: 'Infra-orbital nerve in its canal', at: [-28.24, -161.24, 1508.37], on: 'Maxillary nerve' }],
    title: 'Maxillary division: behind the upper jaw', text: ['The lower jaw and the zygomatic arch are taken away and the cheek bone is made see-through, so you can look into the pterygopalatine fossa behind the upper jaw.', 'V2 crosses the top of the fossa. The pterygopalatine ganglion hangs below it. The zygomatic nerve passes through the inferior orbital fissure and along the outer wall of the orbit to the cheek bone. The posterior superior alveolar nerve runs down the back of the maxilla. V2 continues as the infra-orbital nerve, in its groove and canal, to the infra-orbital foramen.'] },
  { id: 'v3', chip: 'V3 · lower jaw', cam: [78, -6, 300, [-30, -132, 1484]], hide: LAT, boxes: [ARCH, RAMUS], trough: { lines: [['Inferior alveolar nerve', 0, [-35.9, -119.6, 1478.5], [-21.2, -154.8, 1445.8]]], r: 4.2, dir: [-1, 0, 0], on: ['mandible'] }, nerves: ['v3', 'root'], hi: ['v3'],
    labels: ['foramen_ovale', 'mandibular_foramen!', 'mental_foramen', { t: 'Mandibular nerve (V3)', at: [-24.0, -112.82, 1512.4], on: 'Mandibular nerve (V3), trunk' }, { t: 'Auriculotemporal nerve', at: [-46, -100.1, 1497.9], on: 'Auriculotemporal nerve' }, { t: 'Lingual nerve', at: [-31.0, -121.6, 1486.4], on: 'Lingual nerve' }, { t: 'Inferior alveolar nerve', at: [-35.6, -117.6, 1482], on: 'Inferior alveolar nerve' }, { t: 'Buccal nerve', at: [-31.4, -146.41, 1473.35], on: 'Buccal nerve' }, { t: 'Inferior alveolar nerve in the mandibular canal', at: [-30.2, -139.4, 1456.2], on: 'Inferior alveolar nerve' }],
    title: 'Mandibular division: the jaw opened along its canal', text: ['V3 drops through foramen ovale and divides just below it. The lingual and inferior alveolar nerves run down between the pterygoid muscles. Near the mandibular foramen the lingual nerve lies in front of and inside the inferior alveolar nerve. The auriculotemporal nerve turns back behind the neck of the jaw and climbs in front of the ear.', 'The inferior alveolar nerve enters the mandibular foramen, runs in the canal under the teeth and sends the mental nerve out through the mental foramen.'] },
];

/* openings that are seen from one side only: which end of the axis is the visible mouth (0 = the +axis end) */
const ONE = { infraorbital_foramen: 0, mental_foramen: 0, mandibular_foramen: 0, stylomastoid_foramen: 1, greater_palatine_foramen: 1, anterior_ethmoidal_foramen: 1, posterior_ethmoidal_foramen: 1 };
/* rings that the uneven bone round the mouth would bury: mm the ring stands off the bone along the mouth's normal (0.3 for every other opening) */
const LIFT = { stylomastoid_foramen: 1.2, hypoglossal_canal: 1.2 };

/* ---------- the figure ---------- */
export async function mountSkull(host, opts = {}) {
  const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches), PR = opts.presets || PRESETS;
  host.innerHTML = `<div class="hs"><div class="hs-stage"><canvas role="img" aria-label="${opts.label || 'Rotatable model of the skull with its openings and the nerves that leave through them'}"></canvas><svg class="hs-lines" aria-hidden="true"></svg><div class="hs-labels" aria-hidden="true"></div><span class="hs-load">${opts.loading || 'Loading the skull…'}</span></div><div class="hs-side"></div></div>`;
  const stage = host.querySelector('.hs-stage'), canvas = host.querySelector('canvas'), svg = host.querySelector('.hs-lines'), labBox = host.querySelector('.hs-labels');
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch (e) { host.innerHTML = '<p class="note">This 3D figure needs WebGL, which this browser has switched off.</p>'; return null; }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x05070a, 1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.environment = studioEnv(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 10, 4000); camera.position.set(-260, 40, 560);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.0); key.position.set(-180, 260, 330); scene.add(key); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -150, right: 150, top: 170, bottom: -170, near: 100, far: 900 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.7; key.shadow.radius = 5;
  const fill = new THREE.DirectionalLight(0xfff3e4, 0.5); fill.position.set(260, 40, 160); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(60, 180, -320); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdfe6f2, 0x2a2420, 0.35));
  const head = new THREE.DirectionalLight(0xfff6ea, 0.85); head.position.set(-0.25, 0.35, 1); camera.add(head); camera.add(head.target); head.target.position.set(0, 0, -1); scene.add(camera);
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false; controls.minDistance = 70; controls.maxDistance = 900; controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.7;
  canvas.style.touchAction = 'pan-y';   /* OrbitControls sets none; a vertical swipe must still scroll the page */

  const morph = opts.morph ? await loadMorph(opts.morph) : null, mo = [0, 0, 0];
  const toScene = morph ? (p, out = new THREE.Vector3()) => baseToScene(morph(p[0], p[1], p[2], mo), out) : baseToScene;
  const v4 = n => Array.from({ length: n }, () => new THREE.Vector4()), v3 = n => Array.from({ length: n }, () => new THREE.Vector3());
  const U = { uFor: { value: v4(MAXF) }, uForAx: { value: v4(MAXF) }, uForN: { value: 0 }, uCut: { value: v4(NPL) }, uBoxA: { value: v3(NBX) }, uBoxB: { value: v3(NBX) }, uTr: { value: v4(MAXT) }, uTrN: { value: 0 }, uTrDir: { value: new THREE.Vector3(-1, 0, 0) } };
  const root = new THREE.Group(); scene.add(root);
  const parts = {}, nerves = {}, NC = { value: new THREE.Vector4(0, 1, 0, 1e9) };
  const [J, buf, aoJ, aoB, paths, FOR, built, TXT] = await Promise.all([getJ('skull.json'), getB('skull.bin'), getJ('skull_ao.json').catch(() => null), getB('skull_ao.bin').catch(() => null), getJ('paths_hn_r.json'), getJ('foramina.json'), getJ('hn_nerves_built.json').catch(() => ({ nerves: [] })), getJ('foramina_text.json').catch(() => ({ openings: {} }))]).catch(err => { const l = host.querySelector('.hs-load'); if (l) l.textContent = opts.failed || 'The rotating skull could not be loaded. The table below gives the same openings in words.'; throw err; });
  for (const f of FOR.openings) { const t = TXT.openings[f.id]; if (t) { f.transmits = t.transmits; f.size = t.size || ''; if (t.name) f.name = t.name; } else if (f.text) { f.transmits = f.text.transmits || ''; f.size = f.text.size || ''; } }
  const aoAll = aoB ? new Uint8Array(aoB) : null, aoIx = aoJ ? Object.fromEntries(aoJ.meshes.map(m => [m.id, m])) : {};
  for (const m of J.meshes) {
    const src = morph ? morph.array(new Float32Array(buf.slice(m.pos_offset, m.pos_offset + m.vert_count * 12))) : new Float32Array(buf, m.pos_offset, m.vert_count * 3), pos = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 3) { pos[i] = src[i] - C0[0]; pos[i + 1] = src[i + 2] - C0[2]; pos[i + 2] = -(src[i + 1] - C0[1]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(m.idx_type === 'u32' ? new Uint32Array(buf, m.idx_offset, m.tri_count * 3) : new Uint16Array(buf, m.idx_offset, m.tri_count * 3), 1));
    g.computeVertexNormals(); g.computeBoundingSphere();
    const ao = new Float32Array(m.vert_count); if (aoAll && aoIx[m.id]) { const a = aoIx[m.id]; for (let i = 0; i < a.count; i++) ao[i] = aoAll[a.offset + i] / 255; } else ao.fill(1);
    g.setAttribute('ao', new THREE.BufferAttribute(ao, 1));
    const u = { ...U, uFade: { value: 1 }, uTooth: { value: m.kind === 'tooth' ? 1 : 0 }, uForOn: { value: m.kind === 'tooth' ? 0 : 1 }, uCutM: { value: new Array(NPL).fill(0) }, uBoxM: { value: new Array(NBX).fill(0) }, uTrOn: { value: 0 }, uCap: { value: new THREE.Vector4(0, 1, 0, 0) } };
    const mesh = new THREE.Mesh(g, boneMaterial(m.kind, u)); mesh.name = m.id; mesh.userData = { name: m.name.replace(/\.r$/, ' (right)').replace(/\.l$/, ' (left)'), kind: m.kind, u };
    mesh.customDepthMaterial = depthMaterial(u); mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); parts[m.id] = mesh;
  }
  /* nerves: source paths, then the constructed ones */
  const groupOf = n => Object.keys(GROUPS).find(k => GROUPS[k].includes(n)) || 'other';
  const nGroup = new THREE.Group(); root.add(nGroup); const nMirror = new THREE.Group(); nMirror.scale.x = -1; nMirror.visible = false; root.add(nMirror); const trimOf = built.trim || {}, hideN = built.hide || [];
  const addNerve = (e, builtFlag) => { if (SKIP.test(e.n) || (!builtFlag && hideN.includes(e.src_name || e.n))) return; const g = new THREE.Group(), grp = e.group || groupOf(e.n), mat = nerveMaterial(NC); g.name = e.n;
    const lines = e.l.map((L, li) => { const t = !builtFlag && trimOf[e.src_name || e.n] && trimOf[e.src_name || e.n].line === li ? trimOf[e.src_name || e.n] : null; if (!t) return L; let k = 0, best = 1e9; if (t.from) L.forEach((p, i) => { const d = Math.hypot(p[0] - t.from[0], p[1] - t.from[1], p[2] - t.from[2]); if (d < best) { best = d; k = i; } }); let k2 = L.length - 1; if (t.to) { best = 1e9; L.forEach((p, i) => { const d = Math.hypot(p[0] - t.to[0], p[1] - t.to[1], p[2] - t.to[2]); if (d < best) { best = d; k2 = i; } }); } return t.from ? L.slice(k, Math.max(k + 1, k2) + 1) : L.slice(0, k2 + 1); });
    g.userData = { origin: builtFlag ? 'constructed' : e.origin, part: !!(builtFlag && e.part), flags: e.flags, group: grp, lines, sources: e.sources, mat };
    lines.forEach((L, li) => { if (L.length < 2) return; const cal = e.cal || CAL[e.n] || 0.6, { P, R } = smoothLine(L, cal * (li ? 0.72 : 1), 0.8, toScene); const m = new THREE.Mesh(tubeGeo(P, R, cal > 1 ? 16 : 10, e.flat || 0.86, li * 1.3 + e.n.length, e.wide ? dirScene(e.wide) : null), mat); m.castShadow = true; m.receiveShadow = true; g.add(m); });
    nGroup.add(g); nerves[e.n] = g; };
  const ren = built.rename || {}; paths.nerves.forEach(e => addNerve(ren[e.n] ? { ...e, n: ren[e.n].n, group: ren[e.n].group, src_name: e.n } : e, false)); (built.nerves || []).forEach(e => addNerve(e, true));
  for (const b of built.bodies || []) { const mat = nerveMaterial(NC); mat.userData.u.uNf.value = b.fascicles || 17; mat.userData.u.uVes.value = 0;
    const [L, W, H] = b.s, nt = 56, nq = 22, ring = nq + 1, tm = b.bend || 0.95, R = L / Math.sin(tm), c0 = Math.cos(tm * 0.6), pos = [], nor = [], uv = [], rad = [], idx = [];
    for (let i = 0; i <= nt; i++) { const t = i / nt * 2 - 1, th = t * tm, e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 7))), w = W * (1 - 0.55 * t * t) * e, h = H * (1 - 0.35 * t * t) * e, cx = R * Math.sin(th), cy = R * (Math.cos(th) - c0), nx = Math.sin(th), ny = Math.cos(th);
      for (let q = 0; q <= nq; q++) { const f = q / nq * Math.PI * 2, cf = Math.cos(f), sf = Math.sin(f), wave = 1 + 0.05 * Math.sin(t * 9 + 1.3) * cf; pos.push(cx + nx * w * cf * wave, cy + ny * w * cf * wave, h * sf); const a2 = cf / Math.max(w, 0.2), b2 = sf / Math.max(h, 0.2), l2 = Math.hypot(a2, b2); nor.push(nx * a2 / l2, ny * a2 / l2, b2 / l2); uv.push(t * 0.5 + 0.5, q / nq * 12); rad.push(2); }
      if (i < nt) for (let q = 0; q < nq; q++) { const k = i * ring + q; idx.push(k, k + 1, k + ring, k + 1, k + ring + 1, k + ring); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('rad', new THREE.Float32BufferAttribute(rad, 1)); geo.setAttribute('rmx', new THREE.Float32BufferAttribute(rad, 1)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mat), X = dirScene(b.x), Y = dirScene(b.y), Z = new THREE.Vector3().crossVectors(X, Y).normalize(); Y.crossVectors(Z, X).normalize(); m.matrixAutoUpdate = false;
    m.matrix.makeBasis(X, Y, Z).setPosition(toScene(b.p)); m.name = b.n; m.castShadow = true; m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.name = b.n; g.userData = { origin: 'constructed', group: b.group || 'root', lines: [], sources: b.sources, mat }; nGroup.add(g); nerves[b.n] = g; }

  /* openings: ring at each mouth of the opening (found by a ray along its axis from each side), and the shader cut where the mesh has none */
  const ray = new THREE.Raycaster(), ringMat = new THREE.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.95 }), ringG = new THREE.Group(); root.add(ringG);
  const open = {}; const cuts = [];
  const mouthOf = (c, ax, bone) => { const out = []; for (const s of [1, -1]) { ray.set(c.clone().addScaledVector(ax, 26 * s), ax.clone().multiplyScalar(-s)); ray.far = 60; const h = ray.intersectObject(bone, false)[0]; if (!h) { out.push(null); continue; } const n = h.face.normal.clone(); if (n.dot(ray.ray.direction) > 0) n.negate(); n.lerp(ax.clone().multiplyScalar(s), 0.35).normalize(); out.push({ p: h.point.clone(), n }); } return out; };
  for (const sideK of ['r', 'l']) for (const f of FOR.openings) {
    const p = sideK === 'r' ? f.p : mir(f.p), axS = sideK === 'r' ? f.ax : [-f.ax[0], f.ax[1], f.ax[2]], c = toScene(p), ax = dirScene(axS);
    const boneId = sideK === 'r' ? f.bone : f.bone.replace(/_r$/, '_l'), bone = parts[boneId] || parts[f.bone];
    const mm = mouthOf(c, ax, bone); { const reach = (f.depth || 5) + 1, near = mm.map(m => m && Math.abs(m.p.clone().sub(c).dot(ax)) <= reach); if (near.some(Boolean)) mm.forEach((m, i) => { if (m && !near[i]) mm[i] = null; }); } let mouths = mm.filter(Boolean); if (f.id in ONE && mm[ONE[f.id]]) mouths = [mm[ONE[f.id]]]; if (!mouths.length) mouths.push({ p: c.clone(), n: null }); if (f.kind === 'notch') mouths.length = 1;
    const o = { ...f, side: sideK, c, ax, mouths, mm, rings: [], boneId }; open[f.id + (sideK === 'l' ? '_l' : '')] = o;
    if (f.cut) cuts.push(o);
    mouths.forEach((mp, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(f.r + 0.6, 0.3, 10, 48), ringMat); t.position.copy(mp.p).addScaledVector(mp.n || ax, mp.n ? (LIFT[f.id] || 0.3) : 0); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), mp.n || ax); t.visible = false; ringG.add(t); o.rings.push(t); });
  }
  cuts.slice(0, MAXF).forEach((o, i) => { U.uFor.value[i].set(o.c.x, o.c.y, o.c.z, o.r); U.uForAx.value[i].set(o.ax.x, o.ax.y, o.ax.z, o.depth || 5); }); U.uForN.value = Math.min(MAXF, cuts.length);
  /* ---------- state: what is hidden, faded, cut; which nerves and names show ---------- */
  let dirty = true, vis = true, labels = [], tween = null;
  const shadowsDirty = () => { renderer.shadowMap.needsUpdate = true; dirty = true; };
  /* a caller can add its own layers (skin, muscles) to the same stage: extend(ctx) returns { apply(st), panel(st), click(button), input(el) } */
  for (const extra of opts.moreNerves || []) { const d = await getJ(extra).catch(() => null); if (d) (d.nerves || []).forEach(e => addNerve(e, true)); }
  const ext = opts.extend ? await opts.extend({ THREE, scene, root, renderer, camera, controls, parts, nerves, open, U, toScene, morph, getJ, getB, boneMaterial, depthMaterial, NPL, NBX, redraw: shadowsDirty, still, rename: built.rename || {}, rerender: () => show(true, true), draw: () => { dirty = true; }, fly: (cam, ms) => fly(cam, ms) }) : null;
  host.querySelector('.hs-load').remove();
  function apply(st) {
    for (const id in parts) { const m = parts[id], u = m.userData.u, f = (st.ghost && st.ghost[id] != null) ? st.ghost[id] : (st.ghostAll != null ? st.ghostAll : 1); m.visible = !(st.hide || []).includes(id); u.uFade.value = f; m.material.transparent = f < 1; m.material.depthWrite = f >= 1; m.renderOrder = f < 1 ? 5 : 0; m.castShadow = f >= 1;
      u.uCutM.value.fill(0); u.uBoxM.value.fill(0); u.uTrOn.value = 0; u.uCap.value.set(0, 1, 0, 0);
      if (!!m.material.defines.HN_CAPS !== !!st.caps) { if (st.caps) m.material.defines.HN_CAPS = 1; else delete m.material.defines.HN_CAPS; m.material.needsUpdate = true; } }
    (st.planes || []).slice(0, NPL).forEach((pl, i) => { const n = dirScene(pl.n), w = n.dot(toScene(pl.at)); U.uCut.value[i].set(n.x, n.y, n.z, w); (pl.on || Object.keys(parts)).forEach(id => { if (parts[id]) { parts[id].userData.u.uCutM.value[i] = 1; parts[id].userData.u.uCap.value.set(n.x, n.y, n.z, w + 1000); } }); });
    { const pl = (st.planes || [])[0]; if (pl) { const n = dirScene(pl.n); NC.value.set(n.x, n.y, n.z, n.dot(toScene(pl.at)) + 0.4); } else NC.value.set(0, 1, 0, 1e9); }
    (st.boxes || []).slice(0, NBX).forEach((b, i) => { const a = toScene(b.a), c = toScene(b.b); U.uBoxA.value[i].set(Math.min(a.x, c.x), Math.min(a.y, c.y), Math.min(a.z, c.z)); U.uBoxB.value[i].set(Math.max(a.x, c.x), Math.max(a.y, c.y), Math.max(a.z, c.z)); (b.on || []).forEach(id => { if (parts[id]) parts[id].userData.u.uBoxM.value[i] = 1; }); });
    if (st.trough) { const t = st.trough, pts = []; for (const [name, li, a, b] of t.lines) { const L = nerves[name] && nerves[name].userData.lines[li]; if (!L) continue; const near = v => { let k = 0, best = 1e9; L.forEach((q, i) => { const d = Math.hypot(q[0] - v[0], q[1] - v[1], q[2] - v[2]); if (d < best) { best = d; k = i; } }); return k; }; const seg = L.slice(Array.isArray(a) ? near(a) : (a || 0), Array.isArray(b) ? near(b) + 1 : (b || L.length)); const stepN = Math.max(1, Math.ceil(seg.length / ((MAXT - 2) / t.lines.length))); for (let i = 0; i < seg.length - 1; i += stepN) pts.push(seg[i]); pts.push(seg[seg.length - 1]); }
      pts.slice(0, MAXT).forEach((p, i) => { const s = toScene(p); U.uTr.value[i].set(s.x, s.y, s.z, t.r); }); U.uTrN.value = Math.min(MAXT, pts.length); dirScene(t.dir, U.uTrDir.value); (t.on || []).forEach(id => { if (parts[id]) parts[id].userData.u.uTrOn.value = 1; }); } else U.uTrN.value = 0;
    if (st.both && !nMirror.children.length) for (const n in nerves) { const c = new THREE.Group(); c.userData.of = nerves[n]; nerves[n].children.forEach(m => { const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = m.matrixAutoUpdate; k.matrix.copy(m.matrix); k.castShadow = true; k.receiveShadow = true; c.add(k); }); nMirror.add(c); }
    nMirror.visible = !!st.both;
    for (const n in nerves) { const g = nerves[n], grp = g.userData.group, u = g.userData.mat.userData.u, hi = st.hi && (st.hi.includes(grp) || st.hi.includes(n)); g.visible = !st.nerves || st.nerves === 'all' || st.nerves.includes(grp) || st.nerves.includes(n); u.uHi.value = hi ? 1 : 0; u.uDim.value = st.hi && !hi ? 1 : 0; }
    nMirror.children.forEach(c => { c.visible = c.userData.of.visible; });
    for (const k in open) open[k].rings.forEach(r => { r.visible = false; });
    labels = (st.labels || []).map(l => { if (typeof l === 'string') { /* 'id' = every mouth; 'id#0' or 'id#1' = only the mouth at that end of the axis (0 = the +axis end); '!' = name it even when it faces away */
        const always = l.endsWith('!'), [id, end] = (always ? l.slice(0, -1) : l).split('#'), o = open[id]; if (!o) return null; const one = end != null && o.mm && o.mm[+end] ? o.mouths.indexOf(o.mm[+end]) : -1, ms = one < 0 ? o.mouths : [o.mouths[one]];
        o.rings.forEach((r, i) => { if (one < 0 || i === one) r.visible = true; }); return { text: o.name, sub: o.transmits || '', at: always ? ms.map(m => ({ p: m.p, n: null })) : ms, kind: 'open' }; } const g = l.on && nerves[l.on]; if (l.on && (!g || !g.visible)) return null; let at = l.at; if (g && g.userData.lines) { let best = 1e9; for (const L of g.userData.lines) for (const q of L) { const d = Math.hypot(q[0] - l.at[0], q[1] - l.at[1], q[2] - l.at[2]); if (d < best) { best = d; at = q; } } }
      return { text: l.t, sub: l.sub || (g && g.userData.origin === 'constructed' ? (g.userData.part ? 'course set from published measurements' : 'constructed from published anatomy') : ''), at: [{ p: toScene(at), n: null }], kind: l.kind || 'nerve' }; }).filter(Boolean);
    labBox.innerHTML = labels.map((l, i) => `<span class="hs-lab hs-${l.kind}" data-i="${i}"><b>${esc(l.text)}</b>${l.sub ? `<i>${esc(l.sub)}</i>` : ''}</span>`).join(''); labels.forEach((l, i) => { l.el = labBox.children[i]; });
    if (ext && ext.apply) ext.apply(st);
    shadowsDirty();
  }
  const camFor = ([az, el, d0, target]) => { const a = az * Math.PI / 180, e = el * Math.PI / 180, t = toScene(target), dist = d0 * Math.max(1, 1.3 / (camera.aspect || 1.3)); return { t, p: new THREE.Vector3(t.x - Math.sin(a) * Math.cos(e) * dist, t.y + Math.sin(e) * dist, t.z + Math.cos(a) * Math.cos(e) * dist) }; };
  function fly(cam, ms = 900) { const to = camFor(cam); if (still || !ms) { controls.target.copy(to.t); camera.position.copy(to.p); controls.update(); dirty = true; return; } tween = { t0: performance.now(), ms, p0: camera.position.clone(), t0v: controls.target.clone(), p1: to.p, t1: to.t }; }

  /* names with leader lines: two columns, left and right of the model */
  const pv = new THREE.Vector3();
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!labels.length) { svg.innerHTML = ''; return; }
    const cd = camera.getWorldDirection(new THREE.Vector3()); const items = [];
    for (const l of labels) { let best = null; for (const a of l.at) { if (a.n && a.n.dot(pv.copy(camera.position).sub(a.p)) <= 0) continue; if (ext && ext.seen && !ext.seen(a.p, l, a)) continue; /* additive (block figures): a caller may hide a tag whose point is covered */ pv.copy(a.p).project(camera); const sx = (pv.x * 0.5 + 0.5) * w, sy = (-pv.y * 0.5 + 0.5) * h, dz = pv.copy(a.p).sub(camera.position).dot(cd); if (dz > 0 && (!best || dz < best.dz)) best = { sx, sy, dz }; }
      const on = best && best.sx > 4 && best.sx < w - 4 && best.sy > 4 && best.sy < h - 4; l.el.style.display = on ? '' : 'none'; if (on) items.push({ l, ...best }); }
    const cx = w / 2, L = items.filter(i => i.sx < cx).sort((a, b) => a.sy - b.sy), R = items.filter(i => i.sx >= cx).sort((a, b) => a.sy - b.sy); let d = '';
    for (const [col, leftSide] of [[L, true], [R, false]]) { const n = col.length; if (!n) continue; const gap = Math.min(64, (h - 40) / n), y0 = Math.max(20, Math.min(h - 20 - gap * (n - 1), col.reduce((s, i) => s + i.sy, 0) / n - gap * (n - 1) / 2));
      col.forEach((it, k) => { const y = y0 + gap * k, el = it.l.el, x = leftSide ? 10 : w - 10; el.style.top = y + 'px'; el.style.left = leftSide ? x + 'px' : ''; el.style.right = leftSide ? '' : (w - x) + 'px'; el.style.textAlign = leftSide ? 'left' : 'right';
        const ex = leftSide ? x + el.offsetWidth + 6 : x - el.offsetWidth - 6; d += `<path d="M${ex.toFixed(1)} ${y.toFixed(1)} L${(ex + (leftSide ? 14 : -14)).toFixed(1)} ${y.toFixed(1)} L${it.sx.toFixed(1)} ${it.sy.toFixed(1)}"/><circle cx="${it.sx.toFixed(1)}" cy="${it.sy.toFixed(1)}" r="2.6"/>`; }); }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = d;
  }

  controls.addEventListener('change', () => { dirty = true; }); controls.addEventListener('start', () => { tween = null; });
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(stage); size();
  const io = window.IntersectionObserver ? new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; dirty = true; }) : null; if (io) io.observe(stage);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', () => { scene.environment = studioEnv(renderer); shadowsDirty(); });
  let raf = 0, dead = false;
  const tick = now => { if (dead) return; raf = requestAnimationFrame(tick); if (!vis) return;
    if (tween) { const k = Math.min(1, (now - tween.t0) / tween.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0v, tween.t1, e); if (k >= 1) tween = null; dirty = true; }
    controls.update(); if (dirty) { dirty = false; renderer.render(scene, camera); layout(); } }; raf = requestAnimationFrame(tick);

  const api = { THREE, scene, camera, controls, renderer, root, parts, nerves, open, U, apply, fly, toScene, toSite, redraw: shadowsDirty,
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); if (io) io.disconnect(); controls.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); }); if (scene.environment) scene.environment.dispose(); renderer.dispose(); host.innerHTML = ''; },
    view(az, el, dist, target) { fly([az, el, dist, target || toSite(controls.target)], 0); },
    pick(fx, fy, only) { ray.far = Infinity; ray.setFromCamera(new THREE.Vector2(fx * 2 - 1, 1 - fy * 2), camera); const hits = ray.intersectObjects((only ? only.map(k => parts[k]) : Object.values(parts)).filter(o => o && o.visible), false);
      return hits.slice(0, 3).map(h => ({ part: h.object.name, site: toSite(h.point).map(v => +v.toFixed(2)), d: +h.distance.toFixed(1) })); } };

  /* ---------- the panel ---------- */
  const sideEl = host.querySelector('.hs-side'); let cur = { p: 0, v: 0 }, names = true;
  const stateOf = () => { const P = PR[cur.p], s0 = P.views ? P.views[cur.v] : P; return ext && ext.state ? ext.state(s0) : s0; };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function show(fast, keep) { const P = PR[cur.p], st = stateOf(); apply(names ? st : { ...st, labels: (st.labels || []).filter(l => typeof l === 'string') }); if (!names) { labels = []; labBox.innerHTML = ''; } if (!keep) fly(st.cam, fast ? 0 : 1100);
    const ops = (st.labels || []).filter(l => typeof l === 'string' && !/_l(#\d)?!?$/.test(l)).map(k => open[k.replace(/(#\d)?!?$/, '')]).filter(Boolean);
    const act = document.activeElement, fkey = act && sideEl.contains(act) ? ['p', 'v', 't', 'terr', 'k'].map(k => act.dataset[k] != null ? `[data-${k}="${act.dataset[k]}"]` : '').join('') : '';
    sideEl.innerHTML = `<div class="hs-row" role="group" aria-label="What to show">${PR.map((q, i) => `<button type="button" data-p="${i}" aria-pressed="${i === cur.p}">${esc(q.chip)}</button>`).join('')}</div>
      ${P.views ? `<div class="hs-row hs-sub" role="group" aria-label="View">${P.views.map((q, i) => `<button type="button" data-v="${i}" aria-pressed="${i === cur.v}">${esc(q.chip)}</button>`).join('')}</div>` : ''}
      <div class="hs-text" aria-live="polite"><h3>${esc(st.title)}</h3>${st.text.map(t => `<p>${esc(t)}</p>`).join('')}
      ${ops.length ? `<ul class="hs-ops">${ops.map(o => `<li><b>${esc(o.name)}</b>${o.transmits ? `<span>${esc(o.transmits)}</span>` : ''}${o.size ? `<span class="hs-size">${esc(o.size)}</span>` : ''}</li>`).join('')}</ul>` : ''}</div>
      ${ext && ext.panel ? ext.panel(st) : ''}
      <div class="hs-row hs-tools"><button type="button" data-t="names" aria-pressed="${names}">Names</button><button type="button" data-t="reset">Reset view</button></div>
      <p class="hs-credit">${opts.credit || 'Bone: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan), as prepared in Z-Anatomy, the libre 3D atlas of anatomy (CC BY-SA 4.0). Nerves of the orbit: BodyParts3D 4.0, © The Database Center for Life Science (CC BY-SA 2.1 Japan). Cranial nerve paths adapted from "Cranial Nerves and Foramina" by the University of Dundee, Centre for Anatomy and Human Identification (CAHID), CC BY 4.0. Names marked "constructed from published anatomy" are built for this figure; sources are listed below it. Figure: CC BY-SA 4.0.'}</p>`;
    if (fkey) { const el = sideEl.querySelector(fkey); if (el) el.focus({ preventScroll: true }); } }
  sideEl.addEventListener('input', e => { if (ext && ext.input) ext.input(e.target); });
  sideEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (ext && ext.click && ext.click(b)) return; if (b.dataset.p != null) { cur = { p: +b.dataset.p, v: 0 }; if (ext && ext.leave) ext.leave(); show(); } else if (b.dataset.v != null) { cur.v = +b.dataset.v; show(); } else if (b.dataset.t === 'names') { names = !names; show(true); } else if (b.dataset.t === 'reset') fly(stateOf().cam, 700); });
  api.show = (p, v = 0, fast) => { cur = { p: typeof p === 'string' ? PR.findIndex(q => q.id === p) : p, v }; show(fast); }; api.ext = ext; api.current = () => ({ ...cur, state: stateOf() });
  if (opts.state) apply(opts.state); else show(true);
  if (opts.debug) window.__hnskull = api;
  return api;
}

const css = document.createElement('style'); css.textContent = `
.hs{position:relative;display:grid;gap:14px}.hs-stage{position:relative;background:#05070a;border-radius:14px;overflow:hidden;aspect-ratio:4/3;min-height:420px}@media (max-width:700px){.hs-stage{aspect-ratio:1/1;min-height:340px}}
.hs-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}.hs-stage canvas:active{cursor:grabbing}
.hs-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.hs-lines path{fill:none;stroke:rgba(190,226,240,.75);stroke-width:1}.hs-lines circle{fill:#66e0ff;stroke:#05070a;stroke-width:1}
.hs-labels{position:absolute;inset:0;pointer-events:none}.hs-lab{position:absolute;transform:translateY(-50%);max-width:210px;color:#eaf3f9;font:600 12.5px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;text-shadow:0 1px 3px #000,0 0 8px #000}
.hs-lab b{display:block;font-weight:650}.hs-lab i{display:block;font-style:normal;font-weight:450;font-size:11.5px;color:#a9c3d1}.hs-lab.hs-nerve b{color:#ffe9a8}
.hs-load{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#9fb0c3;font:500 14px/1.3 system-ui,sans-serif}
.hs-side{color:#dbe4ee;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}.hs-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
.hs-row button{appearance:none;border:1px solid #2b3a4c;background:#101822;color:#dbe4ee;border-radius:999px;padding:8px 14px;font-family:inherit;font-weight:600;font-size:14px;line-height:1.2;cursor:pointer}
.hs-row button[aria-pressed="true"]{background:#e8f6ff;color:#06131d;border-color:#e8f6ff}.hs-row button:focus-visible{outline:2px solid #66e0ff;outline-offset:2px}
.hs-sub button{padding:6px 12px;font-size:13px}.hs-text h3{margin:6px 0 6px;font-family:inherit;font-weight:700;font-size:18px;line-height:1.25;color:#fff}.hs-text p{margin:0 0 8px;color:#c6d3df}
.hs-ops{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}.hs-ops li{border-left:3px solid #66e0ff;padding:2px 0 2px 10px}.hs-ops b{display:block;color:#fff;font-weight:650}.hs-ops span{display:block;color:#a9c3d1;font-size:13.5px}.hs-ops .hs-size{color:#7f97a8;font-size:12.5px}
.hs-tools button{padding:6px 12px;font-size:13px}@media (pointer:coarse),(max-width:700px){.hs-row button{min-height:44px}}@media (max-width:700px){.hs-lab{font-size:11.5px;max-width:112px}.hs-lab i{display:none}.hs-lab.hs-nerve{max-width:132px}.hs-lab.hs-nerve i{display:block;font-size:9.5px;line-height:1.1}}.hs-credit{margin:8px 0 0;color:#7d8fa1;font-size:12px;line-height:1.4}
@media (min-width:980px){.hs{grid-template-columns:minmax(0,1.75fr) minmax(280px,1fr);align-items:start}}`;
document.head.appendChild(css);
