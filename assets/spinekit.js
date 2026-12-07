/* NORA² spine kit loader: real-bone vertebral column, sacrum, coccyx and pelvis.
   Geometry: Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0, derived from BodyParts3D - The Database Center for Life
   Science - CC-BY-SA 2.1 Japan; repaired, refined and, for the child ages, reshaped by docs/nora2-ai/spinekit/build_spinekit.py.
   Draft for clinical sign-off. Details, licences and limits: docs/nora2-ai/spinekit/SOURCE.md and morph.json.

   CHILD AGES ARE HELD FROM SITE PAGES. They are an ADULT specimen reshaped towards a few cited paediatric measurements (class C
   geometry), with cartilage shown as colour; the paediatric sacral hiatus is unresolved. loadSpineKit() refuses 'neonate',
   'infant' and 'child' unless the caller passes { labDraft: true }, which only local lab pages may do.

   Usage:
     import { loadSpineKit, spineKitMaterial } from './spinekit.js';
     const kit = await loadSpineKit('adult');                   // 'adult' (child ages: lab pages only, { labDraft: true })
     kit.bones.sacrum.geometry                                  // THREE.BufferGeometry, millimetres, site frame (x left, y posterior, z up)
     kit.bones.L4.anchors.spinousTip                            // { p: [x, y, z], label, method, interior, unresolved }
     kit.bones.L4.frame                                         // { origin, x, y, z } local frame (z cranial, y dorsal)
     kit.meta                                                   // age label, evidence class, attribution, checks, hold note
     new THREE.Mesh(kit.bones.L4.geometry, spineKitMaterial())  // bone / cartilage colour with a crisp boundary, baked shading
   Options: { chunks: ['core'] | ['core','upper'], labDraft: false }  ('upper' = C1 to T6 with their discs, where the age has it).
   Geometry attributes: position, normal, oss (ossification weight; 0.5 is the bone / cartilage boundary), ao (baked ambient
   occlusion: bones shaded by bones). interior = the anchor is the centroid of a patch and may lie off the surface.

   SHARED GEOMETRY: every caller of loadSpineKit(age) gets the SAME BufferGeometry objects (cached). Do not dispose or edit them in
   place; clone if you need to change one. disposeSpineKit() frees everything this module holds (call it when no user is left). */
import * as THREE from './vendor/three.module.min.js';

const BASE = new URL('../media/model3d/spinekit/', import.meta.url);
let manifestP = null;
const binCache = new Map(), kitCache = new Map(), indexCache = new Map();

function fetchOK(name, ver, init) {
  return fetch(new URL(name + (ver ? '?v=' + ver : ''), BASE), init).then(r => { if (!r.ok) throw new Error('spinekit: ' + name + ' (' + r.status + ')'); return r; });
}
/* The manifest is always revalidated; every other file is addressed by the manifest's build id, so a rebuild can never mix files. */
export function spineKitManifest() {
  if (!manifestP) { manifestP = fetchOK('manifest.json', '', { cache: 'no-cache' }).then(r => r.json()); manifestP.catch(() => { manifestP = null; }); }
  return manifestP;
}
function getJSON(name, ver) { return fetchOK(name, ver).then(r => r.json()); }
function getBin(name, ver) {
  if (!binCache.has(name)) { const p = fetchOK(name, ver).then(r => r.arrayBuffer()); binCache.set(name, p); p.catch(() => binCache.delete(name)); }
  return binCache.get(name);
}

/* One refinement step, identical to the build script: every triangle becomes four; the new vertex of an edge is numbered
   nv + (rank of the edge key lo*nv+hi among all edges). Returns the new triangle list and vertex count. */
export function splitTriangles(tri, nv) {
  const n = tri.length, keys = new Float64Array(n);
  for (let i = 0; i < n; i += 3) for (let j = 0; j < 3; j++) { const a = tri[i + j], b = tri[i + (j + 1) % 3]; keys[i + j] = a < b ? a * nv + b : b * nv + a; }
  const sorted = keys.slice().sort(), rank = new Map(); let ne = 0, last = -1;
  for (let k = 0; k < n; k++) { const s = sorted[k]; if (s !== last) { rank.set(s, ne++); last = s; } }
  const out = new Uint32Array(n * 4);
  for (let i = 0, o = 0; i < n; i += 3, o += 12) {
    const a = tri[i], b = tri[i + 1], c = tri[i + 2], ab = nv + rank.get(keys[i]), bc = nv + rank.get(keys[i + 1]), ca = nv + rank.get(keys[i + 2]);
    out[o] = a; out[o + 1] = ab; out[o + 2] = ca; out[o + 3] = b; out[o + 4] = bc; out[o + 5] = ab;
    out[o + 6] = c; out[o + 7] = ca; out[o + 8] = bc; out[o + 9] = ab; out[o + 10] = bc; out[o + 11] = ca;
  }
  return { tri: out, nv: nv + ne };
}
async function partIndex(man, id) {
  if (indexCache.has(id)) return indexCache.get(id);
  const p = man.parts[id], buf = await getBin(man.topology[p.chunk].file, man.build);
  let tri = new Uint32Array(new Uint16Array(buf, p.offset, p.baseTris * 3)), nv = p.baseVerts;
  for (let l = 0; l < p.level; l++) { const s = splitTriangles(tri, nv); tri = s.tri; nv = s.nv; }
  if (nv !== p.verts) throw new Error('spinekit: topology mismatch for ' + id);
  const idx = nv < 65536 ? new Uint16Array(tri) : tri; indexCache.set(id, idx); return idx;
}

export const BONE_COLOUR = '#E9DFC6', CARTILAGE_COLOUR = '#9FC4E4', SOFT_COLOUR = '#B9CCD8', BOUNDARY_COLOUR = '#5E86AC';

/* Material for kit geometry. Bone and cartilage are separated per pixel at oss = 0.5 (a crisp, anti-aliased line with a thin
   darker edge), not blended per vertex. Baked occlusion darkens linearly by at most aoStrength. Colours and shading are a
   visual approximation, not tissue properties.
   opts: { ossification: true, bone, cartilage, boundary, ao: true, aoStrength: 0.35, roughness: 0.78, ...MeshStandardMaterial parameters } */
export function spineKitMaterial(opts = {}) {
  const { ossification = true, bone = BONE_COLOUR, cartilage = CARTILAGE_COLOUR, boundary = BOUNDARY_COLOUR, ao = true, aoStrength = 0.35, ...rest } = opts;
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.78, metalness: 0 }, rest));
  const U = m.userData.spineKit = { uBone: { value: new THREE.Color(bone) }, uCart: { value: new THREE.Color(cartilage) }, uEdge: { value: new THREE.Color(boundary) },
                                    uOss: { value: ossification ? 1 : 0 }, uAo: { value: ao ? Math.min(aoStrength, 0.4) : 0 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float oss;\nattribute float ao;\nvarying float vSkOss;\nvarying float vSkAo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkOss = oss; vSkAo = ao;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSkOss;\nvarying float vSkAo;\nuniform vec3 uBone;\nuniform vec3 uCart;\nuniform vec3 uEdge;\nuniform float uOss;\nuniform float uAo;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float skW = max(fwidth(vSkOss) * 0.9, 1e-4);
        float skT = mix(1.0, smoothstep(0.5 - skW, 0.5 + skW, vSkOss), uOss);
        float skL = uOss * (1.0 - smoothstep(skW * 1.2, skW * 2.8, abs(vSkOss - 0.5)));
        diffuseColor.rgb = mix(mix(uCart, uBone, skT), uEdge, 0.5 * skL) * mix(1.0, vSkAo, uAo);`);
  };
  m.customProgramCacheKey = () => 'spinekit-1';
  m.setOssification = on => { U.uOss.value = on ? 1 : 0; };
  m.setOcclusion = (on, k = 0.35) => { U.uAo.value = on ? Math.min(k, 0.4) : 0; };
  return m;
}

/* Alternative for materials with vertexColors: writes a per-vertex colour attribute (boundary less crisp than spineKitMaterial). */
export function colourBones(geometry, opts = {}) {
  const bone = new THREE.Color(opts.bone || BONE_COLOUR), cart = new THREE.Color(opts.cartilage || CARTILAGE_COLOUR);
  const oss = geometry.getAttribute('oss'), ao = geometry.getAttribute('ao'), n = oss.count;
  let col = geometry.getAttribute('color'); if (!col) { col = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geometry.setAttribute('color', col); }
  const useOss = opts.ossification !== false, aoK = opts.ao === false ? 0 : Math.min(opts.aoStrength == null ? 0.35 : opts.aoStrength, 0.4), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const t = useOss ? Math.min(1, Math.max(0, (oss.getX(i) - 0.35) / 0.3)) : 1, k = 1 - aoK * (1 - ao.getX(i));
    c.copy(cart).lerp(bone, t); col.setXYZ(i, c.r * k, c.g * k, c.b * k);
  }
  col.needsUpdate = true; return geometry;
}

export async function loadSpineKit(age = 'adult', opts = {}) {
  const want = (opts.chunks || ['core']).slice().sort(), key = age + '|' + want.join(',');
  const man = await spineKitManifest(), A = man.ages[age];
  if (!A) throw new Error('spinekit: unknown age "' + age + '" (available: ' + Object.keys(man.ages).join(', ') + ')');
  if (man.hold && man.hold[age] && opts.labDraft !== true) throw new Error('spinekit: age "' + age + '" is held (' + man.hold[age] + '). Lab pages pass { labDraft: true }.');
  if (kitCache.has(key)) return kitCache.get(key);
  const job = (async () => {
    const info = await getJSON(A.file, man.build), bones = {};
    for (const ch of want) {
      const C = info.chunks[ch]; if (!C) throw new Error('spinekit: age "' + age + '" has no chunk "' + ch + '" (available: ' + Object.keys(info.chunks).join(', ') + ')');
      const buf = await getBin(C.file, man.build), n = C.vertices, q = new Uint16Array(buf, C.layout.pos.offset, n * 3);
      const oss = new Uint8Array(buf, C.layout.oss.offset, n), ao = new Uint8Array(buf, C.layout.ao.offset, n), mn = C.quant.min, st = C.quant.step;
      for (const id of C.order) {
        const r = C.parts[id], P = man.parts[id], pos = new Float32Array(r.count * 3);
        for (let i = 0, s = r.first * 3; i < r.count * 3; i += 3, s += 3) { pos[i] = mn[0] + q[s] * st[0]; pos[i + 1] = mn[1] + q[s + 1] * st[1]; pos[i + 2] = mn[2] + q[s + 2] * st[2]; }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('oss', new THREE.BufferAttribute(oss.slice(r.first, r.first + r.count), 1, true));
        g.setAttribute('ao', new THREE.BufferAttribute(ao.slice(r.first, r.first + r.count), 1, true));
        g.setIndex(new THREE.BufferAttribute(await partIndex(man, id), 1));
        g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); g.name = id;
        const B = (info.bones && info.bones[id]) || {}, anchors = {}, unres = B.unresolved || {};
        for (const k in (B.anchors || {})) {                                         // position per age; label and method are shared (manifest)
          const inf = (P.anchors && P.anchors[k]) || {};
          anchors[k] = { p: B.anchors[k], label: inf.label || k, method: inf.method || '', interior: !!inf.interior, unresolved: unres[k] || null };
        }
        bones[id] = { id, geometry: g, name: P.name, kind: P.kind, fma: P.fma, source: P.za, chunk: ch, partIndex: C.order.indexOf(id),
                      frame: B.frame || null, anchors, measures: B.measures || null, cartilageOnly: !!B.cartilageOnly };
      }
    }
    const meta = Object.assign({ age, label: A.label, units: man.units, frame: man.frame, attribution: man.attribution, licence: man.licence,
                                 status: man.status, build: man.build, hold: (man.hold && man.hold[age]) || null, chunks: want }, info.meta || {});
    return { bones, meta };
  })();
  kitCache.set(key, job); job.catch(() => kitCache.delete(key)); return job;
}

/* Frees every cached geometry and buffer of this module. Kits handed out earlier become unusable. */
export async function disposeSpineKit() {
  const jobs = [...kitCache.values()]; kitCache.clear(); binCache.clear(); indexCache.clear(); manifestP = null;
  for (const j of jobs) { try { const kit = await j; for (const id in kit.bones) kit.bones[id].geometry.dispose(); } catch (e) { /* a failed load holds nothing */ } }
}
