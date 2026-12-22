/* NORA² nerve figures: shared drawing kit (three.js). Swept surfaces, cut edges, the folded-back "peel" strip, the cut-edge material
   and small procedural textures. Taken unchanged from the FND-01 cutaway (assets/nerve3d.js) so that later figures draw the same way.
   Own work for NORA²; nothing here is traced or copied from any picture or app. */
import * as THREE from './vendor/three.module.min.js';
import { TAU, sstep, cell2 } from './nervemodel.js';
export const DEG = Math.PI / 180, S0 = 33, CYAN = 0x3FE0F0;
export const L3 = (u, v, s) => new THREE.Vector3(u, S0 - s, v), lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* ---------------------------------------------- geometry helpers ---------------------------------------------- */
/* swept surface: ring(theta, s) -> [u, v]. Columns wrap. o.th(j, s) remaps columns; o.keep(j, k, sMid) masks quads; o.flip faces inwards. */
export function grid(ring, n, s0, s1, ds, o = {}) {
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
export function rimPart(go, gi, j, k0, k1) {
  const q = k1 - k0, P = new Float32Array((q + 1) * 6), N = new Float32Array((q + 1) * 6), U = new Float32Array((q + 1) * 4), A = new Float32Array((q + 1) * 2), idx = [], g = (G, k, c) => G.P[(k * G.W + j) * 3 + c];
  for (let k = k0; k <= k1; k++) { const o = (k - k0) * 2, kp = Math.min(k1, k + 1), km = Math.max(k0, k - 1), t = [0, 1, 2].map(c => g(go, kp, c) - g(go, km, c)), r = [0, 1, 2].map(c => g(gi, k, c) - g(go, k, c));
    const nx = r[1] * t[2] - r[2] * t[1], ny = r[2] * t[0] - r[0] * t[2], nz = r[0] * t[1] - r[1] * t[0], l = Math.hypot(nx, ny, nz) || 1;
    for (let c = 0; c < 3; c++) { P[o * 3 + c] = g(go, k, c); P[(o + 1) * 3 + c] = g(gi, k, c); } for (const e of [o, o + 1]) { N[e * 3] = nx / l; N[e * 3 + 1] = ny / l; N[e * 3 + 2] = nz / l; A[e] = go.A[k * go.W + j]; U[e * 2 + 1] = A[e] / 4; } U[(o + 1) * 2] = 0.06; }
  for (let k = 0; k < q; k++) { const a = k * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  return { P, N, U, A, idx };
}
/* flat ring or disc at level s between two outlines given as [u, v] lists of equal length (inner null = disc); normal faces distally */
export function annulus(outer, inner, s, uv, keep) {
  const n = outer.length, P = new Float32Array(n * 6), N = new Float32Array(n * 6), U = new Float32Array(n * 4), A = new Float32Array(n * 2).fill(s), idx = []; let cx = 0, cy = 0; for (const p of outer) { cx += p[0] / n; cy += p[1] / n; }
  for (let j = 0; j < n; j++) { const a = outer[j], b = inner ? inner[j] : [cx, cy], q = [a, b]; for (let e = 0; e < 2; e++) { const i = j * 2 + e, w = uv(q[e][0], q[e][1]); P[i * 3] = q[e][0]; P[i * 3 + 1] = S0 - s; P[i * 3 + 2] = q[e][1]; N[i * 3 + 1] = -1; U[i * 2] = w[0]; U[i * 2 + 1] = w[1]; } }
  for (let j = 0; j < n; j++) { if (keep && !keep(j)) continue; const j1 = (j + 1) % n, a = j * 2, b = j1 * 2, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
  return { P, N, U, A, idx };
}
export function toGeo(...parts) {
  let nv = 0, ni = 0; for (const p of parts) { nv += p.A.length; ni += p.idx.length; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), A = new Float32Array(nv), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0;
  for (const p of parts) { P.set(p.P, vo * 3); N.set(p.N, vo * 3); U.set(p.U, vo * 2); A.set(p.A, vo); for (let i = 0; i < p.idx.length; i++) I[io + i] = p.idx[i] + vo; vo += p.A.length; io += p.idx.length; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('aS', new THREE.BufferAttribute(A, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}
/* tube along any 3D polyline, radius r or r(t) */
export function polyTube(pts, rFn, seg = 8) {
  const n = pts.length, P = [], Nn = [], idx = [], T = new THREE.Vector3(), Nv = new THREE.Vector3(1, 0, 0), B = new THREE.Vector3(), tmp = new THREE.Vector3();
  for (let i = 0; i < n; i++) { T.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); if (i === 0 && Math.abs(T.x) > 0.9) Nv.set(0, 0, 1); Nv.sub(tmp.copy(T).multiplyScalar(Nv.dot(T))).normalize(); B.crossVectors(T, Nv);
    const r = typeof rFn === 'function' ? rFn(i / (n - 1)) : rFn; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a), nx = Nv.x * c + B.x * s, ny = Nv.y * c + B.y * s, nz = Nv.z * c + B.z * s; P.push(pts[i].x + nx * r, pts[i].y + ny * r, pts[i].z + nz * r); Nn.push(nx, ny, nz); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(idx); return g;
}
/* the peel: a wall cut lengthwise into strips, each folding back on its own base like the skin of a banana. outer(th, s) -> [u, v];
   inner the same for a wall with thickness (none = a thin membrane, one surface seen from both sides). set(front, phi) folds everything
   distal to `front` back through the angle phi; proximal to the front the strip lies in its own place, so nothing is moved or removed. */
export function peelStrip(o) {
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
export const cutU = () => ({ uCut: { value: 1e3 }, uSoft: { value: 0.01 }, uGhost: { value: 0 }, uEnd: { value: 1e3 } });
export function cutMat(mat) {
  const U = mat.userData.u = cutU();
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS; varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCut; uniform float uSoft; uniform float uGhost; uniform float uEnd; varying float vS;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vS > uEnd) discard; if (uGhost <= 0.0 && vS > uCut) discard;')
      .replace('#include <dithering_fragment>', 'if (uGhost > 0.0) { float g = smoothstep(uCut - uSoft, uCut + uSoft, vS); gl_FragColor.a *= mix(1.0, uGhost, g); gl_FragColor.rgb += 0.12 * smoothstep(uCut - uSoft * 1.8, uCut - uSoft * 0.3, vS) * (1.0 - g); }\n#include <dithering_fragment>'); };
  mat.customProgramCacheKey = () => 'nfcut'; return mat;
}
/* small procedural textures (made once): collagen streaks and a lobule height map */
export function fibCanvas(base, cols, nLong, nObl, seed) {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, N, N); let a = seed; const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const line = (obl) => { const x0 = R() * N, amp = 2 + 5 * R(), wl = 40 + 60 * R(), ph = R() * TAU, sl = obl ? (R() - 0.5) * 1.6 : 0; x.beginPath(); for (let y = -8; y <= N + 8; y += 6) { const px = x0 + sl * y + amp * Math.sin(y / wl * TAU + ph); y === -8 ? x.moveTo(px, y) : x.lineTo(px, y); } x.strokeStyle = cols[Math.floor(R() * cols.length)]; x.lineWidth = 0.6 + 1.4 * R(); x.globalAlpha = 0.16 + 0.3 * R(); for (const ox of [-N, 0, N]) { x.save(); x.translate(ox, 0); x.stroke(); x.restore(); } };
  for (let i = 0; i < nLong; i++) line(false); for (let i = 0; i < nObl; i++) line(true); x.globalAlpha = 1; return c;
}
export function fatCanvas(base, seed, bump) {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = cell2(i / N * 5, j / N * 5, seed, 5, 5), a2 = cell2(i / N * 9 + 0.37, j / N * 9 + 0.11, seed + 5, 9, 9), b = cell2(i / N * 46, j / N * 46, seed + 3, 46, 46);
    const e = Math.min(a.d2 - a.d1, (a2.d2 - a2.d1) * 1.35), dome = 1 - Math.min(1, a2.d1 * 1.3), ce = sstep(0, 0.1, b.d2 - b.d1), o = (j * N + i) * 4;
    if (bump) { const h = 255 * sstep(0, 0.3, e) * (0.5 + 0.5 * dome) * (0.95 + 0.05 * ce); d[o] = d[o + 1] = d[o + 2] = h; d[o + 3] = 255; continue; }
    const sh = (0.8 + 0.2 * sstep(0, 0.3, e) * (0.6 + 0.4 * dome)) * (0.965 + 0.035 * ce), t = (a.id - 0.5) * 0.6 + (a2.id - 0.5) * 0.6; let r = base[0] + 18 * t, g = base[1] + 26 * t, bl = base[2] + 36 * t;
    if (e < 0.03) { const w = (1 - e / 0.03) * 0.12; r += (246 - r) * w; g += (226 - g) * w; bl += (180 - bl) * w; } d[o] = r * sh; d[o + 1] = g * sh; d[o + 2] = bl * sh; d[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
export function lobeCanvas() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = cell2(i / N * 28, j / N * 28, 11, 28, 28), b = cell2(i / N * 5, j / N * 5, 23, 5, 5), e = sstep(0, 0.22, a.d2 - a.d1), l = sstep(0, 0.12, b.d2 - b.d1), h = 255 * (0.25 + 0.75 * e * (1 - 0.45 * a.d1)) * (0.55 + 0.45 * l), o = (j * N + i) * 4; d[o] = d[o + 1] = d[o + 2] = h; d[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
