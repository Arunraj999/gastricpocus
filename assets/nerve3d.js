/* NORA² FND-01 "Inside the sciatic nerve": the 3D cutaway (three.js). Loaded only when the reader asks for the tour or the 3D view.
   Scene 1 is a locator built from sourced adult geometry (media/model3d/nerve/, Z-Anatomy CC BY-SA 4.0 on BodyParts3D CC BY-SA 2.1 Japan),
   cropped by height only. Scenes 2 to 4 are a teaching construction drawn from the one shared geometry in nervemodel.js, so every
   outline equals the transverse section beside it. Nothing moves away from its anatomical position: the inner layers "come out"
   because the cut edge of each outer layer is drawn back towards the hip. Rules built in: no needle; no "safe" zone; the
   endoneurium is never a sleeve; the shared sheath and each epineurium are separate layers; no scale bar. */
import * as THREE from './vendor/three.module.min.js';
import { muscleFibreGeometry, muscleFibreMaterial } from './musclefibre.js';
import { LV, TAU, sstep, cell2 } from './nervemodel.js';
const PACK = new URL('../media/model3d/nerve/', import.meta.url).href, DEG = Math.PI / 180, S0 = 33, PSI = 0.70, CYAN = 0x3FE0F0, FOV = 30, WALL = 0.24;
const L3 = (u, v, s) => new THREE.Vector3(u, S0 - s, v), lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* ---------------------------------------------- geometry helpers ---------------------------------------------- */
/* swept surface: ring(theta, s) -> [u, v]. Columns wrap. o.th(j, s) remaps columns; o.keep(j, k, sMid) masks quads; o.flip faces inwards. */
function grid(ring, n, s0, s1, ds, o = {}) {
  const m = Math.max(1, Math.round((s1 - s0) / ds)), W = n + 1, cnt = W * (m + 1), P = new Float32Array(cnt * 3), N = new Float32Array(cnt * 3), U = new Float32Array(cnt * 2), A = new Float32Array(cnt), idx = [];
  const th = o.th || ((j) => j / n * TAU), sg = o.flip ? -1 : 1, ru = o.ru || 1, tv = o.tv || 4;
  for (let k = 0; k <= m; k++) { const s = s0 + (s1 - s0) * k / m; for (let j = 0; j <= n; j++) { const p = ring(th(j, s), s), i = k * W + j; P[i * 3] = p[0]; P[i * 3 + 1] = S0 - s; P[i * 3 + 2] = p[1]; U[i * 2] = j / n * ru; U[i * 2 + 1] = s / tv; A[i] = s; } }
  const v = (k, j, c) => P[(k * W + j) * 3 + c];
  for (let k = 0; k <= m; k++) for (let j = 0; j <= n; j++) { const jp = j === n ? 1 : j + 1, jm = j === 0 ? n - 1 : j - 1, kp = Math.min(m, k + 1), km = Math.max(0, k - 1);
    const ax = v(k, jp, 0) - v(k, jm, 0), ay = v(k, jp, 1) - v(k, jm, 1), az = v(k, jp, 2) - v(k, jm, 2), bx = v(kp, j, 0) - v(km, j, 0), by = v(kp, j, 1) - v(km, j, 1), bz = v(kp, j, 2) - v(km, j, 2);
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1, i = (k * W + j) * 3; N[i] = sg * nx / l; N[i + 1] = sg * ny / l; N[i + 2] = sg * nz / l; }
  for (let k = 0; k < m; k++) { const sm = s0 + (s1 - s0) * (k + 0.5) / m; for (let j = 0; j < n; j++) { if (o.keep && !o.keep(j, k, sm)) continue; const a = k * W + j, b = a + 1, c = a + W, d = c + 1; if (o.flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); } }
  return { P, N, U, A, idx, W, m, n, s0, s1 };
}
/* the cut edge of a shell: joins the outer and inner grids along column j between rows k0 and k1 */
function rimPart(go, gi, j, k0, k1) {
  const q = k1 - k0, P = new Float32Array((q + 1) * 6), N = new Float32Array((q + 1) * 6), U = new Float32Array((q + 1) * 4), A = new Float32Array((q + 1) * 2), idx = [], g = (G, k, c) => G.P[(k * G.W + j) * 3 + c];
  for (let k = k0; k <= k1; k++) { const o = (k - k0) * 2, kp = Math.min(k1, k + 1), km = Math.max(k0, k - 1), t = [0, 1, 2].map(c => g(go, kp, c) - g(go, km, c)), r = [0, 1, 2].map(c => g(gi, k, c) - g(go, k, c));
    const nx = r[1] * t[2] - r[2] * t[1], ny = r[2] * t[0] - r[0] * t[2], nz = r[0] * t[1] - r[1] * t[0], l = Math.hypot(nx, ny, nz) || 1;
    for (let c = 0; c < 3; c++) { P[o * 3 + c] = g(go, k, c); P[(o + 1) * 3 + c] = g(gi, k, c); } for (const e of [o, o + 1]) { N[e * 3] = nx / l; N[e * 3 + 1] = ny / l; N[e * 3 + 2] = nz / l; A[e] = go.A[k * go.W + j]; U[e * 2 + 1] = A[e] / 4; } U[(o + 1) * 2] = 0.06; }
  for (let k = 0; k < q; k++) { const a = k * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  return { P, N, U, A, idx };
}
/* flat ring or disc at level s between two outlines given as [u, v] lists of equal length (inner null = disc); normal faces distally */
function annulus(outer, inner, s, uv, keep) {
  const n = outer.length, P = new Float32Array(n * 6), N = new Float32Array(n * 6), U = new Float32Array(n * 4), A = new Float32Array(n * 2).fill(s), idx = []; let cx = 0, cy = 0; for (const p of outer) { cx += p[0] / n; cy += p[1] / n; }
  for (let j = 0; j < n; j++) { const a = outer[j], b = inner ? inner[j] : [cx, cy], q = [a, b]; for (let e = 0; e < 2; e++) { const i = j * 2 + e, w = uv(q[e][0], q[e][1]); P[i * 3] = q[e][0]; P[i * 3 + 1] = S0 - s; P[i * 3 + 2] = q[e][1]; N[i * 3 + 1] = -1; U[i * 2] = w[0]; U[i * 2 + 1] = w[1]; } }
  for (let j = 0; j < n; j++) { if (keep && !keep(j)) continue; const j1 = (j + 1) % n, a = j * 2, b = j1 * 2, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
  return { P, N, U, A, idx };
}
function toGeo(...parts) {
  let nv = 0, ni = 0; for (const p of parts) { nv += p.A.length; ni += p.idx.length; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), A = new Float32Array(nv), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0;
  for (const p of parts) { P.set(p.P, vo * 3); N.set(p.N, vo * 3); U.set(p.U, vo * 2); A.set(p.A, vo); for (let i = 0; i < p.idx.length; i++) I[io + i] = p.idx[i] + vo; vo += p.A.length; io += p.idx.length; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('aS', new THREE.BufferAttribute(A, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}
/* tube along any 3D polyline, radius r or r(t) */
function polyTube(pts, rFn, seg = 8) {
  const n = pts.length, P = [], Nn = [], idx = [], T = new THREE.Vector3(), Nv = new THREE.Vector3(1, 0, 0), B = new THREE.Vector3(), tmp = new THREE.Vector3();
  for (let i = 0; i < n; i++) { T.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); if (i === 0 && Math.abs(T.x) > 0.9) Nv.set(0, 0, 1); Nv.sub(tmp.copy(T).multiplyScalar(Nv.dot(T))).normalize(); B.crossVectors(T, Nv);
    const r = typeof rFn === 'function' ? rFn(i / (n - 1)) : rFn; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a), nx = Nv.x * c + B.x * s, ny = Nv.y * c + B.y * s, nz = Nv.z * c + B.z * s; P.push(pts[i].x + nx * r, pts[i].y + ny * r, pts[i].z + nz * r); Nn.push(nx, ny, nz); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(idx); return g;
}
/* the free edge of a layer that has been drawn back: the wall rolls into a soft rounded rim, with looser gathers behind it on a thin
   layer, so that the edge reads as tissue pushed back like a cuff and never as a cut. ring(a, s) -> [u, v]; cen(s) -> [u, v];
   inner (optional) is the inner face of a thick wall; lev(a) shifts the level of the edge round the circumference. */
function softRim(o) {
  const n = o.n || 96, nq = 12, W = n + 1, beads = [{ back: 0, k: 1 }]; for (let g = 1; g <= (o.gathers || 0); g++) beads.push({ back: o.r * (2.3 * g + 0.4), k: 0.82 - 0.2 * g });
  const cnt = beads.length * W * (nq + 1), P = new Float32Array(cnt * 3), N = new Float32Array(cnt * 3), U = new Float32Array(cnt * 2), A = new Float32Array(cnt), idx = [], sd = o.seed || 0, ru = o.ru || 1, tv = o.tv || 4; let v0 = 0;
  for (const b of beads) {
    for (let j = 0; j <= n; j++) { const a = j / n * TAU, wob = 1 + 0.2 * Math.sin(3 * a + sd * 1.7 + b.back) + 0.12 * Math.sin(7 * a + sd * 2.9), s = o.s + (o.lev ? o.lev(a) : 0) - b.back * (1 + 0.25 * Math.sin(2 * a + sd + b.back * 3)), c = o.cen(s), p = o.ring(a, s), q = o.inner && !b.back ? o.inner(a, s) : null;
      let nu = p[0] - c[0], nv = p[1] - c[1]; const nl = Math.hypot(nu, nv) || 1; nu /= nl; nv /= nl;
      const t = q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 0, rr = q ? t / 2 + o.r * wob : o.r * b.k * wob, ra = rr * (o.tall || 1.35), off = q ? -t / 2 : (o.out == null ? 0.45 : o.out) * rr;
      for (let i = 0; i <= nq; i++) { const ps = i / nq * TAU, cs = Math.cos(ps), sn = Math.sin(ps), e = v0 + j * (nq + 1) + i, ro = off + rr * cs, nx = cs / rr, ny = sn / ra, l = Math.hypot(nx, ny) || 1;
        P[e * 3] = p[0] + nu * ro; P[e * 3 + 1] = S0 - (s + ra * sn); P[e * 3 + 2] = p[1] + nv * ro; N[e * 3] = nu * nx / l; N[e * 3 + 1] = -ny / l; N[e * 3 + 2] = nv * nx / l; U[e * 2] = j / n * ru; U[e * 2 + 1] = (s + ra * sn) / tv; } }
    for (let j = 0; j < n; j++) for (let i = 0; i < nq; i++) { const a = v0 + j * (nq + 1) + i, bb = a + 1, c = a + nq + 1, d = c + 1; idx.push(a, c, bb, bb, c, d); }
    v0 += W * (nq + 1);
  }
  return { P, N, U, A, idx };
}
/* the peel: a wall cut lengthwise into strips, each folding back on its own base like the skin of a banana. outer(th, s) -> [u, v];
   inner the same for a wall with thickness (none = a thin membrane, one surface seen from both sides). set(front, phi) folds everything
   distal to `front` back through the angle phi; proximal to the front the strip lies in its own place, so nothing is moved or removed. */
function peelStrip(o) {
  const nc = o.nc || 10, m = Math.max(2, Math.round((o.s1 - o.s0) / (o.ds || 0.4))), W = nc + 1, rows = m + 1, ru = o.ru || 1, tv = o.tv || 4;
  const sK = k => o.s0 + (o.s1 - o.s0) * k / m, sm = o.s1 - (o.s1 - o.s0) * 0.25, AJ = o.ang || ((j) => o.a0 + (o.a1 - o.a0) * j / nc), aK = (j, k) => AJ(j, sK(k)), am = AJ(nc / 2, sm);
  const pa = o.outer(am - 0.02, sm), pb = o.outer(am + 0.02, sm); let tx = pb[0] - pa[0], ty = pb[1] - pa[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
  const er = [ty, -tx], et = [tx, ty], cm = []; for (let k = 0; k <= m; k++) cm.push(o.outer(aK(nc / 2, k), sK(k)));
  const patches = [], patch = (cols, rws, f, flip) => { const R = new Float32Array(cols * rws * 3), UV = new Float32Array(cols * rws * 2); for (let r = 0; r < rws; r++) for (let c = 0; c < cols; c++) { const q = f(c, r), i = r * cols + c; R[i * 3] = q[0]; R[i * 3 + 1] = q[1]; R[i * 3 + 2] = q[2]; UV[i * 2] = q[3]; UV[i * 2 + 1] = q[4]; } patches.push({ cols, rws, R, UV, flip }); };
  patch(W, rows, (j, k) => { const q = o.outer(aK(j, k), sK(k)); return [q[0], q[1], k, aK(j, k) / TAU * ru, sK(k) / tv]; }, false);
  if (o.inner) {
    patch(W, rows, (j, k) => { const q = o.inner(aK(j, k), sK(k)); return [q[0], q[1], k, aK(j, k) / TAU * ru, sK(k) / tv]; }, true);
    for (const [j, flip] of [[0, true], [nc, false]]) patch(2, rows, (c, k) => { const q = (c ? o.inner : o.outer)(aK(j, k), sK(k)); return [q[0], q[1], k, aK(j, k) / TAU * ru + c * 0.05, sK(k) / tv]; }, flip);
    patch(W, 2, (j, r) => { const q = (r ? o.inner : o.outer)(aK(j, m), o.s1); return [q[0], q[1], m, aK(j, m) / TAU * ru, o.s1 / tv + r * 0.02]; }, false);
  }
  let nv = 0, ni = 0; for (const q of patches) { q.off = nv; nv += q.cols * q.rws; ni += (q.cols - 1) * (q.rws - 1) * 6; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), A = new Float32Array(nv), I = new Uint16Array(ni); let io = 0;
  for (const q of patches) { U.set(q.UV, q.off * 2); for (let i = 0; i < q.cols * q.rws; i++) A[q.off + i] = sK(q.R[i * 3 + 2]);
    for (let r = 0; r < q.rws - 1; r++) for (let c = 0; c < q.cols - 1; c++) { const a = q.off + r * q.cols + c, b = a + 1, e = a + q.cols, d = e + 1; if (q.flip) { I[io++] = a; I[io++] = e; I[io++] = b; I[io++] = b; I[io++] = e; I[io++] = d; } else { I[io++] = a; I[io++] = b; I[io++] = e; I[io++] = b; I[io++] = d; I[io++] = e; } } }
  const geo = new THREE.BufferGeometry(), bp = new THREE.BufferAttribute(P, 3), bn = new THREE.BufferAttribute(N, 3); geo.setAttribute('position', bp); geo.setAttribute('normal', bn); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setAttribute('aS', new THREE.BufferAttribute(A, 1)); geo.setIndex(new THREE.BufferAttribute(I, 1));
  const phiK = new Float32Array(rows), xK = new Float32Array(rows), mu = new Float32Array(rows), mv = new Float32Array(rows), ms = new Float32Array(rows), bend = o.bend || 1, curl = o.curl || 0, wr = o.wrinkle || 0, half = Math.hypot(o.outer(AJ(nc, sm), sm)[0] - o.outer(AJ(0, sm), sm)[0], o.outer(AJ(nc, sm), sm)[1] - o.outer(AJ(0, sm), sm)[1]) / 2 || 1, ph0 = am * 7.3; let at = null;
  function set(front, phiMax) {
    const key = front.toFixed(3) + '|' + phiMax.toFixed(3); if (key === at) return; at = key;
    const f = clamp(front, o.s0, o.s1), fk = (f - o.s0) / (o.s1 - o.s0) * m, k0 = Math.min(m - 1, Math.floor(fk)), ft = fk - k0, uf = lerp(cm[k0][0], cm[k0 + 1][0], ft), vf = lerp(cm[k0][1], cm[k0 + 1][1], ft);
    const phi = x => phiMax * (1 - Math.exp(-x / bend)) + curl * x; let Ia = 0, Ib = 0, xp = 0;
    for (let k = 0; k <= m; k++) { const x = sK(k) - f; xK[k] = Math.max(0, x); if (x <= 0) { phiK[k] = 0; mu[k] = cm[k][0]; mv[k] = cm[k][1]; ms[k] = sK(k); continue; }
      const dx = (x - xp) / 6; for (let q = 0; q < 6; q++) { const ph = phi(xp + (q + 0.5) * dx); Ia += Math.cos(ph) * dx; Ib += Math.sin(ph) * dx; } xp = x; phiK[k] = phi(x); mu[k] = uf + Ib * er[0]; mv[k] = vf + Ib * er[1]; ms[k] = f + Ia; }
    for (const q of patches) { const n = q.cols * q.rws; for (let i = 0; i < n; i++) { const k = q.R[i * 3 + 2], ph = phiK[k], du = q.R[i * 3] - cm[k][0], dv = q.R[i * 3 + 1] - cm[k][1], dt = du * et[0] + dv * et[1]; let dr = du * er[0] + dv * er[1]; if (o.flat) dr *= 1 - o.flat * Math.min(1, ph / 1.2); if (wr && xK[k] > 0) { const w = Math.min(1, xK[k] / 2.5), e = dt / half; dr += wr * w * (Math.sin(1.7 * xK[k] + 2.1 * e + ph0) + 0.6 * Math.sin(0.83 * xK[k] - 1.4 * e + ph0 * 1.7)) - (o.lift || 0) * w * e * e; }
        const c = Math.cos(ph), j = (q.off + i) * 3; P[j] = mu[k] + dr * c * er[0] + dt * et[0]; P[j + 1] = S0 - (ms[k] - dr * Math.sin(ph)); P[j + 2] = mv[k] + dr * c * er[1] + dt * et[1]; } }
    for (const q of patches) { const C = q.cols, R = q.rws, g = (r, c, x) => P[(q.off + r * C + c) * 3 + x], sg = q.flip ? -1 : 1;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const c1 = Math.min(C - 1, c + 1), c0 = Math.max(0, c - 1), r1 = Math.min(R - 1, r + 1), r0 = Math.max(0, r - 1);
        const ax = g(r, c1, 0) - g(r, c0, 0), ay = g(r, c1, 1) - g(r, c0, 1), az = g(r, c1, 2) - g(r, c0, 2), bx = g(r1, c, 0) - g(r0, c, 0), by = g(r1, c, 1) - g(r0, c, 1), bz = g(r1, c, 2) - g(r0, c, 2);
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1, j = (q.off + r * C + c) * 3; N[j] = sg * nx / l; N[j + 1] = sg * ny / l; N[j + 2] = sg * nz / l; } }
    bp.needsUpdate = true; bn.needsUpdate = true;
  }
  set(o.s1, 0);
  return { geo, set, pos: (j, k) => new THREE.Vector3(P[(k * W + j) * 3], P[(k * W + j) * 3 + 1], P[(k * W + j) * 3 + 2]), nc, m, rowAt: s => clamp(Math.round((s - o.s0) / (o.s1 - o.s0) * m), 0, m) };
}
/* every layer of the nerve carries its level s on each vertex, so a cut edge is one uniform */
const cutU = () => ({ uCut: { value: 1e3 }, uSoft: { value: 0.01 }, uGhost: { value: 0 }, uEnd: { value: 1e3 } });
function cutMat(mat) {
  const U = mat.userData.u = cutU();
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS; varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCut; uniform float uSoft; uniform float uGhost; uniform float uEnd; varying float vS;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vS > uEnd) discard; if (uGhost <= 0.0 && vS > uCut) discard;')
      .replace('#include <dithering_fragment>', 'if (uGhost > 0.0) { float g = smoothstep(uCut - uSoft, uCut + uSoft, vS); gl_FragColor.a *= mix(1.0, uGhost, g); gl_FragColor.rgb += 0.12 * smoothstep(uCut - uSoft * 1.8, uCut - uSoft * 0.3, vS) * (1.0 - g); }\n#include <dithering_fragment>'); };
  mat.customProgramCacheKey = () => 'nfcut'; return mat;
}
/* small procedural textures (made once): collagen streaks and a lobule height map */
function fibCanvas(base, cols, nLong, nObl, seed) {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, N, N); let a = seed; const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const line = (obl) => { const x0 = R() * N, amp = 2 + 5 * R(), wl = 40 + 60 * R(), ph = R() * TAU, sl = obl ? (R() - 0.5) * 1.6 : 0; x.beginPath(); for (let y = -8; y <= N + 8; y += 6) { const px = x0 + sl * y + amp * Math.sin(y / wl * TAU + ph); y === -8 ? x.moveTo(px, y) : x.lineTo(px, y); } x.strokeStyle = cols[Math.floor(R() * cols.length)]; x.lineWidth = 0.6 + 1.4 * R(); x.globalAlpha = 0.16 + 0.3 * R(); for (const ox of [-N, 0, N]) { x.save(); x.translate(ox, 0); x.stroke(); x.restore(); } };
  for (let i = 0; i < nLong; i++) line(false); for (let i = 0; i < nObl; i++) line(true); x.globalAlpha = 1; return c;
}
function fatCanvas(base, seed, bump) {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = cell2(i / N * 5, j / N * 5, seed, 5, 5), a2 = cell2(i / N * 9 + 0.37, j / N * 9 + 0.11, seed + 5, 9, 9), b = cell2(i / N * 46, j / N * 46, seed + 3, 46, 46);
    const e = Math.min(a.d2 - a.d1, (a2.d2 - a2.d1) * 1.35), dome = 1 - Math.min(1, a2.d1 * 1.3), ce = sstep(0, 0.1, b.d2 - b.d1), o = (j * N + i) * 4;
    if (bump) { const h = 255 * sstep(0, 0.3, e) * (0.5 + 0.5 * dome) * (0.95 + 0.05 * ce); d[o] = d[o + 1] = d[o + 2] = h; d[o + 3] = 255; continue; }
    const sh = (0.8 + 0.2 * sstep(0, 0.3, e) * (0.6 + 0.4 * dome)) * (0.965 + 0.035 * ce), t = (a.id - 0.5) * 0.6 + (a2.id - 0.5) * 0.6; let r = base[0] + 18 * t, g = base[1] + 26 * t, bl = base[2] + 36 * t;
    if (e < 0.03) { const w = (1 - e / 0.03) * 0.12; r += (246 - r) * w; g += (226 - g) * w; bl += (180 - bl) * w; } d[o] = r * sh; d[o + 1] = g * sh; d[o + 2] = bl * sh; d[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
function lobeCanvas() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = cell2(i / N * 28, j / N * 28, 11, 28, 28), b = cell2(i / N * 5, j / N * 5, 23, 5, 5), e = sstep(0, 0.22, a.d2 - a.d1), l = sstep(0, 0.12, b.d2 - b.d1), h = 255 * (0.25 + 0.75 * e * (1 - 0.45 * a.d1)) * (0.55 + 0.45 * l), o = (j * N + i) * 4; d[o] = d[o + 1] = d[o + 2] = h; d[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}

/* ---------------------------------------------- scene 1: the limb locator ---------------------------------------------- */
const NRAD = { 'Sciatic nerve': [5.4, 4.4], 'Tibial nerve': [4.0, 3.3], 'Common fibular nerve': [3.0, 2.3], 'Deep fibular nerve': [1.5, 1.3], 'Superficial fibular nerve': [1.5, 1.3], 'Medial sural cutaneous nerve': [0.75, 0.6], 'Sural communicating branch of common fibular nerve': [0.75, 0.6] };
const COVER = new Set(['biceps_femoris_long', 'semitendinosus', 'semimembranosus', 'gastrocnemius_medial', 'gastrocnemius_lateral', 'plantaris']);   /* muscles that lie over the nerve from behind: drawn translucent */
async function buildLimb() {
  const j = await fetch(PACK + 'locator.json?v=1').then(r => { if (!r.ok) throw new Error('locator.json ' + r.status); return r.json(); });
  const buf = await fetch(PACK + 'locator.bin?v=' + j.sha256.slice(0, 10)).then(r => { if (!r.ok) throw new Error('locator.bin ' + r.status); return r.arrayBuffer(); }); if (buf.byteLength !== j.bytes) throw new Error('locator.bin size');
  const g = new THREE.Group(), k = 0.16, c = [-80, -52, 505]; g.matrixAutoUpdate = false; g.matrix.set(-k, 0, 0, k * c[0], 0, 0, k, -k * c[2], 0, k, 0, -k * c[1], 0, 0, 0, 1);   /* X = patient's right (lateral), Y = up, Z = back: a rotation, no mirror */
  const W = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(g.matrix), geoOf = m => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, m.pos_offset, m.vert_count * 3), 3)); ge.setIndex(new THREE.BufferAttribute(m.idx_type === 'u16' ? new Uint16Array(buf, m.idx_offset, m.tri_count * 3) : new Uint32Array(buf, m.idx_offset, m.tri_count * 3), 1)); ge.computeVertexNormals(); return ge; };
  for (const m of j.meshes) { const ge = geoOf(m);
    if (m.kind === 'bone') g.add(new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: 0xE4D9C4, roughness: 0.86 })));
    else { const back = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: 0xB07F6C, roughness: 0.9, side: THREE.BackSide, transparent: true, opacity: 0.82, depthWrite: false })); back.renderOrder = 1; g.add(back);
      const front = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: 0xE9BFA6, roughness: 0.7, transparent: true, opacity: 0.1, depthWrite: false })); front.renderOrder = 4; g.add(front); } }
  const mus = {}; await Promise.all((Array.isArray(j.muscles) ? j.muscles : Object.values(j.muscles)).map(async e => { const ge = await muscleFibreGeometry(e); if (!ge) return; const cov = COVER.has(e.key), me = new THREE.Mesh(ge, muscleFibreMaterial(e, cov ? { opacity: 0.42 } : {})); me.renderOrder = cov ? 3 : 0; g.add(me); mus[e.key] = ge; }));
  const paths = {}, nerveMat = new THREE.MeshStandardMaterial({ color: 0xF4E08C, roughness: 0.5, emissive: 0x5A4610 }), artMat = new THREE.MeshStandardMaterial({ color: 0xB5524C, roughness: 0.45 }), veinMat = new THREE.MeshStandardMaterial({ color: 0x5468A8, roughness: 0.45 });
  for (const p of j.paths) { const raw = p.lines[0].map(q => new THREE.Vector3(q[0], q[1], q[2])), pts = new THREE.CatmullRomCurve3(raw).getPoints(raw.length * 3); paths[p.name] = raw; const nr = NRAD[p.name], r0 = p.lines[0][0][3];
    g.add(new THREE.Mesh(polyTube(pts, nr ? t => lerp(nr[0], nr[1], Math.min(1, t * 5)) * (p.name === 'Sciatic nerve' ? 1 : 1) : r0, 10), p.kind === 'nerve' ? nerveMat : p.kind === 'artery' ? artMat : veinMat)); }
  const at = (name, z) => { let b = null, d = 1e9; for (const q of paths[name]) if (Math.abs(q.z - z) < d) { d = Math.abs(q.z - z); b = q; } return b.clone(); };
  const top = (key, z0, z1) => { const p = mus[key].attributes.position, L = []; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > z0 && z < z1) L.push([p.getX(i), p.getY(i), z]); } L.sort((a, b) => b[1] - a[1]); const n = Math.max(1, Math.floor(L.length * 0.12)), o = [0, 0, 0]; for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) o[q] += L[i][q] / n; return new THREE.Vector3(o[0], o[1], o[2]); };
  const lv = at('Sciatic nerve', 532), lv2 = at('Sciatic nerve', 540), ring = new THREE.Mesh(new THREE.TorusGeometry(11.5, 1.3, 10, 56), new THREE.MeshBasicMaterial({ color: CYAN })); ring.position.copy(lv); ring.lookAt(lv2); ring.renderOrder = 6; g.add(ring);
  { const q = [[-46, -30], [46, -30], [46, 34], [-46, 34]].map(d => new THREE.Vector3(lv.x + d[0], lv.y + d[1], lv.z)), pane = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([q[0], q[1], q[2], q[0], q[2], q[3]]), new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })), edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(q), new THREE.LineBasicMaterial({ color: CYAN })); pane.renderOrder = 5; edge.renderOrder = 6; g.add(pane, edge); }   /* glass square in the plane of the section */
  const fh = j.landmarks.find(l => /Head of the fibula, apex/.test(l.name)).point, A = { sciatic: at('Sciatic nerve', 655), level: lv.clone().add(new THREE.Vector3(9, 4, 0)), fibular: at('Common fibular nerve', 452), tibial: at('Tibial nerve', 474), vessels: at('Popliteal vein', 418), fibhead: new THREE.Vector3(fh[0], fh[1] + 6, fh[2]), bf: top('biceps_femoris_long', 585, 625).add(new THREE.Vector3(-13, 0, 0)), sm: top('semimembranosus', 530, 575) };
  const anchors = {}; for (const id in A) anchors[id] = A[id].applyMatrix4(g.matrix);
  return { group: g, anchors, target: W(-80, -52, 505), ringWorld: lv.clone().applyMatrix4(g.matrix), credit: j.credit };
}

/* ---------------------------------------------- the figure ---------------------------------------------- */
export async function mountNerve3D(stage, o) {
  const M = o.M, tib = M.comps.tibial, fib = M.comps.fibular, FA = M.sel, tiles = o.tiles(), paint = o.paintSection;
  const canvas = document.createElement('canvas'); canvas.className = 'nf-gl'; canvas.setAttribute('aria-hidden', 'true'); let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { throw new Error('WebGL is not available'); }
  renderer.setClearColor(0x000000, 0); const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1.5, 0.4, 900), fog = scene.fog = new THREE.Fog(0x0D1428, 1e4, 1e5);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x38425f, 0.95)); const key = new THREE.DirectionalLight(0xfff3e4, 2.0); key.position.set(-0.45, 0.75, 0.8); scene.add(key); const rim = new THREE.DirectionalLight(0xbcd2ff, 0.6); rim.position.set(0.8, -0.3, -0.6); scene.add(rim); const fill = new THREE.DirectionalLight(0xffe9d2, 0.5); fill.position.set(0.7, -0.5, 0.7); scene.add(fill);
  const limb = await buildLimb(); scene.add(limb.group);
  const nerve = new THREE.Group(); nerve.rotation.z = PSI; scene.add(nerve); nerve.updateMatrixWorld(true); const NW3 = (u, v, s) => L3(u, v, s).applyMatrix4(nerve.matrixWorld);
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, bumpT = (() => { const t = new THREE.CanvasTexture(fatCanvas(null, 31, true)); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const tFatP = tex(tiles.fatPara), tFatI = tex(tiles.fatIn), tFat3 = tex(fatCanvas([240, 208, 126], 31)), tFat3b = tex(fatCanvas([238, 198, 104], 31)), tFib = tex(tiles.fibre), tSheath = tex(fibCanvas('#D6DCE5', ['#ffffff', '#98A2B3', '#EDF1F6'], 70, 46, 3)), tEpi = tex(fibCanvas('#D3CBC0', ['#ffffff', '#A69B8D', '#EFE9E0', '#B8AFA2'], 90, 16, 5)), tFasc = tex(fibCanvas('#F1E6DA', ['#FFFBF4', '#D6C4B4'], 46, 0, 7)), tCore = tex(fibCanvas('#E4D5AE', ['#FFF7E0', '#B7A277', '#D2C294'], 130, 0, 9));
  const mat = (p) => cutMat(new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.62, metalness: 0 }, p))), add = (geo, m, ro) => { const me = new THREE.Mesh(geo, m); if (ro != null) me.renderOrder = ro; nerve.add(me); return me; };
  const fatMat = (t) => mat({ map: t, bumpMap: bumpT, bumpScale: 1.2, roughness: 0.38 }), artM = () => mat({ color: 0xB5524C, roughness: 0.4 }), veinM = () => mat({ color: 0x5E72B4, roughness: 0.4 });
  const lobe = (a, s, sd) => { const q = cell2(((a / TAU) % 1 + 1) % 1 * 34, s / 1.4, sd, 34, 0); return 1 - Math.min(1, q.d1 * 1.25); };
  const circ = (at, r) => (th, s) => { const c = at(s); return [c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)]; }, vesGeo = (list, s0, s1, keep) => { const parts = []; for (const v of list) { const a = Math.max(v.s0, s0), b = Math.min(v.s1, s1); if (b - a < 0.6) continue; parts.push(grid(circ(v.at, v.r), 7, a, b, 0.3, keep ? { keep: (j, k, sm) => keep(v, sm) } : {})); } return parts.length ? toGeo(...parts) : null; };
  const addVes = (kind, comp, s0, s1, keep, uShare) => { const out = []; for (const type of ['artery', 'vein']) { const ge = vesGeo(M.vessels.filter(v => v.kind === kind && v.comp === comp && v.type === type), s0, s1, keep); if (!ge) continue; const m = type === 'artery' ? artM() : veinM(); out.push(add(ge, m)); } return out; };

  /* --- outside fat, shared sheath, fat inside the sheath --- */
  const outR = (a, s) => M.sheathR(a, s) + 0.5 + 0.34 * lobe(a, s, 5), outPt = (a, s) => { const g = M.sheathG(s), r = outR(a, s); return [g[0] + r * Math.cos(a), g[1] + r * Math.sin(a)]; };
  const mOut = fatMat(tFat3), outMesh = add(toGeo(grid(outPt, 204, 0, 20, 0.25, { ru: 7, tv: 8 })), mOut), mOutCap = mat({ map: tFatP, roughness: 0.7, side: THREE.DoubleSide }), outCap = add(new THREE.BufferGeometry(), mOutCap);
  const mSheath = mat({ map: tSheath, color: 0xDCE6F4, roughness: 0.42, side: THREE.DoubleSide, emissive: 0x15171B }), mSheathP = mat({ map: tSheath, color: 0xDCE6F4, roughness: 0.4, side: THREE.DoubleSide, emissive: 0x15171B }), SH0 = 18, shPt = (a, s) => M.sheathPoint(((a % TAU) + TAU) % TAU, s); add(toGeo(grid((a, s) => M.sheathPoint(a, s), 170, 0, SH0, 0.5, { ru: 8, tv: 6 })), mSheath);
  /* distal to that the sheath is the same sleeve, drawn back as the tour opens it: its free edge rolls into a soft rim and the contents stand out beyond it */
  const shDist = add(toGeo(grid(shPt, 170, SH0, 45.6, 0.4, { ru: 8, tv: 6 })), mSheathP, 2), shRim = add(new THREE.BufferGeometry(), mSheathP, 2);
  const mFatIn = fatMat(tFat3), fatIn = add(toGeo(grid((a, s) => { const g = M.sheathG(s), r = M.sheathR(a, s) - M.tS - 0.03 - 0.13 * (1 - lobe(a, s, 9)); return [g[0] + r * Math.cos(a), g[1] + r * Math.sin(a)]; }, 204, 0, 45, 0.3, { ru: 6, tv: 8 })), mFatIn);
  /* --- septum between the two components: a thin collagen sheet in the fat (constructed from published anatomy) --- */
  const mSep = mat({ map: tSheath, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }); { const nj = 10, m = 90, P = [], N = [], U = [], A = [], idx = [];
    for (let k = 0; k <= m; k++) { const s = 45 * k / m, a = M.centre(tib, s), b = M.centre(fib, s), dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy), ux = dx / dl, uy = dy / dl, al = Math.atan2(dy, dx), mid = (M.rOuter(tib, al, s) + dl - M.rOuter(fib, al + Math.PI, s)) / 2, mx = a[0] + ux * mid, my = a[1] + uy * mid, G = M.sheathG(s);
      const reach = sg => { let t = 0; for (let q = 0; q < 70; q++) { const x = mx - uy * sg * (t + 0.1), y = my + ux * sg * (t + 0.1); if (Math.hypot(x - G[0], y - G[1]) > M.sheathR(Math.atan2(y - G[1], x - G[0]), s) - M.tS - 0.06) break; t += 0.1; } return t; }, t0 = -Math.min(1.5, reach(-1)), t1 = Math.min(1.5, reach(1));   /* drawn only where both components flank it, so that it shows as one neat tongue of collagen beyond the fat */
      for (let j = 0; j <= nj; j++) { const t = t0 + (t1 - t0) * j / nj; P.push(mx - uy * t, S0 - s, my + ux * t); N.push(ux, 0, uy); U.push(j / nj * 1.5, s / 6); A.push(s); } }
    for (let k = 0; k < m; k++) for (let j = 0; j < nj; j++) { const a = k * (nj + 1) + j, b = a + 1, c = a + nj + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    add(toGeo({ P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), A: new Float32Array(A), idx }), mSep, 2); }
  /* --- painted cut faces: the same painter as the section view --- */
  const capCv = (N) => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }, OFF = { outside: 0, sheath: 0, paraFat: 0, fibular: 0, tibialEpi: 0, tibialIn: 0 };
  const paintCap = (cv, sec, fit, opts) => { const N = cv.width, ctx = cv.getContext('2d'); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < fit.length; i += 2) { x0 = Math.min(x0, fit[i]); x1 = Math.max(x1, fit[i]); y0 = Math.min(y0, fit[i + 1]); y1 = Math.max(y1, fit[i + 1]); }
    const k = (N - 20) / Math.max(x1 - x0, y1 - y0), V = { k, ox: N / 2 - (x0 + x1) / 2 * k, oy: N / 2 + (y0 + y1) / 2 * k }; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, N, N); paint(ctx, sec, V, opts); return (u, v) => [(V.ox + u * k) / N, 1 - (V.oy - v * k) / N]; };
  const pairs = (pts) => { const a = []; for (let i = 0; i < pts.length; i += 2) a.push([pts[i], pts[i + 1]]); return a; }, capMat = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return mat({ map: t, alphaTest: 0.5, roughness: 0.72, side: THREE.DoubleSide }); };
  const sec45 = M.section(45, 0, 1), cvFib = capCv(640), uvFib = paintCap(cvFib, sec45, sec45.comps.fibular.outer, { layers: Object.assign({}, OFF, { fibular: 1 }) }); add(toGeo(annulus(pairs(sec45.comps.fibular.outer), null, 45, uvFib)), capMat(cvFib));
  const cvFat = capCv(768), mFatCap = capMat(cvFat), fatCap = add(new THREE.BufferGeometry(), mFatCap), cvCont = capCv(1024), mContCap = capMat(cvCont), contCap = add(new THREE.BufferGeometry(), mContCap);
  /* --- common fibular component: stays closed --- */
  const mEpiF = mat({ map: tEpi, color: 0xFFF0DC, roughness: 0.55 }); add(toGeo(grid((a, s) => M.compPoint(fib, a, s, 'outer'), 96, 0, 45, 0.5, { ru: 5, tv: 5 })), mEpiF); addVes('epi', 'fibular', 0, 45);
  /* --- tibial component: the epineurium is one whole sleeve; the tour draws it back and the contents stand out beyond its edge --- */
  const NT = 168, NWc = 45, WIN0 = 30.5, WB = WIN0 - 1.6, wHalf = s => LV.winHalf * sstep(WB, WIN0, s), thW = (j, s) => { const h = wHalf(s); return j <= NWc ? LV.winTheta - h + 2 * h * j / NWc : LV.winTheta + h + (TAU - 2 * h) * (j - NWc) / (NT - NWc); };
  const inWin = (th, s) => s > WB && Math.abs(angd(th, LV.winTheta)) < wHalf(s), isWinQ = (j, k, sm) => j < NWc && sm > WB, vIn = (v, sm) => { const p = v.at(sm), c = M.centre(tib, sm); return inWin(Math.atan2(p[1] - c[1], p[0] - c[0]), sm); };
  const gO = grid((a, s) => M.compPoint(tib, a, s, 'outer'), NT, 0, 45, 0.4, { ru: 7, tv: 5 }), gI = grid((a, s) => M.compPoint(tib, a, s, 'inner'), NT, 0, 45, 0.4, { flip: true, keep: (j, k, sm) => sm > 23.5, ru: 7, tv: 5 }), kA = Math.ceil(WB / 45 * gO.m);
  const mEpiT = mat({ map: tEpi, color: 0xFFF0DC, roughness: 0.55, side: THREE.DoubleSide }), trough = add(toGeo(gO, gI), mEpiT); const troughVes = addVes('epi', 'tibial', 0, 45);
  const epRim = add(new THREE.BufferGeometry(), mEpiT);   /* the epineurium is drawn back as one sleeve; its edge is a soft rounded rim */
  const flapVes = [];
  const ring45 = (which) => { const a = []; for (let j = 0; j < NT; j++) a.push(M.compPoint(tib, thW(j, 45), 45, which)); return a; }, cvTib = capCv(1024), uvTib = paintCap(cvTib, sec45, sec45.comps.tibial.outer, { layers: Object.assign({}, OFF, { tibialEpi: 1, tibialIn: 1 }) }), mTib45 = capMat(cvTib), mTib45F = capMat(cvTib); mTib45F.polygonOffset = true; mTib45F.polygonOffsetFactor = -2; mTib45F.polygonOffsetUnits = -2;
  const flapEnd = add(toGeo(annulus(ring45('outer'), ring45('inner'), 45, uvTib)), mTib45), fullCap = add(toGeo(annulus(ring45('inner'), null, 45.002, uvTib)), mTib45);
  /* the lines of the cut: the two sides of the opening and the two cuts between the strips */
  const mInc = new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0, fog: false }), incision = new THREE.Group(); nerve.add(incision);
  for (const f of [0, 1 / 3, 2 / 3, 1]) { const inc = []; for (let s = 45; s >= WB + 0.2; s -= 0.4) { const q = M.compPoint(tib, thW(f * NWc, s), s, 'outer'), c = M.centre(tib, s); inc.push(L3(q[0] + (q[0] - c[0]) * 0.012, q[1] + (q[1] - c[1]) * 0.012, s)); } const me = new THREE.Mesh(polyTube(inc, 0.04, 6), mInc); me.renderOrder = 5; incision.add(me); }
  /* --- inside the tibial epineurium: bed of interfascicular tissue, fascicles, vessels --- */
  const mBed = fatMat(tFat3b), bed = add(toGeo(grid((a, s) => { const c = M.centre(tib, s), q = M.bedParts(tib, a, s), r = q[0] - 0.045 * (1 - q[1]) * (1 - lobe(a, s, 3)); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }, 200, 23.6, 50.5, 0.3, { ru: 3, tv: 8 })), mBed);
  const mFasc = mat({ map: tFasc, roughness: 0.36 }), mFascLit = mat({ map: tFasc, roughness: 0.36, emissive: 0x5A4A14 }), mFascSel = mat({ map: tFasc, roughness: 0.36, emissive: 0x0E5A66 }), fascMesh = {};
  const fTint = [0xffffff, 0xF4EBD8, 0xFFF3E0, 0xECE2CE].map(c => mat({ map: tFasc, color: c, roughness: 0.36 }));
  for (const f of M.fascicles) if (f.comp === 'tibial') { const me = add(toGeo(grid((a, s) => M.fascPoint(f, a, s), 16, 23.6, 50.5, 0.4, { ru: 1, tv: 3 })), fTint[f.n % 4]); me.userData.id = f.id; me.userData.base = fTint[f.n % 4]; fascMesh[f.id] = me; }
  for (const b of M.branches) add(toGeo(grid(circ(s => M.brCentre(b, s), b.R), 10, b.s0, b.s1, 0.3, { tv: 3 })), mFasc);
  const inVes = [...addVes('inter', 'tibial', 23.6, 50.5), ...addVes('sub', 'tibial', 23.6, 50.5)], contMats = [mBed, mFasc, ...fTint, mFascLit, mFascSel, mContCap, ...inVes.map(m => m.material)];
  /* the interfascicular tissue stops short of the fascicles, so that each fascicle is seen standing out on its own */
  const BED_END = 48.9, bedMats = [mBed, ...inVes.map(m => m.material)], tibF = M.fascicles.filter(f => f.comp === 'tibial');
  const mFC = (() => { const N = 160, cv = capCv(N), x = cv.getContext('2d'), h = N / 2; x.fillStyle = '#8A6748'; x.beginPath(); x.arc(h, h, h * 0.98, 0, TAU); x.fill(); x.fillStyle = '#F3E9D2'; x.beginPath(); x.arc(h, h, h * 0.84, 0, TAU); x.fill();
    let q = 7; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; for (let i = 0; i < 90; i++) { const r = Math.sqrt(rnd()) * h * 0.76, a = rnd() * TAU, d = 2.2 + rnd() * 3.4; x.strokeStyle = 'rgba(176,150,128,.85)'; x.lineWidth = 1.3; x.fillStyle = 'rgba(232,218,198,.9)'; x.beginPath(); x.arc(h + r * Math.cos(a), h + r * Math.sin(a), d, 0, TAU); x.fill(); x.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return mat({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.42, roughness: 0.7, side: THREE.DoubleSide }); })();
  const fascCap = (f, s) => { const c = M.fascCentre(f, s), ring = []; let R = 0; for (let j = 0; j < 20; j++) { const q = M.fascPoint(f, j / 20 * TAU, s); ring.push(q); R = Math.max(R, Math.hypot(q[0] - c[0], q[1] - c[1])); } return annulus(ring, null, s + 0.004, (u, v) => [0.5 + (u - c[0]) / (2.04 * R), 0.5 + (v - c[1]) / (2.04 * R)]); }, fCaps = add(new THREE.BufferGeometry(), mFC);
  /* --- the fascicle we follow: the collagen coat and each cell layer of the perineurium stop one after another while the inside projects further --- */
  const nL = FA.nLam, TIP = 60.3, gA = s => sstep(50.6, 52.2, s), layR = (q, a, s) => { const R = M.fascR(FA, a, s), lo = R * (1 - WALL), hi = R + 0.07 * gA(s); return lo + (hi - lo) * q; }, layPt = q => (a, s) => { const c = M.fascCentre(FA, s), r = layR(q, a, s); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
  const LSTEP = [0.78, 0.3, 0.6, 0.27, 0.72, 0.33, 0.52, 0.29, 0.46, 0.5, 0.35, 0.45, 0.4, 0.5];   /* the layers stop at unequal intervals: tissue drawn back by hand, not turned on a lathe */
  const CQ = 0.84, LAY = [{ id: 'coat', qo: 1, qi: CQ, end: 54.3, col: 0xF1E9DA }]; for (let i = 0; i < nL; i++) { const t = i / (nL - 1 || 1), c = new THREE.Color(0xEBD0B4).lerp(new THREE.Color(0xC39A7B), t); if (i % 2) c.multiplyScalar(0.94); LAY.push({ id: 'lam' + i, qo: CQ * (nL - i) / nL, qi: CQ * (nL - i - 1) / nL, end: 55.0 + LSTEP.slice(0, i).reduce((a, b) => a + b, 0), col: c.getHex() }); } LAY.push({ id: 'core', qo: 0, qi: null, end: TIP, col: 0xffffff });
  const ringA = (q, s) => { const a = []; for (let j = 0; j < 40; j++) a.push(layPt(q)(j / 40 * TAU, s)); return a; }, PCUT = [30, 150, 270, 390].map(d => d * DEG);
  const wavL = (Ly, a) => Ly.wv * (0.45 * Math.sin(3 * a + Ly.ph) + 0.33 * Math.sin(5 * a + Ly.ph * 1.7) + 0.22 * Math.sin(8 * a + Ly.ph * 2.3));   /* each layer ends on a slightly uneven line, as soft tissue does */
  for (const Ly of LAY) { const core = Ly.id === 'core', pr = { color: Ly.col, roughness: Ly.id === 'coat' ? 0.6 : 0.42, side: THREE.DoubleSide }; Ly.mat = mat(core ? { map: tCore, roughness: 0.5 } : pr); const gL = grid(layPt(Ly.qo), 40, 50.5, TIP, 0.25, { ru: 2, tv: 2 }); Ly.wv = core ? 0 : Ly.id === 'coat' ? 0.09 : 0.07; Ly.ph = LAY.indexOf(Ly) * 1.9; if (!core) for (let k = 0; k <= gL.m; k++) for (let j = 0; j <= 40; j++) gL.A[k * gL.W + j] -= wavL(Ly, j / 40 * TAU); Ly.mesh = add(toGeo(gL), Ly.mat);
    Ly.capMat = core ? mat({ map: tFib, emissive: 0xffffff, emissiveMap: tFib, emissiveIntensity: 0.5, roughness: 0.7, side: THREE.DoubleSide }) : mat({ color: new THREE.Color(Ly.col).multiplyScalar(Ly.id === 'coat' ? 0.96 : 0.9), roughness: 0.7, side: THREE.DoubleSide }); Ly.cap = add(new THREE.BufferGeometry(), Ly.capMat); Ly.at = -1; Ly.strips = [];
    if (!core) { Ly.rimMat = mat({ color: new THREE.Color(Ly.col).lerp(new THREE.Color(0xFFF4E2), Ly.id === 'coat' ? 0.25 : 0.07), roughness: 0.6, emissive: 0x0C0806 }); Ly.rim = add(new THREE.BufferGeometry(), Ly.rimMat); } }   /* each layer stops at its own level with a soft rim; the layers inside it carry on */
  const outQ = s => { if (s <= LAY[0].end) return 1; for (let i = 1; i < LAY.length - 1; i++) if (s <= LAY[i].end) return LAY[i].qo; return 0; }, mOl = () => { const m = cutMat(new THREE.MeshBasicMaterial({ color: CYAN, side: THREE.BackSide, transparent: true, fog: false })); return m; };
  const mOlC = mOl(), olCont = add(toGeo(grid((a, s) => M.fascPoint(FA, a, s, 0.05), 24, 24, 50.5, 0.5)), mOlC), mOlT = mOl(), olTip = add(toGeo(grid((a, s) => { const c = M.fascCentre(FA, s), r = layR(outQ(s), a, s) + 0.045; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }, 28, 50.5, 60.34, 0.1)), mOlT); let olSel = null, selId = null, quiz = null, hot = null;
  /* --- section plane (glass) --- */
  const glassGeo = new THREE.BufferGeometry(), glass = new THREE.Mesh(glassGeo, new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, fog: false })), glassEdge = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: CYAN, fog: false })); glass.renderOrder = 9; glassEdge.renderOrder = 9; nerve.add(glass, glassEdge); let plane = { s: 30, tilt: 0, show: false };
  const setGlass = () => { const t = Math.tan(plane.tilt * DEG), uG = M.sheathG(plane.s)[0], vG = M.sheathG(plane.s)[1], c = [[-10.5, -6.5], [10.5, -6.5], [10.5, 7], [-10.5, 7]].map(q => L3(uG + q[0], vG + q[1], plane.s + t * q[0])); glassGeo.setFromPoints([c[0], c[1], c[2], c[0], c[2], c[3]]); glassEdge.geometry.setFromPoints(c); };

  /* ---------------------------------------------- state from the tour position ---------------------------------------------- */
  let tau = clamp(o.step || 1, 1, 4), goal = tau, playing = 0, hold = 0, narrow = !!o.narrow, shown = Math.round(tau), W = 2, H = 2, raf = 0, last = 0, dead = false, onScreen = true; const user = { az: 0, el: 0, zoom: 1 }, memo = {};
  const st = (t) => ({ sheath: t < 2 ? lerp(45.6, 36, sstep(1.62, 1.95, t)) : lerp(36, 23, sstep(2.05, 2.45, t)), ghost: lerp(0.14, 0.03, sstep(2.05, 2.4, t)), fat: t < 2 ? lerp(45, 40.2, sstep(1.7, 1.98, t)) : lerp(40.2, 26.5, sstep(2.08, 2.5, t)), out: lerp(19, 13, sstep(2.05, 2.45, t)),
    epi: lerp(45, 33, sstep(2.2, 2.66, t)), inc: 0, cont: lerp(45, 50.5, sstep(2.55, 2.97, t)), tip: sstep(3.05, 3.85, t), peel: i => sstep(3.5 + i * 0.04, 3.62 + i * 0.04, t), dissolve: clamp(1 - Math.abs(t - 1.5) / 0.17, 0, 1) });
  const A2 = [(u, v, s) => NW3(u, v, s)][0], sp = (a, s, inset) => { const p = M.sheathPoint(a, s, inset || 0); return A2(p[0], p[1], s); }, cp = (c, a, s, w) => { const p = M.compPoint(c, a, s, w); return A2(p[0], p[1], s); };
  const subV = M.vessels.filter(v => v.kind === 'sub').sort((a, b) => Math.abs(angd(a.ang(40) , LV.winTheta)) - Math.abs(angd(b.ang(40), LV.winTheta)))[0], ridge = (() => { let b = LV.winTheta, w = -1; for (let i = -40; i <= 40; i++) { const a = LV.winTheta + i * 0.02, q = M.bedParts(tib, a, 37); if (q[1] === 0 && 40 - Math.abs(i) > w) { w = 40 - Math.abs(i); b = a; } } return b; })();
  const expo = M.fascicles.filter(f => f.comp === 'tibial' && f !== FA).map(f => ({ f, d: Math.abs(angd(f.th0 + M.twist(tib, 48), LV.winTheta + 0.5)), rho: Math.hypot(f.x0, f.y0) + f.R })).filter(q => q.rho > M.rInner(tib, q.f.th0, LV.ref) - 0.4).sort((a, b) => a.d - b.d)[0].f;
  const fp = (f, a, s, g) => { const p = M.fascPoint(f, a, s, g || 0); return A2(p[0], p[1], s); }, nb = M.fascicles.filter(f => f.comp === 'tibial' && f !== FA).sort((a, b) => b.R - a.R)[1], nbc = M.fascCentre(nb, 50.5), fac = s => { const c = M.fascCentre(FA, s); return c; }, lp = (q, a, s) => { const p = layPt(q)(a, s); return A2(p[0], p[1], s); };
  const ANCH = { 1: limb.anchors,
    2: { 'sciatic.fatOutside': (() => { const p = outPt(1.9, 14.5); return A2(p[0], p[1], 14.5); })(), 'sciatic.sharedEnvelope': sp(1.75, 21.5), 'sciatic.rim': sp(1.75, 35.75), 'fibular.epineurium': cp(fib, 1.45, 42.6, 'outer'), 'sciatic.fatInside': sp(2.35, 38.2, M.tS + 0.05), 'tibial.epineurium': cp(tib, 2.15, 42.8, 'outer') },
    3: { 'tibial.link': (() => { const b = M.branches[M.branches.length - 1], sm = (b.s0 + b.s1) / 2, c = M.brCentre(b, sm); return A2(c[0], c[1], sm); })(), 'tibial.epineurium': cp(tib, 2.15, 30.2, 'outer'), 'tibial.vessels': subV ? A2(subV.at(41)[0], subV.at(41)[1], 41) : cp(tib, 1.7, 41, 'inner'), 'tibial.interfascicular': (() => { const c = M.centre(tib, 36.5), r = M.bedR(tib, ridge, 36.5); return A2(c[0] + r * Math.cos(ridge), c[1] + r * Math.sin(ridge), 36.5); })(), 'tibial.fascicles': fp(expo, expo.th0 + M.twist(tib, 47.6), 47.6) },
    4: { 'tibial.neighbours': A2(nbc[0], nbc[1], 50.5), 'tibial.fascicleA.coat': lp(1, 2.6, LAY[0].end - 0.7), 'tibial.fascicleA.perineurium': lp(LAY[5].qo, 2.6, LAY[5].end - 0.14), 'tibial.fascicleA': lp(1, 2.6, 51.4), 'tibial.fascicleA.inside': A2(fac(60.3)[0], fac(60.3)[1], 60.3) } };
  const POSE = { 1: { t: limb.target, R: 29.5, az: 10, el: -12 }, 2: { t: NW3(0.7, 0.2, 34.5), R: 18.5, az: 24, el: -26 }, 3: { t: NW3(-2.4, 0.9, 37.2), R: 14.4, az: 24, el: -27 }, 4: { t: (() => { const c = fac(55.3); return NW3(c[0], c[1], 56.0); })(), R: 5.2, az: 26, el: -24 } };
  function poseAt(t) { if (t < 1.5) { const p = POSE[1], f = sstep(1.02, 1.5, t); return { t: p.t.clone().lerp(limb.ringWorld, f * 0.85), R: lerp(p.R, p.R * 0.42, f), az: p.az, el: p.el }; }
    if (t < 2) { const p = POSE[2], f = sstep(1.5, 2, t); return { t: p.t, R: lerp(p.R * 1.22, p.R, f), az: p.az, el: p.el }; } if (t >= 4) return POSE[4];
    const k = Math.floor(t), a = POSE[k], b = POSE[k + 1], f = k === 2 ? sstep(0.05, 0.8, t - k) : sstep(0, 0.55, t - k); return { t: a.t.clone().lerp(b.t, f), R: Math.exp(lerp(Math.log(a.R), Math.log(b.R), f)), az: lerp(a.az, b.az, f), el: lerp(a.el, b.el, f) }; }
  const diss = stage.querySelector('.nf-dissolve'), swap = (mesh, parts) => { mesh.geometry.dispose(); mesh.geometry = toGeo(...parts); }, uv5 = (u, v) => [u / 5.12, v / 5.12], uvF = (u, v) => [u * 1.3, v * 1.3];
  function apply() {
    const S = st(tau), nv = tau >= 1.5; limb.group.visible = !nv; nerve.visible = nv; if (diss) diss.style.opacity = S.dissolve.toFixed(3);
    if (nv) {
      mOut.userData.u.uCut.value = S.out; if (memo.out !== S.out) { memo.out = S.out; const a = [], b = []; for (let j = 0; j < 204; j++) { const th = j / 204 * TAU; a.push(outPt(th, S.out)); b.push(M.sheathPoint(th, S.out)); } swap(outCap, [annulus(a, b, S.out, uv5)]); }
      mSheathP.userData.u.uCut.value = S.sheath; if (memo.sh !== S.sheath) { memo.sh = S.sheath; shRim.visible = S.sheath < 45.3; if (shRim.visible) swap(shRim, [softRim({ ring: shPt, cen: s => M.sheathG(s), s: S.sheath, n: 170, r: 0.34, out: 0.6, tall: 1.25, gathers: 0, seed: 2, ru: 8, tv: 6 })]); } mFatIn.userData.u.uCut.value = S.fat; mSep.userData.u.uCut.value = Math.min(44.6, S.fat - 0.25);
      if (memo.fat !== S.fat) { memo.fat = S.fat; const sec = M.section(S.fat, 0, 1), uv = paintCap(cvFat, sec, sec.sheath.inner, { layers: Object.assign({}, OFF, { paraFat: 1 }), clear: ['comps'] }); mFatCap.map.needsUpdate = true; swap(fatCap, [annulus(pairs(sec.sheath.inner), null, S.fat, uv)]); }
      mEpiT.userData.u.uCut.value = S.epi; for (const m of troughVes) m.material.userData.u.uCut.value = S.epi; if (memo.epi !== S.epi) { memo.epi = S.epi; epRim.visible = S.epi < 44.95; if (epRim.visible) swap(epRim, [softRim({ ring: (a, s) => M.compPoint(tib, a, s, 'outer'), inner: (a, s) => M.compPoint(tib, a, s, 'inner'), cen: s => M.centre(tib, s), s: S.epi, n: 168, r: 0.07, ru: 7, tv: 5, seed: 5 })]); } const fo = 0; flapEnd.visible = S.epi > 44.99; flapVes.forEach(m => { m.visible = fo > 0.01; m.material.opacity = fo; }); mInc.opacity = S.inc; incision.visible = S.inc > 0.01;
      const bedE = Math.min(S.cont, BED_END); for (const m of contMats) m.userData.u.uCut.value = S.cont; for (const m of bedMats) m.userData.u.uCut.value = bedE; mOlC.userData.u.uCut.value = S.cont; fullCap.visible = S.cont <= 45.001; contCap.visible = !fullCap.visible;
      const whole = S.cont < 50.49;   /* until the bundle we follow starts to leave, its cut face is part of the same painted face */
      if (contCap.visible && memo.cont !== bedE) { memo.cont = bedE; const sec = M.section(bedE, 0, 1), uv = paintCap(cvCont, sec, sec.comps.tibial.inner, { layers: Object.assign({}, OFF, { tibialIn: 1 }), useBed: true }); mContCap.map.needsUpdate = true; swap(contCap, [annulus(pairs(sec.comps.tibial.inner), null, bedE, uv)]); }
      fCaps.visible = S.cont > BED_END + 0.02; const shut = S.tip < 0.004; if (fCaps.visible && (memo.fc !== S.cont || memo.fw !== shut)) { memo.fc = S.cont; memo.fw = shut; swap(fCaps, tibF.filter(f => shut || f !== FA).map(f => fascCap(f, S.cont))); }
      const tipEnd = lerp(S.cont, TIP, S.tip); LAY.forEach((Ly, i) => { const core = Ly.id === 'core', e = core ? tipEnd : Math.min(tipEnd, Ly.end), sE = Math.max(50.5, e), back = !core && tipEnd > Ly.end + 0.04; Ly.mesh.visible = e > 50.52; Ly.cap.visible = !shut && !back; Ly.mat.userData.u.uCut.value = e;
        if (Ly.rim) { Ly.rim.visible = back; if (back && !Ly.rimOn) { Ly.rimOn = 1; swap(Ly.rim, [softRim(Object.assign({ ring: layPt(Ly.qo), cen: s => M.fascCentre(FA, s), s: Ly.end, lev: a => wavL(Ly, a), n: 64, seed: i + 1, ru: 2, tv: 2 }, Ly.id === 'coat' ? { r: 0.05, out: 0.45, tall: 1.3, gathers: 0 } : { inner: layPt(Ly.qi), r: 0.0015, tall: 1.15 }))]); } }
        if (Ly.at !== sE) { Ly.at = sE; swap(Ly.cap, [annulus(ringA(Ly.qo === 0 ? 0 : Ly.qo, sE), Ly.qi == null ? null : ringA(Ly.qi, sE), sE + 0.002, uvF)]); } });
      const lit = quiz === 'epi', selA = selId === FA.id; for (const id in fascMesh) fascMesh[id].material = id === selId ? mFascSel : lit ? mFascLit : fascMesh[id].userData.base; const olOn = quiz === 'peri' || selA; olCont.visible = olOn; mOlC.opacity = 1;
      olTip.visible = false; LAY[LAY.length - 1].capMat.color.set(quiz === 'endo' ? 0x66E6F2 : 0xffffff); mEpiT.emissive.set(lit || hot === 'tibial.epineurium' ? 0x123C44 : 0x000000); mSheath.emissive.set(hot === 'sciatic.sharedEnvelope' ? 0x123C44 : 0x15171B); mSheathP.emissive.set(hot === 'sciatic.rim' ? 0x123C44 : 0x1E2126); mEpiF.emissive.set(hot === 'fibular.epineurium' ? 0x123C44 : 0x000000);
      if (olSel) { olSel.visible = !!selId && !selA; olSel.material.userData.u.uCut.value = S.cont; } glass.visible = glassEdge.visible = plane.show && tau >= 1.7;
    }
    const p = poseAt(tau), az = (p.az + user.az) * DEG, el = (p.el + user.el) * DEG, D = p.R / Math.tan(FOV / 2 * DEG) * (narrow ? 1.1 : 1) / user.zoom; cam.position.set(p.t.x + D * Math.sin(az) * Math.cos(el), p.t.y + D * Math.sin(el), p.t.z + D * Math.cos(az) * Math.cos(el)); cam.lookAt(p.t); cam.updateMatrixWorld();
    if (nv) { fog.near = D + p.R * 0.15; fog.far = D + p.R * lerp(2.6, 6.0, sstep(3.0, 3.9, tau)); } else { fog.near = 1e4; fog.far = 1e5; }
    const n = Math.round(tau); if (n !== shown) { shown = n; o.onStep && o.onStep(n); }
  }
  const v3 = new THREE.Vector3(), atRest = () => Math.abs(tau - Math.round(tau)) < 0.004 && !playing;
  function anchors() { const out = {}, A = ANCH[Math.round(tau)] || {}, vis = Math.abs(tau - Math.round(tau)) < 0.004 ? 1 : 0; for (const id in A) { v3.copy(typeof A[id] === 'function' ? A[id]() : A[id]).project(cam); out[id] = [v3.x / 2 + 0.5, 0.5 - v3.y / 2, vis]; } return out; }
  function orient() { const dir = (d) => { const a = v3.set(0, 0, 0).project(cam).clone(), b = v3.copy(d).project(cam); return [(b.x - a.x) * cam.aspect, -(b.y - a.y)]; }; const nv = tau >= 1.5, q = nv ? nerve.quaternion : new THREE.Quaternion(), base = poseAt(tau).t;
    const at = (d) => { const a = base.clone().project(cam), b = base.clone().add(d).project(cam); return [(b.x - a.x) * cam.aspect, -(b.y - a.y)]; }; return { prox: at(new THREE.Vector3(0, 1, 0).applyQuaternion(q)), lat: at(new THREE.Vector3(1, 0, 0).applyQuaternion(q)) }; }
  function render() { if (dead) return; apply(); renderer.render(scene, cam); o.onFrame && o.onFrame({ orient: orient(), tau }); }
  function tick(now) { raf = 0; if (dead) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; let moving = false;
    if (playing) { moving = true; if (hold > 0) hold -= dt; else { const edge = playing > 0 ? Math.floor(tau + 1e-6) + 1 : Math.ceil(tau - 1e-6) - 1, nt = tau + playing * dt / 4.6; if ((playing > 0 && nt >= edge) || (playing < 0 && nt <= edge)) { tau = clamp(edge, 1, 4); hold = 1.6; if (tau >= 4 || tau <= 1) { playing = 0; goal = tau; o.onEnd && o.onEnd(); } } else tau = nt; } goal = playing ? goal : tau; }
    else if (Math.abs(goal - tau) > 1e-4) { const sp2 = dt / 1.8 * Math.max(1, Math.abs(goal - tau) * 0.9 + 0.4), d = goal - tau; tau = Math.abs(d) <= sp2 ? goal : tau + Math.sign(d) * sp2; moving = true; }
    render(); if (moving && onScreen) kick(); }
  const kick = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; W = w; H = h; renderer.setPixelRatio(Math.min(narrow ? 1.5 : 2, window.devicePixelRatio || 1)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); kick(); }
  /* ---------------------------------------------- interaction ---------------------------------------------- */
  let drag = null; const ray = new THREE.Raycaster();
  const down = e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, az: user.az, el: user.el, moved: false, touch: e.pointerType === 'touch' }; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } canvas.style.cursor = 'grabbing'; };
  const move = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; user.az = clamp(drag.az - dx * 0.25, -48, 48); if (!drag.touch) user.el = clamp(drag.el + dy * 0.2, -26, 30); kick(); };
  const up = e => { if (!drag) return; const d = drag; drag = null; canvas.style.cursor = 'grab'; if (d.moved || tau < 2.9 || !o.onPick) return; const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const S = st(tau), hits = ray.intersectObjects([trough, bed, ...Object.values(fascMesh)], false); for (const h of hits) { const s = S0 - nerve.worldToLocal(h.point.clone()).y; if (h.object === trough) { if (s <= 45) break; continue; } if (s > S.cont) continue; if (h.object.userData.id) o.onPick(h.object.userData.id); break; } };
  const wheel = e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); user.zoom = clamp(user.zoom * Math.exp(-e.deltaY * 0.01), 0.6, 2.6); kick(); }, lost = e => { e.preventDefault(); o.onLost && o.onLost(); };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { drag = null; }); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('webglcontextlost', lost);
  const ro = new ResizeObserver(resize); ro.observe(stage); const io = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (onScreen) kick(); }); io.observe(stage);
  stage.insertBefore(canvas, stage.firstChild); setGlass(); resize(); render();
  const api = {
    anchors, orient, get tau() { return tau; }, _pose: POSE, _kick: () => kick(),
    goTo(n, animate) { playing = 0; hold = 0; goal = clamp(n, 1, 4); user.az = user.el = 0; user.zoom = 1; if (!animate || Math.abs(goal - tau) > 1.5) tau = goal; kick(); },
    play(dir) { if (dir > 0 && tau >= 3.999) tau = 1; if (dir < 0 && tau <= 1.001) tau = 4; user.az = user.el = 0; user.zoom = 1; playing = dir > 0 ? 1 : -1; hold = Math.abs(tau - Math.round(tau)) < 0.004 ? 0.5 : 0; kick(); }, pause() { playing = 0; goal = Math.round(tau); kick(); },
    setSel(id) { selId = id || null; if (olSel) { nerve.remove(olSel); olSel.geometry.dispose(); olSel = null; } const f = selId && M.byId[selId]; if (f && f.comp === 'tibial' && f !== FA) { olSel = add(toGeo(grid((a, s) => M.fascPoint(f, a, s, 0.05), 20, 24, 50.5, 0.5)), mOl()); } kick(); },
    setQuiz(q) { quiz = q || null; kick(); }, setHot(id) { hot = id || null; kick(); }, setSection(s, tilt, show) { plane = { s, tilt, show: !!show }; setGlass(); kick(); }, setNarrow(n) { narrow = !!n; resize(); },
    zoom(d) { user.zoom = clamp(user.zoom * (d > 0 ? 1.25 : 0.8), 0.6, 2.6); kick(); }, orbit(dx, dy) { user.az = clamp(user.az + dx * 8, -48, 48); user.el = clamp(user.el + dy * 6, -26, 30); kick(); }, reset() { user.az = user.el = 0; user.zoom = 1; kick(); },
    /* a still at an exact size, with the stage background painted in (used to make the posters) */
    async capture(step, w, h, isNarrow) { const keep = { tau, goal, narrow, quiz, selId, show: plane.show }; playing = 0; tau = goal = step; narrow = !!isNarrow; quiz = null; selId = null; plane.show = false; user.az = user.el = 0; user.zoom = 1; renderer.setPixelRatio(1); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); apply(); renderer.render(scene, cam);
      const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const x = c2.getContext('2d'), g = x.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, Math.hypot(w, h) * 0.5); g.addColorStop(0, '#18223F'); g.addColorStop(0.72, '#0B1020'); g.addColorStop(1, '#0B1020'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.drawImage(canvas, 0, 0, w, h);
      const blob = await new Promise(r => c2.toBlob(r, 'image/jpeg', 0.9)), out = { blob, anchors: anchors(), orient: orient() }; Object.assign(plane, { show: keep.show }); tau = keep.tau; goal = keep.goal; narrow = keep.narrow; quiz = keep.quiz; selId = keep.selId; resize(); render(); return out; },
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); if (diss) diss.style.opacity = 0; scene.traverse(x => { if (x.geometry) x.geometry.dispose(); const ms = x.material ? (Array.isArray(x.material) ? x.material : [x.material]) : []; for (const m of ms) { for (const k2 in m) if (m[k2] && m[k2].isTexture) m[k2].dispose(); m.dispose(); } }); renderer.dispose(); canvas.remove(); }
  };
  return api;
}
