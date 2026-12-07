/* NORA² paediatric neuraxial teaching models: original schematic 3D geometry, drawn from published paediatric measurements.
   Two scenes:  "sacrum" (caudal block: infant sacrum and coccyx, sacrococcygeal ligament, caudal space, dural sac, needle, probe planes)
                "spine"  (basics: T7 to coccyx, cord, conus, cauda equina, dural sac, iliac crests and intercristal line, probe planes, flexion).
   No third-party mesh, image or figure is used. Proportions are illustrative; levels are cited in the on-screen legend and in
   docs/nora2-ai/reviews/paed3d-anatomy-sources.md. Draft for clinical sign-off.
   Usage: mountPaed3D(el, { scene:'sacrum'|'spine', age:'neonate'|'infant'|'child', state:'idle', labels:true|'all'|false })
          labels:true shows the key structures; 'all' shows every label; a tap on the model reveals the nearest other label.
          -> { setState, setAge, setView, setVolume, setProbe, setFlex, setToggle, setLabels, getInfo, dispose }               */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const V3 = THREE.Vector3, D2R = Math.PI / 180;
const COL = {
  bone: '#EDE3C9', boneCut: '#CDB98C', cart: '#CCDBEB', dura: '#3564CC', cord: '#F6C445', filum: '#F3E2A6', membrane: '#A8713E',
  membraneCut: '#7E5128', skin: '#C99A86', fat: '#E9DDB2', inj: '#1FC8B4', needle: '#D9E0E8', hazard: '#E5484D', probe: '#B9C8D9',
  plane: '#E040FB', icl: '#7FD8FF', hole: '#3B2C22', mark: '#FFB020'
};
const SEG = { T: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], L: ['L1', 'L2', 'L3', 'L4', 'L5'], S: ['S1', 'S2', 'S3', 'S4', 'S5'], C: ['Co1', 'Co2', 'Co3', 'Co4'] };
const PART = { top: 0, upper: 0.125, mid: 0.375, lower: 0.625, bottom: 0.75, disc: 0.875 };

/* ---------- sources (full records in docs/nora2-ai/reviews/paed3d-anatomy-sources.md) ---------- */
const REF = {
  sahin: 'Sahin 1997', rozzelle: 'Rozzelle 2014', vs15: 'van Schoor 2015', kesler: 'Kesler 2007', blaaza: 'Blaaza 2023',
  shin: 'Shin 2009', ponde: 'Ponde 2022', vs18: 'van Schoor 2018', vs14: 'van Schoor 2014', tame: 'Tame 2003', jung: 'Jung 2016',
  scharf: 'Scharf 1998', park: 'Park 2006', rauk: 'RA-UK Plan A Paeds', cicek: 'Cicekcibasi 2014', meylani: 'Meylani 2025',
  broome: 'Broome 1998', mirj: 'Mirjalili 2015', koo: 'Koo 2009', abo: 'Abo 2010', oncel: 'Öncel 2013', deeg: 'Deeg 2007',
  brenner: 'Brenner 2011', thomas: 'Thomas 2010', lundblad: 'Lundblad 2011', adewale: 'Adewale 2000', lee: 'Lee 2017'
};

/* ---------- age bands ---------- */
const AGES = {
  neonate: {
    label: 'Neonate (term, 0–28 days)', short: 'Neonate', k: 1.0, curveL: 1.5, ls: -12, sacCurve: 6, coccyxOss: 0, fused: [], lumFused: false,
    cornuGap: 9, skin: 9, conus: ['L2', 'upper'], conusBand: [['L1', 'top'], ['L3', 'mid']], sac: ['S2', 'disc'], icl: ['L4', 'disc'], iclFlex: ['L5', 'upper'],
    conusTxt: 'L1–L2; at or above L2 in 87–92%; lower limit about L2/L3 to L3', conusRef: ['sahin', 'rozzelle', 'vs15'],
    sacTxt: 'about S2/S3 (placement illustrative); below S3 in 10% of preterm neonates', sacRef: ['ponde', 'vs18'],
    iclTxt: 'L4/L5 lying prone; upper L5 when flexed', iclRef: ['vs14'],
    distTxt: 'Sac end to hiatus apex: mean 10.45 mm (4.9–26.3), 39 neonatal cadavers. Ligament to sac: mean 17.4 mm (10.6–26.3), 40 preterm infants on ultrasound.', distRef: ['vs18', 'ponde'], distShort: '10.45 mm (4.9–26.3) cadaver · 17.4 mm (10.6–26.3) preterm US'
  },
  infant: {
    label: 'Infant (1–12 months)', short: 'Infant', k: 1.15, curveL: 0.5, ls: -16, sacCurve: 6.5, coccyxOss: 0, fused: [], lumFused: false,
    cornuGap: 12, skin: 12, conus: ['L1', 'bottom'], conusBand: [['T12', 'mid'], ['L2', 'disc']], sac: ['S2', 'upper'], icl: ['L5', 'mid'], iclFlex: null,
    conusTxt: 'lower L1 to L1/L2 (MRI mean lower L1 in the first 6 months)', conusRef: ['blaaza', 'rozzelle'],
    sacTxt: 'upper S2 (median; range mid-L5 to mid-S3)', sacRef: ['shin', 'blaaza'],
    iclTxt: 'L5 (median on MRI)', iclRef: ['tame', 'jung'],
    distTxt: 'Ligament to sac distance increases with age and varies widely; no verified infant value is drawn.', distRef: ['jung', 'adewale', 'lee'], distShort: 'increases with age; wide variation (value not shown)'
  },
  child: {
    label: 'Child over 1 year (drawn at about 3 years)', short: 'Child >1 y', k: 1.35, curveL: -2.5, ls: -22, sacCurve: 7, coccyxOss: 1, fused: ['S1', 'S2'], lumFused: true,
    cornuGap: 16, skin: 17, conus: ['L1', 'lower'], conusBand: [['T12', 'disc'], ['L2', 'mid']], sac: ['S2', 'mid'], icl: ['L5', 'mid'], iclFlex: null,
    conusTxt: 'lower third of L1 (mode L1/L2); normally not below mid-L2', conusRef: ['kesler', 'vs15', 'jung'],
    sacTxt: 'mid-S2 (range L5/S1 to S3/S4)', sacRef: ['blaaza', 'scharf', 'shin'],
    iclTxt: 'mid-L5 (median)', iclRef: ['jung', 'tame'],
    distTxt: 'Ligament to sac distance increases with age and varies widely; no verified value for this age is drawn.', distRef: ['jung', 'adewale', 'lee'], distShort: 'increases with age; wide variation (value not shown)'
  }
};
const VOL = { 0.5: { txt: 'sacral', reach: ['S1', 'top'] }, 1.0: { txt: 'lumbar', reach: ['L2', 'mid'] }, 1.25: { txt: 'lower thoracic', reach: ['T11', 'mid'] } };

/* ---------- CSS (scoped, p3d-) ---------- */
const CSS = `
.p3d{--p3d-bg:#0B1020;--p3d-ink:#DCE4F2;--p3d-mute:#93A2BE;--p3d-line:rgba(255,255,255,.12);font-family:"Plus Jakarta Sans","Segoe UI",Helvetica,Arial,sans-serif;color:var(--p3d-ink);background:var(--p3d-bg);border-radius:16px;padding:10px;box-sizing:border-box;position:relative;line-height:1.35}
.p3d *{box-sizing:border-box}
.p3d-bar{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin:0 0 8px}
.p3d-grp{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.p3d-grp>span{font:600 10.5px/1 "DM Mono",ui-monospace,Menlo,monospace;color:var(--p3d-mute);text-transform:uppercase;letter-spacing:.06em;margin-right:2px}
.p3d-btn{font:600 12px/1 "Plus Jakarta Sans","Segoe UI",sans-serif;color:var(--p3d-ink);background:rgba(255,255,255,.06);border:1px solid var(--p3d-line);border-radius:999px;padding:6px 10px;cursor:pointer;white-space:nowrap}
.p3d-btn:hover{background:rgba(255,255,255,.12)}
.p3d-btn[aria-pressed="true"]{background:#1FC8B4;border-color:#1FC8B4;color:#04201C}
.p3d-btn.p3d-warn[aria-pressed="true"]{background:#E5484D;border-color:#E5484D;color:#fff}
.p3d-btn:focus-visible{outline:2px solid #7FD8FF;outline-offset:2px}
.p3d-sel{font:600 12px/1 "Plus Jakarta Sans",sans-serif;color:var(--p3d-ink);background:#141b33;border:1px solid var(--p3d-line);border-radius:999px;padding:5px 8px}
.p3d-main{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:10px;align-items:start}
.p3d.p3d-narrow .p3d-main{grid-template-columns:1fr}
.p3d.p3d-narrow .p3d-side{grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}
.p3d-card svg.p3d-pos{max-width:300px;margin:0 auto}
.p3d-stage{position:relative;width:100%;aspect-ratio:4/3;max-height:640px;min-height:300px;border-radius:12px;overflow:hidden;background:radial-gradient(120% 90% at 50% 35%,#18223f 0%,#0B1020 70%);touch-action:none}
.p3d-stage canvas{display:block;width:100%!important;height:100%!important;cursor:grab}
.p3d-stage canvas:active{cursor:grabbing}
.p3d-labs,.p3d-lines{position:absolute;inset:0;pointer-events:none}
.p3d-lab{position:absolute;left:0;top:0;font:600 11.5px/1.15 "Plus Jakarta Sans","Segoe UI",sans-serif;color:#F3F6FB;background:rgba(9,14,30,.78);border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:3px 6px;white-space:nowrap;will-change:transform}
.p3d-lab.p3d-lv{font:600 10.5px/1 "DM Mono",ui-monospace,Menlo,monospace;background:rgba(9,14,30,.55);color:#C9D4E8;padding:2px 4px}
.p3d-lab.p3d-key{border-color:#FFB020;color:#FFE2A8}
.p3d-lab.p3d-tan{border-color:#C48A52;color:#F2D3B0}
.p3d-lab.p3d-teal{border-color:#1FC8B4;color:#BFF5EE}
.p3d-lab.p3d-red{border-color:#E5484D;color:#FFC9CB}
.p3d-lab.p3d-mag{border-color:#E040FB;color:#F6C8FF}
.p3d-orient{position:absolute;left:8px;bottom:8px;width:150px;height:118px;pointer-events:none}
.p3d-vname{position:absolute;left:10px;top:8px;font:600 11px/1.3 "DM Mono",ui-monospace,Menlo,monospace;color:#B8C6E0;background:rgba(9,14,30,.6);padding:4px 7px;border-radius:6px;pointer-events:none;max-width:70%}
.p3d-status{position:absolute;right:10px;top:8px;font:600 11.5px/1.3 "Plus Jakarta Sans",sans-serif;color:#E6ECF7;background:rgba(9,14,30,.72);border:1px solid var(--p3d-line);padding:5px 8px;border-radius:8px;pointer-events:none;max-width:52%;text-align:right}
.p3d-side{display:grid;gap:10px}
.p3d-card{background:rgba(255,255,255,.04);border:1px solid var(--p3d-line);border-radius:12px;padding:9px 10px}
.p3d-card h4{margin:0 0 6px;font:700 12.5px/1.25 "Plus Jakarta Sans",sans-serif;color:#fff}
.p3d-card p,.p3d-card li{margin:0;font-size:11.5px;color:var(--p3d-mute)}
.p3d-card ul{margin:0;padding:0;list-style:none;display:grid;gap:5px}
.p3d-card li b{color:var(--p3d-ink);font-weight:700}
.p3d-card svg{width:100%;height:auto;display:block;border-radius:8px}
.p3d-sw{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px;border:1px solid rgba(255,255,255,.25)}
.p3d-ref{font:500 10.5px/1.3 "DM Mono",ui-monospace,Menlo,monospace;color:#8FA3C8}
.p3d-note{font-size:11px;color:#8FA0BF;margin-top:6px}
.p3d-cap{margin-top:8px;font-size:11.5px;color:var(--p3d-mute);line-height:1.45}
.p3d-cap b{color:var(--p3d-ink)}
.p3d-hide{display:none!important}
@media (max-width:520px){.p3d{padding:8px}.p3d-btn{padding:6px 8px;font-size:11.5px}.p3d-stage{aspect-ratio:3/4}.p3d-orient{width:122px;height:96px}.p3d-status{max-width:60%;font-size:10.5px}}
`;
function injectCSS() { if (document.getElementById('p3d-css')) return; const s = document.createElement('style'); s.id = 'p3d-css'; s.textContent = CSS; document.head.appendChild(s); }

/* ---------- small helpers ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

/* tube along a path lying in the sagittal (y-z) plane; cross-section ellipse with radius rx (left-right) and rn (along the posterior normal) */
function tubeGeo(C, N, RX, RN, radial, capEnd, capStart) {
  const n = C.length, pos = [], idx = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) {
    const a = j / radial * Math.PI * 2, cx = Math.cos(a), cn = Math.sin(a);
    pos.push(C[i].x + cx * RX[i], C[i].y + N[i].y * cn * RN[i], C[i].z + N[i].z * cn * RN[i]);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) { const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial; idx.push(a, b, c, b, d, c); }
  if (capEnd) { const s = pos.length / 3; pos.push(C[n - 1].x, C[n - 1].y, C[n - 1].z); for (let j = 0; j < radial; j++) idx.push(s, (n - 1) * radial + (j + 1) % radial, (n - 1) * radial + j); }
  if (capStart) { const s = pos.length / 3; pos.push(C[0].x, C[0].y, C[0].z); for (let j = 0; j < radial; j++) idx.push(s, j, (j + 1) % radial); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ====================== Geometry v3 (6 Dec 2026): implicit bone surfaces, built at run time ======================
   Every vertebra (and the whole sacrum, and the coccyx) is ONE signed-distance field: smooth unions of rounded parts
   (body, pedicles, laminae, articular, transverse and spinous processes), minus the vertebral canal, the dorsal sacral
   foramina and the sacral hiatus. The field is sampled on a grid, polygonised with surface nets and Taubin-smoothed.
   Ossified versus cartilaginous surface is a per-vertex colour blend from the ossification pattern of each part.
   Original geometry only; shapes follow published infant anatomy where available, other details are illustrative
   (see docs/nora2-ai/reviews/paed3d-anatomy-sources.md, "Geometry v3"). Results are cached per segment and age.     */
const V3C = new Map();
function smin(a, b, k) { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h * 0.25 / k : Math.min(a, b); }
function smax(a, b, k) { const h = k - Math.abs(a - b); return h > 0 ? Math.max(a, b) + h * h * 0.25 / k : Math.max(a, b); }
function ellD(X, Z, ax, az) { const u = X / ax, v = Z / az, r = Math.sqrt(u * u + v * v); if (r < 1e-6) return -Math.min(ax, az); const gx = X / (ax * ax), gz = Z / (az * az); return (r - 1) * r / Math.sqrt(gx * gx + gz * gz); }
function ext2(wx, wy, r) { const mx = wx > 0 ? wx : 0, my = wy > 0 ? wy : 0, m = wx > wy ? wx : wy; return (m < 0 ? m : 0) + Math.sqrt(mx * mx + my * my) - r; }
/* vertebral-body cross-section (approximate signed distance), half-width a, half-depth b.
   T: heart-shaped (narrower anteriorly); L: kidney (flatter posterior border); S: flattened oval; C: ellipse. */
function secD(kind, a, b, x, z) {
  if (kind === 'T' && z < 0) a *= 1 - 0.16 * Math.min(1, -z / b);
  const n = kind === 'C' ? 2 : kind === 'S' ? 2.4 : kind === 'L' ? (z > 0 ? 3.2 : 2.4) : (z > 0 ? 2.8 : 2.2);
  const u = Math.abs(x) / a, v = Math.abs(z) / b; if (u + v < 1e-6) return -Math.min(a, b);
  const un = Math.pow(u, n), vn = Math.pow(v, n), S = un + vn, F = Math.pow(S, 1 / n);
  const gx = u > 1e-9 ? un / u / a : 0, gz = v > 1e-9 ? vn / v / b : 0, g = Math.pow(S, 1 / n - 1) * Math.sqrt(gx * gx + gz * gz);
  return g > 1e-9 ? (F - 1) / g : (F - 1) * Math.min(a, b);
}
/* ---- parts: { f(X,y,z) -> signed distance, bb:[x0,y0,z0,x1,y1,z1], o(X,y,z) -> ossified 0..1 } (X = |x|) ---- */
function pBody(kind, W, D, yT, yB, rr, waist, hRef) {
  const a = W / 2, b = D / 2, yc = (yT + yB) / 2, hh = (yT - yB) / 2;
  return { f: (x, y, z) => { const ty = y / (hRef / 2), sc = 1 - waist * (1 - Math.min(1, ty * ty)); return ext2(secD(kind, a * sc, b * sc, x, z) + rr, Math.abs(y - yc) - hh + rr, rr); },
    bb: [-a, yB, -b, a, yT, b] };
}
function pBox(c, U, V, Wd, hs, r) {
  const a = hs[0] - r, b = hs[1] - r, e = hs[2] - r, cx = c[0], cy = c[1], cz = c[2];
  const ex = i => Math.abs(U[i]) * hs[0] + Math.abs(V[i]) * hs[1] + Math.abs(Wd[i]) * hs[2];
  return { f: (x, y, z) => { const dx = x - cx, dy = y - cy, dz = z - cz;
      const qx = Math.abs(dx * U[0] + dy * U[1] + dz * U[2]) - a, qy = Math.abs(dx * V[0] + dy * V[1] + dz * V[2]) - b, qz = Math.abs(dx * Wd[0] + dy * Wd[1] + dz * Wd[2]) - e;
      const mx = qx > 0 ? qx : 0, my = qy > 0 ? qy : 0, mz = qz > 0 ? qz : 0, m = Math.max(qx, qy, qz); return Math.sqrt(mx * mx + my * my + mz * mz) + (m < 0 ? m : 0) - r; },
    bb: [cx - ex(0), cy - ex(1), cz - ex(2), cx + ex(0), cy + ex(1), cz + ex(2)] };
}
/* round cone a->b (radius r1->r2); the cross-section can be squashed to `fl` along the unit axis fa */
function pCap(a, b, r1, r2, fa, fl) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L2 = bx * bx + by * by + bz * bz || 1e-9; fl = fl || 1; fa = fa || [0, 0, 1];
  const g = 1 / fl - 1, sc = fl < 1 ? fl : 1, R = Math.max(r1, r2);
  const tp = (x, y, z) => { const t = ((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / L2; return t < 0 ? 0 : t > 1 ? 1 : t; };
  return { tp, f: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * bx + py * by + pz * bz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      let qx = px - bx * t, qy = py - by * t, qz = pz - bz * t; if (g) { const s = (qx * fa[0] + qy * fa[1] + qz * fa[2]) * g; qx += fa[0] * s; qy += fa[1] * s; qz += fa[2] * s; }
      return (Math.sqrt(qx * qx + qy * qy + qz * qz) - (r1 + (r2 - r1) * t)) * sc; },
    bb: [Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.min(a[2], b[2]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, Math.max(a[2], b[2]) + R] };
}
function pEll(c, r) {
  return { f: (x, y, z) => { const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2], k0 = Math.sqrt(px * px + py * py + pz * pz);
      const qx = px / r[0], qy = py / r[1], qz = pz / r[2], k1 = Math.sqrt(qx * qx + qy * qy + qz * qz); return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(r[0], r[1], r[2]); },
    bb: [c[0] - r[0], c[1] - r[1], c[2] - r[2], c[0] + r[0], c[1] + r[1], c[2] + r[2]] };
}
/* neural arch: a band around the canal (elliptic, centre zc, mid-surface radii ax, az) from angle th0 (in the body:
   pedicle root) to th1 (90 = posterior midline). Pedicle (P) and lamina (L) profiles blend between thL0 and thL1;
   laminae are sheared so the lower edge lies more posteriorly (tilt). */
function pArch(o) {
  const { zc, ax, az } = o, tn = Math.tan(o.tilt || 0), c0 = [ax * Math.cos(o.th0), az * Math.sin(o.th0)], c1 = [ax * Math.cos(o.th1), az * Math.sin(o.th1)];
  const prof = (th) => { const w = smooth(o.thL0, o.thL1, th); return [lerp(o.P[0], o.L[0], w), lerp(o.P[1], o.L[1], w), lerp(o.P[2], o.L[2], w), w]; };
  const f = (X, y, z) => { let Z = z - zc, th = Math.atan2(Z / az, X / ax); const [yc, H, T, w] = prof(th);
    if (tn) { Z -= (y - yc) * tn * w; th = Math.atan2(Z / az, X / ax); }
    const d2 = th < o.th0 ? Math.hypot(X - c0[0], Z - c0[1]) - T / 2 : th > o.th1 ? Math.hypot(X - c1[0], Z - c1[1]) - T / 2 : Math.abs(ellD(X, Z, ax, az)) - T / 2;
    const r = Math.min(T / 2, H / 2) * 0.92; return ext2(d2 + r, Math.abs(y - yc) - H / 2 + r, r); };
  const Hm = Math.max(o.P[1], o.L[1]), Tm = Math.max(o.P[2], o.L[2]), sh = Hm * tn;
  const ys = [o.P[0] - o.P[1] / 2, o.L[0] - o.L[1] / 2, o.P[0] + o.P[1] / 2, o.L[0] + o.L[1] / 2];
  return { f, th: (X, z) => Math.atan2((z - zc) / az, X / ax), bb: [-0.01, Math.min(...ys), zc - az - Tm - sh, ax + Tm, Math.max(...ys), zc + az + Tm + sh] };
}
/* ---- evaluation of a solid (one or more rigidly placed segments; the field is symmetric in x) ---- */
function fieldOf(sp) {
  const segs = sp.segs, n = segs.length, P = sp.pad, PY = new Float64Array(n), PZ = new Float64Array(n);
  const F = (x, y, z) => {
    const X = x < 0 ? -x : x; let d = 1e9;
    for (let j = 0; j < n; j++) { const g = segs[j], yy = y - g.ty, zz = z - g.tz, py = yy * g.c + zz * g.s, pz = -yy * g.s + zz * g.c; PY[j] = py; PZ[j] = pz; const b = g.bb;
      if (X > b[3] + P || py < b[1] - P || py > b[4] + P || pz < b[2] - P || pz > b[5] + P) continue;
      const A = g.adds; for (let i = 0; i < A.length; i++) { const q = A[i].bb; if (X > q[3] + P || py < q[1] - P || py > q[4] + P || pz < q[2] - P || pz > q[5] + P) continue; d = smin(d, A[i].f(X, py, pz), sp.k); } }
    if (d > P) return d > 1e8 ? P : d;
    for (let j = 0; j < n; j++) { const S = segs[j].subs, py = PY[j], pz = PZ[j];
      for (let i = 0; i < S.length; i++) { const q = S[i].bb; if (X > q[3] + P || py < q[1] - P || py > q[4] + P || pz < q[2] - P || pz > q[5] + P) continue; d = smax(d, -S[i].f(X, py, pz), S[i].k || sp.ks); } }
    return d; };
  /* ossified fraction at a surface point: soft-min weighted blend of the parts' own ossification patterns */
  const oss = (x, y, z) => { const X = x < 0 ? -x : x; let sw = 0, so = 0, dm = 1e9; const L = [];
    for (let j = 0; j < n; j++) { const g = segs[j], yy = y - g.ty, zz = z - g.tz, py = yy * g.c + zz * g.s, pz = -yy * g.s + zz * g.c;
      for (const p of g.adds) { const q = p.bb; if (X > q[3] + 1 || py < q[1] - 1 || py > q[4] + 1 || pz < q[2] - 1 || pz > q[5] + 1) continue; const d = p.f(X, py, pz); if (d < dm) dm = d; L.push(d, p.o ? p.o(X, py, pz) : 1); } }
    for (let i = 0; i < L.length; i += 2) { const w = Math.exp(-(L[i] - dm) / sp.tau); sw += w; so += w * L[i + 1]; }
    return sw ? clamp(so / sw, 0, 1) : 1; };
  return { F, oss };
}
function gridBounds(sp) {
  let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const g of sp.segs) { const q = g.bb;
    for (const yy of [q[1], q[4]]) for (const zz of [q[2], q[5]]) { const y = yy * g.c - zz * g.s + g.ty, z = yy * g.s + zz * g.c + g.tz; b = [0, Math.min(b[1], y), Math.min(b[2], z), Math.max(b[3], q[3]), Math.max(b[4], y), Math.max(b[5], z)]; } }
  return b;
}
/* surface nets on a grid symmetric about x = 0; returns indexed triangle mesh (outward winding) */
function surfaceNets(F, bb, vox, pad) {
  const X1 = bb[3] + pad, hx = Math.ceil(X1 / vox), nx = 2 * hx + 1, y0 = bb[1] - pad, z0 = bb[2] - pad;
  const ny = Math.ceil((bb[4] + pad - y0) / vox) + 1, nz = Math.ceil((bb[5] + pad - z0) / vox) + 1, sxy = nx * ny, v = new Float32Array(sxy * nz);
  /* coarse pass (every 2nd sample) to skip space far from the surface */
  const cx = hx + 1, cy = Math.ceil(ny / 2) + 1, cz = Math.ceil(nz / 2) + 1, cv = new Float32Array(cx * cy * cz), cvox = 2 * vox, far = 1.9 * cvox;
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) cv[i + cx * (j + cy * k)] = F(i * cvox, y0 + j * cvox, z0 + k * cvox);
  const cg = (i, j, k) => cv[Math.min(i, cx - 1) + cx * (Math.min(j, cy - 1) + cy * Math.min(k, cz - 1))];
  let evals = cx * cy * cz;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let ii = 0; ii <= hx; ii++) {
    const ci = ii >> 1, cj = j >> 1, ck = k >> 1, fi = ii & 1, fj = j & 1, fk = k & 1; let val;
    const a = cg(ci, cj, ck);
    if (!fi && !fj && !fk) val = a;
    else { const b = cg(ci + fi, cj, ck), c = cg(ci, cj + fj, ck), d = cg(ci + fi, cj + fj, ck), e = cg(ci, cj, ck + fk), f2 = cg(ci + fi, cj, ck + fk), g2 = cg(ci, cj + fj, ck + fk), h2 = cg(ci + fi, cj + fj, ck + fk);
      const mn = Math.min(a, b, c, d, e, f2, g2, h2), mx = Math.max(a, b, c, d, e, f2, g2, h2);
      if (mn > far || mx < -far) val = (a + b + c + d + e + f2 + g2 + h2) / 8; else { val = F(ii * vox, y0 + j * vox, z0 + k * vox); evals++; } }
    v[hx + ii + nx * (j + ny * k)] = val; v[hx - ii + nx * (j + ny * k)] = val;
  }
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const o = nx * (j + ny * k); v[o] = Math.max(v[o], 0.01); v[o + nx - 1] = Math.max(v[o + nx - 1], 0.01); }
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { v[i + nx * ny * k] = Math.max(v[i + nx * ny * k], 0.01); v[i + nx * (ny - 1 + ny * k)] = Math.max(v[i + nx * (ny - 1 + ny * k)], 0.01); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { v[i + nx * j] = Math.max(v[i + nx * j], 0.01); v[i + nx * (j + ny * (nz - 1))] = Math.max(v[i + nx * (j + ny * (nz - 1))], 0.01); }
  const mx0 = -hx * vox, ncx = nx - 1, ncy = ny - 1, cell = new Int32Array(ncx * ncy * (nz - 1)).fill(-1), pos = [];
  const OFF = [0, 1, nx, nx + 1, sxy, sxy + 1, sxy + nx, sxy + nx + 1], E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  const val8 = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const g = i + nx * (j + ny * k); let m = 0; for (let c = 0; c < 8; c++) { const q = v[g + OFF[c]]; val8[c] = q; if (q < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, cn = 0;
    for (let e = 0; e < 24; e += 2) { const a = E[e], b = E[e + 1], va = val8[a], vb = val8[b]; if ((va < 0) === (vb < 0)) continue; const t = va / (va - vb);
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1)); cn++; }
    cell[i + ncx * (j + ncy * k)] = pos.length / 3; pos.push(mx0 + (i + sx / cn) * vox, y0 + (j + sy / cn) * vox, z0 + (k + sz / cn) * vox);
  }
  const idx = [], C = (i, j, k) => cell[i + ncx * (j + ncy * k)];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) { const t = b; b = d; d = t; } idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const g = i + nx * (j + ny * k), a = v[g] < 0, b = v[g + 1] < 0; if (a !== b) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !a); }
  for (let k = 1; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const g = i + nx * (j + ny * k), a = v[g] < 0, b = v[g + nx] < 0; if (a !== b) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !a); }
  for (let k = 0; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const g = i + nx * (j + ny * k), a = v[g] < 0, b = v[g + sxy] < 0; if (a !== b) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !a); }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx), evals, grid: nx * ny * nz };
}
function taubin(pos, idx, iters) {
  const n = pos.length / 3, deg = new Uint32Array(n + 1);
  for (let t = 0; t < idx.length; t++) deg[idx[t] + 1] += 2;
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const nb = new Uint32Array(deg[n]), fillp = deg.slice(0, n);
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; nb[fillp[a]++] = b; nb[fillp[a]++] = c; nb[fillp[b]++] = a; nb[fillp[b]++] = c; nb[fillp[c]++] = a; nb[fillp[c]++] = b; }
  const tmp = new Float32Array(pos.length);
  for (let it = 0; it < iters * 2; it++) { const lam = it % 2 ? -0.53 : 0.5;
    for (let i = 0; i < n; i++) { let sx = 0, sy = 0, sz = 0; const s = deg[i], e = deg[i + 1]; for (let q = s; q < e; q++) { const o = nb[q] * 3; sx += pos[o]; sy += pos[o + 1]; sz += pos[o + 2]; } const m = e - s || 1;
      tmp[i * 3] = pos[i * 3] + lam * (sx / m - pos[i * 3]); tmp[i * 3 + 1] = pos[i * 3 + 1] + lam * (sy / m - pos[i * 3 + 1]); tmp[i * 3 + 2] = pos[i * 3 + 2] + lam * (sz / m - pos[i * 3 + 2]); }
    pos.set(tmp); }
}
function vNormals(pos, idx) {
  const nor = new Float32Array(pos.length);
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const o of [a, b, c]) { nor[o] += nx; nor[o + 1] += ny; nor[o + 2] += nz; } }
  for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  return nor;
}
/* colours: bone vs cartilage from the ossification blend, darkened by a short-range ambient-occlusion estimate */
const V3COL = { /* sRGB */ bone: [0.93, 0.89, 0.79], cart: [0.80, 0.86, 0.92], boneCut: [0.80, 0.72, 0.55], cartCut: [0.62, 0.72, 0.83] };
function solidMesh(sp, vox) {
  const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
  const { F, oss } = fieldOf(sp), bb = gridBounds(sp), pad = sp.pad;
  const sn = surfaceNets(F, bb, vox, pad); taubin(sn.pos, sn.idx, 2);
  const pos = sn.pos, idx = sn.idx, nor = vNormals(pos, idx), n = pos.length / 3, col = new Float32Array(n * 3), ossA = new Float32Array(n);
  const st = vox * 0.9;
  for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], nx = nor[i * 3], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2];
    let occ = 0, w = 1; for (let s = 1; s <= 4; s++) { const hh = s * st * 1.6, d = F(x + nx * hh, y + ny * hh, z + nz * hh); occ += w * Math.max(0, hh - d); w *= 0.55; }
    const ao = clamp(1 - 0.85 * occ / st, 0.38, 1), o = smooth(0.15, 0.85, oss(x, y, z)), sh = 0.42 + 0.58 * ao; ossA[i] = o;
    for (let c = 0; c < 3; c++) col[i * 3 + c] = Math.pow(lerp(V3COL.cart[c], V3COL.bone[c], o), 2.2) * sh; } // sRGB -> linear
  return { pos, nor, col, idx, F, ossF: oss, bb, oss: ossA, ms: (typeof performance !== 'undefined' ? performance : Date).now() - t0, evals: sn.evals, grid: sn.grid };
}
/* true cut face of a solid in the plane x = x0 (filled marching squares on a y-z grid), coloured bone/cartilage from the
   ossification pattern at the cut itself; shown in the midline section view instead of the outer surface's far wall */
function cutFace(F, ossF, bb, step, x0) {
  const y0 = bb[1] - step, z0 = bb[2] - step, ny = Math.ceil((bb[4] - bb[1]) / step) + 3, nz = Math.ceil((bb[5] - bb[2]) / step) + 3, v = new Float32Array(ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) v[j + ny * k] = F(x0, y0 + j * step, z0 + k * step);
  const pos = [], col = [], idx = [], cI = new Int32Array(ny * nz).fill(-1), eY = new Int32Array(ny * nz).fill(-1), eZ = new Int32Array(ny * nz).fill(-1);
  const add = (y, z) => { const o = smooth(0.15, 0.85, ossF(x0, y, z)); pos.push(x0, y, z); for (let c = 0; c < 3; c++) col.push(Math.pow(lerp(V3COL.cartCut[c], V3COL.boneCut[c], o), 2.2)); return pos.length / 3 - 1; };
  const corner = (j, k) => { const q = j + ny * k; return cI[q] >= 0 ? cI[q] : (cI[q] = add(y0 + j * step, z0 + k * step)); };
  const edge = (j, k, dirY) => { const q = j + ny * k, A = dirY ? eY : eZ; if (A[q] >= 0) return A[q]; const va = v[q], vb = v[dirY ? q + 1 : q + ny], t = va / (va - vb);
    return (A[q] = add(y0 + (j + (dirY ? t : 0)) * step, z0 + (k + (dirY ? 0 : t)) * step)); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) {
    const C = [[j, k], [j + 1, k], [j + 1, k + 1], [j, k + 1]], val = C.map(([a, b]) => v[a + ny * b]); if (val.every(q => q >= 0)) continue;
    const poly = [];
    for (let c = 0; c < 4; c++) { const n2 = (c + 1) % 4; if (val[c] < 0) poly.push(corner(C[c][0], C[c][1]));
      if ((val[c] < 0) !== (val[n2] < 0)) { const a = C[c], b = C[n2]; poly.push(a[1] === b[1] ? edge(Math.min(a[0], b[0]), a[1], true) : edge(a[0], Math.min(a[1], b[1]), false)); } }
    for (let q = 1; q < poly.length - 1; q++) idx.push(poly[0], poly[q], poly[q + 1]);
  }
  return { pos: new Float32Array(pos), col: new Float32Array(col), idx: new Uint32Array(idx) };
}
/* relative frames of a rigid run of segments (same walk as makeChain, flexion 0): rotation about x and translation */
function relFrames(list) {
  let p = [0, 0], phi = 0; const out = [];
  for (let i = 0; i < list.length; i++) { const s = list[i], u = [Math.cos(phi), Math.sin(phi)], nn = [-Math.sin(phi), Math.cos(phi)];
    const c = [p[0] - u[0] * s.h / 2, p[1] - u[1] * s.h / 2]; out.push({ a: phi, ty: c[0], tz: c[1] });
    if (i < list.length - 1) { const nx = list[i + 1], dphi = s.curve * D2R, phi2 = phi + dphi, um = [Math.cos(phi + dphi / 2), Math.sin(phi + dphi / 2)], n2 = [-Math.sin(phi2), Math.cos(phi2)];
      const bt = [p[0] - u[0] * s.h, p[1] - u[1] * s.h]; p = [bt[0] - nn[0] * s.D / 2 - um[0] * s.d + n2[0] * nx.D / 2, bt[1] - nn[1] * s.D / 2 - um[1] * s.d + n2[1] * nx.D / 2]; phi = phi2; } }
  return out.map(f => ({ c: Math.cos(f.a), s: Math.sin(f.a), ty: f.ty - out[0].ty, tz: f.tz - out[0].tz })); // relative to the first segment's centre
}
/* body outline ring (for the discs): points on the cross-section where secD = -inset */
function bodyRing(kind, W, D, inset, N) {
  const out = []; for (let i = 0; i < N; i++) { const th = i / N * Math.PI * 2, cx = Math.cos(th), cz = Math.sin(th); let lo = 0, hi = Math.max(W, D);
    for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2; if (secD(kind, W / 2, D / 2, m * cx, m * cz) < -inset) lo = m; else hi = m; } out.push([lo * cx, lo * cz]); }
  return out;
}
/* ---------- anatomy of one free vertebra (T7-L5); local frame: x right, y cranial, z posterior, body centre at 0 ---------- */
/* ossified centrum: a flattened ovoid reaching the surface at mid-height; end-plate regions stay cartilaginous */
function ovoid(X, y, z, ra, rh, rb) { const r2 = Math.hypot(X / ra, z / rb), ry = Math.abs(y) / rh; return 1 - smooth(0.9, 1.04, Math.sqrt(Math.sqrt(r2 ** 4 + ry ** 4))); }
const ARCH = s => { const S = s.type === 'S', T = s.type === 'T', zc = s.D / 2 + s.rc * 0.85, cw = s.rc * (S ? 1.45 : T ? 1.0 : 1.1), ca = s.rc * (S ? 0.84 : 0.95);
  return { zc, cw, ca, ax: cw + s.t / 2, az: ca + s.t / 2 }; };
function facetF(s) { const g = ARCH(s), th = s.type === 'T' ? 0.95 : 0.94; return s.type === 'T' ? [g.ax * th, g.zc + g.az * 0.3] : [g.ax * th, g.zc + g.az * 0.34]; }
function facetN(thor) { if (thor) { const l = Math.hypot(0.25, 1); return [0.25 / l, 0, 1 / l]; } const p = 40 * D2R; return [-Math.cos(p), 0, Math.sin(p)]; } // SAP articular surface normal (right side)
function facetBox(F, nS, yA, yB, t, side) { // side -1: superior process (behind the facet plane), +1: inferior process (in front of it)
  const th = 0.34 * t, gap = 0.1 * t, w = 0.8 * t, o = side * (th + (side > 0 ? gap : 0)), cx = F[0] + nS[0] * o, cz = F[1] + nS[2] * o, s = Math.sign(yB - yA);
  // a domed, flattened process (articular surface facing nS), tapering towards its free tip
  return pCap([cx, yA, cz], [cx, yB - s * w * 0.75, cz], w, w * 0.75, nS, th / w);
}
function specVert(s, prev, next, ctx) {
  const thor = s.type === 'T', h = s.h, t = s.t, a = s.W / 2, b = s.D / 2, G = ARCH(s), { zc, cw, ca, ax, az } = G, k = ctx.k;
  const adds = [], subs = [], rr = Math.min(h, s.D) * 0.17;
  const ossEnd = ctx.lumFused ? 2.5 : (ctx.age === 'neonate' ? 64 : 72) * D2R;
  const ncP = [ax * Math.cos(-48 * D2R), zc + az * Math.sin(-48 * D2R)], nc = (X, z) => 1 - smooth(0.4 * t, 0.95 * t, Math.hypot(X - ncP[0], z - ncP[1]));
  // body (centrum): end-plate rims cartilaginous, ossified centre reaching the surface at mid-height
  const body = pBody(thor ? 'T' : 'L', s.W, s.D, h / 2, -h / 2, rr, 0.045, h); body.o = (X, y, z) => ovoid(X, y, z, a * 1.12, 0.4 * h, b * 1.12) * (1 - nc(X, z)); adds.push(body);
  // neural arch: short pedicles in the upper half of the body, laminae sloping down and back
  const lam = thor ? [-0.25 * h, 1.15 * h, t, 28] : [-0.2 * h, 1.06 * h, t, 14];
  const arch = pArch({ zc, ax, az, th0: -58 * D2R, th1: Math.PI / 2, thL0: 8 * D2R, thL1: 38 * D2R, P: [0.12 * h, (thor ? 0.5 : 0.46) * h, 1.25 * t], L: [lam[0], lam[1], lam[2]], tilt: lam[3] * D2R });
  arch.o = (X, y, z) => (1 - smooth(ossEnd - 6 * D2R, ossEnd + 4 * D2R, arch.th(X, z))) * (1 - nc(X, z)); adds.push(arch);
  // transverse processes (infant: short); tips cartilaginous
  let tp;
  if (thor) { const L = s.i >= 12 ? 0.48 : s.i === 11 ? 0.6 : 0.74, th = 30 * D2R; tp = pCap([ax * Math.cos(th), 0.1 * h, zc + az * Math.sin(th)], [L * s.W, 0.12 * h, zc + az * (s.i >= 11 ? 0.7 : 1.0) + 0.3 * k], 0.24 * h, s.i >= 11 ? 0.18 * h : 0.27 * h); }
  else if (s.i === 5) tp = pCap([ax * Math.cos(-20 * D2R), 0.02 * h, zc + az * Math.sin(-20 * D2R)], [0.66 * s.W, -0.04 * h, zc - az * 0.25], 0.36 * h, 0.24 * h, [0, 0, 1], 0.6);
  else { const L = [0, 0.62, 0.68, 0.72, 0.68][s.i]; tp = pCap([ax * Math.cos(8 * D2R), 0.05 * h, zc + az * Math.sin(8 * D2R)], [L * s.W, 0, zc + az * 0.02], 0.3 * h, 0.2 * h, [0, 0, 1], 0.42); }
  tp.o = (X, y, z) => 1 - smooth(0.6, 0.85, tp.tp(X, y, z)); adds.push(tp);
  // articular processes: superior pair rises from the pedicle-lamina junction; inferior pair hangs from the lamina
  const Fs = facetF(s), nS = facetN(thor), yTop = h / 2 + 0.5 * (prev ? prev.d : s.d) + 0.4 * h;
  const sap = facetBox(Fs, nS, 0.12 * h, yTop, t, -1); sap.o = (X, y) => 1 - smooth(h * 0.5, yTop - 0.05 * h, y); adds.push(sap);
  const nx = next && next.type !== 'C' ? next : s, Fi0 = facetF(nx), Fi = [Fi0[0], Fi0[1] + (nx.D - s.D) / 2], nI = facetN(nx.type === 'T'), yBot = -(h / 2 + 0.5 * s.d + 0.32 * h);
  const iap = facetBox(Fi, nI, -0.12 * h, yBot, t, 1); iap.o = (X, y) => 1 - smooth(h * 0.5, -yBot - 0.05 * h, -y); adds.push(iap);
  // spinous process: thoracic long and sloping down, lumbar short and horizontal; cartilaginous while the arch is unfused
  let sp, tip;
  if (thor) { const tipY = s.i <= 9 ? -1.0 * h : s.i === 10 ? -0.8 * h : -0.5 * h, tipZ = zc + az + (s.i <= 9 ? 0.42 : s.i === 10 ? 0.44 : 0.46) * s.D;
    sp = pCap([0, -0.12 * h, zc + az - 0.3 * t], [0, tipY, tipZ], 0.25 * h, 0.15 * h, [1, 0, 0], 0.45); const L = Math.hypot(tipY + 0.12 * h, tipZ - zc - az + 0.3 * t); tip = [0, tipY + (tipY + 0.12 * h) / L * 0.15 * h, tipZ + (tipZ - zc - az + 0.3 * t) / L * 0.15 * h]; }
  else { const sl = 12 * D2R, Ls = 0.46 * s.D, Wd = [0, -Math.sin(sl), Math.cos(sl)], hl = (Ls + 0.5 * t) / 2, z0 = zc + az - 0.5 * t, c = [0, -0.14 * h + Wd[1] * hl, z0 + Wd[2] * hl];
    sp = pBox(c, [1, 0, 0], [0, Math.cos(sl), Math.sin(sl)], Wd, [0.36 * t, 0.3 * h, hl], 0.33 * t); tip = [0, c[1] + Wd[1] * hl, c[2] + Wd[2] * hl]; }
  sp.o = ctx.lumFused ? (X, y, z) => 1 - smooth(0.55, 0.85, (z - zc - az) / (tip[2] - zc - az)) : () => 0; adds.push(sp);
  subs.push({ f: (X, y, z) => ellD(X, z - zc, cw, ca), bb: [-0.01, -99, zc - ca, cw, 99, zc + ca], k: 0.3 * k });
  const bbAll = adds.reduce((q, p) => [Math.min(q[0], p.bb[0]), Math.min(q[1], p.bb[1]), Math.min(q[2], p.bb[2]), Math.max(q[3], p.bb[3]), Math.max(q[4], p.bb[4]), Math.max(q[5], p.bb[5])], [0, 1e9, 1e9, -1e9, -1e9, -1e9]);
  return { segs: [{ c: 1, s: 0, ty: 0, tz: 0, adds, subs, bb: bbAll }], k: 0.55 * t, ks: 0.3 * k, pad: 0.55 * t + 0.9 * k, tau: 0.3 * k,
    anchors: { post: tip, spTip: tip, mid: [0, 0, zc + az + t * 0.5] } };
}
/* ---------- the sacrum S1-S5 as one solid in the S1 frame ---------- */
function specSacrum(L, prev, ctx) { // L: [S1..S5] defs; prev: L5 def
  const k = ctx.k, fr = relFrames(L), segs = [], anchors = {}, xo = L.map(s => s.W / 2 + s.ala * s.W * 1.0 + (s.i === 5 ? 0.9 * k : 0.5 * k));
  L.forEach((s, j) => {
    const h = s.h, t = Math.max(s.t, 0.75 * k), a = s.W / 2, b = s.D / 2, G = ARCH(s), { zc, cw, ca, ax, az } = G, adds = [], subs = [];
    const up = j === 0 ? 0 : L[j - 1].d / 2 + 0.15 * k, dn = j === 4 ? 0 : s.d / 2 + 0.15 * k, rr = Math.min(h, s.D) * 0.16;
    const fusedHere = ctx.fused.includes(s.name), ossEnd = fusedHere ? 2.5 : (ctx.age === 'neonate' ? 62 : 68) * D2R;
    const ncP = [ax * Math.cos(-50 * D2R), zc + az * Math.sin(-50 * D2R)], nc = (X, z) => 1 - smooth(0.4 * t, 0.95 * t, Math.hypot(X - ncP[0], z - ncP[1]));
    const jun = y => smooth(0.27 * h, 0.43 * h, Math.abs(y)); // cartilaginous junction band between segments
    // body; across each junction the outline tapers to the mean of the two segments (anterior margins aligned, as in the chain)
    const aU = j ? (a + L[j - 1].W / 2) / 2 : a, bU = j ? (b + L[j - 1].D / 2) / 2 : b, aD = j < 4 ? (a + L[j + 1].W / 2) / 2 : a, bD = j < 4 ? (b + L[j + 1].D / 2) / 2 : b;
    const body = { f: (X, y, z) => { let aa = a, bb2 = b; if (y > h / 2 && up) { const q = Math.min(1, (y - h / 2) / up); aa = lerp(a, aU, q); bb2 = lerp(b, bU, q); } else if (y < -h / 2 && dn) { const q = Math.min(1, (-h / 2 - y) / dn); aa = lerp(a, aD, q); bb2 = lerp(b, bD, q); }
        const ty = y / (h / 2), sc = 1 - 0.04 * (1 - Math.min(1, ty * ty)); return ext2(secD('S', aa * sc, bb2 * sc, X, z + b - bb2) + rr, Math.abs(y - (up - dn) / 2) - (h / 2 + (up + dn) / 2) + rr, rr); },
      bb: [-Math.max(a, aU, aD), -h / 2 - dn, -b, Math.max(a, aU, aD), h / 2 + up, b] };
    body.o = s.i === 5 ? (X, y, z) => ovoid(X, y, z, a * 0.72, 0.3 * h, b * 0.8) : (X, y, z) => ovoid(X, y, z, a * 1.1, 0.4 * h, b * 1.1) * (1 - nc(X, z)); adds.push(body);
    // neural arch (pedicle + lamina) over the full segment height; S5 keeps only its lateral remnant
    const yA = h / 2 + up - 0.125 * k, yZ = -h / 2 - dn + 0.125 * k, yL = j === 0 ? 0.12 * h : yA, th1 = s.i === 5 ? 16 * D2R : Math.PI / 2; // S1 lamina starts below the end plate (large L5/S1 interlaminar space)
    const arch = pArch({ zc, ax, az, th0: -62 * D2R, th1, thL0: 10 * D2R, thL1: 40 * D2R, P: [(yA + yZ) / 2, yA - yZ, 1.25 * t], L: [(yL + yZ) / 2, yL - yZ, t], tilt: 0 });
    arch.o = (X, y, z) => (1 - smooth(ossEnd - 6 * D2R, ossEnd + 4 * D2R, arch.th(X, z))) * (1 - nc(X, z)) * (1 - jun(y) * 0.85); adds.push(arch);
    // lateral part (fused transverse and costal elements): alae at S1-S2, tapering to S5, one continuous lateral border
    const xTop = j === 0 ? xo[0] : (xo[j - 1] + xo[j]) / 2, xBot = j === 4 ? xo[4] - 0.4 * k : (xo[j] + xo[j + 1]) / 2, xi = a - 0.7 * k;
    const ov = 2.0 * k, yT = j === 0 ? h / 2 - 0.2 * k : h / 2 + up + ov, yB = j === 4 ? -h / 2 : -h / 2 - dn - ov, zA = -b * 0.55, zP = zc + az * 0.35, hz = (zP - zA) / 2, czL = (zP + zA) / 2;
    const rL = Math.min(2.2 * k, 0.6 * Math.min((Math.min(xTop, xBot) - xi) / 2, hz * 0.8, (yT - yB) / 2)), slope = j === 0 ? 0.22 * h : 0;
    const lat = { f: (X, y0, z) => { const y = y0 + slope * clamp((X - a) / (xTop - a), 0, 1), tt = clamp((y - yB) / (yT - yB), 0, 1), xo2 = lerp(xBot, xTop, tt), hx = (xo2 - xi) / 2, cx = (xo2 + xi) / 2;
        const u = clamp((X - xi) / Math.max(0.1, xo2 - xi), 0, 1), zP2 = zP - 0.32 * (zP - zA) * u * u, zA2 = zA + 0.2 * (zP - zA) * u, hz2 = (zP2 - zA2) / 2; // dorsal surface curves forward laterally; the ala thins
        const qx = Math.abs(X - cx) - (hx - rL), qy = Math.abs(y - (yT + yB) / 2) - ((yT - yB) / 2 - rL), qz = Math.abs(z - (zP2 + zA2) / 2) - Math.max(0.05, hz2 - rL);
        const mx = qx > 0 ? qx : 0, my = qy > 0 ? qy : 0, mz = qz > 0 ? qz : 0, m = Math.max(qx, qy, qz); return Math.sqrt(mx * mx + my * my + mz * mz) + (m < 0 ? m : 0) - rL; },
      bb: [xi, yB, zA, Math.max(xTop, xBot), yT, zP] };
    const oc = [a + s.ala * s.W * 0.48, 0, -b * 0.05], orad = [s.ala * s.W * 0.42 + 0.3 * k, 0.33 * h, 0.38 * s.D];
    lat.o = s.i <= 3 ? (X, y, z) => (1 - smooth(0.85, 1.12, Math.hypot((X - oc[0]) / orad[0], y / orad[1], (z - oc[2]) / orad[2]))) * (1 - jun(y)) : () => 0;
    adds.push(lat);
    if (s.i <= 3) { const tb = pEll([0, j === 0 ? -0.22 * h : 0, zc + az + 0.25 * t], [0.42 * t, 0.3 * h, 0.5 * t]); tb.o = () => fusedHere ? 1 : 0; adds.push(tb); } // median crest tubercle
    if (s.i === 1) { const Fs = facetF(s), yTop = h / 2 + 0.5 * prev.d + 0.4 * prev.h, sap = facetBox(Fs, facetN(false), 0.1 * h, yTop, t, -1); sap.o = (X, y) => 1 - smooth(h * 0.5, yTop - 0.05 * h, y); adds.push(sap); }
    if (s.i === 5) { // sacral cornua: the inferior articular processes of S5, flanking the hiatus
      const cg = ctx.cornuGap / 2, base = [cg * 0.92, 0.1 * h, zc + az * 0.45], tipc = [cg, -(h * 0.55 + s.d + 1.2 * k), zc + az * 0.55];
      const root = pCap([ax * Math.cos(-15 * D2R), 0.12 * h, zc + az * Math.sin(-15 * D2R)], base, 0.5 * t, 0.62 * t); root.o = () => 1; adds.push(root);
      const cn = pCap(base, tipc, 0.72 * t, 0.84 * t); cn.o = (X, y, z) => 1 - smooth(0.55, 0.9, cn.tp(X, y, z)); adds.push(cn); anchors.cornu = tipc;
    }
    // canal (open above S1 and below S5)
    const cT = j === 0 ? 40 : h / 2 + up + 0.3 * k, cB = j === 4 ? -40 : -h / 2 - dn - 0.3 * k;
    subs.push({ f: (X, y, z) => Math.max(ellD(X, z - zc, cw, ca), Math.abs(y - (cT + cB) / 2) - (cT - cB) / 2), bb: [-0.01, cB, zc - ca, cw, cT, zc + ca], k: 0.3 * k });
    // dorsal sacral foramina at the junction below S1-S4: real openings through to the pelvic surface
    if (j < 4) { const yf = -(h / 2 + s.d / 2), r = [0.9, 0.8, 0.66, 0.52][j] * k, xf = Math.max(cw + t * 1.35, a * 0.92), xv = a + 0.9 * k;
      const fo = pCap([xf, yf, zc + az + t + 1.5 * k], [xv, yf, -b - 1.5 * k], r, r * 0.9, [1, 0, 0], 0.8); fo.k = 0.35 * k; subs.push(fo);
      if (s.i === 2) anchors.foramen = [xf, yf, zc + az + t * 0.5]; }
    // sacral hiatus: inverted-U opening of the posterior wall from the apex (lower S4) downwards
    if (s.i === 4) { const yAp = -h / 3, wH = ax * 0.62;
      subs.push({ f: (X, y, z) => Math.max(y < yAp ? X - wH : Math.hypot(X, y - yAp) - wH, zc + az * 0.05 - z), bb: [-0.01, -h * 3, zc, wH, yAp + wH, zc + az + 3 * t], k: 0.35 * k }); }
    if (s.i <= 3) anchors['mid' + s.i] = [0, 0, zc + az + t * 0.5];
    anchors['post' + s.i] = [0, 0, zc + az + t];
    const bbAll = adds.reduce((q, p) => [Math.min(q[0], p.bb[0]), Math.min(q[1], p.bb[1]), Math.min(q[2], p.bb[2]), Math.max(q[3], p.bb[3]), Math.max(q[4], p.bb[4]), Math.max(q[5], p.bb[5])], [0, 1e9, 1e9, -1e9, -1e9, -1e9]);
    segs.push(Object.assign({ adds, subs, bb: bbAll }, fr[j]));
  });
  return { segs, k: 0.8 * k, ks: 0.3 * k, pad: 1.7 * k, tau: 0.3 * k, anchors };
}
/* ---------- the coccyx Co1-Co4 as one solid in the Co1 frame (cartilaginous in infancy) ---------- */
function specCoccyx(L, ctx) {
  const k = ctx.k, fr = relFrames(L), segs = [];
  L.forEach((s, j) => { const up = j === 0 ? 0 : L[j - 1].d / 2 + 0.12 * k, dn = j === L.length - 1 ? 0 : s.d / 2 + 0.12 * k, adds = [];
    const body = pBody('C', s.W, s.D, s.h / 2 + up, -s.h / 2 - dn, Math.min(s.h, s.D) * 0.3, 0.08, s.h);
    body.o = ctx.coccyxOss && j === 0 ? (X, y, z) => 1 - smooth(0.7, 1.0, Math.hypot(X / (s.W * 0.33), y / (s.h * 0.33), z / (s.D * 0.33))) : () => 0; adds.push(body);
    if (j === 0) { const tp = pCap([s.W * 0.3, 0.05 * s.h, 0], [s.W * 0.5 + 0.9 * k, 0.12 * s.h, -0.1 * k], 0.3 * s.h, 0.22 * s.h); tp.o = () => 0; adds.push(tp); }
    segs.push(Object.assign({ adds, subs: [], bb: [0, -s.h / 2 - dn, -s.D / 2, s.W / 2 + (j === 0 ? 1.4 * k : 0), s.h / 2 + up, s.D / 2] }, fr[j])); });
  return { segs, k: 0.45 * k, ks: 0.3 * k, pad: 1.2 * k, tau: 0.3 * k, anchors: {} };
}

/* ====================================================================================================== */
export function mountPaed3D(el, opts) {
  opts = Object.assign({ scene: 'sacrum', age: 'infant', state: 'idle', labels: true, controls: true, ageSwitch: true, volume: 1.0, view: null, probe: 'off' }, opts || {});
  injectCSS();
  const SCN = opts.scene === 'spine' ? 'spine' : 'sacrum';
  const T = s => (window.NORA_T ? window.NORA_T(s) : s);
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const st = {
    age: AGES[opts.age] ? opts.age : 'infant', state: opts.state || 'idle', view: opts.view || (SCN === 'sacrum' ? 'oblique' : 'back'),
    labels: opts.labels !== false && opts.labels !== 'off', labelMode: opts.labels === 'all' ? 'all' : 'key', skin: true, dura: true, needle: SCN === 'sacrum', probe: opts.probe || 'off', flex: false, volume: +opts.volume || 1.0,
    level: 'L3', pos: SCN === 'sacrum', inset: true
  };
  const bin = { geo: new Set(), mat: new Set() };
  const G = g => { bin.geo.add(g); return g; };
  const Mt = m => { bin.mat.add(m); return m; };

  /* ---------- DOM ---------- */
  el.innerHTML = '';
  const root = h('div', 'p3d'); root.setAttribute('role', 'group'); root.setAttribute('aria-label', SCN === 'sacrum' ? 'Turnable 3D schematic of an infant sacrum for caudal block' : 'Turnable 3D schematic of the lower spine of an infant');
  const bar = h('div', 'p3d-bar'), main = h('div', 'p3d-main'), stage = h('div', 'p3d-stage'), side = h('div', 'p3d-side'), cap = h('div', 'p3d-cap');
  const labs = h('div', 'p3d-labs'), lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lines.setAttribute('class', 'p3d-lines');
  const orient = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); orient.setAttribute('class', 'p3d-orient'); orient.setAttribute('viewBox', '0 0 150 118'); orient.setAttribute('aria-hidden', 'true');
  const vname = h('div', 'p3d-vname'), status = h('div', 'p3d-status');
  stage.append(labs); stage.appendChild(lines); stage.appendChild(orient); stage.append(vname, status);
  const insetCard = h('div', 'p3d-card'), posCard = h('div', 'p3d-card'), legCard = h('div', 'p3d-card');
  side.append(insetCard, posCard, legCard);
  main.append(stage, side); root.append(bar, main, cap); el.appendChild(root);
  if (opts.controls === false) bar.classList.add('p3d-hide');

  /* ---------- three ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.localClippingEnabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.insertBefore(renderer.domElement, labs);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 4 / 3, 1, 4000);
  scene.add(new THREE.HemisphereLight('#f2f6ff', '#2b3552', 1.25));
  const key = new THREE.DirectionalLight('#fff3e6', 2.0); key.position.set(-120, 220, 260); scene.add(key);
  const fill = new THREE.DirectionalLight('#cfe0ff', 0.8); fill.position.set(260, 40, 120); scene.add(fill);
  const rim = new THREE.DirectionalLight('#8fb6ff', 0.9); rim.position.set(0, -120, -260); scene.add(rim);
  const camLight = new THREE.PointLight('#ffffff', 0.6, 0, 0); cam.add(camLight); scene.add(cam);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enableDamping = !reduce; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.8; controls.zoomSpeed = 0.8;
  const clip = new THREE.Plane(new V3(-1, 0, 0), 1e5);

  /* ---------- materials ---------- */
  const std = (c, o) => Mt(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.62, metalness: 0, clippingPlanes: [clip] }, o || {})));
  const M = {
    // Geometry v3 bone: one organic surface per vertebra; bone/cartilage and ambient occlusion are vertex colours
    boneV: std('#ffffff', { vertexColors: true, roughness: 0.64 }),
    boneVCap: Mt(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), // true cut face at x = 0 in the section view
    cart: std(COL.cart, { transparent: true, opacity: 0.34, roughness: 0.35, depthWrite: false }),
    disc: std('#C9D8E8', { transparent: true, opacity: 0.9, roughness: 0.42 }), // intervertebral discs: opaque-looking, slightly translucent
    discCap: Mt(new THREE.MeshBasicMaterial({ color: '#8EA7C4', side: THREE.BackSide, clippingPlanes: [clip] })),
    dura: std(COL.dura, { transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, roughness: 0.4 }),
    cord: std(COL.cord, { roughness: 0.5, emissive: '#3a2a00', emissiveIntensity: 0.25 }),
    root: std(COL.cord, { roughness: 0.55 }),
    filum: std(COL.filum, { roughness: 0.5, emissive: '#2a2200', emissiveIntensity: 0.3 }),
    fat: std(COL.fat, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    membrane: std(COL.membrane, { roughness: 0.78 }),
    membraneCap: Mt(new THREE.MeshBasicMaterial({ color: COL.membraneCut, side: THREE.BackSide, clippingPlanes: [clip] })),
    skin: std(COL.skin, { vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, roughness: 0.7 }),
    inj: Mt(new THREE.MeshStandardMaterial({ color: COL.inj, transparent: true, opacity: 0.62, depthWrite: false, roughness: 0.3, emissive: '#0b5c53', emissiveIntensity: 0.55 })),
    needle: Mt(new THREE.MeshStandardMaterial({ color: COL.needle, metalness: 0.55, roughness: 0.28 })),
    hub: Mt(new THREE.MeshStandardMaterial({ color: '#6FA8FF', transparent: true, opacity: 0.85, roughness: 0.4 })),
    probe: Mt(new THREE.MeshStandardMaterial({ color: COL.probe, transparent: true, opacity: 0.42, roughness: 0.35, depthWrite: false })),
    plane: Mt(new THREE.MeshBasicMaterial({ color: COL.plane, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false })),
    planeEdge: Mt(new THREE.MeshBasicMaterial({ color: '#FF6BFF' })),
    probeBar: Mt(new THREE.MeshStandardMaterial({ color: COL.probe, roughness: 0.4, metalness: 0.1 })),
    mark: Mt(new THREE.MeshBasicMaterial({ color: COL.mark })),
    markBand: Mt(new THREE.MeshBasicMaterial({ color: COL.mark, transparent: true, opacity: 0.28, depthWrite: false })),
    icl: Mt(new THREE.MeshBasicMaterial({ color: COL.icl })),
    sacMark: Mt(new THREE.MeshBasicMaterial({ color: '#8FB0FF' })),
    ilium: std('#E2D6BA', { transparent: true, opacity: 0.6, depthWrite: false, roughness: 0.6 })
  };
  const lineMat = c => Mt(new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.95 }));
  const UG = { sph: G(new THREE.SphereGeometry(1, 12, 9)), box: G(new THREE.BoxGeometry(1, 1, 1)), cyl: G(new THREE.CylinderGeometry(1, 1, 1, 12, 1)), cone: G(new THREE.ConeGeometry(1, 1, 12)), ring: G(new THREE.TorusGeometry(1, 0.12, 6, 28)) };

  /* ---------- state of the build ---------- */
  let A = AGES[st.age], world = null, defs = [], chain = [], idxOf = {};
  const anim = { flex: 0, conus: 0, sac: 0, icl: 0, inj: 0, tip: new V3(), dir: new V3(0, 1, 0), hazard: 0 };
  const target = { flex: 0, conus: 0, sac: 0, icl: 0, inj: 0, tip: new V3(), dir: new V3(0, 1, 0), hazard: 0 };
  let needleKey = null;

  /* ---------- segment definitions (mm at neonatal scale; age multiplies) ---------- */
  function makeDefs() {
    const k = A.k, out = [];
    const names = SCN === 'spine' ? [...SEG.T, ...SEG.L, ...SEG.S, ...SEG.C] : ['L4', 'L5', ...SEG.S, ...SEG.C];
    const sDim = [[4.6, 13.0, 8.0, 0.55], [4.2, 11.6, 7.0, 0.45], [3.8, 10.2, 6.0, 0.32], [3.4, 8.8, 5.0, 0.2], [3.0, 7.4, 4.3, 0]];
    const cDim = [[2.6, 4.6, 3.4], [2.2, 3.8, 2.9], [1.9, 3.1, 2.5], [1.6, 2.5, 2.0]];
    names.forEach(nm => {
      const t = nm[0] === 'T' ? 'T' : nm[0] === 'L' ? 'L' : nm[0] === 'S' ? 'S' : 'C', i = parseInt(nm.replace(/\D/g, ''), 10);
      let s;
      if (t === 'T') s = { h: 4.5, d: 1.9, W: 10.5 + i * 0.12, D: 7.6 + i * 0.08, rc: 2.5, t: 1.25, curve: 2.2, flexD: i >= 10 ? 1.5 : 0.5 };
      else if (t === 'L') s = { h: 5.5, d: 2.2, W: 12.2 + i * 0.25, D: 8.6 + i * 0.1, rc: 3.0, t: 1.45, curve: A.curveL, flexD: 6 };
      else if (t === 'S') { const q = sDim[i - 1]; s = { h: q[0], d: 1.1, W: q[1], D: q[2], ala: q[3], rc: [2.6, 2.3, 2.1, 2.0, 1.9][i - 1], t: [1.15, 1.0, 0.9, 0.8, 0.7][i - 1], curve: A.sacCurve, flexD: 0 }; }
      else { const q = cDim[i - 1]; s = { h: q[0], d: 0.8, W: q[1], D: q[2], rc: 0, t: 0, curve: 9, flexD: 0 }; }
      if (nm === 'T12') s.curve = 1.5;
      if (nm === 'L5') { s.curve = A.ls; s.flexD = 4; }
      if (nm === 'S5') s.curve = 9;
      if (t === 'T' && i <= 8) s.flexD = 0.4;
      for (const key of ['h', 'd', 'W', 'D', 'rc', 't']) s[key] *= k;
      out.push(Object.assign({ name: nm, type: t, i }, s));
    });
    return out;
  }
  /* chain: walk from the top, aligning anterior body margins, rotating each joint by curve + flexion; then re-orient */
  function makeChain(flex) {
    let p = new V3(), phi = 0; const out = [];
    for (let i = 0; i < defs.length; i++) {
      const s = defs[i], u = new V3(0, Math.cos(phi), Math.sin(phi)), n = new V3(0, -Math.sin(phi), Math.cos(phi));
      out.push({ s, phi, u, n, top: p.clone(), bottom: p.clone().addScaledVector(u, -s.h), center: p.clone().addScaledVector(u, -s.h / 2) });
      if (i < defs.length - 1) {
        const nx = defs[i + 1], dphi = (s.curve + flex * s.flexD) * D2R, phi2 = phi + dphi;
        const um = new V3(0, Math.cos(phi + dphi / 2), Math.sin(phi + dphi / 2)), n2 = new V3(0, -Math.sin(phi2), Math.cos(phi2));
        // L5/S1: the lumbosacral angle hinges near the disc centre (wedge-shaped L5/S1 disc, posterior height kept positive);
        // every other joint hinges at the anterior body margin as before (geometry v3, 6 Dec 2026)
        const pf = s.name === 'L5' ? 0.55 : 0;
        p = out[i].bottom.clone().addScaledVector(n, -s.D / 2 + pf * s.D).addScaledVector(um, -s.d).addScaledVector(n2, nx.D / 2 - pf * nx.D); phi = phi2;
      }
    }
    // orientation: sacrum scene keeps S1->S4 vertical; spine scene keeps T10->S1 vertical (neutral reference, flexion then curls about it)
    const a = SCN === 'sacrum' ? out[idxOf.S1] : out[idxOf.T10], b = SCN === 'sacrum' ? out[idxOf.S4] : out[idxOf.S1];
    const ref0 = SCN === 'sacrum' ? a.top.clone() : a.top.clone(), v = b.bottom.clone().sub(ref0);
    const beta = Math.atan2(v.z, -v.y), q = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), beta);
    const piv = SCN === 'sacrum' ? out[idxOf.S3].center.clone() : out[idxOf.L3].center.clone();
    for (const c of out) { for (const k of ['top', 'bottom', 'center']) c[k].sub(piv).applyQuaternion(q); c.u.applyQuaternion(q); c.n.applyQuaternion(q); c.phi += beta; c.q = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), c.phi); }
    return out;
  }
  const sOf = (nm, part) => idxOf[nm] == null ? -1 : idxOf[nm] + PART[part || 'mid']; // -1: above the top of this scene
  /* point on the axis/canal at level coordinate s (index + fraction; 0..0.75 body, 0.75..1 disc) */
  function at(s, where) {
    const n = chain.length; s = clamp(s, 0, n - 0.26);
    const i = Math.floor(s), r = s - i, c = chain[i], c2 = chain[Math.min(n - 1, i + 1)];
    let p, nn, D, rc;
    if (r <= 0.75 || i === n - 1) { const t = Math.min(1, r / 0.75); p = c.top.clone().lerp(c.bottom, t); nn = c.n.clone(); D = c.s.D; rc = c.s.rc; }
    else { const t = (r - 0.75) / 0.25; p = c.bottom.clone().lerp(c2.top, t); nn = c.n.clone().lerp(c2.n, t).normalize(); D = lerp(c.s.D, c2.s.D, t); rc = lerp(c.s.rc, c2.s.rc, t); }
    if (where === 'canal') p.addScaledVector(nn, D / 2 + rc * 0.85);
    else if (where === 'roof') p.addScaledVector(nn, D / 2 + rc * 1.7);
    else if (where === 'back') p.addScaledVector(nn, D / 2);
    return { p, n: nn, D, rc };
  }
  function canalPath(s0, s1, step) {
    const C = [], N = [], R = []; const n = Math.max(2, Math.ceil(Math.abs(s1 - s0) / (step || 0.08)));
    for (let i = 0; i <= n; i++) { const q = at(lerp(s0, s1, i / n), 'canal'); C.push(q.p); N.push(q.n); R.push(q.rc); }
    return { C, N, R };
  }

  /* ---------- vertebra builder, geometry v3 (local frame: x patient's right, y cranial, z posterior; body centre at 0) ----------
     T7-L5: one implicit solid per vertebra. S1-S5: one solid for the whole sacrum, carried by the S1 group (the sacral
     segments are rigid relative to each other); S2-S5 groups hold only anchors. Co1-Co4: one solid on the Co1 group. */
  const v3ctx = () => ({ k: A.k, age: st.age, lumFused: A.lumFused, fused: A.fused, cornuGap: A.cornuGap, coccyxOss: A.coccyxOss });
  let v3ms = 0;
  function v3geo(key, mk, vox) {
    const ck = key + '|' + st.age; let e = V3C.get(ck);
    if (!e) {
      const sp = mk(), m = solidMesh(sp, vox), g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(m.col, 3)); g.setIndex(new THREE.BufferAttribute(m.idx, 1));
      g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keep = true;
      e = { g, F: m.F, ossF: m.ossF, bb: m.bb, vox, anchors: sp.anchors, ms: m.ms, tris: m.idx.length / 3 }; V3C.set(ck, e); v3ms += m.ms;
    }
    return e;
  }
  function makeVert(s) {
    const g = new THREE.Group(); g.userData.name = s.name;
    const i = idxOf[s.name], ctx = v3ctx(), k = A.k, v = a => new V3(a[0], a[1], a[2]);
    const sac = () => v3geo('sacrum', () => specSacrum(SEG.S.map(n => defs[idxOf[n]]), defs[idxOf.L5], ctx), 0.36 * k);
    let e = null;
    if (s.type === 'T' || s.type === 'L') e = v3geo(s.name, () => specVert(s, defs[i - 1], defs[i + 1], ctx), 0.37 * k);
    else if (s.name === 'S1') e = sac();
    else if (s.name === 'Co1') e = v3geo('coccyx', () => specCoccyx(SEG.C.map(n => defs[idxOf[n]]), ctx), 0.26 * k);
    if (e) { g.add(new THREE.Mesh(e.g, M.boneV)); g.userData.solid = e; }
    if (s.type === 'T' || s.type === 'L') { const an = e.anchors; g.userData.post = v(an.post); g.userData.spTip = v(an.spTip); g.userData.mid = v(an.mid); }
    else if (s.type === 'S') { const an = sac().anchors;
      g.userData.post = v(an['post' + s.i]); if (an['mid' + s.i]) g.userData.mid = v(an['mid' + s.i]);
      if (s.i === 2) { const fo = new THREE.Object3D(); fo.position.copy(v(an.foramen)); g.add(fo); g.userData.foramen = fo; }
      if (s.i === 5) g.userData.cornu = v(an.cornu); }
    return g;
  }
  /* midline cut faces (section view), built on first use and cached with the solid */
  function ensureCuts() {
    for (const g of vgroups) { const e = g.userData.solid; if (!e || g.userData.cut) continue;
      if (!e.cut) { const c = cutFace(e.F, e.ossF, e.bb, e.vox * 0.5, 0.03), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(c.pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c.col, 3)); geo.setIndex(new THREE.BufferAttribute(c.idx, 1)); geo.computeBoundingSphere(); geo.userData.keep = true; e.cut = geo; }
      const m = new THREE.Mesh(e.cut, M.boneVCap); m.userData.cap = true; m.visible = false; g.add(m); g.userData.cut = m; }
  }
  /* body outline rings for the discs (same cross-section as the solids, just inside the rounded end-plate rim) */
  function bodyRings() {
    defs.forEach(s => { const kind = s.type, rr = Math.min(s.h, s.D) * (kind === 'C' ? 0.3 : kind === 'S' ? 0.16 : 0.17), w = kind === 'C' ? 0.08 : kind === 'S' ? 0.04 : 0.045;
      const ry = s.h / 2 - 0.5 * rr, ty = ry / (s.h / 2), sc = 1 - w * (1 - ty * ty); s.ring = bodyRing(kind, s.W * sc, s.D * sc, 0.2 * rr, 40); s.ryE = ry; });
  }
  /* disc between the bottom of c and the top of c2: lofted between the two end-plate outlines, slight annular bulge, closed */
  function discLoft(c, c2) {
    const s = c.s, s2 = c2.s, N = s.ring.length, R = 6, pos = [], idx = [], bul = 0.14 * A.k;
    const toW = (cc, x, y, z) => new V3(x, y, z).applyQuaternion(cc.q).add(cc.center);
    const PA = s.ring.map(([x, z]) => toW(c, x, -s.ryE, z)), PB = s2.ring.map(([x, z]) => toW(c2, x, s2.ryE, z)), cA = toW(c, 0, -s.ryE, 0), cB = toW(c2, 0, s2.ryE, 0), axv = cB.clone().sub(cA).normalize();
    for (let r = 0; r <= R; r++) { const t = r / R, cc = cA.clone().lerp(cB, t);
      for (let j = 0; j < N; j++) { const p = PA[j].clone().lerp(PB[j], t), o = p.clone().sub(cc); o.addScaledVector(axv, -o.dot(axv)); p.addScaledVector(o.normalize(), bul * Math.sin(Math.PI * t)); pos.push(p.x, p.y, p.z); } }
    for (let r = 0; r < R; r++) for (let j = 0; j < N; j++) { const a = r * N + j, b = r * N + (j + 1) % N, a2 = a + N, b2 = b + N; idx.push(a, b, a2, b, b2, a2); }
    for (const [P, C0, top] of [[PA, cA, 1], [PB, cB, 0]]) { const o = pos.length / 3; pos.push(C0.x, C0.y, C0.z); P.forEach(p => pos.push(p.x, p.y, p.z));
      for (let j = 0; j < N; j++) { const a = o + 1 + j, b = o + 1 + (j + 1) % N; if (top) idx.push(o, b, a); else idx.push(o, a, b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  /* ---------- world build (per age) ---------- */
  const dyn = {}; // regenerated meshes (paths)
  function setDyn(name, geo, mat, parent, order) {
    if (dyn[name]) { dyn[name].geometry.dispose(); dyn[name].geometry = geo; }
    else { dyn[name] = new THREE.Mesh(geo, mat); if (order != null) dyn[name].renderOrder = order; (parent || world).add(dyn[name]); }
    return dyn[name];
  }
  let vgroups = [], needle = null, probes = {}, iclObj = null, ilia = [], skinMesh = null, markers = {}, angleArc = null;
  function disposeWorld() {
    if (!world) return; scene.remove(world);
    world.traverse(o => { if (o.geometry && !o.geometry.userData.keep && !Object.values(UG).includes(o.geometry)) o.geometry.dispose(); }); // v3 solids stay cached per age
    for (const k in dyn) delete dyn[k];
    vgroups = []; probes = {}; ilia = []; markers = {}; world = null;
  }
  function build() {
    disposeWorld(); A = AGES[st.age]; defs = makeDefs(); idxOf = {}; defs.forEach((d, i) => idxOf[d.name] = i);
    world = new THREE.Group(); scene.add(world); bodyRings(); v3ms = 0;
    defs.forEach(s => { const g = makeVert(s); world.add(g); vgroups.push(g); });
    if (SCN === 'spine') buildPelvis();
    buildNeedle(); buildProbes(); buildMarkers();
    target.conus = Math.max(0, sOf(...A.conus)); target.sac = sOf(...A.sac); target.icl = sOf(...(st.flex && A.iclFlex ? A.iclFlex : A.icl));
    if (anim.conus === 0) { anim.conus = target.conus; anim.sac = target.sac; anim.icl = target.icl; }
    layout(true); fitCamera(); applyToggles(); refreshUI();
  }

  /* pelvis (spine scene): simplified iliac wings, ossified blade with a cartilaginous crest rim (illustrative shape) */
  function buildPelvis() {
    const k = A.k, sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.bezierCurveTo(3, 8, 12, 12, 20, 9); sh.bezierCurveTo(25, 7, 28, 3, 27, -2); sh.bezierCurveTo(26, -8, 22, -13, 18, -17);
    sh.bezierCurveTo(13, -19, 8, -15, 5, -11); sh.bezierCurveTo(2, -8, 0, -5, 0, 0);
    const geo = G(new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 2, curveSegments: 14 })); geo.scale(k * 0.95, k * 0.95, k);
    const crest = []; for (let i = 0; i <= 16; i++) { const t = i / 16, p = new THREE.Vector2(); new THREE.CubicBezierCurve(new THREE.Vector2(0, 0), new THREE.Vector2(3, 8), new THREE.Vector2(12, 12), new THREE.Vector2(20, 9)).getPoint(t, p); crest.push(new V3(p.x * k * 0.95, p.y * k * 0.95, 0.7 * k)); }
    for (const sd of [1, -1]) {
      const g = new THREE.Group(); const blade = new THREE.Mesh(geo, M.ilium); blade.renderOrder = 3; g.add(blade);
      const rimC = new THREE.Mesh(G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crest), 24, 0.9 * k, 7)), M.cart); g.add(rimC);
      g.userData.top = new V3(13.5 * k * 0.95, 11.2 * k * 0.95, 0.7 * k); g.userData.sd = sd;
      world.add(g); ilia.push(g);
    }
  }
  function buildNeedle() {
    needle = new THREE.Group(); const k = A.k, L = 34 * k, r = 0.36 * k;
    const shaft = new THREE.Mesh(UG.cyl, M.needle); shaft.scale.set(r, L, r); shaft.position.y = -L / 2 - 0.9 * k; needle.add(shaft);
    const tip = new THREE.Mesh(UG.cone, M.needle); tip.scale.set(r, 1.8 * k, r); tip.position.y = -0.9 * k; needle.add(tip); // apex at the group origin
    const hub = new THREE.Mesh(UG.cyl, M.hub); hub.scale.set(1.6 * k, 7 * k, 1.6 * k); hub.position.y = -L - 0.9 * k - 3.5 * k; needle.add(hub);
    needle.userData = { shaft, tip, hub, L };
    world.add(needle);
    angleArc = new THREE.Line(G(new THREE.BufferGeometry()), lineMat('#FFD38A')); world.add(angleArc);
    if (SCN !== 'sacrum') needle.visible = angleArc.visible = false;
  }
  function buildProbes() {
    const k = A.k, foot = (SCN === 'sacrum' ? 25 : 30) * k * (st.age === 'child' ? 1.0 : 1), depth = (SCN === 'sacrum' ? 24 : 34) * k;
    const mk = (name) => {
      // footprint on the skin: a solid bar with the orientation marker at one end
      const g = new THREE.Group(), body = new THREE.Mesh(UG.box, M.probeBar); body.scale.set(foot, 2.2 * k, 3.4 * k); body.position.y = 1.1 * k; g.add(body);
      const nub = new THREE.Mesh(UG.box, M.mark); nub.scale.set(2.2 * k, 2.6 * k, 3.8 * k); nub.position.set(foot / 2 - 1.1 * k, 1.3 * k, 0); g.add(nub);
      // scan plane: very faint fill, bright outline (thin rods so it stays visible at any zoom)
      const pl = new THREE.Mesh(UG.box, M.plane); pl.scale.set(foot, depth, 0.05); pl.position.y = -depth / 2; pl.renderOrder = 5; g.add(pl);
      const r = 0.16 * k, rods = [[0, -depth, foot, r], [-foot / 2, -depth / 2, r, depth], [foot / 2, -depth / 2, r, depth]];
      for (const [x, yy, sx, sy] of rods) { const e = new THREE.Mesh(UG.box, M.planeEdge); e.scale.set(sx, sy, r); e.position.set(x, yy === -depth ? -depth : yy, 0); g.add(e); }
      const top = new THREE.Mesh(UG.box, M.planeEdge); top.scale.set(foot, r, r); top.position.set(0, 0, 0); g.add(top);
      g.userData = { foot, depth, name }; g.visible = false; world.add(g); probes[name] = g; return g;
    };
    if (SCN === 'sacrum') { mk('p1'); mk('p2'); } else { mk('sa'); mk('la'); }
  }
  function buildMarkers() {
    const k = A.k;
    if (SCN === 'spine') {
      markers.conus = new THREE.Mesh(UG.ring, M.mark); markers.conus.scale.setScalar(4.2 * k); world.add(markers.conus);
      markers.sac = new THREE.Mesh(UG.ring, M.sacMark); markers.sac.scale.setScalar(3.6 * k); world.add(markers.sac);
      iclObj = new THREE.Group(); const bar = new THREE.Mesh(UG.cyl, M.icl); bar.rotation.z = Math.PI / 2; iclObj.add(bar); iclObj.userData.bar = bar;
      const dot = new THREE.Mesh(UG.sph, M.icl); dot.scale.setScalar(1.1 * k); iclObj.add(dot); iclObj.userData.dot = dot; world.add(iclObj);
    } else {
      markers.dim = new THREE.Line(G(new THREE.BufferGeometry()), lineMat('#FFFFFF')); world.add(markers.dim);
    }
  }

  /* ---------- layout (per frame when animating) ---------- */
  let zPost = []; // posterior bony profile [y,z] for the skin
  function postZ(y) {
    if (!zPost.length) return 0; if (y >= zPost[0][0]) return zPost[0][1]; const n = zPost.length; if (y <= zPost[n - 1][0]) return zPost[n - 1][1];
    for (let i = 0; i < n - 1; i++) if (y <= zPost[i][0] && y >= zPost[i + 1][0]) { const t = (zPost[i][0] - y) / (zPost[i][0] - zPost[i + 1][0] || 1); return lerp(zPost[i][1], zPost[i + 1][1], t); }
    return 0;
  }
  let skinFn = null;
  function layout(full) {
    chain = makeChain(anim.flex);
    chain.forEach((c, i) => { const g = vgroups[i]; g.position.copy(c.center); g.quaternion.copy(c.q); });
    // posterior profile (spinous tips / dorsal sacrum / coccyx)
    zPost = chain.map((c, i) => { const p = vgroups[i].userData.post ? vgroups[i].userData.post.clone().applyQuaternion(c.q).add(c.center) : c.center.clone().addScaledVector(c.n, c.s.D / 2); return [p.y, p.z]; });
    for (let i = 1; i < zPost.length; i++) if (zPost[i][0] > zPost[i - 1][0] - 0.5) zPost[i][0] = zPost[i - 1][0] - 0.5;
    const k = A.k, last = chain.length - 1;
    { const geoms = []; // discs T7/T8 ... L5/S1 and the sacrococcygeal joint; sacral and coccygeal junctions are part of their solids
      for (let i = 0; i < chain.length - 1; i++) { const c = chain[i], c2 = chain[i + 1]; if (!(c.s.type === 'T' || c.s.type === 'L' || (c.s.name === 'S5' && c2.s.type === 'C'))) continue; geoms.push(discLoft(c, c2)); }
      if (geoms.length) { const mg = mergeGeos(geoms); setDyn('discs', mg, M.disc, null, 2);
        if (!dyn.discCap) { dyn.discCap = new THREE.Mesh(mg, M.discCap); dyn.discCap.userData.cap = true; dyn.discCap.visible = st.view === 'section'; world.add(dyn.discCap); } else dyn.discCap.geometry = mg; } }
    buildSkin();
    // canal contents
    if (SCN === 'spine') {
      const top = 0.02, cEnd = anim.conus, sEnd = anim.sac;
      // dural sac
      { const P = canalPath(top, sEnd, 0.1), n = P.C.length, RX = [], RN = [];
        for (let i = 0; i < n; i++) { const sl = lerp(top, sEnd, i / (n - 1)), f = sl > sEnd - 1.0 ? Math.sqrt(Math.max(0.02, 1 - Math.pow((sl - (sEnd - 1.0)) / 1.0, 2))) : 1; RX.push(P.R[i] * 0.82 * f); RN.push(P.R[i] * 0.74 * f); }
        setDyn('sac', tubeGeo(P.C, P.N, RX, RN, 14, true, true), M.dura, null, 6); }
      // cord to the conus
      { const P = canalPath(top, cEnd, 0.1), n = P.C.length, R = [];
        for (let i = 0; i < n; i++) { const sl = lerp(top, cEnd, i / (n - 1)), f = sl > cEnd - 1.3 ? Math.max(0.05, (cEnd - sl) / 1.3) : 1; R.push(1.55 * k * Math.pow(f, 0.8)); }
        setDyn('cord', tubeGeo(P.C, P.N, R, R.map(r => r * 0.86), 10, true, true), M.cord); }
      // cauda equina: roots leaving the conus region and running to the sac end (positions schematic)
      { const geoms = []; const NR = 10;
        for (let r = 0; r < NR; r++) {
          const ang = (r / NR) * Math.PI * 2, ox = Math.cos(ang), on = Math.sin(ang) * 0.75, s0 = cEnd - 1.1 + (r % 3) * 0.3, s1 = sEnd - 0.25 - (r % 4) * 0.18;
          if (s1 <= s0 + 0.2) continue;
          const C = [], N = [], R = [], n = 22;
          for (let i = 0; i <= n; i++) { const t = i / n, sl = lerp(s0, s1, t), q = at(sl, 'canal'), spread = lerp(0.25, 0.6, smooth(0, 0.35, t)) * q.rc * (sl > sEnd - 0.8 ? 0.55 : 1);
            C.push(q.p.clone().add(new V3(ox * spread * 1.1, 0, 0)).addScaledVector(q.n, on * spread)); N.push(q.n); R.push(0.2 * k); }
          geoms.push(tubeGeo(C, N, R, R, 5, true, true));
        }
        setDyn('cauda', mergeGeos(geoms), M.root); }
      // filum terminale: conus tip -> sac end -> dorsum of the coccyx (course illustrative)
      setDyn('filum', filumGeo(cEnd, sEnd), M.filum);
      // markers
      { const q = at(cEnd, 'canal'); markers.conus.position.copy(q.p); markers.conus.quaternion.setFromUnitVectors(new V3(0, 0, 1), chain[Math.floor(clamp(cEnd, 0, last))].u); }
      { const q = at(sEnd, 'canal'); markers.sac.position.copy(q.p); markers.sac.quaternion.setFromUnitVectors(new V3(0, 0, 1), chain[Math.floor(clamp(sEnd, 0, last))].u); }
      setDyn('band', bandGeo(), M.markBand, null, 7);
      placePelvis();
    } else {
      const top = 0.02, sEnd = anim.sac;
      { const P = canalPath(top, sEnd, 0.05), n = P.C.length, RX = [], RN = [];
        for (let i = 0; i < n; i++) { const sl = lerp(top, sEnd, i / (n - 1)), f = sl > sEnd - 0.9 ? Math.sqrt(Math.max(0.02, 1 - Math.pow((sl - (sEnd - 0.9)) / 0.9, 2))) : 1; RX.push(P.R[i] * 0.78 * f); RN.push(P.R[i] * 0.62 * f); }
        setDyn('sac', tubeGeo(P.C, P.N, RX, RN, 18, true, true), M.dura, null, 6); }
      { const geoms = []; const NR = 9;
        for (let r = 0; r < NR; r++) {
          const ang = (r / NR) * Math.PI * 2, ox = Math.cos(ang) * 0.5, on = Math.sin(ang) * 0.35, s1 = sEnd - 0.35 - (r % 3) * 0.25, C = [], N = [], R = [], n = 18;
          for (let i = 0; i <= n; i++) { const sl = lerp(0.02, s1, i / n), q = at(sl, 'canal'); C.push(q.p.clone().add(new V3(ox * q.rc * (1 - 0.4 * i / n), 0, 0)).addScaledVector(q.n, on * q.rc)); N.push(q.n); R.push(0.2 * k); }
          geoms.push(tubeGeo(C, N, R, R, 5, true, true));
        }
        setDyn('cauda', mergeGeos(geoms), M.root); }
      setDyn('filum', filumGeo(sEnd - 1.2, sEnd), M.filum);
      // caudal (sacral epidural) space: canal lumen from S1 to the hiatus
      { const s0 = sOf('S1', 'top') - 0.3, s1 = sOf('S5', 'bottom'), P = canalPath(s0, s1, 0.06);
        setDyn('fat', tubeGeo(P.C, P.N, P.R.map((r, i) => r * fatRX(lerp(s0, s1, i / (P.R.length - 1)))), P.R.map(r => r * 0.72), 16, true, true), M.fat, null, 3); }
      // sacrococcygeal ligament: from the hiatus apex (lower S4) over S5 to the dorsum of Co1
      { const C = [], N = [], RX = [], RN = [], n = 22, sA = sOf('S4', 'lower'), sB = sOf('Co1', 'mid');
        for (let i = 0; i <= n; i++) { const t = i / n, sl = lerp(sA, sB, t), q = at(sl, 'axis'), c = chain[Math.floor(sl)], s = c.s;
          const zr = lerp(at(sl, 'roof').p.clone().sub(q.p).dot(q.n) + 0.25 * k, s.D / 2 + 0.6 * k, smooth(0.62, 1, t));
          C.push(q.p.clone().addScaledVector(q.n, zr)); N.push(q.n); RX.push(lerp(A.cornuGap * 0.5, s.W * 0.42, smooth(0.5, 1, t))); RN.push(0.55 * k); }
        const mg = tubeGeo(C, N, RX, RN, 16, true, true); setDyn('mem', mg, M.membrane, null, 4);
        if (!dyn.memCap) { dyn.memCap = new THREE.Mesh(mg, M.membraneCap); world.add(dyn.memCap); } else dyn.memCap.geometry = mg;
        world.userData.memPath = C; }
      setDyn('inj', injGeo(), M.inj, null, 8);
      layoutNeedle();
      // dimension: sac end -> hiatus apex
      { const a = at(sEnd, 'canal').p, b = world.userData.memPath[0].clone(); const off = new V3(0, 0, 0), q = at(sEnd, 'canal').n;
        const pa = a.clone().addScaledVector(q, 0.2), pb = b.clone(); markers.dim.geometry.dispose(); markers.dim.geometry = G(new THREE.BufferGeometry().setFromPoints([pa, pb, ...tick(pa, pb), ...tick(pb, pa)]));
        markers.dim.userData = { a: pa, b: pb }; }
    }
    placeProbes();
    world.updateMatrixWorld(true);
    dirty = true; if (full) { /* nothing */ }
  }
  const fatRX = sl => lerp(0.9, 1.28, smooth(sOf('S1', 'top') - 0.3, sOf('S1', 'top') + 0.5, sl)); // caudal space narrows into the lumbar canal
  function tick(p, q) { const d = q.clone().sub(p).normalize(), s = new V3(1, 0, 0).cross(d).normalize().multiplyScalar(0.9 * A.k); return [p.clone().add(s), p.clone().sub(s)].concat([p, p]); }
  function mergeGeos(list) {
    let nv = 0, ni = 0; list.forEach(g => { nv += g.attributes.position.count; ni += g.index.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni); let ov = 0, oi = 0;
    list.forEach(g => { pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3); const I = g.index.array; for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov; ov += g.attributes.position.count; oi += I.length; g.dispose(); });
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
  }
  function filumGeo(s0, sEnd) {
    const C = [], N = [], R = [], k = A.k, n1 = 14, co = chain[idxOf.Co2];
    for (let i = 0; i <= n1; i++) { const q = at(lerp(s0, sEnd, i / n1), 'canal'); C.push(q.p); N.push(q.n); R.push(0.32 * k); }
    const p0 = C[C.length - 1], pEnd = co.center.clone().addScaledVector(co.n, co.s.D / 2 + 0.25 * k), mid = at(sOf('S5', 'mid'), 'canal').p;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, pEnd);
    for (let i = 1; i <= 14; i++) { const t = i / 14; C.push(curve.getPoint(t)); N.push(at(lerp(sEnd, sOf('Co2', 'mid'), t), 'axis').n); R.push(0.3 * k * (1 - 0.3 * t)); }
    return tubeGeo(C, N, R, R, 6, true, true);
  }
  function bandGeo() {
    const s0 = sOf(...A.conusBand[0]), s1 = sOf(...A.conusBand[1]), C = [], N = [], R = [], k = A.k;
    for (let i = 0; i <= 16; i++) { const q = at(lerp(s0, s1, i / 16), 'canal'); C.push(q.p.clone().add(new V3(-q.rc * 1.9 - 1.6 * k, 0, 0))); N.push(q.n); R.push(0.55 * k); }
    return tubeGeo(C, N, R, R, 8, true, true);
  }
  function injGeo() {
    const k = A.k, s0 = sOf('S5', 'mid'), reach = VOL[st.volume] ? sOf(...VOL[st.volume].reach) : sOf('S1', 'top');
    const sTop = Math.max(0.05, reach), sFront = lerp(s0, sTop, anim.inj);
    if (anim.inj <= 0.001) return tubeGeo([new V3(), new V3(0, 0.01, 0)], [new V3(0, 0, 1), new V3(0, 0, 1)], [0, 0], [0, 0], 4, false, false);
    const P = canalPath(sFront, s0, 0.06), n = P.C.length, RX = [], RN = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1), f = Math.sqrt(smooth(0, 0.12, t)) * (0.85 + 0.15 * smooth(0.9, 1, 1 - t)); RX.push(P.R[i] * 1.12 * Math.max(0.15, f)); RN.push(P.R[i] * 0.68 * Math.max(0.15, f)); }
    return tubeGeo(P.C, P.N, RX, RN, 14, true, true);
  }
  function placePelvis() {
    const y = at(anim.icl, 'canal').p.y, s1 = chain[idxOf.S1], k = A.k;
    ilia.forEach(g => {
      const sd = g.userData.sd, ux = new V3(sd * 0.5, 0, -0.866).normalize(), uy = new V3(0, 1, 0), uz = new V3().crossVectors(ux, uy);
      g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ux, uy, uz));
      const topLocal = g.userData.top.clone().applyQuaternion(g.quaternion);
      const sx = sd * (s1.s.W / 2 + s1.s.ala * s1.s.W * 0.9 + 1.0 * k), sz = s1.center.z + s1.s.D * 0.55;
      g.position.set(sx, y - topLocal.y, sz);
      g.userData.topW = topLocal.add(g.position);
    });
    const a = ilia[0].userData.topW, b = ilia[1].userData.topW, bar = iclObj.userData.bar, w = a.x - b.x, zi = Math.max(a.z, postZ(y) + 1.5 * k);
    bar.scale.set(0.38 * k, w, 0.38 * k); bar.position.set((a.x + b.x) / 2, y, zi); iclObj.userData.dot.position.set(0, y, postZ(y) + 1.2 * k);
    iclObj.userData.y = y; iclObj.userData.z = zi;
  }
  /* skin: translucent stylised surface over the back (sacrum scene: lower back and buttocks) */
  function buildSkin() {
    const k = A.k, dS = A.skin * k / A.k; // skin depth (mm) behind the posterior bony profile; values illustrative within Park 2006 range
    const yT = zPost[0][0] + (SCN === 'spine' ? 6 : 4) * k, yB = zPost[zPost.length - 1][0] - (SCN === 'spine' ? 16 : 12) * k;
    const s1y = at(sOf('S1', 'top'), 'axis').p.y, s3y = at(sOf('S3', 'mid'), 'axis').p.y, coY = at(sOf('Co2', 'mid'), 'axis').p.y;
    const hw = y => SCN === 'spine' ? (lerp(46, 40, smooth(yT, s1y + 30 * k, y) * 0) + (y > s1y + 25 * k ? lerp(42, 48, smooth(s1y + 25 * k, yT, y)) : lerp(42, 52, smooth(s1y + 25 * k, s1y - 8 * k, y)))) * k : 34 * k;
    const zSkin = (x, y) => {
      const base = postZ(y) + dS, w = hw(y), fx = clamp(Math.abs(x) / w, 0, 1);
      let z = base - (SCN === 'spine' ? 26 * k : 10 * k) * (1 - Math.sqrt(Math.max(0, 1 - fx * fx))) * (SCN === 'spine' ? 1 : 0.6);
      const bt = smooth(s1y + 4 * k, s3y, y) * (1 - smooth(coY + 2 * k, coY - 12 * k, y) * 0.6);
      z += bt * 7 * k * Math.exp(-Math.pow((Math.abs(x) - 15 * k) / (11 * k), 2));
      z -= smooth(s3y + 3 * k, coY, y) * 4.5 * k * Math.exp(-Math.pow(x / (2.6 * k), 2));
      return z;
    };
    skinFn = zSkin;
    const NX = SCN === 'spine' ? 36 : 32, NY = SCN === 'spine' ? 48 : 40, pos = [], idx = [];
    const colA = [];
    for (let j = 0; j <= NY; j++) { const y = lerp(yT, yB, j / NY), w = hw(y), fy = Math.min(smooth(0, 0.14, j / NY), smooth(1, 0.86, j / NY));
      for (let i = 0; i <= NX; i++) { const x = lerp(-w, w, i / NX), fx = SCN === 'spine' ? 1 : smooth(1, 0.7, Math.abs(x) / w); pos.push(x, y, zSkin(x, y)); colA.push(1, 1, 1, fx * fy); } }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colA, 4)); g.setIndex(idx); g.computeVertexNormals();
    skinMesh = setDyn('skin', g, M.skin, null, 9);
  }
  function skinFrame(x, y) { // point on skin, outward normal, cranial tangent along the skin in the sagittal direction
    const e = 0.5, z = skinFn(x, y), p = new V3(x, y, z), ty = new V3(0, 2 * e, skinFn(x, y + e) - skinFn(x, y - e)).normalize(), tx = new V3(2 * e, 0, skinFn(x + e, y) - skinFn(x - e, y)).normalize();
    const n = new V3().crossVectors(tx, ty).normalize(); if (n.z < 0) n.negate(); return { p, n, ty, tx };
  }
  function placeProbes() {
    const k = A.k;
    if (SCN === 'sacrum') {
      const cg = vgroups[idxOf.S5].userData.cornu, c5 = chain[idxOf.S5], cornW = cg.clone().setX(0).applyQuaternion(c5.q).add(c5.center);
      const f1 = skinFrame(0, cornW.y); orientProbe(probes.p1, f1.p, new V3(1, 0, 0), f1.n);
      // Position 2: midline longitudinal, aligned with the dorsal surface of S4-S5 (probe held perpendicular to the sacrum)
      const c4 = chain[idxOf.S4], t = c4.u.clone().add(c5.u).normalize(), n = c4.n.clone().add(c5.n).normalize();
      const P2 = world.userData.memPath[Math.round(world.userData.memPath.length * 0.4)].clone().addScaledVector(t, 3 * k);
      for (let i = 0; i < 600 && P2.z < skinFn(P2.x, P2.y); i++) P2.addScaledVector(n, 0.1 * k);
      orientProbe(probes.p2, P2, t, n);
    } else {
      const lv = st.level, s = sOf(lv, 'disc'), q = at(s, 'roof'), f1 = skinFrame(0, q.p.y); const u = chain[idxOf[lv]].u.clone().lerp(chain[idxOf[lv] + 1].u, 0.5).normalize();
      const xa = new V3(1, 0, 0), nrm = new V3().crossVectors(u, xa).normalize(); // plane perpendicular to the local axis
      orientProbe(probes.sa, f1.p, xa, f1.n, nrm);
      const off = 7 * k, c = at(sOf('L3', 'mid'), 'axis').p, f2 = skinFrame(off, c.y), tilt = 14 * D2R;
      const into = f2.n.clone().negate().applyAxisAngle(f2.ty, -tilt); // aim medially toward the canal
      orientProbe(probes.la, f2.p, f2.ty, into.clone().negate());
    }
  }
  function orientProbe(g, p, along, outward) {
    const y = outward.clone().normalize(), x = along.clone().sub(y.clone().multiplyScalar(along.dot(y))).normalize(), z = new V3().crossVectors(x, y).normalize();
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); g.position.copy(p).addScaledVector(y, 0.2 * A.k);
    g.userData.o = g.position.clone(); g.userData.ax = x; g.userData.up = y; g.userData.nz = z;
  }

  /* ---------- needle (sacrum scene) ---------- */
  function needlePose(stt) {
    const k = A.k, mem = world.userData.memPath, M0 = mem[Math.round(mem.length * 0.32)].clone();
    // reference plane: the skin over the lower sacrum, taken parallel to the dorsal surface of S4-S5
    const c4 = chain[idxOf.S4], c5 = chain[idxOf.S5], t = c4.u.clone().add(c5.u).normalize(), n = c4.n.clone().add(c5.n).normalize();
    const d45 = t.clone().multiplyScalar(Math.cos(45 * D2R)).addScaledVector(n, -Math.sin(45 * D2R)).normalize();
    const d30 = t.clone().multiplyScalar(Math.cos(25 * D2R)).addScaledVector(n, -Math.sin(25 * D2R)).normalize(); // flattened: drawn at 25°, the middle of 20–30° (Dr Mohanraj 6 Dec 2026; RA-UK about 30°; Park median 21°)
    const memOut = M0.clone().addScaledVector(at(sOf('S5', 'mid'), 'axis').n, 0.6 * k);
    // entry on the skin along the 45 degree line through the membrane point
    let E = memOut.clone(); for (let i = 0; i < 400 && E.z < skinFn(E.x, E.y); i++) E.addScaledVector(d45, -0.1 * k);
    const sacTip = at(anim.sac, 'canal').p;
    const ref = { t, n }; if (stt === 'idle') return { tip: E.clone().addScaledVector(d45, -5 * k), dir: d45, entry: E, ang: 45, ref };
    if (stt === 'near') return { tip: memOut.clone(), dir: d45, entry: E, ang: 45, ref };
    if (stt === 'hazard') { const dh = sacTip.clone().sub(M0).normalize(); return { tip: sacTip.clone().addScaledVector(dh, -0.4 * k), dir: dh, entry: E, ang: 30, hz: 1, ref }; }
    return { tip: M0.clone().addScaledVector(d30, 5 * Math.min(1, k)), dir: d30, entry: E, ang: 25, ref }; // pierce/block: flattened to 20–30°, ~5 mm past the ligament (RA-UK)
  }
  function layoutNeedle() {
    if (!needle || SCN !== 'sacrum' || !world || !world.userData.memPath) return;
    const pose = needlePose(st.state); target.tip.copy(pose.tip); target.dir.copy(pose.dir); target.hazard = pose.hz ? 1 : 0;
    if (needleKey !== st.state + st.age || anim.tip.lengthSq() === 0) { if (anim.tip.lengthSq() === 0 || reduce) { anim.tip.copy(target.tip); anim.dir.copy(target.dir); } needleKey = st.state + st.age; }
    needle.position.copy(anim.tip); needle.quaternion.setFromUnitVectors(new V3(0, 1, 0), anim.dir.clone().normalize());
    M.needle.color.set(anim.hazard > 0.5 ? COL.hazard : COL.needle); M.needle.emissive = new THREE.Color(anim.hazard > 0.5 ? '#5a0d10' : '#000000');
    // angle arc at the skin entry between the skin tangent and the needle
    const rt = pose.ref.t, rn = pose.ref.n, E = pose.entry, R = 7 * A.k, pts = [], a1 = Math.acos(clamp(anim.dir.clone().normalize().dot(rt), -1, 1));
    pts.push(E.clone().addScaledVector(rt, -R * 0.6)); pts.push(E.clone().addScaledVector(rt, R * 1.5)); pts.push(E.clone());
    for (let i = 0; i <= 24; i++) { const a = a1 * i / 24, v = rt.clone().multiplyScalar(Math.cos(a)).addScaledVector(rn, -Math.sin(a)); pts.push(E.clone().addScaledVector(v, R)); }
    angleArc.geometry.dispose(); angleArc.geometry = G(new THREE.BufferGeometry().setFromPoints(pts)); angleArc.userData = { at: pts[15], ang: Math.round(a1 / D2R / 5) * 5, entry: E };
  }

  /* ---------- camera ---------- */
  let fitR = 100, fitC = new V3(), fitAspect = 4 / 3;
  function fitCamera() {
    const box = new THREE.Box3(); vgroups.forEach((g, i) => { if (SCN === 'spine' || i >= idxOf.L5) box.expandByObject(g); }); const c = box.getCenter(new V3()), sz = box.getSize(new V3());
    fitC.copy(c); const aspect = cam.aspect || 4 / 3; fitAspect = aspect; const hgt = Math.max(sz.y, sz.x / aspect) * (SCN === 'sacrum' ? 1.25 : 1.12);
    fitR = hgt / 2 / Math.tan(cam.fov * D2R / 2); controls.minDistance = fitR * 0.25; controls.maxDistance = fitR * 3;
    setView(st.view, true);
  }
  const VIEWS = { back: [0, 0.08, 1], oblique: [0.72, 0.28, 0.66], side: [1, 0.06, 0.04], section: [1, 0.1, 0.18] };
  let camTw = null;
  function setView(v, instant) {
    if (!VIEWS[v]) v = 'back'; st.view = v;
    const d = new V3(...VIEWS[v]).normalize(), tgt = fitC.clone(); if (SCN === 'sacrum' && v !== 'back') tgt.z += 4 * A.k;
    const pos = tgt.clone().addScaledVector(d, fitR);
    clip.constant = v === 'section' ? 0.04 : 1e5; if (v === 'section' && world) ensureCuts();
    world && world.traverse(o => { if (o.userData && o.userData.cap) o.visible = v === 'section'; });
    if (dyn.memCap) dyn.memCap.visible = v === 'section';
    M.skin.opacity = v === 'section' || v === 'side' ? 0.09 : 0.16; M.ilium.opacity = v === 'back' ? 0.6 : 0.26;
    if (instant || reduce) { cam.position.copy(pos); controls.target.copy(tgt); cam.up.set(0, 1, 0); controls.update(); camTw = null; }
    else camTw = { p0: cam.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, t: 0 };
    refreshUI(); dirty = true;
  }

  /* ---------- labels ---------- */
  const LAB = [];
  function addLab(id, text, anchorFn, o) { const e = h('div', 'p3d-lab' + (o && o.cls ? ' ' + o.cls : '')); e.textContent = text; labs.appendChild(e); LAB.push(Object.assign({ id, e, fn: anchorFn, pr: 5, side: 'r', w: 0, h: 0, show: () => true }, o || {})); }
  function wpt(gi, v) { const g = vgroups[gi]; return v.clone().applyQuaternion(g.quaternion).add(g.position); }
  function makeLabels() {
    labs.innerHTML = ''; LAB.length = 0; const k = () => A.k;
    const sideOn = () => st.view === 'section' || st.view === 'side';
    const camSide = () => sideOn() ? 0 : (cam.position.x - controls.target.x > fitR * 0.2 ? 1 : -1);
    const lv = nm => () => { const i = idxOf[nm], c = chain[i], sd = camSide();
      if (!sd) return c.center.clone().addScaledVector(c.n, -(c.s.D / 2 + 1.2 * k())); // anterior edge of the body
      return c.center.clone().add(new V3(sd * (c.s.W / 2 + (c.s.ala ? c.s.ala * c.s.W * 0.9 : 0) + 1.5 * k()), 0, 0)); };
    const names = SCN === 'spine' ? [...SEG.T, ...SEG.L, ...SEG.S] : ['L4', 'L5', ...SEG.S];
    const lvSide = () => camSide() < 0 ? 'l' : 'r';
    names.forEach(nm => addLab('lv-' + nm, nm, lv(nm), { cls: 'p3d-lv', pr: 3, side: 'l', sideFn: lvSide, lv: 1, key: 1 }));
    addLab('lv-Co', T('Coccyx'), () => { const c = chain[idxOf.Co2]; return camSide() ? c.center.clone().add(new V3(camSide() * c.s.W, 0, 0)) : c.center.clone().addScaledVector(c.n, -c.s.D); }, { cls: 'p3d-lv', pr: 3, side: 'l', sideFn: lvSide, lv: 1, key: 1 });
    if (SCN === 'sacrum') {
      addLab('mem', T('Sacrococcygeal ligament'), () => world.userData.memPath[Math.round(world.userData.memPath.length * 0.55)].clone().add(new V3(A.cornuGap * 0.2, 0, 0.5 * k())), { key: 1, cls: 'p3d-tan', pr: 10, side: 'r' });
      addLab('cornu', T('Sacral cornu'), () => wpt(idxOf.S5, vgroups[idxOf.S5].userData.cornu), { key: 1, pr: 8, side: 'r' });
      addLab('hiatus', T('Sacral hiatus'), () => at(sOf('S4', 'bottom'), 'roof').p, { key: 1, pr: 7, side: 'l' });
      addLab('sac', T('Dural sac ends'), () => at(anim.sac, 'canal').p, { key: 1, cls: 'p3d-key', pr: 9, side: 'l', grp: 'dura' });
      addLab('filum', T('Filum terminale'), () => at(sOf('S5', 'top'), 'canal').p, { pr: 4, side: 'l', grp: 'dura' });
      addLab('fat', T('Caudal (sacral epidural) space'), () => at(sOf('S3', 'lower'), 'canal').p.add(new V3(at(sOf('S3', 'lower'), 'canal').rc * 1.1, 0, 0)), { pr: 6, side: 'r' });
      addLab('for', T('Dorsal sacral foramen'), () => { const g = vgroups[idxOf.S2]; return wpt(idxOf.S2, g.userData.foramen.position); }, { pr: 4, side: 'r' });
      addLab('cart', T('Cartilage between segments'), () => { const c = chain[idxOf.S1]; return c.bottom.clone().add(new V3(-c.s.W * 0.48, 0, 0)).addScaledVector(c.n, -c.s.D * 0.2); }, { pr: 4, side: 'l' });
      addLab('arch', T('Posterior arch, unfused in midline'), () => wpt(idxOf.S3, vgroups[idxOf.S3].userData.mid || new V3()), { pr: 5, side: 'r', show: () => !A.fused.includes('S3') });
      addLab('needle', T('Needle'), () => anim.tip.clone().addScaledVector(anim.dir, -14 * k()), { key: 1, pr: 8, side: 'r', grp: 'needle' });
      addLab('ang', '45°', () => angleArc.userData.at || new V3(), { key: 1, cls: 'p3d-key', pr: 9, side: 'r', grp: 'needle', dyn: () => ((st.state === 'pierce' || st.state === 'block') ? '20–30°' : (angleArc.userData.ang || 45) + '°') + ' ' + T('to skin') });
      addLab('inj', T('Injectate'), () => at(lerp(sOf('S5', 'mid'), Math.max(0.05, sOf(...VOL[st.volume].reach)), Math.max(0.05, anim.inj) * 0.8), 'canal').p, { key: 1, cls: 'p3d-teal', pr: 9, side: 'r', show: () => anim.inj > 0.05 });
      addLab('dim', '', () => markers.dim.userData.a ? markers.dim.userData.a.clone().lerp(markers.dim.userData.b, 0.5) : new V3(), { cls: 'p3d-key', pr: 7, side: 'l', grp: 'dura', dyn: () => (st.age === 'neonate' ? '↕ ' + T('sac to hiatus: 10.45 mm mean (neonatal cadavers)') : '↕ ' + T('sac to ligament: increases with age')) });
      addLab('skin', T('Skin (switchable)'), () => { const y = at(sOf('S2', 'mid'), 'axis').p.y; return new V3(-22 * k(), y, skinFn(-22 * k(), y)); }, { pr: 2, side: 'l', grp: 'skin' });
      addLab('p1', T('Position 1: transverse'), () => probes.p1.position.clone().add(new V3(probes.p1.userData.foot / 2, 0, 0)), { key: 1, cls: 'p3d-mag', pr: 9, side: 'r', show: () => st.probe === 'p1' });
      addLab('p2', T('Position 2: longitudinal'), () => probes.p2.position.clone(), { key: 1, cls: 'p3d-mag', pr: 9, side: 'r', show: () => st.probe === 'p2' });
    } else {
      addLab('cord', T('Spinal cord'), () => at(sOf('T10', 'mid'), 'canal').p, { pr: 6, side: 'r', grp: 'dura' });
      addLab('conus', '', () => at(anim.conus, 'canal').p, { key: 1, cls: 'p3d-key', pr: 10, side: 'r', grp: 'dura', dyn: () => T('Conus') + ': ' + lvName(target.conus) });
      addLab('cauda', T('Cauda equina'), () => at(lerp(anim.conus, anim.sac, 0.45), 'canal').p, { pr: 6, side: 'r', grp: 'dura' });
      addLab('sac', '', () => at(anim.sac, 'canal').p, { key: 1, cls: 'p3d-key', pr: 9, side: 'r', grp: 'dura', dyn: () => T('Dural sac ends') + ': ' + lvName(target.sac) });
      addLab('filum', T('Filum terminale'), () => at(sOf('S5', 'mid'), 'canal').p, { pr: 4, side: 'r', grp: 'dura' });
      addLab('icl', '', () => iclObj.userData.dot.position.clone(), { key: 1, cls: 'p3d-key', pr: 10, side: 'r', dyn: () => T('Intercristal line') + ': ' + lvName(target.icl) });
      addLab('crest', T('Iliac crest (cartilage rim)'), () => ilia[1] && ilia[1].userData.topW ? ilia[1].userData.topW.clone() : new V3(), { pr: 5, side: 'l' });
      addLab('band', T('Usual conus range'), () => { const q = at(lerp(sOf(...A.conusBand[0]), sOf(...A.conusBand[1]), 0.5), 'canal'); return q.p.add(new V3(-q.rc * 1.9 - 1.6 * A.k, 0, 0)); }, { pr: 5, side: 'l', grp: 'dura' });
      addLab('cartL', T('Cartilage (unossified)'), () => { const g = vgroups[idxOf.L2]; return wpt(idxOf.L2, new V3(0, 0, g.userData.mid ? g.userData.mid.z : 0)); }, { pr: 4, side: 'r', show: () => !A.lumFused });
      addLab('oss', T('Ossification centre'), () => chain[idxOf.L4].center.clone().add(new V3(chain[idxOf.L4].s.W * 0.5, 0, 0)), { pr: 3, side: 'r' });
      addLab('skin', T('Stylised back outline'), () => { const y = at(sOf('L1', 'mid'), 'axis').p.y; return new V3(36 * A.k, y, skinFn(36 * A.k, y)); }, { pr: 2, side: 'r', grp: 'skin' });
      addLab('sa', T('Short axis (transverse)'), () => probes.sa.position.clone().add(new V3(probes.sa.userData.foot / 2, 0, 0)), { key: 1, cls: 'p3d-mag', pr: 9, side: 'r', show: () => st.probe === 'sa' });
      addLab('la', T('Long axis (paramedian sagittal oblique)'), () => probes.la.position.clone(), { key: 1, cls: 'p3d-mag', pr: 9, side: 'r', show: () => st.probe === 'la' });
    }
  }
  function lvName(s) {
    const i = clamp(Math.floor(s + 1e-6), 0, defs.length - 1), r = s - i, nm = defs[i].name, nx = defs[Math.min(defs.length - 1, i + 1)].name;
    if (r >= 0.75) return nm + '/' + nx; if (r < 0.1) return T('top of') + ' ' + nm; if (r < 0.25) return T('upper') + ' ' + nm; if (r < 0.5) return T('mid') + ' ' + nm; return T('lower') + ' ' + nm;
  }
  const proj = new V3();
  function placeLabels() {
    const W = stage.clientWidth, H = stage.clientHeight; let svg = '';
    const placed = [], items = [];
    for (const L of LAB) {
      let vis = st.labels && (st.labelMode === 'all' || L.key || L.peek > performance.now()) && L.show() && (!L.grp || grpVisible(L.grp));
      if (vis && L.lv && st.view === 'back' && SCN === 'spine' && false) vis = false;
      if (!vis) { L.e.style.display = 'none'; continue; }
      const p = L.fn(); if (!p) { L.e.style.display = 'none'; continue; }
      if (st.view === 'section' && p.x > 0.8 && !['needle', 'ang', 'p1', 'p2', 'sa', 'la', 'icl', 'skin'].includes(L.id) && !L.lv) { L.e.style.display = 'none'; continue; }
      proj.copy(p).project(cam); if (proj.z > 1 || proj.z < -1) { L.e.style.display = 'none'; continue; }
      const x = (proj.x * 0.5 + 0.5) * W, y = (-proj.y * 0.5 + 0.5) * H;
      if (L.dyn) { const t = L.dyn(); if (t !== L.e.textContent) { L.e.textContent = t; L.w = 0; } }
      L.e.style.display = 'block'; if (!L.w) { L.w = L.e.offsetWidth; L.h = L.e.offsetHeight; }
      items.push({ L, x, y });
    }
    items.sort((a, b) => b.L.pr - a.L.pr);
    const hit = r => placed.some(q => r.x < q.x + q.w + 3 && r.x + r.w + 3 > q.x && r.y < q.y + q.h + 2 && r.y + r.h + 2 > q.y);
    const anchors = items.map(it => ({ x: it.x - 3, y: it.y - 3, w: 6, h: 6 }));
    for (const it of items) {
      const { L, x, y } = it; let ok = null; const sd0 = L.sideFn ? L.sideFn() : L.side, sides = sd0 === 'l' ? ['l', 'r'] : ['r', 'l'], gap = L.lv ? 8 : 16;
      outer: for (const sd of sides) for (const kk of (L.lv ? [0] : [0, -1, 1, -2, 2, -3, 3, -4, 4])) {
        const rx = sd === 'l' ? x - gap - L.w : x + gap, ry = y - L.h / 2 + kk * (L.h + 3), r = { x: rx, y: ry, w: L.w, h: L.h };
        if (r.x < 2 || r.y < 2 || r.x + r.w > W - 2 || r.y + r.h > H - 2) continue;
        if (r.x < 162 && r.y + r.h > H - 126) continue; // keep the orientation key clear
        if (hit(r)) continue; ok = r; break outer;
      }
      if (!ok) { L.e.style.display = 'none'; continue; }
      placed.push(ok); L.e.style.transform = `translate(${Math.round(ok.x)}px,${Math.round(ok.y)}px)`;
      const ex = ok.x > x ? ok.x : ok.x + ok.w, ey = ok.y + ok.h / 2, col = L.lv ? 'rgba(201,212,232,.35)' : 'rgba(255,255,255,.55)';
      svg += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${col}" stroke-width="1"/>` + (L.lv ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#fff"/>`);
    }
    lines.setAttribute('viewBox', `0 0 ${W} ${H}`); lines.innerHTML = svg;
  }
  function grpVisible(g) { return g === 'dura' ? st.dura : g === 'needle' ? st.needle && SCN === 'sacrum' : g === 'skin' ? st.skin : true; }

  /* ---------- orientation key ---------- */
  function drawOrient() {
    const q = cam.quaternion.clone().invert(), ax = [[new V3(0, 1, 0), T('Cranial'), T('Caudal'), '#FFD38A'], [new V3(0, 0, 1), T('Posterior'), T('Anterior'), '#7FD8FF'], [new V3(1, 0, 0), T('Right'), T('Left'), '#C9B6FF']];
    const C = 75, R0 = 26;
    let s = '<rect x="1" y="1" width="148" height="116" rx="14" fill="rgba(9,14,30,.66)" stroke="rgba(255,255,255,.14)"/>', words = [];
    const tag = (x, y, w, c, op) => { const hw = w.length * 2.75 + 2, xx = clamp(x, hw + 3, 147 - hw); return `<text x="${xx.toFixed(1)}" y="${clamp(y, 11, 113).toFixed(1)}" fill="${c}" opacity="${op}" font-size="9" font-family="DM Mono,monospace" text-anchor="middle">${esc(w)}</text>`; };
    for (const [v, a, b, c] of ax) {
      const p = v.clone().applyQuaternion(q), L = Math.hypot(p.x, p.y), dx = p.x * R0, dy = -p.y * R0;
      s += `<line x1="${C - dx}" y1="${59 - dy}" x2="${C + dx}" y2="${59 + dy}" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity="${L < 0.3 ? 0.35 : 1}"/><circle cx="${C + dx}" cy="${59 + dy}" r="2.6" fill="${c}"/>`;
      if (L >= 0.3) {
        const ux = p.x / L, uy = -p.y / L, horiz = Math.abs(uy) < 0.55, rr = horiz ? 44 : 38, oy = horiz ? -6 : 3;
        s += tag(C + ux * rr, 59 + uy * rr + oy, a, c, 1) + tag(C - ux * rr, 59 - uy * rr + oy, b, c, 0.72);
      } else words.push(p.z > 0 ? a + ' ' + T('towards you') : b + ' ' + T('towards you'));
    }
    orient.innerHTML = s;
    const vn = { back: T('View from behind'), oblique: T('Oblique view'), side: T('Side view from the patient’s right'), section: T('Midline sagittal section') }[st.view];
    vname.textContent = vn + (words.length ? ' · ' + words.join(' · ') : '');
  }

  /* ---------- section insets (original schematic drawings, not ultrasound) ---------- */
  function probeXY(pr, p) { const d = p.clone().sub(pr.userData.o); return [d.dot(pr.userData.ax), -d.dot(pr.userData.up)]; }
  function insetSVG() {
    if (st.probe === 'off') return '';
    if (SCN === 'sacrum') return st.probe === 'p1' ? insetTransverseSacrum() : insetLongSacrum();
    return st.probe === 'sa' ? insetTransverseSpine() : insetLongSpine();
  }
  const svgHead = (title, w, hh) => `<svg viewBox="0 0 ${w} ${hh}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${hh}" fill="#141824"/>`;
  const txt = (x, y, s, o) => `<text x="${x}" y="${y}" fill="${(o && o.c) || '#D7DFEE'}" font-size="${(o && o.fs) || 9.5}" font-family="${(o && o.mono) ? 'DM Mono,monospace' : 'Plus Jakarta Sans,Segoe UI,sans-serif'}" ${o && o.a ? `text-anchor="${o.a}"` : ''} ${o && o.w ? 'font-weight="700"' : ''}>${esc(s)}</text>`;
  function orientTags(w, hh, l, r) { return txt(w / 2, 13, T('Posterior (skin)') + ' ↑', { a: 'middle', c: '#7FD8FF', fs: 9, mono: 1 }) + txt(w / 2, hh - 6, T('Anterior') + ' ↓', { a: 'middle', c: '#7FD8FF', fs: 9, mono: 1 }) + txt(6, hh / 2, '← ' + l, { c: '#FFD38A', fs: 9, mono: 1 }) + txt(w - 6, hh / 2, r + ' →', { a: 'end', c: '#FFD38A', fs: 9, mono: 1 }); }
  function insetLongSacrum() {
    const pr = probes.p2, W = 320, foot = pr.userData.foot, depth = pr.userData.depth, sc = 280 / foot, X0 = 160, Y0 = 22, H = Math.round(Math.min(Y0 + depth * sc + 20, 300));
    const P = p => { const [a, b] = probeXY(pr, p); return [X0 - a * sc, Y0 + b * sc]; }; // cephalad to the left
    const pth = pts => pts.map((p, i) => (i ? 'L' : 'M') + P(p).map(v => v.toFixed(1)).join(' ')).join(' ');
    let s = svgHead(T('Schematic longitudinal section at probe position 2'), W, H) + `<defs><clipPath id="p3dclipL"><rect x="20" y="${Y0}" width="280" height="${depth * sc}"/></clipPath></defs><g clip-path="url(#p3dclipL)">`;
    s += `<rect x="20" y="${Y0}" width="280" height="${depth * sc}" fill="#1b2233"/>`;
    // bodies and cartilage
    for (const nm of ['L5', ...SEG.S, ...SEG.C]) {
      if (idxOf[nm] == null) continue; const c = chain[idxOf[nm]], s0 = c.s, eh = (s0.type === 'S' ? s0.h + s0.d * 0.95 : s0.h) / 2;
      const cn = [c.center.clone().addScaledVector(c.u, eh).addScaledVector(c.n, s0.D / 2), c.center.clone().addScaledVector(c.u, -eh).addScaledVector(c.n, s0.D / 2), c.center.clone().addScaledVector(c.u, -eh).addScaledVector(c.n, -s0.D / 2), c.center.clone().addScaledVector(c.u, eh).addScaledVector(c.n, -s0.D / 2)];
      s += `<path d="${pth(cn)}Z" fill="#9fc3ea" fill-opacity=".22" stroke="#9fc3ea" stroke-opacity=".6" stroke-width="1"/>`;
      if (s0.type !== 'C' || (A.coccyxOss && s0.i === 1)) { const [cx, cy] = P(c.center), rr = s0.type === 'C' ? 0.22 : 0.4; s += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(s0.h * rr * sc).toFixed(1)}" ry="${(s0.D * rr * sc * 0.95).toFixed(1)}" transform="rotate(${(-c.phi / D2R + 0).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="#EFE6CF" stroke="#bfae86"/>`; }
      if (s0.rc && !['S4', 'S5'].includes(nm)) { // midline posterior element (cartilage if unfused)
        const fusedHere = s0.type === 'S' ? A.fused.includes(nm) : A.lumFused, r0 = s0.D / 2 + s0.rc * 1.6, r1 = r0 + s0.t * 1.1, hh = s0.h * 0.32;
        const q = [c.center.clone().addScaledVector(c.u, hh).addScaledVector(c.n, r0), c.center.clone().addScaledVector(c.u, -hh).addScaledVector(c.n, r0), c.center.clone().addScaledVector(c.u, -hh).addScaledVector(c.n, r1), c.center.clone().addScaledVector(c.u, hh).addScaledVector(c.n, r1)];
        s += `<path d="${pth(q)}Z" fill="${fusedHere ? '#EFE6CF' : '#9fc3ea'}" fill-opacity="${fusedHere ? 1 : 0.45}" stroke="${fusedHere ? '#bfae86' : '#9fc3ea'}" stroke-width="1"/>`;
      }
      const [lx, ly] = P(c.center.clone().addScaledVector(c.n, -s0.D * 0.15)); s += txt(lx.toFixed(1), (ly + 3).toFixed(1), nm.replace(/Co\d/, nm === 'Co1' ? 'Co' : ''), { a: 'middle', c: '#2b3550', fs: 8.5, mono: 1, w: 1 });
    }
    // caudal space (canal), dural sac, filum, injectate, ligament
    { const top = [], bot = []; const s0 = sOf('L5', 'top'), s1 = sOf('S5', 'bottom');
      for (let i = 0; i <= 30; i++) { const q = at(lerp(s0, s1, i / 30), 'axis'); top.push(q.p.clone().addScaledVector(q.n, q.D / 2 + q.rc * 1.6)); bot.push(q.p.clone().addScaledVector(q.n, q.D / 2)); }
      s += `<path d="${pth(top.concat(world.userData.memPath.slice(0, 8), bot.reverse()))}Z" fill="#E9DDB2" fill-opacity=".2" stroke="none"/>`; }
    if (anim.inj > 0.02) { const reach = sOf(...VOL[st.volume].reach), s1 = sOf('S5', 'mid'), s0 = lerp(s1, Math.max(0.05, reach), anim.inj), top = [], bot = [];
      for (let i = 0; i <= 24; i++) { const q = at(lerp(s0, s1, i / 24), 'axis'); top.push(q.p.clone().addScaledVector(q.n, q.D / 2 + q.rc * 1.5)); bot.push(q.p.clone().addScaledVector(q.n, q.D / 2 + q.rc * 0.15)); }
      s += `<path d="${pth(top.concat(bot.reverse()))}Z" fill="#1FC8B4" fill-opacity=".55" stroke="#1FC8B4"/>`; }
    if (st.dura) { const sE = anim.sac, a1 = [], a2 = [];
      for (let i = 0; i <= 24; i++) { const sl = lerp(sOf('L5', 'top'), sE, i / 24), q = at(sl, 'canal'), f = sl > sE - 0.9 ? Math.sqrt(Math.max(0.0, 1 - Math.pow((sl - (sE - 0.9)) / 0.9, 2))) : 1; a1.push(q.p.clone().addScaledVector(q.n, q.rc * 0.62 * f)); a2.push(q.p.clone().addScaledVector(q.n, -q.rc * 0.62 * f)); }
      s += `<path d="${pth(a1.concat(a2.reverse()))}Z" fill="#3564CC" fill-opacity=".45" stroke="#7d9dff" stroke-width="1"/>`;
      const fp = [at(sE - 0.05, 'canal').p, at(sOf('S5', 'mid'), 'canal').p, chain[idxOf.Co2].center.clone().addScaledVector(chain[idxOf.Co2].n, chain[idxOf.Co2].s.D / 2)];
      s += `<path d="${pth(fp)}" fill="none" stroke="#F3E2A6" stroke-width="1.3"/>`;
    }
    s += `<path d="${pth(world.userData.memPath)}" fill="none" stroke="#A8713E" stroke-width="${Math.max(3, 1.1 * A.k * sc).toFixed(1)}" stroke-linecap="round"/>`;
    // needle
    if (st.needle) { const tail = anim.tip.clone().addScaledVector(anim.dir, -40 * A.k); s += `<path d="${pth([tail, anim.tip])}" stroke="${anim.hazard > 0.5 ? '#E5484D' : '#E8EDF3'}" stroke-width="2.2" fill="none"/>`; }
    // skin line
    s += `<line x1="20" y1="${Y0 + 0.5}" x2="300" y2="${Y0 + 0.5}" stroke="#C99A86" stroke-width="2"/>`;
    s += '</g>';
    // dimension (sac end to hiatus apex)
    if (st.dura) { const a = P(markers.dim.userData.a), b = P(markers.dim.userData.b); s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#FFD38A" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="2.2" fill="#FFD38A"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="2.2" fill="#FFD38A"/>`; }
    const mp = P(world.userData.memPath[Math.round(world.userData.memPath.length * 0.5)]), se = P(at(anim.sac, 'canal').p), cs = P(at(sOf('S4', 'mid'), 'canal').p);
    s += txt(clamp(mp[0], 60, 250).toFixed(0), (mp[1] - 7).toFixed(0), T('sacrococcygeal ligament'), { a: 'middle', c: '#F2D3B0', fs: 9 });
    if (st.dura) s += txt(clamp(se[0], 40, 260).toFixed(0), (se[1] + 16).toFixed(0), T('dural sac ends'), { a: 'middle', c: '#B9CCFF', fs: 9 });
    s += txt(clamp(cs[0] + 4, 30, 270).toFixed(0), (cs[1] + 3).toFixed(0), T('caudal space'), { c: '#F1E6C2', fs: 8.5 });
    s += orientTags(W, H, T('Cephalad'), T('Caudad'));
    return s + '</svg>';
  }
  function insetTransverseSacrum() {
    const pr = probes.p1, W = 320, foot = pr.userData.foot, depth = pr.userData.depth, sc = 270 / foot, X0 = 160, Y0 = 22, H = Math.round(Math.min(Y0 + depth * sc + 20, 215));
    const P = p => { const [a, b] = probeXY(pr, p); return [X0 + a * sc, Y0 + b * sc]; }; // viewed from behind: patient's left on the left
    const c5 = chain[idxOf.S5], cg = vgroups[idxOf.S5].userData.cornu, cL = wpt(idxOf.S5, cg), cR = wpt(idxOf.S5, cg.clone().setX(-cg.x));
    const [lx, ly] = P(cL), [rx, ry] = P(cR), rr = c5.s.t * 0.8 * sc, body = at(sOf('S5', 'bottom'), 'axis'), [bx, by] = P(body.p), bw = c5.s.W * sc / 2, bd = c5.s.D * sc / 2;
    const memY = (ly + ry) / 2 - rr * 0.6;
    let s = svgHead(T('Schematic transverse section at probe position 1'), W, H) + `<defs><clipPath id="p3dclipT"><rect x="25" y="${Y0}" width="270" height="${depth * sc}"/></clipPath></defs><g clip-path="url(#p3dclipT)"><rect x="25" y="${Y0}" width="270" height="${depth * sc}" fill="#1b2233"/>`;
    s += `<rect x="${(bx - bw).toFixed(1)}" y="${(by - bd).toFixed(1)}" width="${(2 * bw).toFixed(1)}" height="${(2 * bd).toFixed(1)}" rx="${(bd * 0.5).toFixed(1)}" fill="#9fc3ea" fill-opacity=".22" stroke="#9fc3ea" stroke-opacity=".6"/>`;
    s += `<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(bw * 0.72).toFixed(1)}" ry="${(bd * 0.75).toFixed(1)}" fill="#EFE6CF" stroke="#bfae86"/>`;
    const backY = by - bd;
    s += `<path d="M${(lx + rr * 0.6).toFixed(1)} ${memY.toFixed(1)} Q ${bx.toFixed(1)} ${(backY + 2).toFixed(1)} ${(rx - rr * 0.6).toFixed(1)} ${memY.toFixed(1)} L ${(rx - rr * 0.6).toFixed(1)} ${(memY + 0.1).toFixed(1)} Z" fill="${anim.inj > 0.05 ? '#1FC8B4' : '#E9DDB2'}" fill-opacity="${anim.inj > 0.05 ? 0.55 : 0.22}"/>`;
    for (const [x, y] of [[lx, ly], [rx, ry]]) s += `<path d="M${(x - rr * 1.4).toFixed(1)} ${(y + rr * 1.6).toFixed(1)} Q ${(x - rr * 1.3).toFixed(1)} ${(y - rr * 1.2).toFixed(1)} ${x.toFixed(1)} ${(y - rr * 1.25).toFixed(1)} Q ${(x + rr * 1.3).toFixed(1)} ${(y - rr * 1.2).toFixed(1)} ${(x + rr * 1.4).toFixed(1)} ${(y + rr * 1.6).toFixed(1)} Z" fill="#EFE6CF" stroke="#bfae86"/>`;
    s += `<line x1="${(lx + rr * 0.5).toFixed(1)}" y1="${memY.toFixed(1)}" x2="${(rx - rr * 0.5).toFixed(1)}" y2="${memY.toFixed(1)}" stroke="#A8713E" stroke-width="4" stroke-linecap="round"/>`;
    // needle crossing this plane
    if (st.needle) { const pn = pr.userData.nz, o = pr.userData.o, d = anim.dir, den = d.dot(pn); let txtN = '';
      if (Math.abs(den) > 1e-3) { const t = o.clone().sub(anim.tip).dot(pn) / den; const tail = -40 * A.k; if (t <= 0.4 && t >= tail) { const p = anim.tip.clone().addScaledVector(d, t), [nx, ny] = P(p); s += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3.4" fill="${anim.hazard > 0.5 ? '#E5484D' : '#E8EDF3'}" stroke="#111" stroke-width=".8"/>`; txtN = T('needle (cross-section)'); s += txt((nx + 6).toFixed(0), (ny - 4).toFixed(0), txtN, { fs: 8.5, c: anim.hazard > 0.5 ? '#FFC9CB' : '#E8EDF3' }); } } }
    s += `<line x1="25" y1="${Y0 + 0.5}" x2="295" y2="${Y0 + 0.5}" stroke="#C99A86" stroke-width="2"/></g>`;
    s += txt(lx.toFixed(0), (ly + rr * 2.6 + 6).toFixed(0), T('cornu'), { a: 'middle', fs: 9 }) + txt(rx.toFixed(0), (ry + rr * 2.6 + 6).toFixed(0), T('cornu'), { a: 'middle', fs: 9 });
    s += txt(bx.toFixed(0), (memY - 6).toFixed(0), T('sacrococcygeal ligament'), { a: 'middle', c: '#F2D3B0', fs: 9 });
    s += txt(bx.toFixed(0), (by + 3).toFixed(0), c5.s.name + ' / ' + T('coccyx'), { a: 'middle', c: '#2b3550', fs: 8.5, mono: 1, w: 1 });
    s += txt(bx.toFixed(0), ((memY + backY) / 2 + 4).toFixed(0), anim.inj > 0.05 ? T('injectate in caudal space') : T('hiatus / caudal space'), { a: 'middle', c: anim.inj > 0.05 ? '#BFF5EE' : '#F1E6C2', fs: 8.5 });
    s += txt(W / 2, H - 20, T('“Frog eyes”: two cornua with the ligament between'), { a: 'middle', c: '#93A2BE', fs: 8.5 });
    s += orientTags(W, H, T('Patient’s left'), T('Patient’s right'));
    return s + '</svg>';
  }
  function insetTransverseSpine() {
    const pr = probes.sa, W = 320, foot = pr.userData.foot, depth = pr.userData.depth, sc = 270 / foot, X0 = 160, Y0 = 22, H = Math.round(Math.min(Y0 + depth * sc + 20, 300));
    const P = p => { const [a, b] = probeXY(pr, p); return [X0 + a * sc, Y0 + b * sc]; };
    const lv = st.level, i = idxOf[lv], c = chain[i], s0 = c.s, sd = sOf(lv, 'disc'), qa = at(sd, 'axis'), qc = at(sd, 'canal');
    const [cx, cy] = P(qc.p), rc = qc.rc * sc, [bx, by] = P(qa.p), bw = s0.W * sc / 2, bd = s0.D * sc / 2;
    const flexGap = anim.flex;
    let s = svgHead(T('Schematic transverse interlaminar section'), W, H) + `<defs><clipPath id="p3dclipS"><rect x="25" y="${Y0}" width="270" height="${depth * sc}"/></clipPath></defs><g clip-path="url(#p3dclipS)"><rect x="25" y="${Y0}" width="270" height="${depth * sc}" fill="#1b2233"/>`;
    s += `<rect x="${(bx - bw).toFixed(1)}" y="${(by - bd * 0.85).toFixed(1)}" width="${(2 * bw).toFixed(1)}" height="${(bd * 1.7).toFixed(1)}" rx="${(bd * 0.5).toFixed(1)}" fill="#9fc3ea" fill-opacity=".22" stroke="#9fc3ea" stroke-opacity=".6"/><ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(bw * 0.6).toFixed(1)}" ry="${(bd * 0.55).toFixed(1)}" fill="#EFE6CF" fill-opacity=".55" stroke="#bfae86" stroke-dasharray="3 2"/>`;
    // articular processes and transverse processes (adjacent arches at the interspace)
    const ax = rc * 1.25 + s0.t * sc * 0.6;
    for (const sg of [1, -1]) {
      s += `<ellipse cx="${(cx + sg * ax).toFixed(1)}" cy="${(cy - rc * 0.25).toFixed(1)}" rx="${(s0.t * sc * 0.75).toFixed(1)}" ry="${(s0.t * sc * 0.95).toFixed(1)}" fill="#EFE6CF" stroke="#bfae86"/>`;
      s += `<rect x="${(sg > 0 ? cx + ax + s0.t * sc * 0.5 : cx - ax - s0.t * sc * 0.5 - s0.W * sc * 0.38).toFixed(1)}" y="${(cy - rc * 0.05).toFixed(1)}" width="${(s0.W * sc * 0.38).toFixed(1)}" height="${(s0.t * sc * 0.75).toFixed(1)}" rx="3" fill="#EFE6CF" fill-opacity=".85" stroke="#bfae86"/>`;
    }
    // dural sac, CSF, contents
    const rs = rc * 0.82, inCord = at(sd, 'canal') && target.conus > sd;
    s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rs.toFixed(1)}" fill="#3564CC" fill-opacity=".35" stroke="#7d9dff" stroke-width="1.2"/>`;
    if (inCord) s += `<ellipse cx="${cx.toFixed(1)}" cy="${(cy + rs * 0.1).toFixed(1)}" rx="${(rs * 0.42).toFixed(1)}" ry="${(rs * 0.36).toFixed(1)}" fill="#F6C445"/>`;
    else for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283; s += `<circle cx="${(cx + Math.cos(a) * rs * 0.45).toFixed(1)}" cy="${(cy + rs * 0.25 + Math.sin(a) * rs * 0.3).toFixed(1)}" r="1.8" fill="#F6C445"/>`; }
    // posterior complex (ligamentum flavum + posterior dura) and anterior complex
    s += `<path d="M${(cx - rc * 0.9).toFixed(1)} ${(cy - rc * 0.55).toFixed(1)} Q ${cx.toFixed(1)} ${(cy - rc * 1.35).toFixed(1)} ${(cx + rc * 0.9).toFixed(1)} ${(cy - rc * 0.55).toFixed(1)}" stroke="#F1D27A" stroke-width="3" fill="none"/>`;
    s += `<line x1="${(cx - rc * 0.8).toFixed(1)}" y1="${(cy + rc * 0.9).toFixed(1)}" x2="${(cx + rc * 0.8).toFixed(1)}" y2="${(cy + rc * 0.9).toFixed(1)}" stroke="#F1D27A" stroke-width="2.4"/>`;
    s += `<line x1="25" y1="${Y0 + 0.5}" x2="295" y2="${Y0 + 0.5}" stroke="#C99A86" stroke-width="2"/></g>`;
    s += txt(cx.toFixed(0), (cy - rc * 1.45 - 4).toFixed(0), T('interlaminar gap') + (flexGap > 0.5 ? ' (' + T('flexed: wider') + ')' : ''), { a: 'middle', fs: 8.5, c: '#E6ECF7' });
    s += txt((cx + rc * 0.95).toFixed(0), (cy - rc * 0.85).toFixed(0), T('posterior complex'), { fs: 8.5, c: '#F1D27A' });
    s += txt((cx + rs + 4).toFixed(0), (cy + 2).toFixed(0), inCord ? T('cord') : T('cauda equina'), { fs: 8.5, c: '#F6C445' });
    s += txt((cx - rc * 0.85).toFixed(0), (cy + rc * 0.9 + 11).toFixed(0), T('anterior complex'), { fs: 8.5, c: '#F1D27A' });
    s += txt((cx - ax - 2).toFixed(0), (cy - rc * 0.25 - s0.t * sc - 3).toFixed(0), T('articular process'), { a: 'end', fs: 8.5 });
    s += txt((cx + ax + s0.t * sc * 0.5 + s0.W * sc * 0.2).toFixed(0), (cy + s0.t * sc + 10).toFixed(0), T('transverse process'), { a: 'middle', fs: 8.5 });
    s += txt(bx.toFixed(0), (by + 3).toFixed(0), T('vertebral body'), { a: 'middle', fs: 8.5, c: '#2b3550', w: 1 });
    s += txt(cx.toFixed(0), (cy - rs * 0.35).toFixed(0), T('CSF'), { a: 'middle', fs: 8, c: '#CFE0FF' });
    s += orientTags(W, H, T('Patient’s left'), T('Patient’s right'));
    return s + '</svg>';
  }
  function insetLongSpine() {
    const pr = probes.la, W = 320, foot = pr.userData.foot, depth = pr.userData.depth, sc = 280 / foot, X0 = 160, Y0 = 22, H = Math.round(Math.min(Y0 + depth * sc + 20, 300));
    const P = p => { const [a, b] = probeXY(pr, p); return [X0 - a * sc, Y0 + b * sc]; };
    const pth = pts => pts.map((p, i) => (i ? 'L' : 'M') + P(p).map(v => v.toFixed(1)).join(' ')).join(' ');
    let s = svgHead(T('Schematic paramedian sagittal oblique section'), W, H) + `<defs><clipPath id="p3dclipP"><rect x="20" y="${Y0}" width="280" height="${depth * sc}"/></clipPath></defs><g clip-path="url(#p3dclipP)"><rect x="20" y="${Y0}" width="280" height="${depth * sc}" fill="#1b2233"/>`;
    const list = ['T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2'];
    // canal, dura, contents
    const s0 = sOf('T11', 'top'), s1 = sOf('S2', 'mid'), roof = [], flo = [], dTop = [], dBot = [];
    for (let i = 0; i <= 40; i++) { const sl = lerp(s0, s1, i / 40), q = at(sl, 'axis'); roof.push(q.p.clone().addScaledVector(q.n, q.D / 2 + q.rc * 1.6)); flo.push(q.p.clone().addScaledVector(q.n, q.D / 2)); }
    for (let i = 0; i <= 40; i++) { const sl = lerp(s0, Math.min(s1, anim.sac), i / 40), q = at(sl, 'canal'); dTop.push(q.p.clone().addScaledVector(q.n, q.rc * 0.7)); dBot.push(q.p.clone().addScaledVector(q.n, -q.rc * 0.7)); }
    s += `<path d="${pth(dTop.concat(dBot.slice().reverse()))}Z" fill="#3564CC" fill-opacity=".38" stroke="none"/>`;
    s += `<path d="${pth(dTop)}" stroke="#F1D27A" stroke-width="2.4" fill="none"/><path d="${pth(dBot)}" stroke="#F1D27A" stroke-width="2" fill="none"/>`;
    const cord = []; for (let i = 0; i <= 20; i++) { const sl = lerp(s0, anim.conus, i / 20); cord.push(at(sl, 'canal').p); }
    const cTop = cord.map((p, i) => { const q = at(lerp(s0, anim.conus, i / 20), 'canal'); const f = Math.min(1, (anim.conus - lerp(s0, anim.conus, i / 20)) / 1.2); return p.clone().addScaledVector(q.n, q.rc * 0.32 * f); });
    const cBot = cord.map((p, i) => { const q = at(lerp(s0, anim.conus, i / 20), 'canal'); const f = Math.min(1, (anim.conus - lerp(s0, anim.conus, i / 20)) / 1.2); return p.clone().addScaledVector(q.n, -q.rc * 0.32 * f); });
    s += `<path d="${pth(cTop.concat(cBot.slice().reverse()))}Z" fill="#F6C445"/>`;
    for (let j = -2; j <= 2; j++) { const pts = []; for (let i = 0; i <= 16; i++) { const sl = lerp(anim.conus - 0.3, anim.sac - 0.2, i / 16), q = at(sl, 'canal'); pts.push(q.p.clone().addScaledVector(q.n, q.rc * 0.12 * j)); } s += `<path d="${pth(pts)}" stroke="#F6C445" stroke-width="1" fill="none" opacity=".85"/>`; }
    // laminae: sawtooth; bodies
    for (const nm of list) {
      const c = chain[idxOf[nm]]; if (!c) continue; const sv = c.s, hh = sv.type === 'S' ? sv.h * 0.45 : sv.h * 0.36, r0 = sv.D / 2 + sv.rc * 1.6, r1 = r0 + sv.t * 1.1;
      const q = [c.center.clone().addScaledVector(c.u, hh).addScaledVector(c.n, r0), c.center.clone().addScaledVector(c.u, -hh).addScaledVector(c.n, r0 + sv.t * 0.9), c.center.clone().addScaledVector(c.u, -hh).addScaledVector(c.n, r1 + sv.t * 0.9), c.center.clone().addScaledVector(c.u, hh).addScaledVector(c.n, r1)];
      s += `<path d="${pth(q)}Z" fill="#EFE6CF" stroke="#bfae86"/>`;
      const eh = sv.h / 2, bq = [c.center.clone().addScaledVector(c.u, eh).addScaledVector(c.n, sv.D / 2), c.center.clone().addScaledVector(c.u, -eh).addScaledVector(c.n, sv.D / 2), c.center.clone().addScaledVector(c.u, -eh).addScaledVector(c.n, -sv.D / 2), c.center.clone().addScaledVector(c.u, eh).addScaledVector(c.n, -sv.D / 2)];
      s += `<path d="${pth(bq)}Z" fill="#9fc3ea" fill-opacity=".22" stroke="#9fc3ea" stroke-opacity=".6"/>`;
      const [lx, ly] = P(c.center); s += txt(lx.toFixed(0), (ly + 3).toFixed(0), nm, { a: 'middle', fs: 8.5, mono: 1, c: '#C9D4E8' });
    }
    s += `<line x1="20" y1="${Y0 + 0.5}" x2="300" y2="${Y0 + 0.5}" stroke="#C99A86" stroke-width="2"/></g>`;
    const [kx, ky] = P(at(anim.conus, 'canal').p); s += `<circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="3" fill="#FFB020"/>` + txt(clamp(kx, 40, 280).toFixed(0), (ky + 14).toFixed(0), T('conus') + ' ' + lvName(target.conus), { a: 'middle', fs: 8.5, c: '#FFE2A8' });
    const l3 = chain[idxOf.L3], [wx, wy] = P(l3.bottom.clone().addScaledVector(l3.n, l3.s.D / 2 + l3.s.rc * 2.2));
    s += txt(clamp(wx, 40, 280).toFixed(0), (wy - 8).toFixed(0), T('interlaminar window') + (anim.flex > 0.5 ? ' (' + T('wider, flexed') + ')' : ''), { a: 'middle', fs: 8.5, c: '#E6ECF7' });
    s += txt(28, Y0 + depth * sc - 6, T('laminae: “sawtooth”; posterior and anterior complex in yellow'), { fs: 8, c: '#93A2BE' });
    s += orientTags(W, H, T('Cephalad'), T('Caudad'));
    return s + '</svg>';
  }

  /* ---------- side cards ---------- */
  function sw(c, a) { return `<span class="p3d-sw" style="background:${c};opacity:${a || 1}"></span>`; }
  function refs(list) { return '<span class="p3d-ref">' + list.map(r => REF[r] || r).join('; ') + '</span>'; }
  function renderSide() {
    // inset
    if (st.probe !== 'off' && st.inset) {
      const ttl = { p1: T('Position 1 · transverse over the cornua'), p2: T('Position 2 · longitudinal over the ligament'), sa: SCN === 'spine' ? T('Short axis · transverse interlaminar at') + ' ' + st.level + '/' + defs[idxOf[st.level] + 1].name : '', la: T('Long axis · paramedian sagittal oblique') }[st.probe];
      insetCard.innerHTML = `<h4>${esc(ttl)}</h4>${insetSVG()}<p class="p3d-note">${esc(T('Original schematic of what the magenta plane cuts. Not an ultrasound image.'))}${SCN === 'spine' ? ' ' + esc(T('In infants the posterior elements are largely cartilage, so the acoustic window is wide')) + ' (' + REF.deeg + ').' : ' ' + esc(T('Probe positions as taught in')) + ' ' + REF.rauk + '.'}</p>`;
      insetCard.classList.remove('p3d-hide');
    } else insetCard.classList.add('p3d-hide');
    // patient position (sacrum)
    if (SCN === 'sacrum' && st.pos) {
      posCard.innerHTML = `<h4>${esc(T('Patient position'))}</h4><svg class="p3d-pos" viewBox="0 0 280 120" role="img" aria-label="${esc(T('Stylised silhouette of a child lying on the left side with hips and knees flexed'))}"><rect width="280" height="120" fill="#141824"/><line x1="10" y1="100" x2="270" y2="100" stroke="#3a4560" stroke-width="2"/>
        <g fill="#2E3C5E" stroke="#8FA3C8" stroke-width="1.4"><circle cx="58" cy="62" r="20"/><path d="M76 70 Q 98 50 140 56 Q 170 60 178 74 Q 182 92 160 98 L 96 98 Q 78 92 76 70Z"/><path d="M170 66 Q 206 54 214 70 Q 220 84 200 90 L 176 92Z"/><path d="M200 86 Q 186 96 160 98 L 158 92 Q 180 88 196 80Z"/><path d="M196 70 Q 222 66 232 80 L 226 96 Q 214 90 206 84Z"/></g>
        <circle cx="172" cy="70" r="4" fill="none" stroke="#FFB020" stroke-width="2"/><path d="M196 46 L 176 66" stroke="#E8EDF3" stroke-width="2"/>
        ${txt(140, 16, T('Left lateral, hips and knees flexed'), { a: 'middle', fs: 10, c: '#E6ECF7' })}${txt(140, 114, T('Stylised silhouette, not anatomy'), { a: 'middle', fs: 9, c: '#93A2BE' })}${txt(186, 40, T('needle at hiatus'), { fs: 8.5, c: '#FFD38A' })}${txt(40, 94, T('head'), { fs: 8.5, c: '#93A2BE' })}</svg>`;
      posCard.classList.remove('p3d-hide');
    } else posCard.classList.add('p3d-hide');
    // legend
    let L = `<h4>${esc(T('Key and sources'))} · ${esc(A.short)}</h4><ul>`;
    if (SCN === 'sacrum') {
      L += `<li>${sw(COL.bone)}<b>${esc(T('Ossification centres'))}</b> ${sw(COL.cart, 0.6)}<b>${esc(T('Cartilage'))}</b>. ${esc(T('Segments joined by cartilage; coccyx cartilaginous until about 2 years.'))} ${refs(['broome', 'meylani'])}</li>`;
      L += `<li>${sw(COL.membrane)}<b>${esc(T('Sacrococcygeal ligament'))}</b> ${esc(T('over the hiatus, between the cornua. Thickness illustrative.'))}</li>`;
      L += `<li>${sw(COL.dura, 0.6)}<b>${esc(T('Dural sac ends'))}:</b> ${esc(A.sacTxt)} ${refs(A.sacRef)}</li>`;
      L += `<li><b>${esc(T('Sac to hiatus or ligament'))}:</b> ${esc(A.distTxt)} ${refs(A.distRef)}</li>`;
      L += `<li><b>${esc(T('Needle'))}:</b> ${esc(T('about 45° to the skin to pierce the ligament, then flatten to 20–30° and advance a little further (about 5 mm)'))} ${refs(['rauk'])}. ${esc(T('An ultrasound study calculated a median optimal angle of 21° (10–38°).'))} ${refs(['park'])}</li>`;
      L += `<li>${sw(COL.inj)}<b>${esc(T('Injectate'))} ${st.volume} mL/kg</b> (${esc(T('Armitage target'))}: ${esc(VOL[st.volume].txt)}). ${esc(T('Drawn spread is illustrative; volume predicts cranial spread poorly.'))} ${refs(['brenner', 'thomas', 'lundblad'])}</li>`;
      L += `<li>${sw(COL.plane, 0.6)}<b>${esc(T('Probe positions'))}:</b> ${esc(T('1 transverse over the cornua; 2 longitudinal over the ligament.'))} ${refs(['rauk'])}</li>`;
      L += `<li class="p3d-note">${esc(T('Not drawn: epidural veins and fat detail (no paediatric source). Filum course illustrative.'))}</li>`;
    } else {
      L += `<li>${sw(COL.mark)}<b>${esc(T('Conus'))}:</b> ${esc(A.conusTxt)} ${refs(A.conusRef)}</li>`;
      L += `<li>${sw('#8FB0FF')}<b>${esc(T('Dural sac ends'))}:</b> ${esc(A.sacTxt)} ${refs(A.sacRef)}</li>`;
      L += `<li>${sw(COL.icl)}<b>${esc(T('Intercristal line'))}:</b> ${esc(A.iclTxt)} ${refs(A.iclRef)}</li>`;
      L += `<li><b>${esc(T('Flexion'))}:</b> ${esc(T('opens the interspinous and interlaminar gaps'))} ${refs(['abo', 'oncel'])}; ${esc(T('the dural sac moves cephalad (amount not drawn)'))} ${refs(['koo'])}.</li>`;
      L += `<li>${sw(COL.bone)}${esc(T('ossification centres'))} ${sw(COL.cart, 0.6)}${esc(T('cartilage'))}. ${esc(T('Arch fusion timing, curvature and the iliac wing outline are illustrative.'))}</li>`;
      L += `<li class="p3d-note">${esc(T('Adult values (conus L1, sac S2, intercristal line L4 or L3/L4) are not drawn.'))}</li>`;
    }
    legCard.innerHTML = L + '</ul>';
    cap.innerHTML = `<b>${esc(T('Original schematic 3D model built from published paediatric measurements; proportions illustrative; not a scan, not to scale.'))}</b> ${esc(T('Age shown'))}: ${esc(A.label)}.`;
    // status line
    if (SCN === 'sacrum') {
      const m = { idle: T('Needle outside the skin, aimed at the hiatus at about 45°'), near: T('Tip on the sacrococcygeal ligament'), pierce: T('Through the ligament; flattened to 20–30°, tip just inside the canal'), block: T('Injection: spread cephalad in the caudal space') + ' (' + st.volume + ' mL/kg, ' + T('illustrative') + ')', hazard: T('Too far: tip approaching the dural sac') }[st.state];
      status.textContent = m; status.style.borderColor = st.state === 'hazard' ? '#E5484D' : 'rgba(255,255,255,.12)'; status.classList.toggle('p3d-hide', !st.needle);
    } else { status.textContent = (st.flex ? T('Flexed') : T('Neutral')) + ' · ' + A.short; }
  }

  /* ---------- toolbar ---------- */
  const btns = [];
  function grp(label) { const g = h('div', 'p3d-grp'); if (label) g.appendChild(h('span', null, esc(label))); bar.appendChild(g); return g; }
  function btn(g, text, on, isOn, cls) { const b = h('button', 'p3d-btn' + (cls ? ' ' + cls : ''), esc(text)); b.type = 'button'; b.addEventListener('click', on); g.appendChild(b); btns.push([b, isOn]); return b; }
  function buildBar() {
    bar.innerHTML = ''; btns.length = 0;
    const gv = grp(T('View')); [['back', T('Back')], ['oblique', T('Oblique')], ['side', T('Side')], ['section', T('Midline section')]].forEach(([v, t]) => btn(gv, t, () => setView(v), () => st.view === v));
    if (opts.ageSwitch !== false) { const ga = grp(T('Age')); Object.keys(AGES).forEach(a => btn(ga, AGES[a].short, () => api.setAge(a), () => st.age === a)); }
    const gs = grp(T('Show'));
    btn(gs, T('Labels'), () => setToggle('labels', !st.labels), () => st.labels);
    btn(gs, T('All labels'), () => setLabels(st.labelMode === 'all' ? 'key' : 'all'), () => st.labels && st.labelMode === 'all');
    btn(gs, T('Skin'), () => setToggle('skin', !st.skin), () => st.skin);
    btn(gs, T('Dura'), () => setToggle('dura', !st.dura), () => st.dura);
    if (SCN === 'sacrum') { btn(gs, T('Needle'), () => setToggle('needle', !st.needle), () => st.needle); btn(gs, T('Position'), () => setToggle('pos', !st.pos), () => st.pos); }
    else btn(gs, T('Flexed'), () => api.setFlex(!st.flex), () => st.flex);
    const gp = grp(T('Probe'));
    const pl = SCN === 'sacrum' ? [['off', T('Off')], ['p1', T('Position 1')], ['p2', T('Position 2')]] : [['off', T('Off')], ['sa', T('Short axis')], ['la', T('Long axis')]];
    pl.forEach(([p, t]) => btn(gp, t, () => api.setProbe(p), () => st.probe === p));
    if (SCN === 'spine') { const sel = h('select', 'p3d-sel'); sel.setAttribute('aria-label', T('Level for the short-axis view')); ['L2', 'L3', 'L4'].forEach(l => { const o = h('option', null, l + '/' + defs[idxOf[l] + 1].name); o.value = l; sel.appendChild(o); }); sel.value = st.level; sel.addEventListener('change', () => { st.level = sel.value; placeProbes(); dirty = true; renderSide(); }); gp.appendChild(sel); }
    if (SCN === 'sacrum') {
      const gn = grp(T('Needle')); [['idle', T('Aim 45°')], ['near', T('On ligament')], ['pierce', T('Pierce, flatten')], ['block', T('Inject')], ['hazard', T('Too far')]].forEach(([s, t]) => btn(gn, t, () => api.setState(s), () => st.state === s, s === 'hazard' ? 'p3d-warn' : ''));
      const gq = grp(T('Volume')); [0.5, 1.0, 1.25].forEach(v => btn(gq, v + ' mL/kg', () => api.setVolume(v), () => st.volume === v));
    }
  }
  function refreshUI() { btns.forEach(([b, f]) => b.setAttribute('aria-pressed', f() ? 'true' : 'false')); }

  function applyToggles() {
    if (!world) return;
    if (dyn.skin) dyn.skin.visible = st.skin;
    ['sac', 'cord', 'cauda', 'filum', 'band'].forEach(n => { if (dyn[n]) dyn[n].visible = st.dura; });
    if (markers.conus) { markers.conus.visible = st.dura; markers.sac.visible = st.dura; }
    if (markers.dim) markers.dim.visible = st.dura;
    if (needle) { const v = SCN === 'sacrum' && st.needle; needle.visible = v; angleArc.visible = v; if (dyn.inj) dyn.inj.visible = v || st.state === 'block'; }
    for (const k in probes) probes[k].visible = st.probe === k;
    dirty = true;
  }
  function setToggle(name, on) { st[name] = !!on; applyToggles(); refreshUI(); renderSide(); }
  function setLabels(mode) { if (mode === 'off' || mode === false) st.labels = false; else { st.labels = true; st.labelMode = mode === 'all' ? 'all' : 'key'; } dirty = true; refreshUI(); }
  // tap (not drag) on the model: briefly show the nearest secondary label
  { let down = null; const cv = renderer.domElement;
    cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !st.labels || st.labelMode === 'all') { down = null; return; } down = null;
      const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null, bd = 56;
      for (const L of LAB) { if (L.key || !L.show() || (L.grp && !grpVisible(L.grp))) continue; const p = L.fn(); if (!p) continue; const q = p.clone().project(cam); const x = (q.x * 0.5 + 0.5) * r.width, y = (-q.y * 0.5 + 0.5) * r.height, d = Math.hypot(x - mx, y - my); if (d < bd) { bd = d; best = L; } }
      if (best) { best.peek = performance.now() + 6000; dirty = true; setTimeout(() => { dirty = true; }, 6100); }
    }); }

  /* ---------- render loop, visibility, resize ---------- */
  let dirty = true, raf = 0, visible = true, last = performance.now(), sideDirty = true;
  function step(dt) {
    let moving = false; const rate = reduce ? 1 : 1 - Math.exp(-dt * 6);
    for (const k of ['flex', 'conus', 'sac', 'icl', 'inj', 'hazard']) { const d = target[k] - anim[k]; if (Math.abs(d) > 1e-4) { anim[k] += d * (k === 'inj' ? (reduce ? 1 : 1 - Math.exp(-dt * 1.6)) : rate); moving = true; } else anim[k] = target[k]; }
    if (needle && (anim.tip.distanceToSquared(target.tip) > 1e-6 || anim.dir.distanceToSquared(target.dir) > 1e-8)) { anim.tip.lerp(target.tip, reduce ? 1 : 1 - Math.exp(-dt * 4)); anim.dir.lerp(target.dir, reduce ? 1 : 1 - Math.exp(-dt * 4)).normalize(); moving = true; }
    if (camTw) { camTw.t = Math.min(1, camTw.t + dt / 0.7); const e = smooth(0, 1, camTw.t); cam.position.lerpVectors(camTw.p0, camTw.p1, e); controls.target.lerpVectors(camTw.t0, camTw.t1, e); if (camTw.t >= 1) camTw = null; moving = true; }
    return moving;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const moved = step(dt);
    if (moved) { layout(); sideDirty = true; }
    const cm = controls.update();
    if (dirty || moved || cm) { renderer.render(scene, cam); placeLabels(); drawOrient(); dirty = false; }
    if (sideDirty && (!moved || (now % 200) < 20)) { renderSide(); sideDirty = false; }
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); visible ? start() : stop(); }, { rootMargin: '120px' }) : null;
  if (io) io.observe(root);
  function resize() {
    const w = stage.clientWidth || 600, hh = stage.clientHeight || 450;
    root.classList.toggle('p3d-narrow', root.clientWidth < 760);
    renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); LAB.forEach(L => L.w = 0); dirty = true;
    if (world && Math.abs(cam.aspect - fitAspect) / fitAspect > 0.05) fitCamera(); // re-frame when the panel shape changes
  }
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { resize(); }) : null; if (ro) ro.observe(root); else window.addEventListener('resize', resize);
  controls.addEventListener('change', () => { dirty = true; });

  /* ---------- geometry self-check (lab use): clearance from bone in mm, negative = inside bone ---------- */
  function qaCheck() {
    world.updateMatrixWorld(true); const tmp = new V3();
    const boneD = pw => { let d = 1e9; for (const g of vgroups) { const e = g.userData.solid; if (!e) continue; tmp.copy(pw); g.worldToLocal(tmp); d = Math.min(d, e.F(tmp.x, tmp.y, tmp.z)); } return +d.toFixed(2); };
    const out = { scene: SCN, age: st.age };
    { let m = 1e9; const s0 = 0.05, s1 = SCN === 'spine' ? anim.sac : anim.sac, fx = SCN === 'spine' ? [0.82, 0.74] : [0.78, 0.62];
      let wh = ''; for (let i = 0; i <= 60; i++) { const sl = lerp(s0, s1 - 0.15, i / 60), q = at(sl, 'canal'); for (const [ox, on] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7]]) { const pp = q.p.clone().add(new V3(ox * q.rc * fx[0], 0, 0)).addScaledVector(q.n, on * q.rc * fx[1]), d = boneD(pp); if (d < m) { m = d; wh = lvName(sl) + ' ' + ox + ',' + on; } } }
      out.sacTubeMinClear = +m.toFixed(2); out.sacTubeWhere = wh; }
    out.sacEnd = boneD(at(anim.sac, 'canal').p); if (SCN === 'spine') out.conus = boneD(at(anim.conus, 'canal').p);
    if (SCN === 'sacrum') {
      { let m = 1e9, wh = ''; const s0 = sOf('S1', 'top') - 0.3, s1 = sOf('S5', 'bottom'); for (let i = 0; i <= 50; i++) { const sl = lerp(s0, s1, i / 50), q = at(sl, 'canal'); for (const [ox, on] of [[fatRX(sl), 0], [-fatRX(sl), 0], [0, 0.72], [0, -0.72]]) { const d = boneD(q.p.clone().add(new V3(ox * q.rc, 0, 0)).addScaledVector(q.n, on * q.rc)); if (d < m) { m = d; wh = lvName(sl) + ' ' + ox + ',' + on; } } } out.caudalSpaceMinClear = +m.toFixed(2); out.caudalWhere = wh; }
      out.needle = {}; for (const stt of ['idle', 'near', 'pierce', 'block', 'hazard']) { const ps = needlePose(stt); let m = 1e9; const n = 80, L = ps.tip.distanceTo(ps.entry) + 4 * A.k;
        for (let i = 0; i <= n; i++) m = Math.min(m, boneD(ps.tip.clone().addScaledVector(ps.dir, -L * i / n))); out.needle[stt] = { pathMinClear: +m.toFixed(2), tip: boneD(ps.tip) }; }
    }
    out.buildMs = Math.round(v3ms); out.tris = vgroups.reduce((a, g) => a + (g.userData.solid ? g.userData.solid.tris : 0), 0);
    return out;
  }

  /* ---------- API ---------- */
  const api = {
    setState(s) {
      if (!['idle', 'near', 'pierce', 'block', 'hazard'].includes(s)) return; st.state = s;
      if (SCN === 'sacrum') { if (s !== 'idle' && !st.needle) setToggle('needle', true); target.inj = s === 'block' ? 1 : 0; if (s !== 'block') anim.inj = Math.min(anim.inj, target.inj); layoutNeedle(); }
      applyToggles(); refreshUI(); sideDirty = true; dirty = true;
    },
    setAge(a) {
      if (!AGES[a] || a === st.age && world) return; const prev = { conus: anim.conus, sac: anim.sac, icl: anim.icl, names: defs.map(d => d.name) };
      st.age = a; const keepView = st.view; build();
      // animate the levels from the previous age's level positions (same level names, new geometry)
      if (!reduce && prev.names.length) { anim.conus = prev.conus; anim.sac = prev.sac; anim.icl = prev.icl; }
      st.view = keepView; layout(); setView(st.view, true); anim.tip.set(0, 0, 0); layoutNeedle(); makeLabels(); refreshUI(); sideDirty = true;
    },
    setView(v) { setView(v); },
    setVolume(v) { v = +v; const keys = [0.5, 1.0, 1.25]; st.volume = keys.reduce((b, x) => Math.abs(x - v) < Math.abs(b - v) ? x : b, 1.0); if (st.state === 'block') { anim.inj = Math.min(anim.inj, 0.35); target.inj = 1; } refreshUI(); sideDirty = true; dirty = true; },
    setProbe(p) { const ok = SCN === 'sacrum' ? ['off', 'p1', 'p2'] : ['off', 'sa', 'la']; if (!ok.includes(p)) p = 'off'; st.probe = p; placeProbes(); applyToggles(); refreshUI(); sideDirty = true; },
    setFlex(on) { if (SCN !== 'spine') return; st.flex = !!on; target.flex = st.flex ? 1 : 0; target.icl = sOf(...(st.flex && A.iclFlex ? A.iclFlex : A.icl)); refreshUI(); sideDirty = true; dirty = true; },
    setToggle(n, on) { if (n in st) setToggle(n, on); },
    setLabels(m) { setLabels(m); },
    getInfo() { return { scene: SCN, labels: st.labels ? st.labelMode : 'off', age: st.age, ageLabel: A.label, state: st.state, view: st.view, probe: st.probe, volume: st.volume, flex: st.flex, conus: SCN === 'spine' ? lvName(target.conus) : null, sac: lvName(target.sac), icl: SCN === 'spine' ? lvName(target.icl) : null, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, buildMs: Math.round(v3ms) }; },
    _qa() { return qaCheck(); },
    dispose() {
      stop(); if (io) io.disconnect(); if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      controls.dispose(); disposeWorld(); bin.geo.forEach(g => g.dispose()); bin.mat.forEach(m => m.dispose()); renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss();
      el.innerHTML = '';
    }
  };

  /* ---------- go ---------- */
  build(); buildBar(); makeLabels(); resize(); fitCamera();
  if (SCN === 'sacrum') api.setState(st.state);
  if (st.probe !== 'off') api.setProbe(st.probe);
  applyToggles(); refreshUI(); renderSide(); start();
  return api;
}
if (typeof window !== 'undefined') window.NORA_PAED3D = mountPaed3D;
export default mountPaed3D;
