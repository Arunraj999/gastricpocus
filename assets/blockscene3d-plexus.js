/* NORA² block-specific 3D anatomy scenes. LAB PROTOTYPE: adult anatomy, draft for clinical sign-off.
   Geometry: BodyParts3D bones and muscles (CC BY-SA 2.1 JP); nerve and vessel paths: Z-Anatomy (CC BY-SA 4.0), on the BodyParts3D frame.
   Scene definitions live in media/model3d/scenes/<id>.json (structures, colours, labels, notes, sources, schematic and unresolved flags).
   Usage:
     import { mountBlockScene } from './blockscene3d.js';
     const s = mountBlockScene(el, { scene: 'clavicle', labels: true });   // scene: id, URL or object
     s.setView('superior'); s.setGhost(false); s.dispose();
   Model frame (BodyParts3D, mm): +x = patient's left, -y = anterior, +z = superior. The scene root turns it to y-up.
   Decoding of the packed geometry (pos Float32 xyz, idx Uint32 triangles, pid Uint16 part id per vertex, names in model.json)
   follows assets/anatomy3d.js and assets/plexus3d.js; those files are not modified. */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { loadMuscleFibre } from './musclefibre.js';

const MODEL = new URL('../media/model3d/', import.meta.url).href;
const SCENES = MODEL + 'scenes/';
/* Words shown on a page never carry a build or review note (the review list holds those): pub() drops such clauses, scrub() applies it to a scene's words once, at load. Same rule as assets/cutaway3d.js. */
const REVW = /\b(?:(?:this|the|its|source) model\b|adult model's|real model geometry|model (?:line|data|fault)|the source leaves|source fault|than in life|in life\b|not drawn|not shown|left out|not added|not in this (?:block|scene)|held back|held until|held in the data|thinned|drawn thin|not modelled|not built|the viewer|figure choice|corrected (?:path|paths|line|centre line)|Dr Mohanraj|unresolved|on the model|not to scale|library skin|striped|corrected by NORA|\bmesh\b|derived, check|source courses?|display sheet|context only|placement to check|markers?\b(?= only)|are markers|is a marker)|\(spec /i;
const pub = s => {
  let t = String(s == null ? '' : s); if (!REVW.test(t)) return t;
  t = t.replace(/\s*\([^()]*\)/g, m => REVW.test(m) ? '' : m);
  t = t.replace(/\S[^]*?(?:[.!?;](?=\s)|$)\s*/g, m => {
    if (!REVW.test(m)) return m;
    const stop = /[.!?]\s*$/.test(m), good = [];
    for (const c of m.replace(/[.!?;]\s*$/, '').split(/,\s+/)) { if (REVW.test(c)) break; good.push(c); }
    const k = good.join(', '); return k.length > 3 ? k + (stop ? '. ' : ' ') : '';
  });
  return t.replace(/\s{2,}/g, ' ').replace(/\s+([.,;:])/g, '$1').trim().replace(/[;,:]$/, '.');
};
const scrub = o => { if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) { if (typeof o[i] === 'string') o[i] = pub(o[i]); else scrub(o[i]); } } else if (o && typeof o === 'object') { for (const k of Object.keys(o)) { if (typeof o[k] === 'string') { if (!/^(id|key|group|type|flags?|file|src|url|colour|color|view|role|side)$/.test(k)) o[k] = pub(o[k]); } else scrub(o[k]); } } };

const CACHE = {};
const get = (k, f) => CACHE[k] || (CACHE[k] = f());
const fetchBuf = (n, T) => get(n, () => fetch(MODEL + n + '?v=34').then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(b => new T(b)));
const fetchJSON = u => get(u, () => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }));
const modelJSON = () => fetchJSON(MODEL + 'model.json?v=69');
const plexusJSON = f => fetchJSON(MODEL + 'plexus_' + f + '_r.json?v=3');

/* one bucketed copy of the packed bone or muscle set: triangles grouped by part id */
function partSet(kind) {
  return get('set:' + kind, async () => {
    const [pos, idx, pid, M] = await Promise.all([fetchBuf(kind + '_pos.wasm', Float32Array), fetchBuf(kind + '_idx.wasm', Uint32Array), fetchBuf(kind + '_pid.wasm', Uint16Array), modelJSON()]);
    const names = kind === 'bone' ? M.bones : M.muscles, n = names.length, cnt = new Uint32Array(n + 1);
    for (let t = 0; t < idx.length; t += 3) { const p = pid[idx[t]]; if (p === pid[idx[t + 1]] && p === pid[idx[t + 2]] && p < n) cnt[p]++; }
    const off = new Uint32Array(n + 1); for (let i = 0; i < n; i++) off[i + 1] = off[i] + cnt[i];
    const tri = new Uint32Array(off[n] * 3), fill = off.slice(0, n);
    for (let t = 0; t < idx.length; t += 3) { const p = pid[idx[t]]; if (p === pid[idx[t + 1]] && p === pid[idx[t + 2]] && p < n) { const o = fill[p]++ * 3; tri[o] = idx[t]; tri[o + 1] = idx[t + 1]; tri[o + 2] = idx[t + 2]; } }
    return { pos, names, off, tri };
  });
}
/* compact geometry of one named part; optional clip {zMin,zMax} keeps triangles whose centroid lies inside (model mm) */
function partGeometry(S, name, clip) {
  const id = S.names.indexOf(name); if (id < 0) return null;
  const map = new Map(), P = [], I = [], a = S.off[id] * 3, b = S.off[id + 1] * 3, pos = S.pos;
  for (let t = a; t < b; t += 3) {
    if (clip) { const z = (pos[S.tri[t] * 3 + 2] + pos[S.tri[t + 1] * 3 + 2] + pos[S.tri[t + 2] * 3 + 2]) / 3; if ((clip.zMin != null && z < clip.zMin) || (clip.zMax != null && z > clip.zMax)) continue; }
    for (let k = 0; k < 3; k++) { const v = S.tri[t + k]; let j = map.get(v); if (j === undefined) { j = P.length / 3; map.set(v, j); P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); } I.push(j); }
  }
  if (!I.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
/* tubes along polylines [[x,y,z,r],...] (after plexus3d.js) merged into one geometry */
function tubeGeometry(lines, rmin, k, segs = 10) {
  const P = [], I = [];
  for (const line of lines) {
    const n = line.length; if (n < 2) continue; const base = P.length / 3, T = new THREE.Vector3(), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3(), V = line.map(p => new THREE.Vector3(p[0], p[1], p[2]));
    for (let i = 0; i < n; i++) {
      T.copy(V[Math.min(i + 1, n - 1)]).sub(V[Math.max(i - 1, 0)]).normalize(); if (Math.abs(T.dot(N)) > 0.95) N.set(1, 0, 0); B.crossVectors(T, N).normalize(); N.crossVectors(B, T).normalize();
      const r = Math.max(rmin, (line[i][3] || 0) * k);
      for (let j = 0; j < segs; j++) { const an = j / segs * Math.PI * 2, c = Math.cos(an) * r, s = Math.sin(an) * r; P.push(V[i].x + N.x * c + B.x * s, V[i].y + N.y * c + B.y * s, V[i].z + N.z * c + B.z * s); }
      if (i < n - 1) for (let j = 0; j < segs; j++) { const a = base + i * segs + j, b = base + i * segs + (j + 1) % segs, c = a + segs, d = b + segs; I.push(a, b, c, b, d, c); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
/* dashed tube: the polyline is resampled by arc length into dash pieces (schematic items only) */
function dashedLines(pts, dash = 4, gap = 3) {
  const out = []; let cur = [], s = 0, on = true;
  const push = p => cur.push([p.x, p.y, p.z, 0]);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = a.distanceTo(b); let u = 0;
    while (u < L) { const lim = on ? dash : gap, step = Math.min(lim - s, L - u); if (on && !cur.length) push(a.clone().lerp(b, u / L)); u += step; s += step; if (on) push(a.clone().lerp(b, u / L)); if (s >= lim - 1e-6) { if (on && cur.length > 1) out.push(cur); cur = []; s = 0; on = !on; } }
  }
  if (on && cur.length > 1) out.push(cur); return out;
}
function clipLines(lines, c) {
  if (!c) return lines.filter(l => l.length > 1);
  const ok = p => !((c.zMin != null && p[2] < c.zMin) || (c.zMax != null && p[2] > c.zMax) || (c.xMin != null && p[0] < c.xMin) || (c.xMax != null && p[0] > c.xMax));
  const out = []; for (const l of lines) { let run = []; for (const p of l) { if (ok(p)) run.push(p); else { if (run.length > 1) out.push(run); run = []; } } if (run.length > 1) out.push(run); }
  return out;
}
function pointAlong(line, t) {
  const V = line.map(p => new THREE.Vector3(p[0], p[1], p[2])), L = [0]; for (let i = 1; i < V.length; i++) L.push(L[i - 1] + V[i].distanceTo(V[i - 1]));
  const s = Math.max(0, Math.min(1, t)) * L[L.length - 1]; let i = 1; while (i < V.length - 1 && L[i] < s) i++;
  const f = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return { p: V[i - 1].clone().lerp(V[i], f), d: V[i].clone().sub(V[i - 1]).normalize() };
}

/* Clavicle frame: a centre line from slice centroids along the principal axis gives, per vertex, t (0 sternal end, 1 acromial end,
   by arc length), the local tangent, and local cephalad and ventral directions (global superior made perpendicular to the tangent;
   ventral = tangent x cephalad, turned to face anterior). Aspects are then read from the surface normal. */
function longBoneFrame(g, lateralSign) {
  const P = g.attributes.position.array, N = P.length / 3, c = new THREE.Vector3();
  for (let i = 0; i < N; i++) c.x += P[i * 3], c.y += P[i * 3 + 1], c.z += P[i * 3 + 2]; c.multiplyScalar(1 / N);
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < N; i++) { const d = [P[i * 3] - c.x, P[i * 3 + 1] - c.y, P[i * 3 + 2] - c.z]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b]; }
  let ax = new THREE.Vector3(1, 0, 0); for (let it = 0; it < 60; it++) { const v = new THREE.Vector3(C[0][0] * ax.x + C[0][1] * ax.y + C[0][2] * ax.z, C[1][0] * ax.x + C[1][1] * ax.y + C[1][2] * ax.z, C[2][0] * ax.x + C[2][1] * ax.y + C[2][2] * ax.z); ax = v.normalize(); }
  if (Math.sign(ax.x) !== Math.sign(lateralSign)) ax.negate();
  const s = new Float32Array(N); let s0 = 1e9, s1 = -1e9; const tmp = new THREE.Vector3();
  for (let i = 0; i < N; i++) { s[i] = tmp.set(P[i * 3] - c.x, P[i * 3 + 1] - c.y, P[i * 3 + 2] - c.z).dot(ax); s0 = Math.min(s0, s[i]); s1 = Math.max(s1, s[i]); }
  const K = 20, acc = Array.from({ length: K }, () => [0, 0, 0, 0]);
  for (let i = 0; i < N; i++) { const k = Math.min(K - 1, Math.floor((s[i] - s0) / (s1 - s0) * K)); acc[k][0] += P[i * 3]; acc[k][1] += P[i * 3 + 1]; acc[k][2] += P[i * 3 + 2]; acc[k][3]++; }
  let cl = acc.filter(a => a[3]).map(a => new THREE.Vector3(a[0] / a[3], a[1] / a[3], a[2] / a[3]));
  cl = cl.map((p, i) => i === 0 || i === cl.length - 1 ? p : p.clone().multiplyScalar(2).add(cl[i - 1]).add(cl[i + 1]).multiplyScalar(0.25));
  const L = [0]; for (let i = 1; i < cl.length; i++) L.push(L[i - 1] + cl[i].distanceTo(cl[i - 1])); const LT = L[L.length - 1];
  const tA = new Float32Array(N), tan = new Float32Array(N * 3), up = new Float32Array(N * 3), ant = new Float32Array(N * 3), Z = new THREE.Vector3(0, 0, 1), A = new THREE.Vector3(0, -1, 0);
  const p = new THREE.Vector3(), seg = new THREE.Vector3(), q = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    p.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); let best = 1e18, bt = 0, bk = 0;
    for (let k = 0; k < cl.length - 1; k++) { seg.subVectors(cl[k + 1], cl[k]); const l2 = seg.lengthSq(); let f = l2 ? q.subVectors(p, cl[k]).dot(seg) / l2 : 0; const f0 = f; f = Math.max(0, Math.min(1, f)); const d = q.copy(cl[k]).addScaledVector(seg, f).distanceToSquared(p); if (d < best) { best = d; bk = k; bt = (L[k] + f0 * Math.sqrt(l2)) / LT; } }
    tA[i] = Math.max(0, Math.min(1, bt)); seg.subVectors(cl[bk + 1], cl[bk]).normalize();
    u.copy(Z).addScaledVector(seg, -Z.dot(seg)).normalize(); w.crossVectors(seg, u).normalize(); if (w.dot(A) < 0) w.negate();
    tan.set([seg.x, seg.y, seg.z], i * 3); up.set([u.x, u.y, u.z], i * 3); ant.set([w.x, w.y, w.z], i * 3);
  }
  return { t: tA, tan, up, ant, centre: cl, length: LT };
}
const ASPECTS = ['cephalad', 'caudal', 'ventral', 'dorsal'], THIRDS = ['medial', 'middle', 'lateral'];
function aspectCell(n, up, ant, tan, t, end) {
  const c = n.dot(up), a = n.dot(ant), d = n.dot(tan);
  if (t < end && -d > 0.55) return 12; if (t > 1 - end && d > 0.55) return 13;
  const asp = Math.abs(c) >= Math.abs(a) ? (c > 0 ? 0 : 1) : (a > 0 ? 2 : 3), k = t < 1 / 3 ? 0 : t < 2 / 3 ? 1 : 2; return asp * 3 + k;
}


/* ---------- additive helpers (December 2026): used only by scenes that name a mesh pack, a path file map, a skin or a "block" section
   (first user: media/model3d/scenes/fascia-iliaca.json). Scenes without those keys never reach this code. ---------- */
const packLoad = P => get('pack:' + P.index, async () => { const [J, buf] = await Promise.all([fetchJSON(MODEL + P.index), fetch(MODEL + P.bin).then(r => { if (!r.ok) throw new Error(P.bin + ' ' + r.status); return r.arrayBuffer(); })]); const by = {}; for (const m of J.meshes) by[m.id] = m; return { J, buf, by }; });
const inBox = (c, x, y, z) => !((c.xMin != null && x < c.xMin) || (c.xMax != null && x > c.xMax) || (c.yMin != null && y < c.yMin) || (c.yMax != null && y > c.yMax) || (c.zMin != null && z < c.zMin) || (c.zMax != null && z > c.zMax));
/* indexed geometry from shared buffers (model mm); clip keeps triangles whose centroid lies in the box and compacts the vertices */
function meshGeometry(pos, idx, attrs, clip) {
  const g = new THREE.BufferGeometry();
  if (clip) {
    const map = new Int32Array(pos.length / 3).fill(-1), P = [], I = [], A = {}; for (const n in attrs) A[n] = [];
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3; if (!inBox(clip, (pos[a] + pos[b] + pos[c]) / 3, (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3, (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3)) continue;
      for (let k = 0; k < 3; k++) { const v = idx[t + k]; let j = map[v]; if (j < 0) { j = map[v] = P.length / 3; P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); for (const n in attrs) A[n].push(attrs[n][v]); } I.push(j); }
    }
    if (!I.length) return null; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); for (const n in attrs) g.setAttribute('a_' + n, new THREE.Float32BufferAttribute(A[n], 1));
  } else { g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); for (const n in attrs) g.setAttribute('a_' + n, new THREE.BufferAttribute(attrs[n], 1)); }
  g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
function packGeometry(PK, id, clip) {
  const m = PK && PK.by[id]; if (!m) return null; const at = {}; for (const k in m.attrs || {}) at[k] = new Float32Array(PK.buf, m.attrs[k].offset, m.attrs[k].count);
  return meshGeometry(new Float32Array(PK.buf, m.pos_offset, m.vert_count * 3), m.idx_type === 'u32' ? new Uint32Array(PK.buf, m.idx_offset, m.tri_count * 3) : new Uint16Array(PK.buf, m.idx_offset, m.tri_count * 3), at, clip);
}
/* the site atlas skin (skin2_*), with the same dignity smoothing of the groin that the atlas applies (a3skin.js neutralGroin, imported, not modified) */
const skinData = () => get('skin:set', async () => {
  const A = await import('./a3skin.js?v=79'), [p0, idx, att] = await Promise.all([fetchBuf('skin2_pos.wasm', Float32Array), fetchBuf('skin2_idx.wasm', Uint32Array), fetchBuf('skin2_att.wasm', Uint8Array)]);
  const pos = Float32Array.from(p0), n = pos.length / 3, { deg, adj } = A.meshAdj(n, idx); A.neutralGroin(pos, n, deg, adj, att, idx); return { pos, idx };
});
/* polylines with the runs whose z lies in one of the ranges Z (or every run when Z is null) cut into dashes; the stored radius is kept */
function dashRuns(lines, Z, dash = 7, gap = 2.4) {
  const out = [], lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * f];
  const pieces = run => { let cur = [run[0]], s = 0, on = true;
    for (let i = 0; i < run.length - 1; i++) { const a = run[i], b = run[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let u = 0;
      while (u < L - 1e-9) { const lim = on ? dash : gap, step = Math.min(lim - s, L - u); u += step; s += step; const p = lerp(a, b, u / L); if (on) cur.push(p); if (s >= lim - 1e-6) { if (on && cur.length > 1) out.push(cur); on = !on; s = 0; cur = on ? [p] : []; } } }
    if (on && cur.length > 1) out.push(cur); };
  for (const l of lines) { let run = [], m = null;
    for (const p of l) { const d = !Z || Z.some(r => p[2] >= r[0] && p[2] <= r[1]); if (m === null) m = d; if (d !== m) { run.push(p); if (run.length > 1) { if (m) pieces(run); else out.push(run); } run = [p]; m = d; } else run.push(p); }
    if (run.length > 1) { if (m) pieces(run); else out.push(run); } }
  return out;
}
/* a path's later lines often run back along its first line (roots joining a trunk): drop the part that lies on the first line, so the trunk
   is drawn once and the dashes of two lines cannot fill each other's gaps. Each kept run still touches the trunk at its ends. */
function mergeNear(lines, tol, once) {
  if (lines.length < 2) return lines; const L0 = lines[0], out = [L0];
  const dseg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = p[0] - a[0], v = p[1] - a[1], w = p[2] - a[2], L = x * x + y * y + z * z; let t = L ? (u * x + v * y + w * z) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(u - x * t, v - y * t, w - z * t); };
  const near = p => { for (let i = 0; i < L0.length - 1; i++) if (dseg(p, L0[i], L0[i + 1]) <= tol) return true; return false; };
  for (let k = 1; k < lines.length; k++) { const l = lines[k], nr = l.map(near); let run = [];
    for (let i = 0; i < l.length; i++) { if (!nr[i]) { if (!run.length && i > 0) run.push(l[i - 1]); run.push(l[i]); } else if (run.length) { run.push(l[i]); out.push(run); run = []; if (once) break; } } /* once: nothing is drawn after the line has joined the trunk */
    if (run.length > 1) out.push(run); }
  return out;
}
/* Sutherland-Hodgman clip of a polygon [[u,v],...] to the rectangle u0..u1, v0..v1 */
function clipPoly(pts, u0, u1, v0, v1) {
  const edge = (P, ins, cut) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = ins(a), ib = ins(b); if (ia) o.push(a); if (ia !== ib) o.push(cut(a, b)); } return o; };
  const cu = c => (a, b) => { const t = (c - a[0]) / (b[0] - a[0]); return [c, a[1] + (b[1] - a[1]) * t]; }, cv = c => (a, b) => { const t = (c - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, c]; };
  let P = pts; P = edge(P, p => p[0] >= u0, cu(u0)); if (P.length) P = edge(P, p => p[0] <= u1, cu(u1)); if (P.length) P = edge(P, p => p[1] >= v0, cv(v0)); if (P.length) P = edge(P, p => p[1] <= v1, cv(v1)); return P;
}
/* an open polyline cut to the same rectangle: the runs that lie inside */
function clipLine(pts, u0, u1, v0, v1) {
  const out = []; let run = []; const ins = p => p[0] >= u0 && p[0] <= u1 && p[1] >= v0 && p[1] <= v1;
  for (const p of pts) { if (ins(p)) run.push(p); else { if (run.length > 1) out.push(run); run = []; } } if (run.length > 1) out.push(run); return out;
}
/* ---------- additive (fix round 1, 7 December 2026): smooth continuous tubes for paths with tube:'smooth', a regional skin file, lit cut faces.
   Reached only by scenes that use those keys (first user: fascia-iliaca.json). ---------- */
/* polylines cut to a z range, the cut ends interpolated onto the limit; each run remembers which of its ends the cut made */
function clipRuns(lines, c) {
  const z0 = c && c.zMin != null ? c.zMin : -1e9, z1 = c && c.zMax != null ? c.zMax : 1e9, out = [], ins = p => p[2] >= z0 && p[2] <= z1;
  const cross = (a, b) => { const lim = (a[2] - z0) * (b[2] - z0) < 0 ? z0 : z1, f = (lim - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, lim, (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * f]; };
  for (const l of lines) { let run = null;
    for (let i = 0; i < l.length; i++) { const p = l[i];
      if (ins(p)) { if (!run) { run = { pts: [], cut0: i > 0, cut1: false }; if (i > 0) run.pts.push(cross(l[i - 1], p)); } run.pts.push(p); }
      else if (run) { run.pts.push(cross(l[i - 1], p)); run.cut1 = true; if (run.pts.length > 1) out.push(run); run = null; } }
    if (run && run.pts.length > 1) out.push(run); }
  return out;
}
/* centripetal Catmull-Rom through the stored points, resampled about every `step` mm: the curve passes through every stored point, corners are rounded */
function smoothPath(l, step = 1.5) {
  const n = l.length; if (n < 3) return l.map(p => p.slice());
  const ph = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2], a[3] || 0], P = i => i < 0 ? ph(l[0], l[1]) : i >= n ? ph(l[n - 1], l[n - 2]) : l[i], out = [];
  const dt = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))), mix = (a, b, ta, tb, t) => { const f = (t - ta) / (tb - ta); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
  for (let i = 0; i < n - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), t0 = 0, t1 = t0 + dt(p0, p1), t2 = t1 + dt(p1, p2), t3 = t2 + dt(p2, p3), m = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]) / step));
    for (let j = 0; j < m; j++) { const f = j / m, t = t1 + (t2 - t1) * f, a1 = mix(p0, p1, t0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t), b1 = mix(a1, a2, t0, t2, t), b2 = mix(a2, a3, t1, t3, t), c = mix(b1, b2, t1, t2, t); c.push((p1[3] || 0) + ((p2[3] || 0) - (p1[3] || 0)) * f); out.push(c); }
  }
  out.push(l[n - 1].slice()); return out;
}
/* one continuous tube per run, with arc length (aS) and an end fade factor (aF) on every vertex. Ends made by the display cut can fade out
   (o.top / o.bottom: { fade: mm }) or narrow ({ taper: [mm, fraction] }); other ends are closed with a rounded cap. o.thin narrows the tube below a level. */
function softTube(runs, rmin, k, o = {}) {
  const segs = o.segs || 12, P = [], I = [], S = [], F = [];
  for (const R of runs) { const line = R.pts, n = line.length; if (n < 2) continue;
    const V = line.map(p => new THREE.Vector3(p[0], p[1], p[2])), L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + V[i].distanceTo(V[i - 1])); const LT = L[n - 1];
    const topFirst = line[0][2] >= line[n - 1][2], e0 = R.cut0 ? (topFirst ? o.top : o.bottom) : null, e1 = R.cut1 ? (topFirst ? o.bottom : o.top) : null;
    const T = new THREE.Vector3(), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3(), base = P.length / 3; let rings = 0;
    const ring = (c, r, s, f) => { for (let j = 0; j < segs; j++) { const an = j / segs * Math.PI * 2, x = Math.cos(an) * r, y = Math.sin(an) * r; P.push(c.x + N.x * x + B.x * y, c.y + N.y * x + B.y * y, c.z + N.z * x + B.z * y); S.push(s); F.push(f); } rings++; };
    const rad = i => { let r = Math.max(rmin, (line[i][3] || 0) * k); if (o.thin) r *= 1 - (1 - o.thin.to) * Math.max(0, Math.min(1, (o.thin.below - line[i][2]) / o.thin.over));
      for (const [e, d] of [[e0, L[i]], [e1, LT - L[i]]]) if (e && e.taper && d < e.taper[0]) r *= e.taper[1] + (1 - e.taper[1]) * (d / e.taper[0]); return r; };
    const fd = i => { let f = 1; for (const [e, d] of [[e0, L[i]], [e1, LT - L[i]]]) if (e && e.fade) f = Math.min(f, d / e.fade); return Math.max(0, f); };
    const frame = i => { T.copy(V[Math.min(i + 1, n - 1)]).sub(V[Math.max(i - 1, 0)]).normalize(); if (Math.abs(T.dot(N)) > 0.95) N.set(1, 0, 0); B.crossVectors(T, N).normalize(); N.crossVectors(B, T).normalize(); };
    const cap = (i, sg) => { const r = rad(i), f = fd(i); for (const a of sg > 0 ? [0.45, 0.8, 1] : [1, 0.8, 0.45]) { const th = a * Math.PI / 2; ring(V[i].clone().addScaledVector(T, sg * r * Math.sin(th)), Math.max(0.02, r * Math.cos(th)), L[i], f); } };
    frame(0); if (!(e0 && e0.fade)) cap(0, -1);
    for (let i = 0; i < n; i++) { frame(i); ring(V[i], rad(i), L[i], fd(i)); }
    if (!(e1 && e1.fade)) cap(n - 1, 1);
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) { const a = base + i * segs + j, b = base + i * segs + (j + 1) % segs, c = a + segs, d = b + segs; I.push(a, b, c, b, d, c); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
const SOFT_V = ['attribute float aS;attribute float aF;varying float vS;varying float vF;varying float vMz;\n', '#include <begin_vertex>\nvS=aS;vF=aF;vMz=position.z;'], SOFT_FADE = '#include <clipping_planes_fragment>\nif(vF<0.999){float bn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));if(vF*vF<bn)discard;}';
/* the faded ends on a plain material (the faint see-through pass) */
function softFade(m) { m.onBeforeCompile = sh => { sh.vertexShader = SOFT_V[0] + sh.vertexShader.replace('#include <begin_vertex>', SOFT_V[1]); sh.fragmentShader = 'varying float vS;varying float vF;varying float vMz;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', SOFT_FADE); }; m.customProgramCacheKey = () => 'bs3d-softx'; return m; }
/* nerve or vessel material for a smooth tube: matte, no outline. s.stripe marks a path whose position NORA² corrected with a fine dashed line
   along the middle of the tube (the "dashed" rule kept without chopping the nerve); s.stripeZ limits it to z ranges */
function softMat(s, art) {
  const ves = s.type === 'vessel', col = s.colour || (ves ? (art ? '#D43D2F' : '#3A66D0') : '#F6B92B'), Z = s.stripe ? (s.stripeZ || [[-1e6, 1e6]]) : [];
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: ves ? 0.74 : 0.5, metalness: 0, emissive: new THREE.Color(col).multiplyScalar(ves ? 0.04 : 0.1) });
  const U = { uSt: { value: new THREE.Color(s.stripeColour || col).multiplyScalar(s.stripeColour ? 1 : 0.4) }, uZa: { value: new THREE.Vector2(...(Z[0] || [1, 0])) }, uZb: { value: new THREE.Vector2(...(Z[1] || [1, 0])) }, uDp: { value: new THREE.Vector2(s.stripeLen || 6.5, s.stripeDuty || 0.6) } };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = SOFT_V[0] + sh.vertexShader.replace('#include <begin_vertex>', SOFT_V[1]);
    sh.fragmentShader = 'uniform vec3 uSt;uniform vec2 uZa;uniform vec2 uZb;uniform vec2 uDp;varying float vS;varying float vF;varying float vMz;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', SOFT_FADE)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{float bz=step(uZa.x,vMz)*step(vMz,uZa.y)+step(uZb.x,vMz)*step(vMz,uZb.y);if(bz>0.0){float bc=smoothstep(0.84,0.95,abs(normalize(normal).z));float bd=step(fract(vS/uDp.x),uDp.y);gl_FragColor.rgb=mix(gl_FragColor.rgb,uSt,bc*bd*0.92);}}'); };
  m.customProgramCacheKey = () => 'bs3d-soft'; return m;
}
const skinFile = src => get('skinf:' + src.index, async () => { const [J, b] = await Promise.all([fetchJSON(MODEL + src.index), fetch(MODEL + src.bin).then(r => { if (!r.ok) throw new Error(src.bin + ' ' + r.status); return r.arrayBuffer(); })]); return { J, pos: new Float32Array(b, J.pos_offset, J.vert_count * 3), idx: J.idx_type === 'u32' ? new Uint32Array(b, J.idx_offset, J.tri_count * 3) : new Uint16Array(b, J.idx_offset, J.tri_count * 3) }; });
const CSS2 = `.bs3d-stage.tall{height:clamp(440px,78vh,780px)}
.bs3d-note{position:absolute;left:92px;bottom:6px;margin:0;max-width:calc(100% - 100px);font:600 10px/1.25 "DM Mono",ui-monospace,Menlo,monospace;color:#FFD27A;background:rgba(8,14,30,.72);padding:3px 7px;border-radius:6px;pointer-events:none}
.bs3d-stage.blk .bs3d-edge.b{bottom:26px}
@media (max-width:1000px){.bs3d-stage.blk .bs3d-hint{display:none}}
.bs3d-more{margin:10px 12px 0;font-size:12.5px;color:#AEB9D0}.bs3d-more>summary{cursor:pointer;color:#DCE4F5;font-weight:700;padding:4px 0}.bs3d-more .bs3d-bar,.bs3d-more .bs3d-list,.bs3d-more .bs3d-leg{padding-left:0;padding-right:0}
.bs3d-edge{position:absolute;font:700 9.5px/1 "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.12em;color:#7C89A6;pointer-events:none}
.bs3d-edge.t{top:6px;left:50%;transform:translateX(-50%)}.bs3d-edge.b{bottom:6px;left:50%;transform:translateX(-50%)}.bs3d-edge.l{left:6px;top:50%;transform:translateY(-50%) rotate(-90deg);transform-origin:left top}.bs3d-edge.r{right:6px;top:50%;transform:translateY(-50%) rotate(90deg);transform-origin:right top}
.bs3d-lab.on{background:none;border:0;box-shadow:none;padding:0 2px;font:800 12px/1 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;color:#2A2010;text-shadow:0 0 3px #FFF6DC,0 0 3px #FFF6DC,0 0 2px #FFF6DC}
.bs3d-inset{margin:0;background:rgba(6,10,20,.94);border:1px solid rgba(255,255,255,.18);border-radius:10px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.45)}
.bs3d-stage>.bs3d-inset{position:absolute;right:10px;top:10px;width:min(31%,330px);z-index:2}
.bs3d-inset[hidden]{display:none}
.bs3d-inset figcaption{padding:6px 9px 5px;font-size:12px;line-height:1.3;color:#fff;font-weight:800}.bs3d-inset figcaption small{display:block;font:500 10.5px/1.3 inherit;color:#AEB9D0;margin-top:1px}
.bs3d-inset svg{display:block;width:100%;height:auto}.bs3d-inset svg text{font:700 10.5px/1 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;fill:#fff;paint-order:stroke;stroke:#060A14;stroke-width:2.6px;stroke-linejoin:round}
.bs3d-inset svg text.ed{font:700 8.5px/1 "DM Mono",ui-monospace,monospace;letter-spacing:.1em;fill:#8A96B0;stroke-width:2px}.bs3d-inset svg text.sm{font-size:9.5px;font-weight:600;fill:#DCE4F5}
.bs3d-ncap{margin:0;padding:6px 9px 7px;font-size:12px;line-height:1.35;color:#E9EEF8;min-height:2.7em;border-top:1px solid rgba(255,255,255,.1)}.bs3d-ncap b{color:#FFD27A}
.bs3d-tour{margin:10px 12px 0;padding:9px 12px;border-radius:10px;background:rgba(246,185,43,.10);border:1px solid rgba(246,185,43,.35)}
.bs3d-trow{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.bs3d-tn{font:800 13px/1.2 inherit;color:#FFD27A;margin-right:4px}
.bs3d-tcap{margin:6px 0 0;font-size:15px;line-height:1.4;color:#fff;font-weight:600}.bs3d-tour.idle .bs3d-tcap{font-size:13px;font-weight:500;color:#C9D3E6;margin:0}
.bs3d-tour.idle{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.bs3d-cards{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.bs3d-cards p{flex:1 1 240px;margin:0;padding:6px 9px;border-radius:8px;background:rgba(255,255,255,.07);font-size:12.5px;line-height:1.4;color:#DCE4F5;border-left:3px solid #8B6CF6}
.bs3d button.bs3d-b.go{background:#F6B92B;color:#1D1400;border-color:#F6B92B;font-weight:800}
.bs3d-bar .sep{flex:0 0 1px;align-self:stretch;background:rgba(255,255,255,.18);margin:0 4px}
.bs3d-ncap2{margin:6px 12px 0;padding:0 2px;font-size:12.5px;line-height:1.4;color:#DCE4F5;min-height:1.4em}.bs3d-ncap2 b{color:#FFD27A}
.bs3d button.bs3d-b:disabled{opacity:.4;cursor:default}
@media (max-width:560px){.bs3d-stage.tall{height:min(56vh,460px)}.bs3d-note{font-size:8.5px;left:72px;max-width:calc(100% - 78px)}.bs3d-stage.blk .bs3d-edge.b{bottom:34px}.bs3d.hasblk .bs3d-bar{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:5px}.bs3d.hasblk .bs3d-bar>*{flex:0 0 auto}.bs3d-edge{font-size:8.5px}.bs3d-lab.on{font-size:10.5px}.bs3d-tcap{font-size:14px}.bs3d-inset{margin:8px 12px 0}}
.bs3d-note b{color:#FFD27A;font-weight:600}
.bs3d-iso{position:absolute;left:12px;top:26px;margin:0;font:800 19px/1.2 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;color:#fff;text-shadow:0 2px 8px #000,0 0 2px #000;pointer-events:none}
.bs3d-iso[hidden],.bs3d-tour [hidden]{display:none}
.bs3d-lab small.tg{color:#B9F58A}
@media (max-width:560px){.bs3d-iso{font-size:15px}}
.bs3d-gtour{margin:0;padding:9px 12px 10px;border-top:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.035)}
.bs3d-gcount{font:700 11px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#FFD27A;margin-right:4px;min-width:104px}
.bs3d-gdots{display:flex;flex-wrap:wrap;gap:0;margin-left:auto}
.bs3d-gdots button{width:24px;height:26px;padding:0;border:0;background:none;cursor:pointer;position:relative}
.bs3d-gdots button::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:rgba(255,255,255,.34)}
.bs3d-gdots button.done::after{background:#C9D3E6}
.bs3d-gdots button[aria-current=step]::after{background:#F6B92B;width:10px;height:10px;margin:-5px;box-shadow:0 0 0 3px rgba(246,185,43,.25)}
.bs3d-gcap{margin:8px 0 0;font-size:15px;line-height:1.4;color:#fff;min-height:42px}
.bs3d-gcap small{display:block;font-size:11.5px;color:#AEB9D0;margin-top:3px}.bs3d-gcap small a,.bs3d-gphase small a,.bs3d-gcard a{color:#9CC3FF}
.bs3d-gphase{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);width:max-content;max-width:min(62%,600px);margin:0;padding:8px 12px 9px;border-radius:10px;background:rgba(8,14,30,.92);border:1px solid rgba(255,255,255,.18);font-size:14px;line-height:1.35;color:#fff;text-align:left;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.4);z-index:3}
.bs3d-gphase b,.bs3d-gcard b{display:block;font:700 10px/1.2 "DM Mono",ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#FFD27A;margin-bottom:3px}
.bs3d-gphase small{display:block;font-size:11.5px;color:#AEB9D0;margin-top:4px;pointer-events:auto}
.bs3d-gcard{position:absolute;left:10px;top:10px;width:min(340px,36%);padding:9px 11px;border-radius:10px;background:rgba(8,14,30,.95);border:1px solid rgba(255,255,255,.2);border-left:4px solid #58D6C4;font-size:12.5px;line-height:1.36;color:#E9EEF8;box-shadow:0 6px 20px rgba(0,0,0,.4);z-index:3}
.bs3d-gcard b{color:#8FE3D6}.bs3d-gcard p{margin:0 0 6px;opacity:.5;transition:opacity .3s}.bs3d-gcard p.on{opacity:1}.bs3d-gcard p:last-child{margin-bottom:0}.bs3d-gcard strong{color:#fff}
.bs3d-gcard i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:0}.bs3d-gcard small{display:block;font-size:10.5px;color:#AEB9D0;margin-top:1px}
.bs3d-gphase[hidden],.bs3d-gcard[hidden],.bs3d-gout[hidden],.bs3d-edge[hidden],.bs3d-gkey[hidden]{display:none}@media (max-width:560px){.bs3d-stage.guiding .bs3d-badge{top:22px}}
.bs3d-stage.guiding .bs3d-badge.gk span+span{display:block}.bs3d-badge.gk span{max-width:260px;white-space:normal}
.bs3d-gkey{flex:1 1 100%;margin:4px 0 0;font:600 10.5px/1.35 "DM Mono",ui-monospace,monospace;color:#AEB9D0}
.bs3d-lab.gold{border-left-color:#F6C445;background:rgba(48,36,4,.94);color:#FFE6A3}.bs3d-lab.gold small{color:#F6C445}
.bs3d-lab.warn{border-left-color:#FF6B5E;background:rgba(52,10,8,.94);color:#FFD3CE}.bs3d-lab.warn small{color:#FF8E84}
.bs3d-lab.pw{border-left-color:#5CD6FF;background:rgba(6,26,40,.86);font-size:10.5px;padding:2px 6px}
@media (max-width:560px){.bs3d-gout .bs3d-gcard.some p:not(.on){display:none}.bs3d-gout .bs3d-gcard p.on{margin-bottom:0}}
.bs3d-gout{margin:8px 12px 0}.bs3d-gout .bs3d-gphase,.bs3d-gout .bs3d-gcard{position:static;transform:none;width:auto;max-width:none;margin:0 0 6px}
.bs3d-stage.guiding .bs3d-hint,.bs3d-stage.guiding .bs3d-badge span+span{display:none}
@media (max-width:560px){.bs3d-gcount{flex:1 1 100%;margin:0 0 2px}.bs3d-gdots{margin-left:0;flex:1 1 100%;flex-wrap:wrap;justify-content:flex-start}.bs3d-gdots button{flex:0 0 auto;min-width:24px;width:calc(100% / 12);max-width:32px;height:32px}.bs3d-gtour button.bs3d-b{min-height:44px}.bs3d-gcap{font-size:14px}.bs3d-gphase{font-size:13px}}
@media (pointer:coarse){.bs3d-gdots button{height:44px}}
/* round 2 (opt-in, G.phoneOverlay): on a phone the phase and card boxes sit inside the stage as a short overlay at the bottom (as on the ESP figure); the
   step dots are one scrollable row; the tour bar keeps clear of the fixed tab bar when scrolled into view */
.bs3d-stage.gnarrow .bs3d-gphase{left:6px;right:6px;bottom:6px;transform:none;width:auto;max-width:none;font-size:11.5px;line-height:1.28;padding:5px 8px 6px}
.bs3d-stage.gnarrow .bs3d-gphase small{display:none}.bs3d-stage.gnarrow .bs3d-gphase b{font-size:9px;margin-bottom:1px}
.bs3d-stage.gnarrow .bs3d-gcard{left:6px;right:6px;top:auto;bottom:6px;width:auto;font-size:11.5px;padding:6px 8px;max-height:38%;overflow:hidden}
.bs3d-stage.gnarrow .bs3d-gcard.some p:not(.on){display:none}.bs3d-stage.gnarrow .bs3d-gcard p.on{margin-bottom:0}
.bs3d-stage.gnarrow .bs3d-gphase:not([hidden]) + .bs3d-gcard{top:6px;bottom:auto}
.bs3d-gtour.g1row{scroll-margin-bottom:84px}
.bs3d-stage.gnarrow.guiding .bs3d-comp{display:none}.bs3d-stage.blk.gnarrow.guiding .bs3d-edge.b{bottom:5px}.bs3d-stage.gnarrow .bs3d-gphase,.bs3d-stage.gnarrow .bs3d-gcard{bottom:20px}.bs3d-stage.gnarrow .bs3d-gphase:not([hidden]) + .bs3d-gcard{bottom:auto}
.bs3d-stage.insetL .bs3d-badge{right:auto;left:8px;align-items:flex-start;max-width:44%}.bs3d-stage.insetL .bs3d-badge span{text-align:left}
.bs3d-loupe{position:absolute;left:0;top:0;width:208px;height:208px;border-radius:12px;border:2px solid rgba(246,185,43,.9);box-shadow:0 0 0 3px rgba(8,14,30,.72),0 8px 22px rgba(0,0,0,.45);pointer-events:none;z-index:2}.bs3d-loupe[hidden]{display:none}
.bs3d-loupe span{position:absolute;left:-2px;right:-2px;top:100%;margin-top:6px;text-align:center;white-space:normal;font:600 10px/1.2 "DM Mono",ui-monospace,monospace;background:rgba(8,14,30,.86);color:#F6D27A;padding:3px 7px;border-radius:6px}
@media (max-width:560px){.bs3d-loupe span{font-size:9px}}
@media (max-width:560px){.bs3d-gtour.g1row .bs3d-gdots{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.bs3d-gtour.g1row .bs3d-gdots::-webkit-scrollbar{display:none}.bs3d-gtour.g1row .bs3d-gdots button{flex:0 0 26px;width:26px;min-width:26px;max-width:26px}
  .bs3d-stage.blk.g1row{height:clamp(280px,calc(100dvh - 460px),430px)}}`;
function injectCSS2() { if (document.getElementById('bs3d-css2')) return; const s = document.createElement('style'); s.id = 'bs3d-css2'; s.textContent = CSS2; document.head.appendChild(s); }

const CSS = `.bs3d{background:#0B1020;color:#E9EEF8;border-radius:14px;overflow:hidden;font:14px/1.5 "Plus Jakarta Sans","Segoe UI",system-ui,-apple-system,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.45);max-width:100%}
.bs3d *{box-sizing:border-box}
.bs3d-cap{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 14px 9px;border-bottom:1px solid rgba(255,255,255,.08)}
.bs3d-t{font-size:16px;font-weight:800;color:#fff;margin:0}
.bs3d-sub{flex:1 1 100%;font-size:12.5px;color:#AEB9D0;margin:0}.bs3d-sub b{color:#FFD27A}
.bs3d-tag{display:inline-block;font:700 10px/1 "DM Mono",ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.05em;padding:4px 7px;border-radius:999px;background:rgba(255,255,255,.12);color:#DCE4F5;white-space:nowrap;vertical-align:middle}
.bs3d-tag.warn{background:#F4B63F;color:#2A1A00}.bs3d-tag.ill{background:#8B6CF6;color:#fff}.bs3d-tag.sch{background:#11B8A8;color:#02201C}.bs3d-tag.unr{background:#E5484D;color:#fff}.bs3d-tag.chk{background:#F97316;color:#1F0A00}
.bs3d-stage{position:relative;height:clamp(320px,60vh,560px);background:radial-gradient(ellipse at 50% 42%,#18223F,#0B1020 72%);touch-action:none;outline:none;overflow:hidden}
.bs3d-stage:focus-visible{box-shadow:inset 0 0 0 2px #F6B92B}
.bs3d-stage canvas{display:block;width:100%;height:100%}
.bs3d-lines,.bs3d-comp{position:absolute;pointer-events:none;overflow:visible}.bs3d-lines{inset:0;width:100%;height:100%}
.bs3d-comp{left:6px;bottom:6px;width:78px;height:78px}.bs3d-comp text{font:700 10px/1 "DM Mono",ui-monospace,monospace;fill:#C9D3E6;text-anchor:middle;dominant-baseline:central}
.bs3d-labs{position:absolute;inset:0;pointer-events:none}
.bs3d-lab{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;font:700 12px/1.15 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;color:#fff;background:rgba(8,14,30,.88);border:0;border-left:3px solid #F6B92B;border-radius:6px;padding:4px 7px;white-space:nowrap;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.bs3d-lab small{display:block;font:600 9.5px/1.2 "DM Mono",ui-monospace,monospace;color:#C3B5FF;text-transform:uppercase;letter-spacing:.04em;margin-top:2px}
.bs3d-lab.sel{outline:2px solid #fff;outline-offset:1px}.bs3d-lab.behind{opacity:.55}
.bs3d-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;color:#AEB9D0;font-size:13px;text-align:center;padding:20px}
.bs3d-hint{position:absolute;right:10px;bottom:6px;margin:0;font-size:11px;color:#8A96B0;pointer-events:none;text-align:right}
.bs3d-badge{position:absolute;top:8px;right:8px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none;max-width:62%}
.bs3d-badge span{font:600 10.5px/1.25 "DM Mono",ui-monospace,monospace;background:rgba(8,14,30,.8);color:#DCE4F5;padding:4px 7px;border-radius:6px;text-align:right}
.bs3d-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:9px 12px 0;margin:0}
.bs3d-bar>span{font:700 10.5px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0;margin-right:2px}
.bs3d button.bs3d-b{background:rgba(255,255,255,.08);color:#E9EEF8;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:6px 11px;font:600 12.5px/1.1 inherit;cursor:pointer;min-height:32px}
.bs3d button.bs3d-b[aria-pressed=true]{background:#fff;color:#0B1020;border-color:#fff}
.bs3d button:focus-visible,.bs3d summary:focus-visible{outline:2px solid #F6B92B;outline-offset:2px}
.bs3d-info{margin:10px 12px 0;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.05);min-height:86px}
.bs3d-info h3{margin:2px 0 4px;font-size:16px;color:#fff;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.bs3d-info p{margin:4px 0}
.bs3d-info i.dot,.bs3d-list i,.bs3d-leg i{display:inline-block;width:11px;height:11px;border-radius:50%;flex:0 0 auto}
.bs3d-kind{font:700 10.5px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0}
.bs3d-cite{font-size:12px;color:#AEB9D0}.bs3d-cite a{color:#9CC3FF}
.bs3d-list{display:flex;flex-wrap:wrap;gap:5px;padding:8px 12px 0}
.bs3d-list button{display:inline-flex;align-items:center;gap:6px;background:transparent;color:#DCE4F5;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:4px 9px;font:600 12px/1.2 inherit;cursor:pointer;min-height:28px}
.bs3d-list button[aria-pressed=true]{background:rgba(255,255,255,.16);border-color:#fff}
.bs3d-leg{display:flex;flex-wrap:wrap;gap:5px 12px;padding:9px 14px 0;font-size:12px;color:#C9D3E6}.bs3d-leg span{display:inline-flex;align-items:center;gap:6px}
.bs3d-leg i.stripe{border-radius:3px;width:14px}.bs3d-leg i.dash{border-radius:0;height:0;width:16px;border-top:2px dashed currentColor;background:none!important}
.bs3d-src{margin:10px 12px 12px;font-size:12px;color:#AEB9D0}.bs3d-src summary{cursor:pointer;color:#DCE4F5;font-weight:700}.bs3d-src ul{margin:6px 0;padding-left:18px}.bs3d-src li{margin:3px 0}.bs3d-src h4{margin:8px 0 2px;font-size:12px;color:#fff}
@media (max-width:560px){.bs3d-stage{height:min(64vh,430px)}.bs3d-lab{font-size:11px;padding:3px 6px}.bs3d-lab small{font-size:8.5px}.bs3d-hint{display:none}.bs3d-comp{width:64px;height:64px}.bs3d-info{min-height:70px}.bs3d-badge span{font-size:9.5px}.bs3d-badge span+span{display:none}}
@media (prefers-reduced-motion:reduce){.bs3d *{transition:none!important;animation:none!important}}`;
const EXCSS = '.bs3d-ex[hidden],.bs3d-ex small[hidden],.bs3d-exbadge[hidden]{display:none!important}.bs3d.bs3d .bs3d-bar.bs3d-ex{flex-wrap:wrap;align-items:center;overflow-x:visible}.bs3d.bs3d .bs3d-bar.bs3d-ex>input[type=range]{flex:1 1 140px;max-width:260px;min-width:110px;height:30px;accent-color:#F6B92B}.bs3d.bs3d .bs3d-bar.bs3d-ex>small{flex:1 1 100%;white-space:normal;color:#C9D3E6;font-size:12.5px;line-height:1.4}.bs3d-badge .bs3d-exbadge{background:#F6B92B;color:#141A2B;font-weight:700}.bs3d-exq{position:absolute;top:10px;left:10px;z-index:7;min-height:34px;padding:6px 13px;border-radius:999px;border:1px solid rgba(246,185,43,.75);background:rgba(11,16,32,.84);color:#F6D27A;font:600 13px/1.1 inherit;cursor:pointer}.bs3d-exq:hover{background:rgba(40,48,78,.92)}.bs3d-exq[aria-pressed=true]{background:#F6B92B;color:#141A2B}.bs3d-exq:focus-visible{outline:2px solid #fff;outline-offset:2px}@media (pointer:coarse){.bs3d-exq{min-height:44px;padding:8px 15px}}';
function injectCSS() { if (!document.getElementById('bs3d-css-ex')) { const x = document.createElement('style'); x.id = 'bs3d-css-ex'; x.textContent = EXCSS; document.head.appendChild(x); } if (document.getElementById('bs3d-css')) return; const s = document.createElement('style'); s.id = 'bs3d-css'; s.textContent = CSS; document.head.appendChild(s); }
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TAGS = { illustrative: ['ill', 'illustrative'], schematic: ['sch', 'schematic'], draft: ['warn', 'draft for sign-off'], made: ['chk', 'constructed from published anatomy'], derived: ['ill', 'derived, illustrative'], described: ['sch', 'schematic, drawn to the described course'], 'constructed from published anatomy': ['chk', 'constructed from published anatomy'] };
const tagHTML = fl => (fl || []).filter(f => TAGS[f]).map(f => `<span class="bs3d-tag ${TAGS[f][0]}">${TAGS[f][1]}</span>`).join(' ');
const KIND = { bone: 'Bone', muscle: 'Muscle', nerve: 'Nerve', vessel: 'Vessel', marker: 'Block level', landmark: 'Bony landmark', schematic: 'Schematic', territory: 'Periosteal territory', ligament: 'Ligament', fascia: 'Fascia', skin: 'Skin', cut: 'Cut face', probe: 'Probe position', needle: 'Needle', la: 'Local anaesthetic' };
const RAD = { root: 2.4, trunk: 2.8, division: 2.1, cord: 2.5, nerve: 1.9, branch: 1.3 };
/* ---------- NEEDLE INDENTATION (Dr Mohanraj, 11 Dec 2026: "use it as a dictum for all blocks") ----------
   A copy of the reusable piece in assets/esp3d.js (that file belongs to another build and is not imported here); same rules, same sizes.
   As a needle advances, tissue deforms before it is pierced: the skin dimples round the tip, the fat ahead of it is compressed, and each
   fascia or muscle layer tents ahead of the tip; when the tip passes through, the layer springs most of the way back (the "pop"), leaving a
   shallow dimple round the shaft that fades as the tip moves on (needle-insertion literature: Okamura 2004; van Gerwen 2012, IND_SRC).
   The sizes are drawing values, tagged illustrative. Opt-in per approach: block.approaches[].needle.indent = { layers: [{ s | hit, give, keep,
   floor }], stop } (s, mm from the skin along the needle; hit, the cut structure whose first crossing gives s; stop, mm beyond which nothing
   is pushed: bone, or the pleura). Scenes without it never reach this code. */
const IND = { sigma: 3.2, ahead: 6, behind: 2, res: 2.6, press: 0.55, fade: 6, slow: 0.3, reach: 12 };
const IND_SRC = [['Okamura 2004', 'https://doi.org/10.1109/tbme.2004.831542'], ['van Gerwen 2012', 'https://doi.org/10.1016/j.medengphy.2012.04.007']];
const smooth01 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function indentLayers(list) { const o = []; for (const L of list.filter(x => x && isFinite(x.s)).sort((a, b) => a.s - b.s)) if (!o.length || L.s - o[o.length - 1].s > o[o.length - 1].give + 0.5) o.push(L); return o; }
function indentState(layers, s, stop, back) {
  const F = { act: 0, c: 0, press: 0, res: [], tip: s, stop, tenting: false }; if (back || !(s > 0) || !layers) return F;
  for (const L of layers) { if (s < L.s) break; const g = s - L.s; if (g < L.give) { F.act = g; F.c = L.s; F.tenting = true; } else F.res.push({ s0: L.s, amp: L.keep * L.give * Math.exp(-(g - L.give) / IND.fade) + (L.floor || 0) }); if (F.tenting) break; }
  if (!F.tenting) F.press = IND.press * smooth01(0.3, 2.5, stop - s); return F;
}
function indentAt(F, al, r) {
  if (!F) return 0; const free = smooth01(0, 2, F.stop - al); if (free <= 0) return 0; const sg = 2 * IND.sigma * IND.sigma, rr = 2 * IND.res * IND.res, bb = 2 * IND.behind * IND.behind, w = x => x >= 0 ? Math.exp(-x / IND.ahead) : Math.exp(-x * x / bb);
  let d = ((F.act ? F.act * w(al - F.c) : 0) + (F.press ? F.press * w(al - F.tip) : 0)) * Math.exp(-r * r / sg);
  for (const q of F.res) { const y = al - q.s0; d += q.amp * Math.exp(-(r * r + y * y) / rr); } return d * free;
}
/* a linear probe of our own design (the same moulded body as the erector spinae figure): lofted from rounded cross-sections [z, half length,
   half width, roundness, colour], footprint 50 x 12 mm before scaling; z runs from the face (0) to the cable end */
function probeLoft() {
  const SEC = [[0, 25, 6, 7, 0], [1.4, 25.7, 6.7, 6, 0], [8.4, 25.5, 7.3, 5, 0], [8.8, 25.4, 7.4, 5, 1], [21, 21.6, 9, 3.6, 1], [36, 16.2, 10.4, 3, 1], [60, 14.2, 10.8, 2.6, 1], [80, 12.6, 9.8, 2.5, 1], [91, 8.6, 7.6, 2.2, 1], [91.4, 8.4, 7.4, 2.2, 2], [100, 4.6, 4.6, 2, 2], [114, 3.4, 3.4, 2, 2]];
  const lin = h => new THREE.Color(h).toArray(), COL = [lin('#5B647C'), lin('#E9EDF3'), lin('#3C4459')], n = 48, P = [], K = [], I = [];
  const pt = (a, b, e, j) => { const t = j / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / e)]; };
  SEC.forEach(([z, a, b, e, c], k) => { for (let j = 0; j < n; j++) { const q = pt(a, b, e, j); P.push(q[0], q[1], z); K.push(...COL[c]); } if (k) for (let j = 0; j < n; j++) { const a0 = (k - 1) * n + j, a1 = (k - 1) * n + (j + 1) % n; I.push(a0, a1, a0 + n, a1, a1 + n, a0 + n); } });
  for (const [z, a, b, e, col, flip] of [[0, 25, 6, 7, lin('#232836'), true], [114, 3.4, 3.4, 2, COL[2], false]]) { const c0 = P.length / 3; P.push(0, 0, z); K.push(...col); for (let j = 0; j < n; j++) { const q = pt(a, b, e, j); P.push(q[0], q[1], z); K.push(...col); } for (let j = 0; j < n; j++) { const a0 = c0 + 1 + j, a1 = c0 + 1 + (j + 1) % n; if (flip) I.push(c0, a1, a0); else I.push(c0, a0, a1); } }
  return { P, K, I };
}

export function mountBlockScene(el, opts = {}) {
  injectCSS();
  const RMQ = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null, onRM = e => { RM = e.matches; if (controls) controls.enableDamping = !RM; }; let RM = !!(RMQ && RMQ.matches); if (RMQ && RMQ.addEventListener) RMQ.addEventListener('change', onRM);
  let LIGHTS = null, labelsOn = opts.labels !== false, ghostMode = true, musclesSolid = false, S = null, disposed = false, raf = 0, sel = null, curView = null, anim = null, pendingView = opts.view || null, pendingGhost = null;
  let renderer, scene, camera, controls, root, frameC = new THREE.Vector3(), frameR = 100, frameBox = [], terr = null, occT = 0, lastCam = '', ro;
  const items = [], byId = {}, labs = [], groupsOn = {}, ray = new THREE.Raycaster(), _v = new THREE.Vector3(), _w = new THREE.Vector3();
  /* exploded view (opt-in per scene: S.explode): the muscles slide apart from the block site; nerves, vessels, bone and the local anaesthetic do not move */
  const ex = { k: 0, from: 0, to: 0, t0: 0, dur: 0, built: false, list: [], solid0: null, E: null };
  let plx = null; /* plexus levels: stays null unless the scene has a "plexus" section */
  let blk = null, PK = null; /* block extras: both stay null unless the scene names a mesh pack or has a "block" section */
  el.classList.add('bs3d'); el.innerHTML = `<div class="bs3d-cap"><h2 class="bs3d-t">3D anatomy</h2><span class="bs3d-tag">Adult</span><span class="bs3d-tag warn">Draft for clinical sign-off</span><p class="bs3d-sub"></p></div>
<div class="bs3d-stage" tabindex="0" role="application" aria-roledescription="3D model" aria-label="3D anatomy model. Drag or use the arrow keys to turn it; plus and minus zoom; Escape clears the selection."><p class="bs3d-load">Loading 3D anatomy…</p><svg class="bs3d-lines" aria-hidden="true"></svg><div class="bs3d-labs"></div><div class="bs3d-badge" aria-hidden="true"></div><svg class="bs3d-comp" viewBox="-39 -39 78 78" aria-hidden="true"></svg><p class="bs3d-hint">Drag to turn · scroll or pinch to zoom · arrow keys when focused</p></div>
<div class="bs3d-bar bs3d-views" role="toolbar" aria-label="Views"></div><div class="bs3d-bar bs3d-ex" role="toolbar" aria-label="Exploded view" hidden></div><div class="bs3d-bar bs3d-togs" role="toolbar" aria-label="Show or hide"></div>
<div class="bs3d-info" aria-live="polite"></div><div class="bs3d-list" role="group" aria-label="Structures in this scene"></div><div class="bs3d-leg"></div><details class="bs3d-src"><summary>Sources</summary><div></div></details>`;
  const $ = q => el.querySelector(q), stage = $('.bs3d-stage'), linesSvg = $('.bs3d-lines'), labLayer = $('.bs3d-labs'), info = $('.bs3d-info'), comp = $('.bs3d-comp');
  const m2w = v => new THREE.Vector3(v[0], v[2], -v[1]); /* model (z up, -y anterior) to world (y up, +z anterior) */

  /* ---------- materials ---------- */
  function ghostMat(col, op = 0.12) {
    const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, metalness: 0, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
    m.userData.ghostOp = op;
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat bsF=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor.a*=0.45+2.2*pow(bsF,2.0);'); };
    m.customProgramCacheKey = () => 'bs3d-ghost'; return m;
  }
  const solidMat = (col, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.62, metalness: 0.02 }, o));
  function materialFor(s) {
    if (s.mat === 'sheet') return sheetMat(s); if (s.type === 'skin') return skinMat(s);
    const t = s.type, r = s.role || 'ghost', col = s.colour || (t === 'bone' ? '#E6D9BC' : t === 'muscle' ? '#B65A50' : t === 'vessel' ? (/vein/i.test(s.name) ? '#3A66D0' : '#D43D2F') : '#F6B92B');
    if (r === 'ghost') return ghostMat(s.ghostColour || (t === 'bone' ? '#AFC0DA' : t === 'muscle' ? '#D48A7E' : t === 'vessel' ? col : '#E0B060'), s.opacity || (t === 'muscle' ? 0.08 : t === 'vessel' ? 0.16 : 0.12));
    if (r === 'semi') return solidMat(col, { transparent: true, opacity: s.opacity || 0.5, depthWrite: false, roughness: 0.6 });
    if (t === 'muscle') return solidMat(col, { transparent: true, opacity: s.opacity || 0.58, depthWrite: false, roughness: 0.58 });
    if (t === 'nerve') return solidMat(col, { roughness: 0.42, metalness: 0.05, emissive: new THREE.Color(col).multiplyScalar(r === 'context' ? 0.02 : 0.12), transparent: r === 'context', opacity: r === 'context' ? (s.opacity || 0.55) : 1 });
    if (t === 'bone') return solidMat(col, { roughness: 0.72 });
    return solidMat(col, { roughness: 0.45, transparent: !!s.opacity, opacity: s.opacity || 1 });
  }

  /* ---------- build ---------- */
  async function build() {
    S = typeof opts.scene === 'string' ? await fetchJSON(/\.json/.test(opts.scene) ? opts.scene : SCENES + opts.scene + '.json?v=4') : opts.scene; scrub(S); if (disposed) return;
    $('.bs3d-t').textContent = S.title; $('.bs3d-sub').innerHTML = esc(S.caption || 'Adult anatomy. Draft for clinical sign-off.') + (S.side ? ` Right side shown.` : '');
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearColor(0x0B1020, 1); renderer.localClippingEnabled = true;
    stage.insertBefore(renderer.domElement, stage.firstChild); renderer.domElement.setAttribute('aria-hidden', 'true');
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(30, 1, 5, 6000);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x3a4566, 1.05); scene.add(hemi); const key = new THREE.DirectionalLight(0xfff4e8, 1.8); key.position.set(-300, 500, 900); const rim = new THREE.DirectionalLight(0xbcd2ff, 0.5); rim.position.set(600, -200, -700);
    for (const L of [key, rim]) { camera.add(L); L.target.position.set(0, 0, -1); camera.add(L.target); } scene.add(camera); LIGHTS = { hemi, key }; /* lights follow the camera, so every view is lit from the viewer's upper left */
    root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);
    controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = !RM; controls.dampingFactor = 0.12; controls.rotateSpeed = 0.8;
    const st = S.structures || [], files = new Set(); st.forEach(s => s.file && files.add(s.file)); (S.nerveSets || []).forEach(n => files.add(n.file)); (S.markers || []).forEach(m => m.file && files.add(m.file));
    const fl = [...files], pathOf = f => S.paths && S.paths[f] ? fetchJSON(MODEL + S.paths[f]) : plexusJSON(f), [B, Mu, ...PX] = await Promise.all([st.some(s => s.type === 'bone' && !s.pack) ? partSet('bone') : null, st.some(s => s.type === 'muscle') && !S.fibreOnly ? partSet('mus') : null, ...fl.map(pathOf)]);
    if (S.pack) { PK = await packLoad(S.pack); if (disposed) return; }
    if (disposed) return; const PLX = {}; fl.forEach((f, i) => PLX[f] = PX[i]);
    (S.groups || []).forEach(g => groupsOn[g.id] = g.on !== false);
    /* muscle fibres (musclefibre.js): muscles in media/model3d/fibre/ are drawn with fibre lines from origin to insertion; others, or opts.fibre === false, keep the flat material */
    const fib = {}; if (opts.fibre !== false && S.fibre !== false) await Promise.all(st.filter(s => s.type === 'muscle' && s.fibre !== false).map(s => loadMuscleFibre(s.name, { colour: s.colour, opacity: opts.muscleOpacity != null ? opts.muscleOpacity : (s.fibreOpacity != null ? s.fibreOpacity : Math.max(s.opacity || 0.58, 0.6)), clip: s.clip }).then(mf => { if (mf) fib[s.name] = mf; }).catch(e => console.warn('[blockscene3d] fibre', s.name, e))));
    if (disposed) { Object.values(fib).forEach(f => f.dispose()); return; }
    for (const s of st) {
      if (s.pack || s.type === 'skin') { await addExtra(s); if (disposed) { Object.values(fib).forEach(f => f.dispose()); return; } continue; }
      if (s.type === 'muscle' && !Mu && !fib[s.name]) { console.warn('[blockscene3d] no fibre geometry for', s.name); continue; }
      if (s.type === 'bone' || s.type === 'muscle') { const mf = s.type === 'muscle' ? fib[s.name] : null, g = mf ? mf.geometry : partGeometry(s.type === 'bone' ? B : Mu, s.name, s.clip); if (!g) { console.warn('[blockscene3d] no geometry for', s.name); continue; } const it = addItem(mf ? Object.assign({}, s, { _mat: mf.material }) : s, g); if (mf) it.fibre = { op: mf.material.opacity, za: mf.entry && mf.entry.za_object, name: mf.entry && mf.entry.name }; }
      else if (s.type === 'nerve' || s.type === 'vessel') addPath(s, PLX[s.file]);
    }
    for (const ns of S.nerveSets || []) { const D = PLX[ns.file], ex = ns.exclude ? new RegExp(ns.exclude) : null, inc = ns.include ? new RegExp(ns.include) : null, done = new Set(st.filter(s => s.file === ns.file).map(s => s.name)), seen = new Set();
      for (const n of D.nerves) { if (done.has(n.n) || seen.has(n.n) || (ex && ex.test(n.n)) || (inc && !inc.test(n.n))) continue; seen.add(n.n); const k = ns.key && new RegExp(ns.key).test(n.n), lab = (ns.labels || {})[n.n];
        addPath({ id: 'n:' + n.n, type: 'nerve', file: ns.file, name: n.n, role: k ? 'key' : (ns.role || 'context'), colour: (ns.colours || {})[n.k] || '#E0A84A', r: (ns.radius || {})[n.k], clip: ns.clip, label: n.n, short: lab && lab.short, prelabel: lab ? (lab.pri != null ? lab.pri : 2) : 0, anchor: lab && lab.anchor, note: (lab && lab.note) || ns.notes && Object.entries(ns.notes).find(([re]) => new RegExp(re).test(n.n))?.[1] || '', flags: n.made ? ['made'] : [], list: !!lab, kindLabel: n.k, src: ns.src }, D); } }
    if (S.territory) buildTerritory(S.territory);
    for (const m of S.markers || []) addMarker(m, PLX[m.file]);
    for (const l of S.landmarks || []) addLandmark(l);
    for (const sc of S.schematic || []) addSchematic(sc);
    if (S.light > 0 && LIGHTS) { LIGHTS.hemi.intensity *= S.light; LIGHTS.key.intensity *= S.light; }   /* round 2: a brighter scene, opt-in per scene (S.light) */
    if (S.block) { injectCSS2(); blk = await blockExtras(); if (disposed) return; }
    if (S.plexus) plx = plexusExtras();
    frame(); buildExplode(); buildUI(); applyVis();
    const ld = $('.bs3d-load'); ld && ld.remove();
    ro = new ResizeObserver(resize); ro.observe(stage); resize();
    setView(pendingView || S.defaultView || (S.views && S.views[0] && S.views[0].id), true); if (pendingGhost != null) setGhost(pendingGhost);
    hookInput(); showInfo(null); loop(); if (blk) blk.start();
  }
  function addItem(s, g, extra = {}) {
    const mat = s._mat || materialFor(s), mesh = new THREE.Mesh(g, mat); mesh.renderOrder = s.role === 'ghost' ? 2 : (mat.transparent ? 1 : 0); root.add(mesh);
    const it = Object.assign({ s, id: s.id || s.name, type: s.type, role: s.role || 'ghost', label: s.label || s.name, meshes: [mesh], pick: s.pick === false ? [] : [mesh], group: s.group, flags: s.flags || [] }, extra);
    mesh.userData.item = it; items.push(it); byId[it.id] = it;
    if (!it.anchor) { const a = nearestVertex(g, s.anchor && s.anchor.p ? new THREE.Vector3(...s.anchor.p) : g.boundingBox.getCenter(new THREE.Vector3())); it.anchor = { p: a.p, n: s.type === 'bone' && it.role !== 'ghost' ? a.n : undefined }; } /* label anchors snap to a mesh vertex */
    if (s.prelabel) addLabel(it, s.prelabel); return it;
  }
  function nearestVertex(g, c) { const P = g.attributes.position.array, Nn = g.attributes.normal.array; let b = 0, bd = 1e18; for (let i = 0; i < P.length; i += 3) { const d = (P[i] - c.x) ** 2 + (P[i + 1] - c.y) ** 2 + (P[i + 2] - c.z) ** 2; if (d < bd) { bd = d; b = i; } } return { p: new THREE.Vector3(P[b], P[b + 1], P[b + 2]), n: new THREE.Vector3(Nn[b], Nn[b + 1], Nn[b + 2]), i: b / 3 }; }
  function addPath(s, D) {
    if (!D) { console.warn('[blockscene3d] no data file', s.file); return; }
    const src = (s.type === 'vessel' ? D.vessels : D.nerves).filter(n => n.n === s.name); if (!src.length) { console.warn('[blockscene3d] not in data:', s.name); return; }
    if (s.tube === 'smooth') return addSoftPath(s, src);
    let lines = src.flatMap(n => n.l); if (s.lines) lines = s.lines.map(i => lines[i]).filter(Boolean); lines = clipLines(lines, s.clip); if (s.mergeNear) lines = mergeNear(lines, s.mergeNear, s.mergeOnce); if (!lines.length) return;
    const k = src[0].k, art = s.type === 'vessel' && !/vein/i.test(s.name), r = s.r || (s.type === 'vessel' ? (art ? 2.6 : 3) : RAD[k] || 1.6);
    const rk = s.type === 'vessel' ? (s.rk != null ? s.rk : (art ? 1.15 : 1.2)) : 0, g = tubeGeometry(s.dashZ !== undefined ? dashRuns(lines, s.dashZ, s.dash, s.gap) : lines, r, rk), it = addItem(Object.assign({ kindLabel: k }, s), g, { anchor: anchorOnLines(lines, s.anchor) });
    if (s.role !== 'ghost') { const pg = tubeGeometry(lines, Math.max(r * 2.2, 3), 0, 6), pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ visible: false })); pm.userData.item = it; root.add(pm); it.pick = [pm]; it.meshes.push(pm); }
    it.lines = lines; it.rr = [r, rk];
    if (s.xray) { const xm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: s.colour || '#F6B92B', transparent: true, opacity: s.xray, depthTest: false, depthWrite: false })); xm.renderOrder = 4; xm.userData.item = it; xm.userData.xray = true; root.add(xm); it.meshes.push(xm); } /* faint pass so a course inside a solid muscle can still be followed */
    if (s.outline) { const om = new THREE.Mesh(tubeGeometry(s.dashZ !== undefined ? dashRuns(lines, s.dashZ, s.dash, s.gap) : lines, r + s.outline, rk), new THREE.MeshBasicMaterial({ color: s.outlineColour || '#0A0E18', side: THREE.BackSide })); om.userData.item = it; root.add(om); it.meshes.push(om); } /* a dark rim so a pale nerve reads on pale bone */
    if (src[0].made) it.flags = [...new Set([...it.flags, 'made'])];
  }
  function anchorOnLines(lines, a = {}) { if (a.z != null) { for (const l of lines) for (let i = 0; i < l.length - 1; i++) if ((l[i][2] - a.z) * (l[i + 1][2] - a.z) <= 0 && l[i][2] !== l[i + 1][2]) { const f = (a.z - l[i][2]) / (l[i + 1][2] - l[i][2]); return { p: new THREE.Vector3(l[i][0] + (l[i + 1][0] - l[i][0]) * f, l[i][1] + (l[i + 1][1] - l[i][1]) * f, a.z) }; } } const li = a.line != null ? lines[Math.min(a.line, lines.length - 1)] : lines.reduce((x, y) => y.length > x.length ? y : x); const q = pointAlong(li, a.t != null ? a.t : 0.5); return { p: q.p }; }

  /* periosteal territories painted on a long bone in the fragment shader (illustrative) */
  function buildTerritory(T) {
    const it = byId[T.bone]; if (!it) return; const mesh = it.meshes[0], g = mesh.geometry, F = longBoneFrame(g, S.side === 'left' ? 1 : -1);
    g.setAttribute('aT', new THREE.BufferAttribute(F.t, 1)); g.setAttribute('aTan', new THREE.BufferAttribute(F.tan, 3)); g.setAttribute('aUp', new THREE.BufferAttribute(F.up, 3)); g.setAttribute('aAnt', new THREE.BufferAttribute(F.ant, 3));
    const nerves = T.nerves, mask = new Array(14).fill(0), bit = id => 1 << nerves.findIndex(n => n.id === id);
    nerves.forEach((n, i) => { for (const a of n.aspects) for (const t of n.thirds) mask[ASPECTS.indexOf(a) * 3 + THIRDS.indexOf(t)] |= 1 << i; });
    (T.joints.sternal || []).forEach(id => mask[12] |= bit(id)); (T.joints.acromial || []).forEach(id => mask[13] |= bit(id));
    const U = { uTerr: { value: 1 }, uSel: { value: -1 }, uCell: { value: -1 }, uMask: { value: mask }, uCol: { value: [0, 1, 2].map(i => new THREE.Color(nerves[i] ? nerves[i].colour : '#ffffff')) }, uEnd: { value: T.endFraction || 0.07 }, uMix: { value: T.mix || 0.8 } };
    const mat = mesh.material; mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute float aT;attribute vec3 aTan;attribute vec3 aUp;attribute vec3 aAnt;varying float vT;varying vec3 vTan;varying vec3 vUp;varying vec3 vAnt;varying vec3 vON;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvT=aT;vTan=aTan;vUp=aUp;vAnt=aAnt;vON=objectNormal;');
      sh.fragmentShader = 'uniform int uTerr;uniform int uSel;uniform int uCell;uniform int uMask[14];uniform vec3 uCol[3];uniform float uEnd;uniform float uMix;varying float vT;varying vec3 vTan;varying vec3 vUp;varying vec3 vAnt;varying vec3 vON;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  if(uTerr==1){vec3 n=normalize(vON);float cu=dot(n,normalize(vUp)),ca=dot(n,normalize(vAnt)),ct=dot(n,normalize(vTan));int cell;
    if(vT<uEnd&&-ct>0.55)cell=12;else if(vT>1.0-uEnd&&ct>0.55)cell=13;else{int asp=abs(cu)>=abs(ca)?(cu>0.0?0:1):(ca>0.0?2:3);int k=vT<0.33333?0:(vT<0.66667?1:2);cell=asp*3+k;}
    int m=uMask[cell];int cnt=0;for(int i=0;i<3;i++){if((m&(1<<i))!=0)cnt++;}
    bool dim=(uSel>=0&&(m&(1<<uSel))==0)||(uCell>=0&&cell!=uCell);
    if(cnt>0&&!dim){int pick=int(mod(floor((gl_FragCoord.x+gl_FragCoord.y)/7.0),float(cnt)));int seen=0;vec3 col=vec3(1.0);
      for(int i=0;i<3;i++){if((m&(1<<i))!=0){if(seen==pick)col=uCol[i];seen++;}}
      diffuseColor.rgb=mix(diffuseColor.rgb,col,uMix);}
    else if(dim){diffuseColor.rgb*=0.55;}
    float d=min(abs(vT-0.33333),abs(vT-0.66667)),w=fwidth(vT);diffuseColor.rgb*=mix(0.35,1.0,smoothstep(w*0.6,w*1.8,d));}`);
    };
    mat.customProgramCacheKey = () => 'bs3d-terr'; mat.needsUpdate = true;
    terr = { T, F, U, it, nerves, mask, attrs: g.attributes };
    it.territory = terr;
    /* territory labels at a representative vertex of one cell per nerve */
    const P = g.attributes.position.array, Nn = g.attributes.normal.array, n = new THREE.Vector3(), up = new THREE.Vector3(), an = new THREE.Vector3(), ta = new THREE.Vector3();
    for (const tn of nerves) {
      if (!tn.labelCell) continue; const [asp, third] = tn.labelCell, want = ASPECTS.indexOf(asp) * 3 + THIRDS.indexOf(third), tt = (THIRDS.indexOf(third) + 0.5) / 3; let best = -1, bs = -1e9;
      for (let i = 0; i < P.length / 3; i++) { n.fromArray(Nn, i * 3); up.fromArray(F.up, i * 3); an.fromArray(F.ant, i * 3); ta.fromArray(F.tan, i * 3); if (aspectCell(n, up, an, ta, F.t[i], U.uEnd.value) !== want) continue;
        const dir = asp === 'cephalad' ? up : asp === 'caudal' ? up.clone().negate() : asp === 'ventral' ? an : an.clone().negate(), sc = n.dot(dir) - 3 * Math.abs(F.t[i] - (tn.labelT != null ? tn.labelT : tt)); if (sc > bs) { bs = sc; best = i; } }
      if (best < 0) continue; const ti = { s: tn, id: 'terr:' + tn.id, type: 'territory', role: 'territory', label: tn.label, meshes: [], pick: [], group: 'territory', flags: ['illustrative'], terrNerve: nerves.indexOf(tn), anchor: { p: new THREE.Vector3().fromArray(P, best * 3), n: new THREE.Vector3().fromArray(Nn, best * 3) } };
      items.push(ti); byId[ti.id] = ti; addLabel(ti, tn.prelabel || 1, tn.short || tn.label, 'illustrative');
    }
    for (const j of T.jointLabels || []) { const want = j.cell; let best = -1, bs = -1e9;
      for (let i = 0; i < P.length / 3; i++) { n.fromArray(Nn, i * 3); up.fromArray(F.up, i * 3); an.fromArray(F.ant, i * 3); ta.fromArray(F.tan, i * 3); if (aspectCell(n, up, an, ta, F.t[i], U.uEnd.value) !== want) continue; const sc = Math.abs(n.dot(ta)); if (sc > bs) { bs = sc; best = i; } }
      if (best < 0) continue; const ji = { s: j, id: 'joint:' + j.id, type: 'territory', role: 'territory', label: j.label, meshes: [], pick: [], group: 'territory', flags: ['illustrative'], cell: want, anchor: { p: new THREE.Vector3().fromArray(P, best * 3), n: new THREE.Vector3().fromArray(Nn, best * 3) } };
      items.push(ji); byId[ji.id] = ji; addLabel(ji, j.prelabel || 2, j.short || j.label, 'illustrative'); }
  }
  function territoryAt(hit) {
    const A = terr.attrs, f = hit.face, b = new THREE.Vector3(), P = A.position, pa = new THREE.Vector3().fromBufferAttribute(P, f.a), pb = new THREE.Vector3().fromBufferAttribute(P, f.b), pc = new THREE.Vector3().fromBufferAttribute(P, f.c);
    const lp = terr.it.meshes[0].worldToLocal(hit.point.clone()); THREE.Triangle.getBarycoord(lp, pa, pb, pc, b);
    const I = (att, k) => { const v = new THREE.Vector3(); for (const [w, vi] of [[b.x, f.a], [b.y, f.b], [b.z, f.c]]) { const o = vi * k; v.x += w * att.array[o]; if (k > 1) { v.y += w * att.array[o + 1]; v.z += w * att.array[o + 2]; } } return v; };
    const n = I(A.normal, 3).normalize(), up = I(A.aUp, 3).normalize(), an = I(A.aAnt, 3).normalize(), ta = I(A.aTan, 3).normalize(), t = I(A.aT, 1).x;
    const cell = aspectCell(n, up, an, ta, t, terr.U.uEnd.value), m = terr.mask[cell], ns = terr.nerves.filter((_, i) => m & (1 << i));
    return { cell, t, n, lp, nerves: ns, name: cell === 12 ? 'Sternal end (sternoclavicular joint surface)' : cell === 13 ? 'Acromial end (acromioclavicular joint surface)' : `${ASPECTS[Math.floor(cell / 3)][0].toUpperCase() + ASPECTS[Math.floor(cell / 3)].slice(1)} aspect, ${THIRDS[cell % 3]} third` };
  }

  /* block-level markers: anchored on the nerve data (rings normal to the local course of the plexus) */
  function resolveAt(at, D) {
    if (at.p) return { p: new THREE.Vector3(...at.p), d: new THREE.Vector3(...(at.d || [0, 0, 1])).normalize() };
    if (at.along) { const n = D.nerves.concat(D.vessels || []).find(x => x.n === at.along.name); if (!n) return null; return pointAlong(n.l[at.along.line || 0], at.along.t); }
    if (at.mean) { const r = at.mean.map(a => resolveAt(a, D)).filter(Boolean), p = new THREE.Vector3(), d = new THREE.Vector3(); r.forEach(q => { p.add(q.p); d.add(q.d.dot(r[0].d) < 0 ? q.d.clone().negate() : q.d); }); return { p: p.multiplyScalar(1 / r.length), d: d.normalize() }; }
    if (at.slab) { const { names, axis = 0, min, max } = at.slab, p = new THREE.Vector3(), d = new THREE.Vector3(); let c = 0, ref = null;
      for (const n of D.nerves.concat(D.vessels || [])) { if (!names.includes(n.n)) continue; for (const l of n.l) for (let i = 0; i < l.length; i++) { const v = l[i][axis]; if (v < min || v > max) continue; p.x += l[i][0]; p.y += l[i][1]; p.z += l[i][2]; c++; const j = Math.min(i + 1, l.length - 1), h = Math.max(i - 1, 0), t = new THREE.Vector3(l[j][0] - l[h][0], l[j][1] - l[h][1], l[j][2] - l[h][2]).normalize(); if (!ref) ref = t.clone(); d.add(t.dot(ref) < 0 ? t.negate() : t); } }
      return c ? { p: p.multiplyScalar(1 / c), d: d.normalize(), n: c } : null; }
    return null;
  }
  function addMarker(m, D) {
    const q = resolveAt(m.at, D); if (!q) { console.warn('[blockscene3d] marker unresolved', m.id); return; }
    const grp = new THREE.Group(), col = new THREE.Color(m.colour || '#4DD0E1'), r = m.r || 12;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, m.tube || 0.9, 8, 56), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 }));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
    grp.add(ring, disc); grp.position.copy(q.p); grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), q.d); root.add(grp); ring.renderOrder = 3; disc.renderOrder = 3;
    const it = { s: m, id: m.id, type: 'marker', role: 'marker', label: m.label, meshes: [ring, disc], pick: [disc, ring], group: m.group || 'markers', flags: m.flags || ['draft'], anchor: { p: q.p.clone().addScaledVector(new THREE.Vector3().crossVectors(q.d, new THREE.Vector3(0, 0, 1)).normalize(), 0) }, pos: q.p };
    ring.userData.item = disc.userData.item = it; items.push(it); byId[it.id] = it; addLabel(it, m.prelabel || 1, m.short || m.label);
  }
  function addLandmark(l) {
    const bi = byId[l.bone]; if (!bi) return; const g = bi.meshes[0].geometry, v = nearestVertex(g, new THREE.Vector3(...l.p));
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(l.r || 2.6, 20, 14), new THREE.MeshStandardMaterial({ color: l.colour || '#5EEAD4', emissive: new THREE.Color(l.colour || '#5EEAD4').multiplyScalar(0.35), roughness: 0.4 }));
    mesh.position.copy(v.p); mesh.renderOrder = 3; root.add(mesh);
    const it = { s: l, id: l.id, type: 'landmark', role: 'landmark', label: l.label, meshes: [mesh], pick: [mesh], group: l.group || 'landmarks', flags: l.flags || [], anchor: { p: v.p, n: v.n }, vertex: v.i };
    mesh.userData.item = it; items.push(it); byId[it.id] = it; addLabel(it, l.prelabel || 1, l.short || l.label, (l.flags || []).includes('check') ? 'check placement' : '');
  }
  function addSchematic(sc) {
    const pt = ref => { if (Array.isArray(ref) && typeof ref[0] === 'number') return new THREE.Vector3(...ref); const it = byId[ref]; return it ? it.anchor.p.clone().addScaledVector(it.anchor.n || new THREE.Vector3(), sc.lift || 3) : null; };
    let pts; if (sc.kind === 'ring') { const c = pt(sc.at), it = byId[sc.at], nrm = (it && it.anchor.n ? it.anchor.n.clone() : new THREE.Vector3(0, -1, 0)).normalize(), a = new THREE.Vector3().crossVectors(nrm, new THREE.Vector3(0, 0, 1)).normalize(), b = new THREE.Vector3().crossVectors(nrm, a); pts = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2; pts.push(c.clone().addScaledVector(a, Math.cos(t) * sc.r).addScaledVector(b, Math.sin(t) * sc.r)); } }
    else pts = (sc.points || []).map(pt).filter(Boolean);
    if (pts.length < 2) return;
    const g = tubeGeometry(dashedLines(pts, sc.dash || 3.5, sc.gap || 2.5), sc.radius || 0.9, 0, 8), mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: sc.colour || '#7CF2E2' })); mesh.renderOrder = 3; root.add(mesh);
    const pg = tubeGeometry([pts.map(p => [p.x, p.y, p.z, 0])], 3.2, 0, 6), pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ visible: false }));root.add(pm);
    const mid = pts[Math.floor(pts.length * (sc.labelT != null ? sc.labelT : 0.5))], it = { s: sc, id: sc.id, type: 'schematic', role: 'schematic', label: sc.label, meshes: [mesh, pm], pick: [pm], group: sc.group || 'schematic', flags: sc.ownFlags || ['schematic'], anchor: { p: mid.clone() } };
    mesh.userData.item = pm.userData.item = it; items.push(it); byId[it.id] = it; addLabel(it, sc.prelabel || 1, sc.short || sc.label, sc.tag || 'schematic');
  }

  /* ---------- labels ---------- */
  function addLabel(it, pri, text, tag) {
    const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'bs3d-lab'; b.style.borderLeftColor = (it.s && it.s.colour) || '#F6B92B';
    b.innerHTML = esc(text || (it.s && it.s.short) || it.label) + (tag ? `<small>${esc(tag)}</small>` : (it.flags.includes('schematic') ? '<small>schematic</small>' : it.flags.includes('constructed from published anatomy') ? '<small>constructed</small>' : ''));
    b.addEventListener('click', e => { e.stopPropagation(); select(it); }); labLayer.appendChild(b);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line'), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    line.setAttribute('stroke', 'rgba(233,238,248,.6)'); line.setAttribute('stroke-width', '1.1'); dot.setAttribute('r', '2.6'); dot.setAttribute('fill', (it.s && it.s.colour) || '#F6B92B'); dot.setAttribute('stroke', '#0B1020'); linesSvg.append(line, dot);
    const L = { it, pri: pri === true ? 1 : pri, el: b, line, dot, occ: false, w: 0, h: 0 }; labs.push(L); it.lab = L; if (pri && it.s && it.s.labelStyle === 'on') { L.on = true; b.classList.add('on'); line.style.display = dot.style.display = 'none'; } /* name written on the structure itself, no leader */ return L;
  }
  let selLab = null;
  function selLabel(it, p, n) {
    if (selLab) { selLab.el.remove(); selLab.line.remove(); selLab.dot.remove(); labs.splice(labs.indexOf(selLab), 1); selLab = null; }
    if (!it || it.lab && !p) return; const L = addLabel({ s: it.s, label: it.label, flags: it.flags || [], anchor: { p, n } }, 0, it.selText || it.label, (it.flags || []).includes('illustrative') ? 'illustrative' : '');
    L.sel = true; L.forItem = it; it.lab0 = L; selLab = L;
  }
  function visibleItem(it) { if (it.hidden) return false; if (it.exHide && ex.k > 0.03) return false; if (it.group && groupsOn[it.group] === false) return false; if (it.role === 'ghost' && ghostMode === false) return false; return true; }
  function placeLabels(now) {
    const w = stage.clientWidth, h = stage.clientHeight, narrow = w < 560, maxPri = narrow ? 1 : 2; root.updateMatrixWorld();
    const camKey = camera.matrixWorld.elements.map(x => x.toFixed(2)).join() + w + 'x' + h; const doOcc = camKey !== lastCam || now - occT > 400; if (doOcc) { lastCam = camKey; occT = now; }
    const occl = items.filter(it => (it.role === 'focus' || it.role === 'solid' || (it.fibre && musclesSolid)) && visibleItem(it)).flatMap(it => it.meshes.filter(m => m.visible && m.material.visible !== false));
    _w.copy(frameC); const cx = (_w.project(camera).x + 1) / 2 * w, cy = (1 - _w.y) / 2 * h, camDir = new THREE.Vector3();
    const shown = [], onB = blk ? blk.keepOut() : [], ko0 = blk && blk.koAnchor && blk.koAnchor() ? blk.keepOut0() : null; let gut = null;
    const sref = blk && blk.sideRef ? blk.sideRef(w, h) : null, lcap = blk && blk.leadCap ? blk.leadCap() : 0, ccap = blk && blk.cutCap ? blk.cutCap(narrow) : 0;   /* round 2, opt-in (guide scenes) */
    if (S.labelGutter && !narrow) { let x0 = 1e9, x1 = -1e9; for (const c of frameBox) { _w.copy(c).project(camera); const x = (_w.x + 1) / 2 * w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); } const g = S.labelGutter === true ? {} : S.labelGutter; gut = [Math.max(w * (g.l0 || 0.17), Math.min(w * (g.l1 || 0.36), x0 - 18)), Math.min(w * (g.r1 || 0.83), Math.max(w * (g.r0 || 0.6), x1 + 18))]; }
    for (const L of labs) {
      const it = L.forItem || L.it; let on = L.sel || (sel === it && !selLab) || (labelsOn && L.pri && L.pri <= maxPri && visibleItem(it) && !(sel && sel === it && selLab)); if (blk) on = blk.labelOn(L, it, on, narrow); if (plx) on = plx.labelOn(L, it, on);
      if (!on) { L.el.style.display = L.line.style.display = L.dot.style.display = 'none'; continue; }
      const wp = _v.copy(L.it.anchor.p); if (ex.k && L.it.exOff) wp.addScaledVector(L.it.exOff, ex.k); wp.applyMatrix4(root.matrixWorld); const dist = camera.position.distanceTo(wp);
      if (doOcc) { let occ = false; const lm = L.it.type === 'landmark', nw = L.it.anchor.n ? L.it.anchor.n.clone().transformDirection(root.matrixWorld).normalize() : null;
        if (nw && !lm) { camDir.copy(camera.position).sub(wp).normalize(); if (nw.dot(camDir) < (L.it.type === 'territory' ? 0.25 : -0.05)) occ = true; }
        if (!occ && occl.length) { const tp = lm && nw ? wp.clone().addScaledVector(nw, 3.5) : wp, td = camera.position.distanceTo(tp); ray.set(camera.position, tp.clone().sub(camera.position).normalize()); ray.far = td - 2.5; occ = (blk ? blk.hits(ray.intersectObjects(occl, false)) : ray.intersectObjects(occl, false)).length > 0; } L.occ = occ && !(L.it.s && L.it.s.labelThrough) && !(blk && blk.through(it)); }
      _w.copy(wp).project(camera); if (_w.z > 1 || Math.abs(_w.x) > 1.02 || Math.abs(_w.y) > 1.02 || (L.occ && !L.sel)) { L.el.style.display = L.line.style.display = L.dot.style.display = 'none'; continue; }
      const ax = (_w.x + 1) / 2 * w, ay = (1 - _w.y) / 2 * h;
      if (ko0 && !L.sel && ko0.some(b => ax > b.x - 3 && ax < b.x + b.w + 3 && ay > b.y - 3 && ay < b.y + b.h + 3)) { L.el.style.display = L.line.style.display = L.dot.style.display = 'none'; continue; } /* guided tour: a label whose point lies under a fixed box is not drawn (it would point at nothing) */
      L.el.style.display = ''; L.el.classList.toggle('sel', !!L.sel || sel === it); L.el.classList.toggle('behind', !!(L.sel && L.occ));
      if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }
      if (L.on) { const x = ax - L.w / 2, y = ay - L.h / 2; if (blk && onB.some(b => x < b.x + b.w && x + L.w > b.x && y < b.y + b.h && y + L.h > b.y)) { L.el.style.display = 'none'; continue; } L.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; onB.push({ x, y, w: L.w, h: L.h }); continue; }
      let side = ax >= (sref && L.it.type === 'cut' ? sref.x : cx) ? 1 : -1; if (sref && sref.skin && L.it.s && L.it.s.labelSide === 'skin') side = sref.skin; if (side > 0 && ax + 26 + L.w > w - 4) side = -1; else if (side < 0 && ax - 26 - L.w < 4) side = 1;
      if (gut) { side = ax >= (gut[0] + gut[1]) / 2 ? 1 : -1; if (L.it.s && L.it.s.labelSide) side = L.it.s.labelSide; shown.push({ L, ax, ay, side, y: ay - L.h / 2 }); continue; }
      shown.push({ L, ax, ay, side, y: ay + Math.max(-26, Math.min(26, (ay - cy) * 0.18)) - L.h / 2 });
    }
    /* greedy placement: selected first, then by priority and height; each label tries slots near its anchor on its preferred side,
       then the other side, and is hidden (never stacked on another label) if no free slot is left */
    shown.sort((a, b) => (b.L.sel ? 1 : 0) - (a.L.sel ? 1 : 0) || (a.L.pri || 0) - (b.L.pri || 0) || a.y - b.y);
    if (ccap && sref) { const cs = shown.filter(q => q.L.it.type === 'cut' && !q.L.sel).sort((a, b) => (a.L.pri || 0) - (b.L.pri || 0) || Math.hypot(a.ax - sref.tx, a.ay - sref.ty) - Math.hypot(b.ax - sref.tx, b.ay - sref.ty)); for (const q of cs.slice(ccap)) q.drop = true; }
    const boxes = onB, hit = (x, y, L) => boxes.some(b => x < b.x + b.w + 4 && x + L.w + 4 > b.x && y < b.y + b.h + 3 && y + L.h + 3 > b.y);
    if (lcap) for (const q of shown) if (!q.drop) boxes.push({ x: q.ax - 5, y: q.ay - 5, w: 10, h: 10, dot: true });   /* no label over another label's point */
    for (const q of shown) {
      const L = q.L, xs = sd => gut ? (sd > 0 ? Math.min(w - L.w - 4, Math.max(gut[1], q.ax + 14)) : Math.max(4, Math.min(gut[0], q.ax - 14) - L.w)) : sd > 0 ? Math.min(w - L.w - 4, q.ax + 24) : Math.max(4, q.ax - 24 - L.w); let got = null;
      if (q.drop) { L.el.style.display = L.line.style.display = L.dot.style.display = 'none'; continue; }
      for (let k = 0; k < 24 && !got; k++) { const dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (L.h + 3), y = Math.max(4, Math.min(h - L.h - 4, q.y + dy));
        for (const sd of [q.side, -q.side]) { const x = xs(sd); if (lcap && !L.sel && (L.it.type === 'cut' || L.it.type === 'needle') && Math.hypot((sd > 0 ? x : x + L.w) - q.ax, y + L.h / 2 - q.ay) > lcap) continue; if (!hit(x, y, L)) { got = { x, y, sd }; break; } } }
      if (!got && lcap && !L.sel && (L.it.type === 'cut' || L.it.type === 'needle')) for (let k = 0; k < 24 && !got; k++) { const dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (L.h + 3), y = Math.max(4, Math.min(h - L.h - 4, q.y + dy)); for (const sd of [q.side, -q.side]) { const x = xs(sd); if (!hit(x, y, L)) { got = { x, y, sd }; break; } } }   /* a label the step asks for is never dropped for its leader length alone */
      if (!got && L.sel) got = { x: xs(q.side), y: Math.max(4, Math.min(h - L.h - 4, q.y)), sd: q.side };
      if (!got) { L.el.style.display = L.line.style.display = L.dot.style.display = 'none'; continue; }
      boxes.push({ x: got.x, y: got.y, w: L.w, h: L.h }); q.x = got.x; q.y = got.y; q.side = got.sd; q.ok = true;
    }
    /* guided tour only: two leaders on the same side must not cross. Where they do, the two labels swap heights (each keeps its own column) if that
       overlaps nothing else; a few passes */
    if (ko0) { const P = shown.filter(q => q.ok), lx = q => q.side > 0 ? q.x : q.x + q.L.w, ly = q => q.y + q.L.h / 2,
        cr = (a, b) => { const d = (p, q2, r) => (q2[0] - p[0]) * (r[1] - p[1]) - (q2[1] - p[1]) * (r[0] - p[0]), A1 = [a.ax, a.ay], A2 = [lx(a), ly(a)], B1 = [b.ax, b.ay], B2 = [lx(b), ly(b)]; return d(A1, A2, B1) * d(A1, A2, B2) < 0 && d(B1, B2, A1) * d(B1, B2, A2) < 0; },
        free = (q, y, skip) => y >= 4 && y + q.L.h <= h - 4 && !boxes.some(b => !skip.includes(b) && q.x < b.x + b.w + 2 && q.x + q.L.w + 2 > b.x && y < b.y + b.h + 2 && y + q.L.h + 2 > b.y);
      for (const q of P) { const b = boxes.find(b => b.x === q.x && b.y === q.y && b.w === q.L.w && !b.q); if (b) b.q = q; }
      for (let pass = 0; pass < 4; pass++) { let sw = false;
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.side !== b.side || !cr(a, b)) continue; const ba = boxes.find(x => x.q === a), bb = boxes.find(x => x.q === b); if (!ba || !bb) continue;
          const ya = b.y + (b.L.h - a.L.h) / 2, yb = a.y + (a.L.h - b.L.h) / 2; if (!free(a, ya, [ba, bb]) || !free(b, yb, [ba, bb])) continue;
          a.y = ya; b.y = yb; ba.y = ya; bb.y = yb; sw = true; }
        if (!sw) break; } }
    for (const q of shown) { if (!q.ok) continue; const L = q.L, x = q.x, y = q.y;
      L.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const lx = q.side > 0 ? x : x + L.w, ly = y + L.h / 2;
      L.line.setAttribute('x1', q.ax.toFixed(1)); L.line.setAttribute('y1', q.ay.toFixed(1)); L.line.setAttribute('x2', lx.toFixed(1)); L.line.setAttribute('y2', ly.toFixed(1)); L.dot.setAttribute('cx', q.ax.toFixed(1)); L.dot.setAttribute('cy', q.ay.toFixed(1)); L.line.style.display = L.dot.style.display = ''; }
  }
  function drawCompass() {
    const dirs = [['S', [0, 0, 1]], ['A', [0, -1, 0]], [S.side === 'left' ? 'R' : 'L', [S.side === 'left' ? -1 : 1, 0, 0]]], inv = camera.matrixWorldInverse;
    comp.innerHTML = '<circle r="36" fill="rgba(8,14,30,.55)" stroke="rgba(255,255,255,.12)"/>' + dirs.map(([k, d]) => { const v = m2w(d).transformDirection(inv); const x = v.x * 24, y = -v.y * 24, back = v.z < -0.2;
      return `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${k === 'S' ? '#F6B92B' : k === 'A' ? '#4DD0E1' : '#C3B5FF'}" stroke-width="2" opacity="${back ? 0.45 : 1}"/><text x="${(x * 1.3).toFixed(1)}" y="${(y * 1.3).toFixed(1)}" opacity="${back ? 0.55 : 1}">${k}</text>`; }).join('');
  }

  /* ---------- UI ---------- */
  /* ---------- exploded view ----------
   S.explode: true, or { centre: [x, y, z] (model mm; default S.target, else the frame centre), base, gain, max (mm: a muscle whose middle lies d mm from the
   centre moves min(max, base + gain * d) straight away from it), items: { id: { dir: [x, y, z], mm } } (overrides), stay: [ids], hide: [ids],
   hideGroups: [group ids], types: ['muscle'], solid: false (keep the muscles see-through), view: view id, note: words under the button }.
   Skin is hidden while open. The muscles move as rigid pieces, so they leave their attachments: this is an exploded diagram, not a dissection, and the
   figure says so while it is open. Cut faces, the guided tour and "one nerve at a time" close it (they are drawn for the muscles in place). */
  function buildExplode() {
    if (!S.explode) return; const E = ex.E = S.explode === true ? {} : S.explode; root.updateMatrixWorld();
    const c = E.centre ? new THREE.Vector3(...E.centre) : S.target ? new THREE.Vector3(...S.target) : root.worldToLocal(frameC.clone());
    const types = E.types || ['muscle'], over = E.items || {}, base = E.base != null ? E.base : 22, gain = E.gain != null ? E.gain : 0.4, max = E.max || 90;
    for (const it of items) {
      if (it.own) continue;
      if (it.type === 'skin' || (E.hide || []).includes(it.id) || (it.group && (E.hideGroups || []).includes(it.group))) { it.exHide = true; continue; }
      if (!types.includes(it.type) || (E.stay || []).includes(it.id) || !it.meshes.length) continue;
      const P = it.meshes[0].geometry.attributes.position.array, n = P.length / 3, step = Math.max(1, Math.floor(n / 4000)); let x = 0, y = 0, z = 0, m = 0;
      for (let i = 0; i < n; i += step) { x += P[i * 3]; y += P[i * 3 + 1]; z += P[i * 3 + 2]; m++; }
      const g = new THREE.Vector3(x / m, y / m, z / m), o = over[it.id] || {}, r = g.clone().sub(c), dist = r.length() || 1, d = o.dir ? new THREE.Vector3(...o.dir).normalize() : r.divideScalar(dist);
      it.exOff = d.multiplyScalar(o.mm != null ? o.mm : Math.min(max, base + gain * dist)); it.exC = g; it.exD = dist; ex.list.push(it);
    }
    for (const it of items) { const p = it.s && it.s.parent && byId[it.s.parent]; if (p && p.exOff && !it.exOff && !it.own) { it.exOff = p.exOff; ex.list.push(it); } }
    ex.built = ex.list.length > 0;
  }
  /* the camera steps back as the muscles part, and comes forward again as they close; the direction of view is the reader's */
  function zoomBy(f, instant) {
    if (!camera || !controls) return; const t0 = controls.target.clone(), o0 = camera.position.clone().sub(t0), r0 = o0.length(), r1 = Math.max(controls.minDistance, Math.min(controls.maxDistance, (anim ? anim.r1 : r0) * f)); /* from where a move in progress would have ended, so open, close, open again does not creep */
    if (instant || RM) { anim = null; camera.position.copy(t0).add(o0.multiplyScalar(r1 / r0)); controls.update(); lastCam = ''; return; }
    anim = { t0, t1: t0, o0: o0.normalize(), qq: new THREE.Quaternion(), r0, r1, start: performance.now(), dur: 700 };
  }
  function applyExplode(k) {
    const was = ex.k > 0.03; ex.k = k; for (const it of ex.list) for (const m of it.meshes) m.position.copy(it.exOff).multiplyScalar(k);
    if ((k > 0.03) !== was) applyVis(); lastCam = '';
    if (k === 0 && ex.to === 0 && ex.solid0 != null) { const s0 = ex.solid0; ex.solid0 = null; if (musclesSolid !== s0) setMuscleSolid(s0); }
  }
  function setExplode(v, instant) {
    if (!ex.built) return; v = v === true ? 1 : Math.max(0, Math.min(1, +v || 0));
    const Z = ex.E.zoom || 1.3;
    if (v > 0 && ex.to === 0) { /* opening, from closed or while it is still closing */
      const fresh = ex.k === 0;
      if (fresh) {
        if (blk) { blk.leaveTour(); if (blk.api.state.tour > 0) blk.api.tour(0, true); blk.api.set({ cut: false, peel: false, iso: null }, true); }
        if (selLab) select(null);
        if (ex.E.solid !== false && items.some(it => it.fibre)) { ex.solid0 = musclesSolid; if (!musclesSolid) setMuscleSolid(true); }
      }
      if (!ex.zoomed) { ex.zoomed = true; if (ex.E.view && fresh) setView(ex.E.view, instant, Z); else zoomBy(Z, instant); }
    } else if (v === 0 && ex.to > 0 && ex.zoomed) { ex.zoomed = false; zoomBy(1 / Z, instant); }
    ex.from = ex.k; ex.to = v; ex.t0 = performance.now(); ex.dur = instant || RM ? 0 : Math.max(280, 950 * Math.abs(v - ex.k));
    if (!ex.dur) applyExplode(v); exUI();
  }
  function stepExplode(now) {
    if (ex.to > 0 && blk && blk.exBlock && blk.exBlock()) { ex.to = 0; ex.dur = 0; ex.zoomed = false; applyExplode(0); exUI(); return; } /* the tour, a cut face or one nerve alone: drawn for the muscles in place */
    if (ex.k === ex.to) return; const t = ex.dur ? Math.min(1, (now - ex.t0) / ex.dur) : 1, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; applyExplode(t >= 1 ? ex.to : ex.from + (ex.to - ex.from) * e);
  }
  function exUI() {
    const xb = el.querySelector('.bs3d-ex'); if (!xb) return; const on = ex.to > 0, b = xb.querySelector('button'), r = xb.querySelector('input'), n = xb.querySelector('small'), bd = el.querySelector('.bs3d-exbadge');
    if (b) { b.setAttribute('aria-pressed', on); b.textContent = on ? 'Close up' : 'Open up'; } const q = el.querySelector('.bs3d-exq'); if (q) { q.setAttribute('aria-pressed', on); q.textContent = on ? 'Close up' : 'Exploded view'; } if (r && document.activeElement !== r) r.value = Math.round(ex.to * 100); if (n) n.hidden = !on; if (bd) bd.hidden = !on; el.classList.toggle('exploded', on);
  }
  function buildUI() {
    const vb = $('.bs3d-views'); vb.innerHTML = '<span>View</span>' + (S.views || []).filter(v => v.button !== false).map(v => `<button type="button" class="bs3d-b" data-v="${esc(v.id)}" aria-pressed="false">${esc(v.label)}</button>`).join('') + '<button type="button" class="bs3d-b" data-v="reset">Reset</button>';
    vb.querySelectorAll('button').forEach(b => b.onclick = () => { if (blk && blk.leaveTour) blk.leaveTour(); setView(b.dataset.v); });   /* round 2: a view button leaves the guided tour */
    const tg = $('.bs3d-togs'), T = [['labels', 'Labels', labelsOn], ['ghost', 'Context (ghosted)', true]].concat((S.groups || []).map(g => ['g:' + g.id, g.label, groupsOn[g.id]])).concat(items.some(it => it.fibre) ? [['solid', 'Solid muscles', musclesSolid]] : []);
    tg.innerHTML = '<span>Show</span>' + T.map(([k, l, on]) => `<button type="button" class="bs3d-b" data-t="${esc(k)}" aria-pressed="${!!on}">${esc(l)}</button>`).join('');
    tg.querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.t, on = b.getAttribute('aria-pressed') !== 'true';
      if (k === 'labels') { labelsOn = on; b.setAttribute('aria-pressed', on); } else if (k === 'ghost') setGhost(on); else if (k === 'solid') setMuscleSolid(on); else { groupsOn[k.slice(2)] = on; b.setAttribute('aria-pressed', on); applyVis(); } });
    const L = $('.bs3d-list'), order = ['territory', 'marker', 'landmark', 'schematic', 'nerve', 'bone', 'muscle', 'vessel'];
    const li = items.filter(it => it.s && it.s.list !== false && (it.type !== 'nerve' || it.role === 'key' || it.s.list) && !(it.type === 'territory' && it.id.startsWith('joint:') && false)).sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
    L.innerHTML = li.map(it => `<button type="button" data-id="${esc(it.id)}" aria-pressed="false"><i style="background:${esc(colourOf(it))}"></i>${esc(it.s.short || it.label)}</button>`).join('');
    L.querySelectorAll('button').forEach(b => b.onclick = () => select(byId[b.dataset.id], null, true));
    $('.bs3d-leg').innerHTML = (S.legend || []).map(x => `<span><i class="${esc(x.kind || '')}" style="${x.kind === 'stripe' ? `background:repeating-linear-gradient(135deg,${x.colours[0]} 0 3px,${x.colours[1]} 3px 6px)` : x.kind === 'dash' ? `color:${x.colour}` : `background:${x.colour}`}"></i>${esc(x.label)}</span>`).join('');
    const bd = $('.bs3d-badge'); bd.innerHTML = (S.badges || []).filter(b => b && /^(?:Illustrative|Adult|Child|Draft|Right|Left)\b/i.test(b)).map(b => `<span>${esc(b)}</span>`).join('');
    const src = $('.bs3d-src div'); src.innerHTML = (S.sources || []).length ? `<h4>Sources</h4><ul>${S.sources.map(s => `<li>${esc(s.text)}${s.url ? ` <a href="${esc(s.url)}" rel="noopener" target="_blank">link</a>` : ''}</li>`).join('')}</ul>` : '';
    
const xb = $('.bs3d-ex'); if (xb && ex.built) { xb.hidden = false; xb.innerHTML = `<span>Exploded view</span><button type="button" class="bs3d-b" aria-pressed="false">Open up</button><input type="range" min="0" max="100" step="1" value="0" aria-label="How far the muscles are moved apart"><small hidden>${esc(ex.E.note || 'Exploded diagram: the muscles are moved apart to show what lies between them. Nerves, vessels, bone and the local anaesthetic have not moved.')}</small>`;
      xb.querySelector('button').onclick = () => setExplode(ex.to > 0 ? 0 : 1); xb.querySelector('input').oninput = e => setExplode(+e.target.value / 100, true);
      const xq = document.createElement('button'); xq.type = 'button'; xq.className = 'bs3d-exq'; xq.setAttribute('aria-pressed', 'false'); xq.textContent = 'Exploded view'; xq.addEventListener('pointerdown', e => e.stopPropagation()); xq.onclick = e => { e.stopPropagation(); setExplode(ex.to > 0 ? 0 : 1); }; stage.appendChild(xq); /* the same switch on the picture itself: on a phone the bar is below the fold */
      const xs = document.createElement('span'); xs.className = 'bs3d-exbadge'; xs.hidden = true; xs.textContent = 'Exploded diagram: muscles moved apart'; bd.appendChild(xs); }
    if (blk) blk.ui();
  }
  function colourOf(it) { return (it.s && it.s.colour) || (it.type === 'bone' ? '#E6D9BC' : it.type === 'muscle' ? '#B65A50' : it.type === 'vessel' ? (/vein/i.test(it.label) ? '#3A66D0' : '#D43D2F') : '#F6B92B'); }
  function applyVis() {
    for (const it of items) { const v = visibleItem(it); for (const m of it.meshes) m.visible = v; }
    if (terr) { terr.U.uTerr.value = groupsOn.territory === false ? 0 : 1; }
    paintSel(); lastCam = '';
  }
  /* fibre muscles: see-through (default, nerves and bone show through) or solid (opaque, as in a dissection) */
  function setMuscleSolid(on) {
    if (blk) blk.unfade(); musclesSolid = !!on; const b = el.querySelector('[data-t="solid"]'); b && b.setAttribute('aria-pressed', musclesSolid);
    for (const it of items) if (it.fibre) for (const m of it.meshes) { const M = m.material; M.opacity = musclesSolid ? 1 : it.fibre.op; M.transparent = !musclesSolid && it.fibre.op < 1; M.depthWrite = !M.transparent; M.needsUpdate = true; m.renderOrder = M.transparent ? 1 : 0; }
    if (blk) blk.fade(); lastCam = '';
  }
  function setGhost(mode) {
    if (!S) { pendingGhost = mode; return; } ghostMode = mode === 'solid' ? 'solid' : !!mode;
    for (const it of items) if (it.role === 'ghost') for (const m of it.meshes) { const M = m.material; if (!M.userData || M.userData.ghostOp == null) continue; M.opacity = ghostMode === 'solid' ? 0.85 : M.userData.ghostOp; M.depthWrite = ghostMode === 'solid'; }
    const b = el.querySelector('[data-t="ghost"]'); if (b) { b.setAttribute('aria-pressed', ghostMode !== false); b.textContent = ghostMode === 'solid' ? 'Context (solid)' : 'Context (ghosted)'; }
    applyVis();
  }
  function paintSel() {
    for (const it of items) for (const m of it.meshes) { const M = m.material; if (!M || !M.emissive) continue; if (M.userData.e0 == null) M.userData.e0 = M.emissive.getHex(); M.emissive.setHex(sel && sel === it ? 0x6a4400 : M.userData.e0);
      if (it.role === 'ghost' && M.userData.ghostOp != null && ghostMode === true) M.opacity = sel === it ? 0.42 : M.userData.ghostOp; }
    if (terr) { terr.U.uSel.value = sel && sel.terrNerve != null ? sel.terrNerve : -1; terr.U.uCell.value = sel && sel.cell != null ? sel.cell : -1; }
    el.querySelectorAll('.bs3d-list button').forEach(b => b.setAttribute('aria-pressed', !!sel && (b.dataset.id === sel.id || (sel.base && b.dataset.id === sel.base.id))));
  }
  function select(it, hit, fromList) {
    if (!it) { sel = null; selLabel(null); paintSel(); showInfo(null); return; }
    if (it.territory && hit && groupsOn.territory !== false) { const r = territoryAt(hit), names = r.nerves.map(n => n.label);
      const tsel = { s: { colour: r.nerves[0] ? r.nerves[0].colour : '#E6D9BC' }, id: 'cell:' + r.cell, base: it, type: 'territory', label: r.name, cell: r.cell, flags: ['illustrative'], terrInfo: r,
        note: names.length ? `Supplied by: ${names.join(' and ')}${names.length > 1 ? ' (overlapping territories)' : ''}.` : 'Not described in the source for this aspect and third. Left unpainted rather than guessed.' };
      sel = tsel; selLabel(tsel, r.lp); paintSel(); showInfo(tsel); return; }
    sel = it; if (it.hidden) { it.hidden = false; applyVis(); } if (hit) selLabel(it, root.worldToLocal(hit.point.clone())); else selLabel(it.lab ? null : it, it.lab ? null : it.anchor.p, it.anchor.n);
    if (it.group && groupsOn[it.group] === false) { groupsOn[it.group] = true; const b = el.querySelector(`[data-t="g:${it.group}"]`); b && b.setAttribute('aria-pressed', 'true'); applyVis(); }
    if (it.role === 'ghost' && ghostMode === false) setGhost(true);
    paintSel(); showInfo(it); lastCam = '';
  }
  function showInfo(it) {
    if (!it) { info.innerHTML = `<p class="bs3d-kind">${esc(S.kicker || 'Select a structure')}</p><p>${esc(S.summary || '')}</p><p class="bs3d-cite">Select any structure on the model or in the list below for its name and a one-line note.</p>`; return; }
    if (plx && plx.card(it)) return;
    const s = it.s || {}, kind = s.kindText || KIND[it.type] || 'Structure', extra = it.type === 'nerve' && s.roots ? ` · ${esc(s.roots)}` : '';
    let note = it.note || s.note || '', cite = s.citation || s.src || '';
    if (it.type === 'nerve' && !note) note = 'From the Z-Anatomy brachial or lumbar plexus model, as supplied.';
    if (it.type === 'territory' && terr) cite = terr.T.citation;
    if ((it.type === 'landmark' || it.type === 'marker') && s.method) cite = (cite ? cite + ' ' : '') + 'Placed by: ' + s.method;
    info.innerHTML = `<p class="bs3d-kind">${kind}${extra}${it.role === 'ghost' ? ' · context' : ''}</p><h3><i class="dot" style="background:${esc(colourOf(it))}"></i>${esc(it.label)} ${tagHTML(it.flags)}</h3><p>${esc(note)}</p>${cite ? `<p class="bs3d-cite">${esc(cite)}</p>` : ''}`;
  }

  /* ---------- plexus levels (additive, 18 December 2026): reached only when the scene has a "plexus" section (media/model3d/scenes/plexus-levels.json).
     Stage and block controls, the local anaesthetic drawn on the nerve paths, hover and tap zones, the nerve card and the choice of labels. ---------- */
  function plexusExtras() {
    let _sheen = null; const glassSheen = () => { if (_sheen) return _sheen; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 256, 256, 0);
      [[0, 0.05], [0.16, 0.03], [0.27, 0.5], [0.34, 0.08], [0.44, 0.04], [0.52, 0.9], [0.585, 0.14], [0.66, 0.04], [0.8, 0.32], [0.9, 0.05], [1, 0.1]].forEach(([o, al]) => gr.addColorStop(o, `rgba(235,248,255,${al})`)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      _sheen = new THREE.CanvasTexture(cv); if ('colorSpace' in _sheen && THREE.SRGBColorSpace) _sheen.colorSpace = THREE.SRGBColorSpace; return _sheen; };
    const P = S.plexus, st = { level: null, block: null, hov: null, by: 'stage' }, NV = items.filter(it => it.s && it.s.stage), BK = {}, GL = {}, zones = [], GREY = new THREE.Color('#7C869C'), LA = P.laColour || '#8AE234';
    const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    if (!document.getElementById('bs3d-plx-css')) { const c = mk('style'); c.id = 'bs3d-plx-css'; c.textContent = '.bs3d-plxp{margin:10px 12px 0;padding:10px 12px;border-radius:10px;background:rgba(138,226,52,.08);border:1px solid rgba(138,226,52,.35);color:#E9EEF8;font-size:13.5px;line-height:1.45}.bs3d-plxp h3{margin:0 0 6px;font-size:16px;color:#fff}.bs3d-plxp dl,.bs3d-card{display:grid;grid-template-columns:max-content 1fr;gap:4px 12px;margin:0}.bs3d-plxp dt,.bs3d-card dt{font-weight:700;color:#BFD0EA}.bs3d-plxp dd,.bs3d-card dd{margin:0}.bs3d-plxp .k{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;font-size:12px}.bs3d-plxp .k i{display:inline-block;width:22px;height:6px;border-radius:3px;background:#3EDBB5;margin-right:6px;vertical-align:middle}.bs3d-plxp .k .k1{opacity:.5}.bs3d-plxp .k .k2{background:#7C869C;opacity:.45}.bs3d-plxp .n{margin:6px 0 0;font-size:12px;color:#BFD0EA}.bs3d-plxp a{color:#9AD0FF}.bs3d-plxs{margin:10px 12px 0;padding:10px 12px;border-radius:10px;background:rgba(191,230,255,.06);border:1px solid rgba(191,230,255,.4);color:#E9EEF8;font-size:13.5px;line-height:1.45}.bs3d-plxs h3{margin:0 0 8px;font-size:16px;color:#fff}.bs3d-plxs .h{position:relative;min-height:200px}.bs3d-plxs img{width:100%;height:auto;border-radius:10px;vertical-align:top}.bs3d-plxs .n{margin:8px 0;font-size:12.5px;color:#BFD0EA}.bs3d-plxs a{color:#9AD0FF}.bs3d-plxt{position:absolute;left:0;top:0;z-index:4;max-width:240px;font:700 12px/1.25 inherit;color:#0B1020;background:#C8F59A;border:0;border-radius:8px;padding:6px 9px;text-align:left;box-shadow:0 3px 10px rgba(0,0,0,.4);pointer-events:none}@media (max-width:560px){.bs3d-plxp dl,.bs3d-card{grid-template-columns:1fr;gap:1px 0}.bs3d-plxp dt,.bs3d-card dt{margin-top:5px}}'; document.head.appendChild(c); }
    /* the stretch of a drawn path whose coordinate on one axis lies between a and b (model mm), ends cut exactly */
    const slab = (id, ax, a, b) => { const it = byId[id], out = []; if (!it || !it.lines) return out;
      for (const l of it.lines) { let run = []; for (let i = 0; i < l.length; i++) { const p = l[i], pin = p[ax] >= a && p[ax] <= b;
          if (i) { const q = l[i - 1], qin = q[ax] >= a && q[ax] <= b; if (pin !== qin && p[ax] !== q[ax]) { const e = (Math.min(p[ax], q[ax]) < a) ? a : b, f = (e - q[ax]) / (p[ax] - q[ax]); run.push([q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f, q[2] + (p[2] - q[2]) * f, 0]); } }
          if (pin) run.push([p[0], p[1], p[2], 0]); else { if (run.length > 1) out.push(run); run = []; } }
        if (run.length > 1) out.push(run); }
      return out; };
    for (const b of P.blocks || []) {
      const runs = (b.pool || []).flatMap(q => slab(q.id, q.ax, q.a, q.b)); if (!runs.length) { console.warn('[blockscene3d] plexus block has no path', b.id); continue; }
      const pts = runs.flat(), c = new THREE.Vector3(), d = new THREE.Vector3(), r0 = b.r || 3.4; pts.forEach(p => c.add(_v.set(p[0], p[1], p[2]))); c.multiplyScalar(1 / pts.length);
      runs.forEach(r => { const e = r[r.length - 1]; _v.set(e[0] - r[0][0], e[1] - r[0][1], e[2] - r[0][2]).normalize(); if (d.lengthSq() && _v.dot(d) < 0) _v.negate(); d.add(_v); }); d.normalize();
      let rr = 0; pts.forEach(p => { _v.set(p[0], p[1], p[2]).sub(c); rr = Math.max(rr, _v.addScaledVector(d, -_v.dot(d)).length()); });
      const pool = new THREE.Mesh(tubeGeometry(runs, r0, 0, 12), new THREE.MeshStandardMaterial({ color: LA, emissive: new THREE.Color(LA).multiplyScalar(0.35), roughness: 0.3, transparent: true, opacity: 0.42, depthWrite: false }));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr + r0 + 2, 0.55, 8, 56), new THREE.MeshBasicMaterial({ color: LA, transparent: true, opacity: 0.9 })); ring.position.copy(c); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
      pool.renderOrder = ring.renderOrder = 3; root.add(pool, ring); const meshes = [pool, ring];
      if (b.needle) { const nd = new THREE.Mesh(tubeGeometry([[b.needle.from, b.needle.to].map(p => [p[0], p[1], p[2], 0])], 0.5, 0, 8), new THREE.MeshStandardMaterial({ color: '#DDE3EC', metalness: 0.6, roughness: 0.3 })); nd.renderOrder = 3; root.add(nd); meshes.push(nd);
        addLabel({ s: { colour: '#DDE3EC' }, id: 'needle:' + b.id, type: 'needle', role: 'marker', label: 'Needle direction', meshes: [], pick: [], flags: ['schematic'], anchor: { p: new THREE.Vector3(...b.needle.from).lerp(new THREE.Vector3(...b.needle.to), 0.22) }, plxBlock: b.id, plxNeedle: true }, 1, 'Needle from behind the clavicle', 'schematic'); }
      const it = { s: { colour: LA, note: b.stage, short: b.label, list: false }, id: 'blk:' + b.id, type: 'marker', role: 'marker', label: b.label + ' block', meshes, pick: [], flags: [], anchor: { p: c.clone() }, hidden: true, plxBlock: b.id };
      items.push(it); byId[it.id] = it; addLabel(it, 1, b.label + ' block: local anaesthetic'); BK[b.id] = { b, it };
      /* the glass: a small square in the plane of the scan for this block, cutting the plexus at its level; where the block has a cross-section figure the square lies in that figure's own scan plane */
      if (b.glass) { const G = b.glass, gc = new THREE.Vector3(...G.c), gu = new THREE.Vector3(...G.u), gw = new THREE.Vector3(...G.w), hh = G.h || 24, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, e]) => gc.clone().addScaledVector(gu, a * hh).addScaledVector(gw, e * hh)),
          gn = gu.clone().cross(gw).normalize(), th = 1.1,
          fg = new THREE.BufferGeometry().setFromPoints([q[0], q[1], q[2], q[0], q[2], q[3]]), sg = fg.clone();
        fg.computeVertexNormals(); sg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
        /* a slab of glass: a clear face that catches the lights, a polished edge with real thickness, and a soft diagonal reflection across it */
        const pane = new THREE.Mesh(fg, new THREE.MeshPhysicalMaterial({ color: '#BEE4FF', transparent: true, opacity: 0.24, roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, reflectivity: 1, specularIntensity: 1, side: THREE.DoubleSide, depthWrite: false })),
          eg = new THREE.BoxGeometry(2 * hh, 2 * hh, th); eg.setIndex(Array.from(eg.index.array).slice(0, 24)); eg.clearGroups(); eg.applyMatrix4(new THREE.Matrix4().makeBasis(gu.clone().normalize(), gw.clone().normalize(), gn).setPosition(gc));
        const rim = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ color: '#D9F6EE', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })),
          sheen = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: glassSheen(), transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
        pane.renderOrder = rim.renderOrder = 2; sheen.renderOrder = 3; root.add(pane, rim, sheen);
        const gi = { s: { colour: '#BFE6FF', short: b.label + ' level', list: false }, id: 'glass:' + b.id, type: 'glass', role: 'marker', label: b.label + ' level: plane of the scan', meshes: [pane, rim, sheen], pick: [pane], flags: [], anchor: { p: q[3].clone().lerp(q[2], 0.5) }, group: 'glass', plxGlass: b.id };
        pane.userData.item = gi; items.push(gi); byId[gi.id] = gi; addLabel(gi, 1, G.cut ? 'Cross-section at this level' : b.label + ' level'); GL[b.id] = gi; }
      if (!b.zone) { let lo = 0, hi = 0; pts.forEach(p => { const u = _v.set(p[0], p[1], p[2]).sub(c).dot(d); lo = Math.min(lo, u); hi = Math.max(hi, u); }); const z = new THREE.Mesh(tubeGeometry([[c.clone().addScaledVector(d, lo), c.clone().addScaledVector(d, hi)].map(q => [q.x, q.y, q.z, 0])], rr + r0 + 1, 0, 10), new THREE.MeshBasicMaterial({ visible: false })); /* the whole level is the hover zone */ z.userData.plx = b.id; root.add(z); zones.push(z); }
    }
    for (const sg of P.stages || []) { const a = byId[sg.at]; if (a && a.lines && sg.open) addLabel({ s: { colour: sg.colour, note: sg.note, kindText: 'Stage' }, id: 'stage:' + sg.id, type: 'stage', role: 'marker', label: sg.open, meshes: [], pick: [], flags: [], anchor: { p: pointAlong(a.lines[0], sg.t).p }, plxStage: sg.id }, 1, sg.open).el.style.pointerEvents = 'none'; } /* stage names do not take the pointer: a tap there reaches the plexus */
    for (const it of items) if (it.type === 'fascia' && it.s && it.s.prelabel && !it.lab && it.anchor && it.anchor.p) addLabel(it, it.s.prelabel, it.s.short); /* the sheath sleeve and the septum sheet carry a name like the dashed septa do */
    const cur = () => st.block && BK[st.block] ? BK[st.block].b : null;
    function paint() {
      const b = cur(), cov = b && new Set(b.cover), par = b && new Set(b.partial || []);
      for (const it of NV) { const k = b ? (cov.has(it.id) ? 1 : par.has(it.id) ? 0.5 : 0) : st.level ? (it.s.stage === st.level ? 1 : 0) : 1, m = it.meshes[0], M = m.material;
        if (M.userData.c0 == null) M.userData.c0 = M.color.getHex(); M.color.setHex(M.userData.c0); if (st.by === 'trunk' && it.s.trunk && P.trunkColours) M.color.set(P.trunkColours[it.s.trunk]); if (M.emissive) { M.emissive.copy(M.color).multiplyScalar(0.12); M.userData.e0 = M.emissive.getHex(); } if (!k) M.color.lerp(GREY, 0.75);
        M.opacity = k === 1 ? 1 : k ? 0.5 : 0.13; M.transparent = k < 1; M.depthWrite = k === 1; M.needsUpdate = true; m.renderOrder = k === 1 ? 0 : 1; it.plxK = k; }
      for (const id in BK) BK[id].it.hidden = !(st.block === id || st.hov === id);
      for (const id in GL) { const gi = GL[id], G = BK[id].b.glass, on = st.block === id || (!st.block && st.hov === id); gi.hidden = st.block ? !!((G.only && st.block !== id) || G.yield === st.block) : !!G.only; gi.meshes[0].material.opacity = on ? 0.4 : st.block || st.level ? 0.07 : 0.24; gi.meshes[1].material.opacity = on ? 0.95 : st.block || st.level ? 0.2 : 0.6; gi.meshes[2].material.opacity = on ? 0.9 : st.block || st.level ? 0.15 : 0.6; gi.meshes[0].material.color.set(on ? '#DDF1FF' : '#BEE4FF'); }
      if (B.on) bApply(); applyVis();
    }
    const bar = (name, opts, on) => { const d = mk('div', 'bs3d-bar bs3d-plx'); d.setAttribute('role', 'toolbar'); d.setAttribute('aria-label', name); d.innerHTML = `<span>${name}</span>` + opts.map(([v, l]) => `<button type="button" class="bs3d-b" data-p="${esc(v)}" aria-pressed="${v === ''}">${esc(l)}</button>`).join(''); d.querySelectorAll('button').forEach(x => x.onclick = () => on(x.dataset.p)); return d; };
    const lvBar = bar('Levels', [['', 'All']].concat((P.stages || []).map(s => [s.id, s.label])), v => set({ level: v || null, block: null })), bkBar = bar('Blocks', [['', 'None']].concat((P.blocks || []).map(b => [b.id, b.label])), v => set({ block: v || null, level: null })), panel = mk('div', 'bs3d-plxp');
    const sec = mk('div', 'bs3d-plxs'); sec.hidden = true;
    panel.setAttribute('aria-live', 'polite'); panel.hidden = true; $('.bs3d-togs').before(lvBar, bkBar, panel, sec);
    /* the cross-section at a block's level: that block's own turning tissue block (cutaway3d.js), one at a time; its still picture shows until it is ready */
    let secFig = null, secId = null, inSet = false;
    function closeSection() { if (secFig) { try { secFig.dispose(); } catch (e) { /* already gone */ } } secFig = null; secId = null; sec.hidden = true; sec.innerHTML = ''; }
    function section(id) { const b = BK[id] && BK[id].b, G = b && b.glass; if (!G || !G.cut || secId === id) return; closeSection(); secId = id; sec.hidden = false;
      sec.innerHTML = `<h3>${esc(b.label)} level: cross-section in the plane of the scan</h3><div class="h"><img src="${esc(new URL('../media/figs/cutaway/' + G.cut + '.jpg', import.meta.url).href)}" alt="${esc(b.label)} block: still picture of the tissue block under the probe, cut in the plane of the scan, with the layers, the vessels and the nerves at this level."></div><p class="n">Adult anatomy model. Illustrative. Turn it and step through its layers. <b>Draft figure.</b> Awaiting clinical review.${b.page ? ` <a href="${esc(b.page)}">Open the ${esc(b.label.toLowerCase())} block page</a>` : ''}</p><p class="n"><button type="button" class="bs3d-b" data-x>Close the cross-section</button></p>`;
      sec.querySelector('[data-x]').onclick = closeSection; const host = sec.querySelector('.h'), live = mk('div');
      import('./cutaway3d.js?v=5').then(m => { if (secId !== id || disposed) return; host.appendChild(live); const fig = m.mountCutaway(live, { block: G.cut, def: MODEL + 'cutaway/' + G.cut + '.figure.json', style: 'box', labDraft: true }); secFig = fig; return fig.ready.then(() => { if (secId === id) host.querySelector('img').hidden = true; }); }).catch(e => console.warn('[blockscene3d] cross-section', e)); }
    /* colour by stage (default) or by trunk of origin; a nerve fed by more than one trunk takes the neutral colour and its card names the trunks */
    const byBar = P.trunkColours ? mk('div', 'bs3d-bar bs3d-plx', '<span>Colour by</span><button type="button" class="bs3d-b" data-by="stage" aria-pressed="true">Stage</button><button type="button" class="bs3d-b" data-by="trunk" aria-pressed="false">Trunk of origin</button>') : null; let leg0 = null;
    if (byBar) { byBar.setAttribute('role', 'toolbar'); byBar.setAttribute('aria-label', 'Colour by'); lvBar.before(byBar); byBar.querySelectorAll('button').forEach(x => x.onclick = () => { st.by = x.dataset.by; byBar.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); const lg = $('.bs3d-leg'); if (leg0 == null) leg0 = lg.innerHTML; lg.innerHTML = st.by === 'trunk' ? (P.trunkLegend || []).map(([l, c]) => `<span><i style="background:${esc(c)}"></i>${esc(l)}</span>`).join('') : leg0; paint(); if (sel) showInfo(sel); }); }
    function set(o) {
      if (!B.inner) { if (B.on) bEnd(true); else cap.hidden = true; }
      Object.assign(st, o); lvBar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === (st.level || ''))); bkBar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === (st.block || '')));
      const b = cur(); panel.hidden = !b;
      if (b) panel.innerHTML = `<h3>${esc(b.label)} block</h3><dl><dt>Stage</dt><dd>${esc(b.stage)}</dd><dt>Landmark</dt><dd>${esc(b.landmark)}</dd><dt>Covers</dt><dd>${esc(b.covers)}</dd><dt>Commonly misses or spares</dt><dd>${esc(b.misses)}</dd></dl><p class="k">${(P.key || []).map((t, i) => `<span><i class="k${i}"></i>${esc(t)}</span>`).join('')}</p><p class="n">${esc(P.keyNote || '')}${b.page ? ` <a href="${esc(b.page)}">Open the ${esc(b.label.toLowerCase())} block page</a>` : ''}</p>${b.glass && b.glass.cut ? '<p class="n"><button type="button" class="bs3d-b" data-sec>Show the cross-section at this level</button></p>' : ''}`;
      if (secId && secId !== st.block) closeSection(); const sb = b && panel.querySelector('[data-sec]'); if (sb) sb.onclick = () => section(b.id);
      paint(); if (sel) { inSet = true; try { showInfo(sel); } finally { inSet = false; } }
    }
    /* hover (mouse) and tap (touch): the block done at the level under the pointer */
    const cv = renderer.domElement, tip = mk('button', 'bs3d-plxt'); tip.type = 'button'; tip.hidden = true; stage.appendChild(tip); tip.addEventListener('pointerdown', e => e.stopPropagation()); tip.onclick = e => { e.stopPropagation(); if (tip.dataset.b) { set({ block: tip.dataset.b, level: null }); show(null); } };
    const zoneAt = e => { const r = cv.getBoundingClientRect(); ray.far = Infinity; ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera); const h = ray.intersectObjects(zones, false)[0]; return h ? h.object.userData.plx : null; };
    let tipT = 0, dn = null;
    function show(id, e, touch) { clearTimeout(tipT); if (st.hov !== id) { st.hov = id; paint(); } if (!id) { tip.hidden = true; return; }
      const r = stage.getBoundingClientRect(); tip.textContent = BK[id].b.tip + (touch ? ' · tap for cover' : ''); tip.dataset.b = id; tip.style.pointerEvents = touch ? 'auto' : 'none'; tip.hidden = false;
      /* a touch tip sits at the foot of the stage, clear of the plexus, so the next tap still reaches another level */ const tx = touch ? (r.width - tip.offsetWidth) / 2 : Math.max(6, Math.min(r.width - tip.offsetWidth - 6, e.clientX - r.left + 14)), ty = touch ? r.height - tip.offsetHeight - 30 : Math.max(6, Math.min(r.height - tip.offsetHeight - 6, e.clientY - r.top + 16)); tip.style.transform = `translate(${tx.toFixed(0)}px,${ty.toFixed(0)}px)`; if (touch) tipT = setTimeout(() => show(null), 5000); }
    const onMove = e => { if (B.on) return; if (e.pointerType === 'mouse' && !e.buttons) show(zoneAt(e), e); }, onLeave = e => { if (e.pointerType === 'mouse') show(null); }, onDown = e => { dn = [e.clientX, e.clientY, e.pointerType !== 'mouse' ? zoneAt(e) : null]; /* the level under the finger is read at touch-down: a card that opens on the tap can move the canvas before touch-up */ }, onUp = e => { if (B.on) { dn = null; return; } if (dn && e.pointerType !== 'mouse' && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 6) show(dn[2], e, true); dn = null; };
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerleave', onLeave); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp);
    /* the nerve card: where it leaves, its roots, and its skin, muscle and bone or joint supply where the scene gives a cited line */
    function card(it) {
      if (it && it.plxGlass) { const gb = BK[it.plxGlass].b; if (!inSet && st.block !== gb.id) set({ block: gb.id, level: null });
        info.innerHTML = `<p class="bs3d-kind">Plane of the scan</p><h3><i class="dot" style="background:#BFE6FF"></i>${esc(gb.label)} level</h3><p>${esc(gb.stage)}</p><p>The glass marks where the ultrasound beam cuts the plexus for this block.${gb.glass.cut ? ' The cross-section in that plane is shown beneath the figure.' : ''}</p>`; if (!inSet) section(gb.id); return true; }
      const s = it && it.s, cd = s && s.card; if (!cd) return false; const b = cur(), row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '';
      info.innerHTML = `<p class="bs3d-kind">${esc(s.kindText || 'Nerve')}</p><h3><i class="dot" style="background:${esc(colourOf(it))}"></i>${esc(it.label)} ${tagHTML(it.flags)}</h3><dl class="bs3d-card">${row('Leaves from', cd.from)}${row('Roots', cd.roots || s.roots)}${row('Trunks', cd.trunks)}${row('Skin', cd.skin)}${row('Muscles', cd.muscles)}${row('Bone and joint', cd.bone)}</dl>${cd.note ? `<p>${esc(cd.note)}</p>` : ''}${b ? `<p><b>${esc(b.label)} block:</b> ${it.plxK === 1 ? 'covered' : it.plxK ? 'partly or less reliably covered' : 'commonly missed or spared, or not reported'}.</p>` : ''}${s.src ? `<p class="bs3d-cite">${esc(s.src)}</p>` : ''}`;
      /* skin supply by nerve: off unless the scene sets plexus.skinTerritories; then the page is told which nerve's card is open while the Skin layer is on */
      if (P.skinTerritories === true) el.dispatchEvent(new CustomEvent('bs3d-skin-territory', { detail: { id: it.id, name: s.name, skin: groupsOn.skin !== false } }));
      return true;
    }
    function labelOn(L, it, on) {
      if (B.on) return L.sel ? on : !!(it.s && it.s.stage && B.cur && B.cur.has(it.id) && B.f[it.id] > 0.6 && visibleItem(it) && it.s.prelabel !== 0);
      if (L.sel || sel === it) return on; if (!labelsOn) return false; const b = cur();
      if (it.plxStage) return !b && !st.level && !(byId.sleeve && visibleItem(byId.sleeve)); /* stage names give way to the sheath and septa labels while that layer is on */
      if (it.plxGlass) return !!BK[it.plxGlass].b.glass.cut && st.block === it.plxGlass && secId !== it.plxGlass && visibleItem(it);
      if (it.plxBlock) return st.block === it.plxBlock;
      if (it.type === 'schematic' || it.type === 'fascia') return on && !(it.s && it.s.prelabel === 0);
      if (b) return visibleItem(it) && (b.labels || []).includes(it.id);
      if (it.s && it.s.stage) return !!st.level && it.s.stage === st.level && visibleItem(it) && it.s.prelabel !== 0;
      return false;
    }
    /* "Build it up": the plexus forms piece by piece in slow motion. Each piece grows along its own course from the end that meets its parent
       (the tube lengthens ring by ring, the leading ring slid between stored points so the growth is smooth); pieces not yet reached are hidden,
       pieces already built stay. Ids and parents follow the scene cards ("Leaves from"); the growing end is read from the path data. */
    const BSTEP = [
      ['root', 'Roots', [['r_c5', [], 0, 2.2], ['r_c6', [], 1.6, 2.2], ['r_c7', [], 3.2, 2.2], ['r_c8', [], 4.8, 2.2], ['r_t1', [], 6.4, 2.2]]],
      ['trunk', 'Trunks', [['t_sup', ['r_c5', 'r_c6'], 9.2, 3], ['t_mid', ['r_c7'], 10.6, 3], ['t_inf', ['r_c8', 'r_t1'], 12, 3]]],
      ['adiv', 'Divisions', [['ad_sup', ['t_sup'], 15.8, 2.4], ['pd_sup', ['t_sup'], 15.8, 2.4], ['ad_mid', ['t_mid'], 16.8, 2.4], ['pd_mid', ['t_mid'], 16.8, 2.4], ['ad_inf', ['t_inf'], 17.8, 2.4], ['pd_inf', ['t_inf'], 17.8, 2.4]]],
      ['cord', 'Cords', [['c_lat', ['ad_sup', 'ad_mid'], 20.8, 2.6], ['c_med', ['ad_inf'], 22, 2.6], ['c_post', ['pd_sup', 'pd_mid', 'pd_inf'], 23.2, 2.6]]],
      ['terminal', 'Terminal nerves', [['n_mc0', ['c_lat'], 26.4, 1.4], ['n_lrm', ['c_lat'], 26.4, 2], ['n_mc', ['n_mc0'], 27.8, 2.4], ['n_mrm', ['c_med'], 28.6, 2], ['n_uln', ['c_med'], 28.6, 3], ['n_med', ['n_lrm', 'n_mrm'], 30.8, 3], ['n_ax', ['c_post'], 32, 1.6], ['n_rad', ['c_post'], 32, 3.2], ['n_axm', ['n_ax'], 33.6, 1.6], ['n_slbc', ['n_ax'], 33.6, 1.6]]],
      ['branch', 'Side branches', [['b_dsn', ['r_c5'], 36, 2.2], ['b_c5phr', ['r_c5'], 36, 1.4], ['b_phr', [], 36, 2.6], ['b_ltn', ['r_c5', 'r_c6', 'r_c7'], 36, 2.6], ['b_ssn', ['t_sup'], 38.4, 2], ['b_nsc', ['t_sup'], 38.4, 2], ['b_lpn', ['c_lat'], 40.4, 1.6], ['b_mpn', ['c_med'], 41.4, 1.6], ['b_mcna', ['c_med'], 41.4, 1.8], ['b_mcnf', ['c_med'], 41.4, 1.8], ['b_uss', ['c_post'], 42.8, 1.6], ['b_tdn', ['c_post'], 42.8, 2], ['b_lss', ['c_post'], 42.8, 1.8]]]
    ].map(([id, name, ps]) => ({ id, name, sg: (P.stages || []).find(x => x.id === id) || {}, ps: ps.filter(p => byId[p[0]] && byId[p[0]].lines).map(([pid, par, t0, d]) => ({ id: pid, it: byId[pid], par, t0, d })) }));
    BSTEP.forEach(s => { s.s0 = Math.min(...s.ps.map(p => p.t0)); s.s1 = Math.max(...s.ps.map(p => p.t0 + p.d)); });
    const BT = BSTEP[BSTEP.length - 1].s1 + 0.6, BP = BSTEP.flatMap(s => s.ps), RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const B = { on: false, playing: false, t: 0, step: -1, inner: false, f: {}, raf: 0, last: 0, by0: null, hid0: null, G: new Map() };
    const clean = t => String(t || '').replace(/\s*\[\d+\]/g, '').trim(), lc = t => /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
    const ROOTT = {}; for (const p of BSTEP[0].ps) { const m = /on to the (superior|middle|inferior) trunk/.exec((p.it.s.card || {}).note || ''); if (m) ROOTT[p.id] = { superior: 'sup', middle: 'mid', inferior: 'inf' }[m[1]]; }
    /* the growing end of each stored line: the end nearer the parent pieces; a piece with no parent grows from its first stored point (the proximal end) */
    for (const p of BP) { const par = p.par.map(i => byId[i]).filter(x => x && x.lines), pp = par.flatMap(x => x.lines.flat());
      const dmin = q => { let d = 1e9; for (const r of pp) d = Math.min(d, (r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2 + (r[2] - q[2]) ** 2); return d; };
      p.dir = p.it.lines.map(l => !pp.length ? 1 : (dmin(l[0]) <= dmin(l[l.length - 1]) ? 1 : -1)); }
    function gInfo(p, g) {
      if (B.G.has(g)) return B.G.get(g); const ix = g.index, L = p.it.lines, ns = L.reduce((a, l) => a + l.length - 1, 0), segs = ix ? ix.count / 6 / ns : 0;
      let G = null; if (ix && Number.isInteger(segs) && g.attributes.position.count === L.reduce((a, l) => a + l.length, 0) * segs) { let i0 = 0, v0 = 0;
        G = { g, segs, orig: ix.array.slice(), mv: [], f: 1, lines: L.map((l, k) => { const o = { n: l.length, dir: p.dir[k], i0, v0 }; i0 += (l.length - 1) * 6 * segs; v0 += l.length * segs; return o; }) }; }
      B.G.set(g, G); return G;
    }
    function grow(G, f) {
      if (G.f === f) return; const ix = G.g.index, a = ix.array, PA = G.g.attributes.position, pa = PA.array, seg = 6 * G.segs, len = G.segs * 3; let w = 0;
      for (const [o, sv] of G.mv) pa.set(sv, o); const mv = G.mv.length; G.mv = []; G.f = f;
      if (f >= 1) { a.set(G.orig); G.g.setDrawRange(0, Infinity); ix.needsUpdate = true; if (mv) PA.needsUpdate = true; return; }
      for (const ln of G.lines) { const n = ln.n - 1, k = f * n, full = Math.min(n, Math.floor(k)), fr = k - full;
        for (let q = 0; q < full; q++) { const s = ln.dir > 0 ? q : n - 1 - q; a.set(G.orig.subarray(ln.i0 + s * seg, ln.i0 + (s + 1) * seg), w); w += seg; }
        if (full < n && fr > 1e-3) { const s = ln.dir > 0 ? full : n - 1 - full, far = ln.dir > 0 ? s + 1 : s, near = ln.dir > 0 ? s : s + 1, o = (ln.v0 + far * G.segs) * 3, on = (ln.v0 + near * G.segs) * 3;
          a.set(G.orig.subarray(ln.i0 + s * seg, ln.i0 + (s + 1) * seg), w); w += seg; G.mv.push([o, pa.slice(o, o + len)]); for (let j = 0; j < len; j++) pa[o + j] = pa[on + j] + (pa[o + j] - pa[on + j]) * fr; } }
      G.g.setDrawRange(0, w); ix.needsUpdate = true; PA.needsUpdate = true;
    }
    const bBar = mk('div', 'bs3d-bar bs3d-plx', '<span>Build it up</span><button type="button" class="bs3d-b" data-bb="play" aria-pressed="false">Play</button><button type="button" class="bs3d-b" data-bb="restart">Restart</button><button type="button" class="bs3d-b" data-bb="next">Next step</button><input class="bs3d-plxr" type="range" min="0" max="1000" step="1" value="0" aria-label="Build it up: position">');
    bBar.setAttribute('role', 'toolbar'); bBar.setAttribute('aria-label', 'Build it up'); bkBar.after(bBar);
    const cap = mk('p', 'bs3d-plxc'); cap.hidden = true; cap.setAttribute('aria-live', 'polite'); stage.after(cap);
    if (!document.getElementById('bs3d-plxb-css')) { const c = mk('style'); c.id = 'bs3d-plxb-css'; c.textContent = '.bs3d-plxr{flex:1 1 140px;min-width:90px;accent-color:#FFB000}.bs3d-plxc{margin:8px 12px 0;padding:7px 11px;border-left:3px solid #FFB000;border-radius:4px;background:rgba(255,255,255,.05);color:#E9EEF8;font-size:14px;line-height:1.4}.bs3d-plxc[hidden]{display:none}.bs3d-plxc b{color:#FFD84D;font-weight:600}.bs3d-plxc small{display:block;font-size:12.5px;opacity:.85;margin-top:2px}'; document.head.appendChild(c); }
    const pBtn = bBar.querySelector('[data-bb="play"]'), rng = bBar.querySelector('input');
    const byClick = m => { const x = byBar && byBar.querySelector(`[data-by="${m}"]`); if (x && st.by !== m) { B.inner = true; try { x.click(); } finally { B.inner = false; } } };
    function bApply() { /* called by paint() while building: block markers and glass hidden, the roots in the colour of the trunk they run on to */
      for (const id in BK) BK[id].it.hidden = true; for (const id in GL) GL[id].hidden = true;
      for (const p of BP) { p.it.hidden = !(B.f[p.id] > 0); const tk = ROOTT[p.id], M = p.it.meshes[0].material; if (st.by === 'trunk' && tk && P.trunkColours) { M.color.set(P.trunkColours[tk]); if (M.emissive) M.emissive.copy(M.color).multiplyScalar(0.12); } }
    }
    function bStart() {
      if (B.on) return; B.inner = true; try { set({ block: null, level: null }); } finally { B.inner = false; } closeSection(); if (sel) select(null); show(null);
      B.on = true; B.cam0 = camera && controls ? { t: controls.target.clone(), r: camera.position.distanceTo(controls.target) } : null; B.camK = -1; B.by0 = st.by; B.hid0 = new Map(BP.map(p => [p.id, p.it.hidden])); byClick('trunk'); cap.hidden = false; B.step = -1; for (const p of BP) B.f[p.id] = -1;
    }
    function bUpdate() {
      let vis = false; for (const p of BP) { const f = Math.max(0, Math.min(1, (B.t - p.t0) / p.d)); if ((B.f[p.id] > 0) !== (f > 0)) vis = true; B.f[p.id] = f;
        for (const m of p.it.meshes) { const G = gInfo(p, m.geometry); if (G) grow(G, f); else m.visible = f >= 1; } }
      let i = 0; BSTEP.forEach((s, k) => { if (B.t >= s.s0) i = k; }); const s = BSTEP[i]; B.cur = new Set(s.ps.map(p => p.id));
      const lead = s.ps.filter(p => B.f[p.id] > 0).pop(), cd = lead && (lead.it.s.card || {});
      const ck = i <= 2 ? 0 : i === 3 ? 1 : 2; if (ck !== B.camK) { B.camK = ck; bCam(ck); }
    if (i !== B.step || cap.dataset.lead !== (lead ? lead.id : '')) { B.step = i; cap.dataset.lead = lead ? lead.id : '';
        cap.innerHTML = `<b>${esc(s.name)}.</b> ${esc(clean((s.sg.note || '').split('. ')[0].replace(/\.?$/, '.')))}` + (lead ? `<small>${esc(lead.it.label)}: ${esc(lc(clean(cd.from)))}</small>` : ''); }
      rng.value = Math.round(B.t / BT * 1000); if (vis) paint(); else lastCam = '';
    }
    function bCam(ck) {   /* the camera moves in while the roots, trunks and divisions grow, steps back for the cords, then returns to where the viewer had it; the viewer's own direction is kept */
      if (!B.cam0 || !camera || !controls) return; let t1 = B.cam0.t, r1 = B.cam0.r;
      if (ck < 2) { const bx = new THREE.Box3(); BSTEP.forEach((s, k) => { if (k <= (ck ? 3 : 2)) for (const p of s.ps) for (const m of p.it.meshes) bx.expandByObject(m); }); if (bx.isEmpty()) return;
        const sp = bx.getBoundingSphere(new THREE.Sphere()), tv = Math.tan(camera.fov * Math.PI / 360), hf = Math.min(Math.atan(tv), Math.atan(tv * camera.aspect)); t1 = sp.center; r1 = Math.min(B.cam0.r, sp.radius / Math.sin(hf) * 1.3); }
      const t0 = controls.target.clone(), o0 = camera.position.clone().sub(t0), r0 = o0.length(); o0.normalize();
      if (RM) { anim = null; controls.target.copy(t1); camera.position.copy(t1).addScaledVector(o0, r1); controls.update(); lastCam = ''; return; }
      anim = { t0, t1: t1.clone(), o0, qq: new THREE.Quaternion(), r0, r1, start: performance.now(), dur: 1100 };
    }
    function bEnd(quiet) {
      if (!B.on) return; if (B.cam0 && B.camK !== 2) bCam(2); B.cam0 = null; B.camK = -1; B.playing = false; cancelAnimationFrame(B.raf); B.on = false; B.f = {}; B.step = -1;
      for (const [g, G] of B.G) if (G) grow(G, 1); for (const p of BP) { p.it.hidden = B.hid0 ? !!B.hid0.get(p.id) : false; for (const m of p.it.meshes) if (!B.G.get(m.geometry)) m.visible = true; }
      if (B.by0 && st.by !== B.by0) byClick(B.by0); B.by0 = null; pBtn.textContent = 'Play'; pBtn.setAttribute('aria-pressed', 'false'); paint();
      if (quiet) { cap.hidden = true; rng.value = 0; B.t = 0; } else { cap.innerHTML = '<b>Built up.</b> Roots, trunks, divisions, cords, terminal nerves and side branches.'; rng.value = 1000; }
    }
    function bTick(now) { if (!B.playing) return; B.t = Math.min(BT, B.t + Math.min(0.1, (now - B.last) / 1000)); B.last = now; bUpdate(); if (B.t >= BT) { bEnd(false); return; } B.raf = requestAnimationFrame(bTick); }
    function bPlay() { if (RM) return bNext(); if (!B.on || B.t >= BT) { bStart(); B.t = 0; } B.playing = true; B.last = performance.now(); pBtn.textContent = 'Pause'; pBtn.setAttribute('aria-pressed', 'true'); bUpdate(); cancelAnimationFrame(B.raf); B.raf = requestAnimationFrame(bTick); }
    function bPause() { B.playing = false; cancelAnimationFrame(B.raf); pBtn.textContent = 'Play'; pBtn.setAttribute('aria-pressed', 'false'); }
    function bSeek(x) { bStart(); B.t = Math.max(0, Math.min(1, +x || 0)) * BT; bUpdate(); }
    function bNext() { const was = B.on; bStart(); if (!was) B.t = 0; let k = BSTEP.findIndex(s => B.t < s.s1 - 1e-3); if (k < 0) return bEnd(false); B.t = BSTEP[k].s1; bUpdate(); if (k === BSTEP.length - 1 && !B.playing) { /* last step shown complete; the next press returns to the whole figure */ } }
    function bRestart() { if (B.playing) { B.t = 0; bUpdate(); } else bEnd(true); }
    pBtn.onclick = () => B.playing ? bPause() : bPlay(); bBar.querySelector('[data-bb="restart"]').onclick = bRestart; bBar.querySelector('[data-bb="next"]').onclick = bNext;
    rng.oninput = () => bSeek(rng.value / 1000);
    const build = { play: bPlay, pause: bPause, seek: bSeek, next: bNext, restart: bRestart, steps: BSTEP.map(s => ({ id: s.id, name: s.name, from: s.s0 / BT, to: s.s1 / BT, ids: s.ps.map(p => p.id) })),
      get state() { const s = BSTEP[B.step]; return { on: B.on, playing: B.playing, t: B.t / BT, seconds: B.t, total: BT, step: s ? s.id : null, stepIndex: B.step, caption: cap.hidden ? '' : cap.textContent, reduced: RM, grown: Object.assign({}, B.f) }; } };
    if (byBar) byBar.addEventListener('click', () => { if (B.on && !B.inner) B.by0 = null; }); /* the user's own colour choice during the build is kept at the end */
    paint();
    return { card, labelOn, set, build, get state() { return Object.assign({}, st); }, zones: () => zones.map(z => z.userData.plx), dispose() { B.playing = false; cancelAnimationFrame(B.raf); closeSection(); clearTimeout(tipT); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointerup', onUp); } };
  }

  /* ================= block extras (additive, December 2026) =================
     Mesh packs, the skin shell, see-through sheets, probe planes with true cut faces, the needle, the local anaesthetic,
     the guided tour and the one-nerve view. Reached only when the scene JSON names a pack, a skin or a "block" section. */
  /* a path drawn as one smooth continuous tube (tube:'smooth'): stored points joined by a rounded curve, no outline, ends faded or narrowed where the display cuts them */
  function addSoftPath(s, src) {
    let raw = src.flatMap(n => n.l); if (s.lines) raw = s.lines.map(i => raw[i]).filter(Boolean);
    const runs = clipRuns(raw, s.clip).map(R => Object.assign(R, { pts: smoothPath(R.pts, s.step || 1.5) })); if (!runs.length) return;
    const k = src[0].k, ves = s.type === 'vessel', art = ves && !/vein/i.test(s.name), r = s.r || (ves ? (art ? 2.6 : 3) : RAD[k] || 1.6), rk = ves ? (s.rk != null ? s.rk : (art ? 1.15 : 1.2)) : 0, lines = runs.map(R => R.pts);
    const g = softTube(runs, r, rk, { top: s.endTop, bottom: s.endBottom, thin: s.thin, segs: s.segs }), it = addItem(Object.assign({ kindLabel: k }, s, { _mat: softMat(s, art) }), g, { anchor: anchorOnLines(lines, s.anchor) });
    const pm = new THREE.Mesh(tubeGeometry(lines, Math.max(r * 2.2, 3), 0, 6), new THREE.MeshBasicMaterial({ visible: false })); pm.userData.item = it; root.add(pm); it.pick = [pm]; it.meshes.push(pm);
    it.lines = lines; it.rr = [r, rk];
    if (s.xray) { const xm = new THREE.Mesh(g, softFade(new THREE.MeshBasicMaterial({ color: s.colour || '#F6B92B', transparent: true, opacity: s.xray, depthTest: false, depthWrite: false }))); xm.renderOrder = 4; xm.userData.item = it; xm.userData.xray = true; root.add(xm); it.meshes.push(xm); }
    if (src[0].made) it.flags = [...new Set([...it.flags, 'made'])];
  }
  async function addExtra(s) {
    let g = null;
    if (s.type === 'skin' && s.src) { const K = await skinFile(s.src); if (disposed) return null; g = meshGeometry(K.pos, K.idx, {}, null); }
    else if (s.type === 'skin') { const K = await skinData(); if (disposed) return null; g = meshGeometry(K.pos, K.idx, {}, s.clip || {}); }
    else if (s.pack) g = packGeometry(PK, s.pack, s.clip);
    if (!g) { console.warn('[blockscene3d] no geometry for', s.pack || s.id); return null; }
    const it = addItem(s, g); if (s.order != null) for (const m of it.meshes) m.renderOrder = s.order; return it;
  }
  /* a fascial sheet: double-sided veil, stronger at grazing angles; the same shader lifts it over the local anaesthetic (uLa: centre and
     amount, uLr: radii, uLh: lift). patch = true gives the local anaesthetic itself: the sheet's own surface, kept only inside the outline */
  function sheetMat(s, patch) {
    const m = new THREE.MeshStandardMaterial({ color: s.colour || '#BFE3FF', roughness: patch ? 0.3 : 0.36, metalness: 0, transparent: true, opacity: s.opacity || 0.35, depthWrite: !!patch, side: THREE.DoubleSide });
    if (patch) m.emissive = new THREE.Color(s.colour || '#8AE234').multiplyScalar(0.2);
    const U = m.userData.U = { uLa: { value: new THREE.Vector4(0, 0, 0, 0) }, uLr: { value: new THREE.Vector3(1, 1, 1) }, uLh: { value: 0 }, uLo: { value: 0 }, uVeil: { value: 0 }, uPa: { value: new THREE.Vector4(0, 0, 1, 0) }, uPb: { value: new THREE.Vector4(0, -1, 0, 30) }, uPk: { value: 0 } };
    /* vertex: the lift over the local anaesthetic (outline a little irregular, so the pool does not read as a sticker), and the peel: the part of the
       sheet beyond a hinge line rolls up and back with radius uPb.w / uPk, so the sheet keeps its length */
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      sh.vertexShader = 'uniform vec4 uLa;uniform vec3 uLr;uniform float uLh;uniform float uLo;uniform vec4 uPa;uniform vec4 uPb;uniform float uPk;varying float vLa;varying vec3 vMq;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec3 bq=(position-uLa.xyz)/uLr;float be=dot(bq,bq);float ba=atan(bq.z,bq.x);float bi=1.0+0.12*sin(3.0*ba+1.3)+0.06*sin(7.0*ba+0.4);be/=bi*bi;vLa=be;vMq=position;float bk=uLa.w>0.0?max(0.0,1.0-be/(uLa.w*uLa.w)):0.0;transformed+=normal*(uLh*bk*min(1.0,uLa.w)+uLo);if(uPk>0.001){float bs=dot(uPa.xyz,position)+uPa.w;if(bs>0.0){float bR=uPb.w/uPk;float bt=min(bs/uPb.w,2.5)*uPk;float br=max(0.0,bs-2.5*uPb.w);vec3 bu=normalize(uPb.xyz);transformed+=uPa.xyz*(bR*sin(bt)+br*cos(bt)-bs)+bu*(bR*(1.0-cos(bt))+br*sin(bt));}}}');
      sh.fragmentShader = 'uniform vec4 uLa;uniform float uVeil;varying float vLa;varying vec3 vMq;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + (patch
        ? '{float bw=uLa.w*uLa.w;if(bw<=0.0||vLa>bw)discard;float be=vLa/bw;gl_FragColor.a*=1.0-smoothstep(0.78,1.0,be);gl_FragColor.rgb*=mix(1.0,0.74,smoothstep(0.5,1.0,be));}'
        : '{float bf=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));float bs=' + (s.stripe === false ? '0.0' : '0.5+0.5*sin(vMq.x*1.7+vMq.z*0.55+2.2*sin(vMq.z*0.31+vMq.x*0.12))') + ';float ba=gl_FragColor.a*(0.4+2.4*pow(bf,2.0))+0.06*bs*bs;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.0),0.2*bs*bs+0.4*pow(bf,3.0));float bw=uLa.w*uLa.w;if(bw>0.0&&uVeil>0.0){float be=vLa/bw;float bi=1.0-smoothstep(0.85,1.0,be);float br=smoothstep(0.6,0.9,be)*(1.0-smoothstep(0.98,1.14,be));ba=max(ba,uVeil*(0.26*bi+0.55*br));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(0.95,0.99,1.0),br*0.65);}gl_FragColor.a=clamp(ba,0.0,0.95);}')); };
    m.customProgramCacheKey = () => 'bs3d-sheet2' + (patch ? 'p' : '') + (s.stripe === false ? 'n' : ''); return m;
  }
  /* the skin: a see-through shell that fades out towards the edges of its display box (no cut edge is drawn) */
  function skinMat(s) {
    const m = new THREE.MeshStandardMaterial({ color: s.colour || '#E3B8A0', roughness: 0.75, metalness: 0, transparent: true, opacity: 1, depthWrite: false, side: s.back === false ? THREE.FrontSide : THREE.DoubleSide });
    const c = s.clip || {}, big = 1e5, U = m.userData.U = { uSk: { value: s.opacity || 0.2 }, uB0: { value: new THREE.Vector3(c.xMin ?? -big, c.yMin ?? -big, c.zMin ?? -big) }, uB1: { value: new THREE.Vector3(c.xMax ?? big, c.yMax ?? big, c.zMax ?? big) }, uFd: { value: s.fade || 40 } };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vMp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp=position;');
      sh.fragmentShader = 'uniform float uSk;uniform vec3 uB0;uniform vec3 uB1;uniform float uFd;varying vec3 vMp;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{float bf=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));vec3 bd=min(vMp-uB0,uB1-vMp);float be=smoothstep(0.0,uFd,min(bd.x,min(bd.y,bd.z)));gl_FragColor.a=clamp(uSk*('+(s.base != null ? (+s.base).toFixed(3) : '0.32')+'+'+(s.rim != null ? (+s.rim).toFixed(3) : '2.4')+'*pow(bf,2.2)),0.0,0.92)*be;}'); };
    m.customProgramCacheKey = () => 'bs3d-skin' + (s.base != null ? s.base : '') + '_' + (s.rim != null ? s.rim : ''); return m;
  }
  async function blockExtras() {
    const B = S.block, CUT = await fetchJSON(MODEL + B.cuts); if (disposed) return null;
    const V3 = a => new THREE.Vector3(a[0], a[1], a[2]), NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const basicM = (col, o) => new THREE.MeshBasicMaterial(Object.assign({ color: col, side: THREE.DoubleSide }, o || {}));
    const st = { peel: false, keep: null, ap: B.approach || B.approaches[0].id, plane: false, cut: false, needle: -1, la: B.la == null ? 1 : +B.la, spread: B.spread !== false, arrow: B.arrow !== false, iso: null, tour: 0, vis: null, labs: null, tags: null, cards: null, ghost: null, skin: null };
    const AP = {}, an = { pk: 0, pFrom: 0, pTo: 0, p0: 0, pdur: 0, tip: null, from: null, to: null, t0: 0, dur: 0, la: st.la, laFrom: st.la, laTo: st.la, l0: 0, ldur: 0, queue: [], playing: false, next: 0 };
    /* tweens: the push of the pleura (0..1), the up-and-down stretch (lz) and caudal shift (ld, mm) of the local anaesthetic, and the opening of the cut (cs, 0..1).
       All rest at their neutral values (0, 1, 0, 1) unless a scene's guided tour moves them, so scenes without block.guide draw exactly as before. */
    const tw0 = v => ({ v, a: v, b: v, t0: 0, d: 0 }), TW = { push: tw0(0), lz: tw0(1), ld: tw0(0), cs: tw0(1) };
    function twTo(t, b, d, instant) { if (instant || RM || !d) { t.v = t.a = t.b = b; t.d = 0; } else if (t.b !== b || t.d) { t.a = t.v; t.b = b; t.t0 = performance.now(); t.d = d; } }
    function twStep(now) { let ch = false; for (const k in TW) { const t = TW[k]; if (!t.d) continue; const q = Math.min(1, (now - t.t0) / t.d), e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; t.v = t.a + (t.b - t.a) * e; if (q >= 1) { t.v = t.b; t.d = 0; } ch = true; } return ch; }
    const G = B.guide || null, GS = G ? G.steps : [], GA = (G && G.alias) || {}, GSRC = (G && G.sources) || {};
    const gt = { i: -1, k: 0, active: false, playing: false, next: Infinity, busyAt: 0, view: null, o: null, glow: [], card: '', phase: false, rev: 0 };
    /* round 2 (opt-in, B.guide.loupe): THE TIP, MAGNIFIED, ported from the erector spinae figure (esp3d.js, loupeWant / loupePlace / loupePass).
       While the needle is in the cut, a square inset shows the tip at 12 px per mm, seen from the same side as the main camera and following the
       tip, so each dimple, tent and pop can be seen. It sits in the stage corner farthest from the tip that is clear of the phase box, card, badge,
       hint and inset; labels keep clear of it. Illustrative. */
    const LP = { x: 0, y: 0, sz: 208, on: false, el: null, sp: null, mag: 9 }, LOUPE_PPM = 12, loupeCam = new THREE.PerspectiveCamera(16, 1, 1, 4000), _lt = new THREE.Vector3(), _ld = new THREE.Vector3(), _lu = new THREE.Vector3(), _vp = new THREE.Vector4();
    function loupeWant() { if (!G || !G.loupe || !LP.el || !st.cut || !(st.needle >= 0) || !an.tip || TW.cs.v < 0.95) return false; const A = AP[st.ap]; if (!A || !A.ind) return false; const sp = A.stops[st.needle]; return !!sp && !sp.inject && !(an.la > 0.05) && LP.mag >= 1.6; }
    function tipScreen() { const A = AP[st.ap], w = stage.clientWidth, h = stage.clientHeight; root.updateMatrixWorld(); _lt.copy(A.pt(an.tip[0], an.tip[1], 0)).applyMatrix4(root.matrixWorld); const v = _lt.clone().project(camera); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }
    function loupePlace() {
      const w = stage.clientWidth, h = stage.clientHeight, sz = LP.sz = narrowNow() ? 132 : 208, tp = tipScreen(), was = LP.on; LP.on = false; koKey = ''; const occ = keepOut0(); LP.on = was; koKey = '';
      const m = 10, cand = [[m, m], [w - sz - m, m], [m, h - sz - 34 - m], [w - sz - m, h - sz - 34 - m], [m, (h - sz) / 2 - 10], [w - sz - m, (h - sz) / 2 - 10]]; let best = cand[0], bs = -1e9;
      for (const [x, y] of cand) { const ov = occ.reduce((t, b) => t + Math.max(0, Math.min(x + sz + 8, b.x + b.w) - Math.max(x - 8, b.x)) * Math.max(0, Math.min(y + sz + 30, b.y + b.h) - Math.max(y - 4, b.y)), 0);
        const d = Math.hypot(x + sz / 2 - tp[0], y + sz / 2 - tp[1]), inT = tp[0] > x - 24 && tp[0] < x + sz + 24 && tp[1] > y - 24 && tp[1] < y + sz + 40, sc = d - ov * 0.5 - (inT ? 1e5 : 0); if (sc > bs) { bs = sc; best = [x, y]; } }
      LP.x = Math.round(best[0]); LP.y = Math.round(best[1]); LP.el.style.width = LP.el.style.height = sz + 'px'; LP.el.style.transform = `translate(${LP.x}px,${LP.y}px)`; }
    function loupeMag() { if (!G || !G.loupe || !st.cut || !(st.needle >= 0) || !an.tip) return 9; const w = stage.clientWidth, h = stage.clientHeight; tipScreen(); const sc = root.matrixWorld.getMaxScaleOnAxis(); _lu.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(sc).add(_lt); const a = _lt.clone().project(camera), b = _lu.clone().project(camera); return LOUPE_PPM / Math.max(0.1, Math.hypot((a.x - b.x) * w / 2, (a.y - b.y) * h / 2)); }
    function loupePass() {
      LP.mag = loupeMag(); const on = loupeWant();   /* shown only where it magnifies (a close-up view is its own loupe) */ if (on !== LP.on) { if (on) loupePlace(); LP.on = on; LP.el.hidden = !on; koKey = ''; } if (!on) return;
      const w = stage.clientWidth, h = stage.clientHeight, sz = LP.sz, tp = tipScreen(); if (tp[0] > LP.x - 24 && tp[0] < LP.x + sz + 24 && tp[1] > LP.y - 24 && tp[1] < LP.y + sz + 40) { loupePlace(); koKey = ''; }
      const sc = root.matrixWorld.getMaxScaleOnAxis(); _lu.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(sc).add(_lt); const a = _lt.clone().project(camera), b = _lu.clone().project(camera);
      const ppm = Math.max(0.1, Math.hypot((a.x - b.x) * w / 2, (a.y - b.y) * h / 2)), mag = LOUPE_PPM / ppm; camera.getWorldDirection(_ld);
      const d = (sz / LOUPE_PPM) * sc / 2 / Math.tan(THREE.MathUtils.degToRad(loupeCam.fov / 2)); loupeCam.position.copy(_lt).addScaledVector(_ld, -d); loupeCam.quaternion.copy(camera.quaternion); loupeCam.near = Math.max(0.5, d * 0.25); loupeCam.far = d + 3000; loupeCam.updateProjectionMatrix(); loupeCam.updateMatrixWorld();
      const t = `Needle tip ×${mag < 9.5 ? mag.toFixed(1) : Math.round(mag)} · indentation illustrative`; if (LP.sp.textContent !== t) LP.sp.textContent = t;
      renderer.getViewport(_vp); renderer.setScissorTest(true); renderer.setViewport(LP.x, h - LP.y - sz, sz, sz); renderer.setScissor(LP.x, h - LP.y - sz, sz, sz); renderer.render(scene, loupeCam); renderer.setScissorTest(false); renderer.setViewport(_vp); }
    /* round 2: where labels of the cut go (guide scenes): the side of the section the anchor lies on, and which screen side the skin is on */
    function sideRef(w, h) { if (!G || !st.cut) return null; const A = AP[st.ap], R = CUT.planes[A.a.plane.data].window, uc = (R.u[0] + R.u[1]) / 2, vc = (R.v[0] + R.v[1]) / 2; root.updateMatrixWorld();
      const P = (u, v) => { const q = A.pt(u, v, 0).clone().applyMatrix4(root.matrixWorld).project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; }, c = P(uc, vc), sk = P(uc, R.v[0]), dp = P(uc, R.v[1]), dx = sk[0] - dp[0], dy = sk[1] - dp[1];
      const T = A.stops && A.stops.length ? P(A.stops[A.stops.length - 1].tip[0], A.stops[A.stops.length - 1].tip[1]) : c; return { x: c[0], y: c[1], skin: Math.abs(dx) > Math.abs(dy) * 0.6 ? Math.sign(dx) : 0, tx: T[0], ty: T[1] }; }
    const SKI = items.find(it => it.type === 'skin'), FAS = byId[B.sheet], faded = new Map(), fadedRO = new Map();
    let asleep = false, lost = false, io = null, sleepT = 0, tourT = 0, tourPlay = false, edgeKey = '', insetIn = null, UI = {};
    stage.classList.add('tall'); el.classList.add('hasblk');
    const mkItem = (o, meshes, pk) => { const it = { s: o, id: o.id, type: o.type, role: o.role || o.type, label: o.label, meshes, pick: pk || [], group: o.group, flags: o.flags || [], noClip: o.noClip !== false, hidden: true, own: true }; for (const m of meshes) { m.userData.item = it; if (!m.parent) root.add(m); } items.push(it); byId[it.id] = it; return it; };

    /* ---- sections ---- */
    function sectionSegs(g, A) {
      const p = g.attributes.position.array, ix = g.index.array, O = A.O, N = A.N, U = A.U, W = A.W, out = [];
      const d = i => (p[i * 3] - O.x) * N.x + (p[i * 3 + 1] - O.y) * N.y + (p[i * 3 + 2] - O.z) * N.z;
      const uv = (i, j, t) => { const x = p[i * 3] + (p[j * 3] - p[i * 3]) * t - O.x, y = p[i * 3 + 1] + (p[j * 3 + 1] - p[i * 3 + 1]) * t - O.y, z = p[i * 3 + 2] + (p[j * 3 + 2] - p[i * 3 + 2]) * t - O.z; return [x * U.x + y * U.y + z * U.z, x * W.x + y * W.y + z * W.z]; };
      for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], c = ix[t + 2], da = d(a), db = d(b), dc = d(c); if ((da > 0 && db > 0 && dc > 0) || (da <= 0 && db <= 0 && dc <= 0)) continue; const P = [];
        for (const [i, j, di, dj] of [[a, b, da, db], [b, c, db, dc], [c, a, dc, da]]) if ((di > 0) !== (dj > 0)) P.push(uv(i, j, di / (di - dj)));
        if (P.length === 2) out.push([P[0][0], P[0][1], P[1][0], P[1][1]]); }
      return out;
    }
    const profile = (segs, u, far) => { let best = far ? -1e9 : 1e9; for (const s of segs) { const a = Math.min(s[0], s[2]), b = Math.max(s[0], s[2]); if (u < a || u > b) continue; const t = b - a < 1e-9 ? 0 : (u - s[0]) / (s[2] - s[0]), v = s[1] + (s[3] - s[1]) * t; if (far ? v > best : v < best) best = v; } return Math.abs(best) > 1e8 ? null : best; };
    function shapeGeo(polys, A, off) {
      const P = [], I = [], Q = [];
      for (const pl of polys) { if (!pl || pl.length < 3) continue; const c = pl.map(q => new THREE.Vector2(q[0], q[1])); if (c.length > 3 && c[0].distanceTo(c[c.length - 1]) < 1e-6) c.pop(); if (THREE.ShapeUtils.isClockWise(c)) c.reverse();
        const tr = THREE.ShapeUtils.triangulateShape(c, []), b = P.length / 3; for (const q of c) { const w = A.pt(q.x, q.y, off); P.push(w.x, w.y, w.z); Q.push(q.x, q.y); } for (const t of tr) I.push(b + t[0], b + t[1], b + t[2]); }
      const nn = A.N.clone().multiplyScalar(-A.k), Nn = new Float32Array(P.length); for (let i = 0; i < Nn.length; i += 3) { Nn[i] = nn.x; Nn[i + 1] = nn.y; Nn[i + 2] = nn.z; }
      if (new THREE.Vector3().crossVectors(A.U, A.W).dot(nn) < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
    }
    /* a band of width w just inside a closed outline (bone cortex), as quads cut to the window */
    function inBand(pl, w, Wn) {
      const c = pl.slice(); if (c.length > 3 && Math.hypot(c[0][0] - c[c.length - 1][0], c[0][1] - c[c.length - 1][1]) < 1e-6) c.pop(); const n = c.length; if (n < 3) return [];
      let ar = 0; for (let i = 0; i < n; i++) { const a = c[i], b = c[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1, inn = [];
      for (let i = 0; i < n; i++) { const p = c[(i + n - 1) % n], q = c[(i + 1) % n]; let tx = q[0] - p[0], ty = q[1] - p[1]; const L = Math.hypot(tx, ty) || 1; inn.push([c[i][0] - sg * ty / L * w, c[i][1] + sg * tx / L * w]); }
      const out = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, quad = clipPoly([c[i], c[j], inn[j], inn[i]], Wn.u[0], Wn.u[1], Wn.v[0], Wn.v[1]); if (quad.length > 2) out.push(quad); } return out;
    }
    const ell = (c, rx, ry, ang = 0, n = 30) => { const o = [], ca = Math.cos(ang), sa = Math.sin(ang); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry; o.push([c[0] + x * ca - y * sa, c[1] + x * sa + y * ca]); } return o; };
    const shade = (col, f) => '#' + new THREE.Color(col).multiplyScalar(f).getHexString();
    /* lit cut-face material. tissue: muscle (fascicles end-on, drawn out along the fibre direction where the cut is oblique), bone (marrow with trabeculae),
       fat (lobules), deep (unmodelled tissue, quiet), nerve (fascicles), lig (lengthwise fibres), plain. The patterns are drawing conventions, not histology. */
    const CAPFN = 'vec2 bH2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}\nvec3 bVor(vec2 x){vec2 n=floor(x),f=fract(x);float d1=8.0,d2=8.0,id=0.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=bH2(n+g);vec2 r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=o.x;}else if(d<d2){d2=d;}}return vec3(sqrt(d1),sqrt(d2)-sqrt(d1),id);}\n';
    const CAPBODY = '{vec2 q=vQ;if(uT>0.5&&uT<1.5){vec2 d=normalize(uFd.xy+vec2(1e-4,0.0));vec2 p=vec2(dot(q,d)/uFd.z,dot(q,vec2(-d.y,d.x)));vec3 v=bVor(p/(1.2*uSc));vec3 w=bVor(p/(4.4*uSc)+7.3);float per=1.0-smoothstep(0.03,0.17,v.y);float sep=1.0-smoothstep(0.02,0.075,w.y);diffuseColor.rgb*=0.84+0.3*v.z;diffuseColor.rgb=mix(diffuseColor.rgb,uC2,0.32*per+0.45*sep);}else if(uT>1.5&&uT<2.5){vec3 v=bVor(q/1.6);float tr=1.0-smoothstep(0.05,0.24,v.y);diffuseColor.rgb=mix(diffuseColor.rgb*(0.88+0.2*v.z),uC2,0.6*tr);}else if(uT>2.5&&uT<3.5){vec3 v=bVor(q/3.2);float se=1.0-smoothstep(0.03,0.13,v.y);diffuseColor.rgb=mix(diffuseColor.rgb*(0.92+0.13*v.z),uC2,0.55*se);}else if(uT>3.5&&uT<4.5){vec3 v=bVor(q/5.0);diffuseColor.rgb*=0.9+0.18*v.z;}else if(uT>4.5&&uT<5.5){vec3 v=bVor(q/(0.6*uSc));float ed=1.0-smoothstep(0.1,0.26,v.y);diffuseColor.rgb=mix(diffuseColor.rgb*(0.96+0.1*v.z),uC2,0.78*ed);}else if(uT>5.5&&uT<6.5){float l=0.5+0.5*sin(dot(q,uFd.xy)*3.3+sin(dot(q,vec2(-uFd.y,uFd.x))*0.9));diffuseColor.rgb*=0.9+0.12*l;}else if(uT>6.5){vec3 v=bVor(q/0.85);float al=1.0-smoothstep(0.04,0.16,v.y);vec3 w=bVor(q/5.5+3.1);float lob=1.0-smoothstep(0.02,0.07,w.y);diffuseColor.rgb=mix(diffuseColor.rgb*(0.9+0.16*v.z),uC2,0.42*al+0.3*lob);diffuseColor.rgb*=mix(1.0,0.62,smoothstep(0.0,1.0,(q.y-uFv.x)/max(uFv.y,1.0)));}}';
    const TIS = { muscle: 1, bone: 2, fat: 3, deep: 4, nerve: 5, lig: 6, lung: 7 }; /* lung: alveolar texture, darker with depth (guided-tour scenes; uFv: v where the fade starts, its length) */
    function capMat(sh) {
      const T = TIS[sh.tissue] || 0, m = new THREE.MeshStandardMaterial({ color: sh.colour, roughness: T === 2 ? 0.82 : 0.68, metalness: 0, side: THREE.DoubleSide }); if (sh.glow) m.emissive = new THREE.Color(sh.colour).multiplyScalar(sh.glow);
      const U = { uT: { value: T }, uFd: { value: new THREE.Vector3(...(sh.fd || [1, 0, 1])) }, uC2: { value: new THREE.Color(sh.colour2 || '#FFFFFF') }, uSc: { value: sh.cell || 1 }, uFv: { value: new THREE.Vector2(...(sh.fadeV || [0, 0])) } };
      m.onBeforeCompile = shd => { Object.assign(shd.uniforms, U);
        shd.vertexShader = 'attribute vec2 aQ;varying vec2 vQ;\n' + shd.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=aQ;');
        shd.fragmentShader = 'uniform float uT;uniform vec3 uFd;uniform vec3 uC2;uniform float uSc;uniform vec2 uFv;varying vec2 vQ;\n' + CAPFN + shd.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + CAPBODY); };
      m.customProgramCacheKey = () => 'bs3d-cap'; return m;
    }
    /* mean fibre direction of a fibre muscle near the plane, in plane coordinates: [du, dv, stretch]; stretch is 1 for a true cross-section */
    function fibreAt(name, A, Wn) {
      const fi = items.find(x => x.fibre && (x.fibre.za === name || (B.fibreByName && x.fibre.name === name))), g = fi && fi.meshes[0].geometry, F = g && g.attributes.aFib; if (!F) return null; const p = g.attributes.position, d = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Vector3(); let ref = null, c = 0;
      for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const w = A.uv(q); if (Math.abs(w[2]) > 6 || w[0] < Wn.u[0] || w[0] > Wn.u[1] || w[1] < Wn.v[0] || w[1] > Wn.v[1]) continue; t.fromBufferAttribute(F, i); if (t.lengthSq() < 0.01) continue; t.normalize(); if (!ref) ref = t.clone(); d.add(t.dot(ref) < 0 ? t.negate() : t); c++; }
      if (c < 8) return null; d.normalize(); const du = d.dot(A.U), dv = d.dot(A.W), dn = Math.abs(d.dot(A.N)), L = Math.hypot(du, dv); return L < 0.05 ? [1, 0, 1] : [du / L, dv / L, 1 / Math.max(dn, 0.34)];
    }
    function bandPolys(lines, w) { /* open lines as thin closed polygons */
      const out = []; for (const l of lines) { if (l.length < 2) continue; const a = [], b = []; for (let i = 0; i < l.length; i++) { const p = l[Math.max(0, i - 1)], q = l[Math.min(l.length - 1, i + 1)]; let tx = q[0] - p[0], ty = q[1] - p[1]; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L; a.push([l[i][0] - ty * w / 2, l[i][1] + tx * w / 2]); b.push([l[i][0] + ty * w / 2, l[i][1] - tx * w / 2]); }
        for (let i = 0; i < l.length - 1; i++) out.push([a[i], a[i + 1], b[i + 1], b[i]]); } return out;
    }
    const circle = (c, r, n = 22) => { const o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; o.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); } return o; };
    const clean = n => n.replace(/\.[rl]$/, '').replace(/ muscle$/, '').replace(/^\((.*)\)$/, '$1');
    /* local anaesthetic lift at a model point for amount s (the same rule as the sheet shader) */
    function lift(A, p, s) { const sp = A.a.spread; if (!sp || s <= 0) return 0; const c0 = sp.from, c1 = sp.centre, cx = c0[0] + (c1[0] - c0[0]) * s, cy = c0[1] + (c1[1] - c0[1]) * s, cz = c0[2] + (c1[2] - c0[2]) * s - TW.ld.v, e = ((p.x - cx) / sp.r[0]) ** 2 + ((p.y - cy) / sp.r[1]) ** 2 + ((p.z - cz) / (sp.r[2] * TW.lz.v)) ** 2; return sp.h * Math.max(0, 1 - e / (s * s)) * Math.min(1, s); }

    function buildCaps(A, P) {
      const sec = B.sections[A.a.plane.data], Wn = sec.win, cl = l => clipPoly(l, Wn.u[0], Wn.u[1], Wn.v[0], Wn.v[1]), off = L => -A.k * 0.05 * (L + 1);
      A.sec = sec; A.shapes = []; A.caps = []; A.off = off;
      /* needle indentation (opt-in): the outlines need points close together near the needle, so the tent can bend them */
      const DN = A.a.needle && A.a.needle.indent ? (pl, closed) => { const o = []; const n = pl.length, m = closed ? n : n - 1; for (let i = 0; i < m; i++) { const a = pl[i], b = pl[(i + 1) % n]; o.push(a); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.floor(L / 0.6); for (let j = 1; j < k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } if (!closed) o.push(pl[n - 1]); return o; } : null;
      const add = sh => { if (DN) { if (sh.polys) sh.polys = sh.polys.map(p => DN(p, true)); if (sh.lines) sh.lines = sh.lines.map(l => DN(l, false)); } A.shapes.push(sh); const polys = (sh.polys || []).concat(sh.lines ? bandPolys(sh.lines, sh.w || 0.9) : []); if (!polys.length) return null; const g = shapeGeo(polys, A, off(sh.layer)); if (!g.index.count) return null;
        const mesh = new THREE.Mesh(g, capMat(sh)), meshes = [mesh]; mesh.renderOrder = 1; for (const o of sh.over || []) { if (!o.polys.length) continue; const m2 = new THREE.Mesh(shapeGeo(o.polys, A, off(sh.layer + (o.up || 0.4))), capMat(o)); m2.renderOrder = 1; meshes.push(m2); }
        /* a pale fascial outline round the face (sec.outline by tissue, or the shape's own): where two muscles meet, their outlines mark the interface */
        const ol = sh.outline === false ? null : (sh.outline || (sec.outline || {})[sh.tissue]); if (ol && sh.polys && sh.polys.length) { const og = shapeGeo(bandPolys(sh.polys.map(p => p.concat([p[0]])), ol.w || 0.2), A, off(sh.layer + 0.45)); if (og.index.count) { const m3 = new THREE.Mesh(og, basicM(ol.c || '#F6E6DA', { transparent: true, opacity: ol.o || 0.85, depthWrite: false })); m3.renderOrder = 2; meshes.push(m3); } }
        const it = mkItem({ id: 'cut:' + A.a.id + ':' + sh.key, type: 'cut', label: sh.label + ' (cut face)', short: sh.short || sh.label, colour: sh.colour, note: sh.note || 'A true section of the adult model in the probe plane.', src: sh.src, flags: ['illustrative'].concat(sh.flags || []), list: false, labelSide: sh.labelSide }, meshes, [mesh]);
        if (sh.at) it.anchor = { p: A.pt(sh.at[0], sh.at[1], off(8)) }; else { const b = g.boundingBox.getCenter(new THREE.Vector3()); it.anchor = { p: b }; }
        if (sh.lab) addLabel(it, sh.lab, sh.short || sh.label); A.caps.push(it); sh.it = it; return it; };
      /* between the skin and the structures the model holds: a skin band, then fat down to the first modelled surface, then one quiet fill, so the cut has no holes */
      const loopsOf = s => s.loops.map(l => l.closed ? l.uv.concat([l.uv[0]]) : l.uv), allL = P.structures.flatMap(loopsOf);
      const below = (L, u, v0, gap) => { let best = null; for (const l of L) for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (u < lo || u > hi || hi - lo < 1e-9) continue; const v = a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); if (v > v0 + gap && (best == null || v < best)) best = v; } return best; };
      const n = Math.max(8, Math.round((Wn.u[1] - Wn.u[0]) / 1.5)), SB = sec.slab || {}, sk = SB.skin == null ? 1.9 : SB.skin; let run = []; const skinP = [], fatP = [], deepP = []; A.skinRuns = [];
      const flush = () => { if (run.length > 1) { const rv = run.slice().reverse(); A.skinRuns.push(run.map(c => [c.u, c.v0])); skinP.push(run.map(c => [c.u, c.v0]).concat(rv.map(c => [c.u, c.v0 + sk]))); fatP.push(run.map(c => [c.u, c.v0 + sk]).concat(rv.map(c => [c.u, c.vf]))); deepP.push(run.map(c => [c.u, c.vf]).concat(rv.map(c => [c.u, c.v1]))); } run = []; };
      for (let i = 0; i <= n; i++) { const u = Wn.u[0] + (Wn.u[1] - Wn.u[0]) * i / n, v0 = profile(A.segs, u, false); let v1 = profile(A.segs, u, true); if (v0 == null || v1 == null || v1 - v0 < 4) { flush(); continue; } if (SB.vMax != null) v1 = Math.min(v1, SB.vMax); v1 = Math.min(v1, Wn.v[1]);
        const t = below(allL, u, v0, 0.8), vf = Math.min(v1 - 0.3, Math.max(v0 + sk + 0.3, Math.min(t == null ? 1e9 : t, v0 + (SB.fatMax || 38)))); run.push({ u, v0, v1, vf }); } flush();
      if (sec.slab && deepP.length) { add(Object.assign({ key: 'slab', layer: 0, polys: deepP, tissue: 'deep' }, sec.slab));
        add({ key: 'fat', layer: 0.3, polys: fatP, tissue: 'fat', colour: SB.fat || '#E3CB93', colour2: '#F6EBCB', label: SB.fatLabel || 'Fat beneath the skin', short: SB.fatShort || 'Fat', lab: SB.fatLab, at: SB.fatAt, labelSide: SB.fatSide, note: SB.fatNote || 'One layer drawn from the skin to the first surface the model holds. The model has no separate fat: no thickness is meant.' });
        add({ key: 'skin', layer: 0.6, polys: skinP, colour: SB.skinColour || '#E9C2AA', label: 'Skin', short: 'Skin', lab: SB.skinLab, at: SB.skinAt, labelSide: SB.skinSide, note: 'The cut edge of the skin shell of the adult model, drawn as a band. No thickness is meant.' }); }
      for (const s of P.structures) {
        let def = sec.shapes[s.name]; if (def && def.skip) continue;
        if (!def) { const r = (sec.rest || []).find(r => r.kinds.includes(s.kind)); if (!r || s.loops.some(l => !l.closed) || (sec.restSkip && new RegExp(sec.restSkip, 'i').test(s.name))) continue; def = { label: clean(s.name), colour: r.colour, layer: r.layer, note: r.note, tissue: r.tissue }; }
        const polys = [], lines = [], over = []; for (const l of s.loops) { if (l.closed && !def.line) { const c = cl(l.uv); if (c.length > 2) polys.push(c); if (s.kind === 'bone' && def.cortex !== false) over.push(...inBand(l.uv, def.cortex || 2.1, Wn)); } else for (const r of clipLine(l.uv, Wn.u[0], Wn.u[1], Wn.v[0], Wn.v[1])) lines.push(def.close ? r.concat([r[0]]) : r); }
        const tissue = def.tissue || (def.line ? 'plain' : s.kind === 'bone' ? 'bone' : /^musc/.test(s.kind) ? 'muscle' : 'plain'), ex = {};
        if (tissue === 'muscle') { ex.fd = def.fd || fibreAt(def.fibreOf || s.con_of || s.name, A, Wn) || [1, 0, 1]; ex.colour2 = def.colour2 || '#F3CFC2'; }
        if (tissue === 'bone') { ex.colour = def.marrow || '#D8B48C'; ex.colour2 = '#F3E7CC'; ex.over = [{ polys: over, colour: def.colour || '#F1E8D2', up: 0.3 }]; ex.fill2 = def.marrow || '#D8B48C'; }
        if (tissue === 'lig') { ex.fd = def.fd || [1, 0.2, 1]; }
        add(Object.assign({ key: s.name, layer: 2, polys, lines, src: 'Cut of the Z-Anatomy object "' + s.name + '".' }, def, { tissue }, ex));
      }
      /* the sheet (fascia iliaca) and the floor of the space beneath it: the nearest surface of the muscles named in sec.floor */
      const sheet = A.shapes.find(s => s.key === sec.sheet); A.sheetShape = sheet; A.sheetLines = sheet ? sheet.lines : [];
      const fl = (sec.floor || []).map(nm => P.structures.find(s => s.name === nm)).filter(Boolean).flatMap(loopsOf);
      A.floorV = (u, v) => { const b = below(fl, u, v, -0.3); return b != null && b - v < 12 ? Math.max(b, v + 0.35) : v + (A.a.spread.floor || 0.6); };
      A.sheetV = u => below(A.sheetLines, u, -1e9, 0);
      A.under = o => { const v = A.sheetV(o.u); if (v == null) return null; const f = A.floorV(o.u, v); return [o.u, v + (f - v) * (o.f == null ? 0.5 : o.f)]; };
      A.sheetFloor = A.sheetLines.map(l => l.map(q => A.floorV(q[0], q[1])));
      const tangent = c => { let bd = 1e18, t = [1, 0]; for (const l of A.sheetLines) for (let i = 0; i < l.length - 1; i++) { const mx = (l[i][0] + l[i + 1][0]) / 2 - c[0], my = (l[i][1] + l[i + 1][1]) / 2 - c[1], d = mx * mx + my * my; if (d < bd) { bd = d; t = [l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]]; } } return bd < 64 ? Math.atan2(t[1], t[0]) : 0; };
      /* nerves and vessels where their drawn paths cross the plane: a vessel as wall and lumen, a nerve as an oval of fascicles lying along the sheet */
      for (const it of items.slice()) { if (!it.lines || !it.rr || it.own || (sec.noPaths || []).includes(it.id)) continue; const discs = [];
        for (const l of it.lines) for (let i = 0; i < l.length - 1; i++) { const a = V3(l[i]), b = V3(l[i + 1]), da = a.clone().sub(A.O).dot(A.N), db = b.clone().sub(A.O).dot(A.N); if ((da > 0) === (db > 0)) continue; const t = da / (da - db), q = a.lerp(b, t), r = Math.max(it.rr[0], ((l[i][3] || 0) + ((l[i + 1][3] || 0) - (l[i][3] || 0)) * t) * it.rr[1]), w = A.uv(q); if (w[0] < Wn.u[0] || w[0] > Wn.u[1] || w[1] < Wn.v[0] || w[1] > Wn.v[1]) continue; if (discs.some(d => Math.hypot(d[0] - w[0], d[1] - w[1]) < r)) continue; discs.push([w[0], w[1], r]); }
        if (!discs.length) continue; const s0 = it.s || {}, col = s0.colour || '#F6B92B', ves = it.type === 'vessel', vein = ves && /vein/i.test(s0.name || ''), cs = s0.cutShape || {};
        const d2 = discs.map(d => ves ? { c: d, rx: d[2] * (vein ? 1.1 : 1), ry: d[2] * (vein ? 0.8 : 1), ang: 0, in: vein ? 0.84 : 0.66 } : { c: d, rx: cs.rx || d[2], ry: cs.ry || d[2], ang: cs.rx ? tangent(d) : 0, in: 0 });
        const sh = { key: it.id, layer: it.type === 'nerve' ? 7 : 6, label: it.label, short: s0.cutShort || s0.short || it.label, colour: ves ? shade(col, 1.12) : col, colour2: shade(col, 0.5), tissue: ves ? 'plain' : 'nerve', cell: cs.cell || 1, polys: d2.map(d => ell(d.c, d.rx, d.ry, d.ang)), over: ves ? [{ polys: d2.map(d => ell(d.c, d.rx * d.in, d.ry * d.in, 0)), colour: shade(col, 0.42), up: 0.3 }] : null, discs, d2, at: [discs[0][0], discs[0][1]], lab: (sec.pathLabels || {})[it.id], note: 'Where the drawn path crosses the probe plane. The outline is a drawing convention: no size is meant.', base: it }; const ci = add(sh); if (ci) ci.base = it; }
    }
    function buildPlane(A) {
      const pl = A.a.plane, R = pl.rect, F = pl.foot, col = pl.colour || '#5CD6FF', u0 = F.u[0], u1 = F.u[1], s0 = A.skin(u0), s1 = A.skin(u1), std = (m, o) => new THREE.MeshStandardMaterial(Object.assign({ color: m, roughness: 0.5, metalness: 0.05 }, o || {}));
      const p0 = [u0, s0 == null ? 0 : s0], p1 = [u1, s1 == null ? p0[1] : s1], Lf = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, t = [(p1[0] - p0[0]) / Lf, (p1[1] - p0[1]) / Lf]; let o = [t[1], -t[0]]; if (o[1] > 0) o = [-o[0], -o[1]]; /* o: out of the body */
      const pm0 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], T = (F.t || 12) / 2, at = (x, h, n) => A.pt(pm0[0] + t[0] * x + o[0] * h, pm0[1] + t[1] * x + o[1] * h, n);
      /* the beam: from the probe face into the model */
      const sk = u => { const v = A.skin(u); return v == null ? p0[1] : v; }, q = pl.broad ? [[R.u[0], sk(R.u[0])], [R.u[1], sk(R.u[1])], [R.u[1], R.v[1]], [R.u[0], R.v[1]]] : [p0, p1, [u1, R.v[1]], [u0, R.v[1]]], pm = new THREE.Mesh(shapeGeo([q], A, 0), basicM(col, { transparent: true, opacity: pl.opacity || 0.26, depthWrite: false })); pm.renderOrder = 5;
      const edge = new THREE.Mesh(tubeGeometry([q.concat([q[0]]).map(p => { const w = A.pt(p[0], p[1]); return [w.x, w.y, w.z, 0]; })], 0.5, 0, 6), basicM(col, { transparent: true, opacity: 0.9 })); edge.renderOrder = 5;
      A.planeIt = mkItem({ id: pl.id, type: 'probe', label: pl.label, short: pl.short, colour: col, note: pl.note, src: pl.src, flags: ['illustrative'], list: false }, [pm, edge], []); if (pl.planeShort) { A.planeIt.anchor = { p: A.pt((q[0][0] + q[1][0]) / 2 + (q[1][0] - q[0][0]) * 0.3, (q[0][1] + R.v[1]) / 2 + 6) }; addLabel(A.planeIt, 3, pl.planeShort, 'illustrative'); }   /* round 2: the sheet named (opt-in) */
      /* the transducer: a made shape (not anatomy), lofted from its face to the cable end */
      const secs = [[0, 0.5, 1], [8, 0.5, 1], [17, 0.37, 0.92], [27, 0.26, 0.84], [58, 0.22, 0.78], [61, 0.17, 0.6]], P = [], I = [], ring = (h, a, b) => { const c = Math.min(a, b) * 0.4; for (const [x, n] of [[a - c, b], [a, b - c], [a, -b + c], [a - c, -b], [-a + c, -b], [-a, -b + c], [-a, b - c], [-a + c, b]]) { const w = at(x, h, n); P.push(w.x, w.y, w.z); } };
      for (const [h, a, b] of secs) ring(h, Lf * a, T * b); for (let k = 0; k < secs.length - 1; k++) for (let j = 0; j < 8; j++) { const a = k * 8 + j, b = k * 8 + (j + 1) % 8, c = a + 8, d = b + 8; I.push(a, b, c, b, d, c); }
      const tc = P.length / 3, top = at(0, secs[secs.length - 1][0], 0); P.push(top.x, top.y, top.z); for (let j = 0; j < 8; j++) I.push((secs.length - 1) * 8 + j, (secs.length - 1) * 8 + (j + 1) % 8, tc);
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setIndex(I); const body = new THREE.Mesh(bg.toNonIndexed(), std(pl.body || '#E8EDF3', { side: THREE.DoubleSide, flatShading: true })); body.geometry.computeVertexNormals(); body.geometry.computeBoundingBox(); body.geometry.computeBoundingSphere(); body.renderOrder = 6;
      const FP = [], FI2 = []; for (const [x, n] of [[-Lf / 2, -T], [Lf / 2, -T], [Lf / 2, T], [-Lf / 2, T]]) { const w = at(x, -0.25, n); FP.push(w.x, w.y, w.z); } FI2.push(0, 1, 2, 0, 2, 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(FP, 3)); fg.setIndex(FI2); fg.computeBoundingSphere(); const face = new THREE.Mesh(fg, basicM('#2C3644')); face.renderOrder = 6;
      if (pl.style === 'esp') { /* opt-in: the erector spinae figure's moulded probe and its cable, scaled to this footprint */
        const L0 = probeLoft(), sc = Lf / 50, PP = []; for (let i = 0; i < L0.P.length; i += 3) { const w = at(L0.P[i] * sc, L0.P[i + 2] * sc, L0.P[i + 1] * sc); PP.push(w.x, w.y, w.z); }
        const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(PP, 3)); g2.setAttribute('color', new THREE.Float32BufferAttribute(L0.K, 3)); g2.setIndex(L0.I); g2.computeVertexNormals(); g2.computeBoundingSphere();
        body.geometry.dispose(); body.geometry = g2; body.material.dispose(); body.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.04, side: THREE.DoubleSide });
        const cw = [[0, 110], [0, 126], [2, 142], [9, 157], [21, 168], [36, 172]].map(([x, h]) => { const w = at(x * sc, h * sc, 0); return [w.x, w.y, w.z, 0]; }), CB = new THREE.CatmullRomCurve3(cw.map(q => new THREE.Vector3(q[0], q[1], q[2]))).getPoints(28).map(v => [v.x, v.y, v.z, 0]);
        const cab = new THREE.Mesh(tubeGeometry([CB], 2.7 * sc, 0, 12), new THREE.MeshStandardMaterial({ color: '#3C4459', roughness: 0.6 })); cab.renderOrder = 6; face.userData.cable = cab; }
      const mk0 = (F.marker === 'u1' ? 1 : -1), dot = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 12), basicM(pl.dot || '#3DF29B')); dot.position.copy(at(mk0 * (Lf * 0.5 - 2.2), 11, T + 0.4)); dot.renderOrder = 7; const dot2 = dot.clone(); dot2.position.copy(at(mk0 * (Lf * 0.5 - 2.2), 11, -T - 0.4));
      A.footIt = mkItem({ id: 'foot_' + A.a.id, type: 'probe', label: pl.label, short: pl.short, colour: '#E8EDF3', note: pl.note, src: pl.src, flags: ['illustrative'], list: false }, [body, face, dot, dot2].concat(face.userData.cable ? [face.userData.cable] : []), [body]); A.footIt.anchor = { p: at(0, pl.style === 'esp' ? 70 * Lf / 50 : 44, 0) };
      A.planeIt.anchor = A.footIt.anchor; A.dotCol = pl.dot || '#3DF29B'; A.dotLeft = (F.marker === 'u1') === !!A.a.inset.flip; addLabel(A.footIt, 1, pl.short, 'illustrative');
    }
    function buildNeedle(A) {
      const nd = A.a.needle, f = nd.from, t = nd.to && nd.to.under ? (A.under(nd.to.under) || [nd.to.under.u, 0]) : nd.to, L = Math.hypot(t[0] - f[0], t[1] - f[1]), d = [(t[0] - f[0]) / L, (t[1] - f[1]) / L], at = s => [f[0] + d[0] * s, f[1] + d[1] * s];
      let skinS = 0; for (let s = 0; s <= L; s += 0.2) { const p = at(s), v = A.skin(p[0]); if (v != null && p[1] >= v) { skinS = s; break; } }
      const hitS = name => { const S0 = CUT.planes[A.a.plane.data].structures.find(x => x.name === name); let best = null; if (!S0) return null;
        for (const l of S0.loops) { const pts = l.closed ? l.uv.concat([l.uv[0]]) : l.uv; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], ex = b[0] - a[0], ey = b[1] - a[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-9) continue; const s = ((a[0] - f[0]) * ey - (a[1] - f[1]) * ex) / den, w = ((a[0] - f[0]) * d[1] - (a[1] - f[1]) * d[0]) / den; if (w >= 0 && w <= 1 && s > skinS - 0.5 && s <= L + 3 && (best == null || s < best)) best = s; } } return best; };
      A.entry = at(skinS); A.dir0 = d; A.stops = []; A.lead = at(Math.max(0, skinS - (nd.lead || 14))); let prev = at(Math.max(0, skinS - (nd.lead || 14)));
      for (const sp of nd.stops) { let tip = prev; const a = sp.at;
        if (a === 'out') tip = at(Math.max(0, skinS - (nd.lead || 14))); else if (a === 'skin') tip = at(skinS + (sp.plus || 0)); else if (a === 'to') tip = t.slice(); else if (a && a.hit) { const s = hitS(a.hit); if (s == null) console.warn('[blockscene3d] needle does not cross', a.hit); tip = at((s == null ? skinS + (L - skinS) * (a.f || 0.5) : s) + (sp.plus || 0)); } else if (a && a.between) { const s0 = hitS(a.between[0]), s1 = hitS(a.between[1]); tip = s0 == null || s1 == null ? prev : at(s0 + (s1 - s0) * (a.f == null ? 0.5 : a.f)); } else if (a && a.under) tip = A.under(a.under) || prev; else if (a && a.uv) tip = a.uv.slice(); else if (a && a.f != null) tip = at(skinS + (L - skinS) * a.f);
        A.stops.push(Object.assign({}, sp, { tip })); prev = tip; }
      let deep = 0; for (const sp of A.stops) deep = Math.max(deep, Math.hypot(sp.tip[0] - A.entry[0], sp.tip[1] - A.entry[1]));
      if (nd.indent) { /* the needle's indentation: layer s in mm from the skin along the needle (given, or where it first crosses a cut structure) */
        const sOf = l => { if (l == null) return NaN; if (typeof l === 'number') return l; if (l.s != null) return +l.s; if (l.hit) { const h = hitS(l.hit); return h == null ? NaN : h - skinS + (l.plus || 0); } return NaN; };
        const lay = (nd.indent.layers || []).map(l => Object.assign({}, l, { s: sOf(l) })).filter(l => isFinite(l.s)), stop = sOf(nd.indent.stop);
        A.ind = { layers: indentLayers(lay), stop: isFinite(stop) ? stop : L - skinS, len: L - skinS, items: nd.indent.items || [], m3: null, nm: -1, slow: nd.indent.slow || IND.slow }; }   /* round 2: slow, per approach (opt-in) */
      const nr = nd.r || 0.8, bv = 4.4, Ln = Math.max(nd.length || 80, deep + (nd.clear || 24)), shaft = new THREE.CylinderGeometry(nr, nr, Ln, 12, 1); shaft.translate(0, Ln / 2 + bv, 0);
      const tipG = new THREE.ConeGeometry(nr, bv, 12); tipG.rotateX(Math.PI); tipG.translate(0, bv / 2, 0); { const p = tipG.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + nr * (1 - p.getY(i) / bv)); tipG.computeVertexNormals(); } /* bevel: the point lies to one side */
      const hubG = new THREE.CylinderGeometry(2.5, 1.5, 15, 16); hubG.translate(0, Ln + bv + 7.5, 0); const flG = new THREE.CylinderGeometry(3.5, 3.5, 1.8, 16); flG.translate(0, Ln + bv + 15.6, 0);
      const metal = new THREE.MeshStandardMaterial({ color: '#F5F8FB', roughness: 0.24, metalness: 0.6, emissive: new THREE.Color('#77828F') }), hubM = new THREE.MeshStandardMaterial({ color: nd.hub || '#7FD3FF', roughness: 0.45, emissive: new THREE.Color(nd.hub || '#7FD3FF').multiplyScalar(0.3) }), xr = basicM('#FFFFFF', G ? { transparent: true, opacity: 0.5, depthWrite: false, depthFunc: THREE.GreaterDepth } : { transparent: true, opacity: 0.42, depthTest: false, depthWrite: false }); /* guided tour: the ghost of the needle shows only where tissue hides it */
      const grp = new THREE.Group(), m1 = new THREE.Mesh(shaft, metal), m2 = new THREE.Mesh(tipG, metal), m3 = new THREE.Mesh(hubG, hubM), m4 = new THREE.Mesh(shaft, xr), m5 = new THREE.Mesh(tipG, xr), m6 = new THREE.Mesh(flG, hubM); m4.renderOrder = m5.renderOrder = 7; grp.add(m1, m2, m3, m4, m5, m6); root.add(grp);
      A.needleGrp = grp; A.needleLen = Ln; A.needleIt = mkItem({ id: nd.id, type: 'needle', label: nd.label, short: nd.short, colour: '#EEF3F8', note: nd.note, flags: ['illustrative'], list: false, labelSide: nd.labelSide }, [m1, m2, m3, m4, m5, m6], [m3, m1]); A.needleIt.anchor = { p: new THREE.Vector3() }; addLabel(A.needleIt, 1, nd.short, 'illustrative');
    }
    function poseNeedle(A, tip) {
      const e = A.entry, dx = tip[0] - e[0], dy = tip[1] - e[1], L = Math.hypot(dx, dy), d = L > 1.5 && (dx * A.dir0[0] + dy * A.dir0[1]) > 0 ? [dx / L, dy / L] : A.dir0;
      const back = A.U.clone().multiplyScalar(-d[0]).addScaledVector(A.W, -d[1]).normalize(), g = A.needleGrp; g.position.copy(A.pt(tip[0], tip[1], -A.k * 0.8)); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), back);
      A.needleIt.anchor.p.copy(g.position).addScaledVector(back, A.a.needle.labelAt || 30); A.shaft = d;
    }
    /* "what the probe sees": the same true cut, drawn flat, skin at the top */
    function buildInset(A) {
      const I = A.a.inset, W = I.win, sc = 360 / (W.u[1] - W.u[0]), H = (W.v[1] - W.v[0]) * sc, X = u => (I.flip ? W.u[1] - u : u - W.u[0]) * sc, Y = v => (v - W.v[0]) * sc, f1 = x => x.toFixed(1);
      A.X = X; A.Y = Y; A.sc = sc;
      const path = (pl, closed) => 'M' + pl.map(q => f1(X(q[0])) + ' ' + f1(Y(q[1]))).join('L') + (closed ? 'Z' : '');
      const pid = 'bsp' + Math.random().toString(36).slice(2, 8), PAT = { muscle: `<pattern id="${pid}muscle" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1.2 1.6h.1M4.6 0.9h.1M2.9 3.6h.1M6 3.2h.1M0.9 5.4h.1M4.2 5.9h.1" stroke="#FFE1D6" stroke-width="1.5" stroke-linecap="round" opacity=".5"/></pattern>`, bone: `<pattern id="${pid}bone" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 2q2-2 4 0t4 0M0 6q2 2 4 0t4 0M2 0v8M6 0v8" fill="none" stroke="#F6ECD3" stroke-width=".8" opacity=".55"/></pattern>`, fat: `<pattern id="${pid}fat" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M0 5q3-4 6 0t6 0M3 0q2 3 0 5M9 5q2 3 0 5" fill="none" stroke="#F8EFD2" stroke-width=".8" opacity=".6"/></pattern>` };
      let h = `<defs>${PAT.muscle}${PAT.bone}${PAT.fat}</defs><rect width="360" height="${f1(H)}" fill="#05070D"/>`;
      for (const sh of A.shapes.slice().sort((a, b) => a.layer - b.layer)) { if (sh.inset === false) continue;
        if (sh.polys && sh.polys.length && !sh.discs) { const d = sh.polys.map(p => path(p, true)).join(''); h += `<path d="${d}" fill="${esc(sh.fill2 || sh.colour)}" stroke="rgba(0,0,0,.55)" stroke-width="${sh.tissue === 'deep' || sh.tissue === 'fat' ? 0 : 0.7}"/>`; if (PAT[sh.tissue]) h += `<path d="${d}" fill="url(#${pid}${sh.tissue})"/>`; for (const o of sh.over || []) if (o.polys.length) h += `<path d="${o.polys.map(p => path(p, true)).join('')}" fill="${esc(o.colour)}"/>`; }
        if (sh.lines && sh.lines.length) h += `<path d="${sh.lines.map(p => path(p, false)).join('')}" fill="none" stroke="${esc(sh.colour)}" stroke-width="${f1(Math.max(1.7, (sh.w || 0.9) * sc))}" stroke-linecap="round" stroke-linejoin="round"${sh.key === A.sec.sheet ? ' class="fi"' : ''}/>`;
        for (const d of sh.d2 || []) { const cx = f1(X(d.c[0])), cy = f1(Y(d.c[1])), rx = Math.max(2.8, d.rx * sc), ry = Math.max(2.4, d.ry * sc), rot = ` transform="rotate(${f1((I.flip ? -1 : 1) * d.ang * 180 / Math.PI)} ${cx} ${cy})"`; h += `<g data-b="${esc(sh.key)}"><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}"${rot} fill="${esc(sh.colour)}" stroke="#05070D" stroke-width="1"/>` + (d.in ? `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx * d.in)}" ry="${f1(ry * d.in)}" fill="${esc(sh.colour2)}"/>` : `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}"${rot} fill="none" stroke="${esc(sh.colour2)}" stroke-width="1.1" stroke-dasharray="1.6 1.4"/>`) + '</g>'; } }
      h += `<circle cx="${A.dotLeft ? 9 : 351}" cy="9" r="4.2" fill="${esc(A.dotCol || '#3DF29B')}" stroke="#05070D" stroke-width="1"><title>Probe marker side</title></circle>`;
      h += '<g class="dyn"></g>';
      for (const l of I.labels || []) { const x = X(l.at[0]), y = Y(l.at[1]); if (l.to) h += `<line${l.b ? ` data-b="${esc(l.b)}"` : ''} x1="${f1(x)}" y1="${f1(y - 3)}" x2="${f1(X(l.to[0]))}" y2="${f1(Y(l.to[1]))}" stroke="rgba(255,255,255,.75)" stroke-width="1"/>`; h += `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${l.a || 'middle'}"${l.sm ? ' class="sm"' : ''}${l.b ? ` data-b="${esc(l.b)}"` : ''}>${esc(l.t)}</text>`; }
      h += `<text class="ed" x="5" y="${f1(H - 6)}">${esc(I.left)}</text><text class="ed" x="355" y="${f1(H - 6)}" text-anchor="end">${esc(I.right)}</text><text class="ed" x="180" y="11" text-anchor="middle">${esc(I.top || 'SKIN')}</text>`;
      const fig = mk('figure', 'bs3d-inset'); fig.hidden = true; fig.setAttribute('aria-label', I.title);
      fig.innerHTML = `<figcaption>${esc(I.title)} <span class="bs3d-tag ill">illustrative</span><small>${esc(I.sub)}</small></figcaption><svg viewBox="0 0 360 ${f1(H)}" role="img" aria-label="${esc(I.aria || I.title)}">${h}</svg><p class="bs3d-ncap" aria-live="polite"></p>`;
      A.fig = fig; A.dyn = fig.querySelector('.dyn'); A.ncap = fig.querySelector('.bs3d-ncap'); A.fiPath = fig.querySelector('path.fi');
      /* the cut face of the local anaesthetic and of the lifted sheet, redrawn as the amount changes */
      const lm = new THREE.Mesh(new THREE.BufferGeometry(), capMat({ colour: B.laColour || '#8AE234', glow: 0.3 })); lm.renderOrder = 1;
      if (G) { lm.material.transparent = true; lm.material.opacity = G.lensOpacity || 0.6; lm.material.depthWrite = false; lm.renderOrder = 3; const rim = new THREE.Mesh(new THREE.BufferGeometry(), basicM(B.laColour || '#8AE234', { transparent: true, opacity: 0.32, depthWrite: false })); rim.renderOrder = 3; root.add(rim); A.lensRim = rim; } A.lensIt = mkItem({ id: 'cut:' + A.a.id + ':la', type: 'la', label: 'Local anaesthetic (cut face)', short: 'Local anaesthetic', colour: B.laColour || '#8AE234', note: A.a.spread.note, flags: ['illustrative'], list: false }, [lm], []); A.lensIt.anchor = { p: new THREE.Vector3() }; addLabel(A.lensIt, 1, 'Local anaesthetic', 'illustrative');
      if (B.dcia && B.dcia.ap === A.a.id) { const D = B.dcia, c = A.uv(V3(D.p)); if (D.clear != null) { const sv = A.sheetV(c[0]); if (sv != null) c[1] = sv - (D.r || 2.6) - D.clear; } const pts = circle([0, 0], D.r || 2.6, 40).map(q => A.pt(c[0] + q[0], c[1] + q[1], -A.k * 0.6)); pts.push(pts[0].clone());
        const g = tubeGeometry(dashedLines(pts, 1.5, 1.1), 0.34, 0, 6), mesh = new THREE.Mesh(g, basicM(D.colour || '#7CF2E2')); mesh.renderOrder = 6; const ring = new THREE.Group(); ring.add(mesh); root.add(ring);
        A.dcia = { c, ring, it: mkItem({ id: D.id, type: 'schematic', label: D.label, short: D.short, colour: D.colour || '#7CF2E2', note: D.note, citation: D.citation, flags: ['described'], list: false }, [mesh], [mesh]) }; A.dcia.it.anchor = { p: A.pt(c[0], c[1], -A.k * 0.6) }; A.dcia.base = A.dcia.it.anchor.p.clone(); addLabel(A.dcia.it, 1, D.short, 'schematic'); }
    }
    function drawDyn(A) {
      const s = an.la, show = spreadOn() && s > 0.001, f1 = x => x.toFixed(1), X = A.X, Y = A.Y; let h = '', lens = [];
      /* lifted sheet line and the lens beneath it */
      const lifted = A.sheetLines.map(l => l.map((q, i) => { const p = l[Math.max(0, i - 1)], r = l[Math.min(l.length - 1, i + 1)]; let nx = -(r[1] - p[1]), ny = r[0] - p[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; if (ny > 0) { nx = -nx; ny = -ny; } const k = show ? lift(A, A.pt(q[0], q[1]), s) : 0; return [q[0] + nx * k, q[1] + ny * k, k]; }));
      if (A.fiPath) A.fiPath.setAttribute('d', lifted.map(l => 'M' + l.map(q => f1(X(q[0])) + ' ' + f1(Y(q[1]))).join('L')).join(''));
      if (G || A.ind) pushCaps(A);
      if (show) for (let li = 0; li < lifted.length; li++) { const l = lifted[li], o = A.sheetLines[li]; let run = []; const flush = () => { if (run.length > 1) lens.push(run.map(i => [l[i][0], l[i][1]]).concat(run.slice().reverse().map(i => [o[i][0], A.sheetFloor[li][i] + (G ? G.lensFloor || 0 : 0) + pushAt(A, o[i][0], o[i][1])]))); run = []; }; for (let i = 0; i < l.length; i++) { if (l[i][2] > 0.05) run.push(i); else flush(); } flush(); }
      for (const p of lens) h += `<path d="M${p.map(q => f1(X(q[0])) + ' ' + f1(Y(q[1]))).join('L')}Z" fill="${esc(B.laColour || '#8AE234')}" fill-opacity="${G ? (G.lensOpacity || 0.6) : 0.92}"/>`;
      if (A.sheetShape && A.sheetShape.it) { const sm = A.sheetShape.it.meshes[0]; sm.geometry.dispose(); sm.geometry = shapeGeo(bandPolys(lifted.map(l => l.map(q => [q[0], q[1]])), A.sheetShape.w || 0.9), A, A.off(A.sheetShape.layer)); }
      const g = shapeGeo(lens, A, -A.k * 0.27), lm = A.lensIt.meshes[0]; lm.geometry.dispose(); lm.geometry = g;
      if (A.lensRim) { const r = A.lensRim; r.geometry.dispose(); r.geometry = shapeGeo(bandPolys(lens.map(p => p.concat([p[0]])), 1.1), A, -A.k * 0.29); r.visible = lm.visible; } /* a soft rim: the fluid has no hard edge */ if (lens.length) { const c = lens[0][Math.floor(lens[0].length / 4)]; A.lensIt.anchor.p.copy(A.pt(c[0], c[1], -A.k)); }
      if (A.dcia) { const k = show ? lift(A, A.pt(A.dcia.c[0], A.dcia.c[1] + (B.dcia.r || 2.6) + (B.dcia.clear || 0)), s) : 0, c = A.dcia.c; A.dcia.ring.position.copy(A.W).multiplyScalar(-k); A.dcia.it.anchor.p.copy(A.dcia.base).addScaledVector(A.W, -k); if (!A.dcia.it.hidden) h += `<circle cx="${f1(X(c[0]))}" cy="${f1(Y(c[1] - k))}" r="${f1(Math.max(4, (B.dcia.r || 2.6) * A.sc))}" fill="none" stroke="${esc(B.dcia.colour || '#7CF2E2')}" stroke-width="1.6" stroke-dasharray="3 2.4"/>`; }
      if (st.needle >= 0 && an.tip) { const d = A.shaft || A.dir0, a = [an.tip[0] - d[0] * 200, an.tip[1] - d[1] * 200]; h += `<line x1="${f1(X(a[0]))}" y1="${f1(Y(a[1]))}" x2="${f1(X(an.tip[0]))}" y2="${f1(Y(an.tip[1]))}" stroke="#05070D" stroke-width="4.6" stroke-linecap="round"/><line x1="${f1(X(a[0]))}" y1="${f1(Y(a[1]))}" x2="${f1(X(an.tip[0]))}" y2="${f1(Y(an.tip[1]))}" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f1(X(an.tip[0]))}" cy="${f1(Y(an.tip[1]))}" r="2.6" fill="#fff" stroke="#05070D" stroke-width="1"/>`; }
      A.dyn.innerHTML = h; A.lensIt.hidden = !(st.cut && show && lens.length); lm.visible = !A.lensIt.hidden; if (A.lensRim) A.lensRim.visible = lm.visible; LA.hidden = !show; LA.meshes[0].visible = show && visibleItem(LA);
    }

    /* guided tour only: the planned needle path on the cut face (dashed, illustrative) */
    function buildTraj(A) {
      if (!A.stops.length) return; const t = A.stops.find(x => x.at === 'to') || A.stops[A.stops.length - 1], e = A.entry, n = -A.k * 0.7;
      const g = tubeGeometry(dashedLines([A.pt(e[0], e[1], n), A.pt(t.tip[0], t.tip[1], n)], 1.6, 1.2), 0.22, 0, 6), m = new THREE.Mesh(g, basicM('#FFFFFF', { transparent: true, opacity: 0.8, depthTest: false, depthWrite: false })); m.renderOrder = 6;
      A.trajIt = mkItem({ id: 'traj_' + A.a.id, type: 'needle', label: 'Needle path in the probe plane (illustrative)', short: 'Needle path', colour: '#FFFFFF', note: 'The straight line the needle follows in the plane of the probe, from the skin to the tip.', flags: ['illustrative'], list: false }, [m], []);
    }
    /* guided tour only: how far the pleura (and what lies on it) is pushed forward at a point of the cut, in mm; the same ellipsoid as the shader */
    function pushAt(A, u, v) {
      const P = TW.push.v; if (!G || P <= 0) return 0; const sp = A.a.spread, sv = A.sheetV(u); if (sv == null) return 0; const g = Math.max(0, Math.min(1, v - sv + (G.pushGate || 3.5))); if (g <= 0) return 0;
      const p = A.pt(u, v), c = sp.centre, e = ((p.x - c[0]) / sp.r[0]) ** 2 + ((p.y - c[1]) / sp.r[1]) ** 2 + ((p.z - c[2] + TW.ld.v) / (sp.r[2] * TW.lz.v)) ** 2;
      return (G.pushMm || 2.5) * g * Math.max(0, 1 - e / (P * P)) * Math.min(1, P);
    }
    function pushCaps(A) {
      const F = A.ind ? A.indF : null, key = TW.push.v + '|' + TW.lz.v + '|' + TW.ld.v + '|' + (A.indKey || ''); if ((!G && !A.ind) || A.pushKey === key) return; A.pushKey = key;
      const sd = A.dir0, e = A.entry, D3 = A.U.clone().multiplyScalar(sd[0]).addScaledVector(A.W, sd[1]), R = IND.reach, s1 = A.ind ? A.ind.len + 6 : 0;
      for (const sh of A.shapes) { const push = !!(G && (G.push || []).includes(sh.key)); if (!sh.it || (!push && (!A.ind || sh.tissue === 'bone' || sh.rigid)) || sh.key === A.sec.sheet) continue; /* bone and rigid faces are not indented */
        for (const m of sh.it.meshes) { const pa = m.geometry.attributes.position, q = new THREE.Vector3();
          if (!m.userData.p0) { m.userData.p0 = pa.array.slice(); const uv = new Float32Array(pa.count * 2), near = []; for (let i = 0; i < pa.count; i++) { const w = A.uv(q.fromBufferAttribute(pa, i)); uv[i * 2] = w[0]; uv[i * 2 + 1] = w[1]; if (A.ind) { const du = w[0] - e[0], dv = w[1] - e[1], al = du * sd[0] + dv * sd[1]; if (al > -R && al < s1 && Math.abs(du * sd[1] - dv * sd[0]) < R) near.push(i); } } m.userData.uv0 = uv; m.userData.near = near; }
          const p0 = m.userData.p0, uv = m.userData.uv0, a = pa.array, list = push ? null : m.userData.near; if (list && !list.length) continue;
          const n = list ? list.length : pa.count;
          for (let j = 0; j < n; j++) { const i = list ? list[j] : j, u = uv[i * 2], v = uv[i * 2 + 1], d = push ? pushAt(A, u, v) : 0; let k = 0; if (F) { const du = u - e[0], dv = v - e[1]; k = indentAt(F, du * sd[0] + dv * sd[1], Math.abs(du * sd[1] - dv * sd[0])); }
            a[i * 3] = p0[i * 3] + A.W.x * d + D3.x * k; a[i * 3 + 1] = p0[i * 3 + 1] + A.W.y * d + D3.y * k; a[i * 3 + 2] = p0[i * 3 + 2] + A.W.z * d + D3.z * k; }
          pa.needsUpdate = true; if (push) m.geometry.computeBoundingSphere(); } }
    }

    /* ---- set-up ---- */
    for (const a of B.approaches) {
      const P = CUT.planes[a.plane.data], O = V3(P.origin), N = V3(P.normal), U = V3(P.u), W = V3(P.v), k = a.plane.keep || 1;
      const A = AP[a.id] = { a, O, N, U, W, k, pt: (u, v, n = 0) => O.clone().addScaledVector(U, u).addScaledVector(W, v).addScaledVector(N, n), uv: p => { const d = p.clone().sub(O); return [d.dot(U), d.dot(W), d.dot(N)]; }, side: p => k * (p.clone().sub(O).dot(N)) };
      A.clip = new THREE.Plane(m2w([N.x * k, N.y * k, N.z * k]).normalize(), -k * N.dot(O)); A.clipArr = [A.clip]; A.c0 = A.clip.constant;
      A.segs = SKI ? sectionSegs(SKI.meshes[0].geometry, A) : []; A.skin = u => profile(A.segs, u, false);
      buildCaps(A, P); buildPlane(A); buildNeedle(A); buildInset(A); if (G) buildTraj(A);
    }
    /* guided tour only: callouts on the model (gold: where the tip should be; red: a warning), named per step in block.guide.marks */
    const MK = {}, PW = [];
    for (const id in (G && G.marks) || {}) { const m = G.marks[id], A = AP[m.ap || st.ap] || AP[st.ap], p = m.p ? V3(m.p) : A.pt(m.uv[0], m.uv[1], -A.k * 1.1), col = m.kind === 'warn' ? '#FF6B5E' : '#F6C445';
      const ring = new THREE.Mesh(new THREE.TorusGeometry(m.r || 2.0, 0.3, 8, 36), basicM(col, { transparent: true, opacity: 0.95, depthTest: false, depthWrite: false })); ring.position.copy(p); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), A.N.clone().normalize()); ring.renderOrder = 9;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), basicM(col, { depthTest: false, depthWrite: false, transparent: true })); dot.position.copy(p); dot.renderOrder = 9;
      const it = mkItem({ id, type: 'marker', label: m.text, short: m.text, colour: col, note: m.note || m.text, citation: m.citation, flags: ['illustrative'], list: false }, [ring, dot], [ring]); it.anchor = { p: p.clone() }; it.mark = m;
      const L = addLabel(it, m.pri || 1, m.text, m.tag || (m.kind === 'warn' ? 'warning' : 'end point')); L.el.classList.add(m.kind === 'warn' ? 'warn' : 'gold'); MK[id] = it; }
    /* the scan plane's own words (opt-in: approach.plane.words), shown while the beam is drawn */
    for (const a of B.approaches) for (const w of (a.plane.words || [])) { const A = AP[a.id], it = mkItem({ id: 'pw_' + a.id + '_' + w.t, type: 'probe', label: w.t, short: w.t, colour: a.plane.colour || '#5CD6FF', note: a.plane.note, flags: ['illustrative'], list: false, labelStyle: 'on' }, [], []); it.anchor = { p: A.pt(w.uv[0], w.uv[1], -A.k * 0.6) }; it.pw = { ap: a.id }; const L = addLabel(it, 1, w.t); L.el.classList.add('pw'); PW.push(it); }
    const PUSH = items.filter(it => it.s && it.s.push);
    /* the local anaesthetic: the sheet's own surface inside an outline, under the lifted sheet */
    const laM = sheetMat({ colour: B.laColour || '#8AE234', opacity: B.laOpacity || 0.82 }, true), laMesh = new THREE.Mesh(FAS.meshes[0].geometry, laM); laMesh.renderOrder = 2;
    const LA = mkItem({ id: 'la', type: 'la', label: 'Local anaesthetic (illustrative)', short: 'Local anaesthetic', colour: B.laColour || '#8AE234', note: '', flags: ['illustrative'], list: false, noClip: false }, [laMesh], []); LA.anchor = { p: new THREE.Vector3() }; addLabel(LA, 1, 'Local anaesthetic', 'illustrative');
    /* dashed arrows for spread that the sources leave unsettled */
    for (const ar of B.arrows || []) { const pts = ar.points.map(V3), g = tubeGeometry(dashedLines(pts, ar.dash || 4, ar.gap || 3), ar.radius || 0.8, 0, 8), mesh = new THREE.Mesh(g, basicM(ar.colour || '#8AE234')); mesh.renderOrder = 6;
      const a = pts[pts.length - 2], b = pts[pts.length - 1], head = new THREE.Mesh(new THREE.ConeGeometry(2.4, 6.5, 14), basicM(ar.colour || '#8AE234')); head.position.copy(b); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); head.renderOrder = 6; root.add(head);
      const it = mkItem({ id: ar.id, type: 'la', label: ar.label, short: ar.short, colour: ar.colour || '#8AE234', note: ar.note, citation: ar.citation, flags: ['illustrative'], list: false, ap: ar.ap }, [mesh, head], [mesh]); it.anchor = { p: ar.anchorAt != null && pts[ar.anchorAt] ? pts[ar.anchorAt].clone() : b.clone().addScaledVector(b.clone().sub(a).normalize(), 5) }; it.arrow = ar; /* anchorAt (opt-in): label point on the arrow itself */ addLabel(it, ar.prelabel || 1, ar.short, 'illustrative'); }

    /* clipping sets: an item's own straight display cut (planeClip) alone, or with the probe-plane cut of each approach */
    const NOCLIP = { '': null }; for (const id in AP) NOCLIP[id] = AP[id].clipArr;
    for (const it of items) { const c = it.s && it.s.planeClip; if (!c) continue; const base = []; if (c.zMin != null) base.push(new THREE.Plane(m2w([0, 0, 1]), -c.zMin)); if (c.zMax != null) base.push(new THREE.Plane(m2w([0, 0, -1]), c.zMax)); it.clipSets = { '': base }; for (const id in AP) it.clipSets[id] = base.concat(AP[id].clipArr); }
    /* the free edge of the sheet, so its extent can be seen */
    if (FAS && B.sheetEdge !== false) { const g = FAS.meshes[0].geometry, ix = g.index.array, P = g.attributes.position.array, cnt = new Map(), key = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a; for (let t = 0; t < ix.length; t += 3) for (const [a, b] of [[ix[t], ix[t + 1]], [ix[t + 1], ix[t + 2]], [ix[t + 2], ix[t]]]) { const k = key(a, b); cnt.set(k, (cnt.get(k) || 0) + 1); }
      const E = []; for (const [k, n] of cnt) { if (n !== 1) continue; const a = Math.floor(k / 1e6), b = k % 1e6; E.push(P[a * 3], P[a * 3 + 1], P[a * 3 + 2], P[b * 3], P[b * 3 + 1], P[b * 3 + 2]); }
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(E, 3)); eg.computeBoundingBox(); eg.computeBoundingSphere(); const ls = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: FAS.s.edgeColour || '#DDF1FF', transparent: true, opacity: 0.55 })); ls.renderOrder = 3; ls.userData.item = FAS; root.add(ls); FAS.meshes.push(ls); FAS.edge = ls; }

    /* ---- stage furniture ---- */
    const note = mk('p', 'bs3d-note', `<b>${esc(B.note || '')}</b>`); note.hidden = !B.note; stage.appendChild(note); stage.classList.add('blk');
    const iso = mk('p', 'bs3d-iso'); iso.hidden = true; stage.appendChild(iso);
    const edges = {}; for (const e of ['t', 'b', 'l', 'r']) { edges[e] = mk('span', 'bs3d-edge ' + e); edges[e].setAttribute('aria-hidden', 'true'); stage.appendChild(edges[e]); }
    const DIRS = [[[0, 0, 1], 'HEAD'], [[0, 0, -1], 'FEET'], [[-1, 0, 0], "PATIENT'S RIGHT"], [[1, 0, 0], "PATIENT'S LEFT"], [[0, -1, 0], 'FRONT'], [[0, 1, 0], 'BACK']].map(([d, t]) => [m2w(d), t]);
    function edgeWords() {
      const R = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), Up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), want = { t: Up, b: Up.clone().negate(), r: R, l: R.clone().negate() }; let key = '';
      const txt = {}; for (const e in want) { let best = '', bd = 0.8; for (const [d, t] of DIRS) { const x = d.dot(want[e]); if (x > bd) { bd = x; best = t; } } txt[e] = best; key += best + '|'; }
      if (key === edgeKey) return; edgeKey = key; for (const e in txt) edges[e].textContent = txt[e];
    }

    /* ---- state ---- */
    const whenOk = w => { const [k, ap] = w.split(':'); const v = k === 'needle' ? st.needle >= 0 : !!st[k]; return v && (!ap || ap === st.ap); };
    const curStop = () => { const A = AP[st.ap]; return st.needle >= 0 ? A.stops[Math.min(st.needle, A.stops.length - 1)] : null; };
    function unfade() { for (const [M, o] of faded) { M.opacity = o.o; M.transparent = o.t; M.depthWrite = o.d; M.needsUpdate = true; } for (const [m, r] of fadedRO) m.renderOrder = r; faded.clear(); fadedRO.clear(); }
    function fadeOf(it) {
      const K = st.keep || (st.iso && B.isoKeep) || null; if (K && K[it.id] != null && !(st.isoSet && st.isoSet.has(it))) return K[it.id];
      if (st.iso) { if (st.isoSet.has(it) || it.own || it.type === 'bone' || it.type === 'skin' || it.type === 'landmark' || it.role === 'ghost') return 1; return it.type === 'muscle' ? (B.isoMuscle || 0.1) : (B.isoOther || 0.14); }
      if (st.ghost && st.ghost.includes(it.id)) return B.isoMuscle || 0.1; return 1;
    }
    function fade() { if (!st.iso && !st.ghost && !st.keep) return; for (const it of items) { const f = fadeOf(it); if (f >= 1) continue; for (const m of it.meshes) { const M = m.material; if (!M || M.visible === false || faded.has(M)) continue; faded.set(M, { o: M.opacity, t: M.transparent, d: M.depthWrite }); M.opacity *= f; M.transparent = true; M.depthWrite = false; M.needsUpdate = true; fadedRO.set(m, m.renderOrder); m.renderOrder = Math.max(m.renderOrder, 1); } } }
    const spreadOn = () => st.spread && !(st.iso && !st.vis); /* one nerve at a time: the nerve alone */
    const m2n = a => new THREE.Vector3(a[0], a[1], a[2]).normalize();
    function movePeel(on, instant) { st.peel = !!on; const v = on ? 1 : 0; if (instant || RM) { an.pk = an.pTo = v; an.pdur = 0; } else { an.pFrom = an.pk; an.pTo = v; an.p0 = performance.now(); an.pdur = 900; } }
    function setUniforms() {
      const A = AP[st.ap], sp = A.a.spread, s = spreadOn() ? an.la : 0, c0 = sp.from, c1 = sp.centre, k = Math.max(0, Math.min(1, s));
      for (const [M, h, o] of [[FAS.meshes[0].material, sp.h, 0], [laM, sp.h * 0.9, -0.12]]) { const U = M.userData.U; U.uLa.value.set(c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k - TW.ld.v, s); U.uLr.value.set(sp.r[0], sp.r[1], sp.r[2] * TW.lz.v); U.uLh.value = h; U.uLo.value = o; }
      if (G) for (const it of PUSH) for (const m of it.meshes) { const U = m.material && m.material.userData && m.material.userData.U; if (!U || !U.uLa) continue; U.uLa.value.set(sp.centre[0], sp.centre[1], sp.centre[2] - TW.ld.v, TW.push.v); U.uLr.value.set(sp.r[0], sp.r[1], sp.r[2] * TW.lz.v); U.uLh.value = -(G.pushMm || 2.5); U.uLo.value = 0; }
      { const FU = FAS.meshes[0].material.userData.U, pe = B.peel; FU.uVeil.value = s > 0 ? 1 : 0; if (pe) { const n = m2n(pe.n); FU.uPa.value.set(n.x, n.y, n.z, -n.dot(V3(pe.p))); const u = m2n(pe.up); FU.uPb.value.set(u.x, u.y, u.z, pe.r || 24); FU.uPk.value = an.pk; } if (FAS.edge) FAS.edge.material.opacity = an.pk > 0.01 ? 0 : 0.55; }
      if (SKI) SKI.meshes[0].material.userData.U.uSk.value = st.skin != null ? st.skin : (st.cut ? (B.skinCut || 0.3) : (SKI.s.opacity || 0.2));
    }
    function sync() {
      const A = AP[st.ap]; unfade(); if (st.needle >= 0) st.plane = true; if (st.cut) st.plane = true;
      st.isoSet = new Set(); if (st.iso) for (const id of [].concat(st.iso)) { const it = byId[id]; if (!it) continue; st.isoSet.add(it); for (const x of items) if (x.s && x.s.parent === id) st.isoSet.add(x); }
      for (const it of items) { if (it.own) continue; const s = it.s || {}; let h = false; if (st.vis) h = !st.vis.has(it.id); else if (s.tourOnly) h = true; if (!h && s.when) h = !whenOk(s.when); it.hidden = h; }
      if (G && gt.active && st.cut) { const uh = (gt.i >= 0 && GS[gt.i].unhide) || []; for (const id of G.cutHide || []) { const it = byId[id]; if (it && !uh.includes(id)) it.hidden = true; } }   /* round 2: a step may unhide one (opt-in) */ /* guided tour: what lies beyond the open cut and only confuses it (the far wall of the pleura) */
      for (const id in MK) { const it = MK[id], m = it.mark; it.hidden = !(G && gt.active && (gt.marks || []).includes(id) && (m.ap || st.ap) === st.ap && (m.cut == null || !!m.cut === !!st.cut)); }
      for (const it of PW) it.hidden = !(it.pw.ap === st.ap && st.plane && !st.cut && st.beam !== false);
      for (const id in AP) AP[id].clip.constant = AP[id].c0 + (G && id === st.ap && st.cut ? (1 - TW.cs.v) * (G.sweep || 70) : 0);
      for (const id in AP) { const X = AP[id], cur = id === st.ap; X.planeIt.hidden = !(cur && st.plane && !st.cut) || st.beam === false; if (X.trajIt) X.trajIt.hidden = !(cur && st.cut && st.traj && gt.active && TW.cs.v >= 0.9); X.footIt.hidden = !(cur && st.plane); X.needleIt.hidden = !(cur && st.needle >= 0); for (const c of X.caps) c.hidden = !(cur && st.cut) || (cur && TW.cs.v < 0.9) || !!(c.base && (c.base.hidden || !visibleItem(c.base))); if (!cur) X.lensIt.hidden = true; if (X.dcia) X.dcia.it.hidden = !(cur && st.plane) || !!(st.vis && !st.vis.has(X.dcia.it.id)); X.fig.hidden = !(cur && st.plane) || (gt.active && !st.gInset); if (G && cur) { const inL = !X.fig.hidden && X.fig.parentNode === stage; if (stage.classList.contains('insetL') !== inL) { stage.classList.toggle('insetL', inL); koKey = ''; } }   /* round 2: with the inset open in the stage the notices move to the left (guide scenes) */ }
      LA.s.note = A.a.spread.note; LA.s.citation = A.a.spread.citation; const lp = A.a.spread.label || A.a.spread.centre; LA.anchor.p.copy(nearestVertex(FAS.meshes[0].geometry, V3(lp)).p);
      for (const it of items) if (it.arrow) { if (st.arrows) { it.hidden = !(st.arrows.has(it.id) && spreadOn() && it.arrow.ap === st.ap); for (const m of it.meshes) { m.material.depthTest = !(st.cut || it.arrow.xray); m.renderOrder = st.cut || it.arrow.xray ? 8 : 6; } } else it.hidden = !(st.arrow && spreadOn() && !st.cut && it.arrow.ap === st.ap && (!st.vis || st.tourArrow)); }
      for (const it of items) { if (it.noClip && !it.clipSets) continue; const cs = it.clipSets || NOCLIP, want = it.noClip ? cs[''] : cs[st.cut ? st.ap : '']; for (const m of it.meshes) { const M = m.material; if (M && (M.clippingPlanes || null) !== want) { M.clippingPlanes = want; M.needsUpdate = true; } } }
      setUniforms(); applyVis(); fade();
      const stp = curStop(); for (const id in AP) AP[id].ncap.innerHTML = id === st.ap && stp ? `<b>${st.needle + 1} of ${A.stops.length}</b> ${esc(stp.cap)}` : esc(AP[id].a.inset.idle || '');
      iso.hidden = !st.iso || !!st.vis; if (st.iso) { const it = byId[[].concat(st.iso)[0]]; iso.textContent = it ? ((it.s && it.s.wide) || it.label) : ''; }
      A.fig.querySelectorAll('[data-b]').forEach(e => { const b = byId[e.getAttribute('data-b')]; e.style.display = b && (b.hidden || !visibleItem(b)) ? 'none' : ''; });
      if (UI.sync) UI.sync(); drawDyn(A); placeInset(); lastCam = '';
    }
    function placeInset() { if (G && gt.active && gt.o) { st.labs = narrowNow() ? gt.o.labsN : gt.o.labs; } if (G) gPlace(); const narrow = stage.clientWidth < 560; for (const id in AP) { const f = AP[id].fig, want = narrow ? 'out' : 'in'; if (f.dataset.w === want) continue; f.dataset.w = want; if (narrow) (el.querySelector('.bs3d-tour') || el.querySelector('.bs3d-gout') || stage).insertAdjacentElement('afterend', f); else stage.appendChild(f); } koKey = ''; }
    let KO = [], koKey = '';
    /* guided tour only: labels keep clear of the needle tip and the last centimetre of the shaft in the cut, so the tip is never hidden */
    function needleKO() {
      if (!G || !st.cut || !(st.needle >= 0) || !an.tip) return []; const A = AP[st.ap], d = A.shaft || A.dir0, w = stage.clientWidth, h = stage.clientHeight, out = []; root.updateMatrixWorld();
      const back = A.entry ? Math.hypot(an.tip[0] - A.entry[0], an.tip[1] - A.entry[1]) + 8 : 12, pts = [[0, 20], [4, 13], [8, 12], [12, 11]]; for (let mm = 17; mm <= back; mm += 5) pts.push([mm, 9]);   /* round 2: the whole shaft in the cut, not only the tip */
      for (const [mm, r] of pts) { const v = root.localToWorld(A.pt(an.tip[0] - d[0] * mm, an.tip[1] - d[1] * mm, -A.k * 0.7).clone()).project(camera); if (v.z > 1) continue; const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; out.push({ x: x - r, y: y - r, w: 2 * r, h: 2 * r }); }
      return out;
    }
    function keepOut() { return keepOut0().concat(needleKO()); }
    function keepOut0() { const w = stage.clientWidth, h = stage.clientHeight, key = w + 'x' + h + st.ap + (st.plane ? 1 : 0) + (st.iso ? 1 : 0) + edgeKey + '|' + gt.rev + (gt.active ? 'g' : '') + (st.gInset ? 'i' : '') + (LP.on ? 'L' + LP.x + ',' + LP.y + ',' + LP.sz : ''); if (key === koKey) return KO.slice(); koKey = key; KO = [];
      const sr = stage.getBoundingClientRect(), add = e => { if (!e || e.hidden || !e.offsetWidth) return; const r = e.getBoundingClientRect(); KO.push({ x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }); };
      add(note); add(iso); const f = AP[st.ap].fig; if (f.parentNode === stage) add(f); edges.r.style.display = f.parentNode === stage && !f.hidden ? 'none' : ''; for (const e in edges) add(edges[e]); KO.push({ x: 0, y: h - 86, w: 86, h: 86 });
      if (G && gt.active && UI.g) { add(UI.g.ph.parentNode === stage ? UI.g.ph : null); add(UI.g.cd.parentNode === stage ? UI.g.cd : null); }
      if (G) { stage.querySelectorAll('.bs3d-badge span').forEach(add); add(stage.querySelector('.bs3d-hint')); }   /* round 2: outside the tour too (guide scenes) */
      if (LP.on) KO.push({ x: LP.x - 4, y: LP.y - 4, w: LP.sz + 8, h: LP.sz + 30 });
      return KO.slice(); }
    function moveTip(tip, instant, ms) { const A = AP[st.ap]; if (instant || RM || !an.tip) { an.tip = tip.slice(); an.to = null; poseNeedle(A, an.tip); } else { an.from = an.tip.slice(); an.to = tip.slice(); an.t0 = an.last = performance.now(); an.q = 0; an.dur = ms || Math.max(350, Math.min(1100, Math.hypot(tip[0] - an.tip[0], tip[1] - an.tip[1]) * 38)); } }   /* round 2: a stop may set its own advance time (ms), opt-in */
    /* ---- the needle's indentation (opt-in per approach: needle.indent) ---- */
    const sAlong = (A, p) => (p[0] - A.entry[0]) * A.dir0[0] + (p[1] - A.entry[1]) * A.dir0[1];
    function ind3Prep(A) {
      const nm = items.reduce((c, it) => c + it.meshes.length, 0); if (A.ind.m3 && A.ind.nm === nm) return A.ind.m3; if (A.ind.m3) ind3Apply(A, null);
      const R = IND.reach, e = A.entry, d = A.dir0, E3 = A.pt(e[0], e[1]), D3 = A.U.clone().multiplyScalar(d[0]).addScaledVector(A.W, d[1]).normalize(), s1 = A.ind.len + 6, seg = new THREE.Line3(E3, E3.clone().addScaledVector(D3, s1)), cl = new THREE.Vector3(), t = new THREE.Vector3(), out = [], ids = new Set(A.ind.items);
      for (const it of items) { if (it.own || !(it.type === 'skin' || it.type === 'muscle' || ids.has(it.id))) continue;
        for (const m of it.meshes) { const g = m.geometry; if (!g || !g.attributes || !g.attributes.position || m.isLineSegments || m.isLine || out.some(o => o.g === g)) continue; if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere; seg.closestPointToPoint(bs.center, true, cl); if (cl.distanceTo(bs.center) > bs.radius + R) continue;
          const a = g.attributes.position.array, ix = []; for (let i = 0, n = a.length / 3; i < n; i++) { t.set(a[i * 3] - E3.x, a[i * 3 + 1] - E3.y, a[i * 3 + 2] - E3.z); const al = t.dot(D3); if (al > -R && al < s1 && t.lengthSq() - al * al < R * R) ix.push(i); }
          if (ix.length) { const base = new Float32Array(ix.length * 3); ix.forEach((i, k) => { base[k * 3] = a[i * 3]; base[k * 3 + 1] = a[i * 3 + 1]; base[k * 3 + 2] = a[i * 3 + 2]; }); out.push({ g, ix, base }); } } }
      A.ind.m3 = out; A.ind.nm = nm; A.ind.E3 = E3; A.ind.D3 = D3; return out;
    }
    function ind3Apply(A, F) {
      const I = A.ind; if (!I.m3) return; const t = new THREE.Vector3();
      for (const { g, ix, base } of I.m3) { const a = g.attributes.position.array;
        for (let k = 0; k < ix.length; k++) { const i = ix[k]; t.set(base[k * 3] - I.E3.x, base[k * 3 + 1] - I.E3.y, base[k * 3 + 2] - I.E3.z); const al = t.dot(I.D3), w = F ? indentAt(F, al, Math.sqrt(Math.max(0, t.lengthSq() - al * al))) : 0;
          a[i * 3] = base[k * 3] + I.D3.x * w; a[i * 3 + 1] = base[k * 3 + 1] + I.D3.y * w; a[i * 3 + 2] = base[k * 3 + 2] + I.D3.z * w; }
        g.attributes.position.needsUpdate = true; }
    }
    function indentUpdate() {
      let ch = false;
      for (const id in AP) { const A = AP[id]; if (!A.ind) continue; const on = id === st.ap && st.needle >= 0 && !!an.tip; let s = -1, back = false;
        if (on) { s = sAlong(A, an.tip); if (an.to && an.from) back = sAlong(A, an.to) - sAlong(A, an.from) < -0.01; }
        const key = on ? s.toFixed(2) + (back ? 'b' : '') : 'off'; if (key === A.indKey) continue; A.indKey = key; A.indF = on ? indentState(A.ind.layers, s, A.ind.stop, back) : null;
        if (on || A.ind.m3) { if (on) ind3Prep(A); ind3Apply(A, A.indF); } A.pushKey = null; ch = true; }
      return ch;
    }
    function moveLA(v, instant) { if (instant || RM) { an.la = an.laTo = v; an.ldur = 0; } else { an.laFrom = an.la; an.laTo = v; an.l0 = performance.now(); an.ldur = 1500; } st.la = v; }
    function setNeedle(i, instant) { const A = AP[st.ap]; i = Number.isFinite(+i) ? Math.round(+i) : -1; i = Math.max(-1, Math.min(A.stops.length - 1, i)); st.needle = i; if (i < 0) { an.tip = null; an.to = null; } else { const sp = A.stops[i]; if (!an.tip && !instant && !RM) { an.tip = A.lead.slice(); poseNeedle(A, an.tip); } moveTip(sp.tip, instant, sp.ms); if (sp.la != null) moveLA(sp.la, instant); } sync(); }
    function set(o, instant) {
      if (G && gt.active) gExit();
      an.queue.length = 0; an.playing = false; const cut0 = st.cut, pl0 = st.plane;
      if (o.peel != null) movePeel(o.peel, instant);
      if (o.ap && AP[o.ap] && o.ap !== st.ap) { st.ap = o.ap; st.needle = -1; an.tip = null; an.to = null; if (curView === 'block') setView('block', instant); }
      for (const k of ['plane', 'cut', 'spread', 'arrow']) if (o[k] != null) st[k] = !!o[k];
      if (o.plane === false) { st.cut = false; st.needle = -1; an.tip = null; } if (o.cut === false) st.cut = false;
      if (o.iso !== undefined) st.iso = o.iso || null;
      if (o.la != null && Number.isFinite(+o.la)) moveLA(Math.max(0, Math.min(1, +o.la)), instant);
      if (o.needle != null) setNeedle(+o.needle, instant); else sync();
      if (curView === 'block' && (cut0 !== st.cut || pl0 !== st.plane)) setView('block', instant);
    }
    function play(to) { /* the needle along its stops, one layer at a time */
      const A = AP[st.ap], last = to == null ? A.stops.length - 1 : to; if (RM) { setNeedle(last, true); return; }
      an.queue = []; for (let i = Math.max(0, st.needle + 1); i <= last; i++) an.queue.push(i); if (st.needle >= last) { setNeedle(-1, true); for (let i = 0; i <= last; i++) an.queue.push(i); }
      an.playing = true; an.next = performance.now() + 150; sync();
    }
    /* ---- guided tour ---- */
    const TOUR = B.tour || [];
    function tourState(n) {
      const vis = new Set(), o = { ap: st.ap, plane: false, cut: false, needle: -1, la: 0, spread: false, arrow: false, skin: null, peel: false };
      const ex = k => k.startsWith('g:') ? items.filter(it => it.group === k.slice(2) && !(it.s && it.s.tourOnly) && !it.own).map(it => it.id) : [k];
      for (let i = 0; i < n; i++) { const t = TOUR[i]; (t.add || []).forEach(k => ex(k).forEach(id => vis.add(id))); (t.rm || []).forEach(k => ex(k).forEach(id => vis.delete(id))); for (const k in o) if (t[k] !== undefined) o[k] = t[k]; }
      const t = TOUR[n - 1]; return Object.assign(o, { vis, view: t.view, iso: t.iso || null, ghost: t.ghost || null, keep: t.keep || null, peel: !!t.peel, labs: new Set(t.lab || []), tags: t.tags || null, cards: t.cards || null, np: t.np, tourArrow: !!o.arrow });
    }
    function goTour(n, instant) {
      an.queue.length = 0; an.playing = false; n = Math.max(0, Math.min(TOUR.length, n));
      if (!n) { st.tour = 0; tourPlay = false; movePeel(false, true); Object.assign(st, { vis: null, labs: null, tags: null, cards: null, ghost: null, keep: null, iso: null, skin: null, tourArrow: false, plane: false, cut: false, needle: -1, spread: B.spread !== false, arrow: B.arrow !== false, ap: B.approach || st.ap }); an.tip = null; moveLA(B.la == null ? 1 : +B.la, true); select(null); sync(); setView(S.defaultView || S.views[0].id, instant); return; }
      if (!st.tour) { for (const g of S.groups || []) if (!(B.tourOff || []).includes(g.id) && groupsOn[g.id] === false) { groupsOn[g.id] = true; const b = el.querySelector(`[data-t="g:${g.id}"]`); b && b.setAttribute('aria-pressed', 'true'); } select(null); }
      const o = tourState(n), back = n < st.tour, prevNeedle = st.tour && st.ap === o.ap ? st.needle : -1; st.tour = n;
      if (o.peel !== st.peel) movePeel(o.peel, instant || back); Object.assign(st, { vis: o.vis, labs: o.labs, tags: o.tags, cards: o.cards, ghost: o.ghost, keep: o.keep, iso: o.iso, skin: o.skin, tourArrow: o.tourArrow, ap: o.ap, plane: !!o.plane, cut: !!o.cut, spread: !!o.spread, arrow: !!o.arrow });
      if (o.needle < 0) { st.needle = -1; an.tip = null; an.to = null; }
      if (o.np && !back && !instant && !RM && o.needle >= 0) { st.needle = Math.min(prevNeedle, o.needle - 1); if (st.needle < 0) an.tip = null; moveLA(o.la, false); sync(); play(o.needle); }
      else { moveLA(o.la, instant || back); if (o.needle >= 0) setNeedle(o.needle, instant || back || prevNeedle < 0); else sync(); }
      if (o.view) setView(o.view, instant);
    }
    /* ---- the guided tour in the erector spinae style (opt-in: block.guide; a scene without it keeps the tour above) ----
       Steps run in order; each step is a list of beats, one new thing per beat. State is cumulative (add, rm and the keys of GC carry
       forward); lab, labN, glow and card belong to the step. Play runs it all the way through; Back, Next, the step dots and
       "Explore freely" work as on the ESP figure. Timing waits for the needle, the fluid, the cut and the camera to settle. */
    const GGR = { sourced: ['sch', 'sourced'], text: ['chk', 'standard anatomy text, needs his check'], constructed: ['chk', 'constructed from published anatomy'], model: ['ill', 'model geometry'], expert: ['warn', 'expert opinion of Dr Mohanraj'], unresolved: ['unr', 'unresolved'] };
    const GC = ['ap', 'plane', 'beam', 'cut', 'needle', 'la', 'spread', 'skin', 'push', 'lz', 'ld', 'traj', 'inset', 'arrows', 'view', 'keep', 'ghost', 'iso', 'phase'];
    const gid = x => GA[x] || x, narrowNow = () => stage.clientWidth < 560;
    const gex = x => x.startsWith('g:') ? items.filter(it => it.group === x.slice(2) && !(it.s && it.s.tourOnly) && !it.own).map(it => it.id) : [gid(x)];
    function gState(i, k) {
      const o = { vis: new Set(), ap: B.approach || B.approaches[0].id, plane: false, beam: true, cut: false, needle: -1, la: 0, spread: false, skin: null, push: 0, lz: 1, ld: 0, traj: false, inset: false, arrows: [], view: null, keep: null, ghost: null, iso: null, phase: false };
      const app = t => { (t.add || []).forEach(x => gex(x).forEach(id => o.vis.add(id))); (t.rm || []).forEach(x => gex(x).forEach(id => o.vis.delete(id))); for (const key of GC) if (t[key] !== undefined) o[key] = t[key]; };
      for (let j = 0; j <= i; j++) { const s = GS[j], bs = s.beats || [], n = j < i ? bs.length : Math.min(k, bs.length); app(s); for (let b = 0; b < n; b++) app(bs[b]); }
      const s = GS[i], per = [s].concat((s.beats || []).slice(0, k)), last = key => per.reduce((v, t) => t[key] !== undefined ? t[key] : v, null);
      /* labels: the union over the step's beats so far; with labLast ('n': phones only) only the latest beat that names any */
      const lw = per.filter(t => t.lab !== undefined), lwN = per.filter(t => t.lab !== undefined || t.labN !== undefined), LL = s.labLast;
      o.labs = new Set((LL === true ? lw.slice(-1) : per).flatMap(t => t.lab || []).map(gid)); o.labsN = new Set((LL ? lwN.slice(-1) : per).flatMap(t => (t.labN !== undefined ? t.labN : t.lab) || []).map(gid));
      o.glow = last('glow') || []; o.card = last('card') || ''; o.marks = last('marks') || []; for (const id of o.marks) { o.labs.add(id); o.labsN.add(id); }
      if (o.keep) { const K = {}; for (const x in o.keep) gex(x).forEach(id => K[id] = o.keep[x]); o.keep = K; }
      if (o.ghost) o.ghost = o.ghost.flatMap(gex);
      return o;
    }
    function gGlow(ids) {
      for (const it of gt.glow) for (const m of it.meshes) { const M = m.material; if (M && M.emissive) M.emissive.setHex(M.userData.e0 != null ? M.userData.e0 : 0); }
      gt.glow = [].concat(ids || []).map(id => byId[gid(id)]).filter(Boolean);
    }
    function gApply(o, instant) {
      an.queue.length = 0; an.playing = false; const cut0 = st.cut, ap0 = st.ap; gt.o = o;
      Object.assign(st, { vis: o.vis, labs: narrowNow() ? o.labsN : o.labs, ghost: o.ghost, keep: o.keep, iso: o.iso, skin: o.skin, ap: o.ap, plane: !!(o.plane || o.cut || o.needle >= 0), cut: !!o.cut, spread: !!o.spread, arrow: false, tourArrow: false, tour: 0, peel: false });
      st.arrows = new Set(o.arrows || []); st.gInset = !!o.inset; st.traj = !!o.traj; st.beam = o.beam !== false;
      if (ap0 !== st.ap) { st.needle = -1; an.tip = null; an.to = null; }
      twTo(TW.push, o.push || 0, 1500, instant); twTo(TW.lz, o.lz || 1, 1900, instant); twTo(TW.ld, o.ld || 0, 1900, instant);
      if (!cut0 && st.cut && !instant && !RM) { TW.cs.v = TW.cs.a = 0; TW.cs.b = 1; TW.cs.t0 = performance.now(); TW.cs.d = 1300; } else if (!st.cut || instant) twTo(TW.cs, 1, 0, true);
      gGlow(o.glow); gt.card = o.card; gt.phase = !!o.phase; gt.marks = o.marks || [];
      moveLA(o.la || 0, instant);
      if (!(o.needle >= 0)) { st.needle = -1; an.tip = null; an.to = null; sync(); } else setNeedle(o.needle, instant);
      const vw = o.view; if (vw && (vw !== gt.view || instant || (vw === 'block' && cut0 !== st.cut))) { gt.view = vw; setView(vw, instant); }
      gSync();
    }
    function gCites(keys) {
      const ks = [].concat(keys || []).filter(Boolean); if (!ks.length) return '';
      const one = k => { const q = GSRC[k] || {}, t = k + (q.ref ? ` [${q.ref}]` : ''), href = q.doi ? 'https://doi.org/' + q.doi : q.url, ti = esc((q.title || '') + (q.pmid ? ` PubMed PMID ${q.pmid}.` : ''));
        return href ? `<a href="${esc(href)}" rel="noopener" target="_blank" title="${ti}">${esc(t)}</a>` : `<span title="${ti}">${esc(t)}</span>`; };
      const pm = ks.filter(k => GSRC[k] && GSRC[k].pmid), ot = ks.filter(k => !(GSRC[k] && GSRC[k].pmid));
      return (pm.length ? 'According to PubMed: ' + pm.map(one).join('; ') + '.' : '') + (ot.length ? (pm.length ? ' Also: ' : 'Sources: ') + ot.map(one).join('; ') + '.' : '');
    }
    function gPlace() {
      const g = UI.g; if (!g) return; const nar = narrowNow(), want = nar && !G.phoneOverlay ? 'out' : 'in';   /* round 2: G.phoneOverlay keeps them in the stage on a phone, as on the ESP figure (opt-in) */
      stage.classList.toggle('gnarrow', !!(nar && G.phoneOverlay));
      if (g.where !== want) { g.where = want; if (want === 'out') g.out.append(g.ph, g.cd); else stage.append(g.ph, g.cd); gt.rev++; }
      g.out.hidden = want !== 'out' || (g.ph.hidden && g.cd.hidden); const eb = want === 'in' && !g.ph.hidden; if (edges.b.hidden !== eb) { edges.b.hidden = eb; gt.rev++; }
    }
    function gSync() {
      const g = UI.g; if (!G || !g) return; const n = GS.length, i = gt.i, s = GS[i];
      g.count.textContent = i < 0 ? `Guided tour · ${n} steps` : `Step ${i + 1} of ${n}`;
      g.back.disabled = i <= 0; g.next.disabled = i >= n - 1; g.exit.hidden = !gt.active; g.play.textContent = gt.playing ? 'Pause' : (i < 0 ? 'Start tour' : 'Play'); g.play.setAttribute('aria-pressed', gt.playing);
      g.dots.forEach((b, j) => { b.classList.toggle('done', i >= 0 && j < i); if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (G.phoneOverlay && i >= 0 && g.dots[i]) { const D = g.dots[i].parentNode; if (D && D.scrollWidth > D.clientWidth + 2) D.scrollLeft = Math.max(0, g.dots[i].offsetLeft - D.offsetLeft - D.clientWidth / 2); }   /* round 2: the current dot stays in view in the one-row strip */
      let cap; if (i < 0 || !s) cap = `${esc(G.intro || '')}<small>You can turn the model and select structures at any step.</small>`;
      else { const gr = [].concat(s.grade || []).filter(x => GGR[x]).map(x => `<span class="bs3d-tag ${GGR[x][0]}">${esc(GGR[x][1])}</span>`).join(' '); cap = `${esc(s.caption)}<small>${gr} ${gCites(s.cite)}${gt.active ? '' : ' Tour paused: Next or Play carries on.'}</small>`; }
      if (cap !== g.capHTML) { g.capHTML = cap; g.cap.innerHTML = cap; }
      const A = AP[st.ap], sp = gt.active && gt.phase && st.needle >= 0 ? A.stops[st.needle] : null; let ph = '';
      if (sp) { const np = A.stops.filter(x => !x.inject).length, idx = A.stops.indexOf(sp); ph = `<b>${sp.inject ? 'Injection' : `Needle · step ${idx + 1} of ${np}`} · ${esc(A.a.phaseName || '')}</b>${esc(sp.phase || sp.cap || '')}<small><span class="bs3d-tag ill">illustrative</span> ${gCites(sp.cite)}</small>`; }
      const C = gt.active && gt.card && G.cards && G.cards[gt.card]; let cd = '';
      if (C) { const on = new Set(gt.glow.map(it => it.id)); g.cd.classList.toggle('some', on.size > 0); cd = `<b>${esc(C.title)}</b>` + C.rows.map(r => `<p class="${!on.size || on.has(r.id) ? 'on' : ''}"><i style="background:${esc(r.colour || '#fff')}"></i><strong>${esc(r.name)}.</strong> ${esc(r.text)}<small>${gCites(r.cite)}</small></p>`).join(''); }
      /* the key for the step: what is illustrative, what is a true section, what is constructed (a column at the top right; under the caption on a phone) */
      const keys = gt.active && s ? [].concat(G.keyFirst || [], s.key || []) : null, kh = keys ? keys.map(k => `<span>${esc(k)}</span>`).join('') : '', bd = stage.querySelector('.bs3d-badge'), nar = narrowNow();
      if (bd) { if (UI.badge0 == null) UI.badge0 = bd.innerHTML; const want = keys && !nar ? kh : UI.badge0; if (bd.dataset.k !== want) { bd.innerHTML = want; bd.dataset.k = want; bd.classList.toggle('gk', !!(keys && !nar)); gt.rev++; } }
      if (UI.gk) { const t = keys && nar ? keys.map(esc).join(' · ') : ''; if (UI.gk.textContent !== t) { UI.gk.innerHTML = t; UI.gk.hidden = !t; } }
      if (ph !== g.phHTML) { g.phHTML = ph; g.ph.innerHTML = ph; g.ph.hidden = !ph; gt.rev++; }
      if (cd !== g.cdHTML) { g.cdHTML = cd; g.cd.innerHTML = cd; g.cd.hidden = !cd; gt.rev++; }
      gPlace();
    }
    function gEnter() {
      if (gt.active) return; for (const g of S.groups || []) if (!(B.tourOff || []).includes(g.id) && groupsOn[g.id] === false) { groupsOn[g.id] = true; const b = el.querySelector(`[data-t="g:${g.id}"]`); b && b.setAttribute('aria-pressed', 'true'); }
      select(null); gt.active = true; stage.classList.add('guiding');
    }
    const gHold = s => s.hold || G.hold || 3600;
    function gGo(i, instant) {
      if (!G) return; i = Math.max(0, Math.min(GS.length - 1, Math.round(+i) || 0)); const prev = gt.i, was = gt.active; gEnter();
      const s = GS[i], nb = (s.beats || []).length, all = !!instant || RM, jump = !was || i !== prev + 1;
      gt.i = i; gt.k = all ? nb : 0; gApply(gState(i, gt.k), all || jump); const now = performance.now();
      gt.held = false; gt.next = now + (all ? gHold(s) : (s.firstMs != null ? s.firstMs : (G.firstMs || (nb ? 1000 : 1300))) + (nb ? 0 : gHold(s))); gt.busyAt = now; gSync(); /* a step with no beats is held as long as any other */
    }
    /* one beat of one step, applied at once (for checks and screenshots) */
    function gBeat(i, k) { if (!G) return; gEnter(); gt.i = Math.max(0, Math.min(GS.length - 1, i)); const nb = (GS[gt.i].beats || []).length; gt.k = Math.max(0, Math.min(nb, k)); gApply(gState(gt.i, gt.k), true); gt.held = false; gt.next = Infinity; gSync(); }
    const gBusy = () => !!(an.to || an.ldur || anim || TW.push.d || TW.lz.d || TW.ld.d || TW.cs.d || an.playing);
    function gTick(now) {
      if (!G || !gt.active || gt.i < 0 || gt.held) return; if (gBusy()) { gt.busyAt = now; return; } /* Pause holds the step where it is, beats included */
      const s = GS[gt.i], nb = (s.beats || []).length; if (now < gt.next || now - gt.busyAt < (s.settle || 450)) return;   /* round 2: a step may ask for a longer settle after the needle stops (opt-in) */
      if (gt.k < nb) { gt.k++; gApply(gState(gt.i, gt.k), false); gt.next = now + (gt.k < nb ? (s.beatMs || G.beatMs || 1100) : gHold(s)); return; }
      if (!gt.playing) { gt.next = Infinity; return; }
      if (gt.i >= GS.length - 1) { gt.playing = false; gSync(); return; }
      gGo(gt.i + 1);
    }
    function gPlay(on) {
      if (!G) return; gt.playing = !!on; gt.held = !on && gt.active && gt.i >= 0;
      if (on) { const s = GS[gt.i], done = s && gt.k >= (s.beats || []).length; if (gt.i < 0 || !gt.active) gGo(Math.max(0, gt.i)); else if (gt.i >= GS.length - 1 && done) gGo(0); else if (gt.next === Infinity) gt.next = performance.now() + 400; }
      gSync();
    }
    function gExit() {
      if (!G) return; gt.active = false; gt.playing = false; gt.held = false; gGlow([]); gt.card = ''; gt.phase = false; gt.view = null; stage.classList.remove('guiding');
      Object.assign(st, { vis: null, labs: null, ghost: null, keep: null, iso: null, skin: null, tourArrow: false }); st.arrows = null; st.traj = false; st.beam = true;
      twTo(TW.push, 0, 900); twTo(TW.lz, 1, 900); twTo(TW.ld, 0, 900); twTo(TW.cs, 1, 0, true); sync(); gSync();
    }
    /* ---- controls ---- */
    function ui() {
      const btn = (cls, txt, fn, attrs) => { const b = mk('button', 'bs3d-b' + (cls ? ' ' + cls : ''), esc(txt)); b.type = 'button'; for (const k in attrs || {}) b.setAttribute(k, attrs[k]); b.onclick = fn; return b; };
      el.querySelectorAll('.bs3d-tour,.bs3d-blk,.bs3d-ncap2,.bs3d-gtour,.bs3d-gout,.bs3d-gphase,.bs3d-gcard').forEach(e => e.remove());
      let tb = null, tr, tn, tc, cards, bGo, bBack, bNext, bPlay, bExit;
      if (!G) { tb = mk('div', 'bs3d-tour idle'); tb.setAttribute('role', 'group'); tb.setAttribute('aria-label', 'Guided tour'); stage.insertAdjacentElement('afterend', tb);
        tr = mk('div', 'bs3d-trow'); tn = mk('span', 'bs3d-tn'); tc = mk('p', 'bs3d-tcap'); cards = mk('div', 'bs3d-cards'); tc.setAttribute('aria-live', 'polite');
        bGo = btn('go', 'Guide me', () => { goTour(1); bNext.focus(); }); bBack = btn('', 'Back', () => { tourPlay = false; goTour(st.tour - 1); }); bNext = btn('go', 'Next', () => { tourPlay = false; goTour(Math.min(TOUR.length, st.tour + 1)); }); bPlay = btn('', 'Play', () => { tourPlay = !tourPlay; tourT = performance.now() + (RM ? 6500 : 5200); if (tourPlay && st.tour >= TOUR.length) goTour(1); UI.sync(); }); bExit = btn('', 'Exit tour', () => { goTour(0); bGo.focus(); });
        tr.append(tn, bBack, bNext, bPlay, bExit); tb.append(bGo, tr, tc, cards); }
      else { const gb = mk('div', 'bs3d-gtour'); gb.setAttribute('role', 'group'); gb.setAttribute('aria-label', 'Guided tour');
        const row = mk('div', 'bs3d-trow'), count = mk('span', 'bs3d-gcount'), cap = mk('p', 'bs3d-gcap'), dots = mk('div', 'bs3d-gdots'); cap.setAttribute('aria-live', 'polite'); dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Tour steps');
        const gB = btn('', 'Back', () => gGo(gt.i - 1), { 'aria-label': 'Previous step' }), gP = btn('', 'Start tour', () => gPlay(!gt.playing), { 'aria-pressed': 'false' }), gN = btn('', 'Next', () => gGo(gt.i < 0 ? 0 : gt.i + 1), { 'aria-label': 'Next step' }), gX = btn('', 'Explore freely', () => gExit());
        const dl = GS.map((x, i) => { const b = btn('', '', () => gGo(i), { 'aria-label': `Step ${i + 1} of ${GS.length}: ${x.caption}` }); b.className = ''; return b; }); dots.append(...dl);
        row.append(count, gB, gP, gN, gX, dots); gb.append(row, cap); if (G.phoneOverlay) { gb.classList.add('g1row'); stage.classList.add('g1row'); }
        const out = mk('div', 'bs3d-gout'), ph = mk('div', 'bs3d-gphase'), cd = mk('div', 'bs3d-gcard'); out.hidden = true; ph.hidden = true; cd.hidden = true; ph.setAttribute('aria-live', 'polite'); cd.setAttribute('role', 'note');
        stage.insertAdjacentElement('afterend', gb); gb.insertAdjacentElement('afterend', out); stage.append(ph, cd); /* the tour bar stays right under the model; the phase and card boxes go below it on a phone, so the controls never move */
        const gk = mk('p', 'bs3d-gkey'); gk.hidden = true; gb.append(gk); UI.gk = gk;
        if (G.loupe) { LP.el = mk('div', 'bs3d-loupe'); LP.sp = mk('span'); LP.el.append(LP.sp); LP.el.hidden = true; LP.el.setAttribute('aria-hidden', 'true'); stage.append(LP.el); }
        UI.g = { gb, count, cap, dots: dl, back: gB, play: gP, next: gN, exit: gX, ph, cd, out, where: 'in' }; }
      const bar = mk('div', 'bs3d-bar bs3d-blk'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Block'); bar.append(mk('span', '', 'Block'));
      const apB = {}; for (const a of B.approaches) bar.append(apB[a.id] = btn('', a.label, () => set({ ap: a.id })));
      bar.append(mk('i', 'sep'));
      const bPl = btn('', 'Probe plane', () => set({ plane: !st.plane })), bCut = btn('', 'Cut at the plane', () => set({ cut: !st.cut })), bNe = btn('', 'Needle', () => { if (st.needle >= 0) setNeedle(-1); else setNeedle(0); }), bLa = btn('', 'Local anaesthetic', () => set({ spread: !st.spread })), bPe = B.peel ? btn('', B.peel.label || 'Lift the fascia', () => set({ peel: !st.peel })) : null;
      bLa.innerHTML = '<i aria-hidden="true" style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + esc(B.laColour || '#8AE234') + ';margin-right:6px;vertical-align:-1px"></i>Local anaesthetic (illustrative)'; /* colour key and tag stay on the page where the on-model label is hidden */
      const bNb = btn('', 'Back', () => { an.queue.length = 0; an.playing = false; setNeedle(st.needle - 1); }, { 'aria-label': 'Needle: previous layer' }), bNp = btn('', 'Play', () => { if (an.playing) { an.queue.length = 0; an.playing = false; sync(); } else play(); }, { 'aria-label': 'Needle: play or pause' }), bNn = btn('', 'Next', () => { an.queue.length = 0; an.playing = false; setNeedle(st.needle + 1); }, { 'aria-label': 'Needle: next layer' });
      bar.append(bPl, bCut, bNe, bLa); if (bPe) bar.append(bPe); bar.append(mk('i', 'sep'), mk('span', '', 'Needle'), bNb, bNp, bNn);
      const cap2 = mk('p', 'bs3d-ncap2'); cap2.setAttribute('aria-live', 'polite');
      const nb = mk('div', 'bs3d-bar bs3d-blk'); nb.setAttribute('role', 'toolbar'); nb.setAttribute('aria-label', 'One nerve at a time'); nb.append(mk('span', '', 'One nerve')); const nB = {};
      nb.append(nB[''] = btn('', 'All', () => { set({ iso: null }); select(null); })); for (const id of B.focus || []) { const it = byId[id]; if (it) nb.append(nB[id] = btn('', (it.s && it.s.wide) || it.label, () => { set({ iso: id }); select(it, null, true); })); }
      el.querySelector('.bs3d-views').insertAdjacentElement('afterend', bar); bar.insertAdjacentElement('afterend', cap2); cap2.insertAdjacentElement('afterend', nb);
      if (B.fold && !el.querySelector('.bs3d-more')) { const dt = mk('details', 'bs3d-more'), sm = mk('summary', '', esc(B.fold)); dt.append(sm, el.querySelector('.bs3d-togs'), el.querySelector('.bs3d-list'), el.querySelector('.bs3d-leg')); el.querySelector('.bs3d-src').insertAdjacentElement('beforebegin', dt); }
      UI.sync = () => {
        const A = AP[st.ap];
        if (tb) { const on = st.tour > 0, t = on ? TOUR[st.tour - 1] : null; tb.classList.toggle('idle', !on); bGo.hidden = on; tr.hidden = !on; cards.hidden = !on || !(st.cards && st.cards.length);
          tn.textContent = on ? `Step ${st.tour} of ${TOUR.length}` : ''; tc.textContent = on ? t.cap : (B.tourIntro || ''); bBack.disabled = st.tour <= 1; bNext.disabled = st.tour >= TOUR.length; bPlay.textContent = tourPlay ? 'Pause' : 'Play'; bPlay.setAttribute('aria-pressed', tourPlay);
          cards.innerHTML = on && st.cards ? st.cards.map(id => `<p>${esc((B.cards || {})[id] || '')}</p>`).join('') : ''; } else gSync();
        for (const id in apB) apB[id].setAttribute('aria-pressed', id === st.ap); bPl.setAttribute('aria-pressed', !!st.plane); bCut.setAttribute('aria-pressed', !!st.cut); bNe.setAttribute('aria-pressed', st.needle >= 0); bLa.setAttribute('aria-pressed', !!st.spread); if (bPe) bPe.setAttribute('aria-pressed', !!st.peel);
        bNb.disabled = st.needle < 0; bNn.disabled = st.needle >= A.stops.length - 1; bNp.textContent = an.playing ? 'Pause' : 'Play'; const sp = curStop(); cap2.innerHTML = sp ? `<b>Needle, ${st.needle + 1} of ${A.stops.length}:</b> ${esc(sp.cap)} <span class="bs3d-tag ill">illustrative</span>` : esc(A.a.caption || '');
        for (const id in nB) nB[id].setAttribute('aria-pressed', (st.iso || '') === id);
      };
    }
    function labelOn(L, it, on, narrow) {
      const s = it.s || {};
      if (s.wide && !L.sel && L.el.firstChild) { const t = narrow ? (s.short || it.label) : s.wide; if (L.cur !== t) { L.el.firstChild.nodeValue = t; L.cur = t; L.w = 0; } }
      if (!L.sel && (st.tags || L.tg)) { const tg = (st.tags && st.tags[it.id]) || ''; if ((L.tg || '') !== tg) { let sm = L.el.querySelector('small.tg'); if (tg) { if (!sm) { sm = mk('small', 'tg'); L.el.appendChild(sm); } sm.textContent = tg; } else if (sm) sm.remove(); L.tg = tg; L.w = 0; } }
      if (it === LA && !L.sel && L.el.firstChild) { const t = FAS && visibleItem(FAS) && !FAS.hidden && !st.peel ? 'Local anaesthetic' : 'Local anaesthetic (fascia lifted away)'; if (L.la !== t) { L.el.firstChild.nodeValue = t; L.la = t; L.w = 0; } }
      if (L.sel || sel === it) return on;
      if (it.hidden || !visibleItem(it)) return false;
      if (st.cut && !it.noClip && it.anchor && AP[st.ap].side(it.anchor.p) < -0.5) return false;
      if (!labelsOn) return false;
      if (it === LA && st.cut) return false; /* the cut face names it */
      if (it.pw) return !it.hidden;
      if (st.labs) return st.labs.has(it.id) || !!(s.keepLabel && L.on && !st.cut);
      if (st.cut) return (!!it.own || (s.cutLabel || []).includes(st.ap)) && on;
      if (st.iso) return !!L.pri && (st.isoSet.has(it) || !!s.keepLabel) && (L.pri <= 2 || st.isoSet.has(it));
      if (narrow && it.own) return false; /* on a phone the named structures come first; the rest is one tap away */
      return on;
    }
    const hits = hs => !st.cut ? hs : hs.filter(h => { const it = h.object.userData.item; return !it || it.noClip || AP[st.ap].side(root.worldToLocal(h.point.clone())) > -0.05; });
    function tick(now) {
      const A = AP[st.ap]; let ch = false;
      if (an.to) { let k; if (A.ind) { const dt = Math.min(64, Math.max(0, now - (an.last || now))); an.last = now; let sp = 1; if (sAlong(A, an.to) > sAlong(A, an.from) && indentState(A.ind.layers, sAlong(A, an.tip), A.ind.stop, false).tenting) sp = A.ind.slow; an.q = Math.min(1, (an.q || 0) + dt / an.dur * sp); k = an.q; } else k = Math.min(1, (now - an.t0) / an.dur); /* the needle slows while a layer tents, so the tent and the pop can be seen */
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; an.tip = [an.from[0] + (an.to[0] - an.from[0]) * e, an.from[1] + (an.to[1] - an.from[1]) * e]; if (k >= 1) an.to = null; poseNeedle(A, an.tip); ch = true; }
      if (an.pdur) { const k = Math.min(1, (now - an.p0) / an.pdur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; an.pk = an.pFrom + (an.pTo - an.pFrom) * e; if (k >= 1) { an.pdur = 0; an.pk = an.pTo; } setUniforms(); lastCam = ''; }
      if (an.ldur) { const k = Math.min(1, (now - an.l0) / an.ldur), e = 1 - Math.pow(1 - k, 2); an.la = an.laFrom + (an.laTo - an.laFrom) * e; if (k >= 1) { an.ldur = 0; an.la = an.laTo; } setUniforms(); ch = true; }
      if (an.playing && !an.to && !an.ldur && now >= an.next) { if (an.queue.length) { const i = an.queue.shift(); setNeedle(i); an.playing = true; an.next = now + (A.stops[i].dwell || 2300); } else { an.playing = false; if (UI.sync) UI.sync(); } }
      if (twStep(now)) { setUniforms(); ch = true; A.clip.constant = A.c0 + (G && st.cut ? (1 - TW.cs.v) * (G.sweep || 70) : 0); const capOn = TW.cs.v >= 0.9; if (capOn !== A.capOn) { A.capOn = capOn; sync(); } }
      if (gt.glow.length) { const k = 0.32 + 0.32 * Math.sin(now / 230); for (const it of gt.glow) for (const m of it.meshes) { const M = m.material; if (M && M.emissive) M.emissive.set((it.s && it.s.colour) || '#F6B92B').multiplyScalar(0.22 + k); } }
      if (indentUpdate()) ch = true;
      if (G) gTick(now);
      if (tourPlay && st.tour && !an.playing && !an.to && !an.ldur && now >= tourT) { if (st.tour >= TOUR.length) { tourPlay = false; UI.sync(); } else { goTour(st.tour + 1); tourT = performance.now() + (RM ? 6500 : 5200); } }
      if (ch) { drawDyn(A); lastCam = ''; }
      if (st.cut) for (const it of items) for (const m of it.meshes) if (m.userData.xray) m.visible = false;
      edgeWords();
    }
    /* released when off screen: the loop stops at once and the WebGL context is given back after a few seconds */
    const clear0 = [renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha()]; renderer.domElement.addEventListener('webglcontextrestored', () => { renderer.setClearColor(clear0[0], clear0[1]); lastCam = ''; }); /* three.js forgets the clear colour when the context comes back */
    function sleep(on) {
      if (on === asleep) return; asleep = on; clearTimeout(sleepT);
      if (on) sleepT = setTimeout(() => { if (asleep && !disposed && renderer.forceContextLoss) { renderer.forceContextLoss(); lost = true; } }, B.releaseAfter || 4000);
      else { if (lost && renderer.forceContextRestore) { renderer.forceContextRestore(); lost = false; } if (!raf && !disposed) loop(); }
    }
    return {
      labelOn, hits, tick, ui, unfade, fade, keepOut, keepOut0, koAnchor: () => !!G, cutCap: narrow => G && !gt.active && st.cut ? (narrow ? 6 : 12) : 0, sideRef, leadCap: () => G ? 180 : 0, post: loupePass,   /* round 2: guide scenes keep labels off the fixed boxes in Explore too; at most 12 cut labels there; leaders capped */ through: it => !!(st.labs && st.labs.has(it.id)), /* the tour always names the step's new thing */ sleeping: () => asleep, resize: placeInset,
      viewFor: v => { const a = AP[st.ap].a, o = v.per ? Object.assign({}, v, st.cut ? a.view : (a.viewOpen || a.view)) : Object.assign({}, v); if (st.plane && stage.clientWidth >= 560 && B.insetShift && !(G && gt.active && !st.gInset)) o.shift = B.insetShift; return o; },
      start() { if (S.musclesSolid) setMuscleSolid(true); sync(); if (opts.block) set(opts.block, true); if (opts.tour) { if (G) gGo(+opts.tour - 1, true); else goTour(+opts.tour, true); } if (G) gSync();
        if (typeof IntersectionObserver === 'function') { io = new IntersectionObserver(es => sleep(!es[es.length - 1].isIntersecting), { rootMargin: '200px' }); io.observe(el); } },
      dispose() { clearTimeout(sleepT); if (io) io.disconnect(); for (const id in AP) AP[id].fig.remove(); },
      leaveTour() { if (G && gt.active) gExit(); }, exBlock: () => !!(st.cut || st.iso || (G ? gt.active : st.tour > 0)),
      api: { set: (o, instant) => set(o, instant), tour: (n, instant) => G ? (n > 0 ? gGo(n - 1, instant) : gExit()) : goTour(n, instant), next: () => G ? gGo(gt.i + 1) : goTour(st.tour + 1), prev: () => G ? gGo(gt.i - 1) : goTour(st.tour - 1), play: to => play(to), sleep: on => sleep(!!on), steps: G ? GS.length : TOUR.length,
        guide: G ? { steps: GS.map(x => ({ id: x.id, beats: (x.beats || []).length, caption: x.caption })), go: (i, instant) => gGo(i, instant), beat: (i, k) => gBeat(i, k), play: on => gPlay(on !== false), exit: () => gExit(),
          get state() { return { i: gt.i, k: gt.k, active: gt.active, playing: gt.playing, busy: gBusy(), waiting: gt.next === Infinity, phase: UI.g ? UI.g.ph.textContent : '', card: UI.g ? UI.g.cd.textContent : '', caption: UI.g ? UI.g.cap.textContent : '', cs: TW.cs.v, push: TW.push.v, lz: TW.lz.v }; } } : null,
        get state() { return { peel: st.peel, ap: st.ap, plane: st.plane, cut: st.cut, needle: st.needle, la: an.la, spread: st.spread, iso: st.iso, tour: st.tour, asleep, lost, stops: AP[st.ap].stops.map(s => ({ id: s.id, tip: s.tip.map(v => +v.toFixed(2)) })), entry: AP[st.ap].entry }; },
        _debug: () => ({ AP, st, an }) }
    };
  }

  /* ---------- camera ---------- */
  function frame() {
    const ids = S.frame || items.filter(i => i.role === 'focus').map(i => i.id), box = new THREE.Box3();
    for (const id of ids) { const it = byId[id]; if (!it) continue; for (const m of it.meshes) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); } }
    if (box.isEmpty()) items.forEach(it => it.meshes.forEach(m => { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); }));
    const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()); frameC = m2w([c.x, c.y, c.z]); if (S.target) frameC = m2w(S.target); frameR = sz.length() / 2;
    frameBox = []; for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) frameBox.push(m2w([x, y, z]));
    camera.near = Math.max(1, frameR / 20); camera.far = frameR * 40; camera.updateProjectionMatrix(); controls.minDistance = frameR * 0.6; controls.maxDistance = frameR * 8;
  }
  function viewPose(id) {
    let v = (S.views || []).find(x => x.id === id) || (S.views || [])[0]; if (!v) return null; if (blk) v = blk.viewFor(v);
    /* fit the frame box to the viewport for this direction and aspect: every corner inside both the horizontal and vertical field */
    const dir = m2w(v.dir).normalize(), t = v.target ? m2w(v.target) : frameC.clone(), up0 = Math.abs(dir.y) > 0.999 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(up0, dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right), tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), th = tv * camera.aspect * (1 - (v.shift || 0)); /* v.shift keeps one side of the stage free */
    let d = 0; for (const c of (v.box ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => m2w([v.box[i & 1][0], v.box[(i >> 1) & 1][1], v.box[(i >> 2) & 1][2]])) : frameBox)) { const o = c.clone().sub(t); d = Math.max(d, Math.abs(o.dot(right)) / th + o.dot(dir), Math.abs(o.dot(up)) / tv + o.dot(dir)); }
    d *= (S.frameScale || 1.08) * (v.zoom || 1); if (v.shift) t.addScaledVector(right, d * tv * camera.aspect * v.shift); return { v, t, p: t.clone().addScaledVector(dir, d) };
  }
  function setView(id, instant, scale) {
    if (!S || !camera) { pendingView = id; return; }
    if (id === 'reset') { id = S.defaultView || S.views[0].id; select(null); }
    const q = viewPose(id); if (!q) return; if (scale) q.p = q.t.clone().add(q.p.clone().sub(q.t).multiplyScalar(scale)); curView = q.v.id;
    el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === curView));
    if (instant || RM) { anim = null; controls.target.copy(q.t); camera.position.copy(q.p); controls.update(); lastCam = ''; return; }
    const t0 = controls.target.clone(), o0 = camera.position.clone().sub(t0), o1 = q.p.clone().sub(q.t), r0 = o0.length(), r1 = o1.length(), qq = new THREE.Quaternion().setFromUnitVectors(o0.clone().normalize(), o1.clone().normalize());
    anim = { t0, t1: q.t, o0: o0.normalize(), qq, r0, r1, start: performance.now(), dur: 650 };
  }
  function stepAnim(now) {
    if (!anim) return; const k = Math.min(1, (now - anim.start) / anim.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const q = new THREE.Quaternion().slerp(anim.qq, e), o = anim.o0.clone().applyQuaternion(q).multiplyScalar(anim.r0 + (anim.r1 - anim.r0) * e);
    controls.target.copy(anim.t0).lerp(anim.t1, e); camera.position.copy(controls.target).add(o); if (k >= 1) anim = null;
  }
  function orbit(dTheta, dPhi, zoom) {
    anim = null; const off = camera.position.clone().sub(controls.target), sp = new THREE.Spherical().setFromVector3(off);
    sp.theta += dTheta; sp.phi = Math.max(0.05, Math.min(Math.PI - 0.05, sp.phi + dPhi)); sp.radius = Math.max(controls.minDistance, Math.min(controls.maxDistance, sp.radius * (zoom || 1)));
    off.setFromSpherical(sp); camera.position.copy(controls.target).add(off); controls.update(); curView = null; el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  }
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); labs.forEach(L => L.w = 0); lastCam = ''; if (blk) blk.resize(); if (curView && !anim && Math.abs(a0 - camera.aspect) > 0.01) setView(curView, true); }

  /* ---------- input ---------- */
  const H = {};
  function hookInput() {
    let down = null; const cv = renderer.domElement;
    H.pd = e => { down = [e.clientX, e.clientY]; anim = null; }; H.pu = e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) pick(e); down = null; };
    H.kd = e => { const st = THREE.MathUtils.degToRad(12), k = e.key; let h = true;
      if (k === 'ArrowLeft') orbit(st, 0); else if (k === 'ArrowRight') orbit(-st, 0); else if (k === 'ArrowUp') orbit(0, st); else if (k === 'ArrowDown') orbit(0, -st);
      else if (k === '+' || k === '=') orbit(0, 0, 0.85); else if (k === '-' || k === '_') orbit(0, 0, 1.18); else if (k === 'Escape') select(null); else if (k === 'Home' || k === '0') setView('reset'); else h = false; if (h) e.preventDefault(); };
    H.ctl = () => { if (curView && !anim) { curView = null; el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', 'false')); } };
    cv.addEventListener('pointerdown', H.pd); cv.addEventListener('pointerup', H.pu); stage.addEventListener('keydown', H.kd); controls.addEventListener('start', H.ctl);
  }
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect(); ray.far = Infinity; ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
    const cand = items.filter(visibleItem).flatMap(it => it.pick.filter(m => m.visible)); let hits = ray.intersectObjects(cand, false); if (blk) hits = blk.hits(hits); if (!hits.length) { select(null); return; }
    const opaque = hits.find(h => ['focus', 'solid'].includes(h.object.userData.item.role)), front = opaque ? hits.filter(h => h.distance <= opaque.distance + 0.5) : hits;
    const rank = it => ({ marker: 0, landmark: 0, schematic: 0, territory: 1 }[it.type] ?? (it.type === 'nerve' ? (it.role === 'key' ? 0 : 1) : it.role === 'focus' || it.role === 'solid' ? 2 : it.type === 'vessel' && it.role !== 'ghost' ? 2 : it.role === 'ghost' ? 4 : 3));
    const best = front.slice().sort((a, b) => rank(a.object.userData.item) - rank(b.object.userData.item) || a.distance - b.distance)[0];
    select(best.object.userData.item, best);
  }

  function loop() {
    if (disposed) return; if (blk && blk.sleeping()) { raf = 0; return; } raf = requestAnimationFrame(loop); const now = performance.now(); stepAnim(now); stepExplode(now); controls.update(); if (blk) blk.tick(now); renderer.render(scene, camera); if (blk && blk.post) blk.post(); placeLabels(now); drawCompass();
  }
  const ready = build().catch(e => { console.error('[blockscene3d]', e); const l = $('.bs3d-load'); if (l) l.textContent = 'The 3D model could not be loaded on this device.'; throw e; });
  ready.catch(() => {});
  return {
    ready,
    setExplode: (v, instant) => setExplode(v, instant),
    get explode() { return { k: ex.k, to: ex.to, built: ex.built, items: ex.list.map(it => ({ id: it.id, mm: +it.exOff.length().toFixed(1), d: it.exD && +it.exD.toFixed(0) })) }; },
    setView: id => setView(id),
    setGhost: m => setGhost(m),
    setMuscleSolid: on => setMuscleSolid(on),
    setLabels: on => { labelsOn = !!on; const b = el.querySelector('[data-t="labels"]'); b && b.setAttribute('aria-pressed', labelsOn); },
    setGroup: (g, on) => { groupsOn[g] = !!on; const b = el.querySelector(`[data-t="g:${g}"]`); b && b.setAttribute('aria-pressed', !!on); applyVis(); },
    select: id => select(byId[id] || null, null, true),
    orbit: (dt, dp, z) => orbit(dt, dp, z),
    get info() { return { scene: S && S.id, view: curView, items: items.map(it => ({ id: it.id, type: it.type, role: it.role, visible: visibleItem(it), anchor: it.anchor && it.anchor.p.toArray().map(v => +v.toFixed(1)), vertex: it.vertex })), labels: labs.filter(L => L.el.style.display !== 'none').map(L => L.el.textContent) }; },
    _debug: () => ({ THREE, scene, camera, controls, root, items, byId, terr, renderer }),
    get block() { return blk ? blk.api : null; },
    get plexus() { return plx; },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (blk) blk.dispose(); if (plx) plx.dispose(); if (RMQ && RMQ.removeEventListener) RMQ.removeEventListener('change', onRM);
      if (renderer) { renderer.domElement.removeEventListener('pointerdown', H.pd); renderer.domElement.removeEventListener('pointerup', H.pu); }
      stage.removeEventListener('keydown', H.kd); if (controls) { controls.removeEventListener('start', H.ctl); controls.dispose(); }
      if (scene) scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); });
      if (renderer) { renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); }
      el.innerHTML = ''; el.classList.remove('bs3d');
    }
  };
}
