/* NORA² muscle fibre material (standalone ES module; three.js r160, WebGL2).
   Not wired into any page yet: lab/musclefibre-test.html is the only consumer. Integration call for a block scene:

     import { loadMuscleFibre } from './musclefibre.js';
     const mf = await loadMuscleFibre(s.name, { colour: s.colour, opacity: s.opacity, clip: s.clip });
     if (mf) addItem(Object.assign({}, s, { _mat: mf.material }), mf.geometry);   // else: existing flat path

   What it draws. Each muscle in media/model3d/fibre/ carries, per vertex: position, a streamline foot-point coordinate Pi (the 3D
   point where the fibre line through that vertex crosses one reference level set of the attachment-to-attachment field, so Pi is
   constant along a fibre line), the unit fibre direction, a tendon weight and log2 of the local convergence of the fibre lines.
   The fragment shader evaluates band-pass solid noise at Pi: the stripes are therefore fibre lines running from origin to
   insertion with no seam, no rings and no texture images. Where the lines converge the shader steps to a coarser octave so the
   apparent fascicle width stays roughly constant. Relief is an analytic bump (gradient stored in the noise texture).

   Honesty. The fibre lines are procedurally reconstructed and ILLUSTRATIVE (line of pull between the attachment sets; no measured
   fascicles, pennation or intramuscular tendons). Muscles whose attachment is not defined in the data come out with the NEUTRAL
   material (fine non-directional grain), never with a guessed direction. Adult geometry only: never scale it to stand for a child.
   All shader numbers are visual approximations, not tissue measurements. */
import * as THREE from './vendor/three.module.min.js';

const BASE = new URL('../media/model3d/fibre/', import.meta.url).href;
const VER = '7';
const UNIT_MM = 1;                      /* scene units per millimetre: the site model frame is millimetres (manifest.units) */
let manifestP = null, noise = null;
const bins = new Map();

export function fibreManifest() {
  return manifestP || (manifestP = fetch(BASE + 'manifest.json?v=' + VER).then(r => { if (!r.ok) throw new Error('fibre manifest ' + r.status); return r.json(); }).then(m => {
    if (m.units !== 'millimetre') throw new Error('fibre manifest: unexpected units ' + m.units);
    m.byName = {}; for (const k in m.muscles) m.byName[m.muscles[k].name] = m.muscles[k];
    return m;
  }));
}
/* entry for a manifest key or a site muscle name (model.json), or null */
export async function fibreEntry(nameOrKey) { const m = await fibreManifest(); return m.muscles[nameOrKey] || m.byName[nameOrKey] || null; }

/* ---------- shared band-pass solid noise: 64^3 RGBA8, rgb = gradient, a = value; fixed seed, tiles in all axes ---------- */
function fibreNoise() {
  if (noise) return noise;
  const N = 64, n3 = N * N * N; let s = 0x2F6E2B1 >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const white = new Float32Array(n3); for (let i = 0; i < n3; i++) white[i] = rnd() * 2 - 1;
  const blur = (src, sigma) => {
    const R = Math.ceil(3 * sigma), k = new Float32Array(2 * R + 1); let ks = 0; for (let i = -R; i <= R; i++) { k[i + R] = Math.exp(-i * i / (2 * sigma * sigma)); ks += k[i + R]; } for (let i = 0; i < k.length; i++) k[i] /= ks;
    let a = src, b = new Float32Array(n3);
    for (const st of [1, N, N * N]) {
      const span = st * N;
      for (let i = 0; i < n3; i++) { const c = Math.floor(i / st) % N, base = i - c * st; let v = 0; for (let j = -R; j <= R; j++) v += k[j + R] * a[base + ((c + j + N) % N) * st]; b[i] = v; }
      const t = a === src ? new Float32Array(n3) : a; a = b; b = t; void span;
    }
    return a;
  };
  const lo = blur(white, 1.3), hi = blur(white, 2.6), z = new Float32Array(n3); let m2 = 0;   /* difference of Gaussians: peak wavelength about 8.5 texels */
  for (let i = 0; i < n3; i++) { z[i] = lo[i] - hi[i]; m2 += z[i] * z[i]; } const sd = Math.sqrt(m2 / n3); for (let i = 0; i < n3; i++) z[i] /= sd;
  const g = new Float32Array(n3 * 3); let g2 = 0;
  for (let zz = 0; zz < N; zz++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = x + y * N + zz * N * N, xp = (x + 1) % N, xm = (x + N - 1) % N, yp = (y + 1) % N, ym = (y + N - 1) % N, zp = (zz + 1) % N, zm = (zz + N - 1) % N;
    const gx = (z[xp + y * N + zz * N * N] - z[xm + y * N + zz * N * N]) / 2, gy = (z[x + yp * N + zz * N * N] - z[x + ym * N + zz * N * N]) / 2, gz = (z[x + y * N + zp * N * N] - z[x + y * N + zm * N * N]) / 2;
    g[i * 3] = gx; g[i * 3 + 1] = gy; g[i * 3 + 2] = gz; g2 += gx * gx + gy * gy + gz * gz;
  }
  const gs = 3.2 * Math.sqrt(g2 / (3 * n3)), d = new Uint8Array(n3 * 4), q = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let i = 0; i < n3; i++) { d[i * 4] = q(0.5 + 0.5 * g[i * 3] / gs); d[i * 4 + 1] = q(0.5 + 0.5 * g[i * 3 + 1] / gs); d[i * 4 + 2] = q(0.5 + 0.5 * g[i * 3 + 2] / gs); d[i * 4 + 3] = q(0.5 + z[i] / 6); }
  const tex = new THREE.Data3DTexture(d, N, N, N); tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType; tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.unpackAlignment = 1; tex.colorSpace = THREE.NoColorSpace; tex.needsUpdate = true;
  noise = { tex, gradScale: 2 * gs * N };   /* d(value)/d(texture coordinate) = (rgb - 0.5) * gradScale */
  return noise;
}

/* ---------- shader ---------- */
const VERT_PARS = `
attribute vec3 aPi; attribute float aTen; attribute float aLc;
varying vec3 vMfPi; varying vec3 vMfPos; varying float vMfTen; varying float vMfLc;`;
const VERT_MAIN = `
vMfPi = aPi; vMfPos = position; vMfTen = aTen; vMfLc = aLc * 10.0 - 5.0;`;
const FRAG_PARS = `
precision highp sampler3D;
uniform sampler3D uMfNoise; uniform float uMfGs, uMfSeed, uMfRelief, uMfContrast, uMfUnit; uniform vec3 uMfTendon;
varying vec3 vMfPi; varying vec3 vMfPos; varying float vMfTen; varying float vMfLc;
float mfZc = 0.0, mfTw = 0.0, mfFade = 1.0; vec2 mfDH = vec2(0.0);
void mfOct(vec3 c, vec3 cx, vec3 cy, out float z, out vec2 dz) {
  vec4 t = textureGrad(uMfNoise, c, cx, cy); z = (t.a - 0.5) * 6.0; vec3 g = (t.rgb - 0.5) * uMfGs; dz = vec2(dot(g, cx), dot(g, cy));
}
/* one fascicle scale: wavelength lam (mm). m0, m1 = neighbouring octaves of the convergence, w = blend between them */
void mfScale(vec3 q, vec3 qx, vec3 qy, float lam, float m0, float m1, float w, float par, vec3 off, out float z, out vec2 dz) {
  float k = 0.1328 / lam, za, zb; vec2 da, db; vec3 oa = mix(off, off.yzx, par), ob = mix(off.yzx, off, par);   /* offset belongs to the octave level, so the pattern is continuous where the level steps */
  mfOct(q * (k * m0) + oa, qx * (k * m0), qy * (k * m0), za, da);
  #ifdef MF_NEUTRAL
    z = za; dz = da;
  #else
    mfOct(q * (k * m1) + ob, qx * (k * m1), qy * (k * m1), zb, db);
    float nrm = inversesqrt(w * w + (1.0 - w) * (1.0 - w)); z = mix(za, zb, w) * nrm; dz = mix(da, db, w) * nrm;
  #endif
}
void mfEval() {
  vec3 so = uMfSeed * vec3(0.131, 0.217, 0.073);
  #ifdef MF_NEUTRAL
    vec3 q = vMfPos; float m0 = 1.0, m1 = 1.0, w = 0.0, par = 0.0;
  #else
    vec3 q = vMfPi + 0.03 * vMfPos;
    float L = -clamp(vMfLc, -5.0, 5.0), Lf = floor(L), w = smoothstep(0.2, 0.8, L - Lf), m0 = exp2(Lf), m1 = m0 * 2.0, par = mod(Lf, 2.0);
    mfFade = 1.0 - smoothstep(3.3, 4.6, abs(L));
  #endif
  vec3 qx = dFdx(q), qy = dFdy(q); float z1, z2, z3 = 0.0; vec2 d1, d2, d3 = vec2(0.0);
  #ifdef MF_NEUTRAL
    mfScale(q, qx, qy, 1.5, m0, m1, w, par, so, z1, d1); mfScale(q, qx, qy, 0.55, m0, m1, w, par, so + 0.37, z2, d2);
    mfZc = 0.5 * z1 + 0.5 * z2; mfDH = (0.022 * d1 + 0.009 * d2) * uMfRelief * uMfUnit;
  #else
    mfScale(q, qx, qy, 2.8, m0, m1, w, par, so, z1, d1); mfScale(q, qx, qy, 1.0, m0, m1, w, par, so + 0.37, z2, d2);
    #ifdef MF_FINE
      mfScale(q, qx, qy, 0.36, m0, m1, w, par, so + 0.71, z3, d3);
    #endif
    mfZc = 0.45 * z1 + 0.40 * z2 + 0.15 * z3; mfDH = (0.085 * d1 + 0.032 * d2 + 0.010 * d3) * (uMfRelief * uMfUnit * mfFade);
    float tj = smoothstep(0.02, 0.25, vMfTen) * (1.0 - smoothstep(0.78, 0.98, vMfTen));
    mfTw = smoothstep(0.32, 0.68, vMfTen + 0.20 * z1 * tj); mfDH *= mix(1.0, 0.5, mfTw);
  #endif
}
vec3 mfPerturb(vec3 N, vec3 P, vec2 dH) {
  vec3 sx = dFdx(P), sy = dFdy(P), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1);
  vec3 grad = (dH.x * r1 + dH.y * r2) * (sign(det) / max(abs(det), 1e-12));
  float gl = length(grad); grad *= min(1.0, 0.85 / max(gl, 1e-6));
  return normalize(N - grad);
}`;
const FRAG_COLOUR = `
mfEval();
{
  vec3 lc0 = vMfPos * 0.0046 + uMfSeed * 0.013; float zl = (textureGrad(uMfNoise, lc0, dFdx(lc0), dFdy(lc0)).a - 0.5) * 6.0;
  #ifdef MF_NEUTRAL
    diffuseColor.rgb *= (1.0 + uMfContrast * 0.05 * mfZc) * (1.0 + 0.04 * zl);
  #else
    float cc = uMfContrast * mfFade;
    diffuseColor.rgb *= (1.0 + cc * 0.14 * mfZc) * (1.0 - cc * 0.12 * smoothstep(0.2, 1.7, -mfZc)) * (1.0 + 0.045 * zl);
    diffuseColor.rgb = mix(diffuseColor.rgb, uMfTendon * (1.0 + 0.05 * mfZc), mfTw);
  #endif
}`;
const FRAG_ROUGH = `
roughnessFactor = clamp(roughnessFactor + 0.07 * mfZc * mfFade - 0.16 * mfTw, 0.22, 1.0);`;
const FRAG_NORMAL = `
normal = mfPerturb(normal, -vViewPosition, mfDH * smoothstep(0.06, 0.4, abs(dot(normalize(normal), normalize(vViewPosition)))));   /* relief fades toward the silhouette: no sparkle at grazing angles */`;

/* Material for one manifest entry. opts: colour, opacity (below 1 = translucent, no depth write, as the block scenes do),
   neutral (force the non-directional material), strict (also use neutral where an attachment end came from an explicit
   bone-contact rule rather than a Z-Anatomy patch), relief, contrast, quality ('high' | 'low' | 'auto'). */
export function muscleFibreMaterial(entry, opts = {}) {
  const neutral = !!opts.neutral || entry.status !== 'directional' || (!!opts.strict && !entry.strict_ok);
  const q = opts.quality && opts.quality !== 'auto' ? opts.quality : (typeof matchMedia === 'function' && matchMedia('(max-width: 640px)').matches ? 'low' : 'high');
  const op = opts.opacity == null ? 1 : opts.opacity, n = fibreNoise();
  const mat = new THREE.MeshPhysicalMaterial({ color: opts.colour || entry.colour || '#B65A50', roughness: 0.56, metalness: 0, ior: 1.82, specularIntensity: 0.5 /* same normal-incidence reflectance as ior 1.5 (about 4%), half the grazing-angle highlight: visual approximation, not a tissue measurement */, clearcoat: q === 'low' ? 0 : 0.08, clearcoatRoughness: 0.6,
    transparent: op < 1, opacity: op, depthWrite: !(op < 1) });
  const U = { uMfNoise: { value: n.tex }, uMfGs: { value: n.gradScale }, uMfSeed: { value: +entry.seed }, uMfRelief: { value: opts.relief == null ? 1 : opts.relief },
    uMfContrast: { value: opts.contrast == null ? 1 : opts.contrast }, uMfUnit: { value: UNIT_MM }, uMfTendon: { value: new THREE.Color(opts.tendonColour || '#DCD2BE') } };
  mat.userData.mf = { key: entry.key, neutral, quality: q, uniforms: U };
  mat.defines = Object.assign({}, mat.defines, neutral ? { MF_NEUTRAL: 1 } : {}, q === 'high' && !neutral ? { MF_FINE: 1 } : {});
  mat.onBeforeCompile = (sh, renderer) => {
    if (renderer && renderer.capabilities && !renderer.capabilities.isWebGL2) return;   /* WebGL1: plain material, no 3D texture */
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VERT_PARS).replace('#include <begin_vertex>', '#include <begin_vertex>' + VERT_MAIN);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAG_PARS).replace('#include <color_fragment>', '#include <color_fragment>' + FRAG_COLOUR)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + FRAG_ROUGH).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + FRAG_NORMAL);
  };
  mat.customProgramCacheKey = () => 'nora-mf-' + VER + (neutral ? 'n' : 'd') + q;
  return mat;
}

function loadBin(entry) {
  if (!bins.has(entry.key)) bins.set(entry.key, fetch(BASE + entry.file + '?v=' + entry.sha256.slice(0, 10)).then(r => { if (!r.ok) throw new Error(entry.file + ' ' + r.status); return r.arrayBuffer(); }).then(buf => {
    if (buf.byteLength !== entry.bytes) throw new Error(entry.file + ': size ' + buf.byteLength + ' != ' + entry.bytes);
    const n = entry.vertices, o = entry.offsets, st = entry.q_step, q0 = entry.q_min, deq = off => { const u = new Uint16Array(buf, off, n * 3), f = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) f[i] = q0[i % 3] + u[i] * st; return f; };
    return { pos: deq(o.pos), pi: deq(o.pi), fib: new Int8Array(buf, o.fib, n * 3), ten: new Uint8Array(buf, o.ten, n), lc: new Uint8Array(buf, o.lc, n), att: new Uint8Array(buf, o.att, n),
      idx: entry.index_type === 'u16' ? new Uint16Array(buf, o.idx, entry.triangles * 3) : new Uint32Array(buf, o.idx, entry.triangles * 3) };
  }));
  return bins.get(entry.key);
}
/* Geometry with the fibre attributes. clip {zMin, zMax} (model mm) keeps triangles whose centroid lies inside, as blockscene3d does. */
export async function muscleFibreGeometry(entry, clip) {
  const b = await loadBin(entry), g = new THREE.BufferGeometry(); let idx = b.idx;
  if (clip && (clip.zMin != null || clip.zMax != null)) {
    const keep = [];
    for (let t = 0; t < idx.length; t += 3) { const z = (b.pos[idx[t] * 3 + 2] + b.pos[idx[t + 1] * 3 + 2] + b.pos[idx[t + 2] * 3 + 2]) / 3; if ((clip.zMin != null && z < clip.zMin) || (clip.zMax != null && z > clip.zMax)) continue; keep.push(idx[t], idx[t + 1], idx[t + 2]); }
    if (!keep.length) return null; idx = entry.vertices > 65535 ? new Uint32Array(keep) : new Uint16Array(keep);
  }
  g.setAttribute('position', new THREE.BufferAttribute(b.pos, 3)); g.setAttribute('aPi', new THREE.BufferAttribute(b.pi, 3));
  g.setAttribute('aFib', new THREE.BufferAttribute(b.fib, 3, true)); g.setAttribute('aTen', new THREE.BufferAttribute(b.ten, 1, true)); g.setAttribute('aLc', new THREE.BufferAttribute(b.lc, 1, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  g.userData.mf = { key: entry.key, att: b.att };
  return g;
}
/* One call for a scene: geometry + material for a site muscle name (or manifest key). Resolves to null when the muscle has no
   fibre data (the caller then keeps its existing flat material). */
export async function loadMuscleFibre(nameOrKey, opts = {}) {
  const entry = await fibreEntry(nameOrKey); if (!entry) return null;
  const geometry = await muscleFibreGeometry(entry, opts.clip); if (!geometry) return null;
  const material = muscleFibreMaterial(entry, opts);
  return { key: entry.key, entry, geometry, material, neutral: material.userData.mf.neutral, dispose() { geometry.dispose(); material.dispose(); } };
}
export function disposeFibreShared() { if (noise) { noise.tex.dispose(); noise = null; } bins.clear(); }
