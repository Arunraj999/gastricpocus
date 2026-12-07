/* NORA² · see-through child with the spine in place (lab draft, local only; not linked from the site)
   --------------------------------------------------------------------------------------------------------------------
   mountBabySpine(el, opts) draws the posed child body as a soft see-through figure and, inside it, the bone kit of the spine
   and pelvis as bold, opaque bone. The camera turns slowly round it; drag to turn it yourself.

     import { mountBabySpine } from '../assets/babyspine3d.js';
     const fig = mountBabySpine(el, { pose: 'lateral', view: 'back', autoRotate: true, labels: true });
     fig.ready.then(...);  fig.setPose('sitting');  fig.setView('oblique');  fig.dispose();

   opts   pose 'lateral' (default) | 'sitting';  view 'back' (default) | 'side' | 'oblique' | 'sacrum';  autoRotate (default true,
          false when the reader asks for reduced motion);  labels (default true).
   returns { ready, setPose, setView, setAutoRotate, setLabels, setMark, setSkinOpacity, getState, dispose }.

   WHAT IS REAL AND WHAT IS NOT
   Body    media/model3d/child (MakeHuman hm08, CC0), about 1 year, posed. Illustrative surface figure, gender-neutral.
   Bone    assets/spinekit.js, age set "infant": the Z-Anatomy / BodyParts3D adult scan (CC BY-SA) reshaped to child proportions.
           It is NOT verified infant anatomy and the caption says so. Bone shape is never drawn by hand here: every bone is the
           kit mesh, moved as one rigid piece. Plain bone colour (ossification colouring off); discs and the coccyx in the shared
           cartilage colour.
   Fit     Section 1. One uniform scale for the whole kit (stated in "Sources and limits"), the pelvis placed from the hip joints
           and the skin of the back, each vertebra turned as a rigid piece on the one below so that its spinous tip lies a few
           millimetres under the dorsal midline skin of the posed body. No measurement may be taken from the result.
   Marks   Levels of the conus, the dural sac and the intercristal line are the ones written on paediatric-spinal.html and
           paediatric-caudal.html, traced in the "Sources and limits" fold-out to
           docs/nora2-ai/reviews/paediatric-neuraxial-scoping-review.md, docs/nora2-ai/reviews/paed3d-anatomy-sources.md,
           docs/nora2-ai/block-figures/briefs/paediatric-caudal.json and docs/nora2-ai/reviews/OPEN-QUESTIONS-2026-12-06.md.
           The spinal cord and the dural sac are smooth schematic shapes in the canal (dashed outline, the word "schematic").
           The sacrococcygeal membrane is always drawn, in a slightly different colour from bone; its outline follows the hiatus
           of the kit sacrum, which is adult in form and flagged unresolved.
   Rules   Local draft. No external requests. Reads spinekit.js and its files only; never edits or disposes kit geometry in use. */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { loadSpineKit, spineKitMaterial, disposeSpineKit } from './spinekit.js';

/* ====================================================================================================================
   1. PLACEMENT: the kit bones are fitted into the posed body (pure functions, no DOM)
   ==================================================================================================================== */

/* Dorsal midline of the skin, from the back of the head to the perineum, as vertex indices of the MakeHuman hm08 body mesh
   (the child manifest guarantees the same vertex order for every age and pose, so a vertex index is a landmark). Found once by
   walking the mesh edges that lie exactly on the mid-plane of the rest shape. NECK_BASE is the pair of neighbours where the
   dominant rig bone changes from neck01 to spine01: the base of the neck, used as the level of the T1 spinous process. */
const DORSAL_CHAIN = [934, 853, 854, 855, 856, 857, 858, 1496, 1491, 1467, 1539, 1550, 1595, 1596, 1597, 3780, 3843, 1598, 1599, 1600, 3932, 3946,
  3960, 3974, 3988, 4002, 4016, 4030, 4045, 4148, 4060, 4181, 4188, 4195, 4387, 4205, 4215, 4223, 4232, 4241, 4250, 4259];
const NECK_BASE = [856, 857];
/* Hip joint centre of the 1-year body, body frame, mm (the pelvis is the fixed root of every pose). Found from the pose data: the
   rigid motion of the mid-thigh skin (rig bone upperleg02) between the supine pose and the sitting, lateral, frog-leg and prone
   poses has one common fixed point per side, (+/-45.0, -9.9, 335.7). Only its height is used (the kit pelvis is narrower than
   the MakeHuman body, so the sockets cannot be matched sideways with one uniform scale). */
const HIP_JOINT_Z = 335.7;
const FIT = { tipDepth: 5.5, tipBand: 2, pelvisDepth: 5.0, cornuDepth: 3.9, maxTilt: 18, maxFlex: 16, maxExt: 3, cell: 12 };

/* Signed depth under the skin (mm, + = inside) by nearest point on the skin triangles; a uniform grid keeps it fast. */
function makeSkinField(P, Nn, I, cell = FIT.cell) {
  const nv = P.length / 3, nt = I.length / 3, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) for (let a = 0; a < 3; a++) { const v = P[i + a]; if (v < mn[a]) mn[a] = v; if (v > mx[a]) mx[a] = v; }
  const dim = [0, 1, 2].map(a => Math.max(1, Math.ceil((mx[a] - mn[a]) / cell) + 1)), nc = dim[0] * dim[1] * dim[2];
  const cnt = new Uint32Array(nc + 1), rng = new Int32Array(nt * 6);
  const ci = (v, a) => Math.max(0, Math.min(dim[a] - 1, Math.floor((v - mn[a]) / cell)));
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    for (let k = 0; k < 3; k++) { rng[t * 6 + k] = ci(Math.min(P[a + k], P[b + k], P[c + k]), k); rng[t * 6 + 3 + k] = ci(Math.max(P[a + k], P[b + k], P[c + k]), k); }
    for (let x = rng[t * 6]; x <= rng[t * 6 + 3]; x++) for (let y = rng[t * 6 + 1]; y <= rng[t * 6 + 4]; y++) for (let z = rng[t * 6 + 2]; z <= rng[t * 6 + 5]; z++) cnt[(x * dim[1] + y) * dim[2] + z + 1]++;
  }
  for (let i = 0; i < nc; i++) cnt[i + 1] += cnt[i];
  const off = cnt.slice(0, nc), list = new Uint32Array(cnt[nc]);
  for (let t = 0; t < nt; t++) for (let x = rng[t * 6]; x <= rng[t * 6 + 3]; x++) for (let y = rng[t * 6 + 1]; y <= rng[t * 6 + 4]; y++) for (let z = rng[t * 6 + 2]; z <= rng[t * 6 + 5]; z++) list[off[(x * dim[1] + y) * dim[2] + z]++] = t;
  const seen = new Uint32Array(nt); let stamp = 0;
  const q = [0, 0, 0], out = { d: 0, x: 0, y: 0, z: 0, inside: false };
  /* closest point on triangle t to q (Ericson); returns squared distance and writes barycentrics to bw */
  const bw = [0, 0, 0];
  function closest(t) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    const abx = P[b] - P[a], aby = P[b + 1] - P[a + 1], abz = P[b + 2] - P[a + 2], acx = P[c] - P[a], acy = P[c + 1] - P[a + 1], acz = P[c + 2] - P[a + 2];
    const apx = q[0] - P[a], apy = q[1] - P[a + 1], apz = q[2] - P[a + 2];
    const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; let u, v, w;
    if (d1 <= 0 && d2 <= 0) { u = 1; v = 0; w = 0; }
    else {
      const bpx = q[0] - P[b], bpy = q[1] - P[b + 1], bpz = q[2] - P[b + 2], d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
      if (d3 >= 0 && d4 <= d3) { u = 0; v = 1; w = 0; }
      else {
        const vc = d1 * d4 - d3 * d2;
        if (vc <= 0 && d1 >= 0 && d3 <= 0) { v = d1 / (d1 - d3); u = 1 - v; w = 0; }
        else {
          const cpx = q[0] - P[c], cpy = q[1] - P[c + 1], cpz = q[2] - P[c + 2], d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
          if (d6 >= 0 && d5 <= d6) { u = 0; v = 0; w = 1; }
          else {
            const vb = d5 * d2 - d1 * d6;
            if (vb <= 0 && d2 >= 0 && d6 <= 0) { w = d2 / (d2 - d6); u = 1 - w; v = 0; }
            else {
              const va = d3 * d6 - d5 * d4;
              if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) { w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); v = 1 - w; u = 0; }
              else { const dn = 1 / (va + vb + vc); v = vb * dn; w = vc * dn; u = 1 - v - w; }
            }
          }
        }
      }
    }
    bw[0] = u; bw[1] = v; bw[2] = w;
    const px = P[a] * u + P[b] * v + P[c] * w - q[0], py = P[a + 1] * u + P[b + 1] * v + P[c + 1] * w - q[1], pz = P[a + 2] * u + P[b + 2] * v + P[c + 2] * w - q[2];
    return px * px + py * py + pz * pz;
  }
  /* depth(x, y, z): + inside, - outside; res (optional) receives the closest skin point; maxDist (optional) stops the search
     (NaN if nothing is that near) */
  function depth(x, y, z, res, maxDist) {
    q[0] = x; q[1] = y; q[2] = z; stamp++;
    const c0 = [ci(x, 0), ci(y, 1), ci(z, 2)]; let best = 1e18, bt = -1, b0 = 0, b1 = 0, b2 = 0;
    const maxRing = Math.max(dim[0], dim[1], dim[2]);
    for (let r = 0; r <= maxRing; r++) {
      if (bt >= 0 && (r - 1) * cell > Math.sqrt(best)) break;
      if (maxDist != null && (r - 1) * cell > maxDist) break;
      for (let cx = c0[0] - r; cx <= c0[0] + r; cx++) { if (cx < 0 || cx >= dim[0]) continue;
        for (let cy = c0[1] - r; cy <= c0[1] + r; cy++) { if (cy < 0 || cy >= dim[1]) continue;
          for (let cz = c0[2] - r; cz <= c0[2] + r; cz++) { if (cz < 0 || cz >= dim[2]) continue;
            if (Math.max(Math.abs(cx - c0[0]), Math.abs(cy - c0[1]), Math.abs(cz - c0[2])) !== r) continue;
            const c = (cx * dim[1] + cy) * dim[2] + cz;
            for (let k = cnt[c]; k < cnt[c + 1]; k++) { const t = list[k]; if (seen[t] === stamp) continue; seen[t] = stamp; const d = closest(t); if (d < best) { best = d; bt = t; b0 = bw[0]; b1 = bw[1]; b2 = bw[2]; } }
          } } }
    }
    if (bt < 0) return NaN;
    const a = I[bt * 3] * 3, b = I[bt * 3 + 1] * 3, c = I[bt * 3 + 2] * 3;
    const px = P[a] * b0 + P[b] * b1 + P[c] * b2, py = P[a + 1] * b0 + P[b + 1] * b1 + P[c + 1] * b2, pz = P[a + 2] * b0 + P[b + 2] * b1 + P[c + 2] * b2;
    const nx = Nn[a] * b0 + Nn[b] * b1 + Nn[c] * b2, ny = Nn[a + 1] * b0 + Nn[b + 1] * b1 + Nn[c + 1] * b2, nz = Nn[a + 2] * b0 + Nn[b + 2] * b1 + Nn[c + 2] * b2;
    const s = (x - px) * nx + (y - py) * ny + (z - pz) * nz, d = Math.sqrt(best);
    if (res) { res.x = px; res.y = py; res.z = pz; res.nx = nx; res.ny = ny; res.nz = nz; res.tri = bt; }
    return s <= 0 ? d : -d;
  }
  return { depth, nv, nt, cell };
}

/* dorsal midline of the posed skin as a polyline with cumulative length (index 0 = back of the head, last = perineum) */
function dorsalMidline(P) {
  const pts = DORSAL_CHAIN.map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const along = p => { let best = 1e18, bs = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz;
    let f = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / l2; f = Math.max(0, Math.min(1, f)); const d = (a[0] + dx * f - p[0]) ** 2 + (a[1] + dy * f - p[1]) ** 2 + (a[2] + dz * f - p[2]) ** 2; if (d < best) { best = d; bs = s[i] + f * Math.sqrt(l2); } } return bs; };
  const ia = DORSAL_CHAIN.indexOf(NECK_BASE[0]), ib = DORSAL_CHAIN.indexOf(NECK_BASE[1]);
  return { pts, s, along, sNeck: (s[ia] + s[ib]) / 2, neck: [0, 1, 2].map(k => (pts[ia][k] + pts[ib][k]) / 2) };
}

const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
/* vertebrae of a kit, caudal first, with the kit-space joint centre below each (the middle of the disc) */
function kitChain(kit) {
  const B = kit.bones, need = (b, k) => { const a = b && b.anchors && b.anchors[k]; if (!a) throw new Error('babyspine3d: the spine kit has no anchor "' + k + '" on ' + (b ? b.id : 'a missing bone')); return V3(a.p); };
  if (!B.sacrum) throw new Error('babyspine3d: the spine kit has no sacrum');
  const ids = Object.keys(B).filter(id => B[id].kind === 'vertebra').sort((a, b) => need(B[a], 'bodyCentre').z - need(B[b], 'bodyCentre').z);
  const verts = ids.map((id, i) => { const b = B[id], lo = need(b, 'lowerEndplate'), up = need(b, 'upperEndplate'), below = i ? need(B[ids[i - 1]], 'upperEndplate') : need(B.sacrum, 'baseCentre');
    const lowerId = i ? ids[i - 1] : 'sacrum', disc = 'disc_' + id + (i ? ids[i - 1] : 'S1');
    return { id, bone: b, lo, up, joint: lo.clone().add(below).multiplyScalar(0.5), below, tip: need(b, 'spinousTip'), canal: need(b, 'canalCentre'), canalA: need(b, 'canalAnterior'), canalP: need(b, 'canalPosterior'), lowerId, disc: B[disc] ? disc : null }; });
  return verts;
}

/* Pelvis (sacrum, coccyx, both hip bones): uniform scale k, hip sockets at the height of the body's hip joints. It is pushed back
   until the most superficial point of its upper half (posterior superior iliac spines, upper sacral crest) lies pelvisDepth under
   the skin, and tilted forwards about the hip-joint axis until the most superficial point of its lower half (lower sacral crest,
   cornua, coccyx) lies cornuDepth under the skin. frontClear reports the smallest cover of the front of the pelvis at the groin
   (negative = the groin crease of the posed body cuts into the bone there; reported, not hidden). */
function fitPelvis(kit, field, mid, k, o = {}) {
  const B = kit.bones, sac = B.sacrum, midX = sac.anchors.baseCentre.p[0], D2R = Math.PI / 180;
  const ac = ['hip_l', 'hip_r'].map(id => B[id] && B[id].anchors.acetabulumCentre ? B[id].anchors.acetabulumCentre.p : null).filter(Boolean);
  const piv = ac.length ? new THREE.Vector3(midX, ac.reduce((a, p) => a + p[1], 0) / ac.length, ac.reduce((a, p) => a + p[2], 0) / ac.length)
    : new THREE.Vector3(midX, sac.anchors.baseCentre.p[1] - 17, sac.anchors.baseCentre.p[2] - 35);
  const midBodyX = mid.pts.slice(-8).reduce((a, p) => a + p[0], 0) / 8, tz = HIP_JOINT_Z - k * piv.z, tx = midBodyX - k * midX;
  const parts = ['sacrum', 'coccyx', 'hip_l', 'hip_r'].filter(id => B[id]); let ymax = -1e9, ymin = 1e9;
  for (const id of parts) { const p = B[id].geometry.attributes.position.array; for (let i = 1; i < p.length; i += 3) { if (p[i] > ymax) ymax = p[i]; if (p[i] < ymin) ymin = p[i]; } }
  const zSplit = (sac.anchors.baseCentre.p[2] + (sac.anchors.apex ? sac.anchors.apex.p[2] : sac.anchors.baseCentre.p[2] - 40)) / 2, up = [], low = [], ant = [];
  for (const id of parts) { const p = B[id].geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) { if (p[i + 1] > ymax - 16) (p[i + 2] > zSplit ? up : low).push(p[i], p[i + 1], p[i + 2]); else if (p[i + 1] < ymin + 14) ant.push(p[i], p[i + 1], p[i + 2]); } }
  const thin = (a, n) => { const st = Math.max(1, Math.floor(a.length / 3 / n)), r = []; for (let i = 0; i < a.length; i += 3 * st) r.push(a[i], a[i + 1], a[i + 2]); return r; };
  const U = thin(up, 160), L = thin(low, 160), A = thin(ant, 260), hit = {};
  const mat = (phi, ty) => new THREE.Matrix4().makeTranslation(tx, ty, tz).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(piv.x, piv.y, piv.z))
    .multiply(new THREE.Matrix4().makeRotationX(phi)).multiply(new THREE.Matrix4().makeTranslation(-piv.x, -piv.y, -piv.z));
  /* smallest depth of a point set under the skin that faces dorsally (dorsal = true) or ventrally (false) */
  const minDepth = (S, M, dorsal = true) => { const m = M.elements; let best = 1e9; for (let i = 0; i < S.length; i += 3) { const x = S[i], y = S[i + 1], z = S[i + 2];
    const d = field.depth(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], hit, 30);
    if (d === d && (dorsal ? hit.ny > 0.25 : hit.ny < -0.1 && Math.abs(d) < 9) && d < best) best = d; } return best; };
  const g = (key, def) => (o[key] != null ? o[key] : def) * k, dP = g('pelvisDepth', FIT.pelvisDepth), dC = g('cornuDepth', FIT.cornuDepth);
  const y0 = mid.pts[mid.pts.length - 6][1] - k * ymax;
  const push = (phi, d) => { let lo = y0 - 24, hi = y0 + 12; for (let it = 0; it < 12; it++) { const m = (lo + hi) / 2; if (minDepth(U, mat(phi, m)) > d) lo = m; else hi = m; } return lo; };
  const maxT = (o.maxTilt != null ? o.maxTilt : FIT.maxTilt) * D2R; let phi = 0, ty = push(0, dP);
  const tiltTo = (dLow, dUp) => { if (minDepth(L, mat(phi, ty)) <= dLow) return; let a = phi, b = maxT; const tb = push(b, dUp);
    if (minDepth(L, mat(b, tb)) > dLow) { phi = b; ty = tb; return; }
    for (let it = 0; it < 7; it++) { const m = (a + b) / 2; if (minDepth(L, mat(m, push(m, dUp))) > dLow) a = m; else b = m; } phi = a; ty = push(a, dUp); };
  if (maxT > 0) tiltTo(dC, dP);
  const front = minDepth(A, mat(phi, ty), false);
  const Mp = mat(phi, ty);
  return { Mp, tilt: +(phi / D2R).toFixed(2), tx, ty, tz, upperDepth: +minDepth(U, Mp).toFixed(2), lowerDepth: +minDepth(L, Mp).toFixed(2), frontClear: front > 1e8 ? null : +front.toFixed(2), midBodyX };
}

/* Deepest point of the upper vertebra inside the lower one (mm) when the joint between them is turned by a (radians).
   Only the parts of the two bones that lie near each other are tested; the result is cached per joint. */
function jointPenetration(kit, c, a) {
  if (!c.pen) {
    const U = c.bone.geometry, Lw = kit.bones[c.lowerId].geometry, pu = U.attributes.position.array, pl = Lw.attributes.position.array, il = Lw.index.array, pad = 3, far = 3;
    const bb = g => { if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; }, bu = bb(U), bl = bb(Lw);
    const cand = [], cb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], step = 3 * Math.max(1, Math.round(pu.length / 3 / 4000));
    for (let i = 0; i < pu.length; i += step) if (pu[i] > bl.min.x - pad && pu[i] < bl.max.x + pad && pu[i + 1] > bl.min.y - pad && pu[i + 1] < bl.max.y + pad && pu[i + 2] > bl.min.z - pad && pu[i + 2] < bl.max.z + pad) {
      cand.push(pu[i], pu[i + 1], pu[i + 2]); for (let k = 0; k < 3; k++) { cb[k] = Math.min(cb[k], pu[i + k]); cb[3 + k] = Math.max(cb[3 + k], pu[i + k]); } }
    const sub = [], m = pad + far + 1; if (cand.length) for (let t = 0; t < il.length; t += 3) { const A = il[t] * 3, Bq = il[t + 1] * 3, C = il[t + 2] * 3; let ok = true;
      for (let k = 0; k < 3 && ok; k++) if (Math.max(pl[A + k], pl[Bq + k], pl[C + k]) < cb[k] - m || Math.min(pl[A + k], pl[Bq + k], pl[C + k]) > cb[3 + k] + m) ok = false;
      if (ok) sub.push(il[t], il[t + 1], il[t + 2]); }
    const field = sub.length && Lw.attributes.normal ? makeSkinField(pl, Lw.attributes.normal.array, new Uint32Array(sub), 2) : null, near = [];
    /* a joint turns by a few degrees at most, so only points already within 2.4 mm of the lower bone can reach it */
    if (field) for (let i = 0; i < cand.length; i += 3) { const d = field.depth(cand[i], cand[i + 1], cand[i + 2], null, far); if (d === d && Math.abs(d) < 2.4) near.push(cand[i], cand[i + 1], cand[i + 2]); }
    c.pen = { cand: new Float32Array(near), far, field, memo: new Map() };
  }
  const key = Math.round(a * 1e5); if (c.pen.memo.has(key)) return c.pen.memo.get(key);
  let pen = 0; if (c.pen.field) { const cs = Math.cos(a), sn = Math.sin(a), q = c.pen.cand, J = c.joint, far = c.pen.far;
    for (let i = 0; i < q.length; i += 3) { const y = q[i + 1] - J.y, z = q[i + 2] - J.z, d = c.pen.field.depth(q[i], J.y + y * cs - z * sn, J.z + y * sn + z * cs, null, far); if (d > pen && d < far) pen = d; } }
  c.pen.memo.set(key, pen); return pen;
}

/* Fit for one pose. field = makeSkinField of the posed skin, mid = dorsalMidline(P), k = uniform scale of the kit.
   Each vertebra is one rigid piece. It turns on the vertebra below about the left-right axis through the middle of the disc
   (flexion +, extension -). The angles are the smoothest set that keeps every spinous tip a few millimetres under the skin of the
   back, and extension stops where the two bones would start to pass into each other.
   Returns the matrices (kit space to body frame) for the pelvis and every vertebra, the joint angles and the checks. */
function fitSpine(kit, field, mid, k, o = {}) {
  const B = kit.bones, chain = o.chain || kitChain(kit), n = chain.length, D2R = Math.PI / 180;
  const pel = fitPelvis(kit, field, mid, k, o), Mp = pel.Mp;
  const X = new THREE.Vector3(1, 0, 0), T = new THREE.Matrix4(), R = new THREE.Matrix4(), tmp = new THREE.Vector3();
  const rotAbout = (c, a) => new THREE.Matrix4().makeTranslation(c.x, c.y, c.z).multiply(R.makeRotationAxis(X, a)).multiply(T.makeTranslation(-c.x, -c.y, -c.z));
  const fk = th => { const M = []; let cur = Mp; for (let i = 0; i < n; i++) { cur = cur.clone().multiply(rotAbout(chain[i].joint, th[i])); M.push(cur); } return M; };
  const dT = (o.tipDepth != null ? o.tipDepth : FIT.tipDepth) * k, band = FIT.tipBand * k, wIn = 0.35, wS = o.wS || 20, w0 = o.w0 || 3, m = n + (n - 1) + n;
  const resid = (th, out) => { const M = fk(th); for (let i = 0; i < n; i++) { tmp.copy(chain[i].tip).applyMatrix4(M[i]); const d = field.depth(tmp.x, tmp.y, tmp.z) - dT; const e = Math.abs(d) - band; out[i] = e <= 0 ? wIn * d : Math.sign(d) * (wIn * band + e * (d < 0 ? 3 : 1.5)); }
    for (let i = 0; i < n - 1; i++) out[n + i] = wS * (th[i] - th[i + 1]); for (let i = 0; i < n; i++) out[2 * n - 1 + i] = w0 * th[i]; return out; };
  const hiLim = (o.maxFlex || FIT.maxFlex) * D2R, loLim = new Float64Array(n).fill(-(o.maxExt != null ? o.maxExt : FIT.maxExt) * D2R);
  const J = Array.from({ length: m }, () => new Float64Array(n)), r = new Float64Array(m), r2 = new Float64Array(m), eps = 0.15 * D2R;
  let th = new Float64Array(n);
  const solve = () => {
    for (let i = 0; i < n; i++) th[i] = Math.max(loLim[i], Math.min(hiLim, th[i]));
    resid(th, r); let cost = r.reduce((a, v) => a + v * v, 0), mu = 1e-2;
    for (let it = 0; it < 40; it++) {
      for (let j = 0; j < n; j++) { const t0 = th[j]; th[j] = t0 + eps; resid(th, r2); th[j] = t0; for (let i = 0; i < m; i++) J[i][j] = (r2[i] - r[i]) / eps; }
      let accepted = false, small = false;
      for (let tries = 0; tries < 8; tries++) {
        const A = Array.from({ length: n }, () => new Float64Array(n + 1));
        for (let a = 0; a < n; a++) { for (let b = 0; b < n; b++) { let s = 0; for (let i = 0; i < m; i++) s += J[i][a] * J[i][b]; A[a][b] = s + (a === b ? mu * (1 + s) : 0); } let g = 0; for (let i = 0; i < m; i++) g += J[i][a] * r[i]; A[a][n] = -g; }
        for (let c = 0; c < n; c++) { let p = c; for (let q = c + 1; q < n; q++) if (Math.abs(A[q][c]) > Math.abs(A[p][c])) p = q; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c] || 1e-12; for (let q = c + 1; q < n; q++) { const f = A[q][c] / d; if (f) for (let e = c; e <= n; e++) A[q][e] -= f * A[c][e]; } }
        const dx = new Float64Array(n); for (let c = n - 1; c >= 0; c--) { let s = A[c][n]; for (let e = c + 1; e < n; e++) s -= A[c][e] * dx[e]; dx[c] = s / (A[c][c] || 1e-12); }
        const tn = th.map((v, i) => Math.max(loLim[i], Math.min(hiLim, v + dx[i]))); resid(tn, r2); const c2 = r2.reduce((a, v) => a + v * v, 0);
        if (c2 < cost) { small = cost - c2 < 1e-7 * cost; th = tn; r.set(r2); cost = c2; mu = Math.max(mu / 3, 1e-6); accepted = true; break; } else mu *= 4;
      }
      if (!accepted || small) break;
    }
    return cost;
  };
  let cost = solve();
  /* extension stops where bone would pass into bone: tighten the limit of any joint that does, then solve again */
  const pens = new Array(n).fill(0);
  if (o.collide !== false) for (let round = 0; round < 4; round++) {
    let changed = false;
    for (let i = 0; i < n; i++) { if (th[i] > -0.1 * D2R) continue; const c = chain[i], allow = Math.max(jointPenetration(kit, c, 0), 0.05) + 0.02;
      if (jointPenetration(kit, c, th[i]) <= allow) continue;
      let a = th[i], b = 0; for (let it = 0; it < 4; it++) { const mdl = (a + b) / 2; if (jointPenetration(kit, c, mdl) <= allow) b = mdl; else a = mdl; }
      loLim[i] = b; changed = true; }
    if (!changed) break; cost = solve();
  }
  if (o.collide !== false) for (let i = 0; i < n; i++) pens[i] = +jointPenetration(kit, chain[i], th[i]).toFixed(2);
  const M = fk(th), mats = { sacrum: Mp };
  for (const id of ['coccyx', 'sc_symphysis', 'hip_l', 'hip_r', 'pubic_disc']) if (B[id]) mats[id] = Mp;
  const tips = [];
  chain.forEach((c, i) => { mats[c.id] = M[i]; tmp.copy(c.tip).applyMatrix4(M[i]); tips.push({ id: c.id, depth: +field.depth(tmp.x, tmp.y, tmp.z).toFixed(2), p: tmp.toArray() }); });
  const top = chain[n - 1], tTip = top.tip.clone().applyMatrix4(M[n - 1]);
  const ref = mid.along([pel.midBodyX, mid.pts[mid.pts.length - 6][1], HIP_JOINT_Z]);   /* skin level of the hip joints */
  return { k, mats, Mp, chain, pelvis: pel, theta: Array.from(th, v => +(v / D2R).toFixed(2)), limits: Array.from(loLim, v => +(v / D2R).toFixed(2)), penetration: pens,
    flexTotal: +(th.reduce((a, v) => a + v, 0) / D2R).toFixed(1), tips, sTop: mid.along(tTip.toArray()), sNeck: mid.sNeck, sRef: ref, topId: top.id, cost };
}
/* scale that brings the spinous tip of the top vertebra (T1) to the base of the neck in this pose */
function fitScale(kit, field, mid, o = {}) {
  let k = 1, f = null; const chain = kitChain(kit);
  for (let it = 0; it < 5; it++) { f = fitSpine(kit, field, mid, k, Object.assign({ chain, collide: false }, o)); const L = f.sRef - f.sTop, want = f.sRef - f.sNeck; if (Math.abs(L - want) < 0.5) break; k = Math.max(0.75, Math.min(1.3, k * want / L)); }
  return k;
}

/* ====================================================================================================================
   2. DATA: the posed body, the bone kit, and the fit (cached for the life of the page)
   ==================================================================================================================== */
const CHILD_BASE = new URL('../media/model3d/child/', import.meta.url);
const AGE_KEY = '1y', KIT_AGE = 'infant', KIT_OPTS = { chunks: ['core', 'upper'], labDraft: true }, SCALE_POSE = 'lateral';
const POSES = { sitting: 'Sitting', lateral: 'Left lateral, knees up' };
const store = { bin: new Map(), manifest: null, body: new Map(), fit: new Map(), scale: new Map(), kit: null };
const pause = () => new Promise(r => setTimeout(r, 0));

function fetchBin(name) {
  if (!store.bin.has(name)) {
    const p = fetch(new URL(name, CHILD_BASE)).then(r => { if (!r.ok) throw new Error('babyspine3d: ' + name + ' (' + r.status + ')'); return r.arrayBuffer(); });
    p.catch(() => store.bin.delete(name)); store.bin.set(name, p);
  }
  return store.bin.get(name);
}
function fetchManifest() {
  if (!store.manifest) {
    store.manifest = fetch(new URL('manifest.json', CHILD_BASE)).then(r => { if (!r.ok) throw new Error('babyspine3d: child manifest (' + r.status + ')'); return r.json(); });
    store.manifest.catch(() => { store.manifest = null; });
  }
  return store.manifest;
}
function loadBody(pose) {
  if (!store.body.has(pose)) {
    const job = (async () => {
      const man = await fetchManifest(), age = (man.ages || []).find(a => a.key === AGE_KEY), pe = age && age.poses && age.poses[pose];
      if (!pe) throw new Error('babyspine3d: the child body set has no pose "' + pose + '"');
      const [pb, nb, ib] = await Promise.all([fetchBin(pe.files.positions), fetchBin(pe.files.normals), fetchBin('child_idx.wasm')]);
      const P = new Float32Array(pb), n16 = new Int16Array(nb), N = new Float32Array(n16.length), I = new Uint32Array(ib), m = pe.toRoom;
      for (let i = 0; i < N.length; i++) N[i] = n16[i] / 32767;
      const toRoom = new THREE.Matrix4().set(m[0][0], m[0][1], m[0][2], m[0][3], m[1][0], m[1][1], m[1][2], m[1][3], m[2][0], m[2][1], m[2][2], m[2][3], 0, 0, 0, 1);
      return { pose, P, N, I, toRoom, ageLabel: age.label || 'about 1 year', poseLabel: pe.label || pose };
    })();
    job.catch(() => store.body.delete(pose)); store.body.set(pose, job);
  }
  return store.body.get(pose);
}
/* The kit files may be rebuilt by another job while a page is open. They are loaded once; if that load fails (a file changed
   under us) the kit cache is cleared and the load is tried once more. */
function loadKit() {
  if (!store.kit) {
    store.kit = loadSpineKit(KIT_AGE, KIT_OPTS).catch(async () => { await disposeSpineKit(); return loadSpineKit(KIT_AGE, KIT_OPTS); });
    store.kit.catch(() => { store.kit = null; });
  }
  return store.kit;
}
function fitFor(kit, pose) {
  const build = (kit.meta && kit.meta.build) || 'kit', key = build + '|' + pose;
  if (!store.fit.has(key)) {
    const job = (async () => {
      let k = store.scale.get(build);
      if (k == null) { const ref = await loadBody(SCALE_POSE); await pause(); k = fitScale(kit, makeSkinField(ref.P, ref.N, ref.I), dorsalMidline(ref.P)); store.scale.set(build, k); }
      const b = await loadBody(pose); await pause();
      const field = makeSkinField(b.P, b.N, b.I), fit = fitSpine(kit, field, dorsalMidline(b.P), k);
      fit.field = field; fit.build = build; return fit;
    })();
    job.catch(() => store.fit.delete(key)); store.fit.set(key, job);
  }
  return store.fit.get(key);
}

/* ====================================================================================================================
   3. SHAPES BUILT FROM THE FIT (levels, canal, schematic cord and sac, membrane, discs)
   ==================================================================================================================== */
const COL = { bone: '#ECEAE4', cartilage: '#9FC4E4', membrane: '#9BCDBF', level: '#AFC0DA', crest: '#4DD0E1', cord: '#F6C453', term: '#FF9E7A', sac: '#7FB2FF', hiatus: '#FF7AC6' };
const tx = (v, M) => v.clone().applyMatrix4(M);

/* where the front-to-back line through (x, z) of the kit frame meets the triangles in list: y values, most dorsal first */
function columnHits(pos, idx, list, x, z, out = []) {
  for (let n = 0; n < list.length; n++) {
    const t = list[n] * 3, a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, x1 = pos[a], z1 = pos[a + 2], x2 = pos[b], z2 = pos[b + 2], x3 = pos[c], z3 = pos[c + 2];
    const d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3); if (Math.abs(d) < 1e-12) continue;
    const u = ((z2 - z3) * (x - x3) + (x3 - x2) * (z - z3)) / d, v = ((z3 - z1) * (x - x3) + (x1 - x3) * (z - z3)) / d, w = 1 - u - v;
    if (u < 0 || v < 0 || w < 0) continue; out.push(u * pos[a + 1] + v * pos[b + 1] + w * pos[c + 1]);
  }
  out.sort((p, q) => q - p); return out.filter((y, i) => !i || out[i - 1] - y > 1e-4);
}
function trianglesIn(geo, x0, x1, z0, z1) {
  const pos = geo.attributes.position.array, idx = geo.index.array, out = [];
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    if (Math.max(pos[a], pos[b], pos[c]) < x0 || Math.min(pos[a], pos[b], pos[c]) > x1 || Math.max(pos[a + 2], pos[b + 2], pos[c + 2]) < z0 || Math.min(pos[a + 2], pos[b + 2], pos[c + 2]) > z1) continue; out.push(t / 3); }
  return out;
}
const sacralForamenZ = (A, n, fallback) => { const l = A['dorsalForamenS' + n + 'L'], r = A['dorsalForamenS' + n + 'R']; return l && r ? (l.p[2] + r.p[2]) / 2 : l ? l.p[2] : r ? r.p[2] : fallback; };

/* Vertebral levels in the body frame, top to bottom: every body and every disc as a segment of the column axis. */
function buildLevels(kit, fit) {
  const B = kit.bones, chain = fit.chain.slice().reverse(), segs = [], centre = {};
  chain.forEach((c, i) => {
    const M = fit.mats[c.id], up = tx(c.up, M), lo = tx(c.lo, M), nx = chain[i + 1];
    segs.push({ kind: 'body', id: c.id, a: up, b: lo }); centre[c.id] = up.clone().add(lo).multiplyScalar(0.5);
    segs.push({ kind: 'disc', id: c.id + '/' + (nx ? nx.id : 'S1'), a: lo, b: nx ? tx(nx.up, fit.mats[nx.id]) : tx(V3(B.sacrum.anchors.baseCentre.p), fit.Mp) });
  });
  const A = B.sacrum.anchors, base = V3(A.baseCentre.p), apex = A.apex ? V3(A.apex.p) : base.clone().add(new THREE.Vector3(0, 18, -41)), len = base.z - apex.z;
  const z1 = sacralForamenZ(A, 1, base.z - 0.21 * len), z2 = sacralForamenZ(A, 2, base.z - 0.40 * len), at = z => base.clone().lerp(apex, (base.z - z) / len);
  const s1a = tx(base, fit.Mp), s1b = tx(at(z1), fit.Mp), s2b = tx(at(z2), fit.Mp);
  segs.push({ kind: 'body', id: 'S1', a: s1a, b: s1b }, { kind: 'body', id: 'S2', a: s1b, b: s2b });
  centre.S1 = s1a.clone().add(s1b).multiplyScalar(0.5);
  const d = new THREE.Vector3(), q = new THREE.Vector3(), bodies = segs.filter(s => s.kind === 'body' && s.id[0] !== 'S'), inv = fit.Mp.clone().invert();
  const thirds = (id, f) => { const t = f < 1 / 3 ? 'upper' : f < 2 / 3 ? 'mid' : 'lower'; return { short: t + ' ' + id, text: (t === 'mid' ? 'the middle third' : 'the ' + t + ' third') + ' of ' + id }; };
  /* The level of a point, read as on a side view: against the end plates of each vertebra (planes square to its body), top
     to bottom; below L5, against the heights of the sacral segments in the frame of the pelvis. */
  const nameAt = p => {
    for (let i = 0; i < bodies.length; i++) { const s = bodies[i]; d.subVectors(s.b, s.a); const f = q.subVectors(p, s.a).dot(d) / (d.lengthSq() || 1);
      if (f > 1) continue; if (f >= 0) return thirds(s.id, f); const id = i ? bodies[i - 1].id + '/' + s.id : 'above ' + s.id; return { short: id, text: i ? 'the ' + id + ' disc' : id }; }
    const z = q.copy(p).applyMatrix4(inv).z, zb = base.z, last = bodies.length ? bodies[bodies.length - 1].id : 'L5';
    if (z > zb) return { short: last + '/S1', text: 'the ' + last + '/S1 disc' };
    if (z > z1) return thirds('S1', (zb - z) / (zb - z1)); if (z > z2) return thirds('S2', (z1 - z) / (z1 - z2));
    return { short: 'below S2', text: 'below S2' };
  };
  return { segs, centre, nameAt, sacral: { z1, z2 } };
}

/* Centre line of the vertebral canal in the body frame (top first), with the front-to-back width of the canal along it.
   Vertebrae: the kit's own canal anchors. Sacrum: read off the kit mesh on its mid-plane (the canal is a real tunnel in it). */
function buildCanal(kit, fit, levels) {
  const B = kit.bones, chain = fit.chain.slice().reverse(), pts = [], ap = [], at = {};
  chain.forEach(c => { const M = fit.mats[c.id], ax = c.up.clone().sub(c.lo), w = c.canalA.distanceTo(c.canalP);
    at[c.id] = f => tx(c.canal.clone().addScaledVector(ax, 0.5 - f), M);          /* f: 0 = upper end plate, 1 = lower end plate */
    pts.push(at[c.id](0.16), at[c.id](0.84)); ap.push(w, w); });
  const S = B.sacrum, A = S.anchors, g = S.geometry, pos = g.attributes.position.array, idx = g.index.array, x = A.baseCentre.p[0] + 0.137, zB = A.baseCentre.p[2];
  const list = trianglesIn(g, x - 0.01, x + 0.01, levels.sacral.z2 - 6, zB + 2), sacral = [];
  for (let z = zB - 2; z >= levels.sacral.z2 - 4; z -= 1.5) {
    const h = columnHits(pos, idx, list, x, z); let gap = 0, y = 0;
    for (let i = 1; i + 1 < h.length; i += 2) if (h[i] - h[i + 1] > gap) { gap = h[i] - h[i + 1]; y = (h[i] + h[i + 1]) / 2; }   /* widest space between bone and bone */
    if (gap > 1.2) sacral.push({ z, y, gap });
  }
  const sacralAt = z => { if (!sacral.length) return null; let a = sacral[0], b = sacral[sacral.length - 1];
    for (let i = 0; i + 1 < sacral.length; i++) if (sacral[i].z >= z && sacral[i + 1].z <= z) { a = sacral[i]; b = sacral[i + 1]; break; }
    const f = a.z === b.z ? 0 : Math.max(0, Math.min(1, (a.z - z) / (a.z - b.z))); return { p: tx(new THREE.Vector3(A.baseCentre.p[0], a.y + (b.y - a.y) * f, z), fit.Mp), gap: a.gap + (b.gap - a.gap) * f }; };
  const zSacEnd = levels.sacral.z1 - (levels.sacral.z1 - levels.sacral.z2) / 6;                                             /* centre of the upper third of S2 */
  for (const z of [zB - 3.5, (zB - 3.5 + zSacEnd) / 2, zSacEnd, zSacEnd - 4]) { const s = sacralAt(z); if (s) { pts.push(s.p); ap.push(s.gap); } }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = 520, P = [], S_ = [0], W = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), u = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)); P.push(curve.getPoint(t)); W.push(ap[k] + (ap[k + 1] - ap[k]) * (u - k)); if (i) S_.push(S_[i - 1] + P[i].distanceTo(P[i - 1])); }
  const nearest = p => { let b = 0, bd = 1e18; for (let i = 0; i < n; i++) { const d = P[i].distanceToSquared(p); if (d < bd) { bd = d; b = i; } } return b; };
  const sEnd = sacralAt(zSacEnd);
  return { P, s: S_, ap: W, at, nearest, sacEnd: sEnd ? nearest(sEnd.p) : n - 1, sacralFound: sacral.length };
}

/* A smooth tube along P[i0..i1] with radius r(i); arc length is kept per vertex so that an outline can be dashed. */
function tubeGeometry(P, s, i0, i1, radius, seg = 20) {
  const pos = [], len = [], idx = [], T = new THREE.Vector3(), N = new THREE.Vector3(1, 0, 0), Bn = new THREE.Vector3(), v = new THREE.Vector3(), m = i1 - i0 + 1;
  for (let i = i0; i <= i1; i++) {
    T.subVectors(P[Math.min(i1, i + 1)], P[Math.max(i0, i - 1)]).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); Bn.crossVectors(T, N);
    const r = Math.max(0.02, radius(i));
    for (let j = 0; j < seg; j++) { const a = j / seg * Math.PI * 2; v.copy(P[i]).addScaledVector(N, Math.cos(a) * r).addScaledVector(Bn, Math.sin(a) * r); pos.push(v.x, v.y, v.z); len.push(s[i]); }
  }
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, c = a + seg, d = b + seg; idx.push(a, c, b, b, c, d); }
  const c0 = pos.length / 3; pos.push(P[i0].x, P[i0].y, P[i0].z, P[i1].x, P[i1].y, P[i1].z); len.push(s[i0], s[i1]);
  for (let j = 0; j < seg; j++) { idx.push(c0, j, (j + 1) % seg); idx.push(c0 + 1, (m - 1) * seg + (j + 1) % seg, (m - 1) * seg + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aLen', new THREE.Float32BufferAttribute(len, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* A disc bends with its two bones: each point follows the bone below near the lower end plate and the bone above near the upper one. */
function discGeometry(src, c, Mlow, Mup) {
  const p = src.attributes.position.array, out = new Float32Array(p.length), a = c.below, ax = c.lo.clone().sub(a), L2 = ax.lengthSq() || 1, el = Mlow.elements, eu = Mup.elements;
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; let w = ((x - a.x) * ax.x + (y - a.y) * ax.y + (z - a.z) * ax.z) / L2; w = w < 0 ? 0 : w > 1 ? 1 : w; w = w * w * (3 - 2 * w);
    for (let k = 0; k < 3; k++) out[i + k] = (1 - w) * (el[k] * x + el[4 + k] * y + el[8 + k] * z + el[12 + k]) + w * (eu[k] * x + eu[4 + k] * y + eu[8 + k] * z + eu[12 + k]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  for (const k of ['oss', 'ao']) if (src.attributes[k]) g.setAttribute(k, new THREE.BufferAttribute(src.attributes[k].array, 1, true));   /* same numbers, own buffer: the kit's geometry is left alone */
  g.setIndex(new THREE.BufferAttribute(src.index.array, 1)); g.computeVertexNormals(); return g;
}

/* Sacrococcygeal membrane (ligament) in the kit frame: a taut sheet from just above the apex of the hiatus, between the sacral
   cornua, down on to the back of the coccyx. Its edge rests on the bone of the kit; over the gap it is stretched flat.
   The outline follows the hiatus of the kit sacrum, which is the adult specimen's (flagged unresolved in the kit). */
function buildMembrane(kit) {
  const B = kit.bones, S = B.sacrum, C = B.coccyx; if (!S || !C) return null;
  const sa = S.anchors, ca = C.anchors; if (!sa.hiatusApex || !sa.cornuL || !sa.cornuR || !ca.cornuL || !ca.cornuR) return null;
  const A = V3(sa.hiatusApex.p), cl = V3(sa.cornuL.p), cr = V3(sa.cornuR.p), kl = V3(ca.cornuL.p), kr = V3(ca.cornuR.p);
  const cm = cl.clone().add(cr).multiplyScalar(0.5), km = kl.clone().add(kr).multiplyScalar(0.5), wc = Math.abs(cl.x - cr.x) / 2, wk = Math.abs(kl.x - kr.x) / 2;
  const zTop = A.z + 2.0, zBot = km.z - 2.6, st = [[zTop, A.x, 1.1, A.y], [A.z, A.x, 2.0, A.y], [cm.z, cm.x, wc + 1.0, cm.y], [km.z, km.x, wk + 0.8, km.y], [zBot, km.x, (wk + 0.8) * 0.74, km.y - 0.8]];
  const station = z => { for (let i = 0; i + 1 < st.length; i++) if (z <= st[i][0] + 1e-9 && z >= st[i + 1][0] - 1e-9) { const f = (st[i][0] - z) / (st[i][0] - st[i + 1][0] || 1), e = f * f * (3 - 2 * f); return [st[i][1] + (st[i + 1][1] - st[i][1]) * f, st[i][2] + (st[i + 1][2] - st[i][2]) * e, st[i][3] + (st[i + 1][3] - st[i][3]) * f]; } return st[st.length - 1].slice(1); };
  const nu = 17, nv = 29, X = new Float32Array(nu * nv), Y = new Float32Array(nu * nv), Z = new Float32Array(nu * nv), LB = new Float32Array(nu * nv), ok = new Uint8Array(nu * nv), xs = [A.x - wc - 3, A.x + wc + 3];
  const parts = [S, C, B.sc_symphysis].filter(Boolean).map(b => ({ pos: b.geometry.attributes.position.array, idx: b.geometry.index.array, list: trianglesIn(b.geometry, xs[0], xs[1], zBot - 1, zTop + 1) }));
  for (let j = 0; j < nv; j++) { const z = zTop + (zBot - zTop) * j / (nv - 1), [cx, hw, yr] = station(z);
    for (let i = 0; i < nu; i++) { const n = j * nu + i, x = cx + (2 * i / (nu - 1) - 1) * hw; let yb = -1e9;
      for (const p of parts) { const h = columnHits(p.pos, p.idx, p.list, x, z); if (h.length && h[0] > yb) yb = h[0]; }
      X[n] = x; Z[n] = z; ok[n] = yb > yr - 2.6 ? 1 : 0; LB[n] = ok[n] ? yb + 0.3 : -1e9; Y[n] = ok[n] ? yb + 0.3 : yr; } }
  /* edge: on bone where there is bone; across a gap, straight between its two ends */
  const ring = []; for (let i = 0; i < nu; i++) ring.push(i); for (let j = 1; j < nv; j++) ring.push(j * nu + nu - 1); for (let i = nu - 2; i >= 0; i--) ring.push((nv - 1) * nu + i); for (let j = nv - 2; j > 0; j--) ring.push(j * nu);
  const R = ring.length, first = ring.findIndex(n => ok[n]);
  if (first >= 0) for (let a = 0; a < R; a++) { const n = ring[(first + a) % R]; if (ok[n]) continue; let b = a; while (!ok[ring[(first + b) % R]]) b++; const n0 = ring[(first + a - 1) % R], n1 = ring[(first + b) % R];
    for (let q = a; q < b; q++) { const f = (q - a + 1) / (b - a + 1); Y[ring[(first + q) % R]] = Y[n0] + (Y[n1] - Y[n0]) * f; } a = b; }
  for (let it = 0; it < 120; it++) for (let j = 1; j < nv - 1; j++) for (let i = 1; i < nu - 1; i++) { const n = j * nu + i; Y[n] = Math.max(LB[n], (Y[n - 1] + Y[n + 1] + Y[n - nu] + Y[n + nu]) / 4); }
  const pos = new Float32Array(nu * nv * 3), uv = new Float32Array(nu * nv * 2), idx = [];
  for (let n = 0; n < nu * nv; n++) { pos[n * 3] = X[n]; pos[n * 3 + 1] = Y[n]; pos[n * 3 + 2] = Z[n]; uv[n * 2] = (n % nu) / (nu - 1); uv[n * 2 + 1] = Math.floor(n / nu) / (nv - 1); }
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i; idx.push(a, a + 1, a + nu, a + 1, a + nu + 1, a + nu); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const node = z => { let j = Math.round((z - zTop) / (zBot - zTop) * (nv - 1)); j = Math.max(1, Math.min(nv - 2, j)); const n = j * nu + (nu >> 1); return new THREE.Vector3(X[n], Y[n] + 0.4, Z[n]); };
  let open = 0; for (let n = 0; n < nu * nv; n++) if (!ok[n]) open++;
  return { geometry: g, hiatus: node((A.z + cm.z) / 2 - 0.4), mid: node((cm.z + km.z) / 2 - 0.6), lengthMm: +(zTop - zBot).toFixed(1), openNodes: open, nodes: nu * nv };
}

/* fibres of the membrane: fine streaks running from the apex down on to the coccyx (drawn here, no image file) */
function fibreTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = COL.membrane; g.fillRect(0, 0, 128, 256);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const x = rnd() * 128, light = i % 2 === 0; g.strokeStyle = light ? 'rgba(236,252,246,' + (0.3 + rnd() * 0.35) + ')' : 'rgba(44,112,98,' + (0.3 + rnd() * 0.35) + ')'; g.lineWidth = 1.6 + rnd() * 3.2;
    g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + (rnd() - 0.5) * 8, 80, x + (rnd() - 0.5) * 8, 170, x + (rnd() - 0.5) * 10, 260); g.stroke(); }
  const e = g.createLinearGradient(0, 0, 128, 0); e.addColorStop(0, 'rgba(40,104,92,.5)'); e.addColorStop(0.1, 'rgba(40,104,92,0)'); e.addColorStop(0.9, 'rgba(40,104,92,0)'); e.addColorStop(1, 'rgba(40,104,92,.5)'); g.fillStyle = e; g.fillRect(0, 0, 128, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* Materials ---------------------------------------------------------------------------------------------------------- */
const STENCIL_MARK = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp };
/* See-through skin. Pass 1 writes depth only, so pass 2 colours nothing but the nearest layer of skin: no inner faces, no
   sorting artefacts. The skin is thinner where a bone lies behind it (stencil), which is what keeps the spine bold. */
function skinMaterials() {
  const shared = { uTint: { value: new THREE.Color('#E9C3AC') }, uRim: { value: new THREE.Color('#DDE9FF') }, uOpacity: { value: 0.3 } };
  const vs = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }';
  const fs = `uniform vec3 uTint; uniform vec3 uRim; uniform float uOpacity; uniform float uMul; varying vec3 vN; varying vec3 vV;
    void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(vV); float ndv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - ndv, 2.3);
      float key = dot(n, normalize(vec3(-0.42, 0.62, 0.66))) * 0.5 + 0.5;
      vec3 col = uTint * (0.34 + 0.78 * key * key) + uRim * fr * 0.8;
      gl_FragColor = vec4(col, clamp((uOpacity + (1.0 - uOpacity) * 0.78 * fr) * uMul, 0.0, 1.0));
      #include <colorspace_fragment>
    }`;
  const mk = (fn, mul) => new THREE.ShaderMaterial({ uniforms: Object.assign({ uMul: { value: mul } }, shared), vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 1, stencilFunc: fn, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp });
  return { depth: new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide }), clear: mk(THREE.NotEqualStencilFunc, 1), overBone: mk(THREE.EqualStencilFunc, 0.5), shared };
}
/* smooth, translucent, with a dashed outline: the look of everything that is schematic */
function schematicMaterial(colour, alpha, dash) {
  return new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uCol: { value: new THREE.Color(colour) }, uA: { value: alpha }, uDash: { value: dash } },
    vertexShader: 'attribute float aLen; varying float vLen; varying vec3 vN; varying vec3 vV; void main(){ vLen = aLen; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uCol; uniform float uA; uniform float uDash; varying float vLen; varying vec3 vN; varying vec3 vV;
      void main(){ float ndv = abs(dot(normalize(vN), normalize(vV))), rim = 1.0 - smoothstep(0.22, 0.46, ndv), on = step(0.5, fract(vLen / uDash));
        gl_FragColor = vec4(mix(uCol * (0.72 + 0.36 * ndv), uCol * 0.42, rim * on), max(uA * (0.5 + 0.5 * ndv), rim * on * 0.95));
        #include <colorspace_fragment>
      }` });
}
const markMaterial = (colour, opacity = 1) => new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide });

/* ====================================================================================================================
   4. THE FIGURE
   ==================================================================================================================== */
const CAPTION = 'Child of about 1 year (illustrative body). Spine: adult scan reshaped to child proportions; illustrative, not verified infant anatomy. Draft for clinical sign-off.';
const LEVEL_TAGS = ['T7', 'T10', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1'];
/* camera directions in the body frame (x = patient's left, y = posterior, z = cranial), one per pose */
const VIEWS = {
  back: { label: 'Back', dir: { sitting: [0, 1, 0.14], lateral: [-0.14, 1, 0] } },
  side: { label: 'Side', dir: { sitting: [1, 0.07, 0.06], lateral: [-1, 0.21, 0] } },
  oblique: { label: 'Oblique', dir: { sitting: [-0.66, 0.70, 0.28], lateral: [-0.64, 0.66, -0.38] } },
  sacrum: { label: 'Sacrum close-up', dir: { sitting: [-0.38, 1, 0.2], lateral: [-0.5, 1, -0.3] }, close: true },
};
const MARKS = [['levels', 'Levels'], ['crest', 'Intercristal line'], ['cord', 'Cord and conus'], ['sac', 'Dural sac'], ['hiatus', 'Hiatus and membrane labels']];
const CSS = `
.bsp{margin:0;color:#E9EEF8;background:#0B1020;border:1px solid rgba(255,255,255,.1);border-radius:16px;overflow:hidden;font:15px/1.5 "Plus Jakarta Sans","Segoe UI",system-ui,-apple-system,sans-serif}
.bsp *{box-sizing:border-box}
.bsp-cap{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 14px 9px;border-bottom:1px solid rgba(255,255,255,.08)}
.bsp-t{font-size:16px;font-weight:800;color:#fff;margin:0}
.bsp-sub{flex:1 1 100%;font-size:12.5px;color:#AEB9D0;margin:0}
.bsp-tag{display:inline-block;font:700 10px/1 "DM Mono",ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.05em;padding:4px 7px;border-radius:999px;background:rgba(255,255,255,.12);color:#DCE4F5;white-space:nowrap}
.bsp-tag.ill{background:rgba(139,108,246,.28);color:#D9CEFF}.bsp-tag.warn{background:rgba(244,182,63,.2);color:#FFD27A}
.bsp-stage{position:relative;height:clamp(360px,66vh,620px);background:radial-gradient(ellipse at 50% 42%,#18223F,#0B1020 72%);touch-action:none;outline:none;overflow:hidden;cursor:grab}
.bsp-stage:active{cursor:grabbing}
.bsp-stage:focus-visible{box-shadow:inset 0 0 0 2px #F6B92B}
.bsp-stage canvas{display:block;width:100%;height:100%}
.bsp-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.bsp-labs{position:absolute;inset:0;pointer-events:none}
.bsp-lab{position:absolute;left:0;top:0;font:700 12px/1.15 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;color:#fff;background:rgba(8,14,30,.88);border-left:3px solid #F6B92B;border-radius:6px;padding:4px 7px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.35);will-change:transform}
.bsp-lab small{display:block;margin-top:2px;font:600 9.5px/1.2 "DM Mono",ui-monospace,monospace;color:#C3B5FF;text-transform:uppercase;letter-spacing:.04em}
.bsp-short{display:none}.bsp-narrow .bsp-long{display:none}.bsp-narrow .bsp-short{display:inline}.bsp-narrow .bsp-lab{font-size:10.5px;padding:3px 5px}
.bsp-lab.tag{font-size:10.5px;line-height:1.2;padding:1px 5px;border-radius:5px;background:rgba(8,14,30,.82)}
.bsp-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;color:#AEB9D0;font-size:13px;text-align:center;padding:20px;pointer-events:none}
.bsp-hint{position:absolute;right:10px;bottom:6px;margin:0;font-size:11px;color:#8A96B0;pointer-events:none;text-align:right}
.bsp-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:9px 12px 0;margin:0}
.bsp-k{font:700 10.5px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0;margin:0 2px 0 6px}
.bsp-k:first-child{margin-left:2px}
.bsp-b{background:rgba(255,255,255,.08);color:#E9EEF8;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:6px 11px;font:600 12.5px/1.1 inherit;font-family:inherit;cursor:pointer;min-height:32px}
.bsp-b[aria-pressed=true]{background:#fff;color:#0B1020;border-color:#fff}
.bsp-b:focus-visible,.bsp-range:focus-visible,.bsp-src summary:focus-visible{outline:2px solid #F6B92B;outline-offset:2px}
.bsp-range{width:130px;accent-color:#C3B5FF;vertical-align:middle}
.bsp-leg{display:flex;flex-wrap:wrap;gap:5px 14px;padding:10px 14px 0;font-size:12px;color:#C9D3E6}
.bsp-leg span{display:inline-flex;align-items:center;gap:6px}
.bsp-leg i{display:inline-block;width:18px;height:10px;border-radius:3px}
.bsp-leg i.dash{background:transparent;border:2px dashed currentColor;height:10px}
.bsp-leg i.line{height:0;border-top:2px solid currentColor;border-radius:0}
.bsp-capt{margin:10px 14px 0;font-size:13px;color:#DCE4F5}
.bsp-lev{margin:8px 14px 0;padding:0;list-style:none;font-size:12.5px;color:#C9D3E6}
.bsp-lev li{margin:0 0 4px;padding-left:10px;border-left:3px solid #8A96B0}
.bsp-lev b{color:#fff}
.bsp-lev em{font-style:normal;color:#FFD27A}
.bsp-src{margin:10px 14px 14px;font-size:12px;color:#AEB9D0}
.bsp-src summary{cursor:pointer;color:#E9EEF8;font-weight:700;font-size:12.5px}
.bsp-src ul{margin:8px 0 0;padding-left:18px}.bsp-src li{margin:0 0 5px}
.bsp-src h4{margin:10px 0 0;font-size:12px;color:#E9EEF8}
@media (max-width:640px){.bsp-stage{height:min(64vh,460px)}.bsp-lab{font-size:11px;padding:3px 6px}.bsp-hint{display:none}}
`;
function injectCss() { if (document.getElementById('bsp-css')) return; const s = document.createElement('style'); s.id = 'bsp-css'; s.textContent = CSS; document.head.appendChild(s); }
function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
const SVGNS = 'http://www.w3.org/2000/svg';

export function mountBabySpine(el, opts = {}) {
  if (!el) throw new Error('babyspine3d: no element to mount in');
  injectCss();
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { pose: POSES[opts.pose] ? opts.pose : 'lateral', view: VIEWS[opts.view] ? opts.view : 'back', autoRotate: opts.autoRotate == null ? !reduce : !!opts.autoRotate, labels: opts.labels !== false,
    opacity: 0.3, marks: { levels: true, crest: true, cord: true, sac: true, hiatus: true } };
  let disposed = false, token = 0, cur = null, dirty = true, relayout = true, raf = 0, onScreen = true;

  /* ---- page furniture ---- */
  const root = h('figure', 'bsp'), cap = h('div', 'bsp-cap'), stage = h('div', 'bsp-stage');
  cap.append(h('h3', 'bsp-t', 'See-through child with the spine in place'), h('span', 'bsp-tag ill', 'Illustrative'), h('span', 'bsp-tag warn', 'Draft'),
    h('p', 'bsp-sub', 'The body is drawn see-through so that the spine, the sacrum and the pelvis can be seen where they lie. Drag to turn it.'));
  stage.tabIndex = 0; stage.setAttribute('role', 'img');
  const lines = document.createElementNS(SVGNS, 'svg'); lines.setAttribute('class', 'bsp-lines'); lines.setAttribute('aria-hidden', 'true');
  const labs = h('div', 'bsp-labs'), load = h('p', 'bsp-load', 'Loading the body and the bones…'), hint = h('p', 'bsp-hint', 'Drag to turn · click the figure, then scroll to zoom');
  load.setAttribute('role', 'status');
  const bar1 = h('div', 'bsp-bar'), bar2 = h('div', 'bsp-bar'), leg = h('div', 'bsp-leg'), capt = h('figcaption', 'bsp-capt', CAPTION), lev = h('ul', 'bsp-lev'), src = h('details', 'bsp-src');
  const btn = (text, on) => { const b = h('button', 'bsp-b', text); b.type = 'button'; b.onclick = on; return b; };
  const poseBtns = {}, viewBtns = {}, markBtns = {};
  bar1.setAttribute('role', 'group'); bar1.setAttribute('aria-label', 'Position and view'); bar1.append(h('span', 'bsp-k', 'Position'));
  for (const p of ['sitting', 'lateral']) bar1.append(poseBtns[p] = btn(POSES[p], () => setPose(p)));
  bar1.append(h('span', 'bsp-k', 'View'));
  for (const v in VIEWS) bar1.append(viewBtns[v] = btn(VIEWS[v].label, () => setView(v)));
  const autoBtn = btn('Auto-rotate', () => setAutoRotate(!state.autoRotate)); bar1.append(autoBtn);
  bar2.setAttribute('role', 'group'); bar2.setAttribute('aria-label', 'Skin and marks');
  const rangeLab = h('label', 'bsp-k', 'Skin '), range = h('input', 'bsp-range'); range.type = 'range'; range.min = '5'; range.max = '100'; range.step = '1'; range.value = String(Math.round(state.opacity * 100));
  range.setAttribute('aria-label', 'Skin opacity'); range.oninput = () => setSkinOpacity(+range.value / 100); rangeLab.append(range);
  bar2.append(rangeLab, h('span', 'bsp-k', 'Marks'));
  for (const [k, t] of MARKS) bar2.append(markBtns[k] = btn(t, () => setMark(k, !state.marks[k])));
  const labBtn = btn('Labels', () => setLabels(!state.labels)); bar2.append(labBtn);
  const chip = (cls, colour, text) => { const s = h('span'), i = h('i', cls); if (cls) i.style.color = colour; else i.style.background = colour; s.append(i, text); return s; };
  leg.append(chip('', COL.bone, 'Bone (adult scan, reshaped)'), chip('', COL.cartilage, 'Cartilage: discs and coccyx'), chip('', COL.membrane, 'Sacrococcygeal membrane (ligament)'),
    chip('dash', COL.cord, 'Spinal cord: schematic'), chip('dash', COL.sac, 'Dural sac: schematic'), chip('line', COL.crest, 'Intercristal line'));
  stage.append(lines, labs, load, hint); root.append(cap, stage, bar1, bar2, leg, capt, lev, src); el.appendChild(root);

  /* ---- three ---- */
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true }); }
  catch (e) { load.textContent = 'This figure needs WebGL, which this browser has turned off.'; return { ready: Promise.reject(e), setPose() {}, setView() {}, dispose() { root.remove(); } }; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setClearColor(0x0B1020, 0);
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene(), FOV = 30, camera = new THREE.PerspectiveCamera(FOV, 1, 30, 9000); camera.up.set(0, 0, 1); scene.add(camera);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x3a4566, 1.05); hemi.position.set(0, 0, 1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff4e8, 1.8), rim = new THREE.DirectionalLight(0xbcd2ff, 0.5);
  key.position.set(-380, 460, 200); key.target.position.set(0, 0, -900); rim.position.set(520, 160, -1500); rim.target.position.set(0, 0, -900); camera.add(key, key.target, rim, rim.target);
  const controls = new OrbitControls(camera, renderer.domElement); controls.enablePan = false; controls.enableZoom = false; controls.enableDamping = true; controls.dampingFactor = 0.12; controls.autoRotateSpeed = 0.7; controls.minDistance = 110; controls.maxDistance = 2800;
  controls.addEventListener('change', () => { dirty = true; });
  controls.addEventListener('start', () => { if (state.autoRotate) setAutoRotate(false); });
  const zoomOn = () => { controls.enableZoom = true; }, zoomOff = () => { controls.enableZoom = false; };
  stage.addEventListener('pointerdown', zoomOn); stage.addEventListener('pointerleave', zoomOff);
  const world = new THREE.Group(); world.matrixAutoUpdate = false; scene.add(world);
  const skin = skinMaterials();
  const matBone = spineKitMaterial(Object.assign({ ossification: false, bone: COL.bone }, STENCIL_MARK));
  const matCart = spineKitMaterial(Object.assign({ ossification: false, bone: COL.cartilage }, STENCIL_MARK));
  const matHip = spineKitMaterial(Object.assign({ ossification: false, bone: COL.bone, transparent: true, opacity: 0.58, depthWrite: false }, STENCIL_MARK));
  const matHipDepth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
  const fibres = fibreTexture(), matMem = new THREE.MeshStandardMaterial(Object.assign({ map: fibres, roughness: 0.5, metalness: 0, side: THREE.DoubleSide, emissive: new THREE.Color(COL.membrane), emissiveIntensity: 0.1 }, STENCIL_MARK));
  const matSupport = new THREE.MeshStandardMaterial({ color: 0x0B1226, emissive: 0x0D152C, roughness: 1, metalness: 0 });
  const mats = [skin.depth, skin.clear, skin.overBone, matBone, matCart, matHip, matHipDepth, matMem, matSupport];
  let membraneCache = null;

  /* ---- one pose ---- */
  function clearBuild() { if (!cur) return; world.clear(); for (const o of cur.own) o.dispose(); labs.textContent = ''; while (lines.firstChild) lines.removeChild(lines.firstChild); cur = null; }
  function build(kit, body, fit) {
    clearBuild();
    const own = [], put = (o, order, parent = world) => { o.renderOrder = order; parent.add(o); return o; }, keep = o => { own.push(o); return o; };
    world.matrix.copy(body.toRoom); world.matrixWorldNeedsUpdate = true;
    /* skin */
    const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(body.P, 3)); sg.setAttribute('normal', new THREE.BufferAttribute(body.N, 3)); sg.setIndex(new THREE.BufferAttribute(body.I, 1)); sg.computeBoundingBox(); sg.computeBoundingSphere();
    put(new THREE.Mesh(sg, skin.depth), 10); put(new THREE.Mesh(sg, skin.clear), 11); put(new THREE.Mesh(sg, skin.overBone), 12);
    /* bones: every piece is the kit mesh, moved rigidly */
    for (const id of Object.keys(fit.mats)) { const b = kit.bones[id]; if (!b) continue;
      const rigid = (mat, order) => { const m = put(new THREE.Mesh(b.geometry, mat), order); m.matrixAutoUpdate = false; m.matrix.copy(fit.mats[id]); return m; };
      if (b.kind === 'hip') { rigid(matHipDepth, 2); rigid(matHip, 3); } else rigid(b.kind === 'vertebra' || b.kind === 'sacrum' ? matBone : matCart, 0); }
    for (const c of fit.chain) if (c.disc && kit.bones[c.disc]) put(new THREE.Mesh(keep(discGeometry(kit.bones[c.disc].geometry, c, c.lowerId === 'sacrum' ? fit.Mp : fit.mats[c.lowerId], fit.mats[c.id])), matCart), 0);
    /* membrane: always drawn */
    if (!membraneCache || membraneCache.build !== fit.build) { membraneCache = buildMembrane(kit) || {}; membraneCache.build = fit.build; }
    const mem = membraneCache.geometry ? membraneCache : null;
    if (mem) { const m = put(new THREE.Mesh(mem.geometry, matMem), 1); m.matrixAutoUpdate = false; m.matrix.copy(fit.Mp); }
    /* marks */
    const levels = buildLevels(kit, fit), canal = buildCanal(kit, fit, levels), G = {}, labels = [], P = canal.P;
    for (const [k] of MARKS) { G[k] = new THREE.Group(); G[k].renderOrder = 20; G[k].visible = markShown(k); world.add(G[k]); }
    const midOf = (a, b) => a.clone().add(b).multiplyScalar(0.5), tangent = i => P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
    for (const id of LEVEL_TAGS) if (levels.centre[id]) labels.push({ kind: 'tag', mark: 'levels', text: id, anchor: levels.centre[id], colour: COL.level });
    const ringAt = (i, colour, R, dashed, parent) => { const g = new THREE.Group(), mat = keep(markMaterial(colour)); g.renderOrder = 20; g.position.copy(P[i]); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent(i));
      if (!dashed) put(new THREE.Mesh(keep(new THREE.TorusGeometry(R, 0.42, 8, 48)), mat), 23, g);
      else { const tg = keep(new THREE.TorusGeometry(R, 0.42, 8, 6, Math.PI / 6)); for (let k = 0; k < 8; k++) { const m = put(new THREE.Mesh(tg, mat), 23, g); m.rotation.z = k * Math.PI / 4; } }
      parent.add(g); return g; };
    let info = { conus: null, term: null };
    if (canal.at.L1 && canal.at.L2 && canal.at.T12 && canal.at.L3) {
      const iTip = canal.nearest(canal.at.L1(5 / 6)), iTerm = canal.nearest(midOf(canal.at.L1(1), canal.at.L2(0))), i0 = canal.nearest(midOf(canal.at.T12(1), canal.at.L1(0))), i1 = canal.nearest(canal.at.L3(0.5)), sTip = canal.s[iTip], taper = 15;
      const cordR = i => { const r = 0.23 * canal.ap[i], d = sTip - canal.s[i]; return d >= taper ? r : 0.3 + (r - 0.3) * Math.pow(Math.max(0, d / taper), 0.8); };
      put(new THREE.Mesh(keep(tubeGeometry(P, canal.s, 0, iTip, cordR, 18)), keep(schematicMaterial(COL.cord, 0.6, 4.2))), 21, G.cord);
      ringAt(iTip, COL.cord, 0.5 * canal.ap[iTip] + 0.4, false, G.cord); ringAt(iTerm, COL.term, 0.5 * canal.ap[iTerm] + 0.4, true, G.cord);
      /* range of the conus at term: a thin bar beside the canal, from T12/L1 to L3 */
      const off = new THREE.Vector3(-0.62, 0.5, 0), Pb = [], sb = []; for (let i = i0; i <= i1; i++) { Pb.push(P[i].clone().addScaledVector(off, 0.5 * canal.ap[i] + 2.2)); sb.push(canal.s[i]); }
      const barMat = keep(markMaterial(COL.term, 0.95)); put(new THREE.Mesh(keep(tubeGeometry(Pb, sb, 0, Pb.length - 1, () => 0.42, 8)), barMat), 22, G.cord);
      const capG = keep(new THREE.SphereGeometry(1.0, 12, 8)); for (const p of [Pb[0], Pb[Pb.length - 1]]) put(new THREE.Mesh(capG, barMat), 22, G.cord).position.copy(p);
      labels.push({ kind: 'main', mark: 'cord', short: 'Conus over 1 y: L1', text: 'Conus over 1 year: L1', small: 'median L1 · cord is schematic', anchor: P[iTip], colour: COL.cord },
        { kind: 'main', mark: 'cord', short: 'Conus at term: L1 to L2', text: 'Conus at term: L1 to L2', small: 'range T12/L1 to L3 · sources differ', anchor: Pb[iTerm - i0] || P[iTerm], colour: COL.term });
      info = { conus: 'lower third of L1 (set)', term: 'L1/L2 disc (set)', termRange: 'T12/L1 disc to mid L3 (set)' };
    }
    const iEnd = canal.sacEnd, sEnd = canal.s[iEnd];
    put(new THREE.Mesh(keep(tubeGeometry(P, canal.s, 0, iEnd, i => { const r = 0.4 * canal.ap[i], d = sEnd - canal.s[i]; return d >= 9 ? r : r * Math.sqrt(Math.max(0, 1 - (1 - d / 9) * (1 - d / 9))); }, 22)), keep(schematicMaterial(COL.sac, 0.34, 6))), 20, G.sac);
    labels.push({ kind: 'main', mark: 'sac', short: 'Sac ends: upper S2', text: 'Dural sac ends about upper S2', small: 'mid L5 to mid S3 · sources differ', anchor: P[iEnd], colour: COL.sac });
    info.sac = levels.nameAt(P[iEnd]).short;                      /* read back from the model as a check: should say upper S2 */
    /* intercristal line: between the highest points of the two iliac crests of the kit pelvis */
    const top = id => { const b = kit.bones[id]; if (!b) return null; const p = b.geometry.attributes.position.array; let bi = 2; for (let i = 2; i < p.length; i += 3) if (p[i] > p[bi]) bi = i; return tx(new THREE.Vector3(p[bi - 2], p[bi - 1], p[bi]), fit.Mp); };
    const cl = top('hip_l'), cr = top('hip_r');
    if (cl && cr) { const dir = cl.clone().sub(cr).normalize(), e0 = cr.clone().addScaledVector(dir, -15), e1 = cl.clone().addScaledVector(dir, 15), m = keep(markMaterial(COL.crest, 0.95)), mid = midOf(cl, cr);
      put(new THREE.Mesh(keep(tubeGeometry([e0, e1], [0, e0.distanceTo(e1)], 0, 1, () => 0.6, 8)), m), 22, G.crest);
      const dot = keep(new THREE.SphereGeometry(1.5, 14, 10)); for (const p of [cl, cr]) put(new THREE.Mesh(dot, m), 22, G.crest).position.copy(p);
      info.crest = levels.nameAt(mid);
      labels.push({ kind: 'main', mark: 'crest', short: 'Intercristal: ' + info.crest.short, text: 'Intercristal line: ' + info.crest.short + ' in this model', small: 'neonate L4/L5 · child L5 · sources differ', anchors: [e0, e1], anchor: e1, colour: COL.crest }); }
    /* sacral hiatus: the caudal entry point, on the membrane between the cornua */
    let hiatusRing = null, hiatusPt = null;
    if (mem) { hiatusPt = tx(mem.hiatus, fit.Mp); hiatusRing = put(new THREE.Mesh(keep(new THREE.RingGeometry(1.5, 2.3, 28)), keep(markMaterial(COL.hiatus))), 24, G.hiatus); hiatusRing.position.copy(hiatusPt);
      labels.push({ kind: 'main', mark: 'hiatus', short: 'Sacral hiatus', text: 'Sacral hiatus: caudal entry point', small: 'shape from an adult scan: unresolved', anchor: hiatusPt, colour: COL.hiatus },
        { kind: 'main', mark: 'hiatus', short: 'Membrane (ligament)', text: 'Sacrococcygeal membrane (ligament)', small: 'closes the hiatus', anchor: tx(mem.mid, fit.Mp), colour: COL.membrane }); }
    /* support: a plain table or seat, so that the child does not float */
    const box = new THREE.Box3(), v = new THREE.Vector3(), sample = []; let seatBack = -1e9, calf = -1e9;
    for (let i = 0; i < body.P.length; i += 3) { v.set(body.P[i], body.P[i + 1], body.P[i + 2]).applyMatrix4(body.toRoom); box.expandByPoint(v); if (i % 15 === 0 && (body.pose === 'sitting' ? v.z > -60 : body.P[i + 2] > HIP_JOINT_Z - 95)) sample.push(v.x, v.y, v.z); if (v.z < 70 && v.y > seatBack) seatBack = v.y; if (v.z < -45 && v.y > calf) calf = v.y; }
    const support = new THREE.Group(); scene.add(support);
    const pad = (xa, xb, ya, yb, r, thick) => { const sh = new THREE.Shape(); sh.moveTo(xa + r, ya); sh.lineTo(xb - r, ya); sh.quadraticCurveTo(xb, ya, xb, ya + r); sh.lineTo(xb, yb - r); sh.quadraticCurveTo(xb, yb, xb - r, yb); sh.lineTo(xa + r, yb); sh.quadraticCurveTo(xa, yb, xa, yb - r); sh.lineTo(xa, ya + r); sh.quadraticCurveTo(xa, ya, xa + r, ya);
      const m = new THREE.Mesh(keep(new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelSize: 4, bevelThickness: 4, bevelSegments: 3, curveSegments: 10 })), matSupport); m.position.z = -thick - 4.5; support.add(m); };
    if (body.pose === 'sitting') pad(box.min.x - 26, box.max.x + 26, calf > -1e8 ? calf + 8 : box.min.y + 120, seatBack + 30, 22, 38);
    else pad(box.min.x - 36, box.max.x + 36, box.min.y - 36, box.max.y + 36, 46, 12);
    /* labels */
    for (const L of labels) { const d = h('div', 'bsp-lab' + (L.kind === 'tag' ? ' tag' : ''), L.kind === 'tag' ? L.text : null); d.style.borderLeftColor = L.colour;
      if (L.kind !== 'tag') { const lg = h('span', 'bsp-long', L.text); if (L.small) lg.append(h('small', '', L.small)); d.append(lg, h('span', 'bsp-short', L.short || L.text)); }
      const ln = document.createElementNS(SVGNS, 'line'), dot = document.createElementNS(SVGNS, 'circle'); ln.setAttribute('stroke', 'rgba(233,238,248,.6)'); ln.setAttribute('stroke-width', '1.1'); dot.setAttribute('r', L.kind === 'tag' ? '2.1' : '2.6'); dot.setAttribute('fill', L.colour); dot.setAttribute('stroke', '#0B1020'); dot.setAttribute('stroke-width', '1');
      labs.append(d); lines.append(ln, dot); L.el = d; L.ln = ln; L.dot = dot; L.w = 0; }
    const centre = box.getCenter(new THREE.Vector3());
    cur = { sample, worldQInv: new THREE.Quaternion().setFromRotationMatrix(body.toRoom).invert(), kit, body, fit, own, G, labels, levels, canal, info, support, hiatusRing, mem, centre, hiatusRoom: (hiatusPt || levels.centre.S1).clone().applyMatrix4(body.toRoom),
      top: levels.centre[fit.topId] || P[0], bottom: levels.centre.S1 };
    own.push({ dispose() { scene.remove(support); } });
    writeText(); relayout = true;
  }

  /* ---- words under the stage ---- */
  function writeText() {
    const f = cur.fit, i = cur.info, li = html => { const e = h('li'); e.innerHTML = html; return e; };
    stage.setAttribute('aria-label', 'See-through child of about 1 year, ' + (state.pose === 'sitting' ? 'sitting' : 'lying on the left side with the knees drawn up') + ', with the spine, sacrum and pelvis shown inside the body.');
    lev.textContent = ''; src.textContent = '';
    lev.append(
      li('<b>Conus.</b> Usually ends at L1 to L2 at term (mode L1/L2, range T12/L1 to L3). In older children the median is L1. <em>Sources differ:</em> some reviews give L3 at birth.'),
      li('<b>Dural sac.</b> Ends at about upper S2, from mid L5 to mid S3. <em>Sources differ:</em> some reviews give S3 to S4 at birth.'),
      li('<b>Intercristal line.</b> Crosses L4/L5 in the prone neonate and upper L5 when flexed; in children the median is L5. In this model it crosses ' + (i.crest ? i.crest.text : 'an unknown level') + ' (adult-form pelvis: illustrative). <em>Sources differ.</em>'),
      li('<b>Sacral hiatus and membrane.</b> The cornua stand either side of the hiatus and the sacrococcygeal ligament closes it. The hiatus drawn here is the short, low hiatus of the adult scan: <em>unresolved</em> for children.'));
    const s = h('summary', '', 'Sources and limits'), u1 = h('ul'), u2 = h('ul'), h1 = h('h4', '', 'Where each level comes from'), h2 = h('h4', '', 'Limits of this model');
    u1.append(
      li('Conus at term, L1 to L2 (mode L1/L2, range T12/L1 to L3, 105 neonates): Hill and Gibson 1995. L1 to L3, at L2 or lower in 36%: Baxter 2016. Above L2 in 92%: Sahin 1997. Key: scoping review, "Conus at term".'),
      li('Conus in children, median L1: Tame and Burstal 2003. Lower third of L1: Jung 2016. Drawn at the lower third of L1.'),
      li('Sources differ on the conus at birth: Merella 2019 and a consensus table give about L3 with no primary source. Recorded in the scoping review and in OPEN-QUESTIONS (6 December 2026).'),
      li('Dural sac, about upper S2 (mid L5 to mid S3; ultrasound, 317 children): Shin 2009. Changes little with age: Jung 2016. Sources differ: some reviews give S3 to S4 at birth; no imaging value was found for the term neonate. Key: paed3d anatomy sources.'),
      li('Intercristal line, L4/L5 prone and upper L5 flexed (39 neonatal cadavers): van Schoor 2014. Children, median L5: Tame and Burstal 2003; mid L5: Jung 2016. Under 2 years the conus lies only 1.5 to 2.5 vertebral heights above the line: Jung 2016. Which level to draw for infants is an open question for the clinical lead.'),
      li('Sacral hiatus, cornua and sacrococcygeal ligament; left lateral position with hips and knees flexed: verified brief paediatric-caudal.json (RA-UK). Coccyx still cartilage before about 2 years: Meylani 2025.'));
    u2.append(
      li('Body: MakeHuman figure of about 1 year (CC0), posed. It is an illustrative surface, not a scan of a child.'),
      li('Bone: the Z-Anatomy / BodyParts3D adult scan (CC BY-SA 4.0 and CC BY-SA 2.1 Japan), reshaped to child proportions ("infant" set of the bone kit, build ' + f.build + '). It is not verified infant anatomy. Every bone is drawn in plain bone colour; discs and the coccyx in cartilage colour.'),
      li('Scale: the whole kit is used at one uniform scale, factor ' + f.k.toFixed(2) + ', chosen so that the tip of the T1 spinous process meets the base of the neck with the hip sockets at the height of the hip joints of the body.'),
      li('Placement: the pelvis is tilted forwards by ' + f.pelvis.tilt.toFixed(0) + ' degrees about the hip joints so that the sacrum lies under the skin above the natal cleft. Each vertebra is one rigid piece, turned on the one below by ' + Math.min(...f.theta).toFixed(1) + ' to ' + Math.max(...f.theta).toFixed(1) + ' degrees, so that every spinous tip lies a few millimetres under the skin of the back. These are settings of the model, not measurements of a child.')
      , li('The kit pelvis is narrower than the hips of the body, so only the height of the hip joints is matched. The kit starts at T1: no neck vertebrae are drawn.'),
      li('Spinal cord and dural sac are schematic shapes placed in the canal of the kit; only the level at which each ends is sourced.'),
      li('The membrane follows the hiatus of the adult scan, which is short and low (apex at S5). The hiatus of a child is usually longer. Unresolved; listed for the clinical lead.'),
      li(state.pose === 'sitting' ? 'The sitting pose is a geometric pose. It is not a usual position for a child of this age.' : 'In the left lateral pose the folded groin skin of the body cuts about 1 mm into the front of the right pubic bone of the kit. It is at the front of the pelvis and does not show through the skin of the back.'),
      li('No needle depth, distance or angle may be taken from this model.'));
    src.append(s, h1, u1, h2, u2);
  }

  /* ---- camera ---- */
  /* The label column needs a band on the right of the stage. The picture is slid to the left by half of it (a view offset, so
     that the figure still turns about its own middle). */
  const dockWidth = W => !state.labels ? 0 : W < 560 ? Math.min(150, W * 0.42) : Math.min(300, W * 0.3);
  function slide() { const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; const off = Math.round(dockWidth(W) / 2); if (off) camera.setViewOffset(W, H, off, 0, W, H); else camera.clearViewOffset(); dirty = relayout = true; }
  /* The camera is set so that the outline of the body (in the sitting pose: head to seat) fills the free part of the stage. */
  function applyView(name) {
    if (!cur) return; const V = VIEWS[name] || VIEWS.back, d = new THREE.Vector3().fromArray(V.dir[state.pose]).transformDirection(world.matrix), asp = camera.aspect || 1, tanV = Math.tan(FOV * Math.PI / 360);
    const W = stage.clientWidth || 1, reserve = dockWidth(W), right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), d).normalize();
    let target = cur.hiatusRoom.clone(), dist = 175;
    if (!V.close) { const up = new THREE.Vector3().crossVectors(d, right), S = cur.sample; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z1 = -1e9;
      for (let i = 0; i < S.length; i += 3) { const x = S[i] * right.x + S[i + 1] * right.y + S[i + 2] * right.z, y = S[i] * up.x + S[i + 1] * up.y + S[i + 2] * up.z, z = S[i] * d.x + S[i + 1] * d.y + S[i + 2] * d.z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z > z1) z1 = z; }
      const zc = cur.centre.dot(d); target = right.clone().multiplyScalar((x0 + x1) / 2).addScaledVector(up, (y0 + y1) / 2).addScaledVector(d, zc);
      dist = Math.max((y1 - y0) / 2 * 1.06 / tanV, (x1 - x0) / 2 * 1.05 / (tanV * asp * (1 - reserve / W))) + (z1 - zc) * 0.7; }
    controls.target.copy(target); camera.position.copy(target).addScaledVector(d, dist); camera.lookAt(target); controls.update(); dirty = relayout = true;
  }

  /* ---- labels: level tags close to the column on one side, the other labels in a column on the far side ---- */
  const pv = new THREE.Vector3();
  const toScreen = (p, W, H) => { pv.copy(p).applyMatrix4(world.matrix).project(camera); return [(pv.x * 0.5 + 0.5) * W, (-pv.y * 0.5 + 0.5) * H, pv.z]; };
  function layout() {
    if (!cur) return; const W = stage.clientWidth, H = stage.clientHeight, L = cur.labels; if (!W || !H) return;
    const hideAll = !state.labels || !!load.textContent;
    for (const a of L) { a.show = !hideAll && markShown(a.mark);
      if (a.show) { let s = toScreen(a.anchor, W, H); if (a.anchors) for (const q of a.anchors) { const t = toScreen(q, W, H); if (t[0] > s[0]) s = t; } a.ax = s[0]; a.ay = s[1]; if (s[2] > 1 || a.ax < 6 || a.ax > W - 6 || a.ay < 6 || a.ay > H - 6) a.show = false; }
      if (a.show && !a.w) { a.el.style.display = ''; a.w = a.el.offsetWidth; a.hh = a.el.offsetHeight; } }
    const t = toScreen(cur.top, W, H), b = toScreen(cur.bottom, W, H); let dx = b[0] - t[0], dy = b[1] - t[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    let nx = dy, ny = -dx; if (nx * 0.75 - ny * 0.66 < 0) { nx = -nx; ny = -ny; }                    /* the side the main labels go: right of an upright column, above a lying one */
    const placed = [], hit = (r, q) => r[0] < q[2] + 1 && r[2] > q[0] - 1 && r[1] < q[3] - 1.5 && r[3] > q[1] + 1.5;
    for (const a of L) if (a.kind === 'tag' && a.show) { const ext = Math.abs(nx) * a.w + Math.abs(ny) * a.hh; let ok = false;
      for (let s = 0; s < 3 && !ok; s++) { const off = 34 + ext / 2 + s * (ext + 4), cx = a.ax - nx * off, cy = a.ay - ny * off, r = [cx - a.w / 2, cy - a.hh / 2, cx + a.w / 2, cy + a.hh / 2];
        if (r[0] < 4 || r[1] < 4 || r[2] > W - 4 || r[3] > H - 4 || placed.some(q => hit(r, q))) continue; ok = true; placed.push(r); a.x = r[0]; a.y = r[1]; a.lx = cx + nx * ext / 2; a.ly = cy + ny * ext / 2; }
      a.show = ok; }
    const M = L.filter(a => a.kind === 'main' && a.show);
    if (M.length) { const colW = Math.max(...M.map(a => a.w)), maxAx = Math.max(...M.map(a => a.ax)), minAx = Math.min(...M.map(a => a.ax)), meanY = M.reduce((s, a) => s + a.ay, 0) / M.length, vert = Math.abs(dy) >= Math.abs(dx);
      let xc = Math.min(W - colW - 10, Math.max(maxAx + (W < 560 ? 16 : 50), W - dockWidth(W) - 4)), left = false;
      if (xc < maxAx + 26) { const xl = Math.max(10, Math.min(minAx - 64 - colW, W * 0.34 - colW)); if (xl + colW < minAx - 20) { xc = xl; left = true; } }
      const gap = 6, total = M.reduce((s, a) => s + a.hh, 0) + gap * (M.length - 1), yc = Math.max(total / 2 + 8, Math.min(H - total / 2 - 8, meanY - (vert ? 0 : 84)));
      const edge = left ? xc + colW : xc; M.sort((p, q) => (p.ay - yc) / Math.max(24, Math.abs(edge - p.ax)) - (q.ay - yc) / Math.max(24, Math.abs(edge - q.ax)));
      let y = yc - total / 2; for (const a of M) { a.x = left ? xc + colW - a.w : xc; a.y = y; a.lx = left ? a.x + a.w + 1 : a.x - 1; a.ly = y + a.hh / 2; y += a.hh + gap; } }
    for (const a of L) { const on = a.show; a.el.style.display = on ? '' : 'none'; a.ln.style.display = a.dot.style.display = on ? '' : 'none'; if (!on) continue;
      a.el.style.transform = 'translate(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px)'; a.ln.setAttribute('x1', a.ax.toFixed(1)); a.ln.setAttribute('y1', a.ay.toFixed(1)); a.ln.setAttribute('x2', a.lx.toFixed(1)); a.ln.setAttribute('y2', a.ly.toFixed(1)); a.dot.setAttribute('cx', a.ax.toFixed(1)); a.dot.setAttribute('cy', a.ay.toFixed(1)); }
  }

  /* ---- drawing ---- */
  function resize() { const w = stage.clientWidth, hh = stage.clientHeight; if (!w || !hh) return; stage.classList.toggle('bsp-narrow', w < 560); renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); slide(); if (cur) for (const a of cur.labels) a.w = 0; dirty = relayout = true; }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null; if (ro) ro.observe(stage); else window.addEventListener('resize', resize);
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; }) : null; if (io) io.observe(stage);
  function frame() {
    raf = requestAnimationFrame(frame); if (disposed || !cur || !onScreen || document.hidden) return;
    controls.autoRotate = state.autoRotate; if (controls.update()) dirty = true;
    if (!dirty && !relayout) return;
    if (cur.hiatusRing) { const r = cur.hiatusRing, d = camera.position.distanceTo(cur.hiatusRoom), ppm = stage.clientHeight / (2 * Math.tan(FOV * Math.PI / 360) * d); r.quaternion.copy(camera.quaternion).premultiply(cur.worldQInv); r.scale.setScalar(Math.max(1, 6.5 / (ppm * 2.3))); }
    renderer.render(scene, camera); layout(); dirty = relayout = false;
  }

  /* ---- controls ---- */
  function syncUi() {
    for (const p in poseBtns) poseBtns[p].setAttribute('aria-pressed', String(p === state.pose));
    for (const v in viewBtns) viewBtns[v].setAttribute('aria-pressed', String(v === state.view));
    for (const k in markBtns) markBtns[k].setAttribute('aria-pressed', String(state.marks[k]));
    autoBtn.setAttribute('aria-pressed', String(state.autoRotate)); labBtn.setAttribute('aria-pressed', String(state.labels));
  }
  function setSkinOpacity(o) { state.opacity = Math.max(0.05, Math.min(1, +o || 0)); skin.shared.uOpacity.value = state.opacity; const t = Math.max(0, Math.min(1, (state.opacity - 0.7) / 0.3)); skin.overBone.uniforms.uMul.value = 0.5 + 0.5 * t * t * (3 - 2 * t); range.value = String(Math.round(state.opacity * 100)); if (cur) for (const k of ['cord', 'sac']) if (cur.G[k]) cur.G[k].visible = markShown(k); dirty = relayout = true; }
  function setAutoRotate(on) { state.autoRotate = !!on; syncUi(); dirty = true; }
  function setLabels(on) { state.labels = !!on; syncUi(); slide(); }
  /* the cord and the dural sac lie inside the body: with the skin at (nearly) solid they are hidden, as they would be in life */
  function markShown(k) { return !!state.marks[k] && !((k === 'cord' || k === 'sac') && state.opacity >= 0.9); }
  function setMark(k, on) { if (!(k in state.marks)) return; state.marks[k] = !!on; if (cur && cur.G[k]) cur.G[k].visible = markShown(k); syncUi(); dirty = relayout = true; }
  function setView(name, keepTurning) { if (!VIEWS[name]) return; state.view = name; if (!keepTurning) state.autoRotate = false; applyView(name); syncUi(); }
  function fail(e) { load.textContent = 'This figure could not be loaded. ' + (e && e.message ? e.message : ''); if (typeof console !== 'undefined') console.error(e); }
  async function showPose(pose) {
    const my = ++token; load.textContent = 'Loading the body and the bones…'; relayout = true;
    const [kit, body] = await Promise.all([loadKit(), loadBody(pose)]); if (disposed || my !== token) return;
    load.textContent = 'Fitting the spine to the body…'; await new Promise(r => setTimeout(r, 30)); if (disposed || my !== token) return;
    const fit = await fitFor(kit, pose); if (disposed || my !== token) return;
    state.pose = pose; build(kit, body, fit); load.textContent = ''; resize(); applyView(state.view); syncUi();
  }
  function setPose(pose) { if (!POSES[pose]) return Promise.resolve(); if (cur && pose === state.pose && !load.textContent) return Promise.resolve(); return showPose(pose).catch(e => { fail(e); throw e; }); }
  function dispose() {
    if (disposed) return; disposed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); else window.removeEventListener('resize', resize); if (io) io.disconnect();
    stage.removeEventListener('pointerdown', zoomOn); stage.removeEventListener('pointerleave', zoomOff);
    clearBuild(); controls.dispose(); for (const m of mats) m.dispose(); fibres.dispose(); if (membraneCache && membraneCache.geometry) membraneCache.geometry.dispose();
    renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); root.remove();     /* kit geometry is shared and stays with spinekit.js */
  }
  /* numbers for checking a build (not part of the public interface) */
  function _debug(dense) {
    if (!cur) return null; const f = cur.fit, out = { build: f.build, k: f.k, pose: state.pose, tilt: f.pelvis.tilt, pelvis: { upper: f.pelvis.upperDepth, lower: f.pelvis.lowerDepth, front: f.pelvis.frontClear }, theta: f.theta, penetration: f.penetration,
      tips: f.tips.map(t => t.id + ':' + t.depth).join(' '), info: cur.info, membrane: cur.mem ? { lengthMm: cur.mem.lengthMm, openNodes: cur.mem.openNodes, nodes: cur.mem.nodes } : null, sacralCanalSamples: cur.canal.sacralFound, bones: {} };
    /* inside or outside the skin by counting crossings of two rays (the nearest-point sign is unreliable in the groin creases) */
    const e = new THREE.Vector3(), SP = cur.body.P, SI = cur.body.I, crossings = (o, dx, dy, dz) => { let n = 0;
      for (let t = 0; t < SI.length; t += 3) { const a = SI[t] * 3, b = SI[t + 1] * 3, c = SI[t + 2] * 3, e1x = SP[b] - SP[a], e1y = SP[b + 1] - SP[a + 1], e1z = SP[b + 2] - SP[a + 2], e2x = SP[c] - SP[a], e2y = SP[c + 1] - SP[a + 1], e2z = SP[c + 2] - SP[a + 2];
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
        const tx_ = o.x - SP[a], ty_ = o.y - SP[a + 1], tz_ = o.z - SP[a + 2], u = (tx_ * px + ty_ * py + tz_ * pz) / det; if (u < 0 || u > 1) continue;
        const qx = ty_ * e1z - tz_ * e1y, qy = tz_ * e1x - tx_ * e1z, qz = tx_ * e1y - ty_ * e1x, w = (dx * qx + dy * qy + dz * qz) / det; if (w < 0 || u + w > 1) continue; if ((e2x * qx + e2y * qy + e2z * qz) / det > 1e-6) n++; } return n; };
    for (const id of Object.keys(f.mats)) { const p = cur.kit.bones[id].geometry.attributes.position.array, M = f.mats[id], step = 3 * Math.max(1, Math.round(p.length / 3 / (dense || 260))); let mn = 1e9, outside = 0, n = 0, far = 0;
      for (let i = 0; i < p.length; i += step) { e.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(M); const d = Math.abs(f.field.depth(e.x, e.y, e.z)); n++; if (d < mn) mn = d; if (crossings(e, 0.02, 1, 0.03) % 2 === 0 && crossings(e, e.x > 0 ? 1 : -1, 0.05, 0.02) % 2 === 0) { outside++; if (d > far) far = d; } }
      out.bones[id] = { nearestSkinMm: +mn.toFixed(2), outside, outsideByMm: +far.toFixed(2), sampled: n }; }
    out.labels = cur.labels.filter(a => a.show).map(a => ({ t: a.text, x: Math.round(a.x), y: Math.round(a.y), w: a.w, h: a.hh })); return out;
  }

  syncUi(); setSkinOpacity(state.opacity); resize(); raf = requestAnimationFrame(frame);
  const ready = showPose(state.pose).catch(e => { fail(e); throw e; });
  /* turn the camera round the figure by a set angle (checks only) */
  function _turn(deg) { const o = camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 0, 1), deg * Math.PI / 180); camera.position.copy(controls.target).add(o); controls.update(); dirty = relayout = true; }
  return { ready, setPose, setView, setAutoRotate, setLabels, setMark, setSkinOpacity, getState: () => JSON.parse(JSON.stringify(state)), dispose, _debug, _turn };
}
