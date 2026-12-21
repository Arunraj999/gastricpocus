/* NORA² FND-01 "Inside the sciatic nerve": the one shared geometry (plain ES module, no dependencies).
   Both views read this file: the 3D cutaway (assets/nerve3d.js) and the transverse section (assets/nervefig.js).
   Every outline is a function of the level s along the nerve, so a section at any level, straight or oblique,
   is the true intersection of the same shapes the 3D view draws. Nothing is random at run time: one fixed seed.

   Honesty. This is a teaching construction built from published descriptions, not a scan of a specimen.
   Units are notional: no dimension, count or thickness in this file is a measurement, and none is printed on the figure.
   What the sources support (docs/nora2-ai/foundations/fnd-01-evidence-log.md): two components in one shared sheath, the tibial
   larger and medial, the common fibular smaller, lateral and more superficial; fat outside the sheath, between the sheath and
   each epineurium, and between the fascicles; about half of the area inside the epineurium is non-neural at this level;
   unequal fascicles that undulate and interconnect; a collagen coat on each fascicle with no fat between it and the perineurium;
   a perineurium of one to about fifteen cell layers by fascicle size. Stable ids: sciatic.sharedEnvelope, tibial.epineurium,
   fibular.epineurium, tibial.fascicleNN, tibial.fascicleA (alias of the tracked bundle), tibial.fascicleA.perineurium. */
export const TAU = Math.PI * 2;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ell = (a, b, th) => a * b / Math.hypot(b * Math.cos(th), a * Math.sin(th));
const hash2 = (i, j, k) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(k | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
/* cellular (lobule) pattern: nearest and second-nearest feature point; nx > 0 wraps the x axis every nx cells */
export function cell2(x, y, seed, nx = 0, ny = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const cx = xi + a, cy = yi + b, wx = nx ? ((cx % nx) + nx) % nx : cx, wy = ny ? ((cy % ny) + ny) % ny : cy, fx = cx + 0.15 + 0.7 * hash2(wx, wy, seed), fy = cy + 0.15 + 0.7 * hash2(wx, wy, seed + 7), d = Math.hypot(fx - x, fy - y);
    if (d < d1) { d2 = d1; d1 = d; id = hash2(wx, wy, seed + 13); } else if (d < d2) d2 = d;
  }
  return { d1, d2, id };
}
/* levels along the nerve (notional units, proximal 0 to distal): where each layer's cut edge sits in the cutaway */
export const LV = { L: 66, ref: 40, win0: 25, sheath: 33, comp: 45, cont: 50.5, fasc: 60, secMin: 24, secMax: 44, winTheta: 1.72, winHalf: 1.05 };

const TW = 0.5;
export function buildModel(seed = 20261221) {
  const R = rng(seed);
  const mkComp = (id, name, a, b, cu, cv, tE, du, dv, tw) => ({ id, name, a, b, cu, cv, tE, du, dv, tw, h: [2, 3, 4, 5].map((m, i) => ({ m, A: [0.03, 0.026, 0.014, 0.009][i] * (0.7 + 0.6 * R()), p: R() * TAU, w: (R() - 0.5) * 0.018 })) });
  const comps = { tibial: mkComp('tibial', 'Tibial component', 4.3, 3.4, -3.15, 0, 0.40, -0.005, 0, 1), fibular: mkComp('fibular', 'Common fibular component', 2.85, 2.25, 4.55, 1.0, 0.30, 0.02, 0.004, -0.7) };
  const centre = (c, s) => [c.cu + c.du * (s - 20), c.cv + c.dv * (s - 20)];
  /* each component turns gently as one body along its length: outline and contents turn together, so the spacing packed at one level holds at every level */
  const twist = (c, s) => TW * c.tw * (s - 37) / 25 + 0.075 * Math.sin(s / 1.75 + (c.id === 'tibial' ? 0.6 : 2.3));   /* a steady turn plus a slow sway: the bundles take a wavy course */
  const rOuter0 = (c, th, s) => { let k = 1; for (const h of c.h) k += h.A * Math.cos(h.m * th + h.p + h.w * s); return ell(c.a, c.b, th) * k; };
  const rIn0 = (c, th, s) => rOuter0(c, th, s) - c.tE;   /* in the component's own (unturned) frame */
  const rOuter = (c, th, s) => rOuter0(c, th - twist(c, s), s);
  const rInner = (c, th, s) => rOuter(c, th, s) - c.tE;
  const inside = (c, x, y, s, m) => Math.hypot(x, y) < rIn0(c, Math.atan2(y, x), s) - m;

  /* ---- fascicles: unequal bundles packed into each component, then grown until about 46% of the inner area is neural ---- */
  function pack(c, n, rMin, rMax, big) {
    const s = LV.ref, mg = c.id === 'tibial' ? 0.13 : 0.07; let area = 0; for (let i = 0; i < 720; i++) { const r = rIn0(c, i / 720 * TAU, s); area += 0.5 * r * r * TAU / 720; }
    const P = []; const radii = []; for (let i = 0; i < n; i++) radii.push(i < big ? rMax * (0.9 + 0.1 * R()) : rMin + (rMax * 0.82 - rMin) * Math.pow(R(), 1.8)); radii.sort((p, q) => q - p);
    const fits = (x, y, rE, skip) => { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (!inside(c, x + rE * Math.cos(a), y + rE * Math.sin(a), s, mg)) return false; } for (const p of P) if (p !== skip && Math.hypot(p.x - x, p.y - y) < p.rE + rE + 0.18) return false; return true; };
    for (const r0 of radii) { let r = r0 * 0.62, done = false; const e2 = 0.03 + 0.12 * R(), e3 = 0.05 * R();
      for (let sh = 0; sh < 12 && !done; sh++) { const rE = r * (1 + e2 + e3); for (let t = 0; t < 3000; t++) { const th = R() * TAU, lim = rIn0(c, th, s) - rE - 0.08; if (lim <= 0) continue; const rho = lim * Math.sqrt(R()), x = rho * Math.cos(th), y = rho * Math.sin(th); if (fits(x, y, rE, null)) { P.push({ x, y, R: r, e2, e3, rE, al: R() * TAU, be: R() * TAU }); done = true; break; } } if (!done) r *= 0.92; } }
    const frac = () => P.reduce((a, p) => a + Math.PI * p.R * p.R, 0) / area;
    const relax = iters => { let worst = 0; for (let it = 0; it < iters; it++) { worst = 0;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; const need = a.rE + b.rE + 0.18; if (d < need) { const m = (need - d) / 2; dx /= d; dy /= d; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; worst = Math.max(worst, need - d); } }
      for (const p of P) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, px = p.x + p.rE * Math.cos(a), py = p.y + p.rE * Math.sin(a), lim = rIn0(c, Math.atan2(py, px), s) - mg, d = Math.hypot(px, py); if (d > lim) { const m = d - lim; p.x -= px / d * m; p.y -= py / d * m; worst = Math.max(worst, m); } } }
      return worst; };
    for (const step of [1.02, 1.008]) for (let g = 0; g < 80 && frac() < 0.462; g++) { const keep = P.map(p => ({ x: p.x, y: p.y, R: p.R, rE: p.rE })); for (const p of P) { p.R *= step; p.rE *= step; } if (relax(220) > 0.012) { P.forEach((p, i) => Object.assign(p, keep[i])); break; } }
    relax(60); return { P, frac: frac(), area };
  }
  const fascicles = [], packInfo = {};
  for (const [c, n, rMin, rMax, big] of [[comps.tibial, 36, 0.2, 0.66, 4], [comps.fibular, 18, 0.18, 0.58, 3]]) {
    const pk = pack(c, n, rMin, rMax, big); packInfo[c.id] = { n: pk.P.length, neuralFraction: pk.frac };
    const rs = pk.P.map(p => p.R), lo = Math.min(...rs), hi = Math.max(...rs);
    pk.P.forEach((p, i) => { const th0 = Math.atan2(p.y, p.x); fascicles.push({ id: c.id + '.fascicle' + String(i + 1).padStart(2, '0'), n: i + 1, comp: c.id, R: p.R, e2: p.e2, e3: p.e3, rE: p.rE, al: p.al, be: p.be, x0: p.x, y0: p.y, th0, k0: Math.hypot(p.x, p.y) / rIn0(c, th0, LV.ref),
      wA: 0.016 + 0.022 * R(), wl: 9 + 8 * R(), wp: R() * TAU, wq: R() * TAU, nLam: Math.max(1, Math.min(15, Math.round(2 + 11 * (p.R - lo) / (hi - lo || 1)))) }); });
  }
  const byId = {}; for (const f of fascicles) byId[f.id] = f;
  const fascCentre = (f, s) => { const c = comps[f.comp], th = f.th0 + twist(c, s), rho = f.k0 * rInner(c, th, s), g = centre(c, s); return [g[0] + rho * Math.cos(th) + f.wA * Math.sin(s / f.wl * TAU + f.wp), g[1] + rho * Math.sin(th) + f.wA * Math.cos(s / (f.wl * 1.3) * TAU + f.wq)]; };
  const fascR = (f, ph, s) => f.R * (1 + f.e2 * Math.cos(2 * (ph - f.al - twist(comps[f.comp], s))) + f.e3 * Math.cos(3 * ph + f.be));
  /* interfascicular bed: the surface left when the outer epineurium is lifted. Fat and loose collagen reach to just under the
     epineurium and are scooped out along each superficial fascicle so that its upper part shows (a dissector's view, constructed). */
  const periph = {}; for (const id in comps) { const c = comps[id]; periph[id] = fascicles.filter(f => f.comp === id && Math.hypot(f.x0, f.y0) + f.R > rIn0(c, f.th0, LV.ref) - 0.62); }
  const bedParts = (c, th, s) => { const base = rInner(c, th, s) - 0.07, tw = twist(c, s); let r = base, w = 0;
    for (const f of periph[c.id]) { const tf = f.th0 + tw, rho = f.k0 * rInner(c, tf, s), hw = Math.asin(Math.min(0.95, f.R * 1.05 / rho)); let d = Math.atan2(Math.sin(th - tf), Math.cos(th - tf)) / hw; if (d < 0) d = -d; if (d >= 1) continue;
      const nz = 0.5 + 0.5 * Math.sin(s / f.wl * 3.6 + f.wp * 3.1 + f.n), q = (1 - d * d) * (1 - d * d), tgt = rho + f.R * (0.28 + 0.9 * nz * nz);   /* how deeply each bundle is buried varies along its length */ if (tgt < base) { r = Math.min(r, base - (base - tgt) * q); w = Math.max(w, q); } }
    if (c.id === 'tibial') for (const b of branches) { if (s < b.s0 + 0.4 || s > b.s1 - 0.4) continue; const g = centre(c, s), q0 = brCentre(b, s), tf = Math.atan2(q0[1] - g[1], q0[0] - g[0]), rho = Math.hypot(q0[0] - g[0], q0[1] - g[1]), hw = Math.asin(Math.min(0.95, b.R * 1.9 / rho)); let d = Math.atan2(Math.sin(th - tf), Math.cos(th - tf)) / hw; if (d < 0) d = -d; if (d >= 1) continue; const q = (1 - d * d) * (1 - d * d), tgt = rho + b.R * 0.2; if (tgt < base) { r = Math.min(r, base - (base - tgt) * q); w = Math.max(w, q); } }
    return [r, w]; };
  const bedR = (c, th, s) => bedParts(c, th, s)[0];
  /* the tracked bundle (fascicle A): a larger tibial bundle lying under the window in the epineurium */
  const tib = fascicles.filter(f => f.comp === 'tibial'), wdir = [Math.cos(LV.winTheta), Math.sin(LV.winTheta)], rSorted = tib.map(f => f.R).sort((a, b) => a - b), rWant = rSorted[Math.floor(rSorted.length * 0.72)];
  let selF = null, best = -1e9; for (const f of tib) { if (f.R < rWant) continue; const sc = f.x0 * wdir[0] + f.y0 * wdir[1]; if (sc > best) { best = sc; selF = f; } }
  selF.alias = 'tibial.fascicleA'; selF.nLam = 9; byId['tibial.fascicleA'] = selF;   /* layers drawn on the tracked bundle: illustrative, inside the published range */
  /* one interconnection: a small bundle that leaves one fascicle and joins its neighbour (constructed from published anatomy) */
  let br = null; { let bd = 1e9; for (const a of tib) for (const b of tib) { if (a === b || a === selF || b === selF || a.y0 < 0.2 || b.y0 < 0.2 || a.n > b.n) continue; const d = Math.hypot(a.x0 - b.x0, a.y0 - b.y0) - a.rE - b.rE; if (d < bd) { bd = d; br = { id: 'tibial.branch01', comp: 'tibial', from: a.id, to: b.id, s0: 29, s1: 42, R: Math.min(0.17, 0.5 * Math.min(a.R, b.R)) }; } } }
  /* two more links, between neighbouring bundles under the opening in the epineurium, so that the interconnection shows (constructed) */
  const branches = br ? [br] : []; { const used = new Set(br ? [br.from, br.to] : []), tw38 = twist(comps.tibial, 38), off = f => Math.abs(Math.atan2(Math.sin(f.th0 + tw38 - LV.winTheta), Math.cos(f.th0 + tw38 - LV.winTheta))), cand = [];
    for (const a of periph.tibial) for (const b of periph.tibial) { if (a.n >= b.n || a === selF || b === selF || off(a) > LV.winHalf - 0.1 || off(b) > LV.winHalf - 0.1) continue; const d = Math.hypot(a.x0 - b.x0, a.y0 - b.y0) - a.rE - b.rE; if (d < 0.7) cand.push({ a, b, d }); }
    cand.sort((p, q) => p.d - q.d || p.a.n - q.a.n); const spans = [[33.5, 40.5], [38.5, 45.5]];
    for (const q of cand) { if (branches.length >= 3) break; if (used.has(q.a.id) || used.has(q.b.id)) continue; used.add(q.a.id); used.add(q.b.id); const sp = spans[branches.length - 1]; branches.push({ id: 'tibial.branch0' + (branches.length + 1), comp: 'tibial', from: q.a.id, to: q.b.id, s0: sp[0], s1: sp[1], R: Math.min(0.17, 0.5 * Math.min(q.a.R, q.b.R)) }); } }
  const brCentre = (b, s) => { const a = fascCentre(byId[b.from], s), e = fascCentre(byId[b.to], s), t = sstep(b.s0, b.s1, s); return [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t]; }, branchCentre = s => brCentre(br, s);

  /* ---- shared paraneural sheath: a smooth envelope round both components (convex hull plus a fat-filled gap) ---- */
  const NA = 180, KS = 3, KN = Math.ceil(LV.L / KS) + 2, tab = new Float32Array(KN * NA), gx = new Float32Array(KN), gy = new Float32Array(KN), tS = 0.13, PAD = 0.62;
  for (let k = 0; k < KN; k++) { const s = k * KS, pts = [];
    for (const id in comps) { const c = comps[id], g = centre(c, s); for (let i = 0; i < 240; i++) { const th = i / 240 * TAU, r = rOuter(c, th, s); pts.push([g[0] + r * Math.cos(th), g[1] + r * Math.sin(th)]); } }
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lower = [], upper = [];
    for (const p of pts) { while (lower.length > 1 && cr(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (upper.length > 1 && cr(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
    const H = lower.slice(0, -1).concat(upper.slice(0, -1)); let A = 0, mx = 0, my = 0; for (let i = 0; i < H.length; i++) { const p = H[i], q = H[(i + 1) % H.length], w = p[0] * q[1] - q[0] * p[1]; A += w; mx += (p[0] + q[0]) * w; my += (p[1] + q[1]) * w; } gx[k] = mx / (3 * A); gy[k] = my / (3 * A);
    const raw = new Float32Array(NA);
    for (let i = 0; i < NA; i++) { const a = i / NA * TAU, dx = Math.cos(a), dy = Math.sin(a); let rr = 0; for (let e = 0; e < H.length; e++) { const p = H[e], q = H[(e + 1) % H.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - gx[k]) * ey - (p[1] - gy[k]) * ex) / den, u = ((p[0] - gx[k]) * dy - (p[1] - gy[k]) * dx) / den; if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) rr = Math.max(rr, t); } raw[i] = rr + PAD; }
    let cur = raw; for (let pass = 0; pass < 2; pass++) { const nx = new Float32Array(NA); for (let i = 0; i < NA; i++) { let v = 0; for (let d = -3; d <= 3; d++) v += cur[(i + d + NA) % NA]; nx[i] = v / 7; } cur = nx; }
    for (let i = 0; i < NA; i++) tab[k * NA + i] = Math.max(cur[i], raw[i] - 0.2) * (1 + 0.012 * Math.sin(3 * i / NA * TAU + s * 0.11) + 0.008 * Math.sin(7 * i / NA * TAU - s * 0.07));
  }
  const sheathG = s => { const f = Math.min(KN - 1.001, Math.max(0, s / KS)), k = Math.floor(f), t = f - k; return [gx[k] + (gx[k + 1] - gx[k]) * t, gy[k] + (gy[k + 1] - gy[k]) * t]; };
  const sheathR = (ph, s) => { const f = Math.min(KN - 1.001, Math.max(0, s / KS)), k = Math.floor(f), t = f - k, a = ((ph / TAU) % 1 + 1) % 1 * NA, i = Math.floor(a), u = a - i, i1 = (i + 1) % NA;
    const r0 = tab[k * NA + i] + (tab[k * NA + i1] - tab[k * NA + i]) * u, r1 = tab[(k + 1) * NA + i] + (tab[(k + 1) * NA + i1] - tab[(k + 1) * NA + i]) * u; return r0 + (r1 - r0) * t; };

  /* ---- vessels: paths that are single-valued in s, so a section cuts each one once ---- */
  const vessels = []; let vn = 0;
  const onSurface = (kind, cid, th0, r, type, s0, s1, turn) => { const a1 = 0.09 + 0.1 * R(), l1 = 1.6 + 1.2 * R(), p1 = R() * TAU, a2 = 0.035 + 0.03 * R(), l2 = 0.42 + 0.2 * R(), p2 = R() * TAU, dr = (R() - 0.5) * 0.01;
    const ang = s => th0 + dr * (s - s0) + a1 * Math.sin(s / l1 + p1) + a2 * Math.sin(s / l2 + p2) + (turn ? turn * sstep(s0, s0 + 6, s) : 0) + (cid ? twist(comps[cid], s) - twist(comps[cid], s0) : 0);
    const at = kind === 'para' ? s => { const a = ang(s), g = sheathG(s), rr = sheathR(a, s) + r * 0.3; return [g[0] + rr * Math.cos(a), g[1] + rr * Math.sin(a)]; }
      : s => { const c = comps[cid], a = ang(s), g = centre(c, s), rr = kind === 'sub' ? rInner(c, a, s) - 0.028 : rOuter(c, a, s) + r * 0.3; return [g[0] + rr * Math.cos(a), g[1] + rr * Math.sin(a)]; };
    const v = { id: 'vessel' + String(++vn).padStart(2, '0'), kind, comp: cid, type, r, s0, s1, at, ang }; vessels.push(v); return v; };
  for (const [cid, list] of [['tibial', [0.55, 1.5, 2.45, 3.6, 4.7, 5.6]], ['fibular', [0.4, 1.55, 2.9, 4.6]]]) list.forEach((th, i) => {
    const art = onSurface('epi', cid, th + (R() - 0.5) * 0.2, 0.085 + 0.03 * R(), 'artery', 0, LV.L); onSurface('epi', cid, art.ang(0) + 0.085 + 0.02 * R(), 0.11 + 0.03 * R(), 'vein', 0, LV.L);
    for (let b = 0; b < 3; b++) { const sb = 6 + R() * 44, sg = R() < 0.5 ? -1 : 1; onSurface('epi', cid, art.ang(sb), 0.045 + 0.02 * R(), i % 2 ? 'vein' : 'artery', sb, Math.min(LV.L, sb + 8 + 8 * R()), sg * (0.5 + 0.5 * R())); } });
  [0.9, 2.2, 3.9, 5.3].forEach((ph, i) => onSurface('para', null, ph, 0.07 + 0.03 * R(), i % 2 ? 'vein' : 'artery', 0, LV.L));
  { const c = comps.tibial, NN = 720, ok = [], runs = []; for (let i = 0; i < NN; i++) ok.push(bedParts(c, i / NN * TAU, LV.ref)[1] === 0);   /* small vessels on the ridges of the bed, just under the epineurium */
    for (let i = 0; i < NN; i++) if (ok[i] && !ok[(i - 1 + NN) % NN]) { let n = 0; while (ok[(i + n) % NN] && n < NN) n++; runs.push({ th: (i + n / 2) / NN * TAU, w: n / NN * TAU }); }
    runs.sort((p, q) => q.w - p.w); runs.slice(0, 10).forEach((q, i) => { if (q.w < 0.045) return; const r = 0.026 + 0.008 * R(), th0 = q.th - twist(c, LV.ref), ph = R() * TAU, wl = 0.7 + 0.5 * R(), amp = Math.min(0.02, q.w * 0.18), ang = s => th0 + twist(c, s) + amp * Math.sin(s / wl + ph);
      if (branches.some(b => { for (let s = b.s0; s <= b.s1; s += 0.5) { const g = centre(c, s), q0 = brCentre(b, s), tf = Math.atan2(q0[1] - g[1], q0[0] - g[0]), d = th0 + twist(c, s) - tf; if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < 0.24) return true; } return false; })) return;   /* no vessel on a ridge that a link crosses */
      vessels.push({ id: 'vessel' + String(++vn).padStart(2, '0'), kind: 'sub', comp: 'tibial', type: i % 2 ? 'vein' : 'artery', r, s0: 0, s1: LV.L, ang, at: s => { const a = ang(s), g = centre(c, s), rr = bedR(c, a, s) + 0.5 * r; return [g[0] + rr * Math.cos(a), g[1] + rr * Math.sin(a)]; } }); }); }
  for (const [c, want] of [[comps.tibial, 16], [comps.fibular, 7]]) { const mine = fascicles.filter(f => f.comp === c.id), cand = [], s = LV.ref;
    for (let gy2 = -c.b; gy2 <= c.b; gy2 += 0.09) for (let gx2 = -c.a; gx2 <= c.a; gx2 += 0.09) { if (!inside(c, gx2, gy2, s, 0.16)) continue; let cl = 9; for (const f of mine) cl = Math.min(cl, Math.hypot(f.x0 - gx2, f.y0 - gy2) - f.rE); if (cl >= 0.15) cand.push({ x: gx2, y: gy2, cl }); }
    cand.sort((a, b) => b.cl - a.cl); const picked = []; for (const q of cand) { if (picked.length >= want) break; if (picked.every(p => Math.hypot(p.x - q.x, p.y - q.y) > 0.75)) picked.push(q); }
    picked.forEach((q, i) => { const th0 = Math.atan2(q.y, q.x), k0 = Math.hypot(q.x, q.y) / rIn0(c, th0, s), r = Math.min(0.1, (q.cl - 0.07)) * (0.7 + 0.3 * R()), pa = R() * TAU, pb = R() * TAU, wl = 0.5 + 0.3 * R(), amp = Math.min(0.035, q.cl * 0.25);
      vessels.push({ id: 'vessel' + String(++vn).padStart(2, '0'), kind: 'inter', comp: c.id, type: i % 2 ? 'vein' : 'artery', r, s0: 0, s1: LV.L, at: s2 => { const th = th0 + twist(c, s2), rho = k0 * rInner(c, th, s2), g = centre(c, s2); return [g[0] + rho * Math.cos(th) + amp * Math.sin(s2 / wl + pa), g[1] + rho * Math.sin(th) + amp * Math.cos(s2 / wl + pb)]; } }); }); }

  /* ---- outlines and sections ---- */
  const compPoint = (c, th, s, which) => { const g = centre(c, s), r = which === 'inner' ? rInner(c, th, s) : which === 'mid' ? rInner(c, th, s) + c.tE * 0.5 : rOuter(c, th, s); return [g[0] + r * Math.cos(th), g[1] + r * Math.sin(th)]; };
  const fascPoint = (f, ph, s, grow = 0) => { const g = fascCentre(f, s), r = fascR(f, ph, s) + grow; return [g[0] + r * Math.cos(ph), g[1] + r * Math.sin(ph)]; };
  const sheathPoint = (ph, s, inset = 0) => { const g = sheathG(s), r = sheathR(ph, s) - inset; return [g[0] + r * Math.cos(ph), g[1] + r * Math.sin(ph)]; };
  /* section through the level s0. t = tan(tilt): the plane is s = s0 + t * (u - uG), so the lateral side is cut more distally.
     Returned points are in the plane's own coordinates (u stretched by the tilt, v unchanged), with the level each point came from. */
  function section(s0, t = 0, q = 1) {
    const uG = sheathG(s0)[0], st = Math.sqrt(1 + t * t);
    const solve = fn => { let s = s0, p = fn(s); if (t) for (let i = 0; i < 5; i++) { s = Math.min(LV.L, Math.max(0, s0 + t * (p[0] - uG))); p = fn(s); } return [uG + (p[0] - uG) * st, p[1], s]; };
    const ring = (n, fn) => { const a = new Float32Array(n * 2); for (let j = 0; j < n; j++) { const p = solve(s => fn(j / n * TAU, s)); a[j * 2] = p[0]; a[j * 2 + 1] = p[1]; } return a; };
    const out = { s0, t, uG, sheath: { outer: ring(Math.round(160 * q), (a, s) => sheathPoint(a, s)), inner: ring(Math.round(160 * q), (a, s) => sheathPoint(a, s, tS)) }, comps: {}, fasc: [], vessels: [] };
    for (const id in comps) { const c = comps[id]; out.comps[id] = { outer: ring(Math.round(128 * q), (a, s) => compPoint(c, a, s, 'outer')), inner: ring(Math.round(128 * q), (a, s) => compPoint(c, a, s, 'inner')), bed: ring(Math.round(160 * q), (a, s) => { const g = centre(c, s), r = bedR(c, a, s); return [g[0] + r * Math.cos(a), g[1] + r * Math.sin(a)]; }), c: solve(s => centre(c, s)) }; }
    for (const f of fascicles) out.fasc.push({ id: f.id, alias: f.alias, comp: f.comp, n: f.n, R: f.R, nLam: f.nLam, pts: ring(Math.round(44 * q), (a, s) => fascPoint(f, a, s)), c: solve(s => fascCentre(f, s)) });
    for (const b of branches) { const c = solve(s => brCentre(b, s)); if (c[2] > b.s0 && c[2] < b.s1) out.fasc.push({ id: b.id, comp: 'tibial', branch: true, R: b.R, nLam: 1, pts: ring(20, (a, s) => { const g = brCentre(b, s); return [g[0] + b.R * Math.cos(a), g[1] + b.R * Math.sin(a)]; }), c }); }
    for (const v of vessels) { const p = solve(v.at); if (p[2] >= v.s0 && p[2] <= v.s1) out.vessels.push({ id: v.id, kind: v.kind, comp: v.comp, type: v.type, u: p[0], v: p[1], r: v.r }); }
    return out;
  }
  return { LV, seed, comps, fascicles, byId, sel: selF, branch: br, branchCentre, branches, brCentre, vessels, packInfo, tS, centre, rOuter, rInner, twist, fascCentre, fascR, fascPoint, compPoint, sheathG, sheathR, sheathPoint, bedR, bedParts, section };
}
