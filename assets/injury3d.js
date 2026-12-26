/* NORA² nerve injury: the grades of injury in one fascicle (three.js). Own work for NORA².
   One opened fascicle, lying left (towards the spinal cord) to right (towards the muscle or skin). The epineurium and perineurium are
   cut lengthwise and their near halves removed, so that the fibres lie in view; each fibre is an axon in myelin inside its own tube.
   The grade buttons redraw the same specimen as Sunderland grades I to V (Seddon's three types above them).
   What is drawn follows the published descriptions gathered in docs/nora2-ai/foundations/ni-facts.md and ni-drawing-sheet.md.
   Illustrative schematic, constructed from published descriptions, not a real specimen; nothing is traced or copied from any picture.
   No needle, no patient, no recovery times. opts.refs maps each source key to the page's own reference number. */
import * as THREE from './vendor/three.module.min.js';
import { fibCanvas, fatCanvas } from './nervekit.js';

const TAU = Math.PI * 2, FONT = '"Plus Jakarta Sans","Segoe UI",Helvetica,Arial,sans-serif', MONO = '"DM Mono",ui-monospace,Menlo,monospace';
export const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise1 = (x, seed) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i + seed * 57.3) * (1 - u) + hash(i + 1 + seed * 57.3) * u; };

/* ------------------------------------------------ the specimen ------------------------------------------------ */
/* Units are arbitrary (the drawing is a schematic, not to scale). x runs along the nerve, y is up, z is towards the viewer. */
export const DIM = { L: 50, RP: 13.05, RPt: 0.7, REo: 18.6, ra: 0.62, rm: 1.5, rt: 2.0, IL: 12.5, A0: Math.PI - 0.32, A1: TAU + 0.32 };
/* the fibres left in the opened fascicle: three rows of a hexagonal packing (the rows nearer the viewer went with the near half) */
export const FIBRES = (() => { const out = [], rows = [[0, [-8.8, -4.4, 0, 4.4, 8.8]], [-3.81, [-6.6, -2.2, 2.2, 6.6]], [-7.62, [-4.4, 0, 4.4]]]; let i = 0;
  for (const [z, ys] of rows) for (const y of ys) { out.push({ i, y0: y, z0: z, ph: hash(i + 3) * DIM.IL, wa: 0.16 + 0.2 * hash(i + 9), wl: 30 + 22 * hash(i + 17), wp: hash(i + 23) * TAU, wq: hash(i + 31) * TAU }); i++; } return out; })();
/* all 19 profiles of the whole fascicle, for the painted cross-sections */
export const SECTION = (() => { const out = []; for (const [z, ys] of [[0, [-8.8, -4.4, 0, 4.4, 8.8]], [-3.81, [-6.6, -2.2, 2.2, 6.6]], [3.81, [-6.6, -2.2, 2.2, 6.6]], [-7.62, [-4.4, 0, 4.4]], [7.62, [-4.4, 0, 4.4]]]) for (const y of ys) out.push([y, z]); return out; })();
export const pathOf = f => x => [f.y0 + f.wa * Math.sin(x / f.wl * TAU + f.wp), f.z0 + f.wa * 0.8 * Math.sin(x / (f.wl * 1.3) * TAU + f.wq)];
export const nodeD = (f, x) => { const u = (((x - f.ph) % DIM.IL) + DIM.IL) % DIM.IL; return Math.min(u, DIM.IL - u); };
/* grade I: which fibres lose myelin at the lesion. 0 bare, 1 thin, 2 untouched. Which fibres, and how long a stretch, are constructed. */
export const G1KIND = [2, 1, 0, 2, 0, 1, 0, 2, 1, 2, 0, 1];
/* half-width of the lesion for each grade */
export const HALF = { 0: 0, 1: 8, 2: 1.3, 3: 6, 4: 9, 5: 9 };
/* one broken piece after another along x: each has its own length and girth, blunt ends, and an uneven surface */
const bead = (x, per, hMin, hVar, seed, th = 0) => { const n = Math.round(x / per), c = n * per + (hash(n * 3.1 + seed) - 0.5) * per * 0.3, h = hMin + hVar * hash(n * 5.7 + seed), t = (x - c) / h; if (t * t >= 1) return 0; return Math.pow(1 - t * t, 0.3) * (0.72 + 0.3 * hash(n * 9.1 + seed)) * (0.9 + 0.2 * noise1(th * 1.6 + x * 0.9 + n * 3, seed)); };

/* radius of each layer of one fibre along x, for a grade. 0 = nothing there. */
export function layerFns(g, f) {
  const D = DIM, i = f.i, base = D.ra * 1.1;
  const inod = x => { const d = nodeD(f, x); return d < 0.3 ? 0 : ss(0.3, 1.25, d); };
  const healthy = x => { const k = inod(x); return k <= 0 ? 0 : base + (D.rm - base) * k; };
  if (g === 0) return { axon: () => D.ra, myelin: healthy, tube: () => D.rt, up: D.L, down: -D.L };
  if (g === 1) { const kind = G1KIND[i], Wf = HALF[1] - 2.2 * hash(i + 41), off = (hash(i + 47) - 0.5) * 3;
    return { axon: () => D.ra, tube: () => D.rt, kind, from: off - Wf, to: off + Wf, up: D.L, down: -D.L,
      myelin: x => { const h = healthy(x); if (kind === 2 || h <= 0) return h; const e = ss(Wf - 1.6, Wf, Math.abs(x - off)); if (kind === 0) return e <= 0.02 ? 0 : base + (h - base) * e; return base + (h - base) * (0.3 + 0.7 * e); } }; }
  /* grades II to V: the axon is broken. up = where the upper part ends, down = where the lower part begins */
  const j = hash(i + 51), up = g === 2 ? -1.3 : g === 3 ? -5.2 - 1.4 * j : g === 4 ? -8.2 - 1.6 * j : -14.5 - 3 * j, down = g === 2 ? 1.3 : g === 3 ? 5.2 + 1.4 * hash(i + 61) : g === 4 ? 8.2 + 1.6 * hash(i + 61) : 9.3;
  const lastNode = f.ph + Math.floor((up - 0.6 - f.ph) / D.IL) * D.IL;   /* the first node above the lesion */
  const tubeGap = g === 2 ? 0 : 1;
  return { up, down, lastNode,
    axon: x => (x <= up ? D.ra * (1 + 0.6 * Math.exp(-Math.pow((x - up + 0.95) / 0.8, 2))) * ss(0, 0.3, up - x + 0.05) : x < down ? 0 : D.ra * 1.15 * bead(x - down, 3.4, 0.5, 0.8, i * 7.3)),
    myelin: (x, th) => (x < lastNode ? healthy(x) : x < up - 0.2 ? D.rm * 1.1 * bead(x - lastNode, 5.4, 1.5, 1.0, i * 3.3 + 1, th) * ss(0, 0.6, up - 0.2 - x) : x < down + 0.4 ? 0 : D.rm * 1.12 * bead(x - down, 5.6, 1.5, 1.15, i * 3.3, th)),
    tube: (x, th) => { if (!tubeGap) return D.rt; const rag = 1.3 * (noise1(th * 1.9 + i * 11, 3) - 0.5); return x > up - 0.5 + rag && x < down + 0.5 + rag ? 0 : D.rt; } };
}
/* the sheaths. Each returns a radius along x (0 = absent). th lets a torn edge be ragged. */
export function sheathFns(g) {
  const D = DIM, bulge = x => (g === 4 ? 1 + 0.2 * Math.exp(-Math.pow(x / 11, 2)) : 1), rag = (th, s) => 1.6 * (noise1(th * 2.3, s) - 0.5);
  const BX = -13, BH = 12.4, swell = x => 1 + 0.17 * ss(-27, BX, x);   /* grade V: the upper stump widens gently, then ends in a rounded dome */
  const epiO = x => { if (g !== 5) return D.REo * bulge(x); if (x <= BX) return D.REo * swell(x); if (x < BX + BH) return D.REo * 1.17 * Math.pow(Math.max(0, 1 - Math.pow((x - BX) / BH, 2)), 0.5); return x < 9 ? 0 : D.REo; };
  const epiI = x => { const o = epiO(x); if (o <= 0) return 0; if (g === 5 && x < 9) return Math.max(0, o - 5.1 * swell(Math.min(x, BX))); return (D.RP + D.RPt / 2 + 0.1) * bulge(x); };
  const peri = (x, th) => { if (g === 4) return Math.abs(x) < 7.6 + rag(th, 5) ? 0 : D.RP; if (g === 5) return x > -15 + rag(th, 7) && x < 9 ? 0 : D.RP; return D.RP; };
  /* a swelling is never a perfect curve: its outer surface is made slightly uneven */
  const amp = x => (g === 4 ? 0.09 * Math.exp(-Math.pow(x / 11, 2)) : g === 5 && x < 9 ? 0.08 * ss(-27, BX, x) : 0), epiOL = (x, th) => epiO(x) * (1 + amp(x) * (noise1(x * 0.33 + th * 1.7, 9) - 0.5));
  return { epiO, epiOL, epiI, peri, bulge };
}

/* ------------------------------------------------ the record: grades, captions, labels ------------------------------------------------ */
/* Captions and labels follow the drawing sheet. `c` lists the source keys; the page turns them into its own reference numbers. */
export const GRADES = [
  { g: 0, chip: 'Healthy', head: 'A healthy nerve', seddon: '', c: ['r1', 'r5', 'r6'],
    cap: 'Each axon lies in its own tube inside a fascicle, and the whole nerve has an outer sheath.',
    labels: ['Axon', 'Myelin', 'Endoneurial tube', 'Perineurium', 'Epineurium'], trans: ['At this level', 'Further down'] },
  { g: 1, chip: 'I', head: 'Grade I', seddon: 'Neurapraxia', c: ['r1', 'r2', 'r5', 'r7'],
    cap: 'Myelin is damaged at one place, so signals stop there. The axon and all the sheaths stay intact.',
    labels: ['Myelin damaged here', 'Axon intact', 'All sheaths intact', 'Signal blocked here', 'Still conducts if stimulated below the lesion'], trans: ['At the lesion', 'Below the lesion'] },
  { g: 2, chip: 'II', head: 'Grade II', seddon: 'Axonotmesis', c: ['r5', 'r6', 'r8'],
    cap: 'The axons break, but each tube stays, so a regrowing axon can find its old path.',
    labels: ['Axon broken', 'Tube intact', 'Breakdown below the lesion', 'Sheaths intact'], trans: ['At the lesion', 'Below the lesion'] },
  { g: 3, chip: 'III', head: 'Grade III', seddon: 'Axonotmesis', c: ['r5', 'r6'],
    cap: 'The tubes inside the fascicle are broken and scar forms, so regrowing axons may take the wrong path.',
    labels: ['Tubes broken', 'Scar inside the fascicle', 'Perineurium intact', 'Wrong path possible'], trans: ['At the lesion', 'Below the lesion'] },
  { g: 4, chip: 'IV', head: 'Grade IV', seddon: 'Axonotmesis', c: ['r5', 'r6'],
    cap: 'Only the outer sheath holds the nerve together. Inside, scar and tangled sprouts form a swelling.',
    labels: ['Only the outer sheath intact', 'Fascicle broken', 'Neuroma in continuity', 'Tangled sprouts'], trans: ['At the lesion', 'Below the lesion'] },
  { g: 5, chip: 'V', head: 'Grade V', seddon: 'Neurotmesis', c: ['r1', 'r2', 'r6', 'r11'],
    cap: 'The nerve is cut through. The two ends are separate, and a swelling forms on the upper end.',
    labels: ['Nerve fully divided', 'Gap', 'End-bulb neuroma', 'Breakdown in the lower stump'], trans: ['Upper stump', 'Lower stump'] }
];
/* what each of the 19 profiles looks like in a painted cross-section: 'ok', 'thin', 'bare', 'empty' (tube, no axon), 'debris' */
export function sectionState(g, where, k) {
  if (g === 0 || where === 'above') return 'ok';
  if (g === 1) return where === 'lesion' ? ['ok', 'thin', 'bare'][[2, 1, 0][G1KIND[k % 12]]] : 'ok';
  if (where === 'below') return 'debris';
  return g === 2 ? 'empty' : 'scar';
}

/* ------------------------------------------------ geometry helpers ------------------------------------------------ */
export function sweep(path, rFn, x0, x1, dx, nT, o = {}) {
  const m = Math.max(1, Math.round((x1 - x0) / dx)), closed = o.a0 == null, a0 = closed ? 0 : o.a0, a1 = closed ? TAU : o.a1, W = nT + 1, cnt = W * (m + 1);
  const P = new Float32Array(cnt * 3), U = new Float32Array(cnt * 2), Rr = new Float32Array(cnt), idx = [], ru = o.ru || 1, tv = o.tv || 10;
  for (let k = 0; k <= m; k++) { const x = x0 + (x1 - x0) * k / m, c = path(x); for (let j = 0; j <= nT; j++) { const th = a0 + (a1 - a0) * j / nT, r = rFn(x, th), i = k * W + j, rr = Math.max(r, 0); P[i * 3] = x; P[i * 3 + 1] = c[0] + rr * Math.cos(th); P[i * 3 + 2] = c[1] + rr * Math.sin(th); Rr[i] = r; U[i * 2] = j / nT * ru; U[i * 2 + 1] = x / tv; } }
  for (let k = 0; k < m; k++) for (let j = 0; j < nT; j++) { const a = k * W + j, b = a + 1, c = a + W, d = c + 1; if (Rr[a] <= 0 || Rr[b] <= 0 || Rr[c] <= 0 || Rr[d] <= 0) continue; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (closed) { const N = g.attributes.normal; for (let k = 0; k <= m; k++) { const a = k * W, b = a + nT, nx = N.getX(a) + N.getX(b), ny = N.getY(a) + N.getY(b), nz = N.getZ(a) + N.getZ(b), l = Math.hypot(nx, ny, nz) || 1; N.setXYZ(a, nx / l, ny / l, nz / l); N.setXYZ(b, nx / l, ny / l, nz / l); } }
  return g;
}
/* flat band between two radii along one cut edge (angle th) of a trough */
export function rim(rIn, rOut, th, x0, x1, dx, tv = 9) {
  const m = Math.round((x1 - x0) / dx), P = [], U = [], idx = [], ok = [], c = Math.cos(th), s = Math.sin(th);
  for (let k = 0; k <= m; k++) { const x = x0 + (x1 - x0) * k / m, a = rIn(x), b = rOut(x); ok.push(b > 0 && b > a); P.push(x, a * c, a * s, x, b * c, b * s); U.push(x / tv, 0, x / tv, (b - a) / tv); }
  for (let k = 0; k < m; k++) { if (!ok[k] || !ok[k + 1]) continue; const a = k * 2, b = a + 1, d = a + 2, e = a + 3; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* flat cut end across a trough wall at level x */
export function endFace(x, rIn, rOut, a0, a1, n = 40) {
  const P = [], U = [], idx = []; for (let j = 0; j <= n; j++) { const th = a0 + (a1 - a0) * j / n, c = Math.cos(th), s = Math.sin(th); P.push(x, rIn * c, rIn * s, x, rOut * c, rOut * s); U.push(rIn * c / 9, rIn * s / 9, rOut * c / 9, rOut * s / 9); }
  for (let j = 0; j < n; j++) { const a = j * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a lumpy mass: ellipsoid with an uneven surface */
export function lump(cx, cy, cz, hx, ry, rz, seed, nT = 34) {
  return sweep(() => [cy, cz], (x, th) => { const t = (x - cx) / hx; if (t * t >= 1) return 0; const e = 1 / Math.hypot(Math.cos(th) / ry, Math.sin(th) / rz); return e * Math.sqrt(1 - t * t) * (0.9 + 0.2 * noise1(th * 2.4 + x * 0.5, seed)); }, cx - hx, cx + hx, hx / 16, nT, { ru: 3, tv: 6 });
}

/* ------------------------------------------------ painted cross-sections (2D) ------------------------------------------------ */
export function paintSection(cv, g, where) {
  const d = Math.min(2, window.devicePixelRatio || 1), css = cv.clientWidth || 150, N = Math.round(css * d); if (cv.width !== N) cv.width = cv.height = N; const x = cv.getContext('2d'); x.clearRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, lesion4 = g === 4 && where === 'lesion', Re = N * (lesion4 ? 0.485 : 0.45), Rf = N * 0.31, k = Rf / 12.9, disc = (r, f) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = f; x.fill(); };
  /* epineurium with fat lobules and one vessel */
  disc(Re, '#E3BC62'); x.save(); x.beginPath(); x.arc(cx, cy, Re, 0, TAU); x.clip(); for (let i = 0; i < 150; i++) { const a = hash(i + 1) * TAU, r = Re * Math.sqrt(hash(i + 71)), s = N * (0.016 + 0.02 * hash(i + 141)); x.beginPath(); x.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), s, 0, TAU); x.fillStyle = `rgba(${246 - 20 * hash(i)},${214 - 26 * hash(i + 5)},${130 - 30 * hash(i + 9)},.9)`; x.fill(); x.strokeStyle = 'rgba(150,110,40,.3)'; x.lineWidth = d * 0.6; x.stroke(); } x.restore();
  x.beginPath(); x.arc(cx, cy, Re, 0, TAU); x.strokeStyle = '#E6DED2'; x.lineWidth = N * 0.022; x.stroke();
  const vx = cx + Re * 0.74 * Math.cos(-0.8), vy = cy + Re * 0.74 * Math.sin(-0.8); x.beginPath(); x.arc(vx, vy, N * 0.026, 0, TAU); x.fillStyle = '#7E1F2A'; x.fill(); x.strokeStyle = '#D98F88'; x.lineWidth = N * 0.012; x.stroke();
  if (lesion4) { /* no fascicle border: scar fills the swelling */ disc(Re * 0.8, '#B9B3C8'); }
  else { disc(Rf + N * 0.012, '#8A6A54'); disc(Rf - N * 0.004, '#F1DDD7'); }
  const scar = (R) => { x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip(); disc(R, '#B9B3C8'); for (let i = 0; i < 46; i++) { const a = hash(i + 211) * TAU, r = R * hash(i + 251), l = R * (0.3 + 0.5 * hash(i + 291)), b = hash(i + 331) * TAU; x.beginPath(); x.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); x.quadraticCurveTo(cx + r * Math.cos(a) + l * 0.5 * Math.cos(b + 0.8), cy + r * Math.sin(a) + l * 0.5 * Math.sin(b + 0.8), cx + r * Math.cos(a) + l * Math.cos(b), cy + r * Math.sin(a) + l * Math.sin(b)); x.strokeStyle = i % 3 ? 'rgba(236,232,244,.55)' : 'rgba(126,118,150,.5)'; x.lineWidth = d * (0.8 + hash(i) * 1.2); x.stroke(); } x.restore(); };
  const sprouts = (R, n) => { for (let i = 0; i < n; i++) { const a = hash(i + 401) * TAU, r = R * 0.8 * Math.sqrt(hash(i + 431)); x.beginPath(); x.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), Math.max(1.4 * d, k * 0.34), 0, TAU); x.fillStyle = '#8E78C9'; x.fill(); } };
  const first = SECTION.length ? sectionState(g, where, 0) : 'ok';
  if (first === 'scar') { if (g === 3) { scar(Rf - N * 0.004); sprouts(Rf, 7); } else { scar(Re * 0.8); sprouts(Re * 0.8, 16); for (let i = 0; i < 5; i++) { const a = hash(i + 501) * TAU, r = Re * 0.6 * hash(i + 521); x.beginPath(); x.ellipse(cx + r * Math.cos(a), cy + r * Math.sin(a), N * 0.03, N * 0.02, a, 0, TAU); x.fillStyle = 'rgba(120,24,30,.85)'; x.fill(); } } return; }
  SECTION.forEach(([fy, fz], i) => { const st = sectionState(g, where, i), px = cx + fz * k, py = cy - fy * k;
    x.beginPath(); x.arc(px, py, DIM.rt * k, 0, TAU); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); x.strokeStyle = '#C98F86'; x.lineWidth = Math.max(1, d * 0.9); x.stroke();
    if (st === 'empty') return;
    if (st === 'debris') { for (let q = 0; q < 4; q++) { const a = hash(i * 7 + q) * TAU, r = DIM.rt * k * 0.5 * hash(i * 5 + q + 3); x.beginPath(); x.arc(px + r * Math.cos(a), py + r * Math.sin(a), k * (0.34 + 0.3 * hash(i + q)), 0, TAU); x.fillStyle = q % 2 ? '#D9C58E' : '#8F7FB0'; x.fill(); } return; }
    if (st !== 'bare') { x.beginPath(); x.arc(px, py, (st === 'thin' ? 0.98 : DIM.rm) * k, 0, TAU); x.fillStyle = '#F6ECD0'; x.fill(); x.strokeStyle = '#CDBE98'; x.lineWidth = Math.max(1, d * 0.6); x.stroke(); }
    x.beginPath(); x.arc(px, py, DIM.ra * k, 0, TAU); x.fillStyle = '#8E78C9'; x.fill(); });
}

/* ------------------------------------------------ the figure ------------------------------------------------ */
const CSS = `
.ij{background:#0B1020;border:1px solid #223055;border-radius:18px;color:#EAF0FF;font-family:${FONT};overflow:hidden}.ij *{box-sizing:border-box}
.ij-head{padding:16px 18px 8px}.ij-head h3{margin:0 0 6px;font-size:1.2rem;color:#fff}.ij-key{margin:0;font-size:1.02rem;line-height:1.45;color:#fff;max-width:76ch}.ij-key b{color:#F6B92B}
.ij-tag{display:inline-block;margin:10px 0 0;padding:3px 9px;border-radius:999px;background:#F6B92B;color:#0B1020;font:700 .68rem ${MONO};letter-spacing:.06em;text-transform:uppercase}
.ij-chips{display:flex;flex-wrap:wrap;gap:6px;padding:6px 18px 12px}.ij button{font:600 .88rem ${FONT};color:#EAF0FF;background:#141D3A;border:1px solid #2B3A66;border-radius:999px;padding:8px 14px;cursor:pointer;min-height:40px}
.ij button[aria-pressed="true"]{background:#fff;color:#0B1020;border-color:#fff}.ij button:focus-visible,.ij-stage:focus-visible{outline:3px solid #F6B92B;outline-offset:2px}
.ij-body{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);border-top:1px solid #1B274A}
.ij-stage{position:relative;min-height:430px;background:radial-gradient(120% 90% at 50% 40%,#131B36 0,#070A14 72%);overflow:hidden;touch-action:pan-y;cursor:grab}.ij-stage.drag{cursor:grabbing}.ij-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;transition:opacity .25s ease}
.ij-end{position:absolute;bottom:10px;font:600 .7rem ${MONO};letter-spacing:.04em;color:#B9C6E4;text-transform:uppercase;pointer-events:none}.ij-end.l{left:12px}.ij-end.r{right:12px;text-align:right}
.ij-cap{position:absolute;top:10px;left:12px;right:12px;font:600 .68rem ${MONO};letter-spacing:.04em;color:#9FB0D6;text-transform:uppercase;pointer-events:none}
.ij-pin{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#F6B92B;color:#0B1020;font:700 .78rem ${MONO};display:grid;place-items:center;pointer-events:none;box-shadow:0 0 0 2px rgba(11,16,32,.85),0 2px 8px rgba(0,0,0,.5);font-style:normal}
.ij-tools{position:absolute;right:10px;top:34px;display:flex;gap:6px}.ij-tools button{font-size:.78rem;padding:6px 11px;min-height:34px;background:rgba(20,29,58,.86)}
.ij-side{padding:14px 18px 16px;border-left:1px solid #1B274A}.ij-side h4{margin:0 0 2px;font-size:1.25rem;color:#fff}.ij-sed{margin:0 0 8px;font:600 .78rem ${MONO};letter-spacing:.05em;text-transform:uppercase;color:#3FE0F0;min-height:1.2em}
.ij-text{margin:0 0 10px;font-size:1rem;line-height:1.5;color:#fff}.ij-leg{margin:0 0 12px;padding:0;list-style:none;display:grid;gap:5px;font-size:.9rem}.ij-leg li{display:grid;grid-template-columns:24px 1fr;gap:8px;align-items:center}.ij-leg i{width:22px;height:22px;border-radius:50%;background:#F6B92B;color:#0B1020;font:700 .74rem ${MONO};display:grid;place-items:center;font-style:normal}
.ij-trans{display:grid;grid-template-columns:1fr 1fr;gap:12px}.ij-trans figure{margin:0;text-align:center}.ij-trans canvas{width:100%;max-width:170px;aspect-ratio:1;display:block;margin:0 auto}.ij-trans figcaption{margin-top:4px;font:600 .72rem ${MONO};letter-spacing:.04em;text-transform:uppercase;color:#C9D5EE}
.ij-map{padding:14px 18px 6px;border-top:1px solid #1B274A}.ij-map h4{margin:0 0 8px;font-size:1rem;color:#fff}.ij-grid{display:grid;grid-template-columns:auto repeat(5,minmax(0,1fr));gap:6px;align-items:stretch;font-size:.86rem}
.ij-grid .rl{font:600 .7rem ${MONO};letter-spacing:.05em;text-transform:uppercase;color:#9FB0D6;align-self:center;padding-right:6px}.ij-grid .sd{border-radius:10px;background:#111A36;border:1px solid #2B3A66;padding:8px 6px;text-align:center;font-weight:600}.ij-grid .sd.on{border-color:#3FE0F0;border-width:3px;color:#3FE0F0}.ij-grid .sd.on:before{content:"\\25CF  "}.ij-grid button{border-radius:10px;width:100%;padding:8px 4px}
.ij-foot{padding:4px 18px 16px}.ij-box{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#111A36;border:1px solid #2B3A66;font-size:.92rem;line-height:1.45}.ij-box b{color:#3FE0F0}.ij-box.p b{color:#F6B92B}
.ij-note{margin:10px 0 0;font-size:.8rem;line-height:1.4;color:#B9C6E4}.ij a.cite{font:600 .68rem ${MONO};background:#F6B92B;color:#0B1020;border-radius:999px;padding:1px 6px;margin-left:3px;text-decoration:none}
.ij-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:820px){.ij-end .lg{display:none}.ij-tools{top:auto;bottom:32px}.ij-body{grid-template-columns:1fr}.ij-side{border-left:0;border-top:1px solid #1B274A}.ij-stage{min-height:0;aspect-ratio:4/3}.ij-grid{font-size:.74rem;gap:4px}.ij-grid .rl{font-size:.6rem}}
@media (pointer:coarse){.ij button{min-height:44px}}@media (prefers-reduced-motion:reduce){.ij-stage canvas{transition:none}}`;
export const citer = refs => (...keys) => [...new Set(keys.flat().flatMap(k => (refs && refs[k] != null ? [].concat(refs[k]) : [])))].sort((a, b) => a - b).map(n => `<a class="cite" href="#ref-${n}">${n}</a>`).join('');

export function ensureCss() { if (!document.getElementById('ij-css')) { const s = document.createElement('style'); s.id = 'ij-css'; s.textContent = CSS; document.head.appendChild(s); } }
export function mountInjuryFigure(host, opts = {}) {
  ensureCss();
  const c = citer(opts.refs), calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, D = DIM;
  host.innerHTML = `<div class="ij"><div class="ij-head"><h3>Sunderland grades of peripheral nerve injury</h3><p class="ij-key">The grade depends on <b>which layers are broken</b>: myelin, axon, tube, perineurium, epineurium.${c('r5', 'r6')}</p><span class="ij-tag">Choose a grade · drag to turn</span></div>
<div class="ij-chips" role="group" aria-label="Grade of injury">${GRADES.map(G => `<button type="button" data-g="${G.g}" aria-pressed="${G.g === 0}">${G.chip}</button>`).join('')}</div>
<div class="ij-body"><div class="ij-stage" tabindex="0" role="group" aria-label="Three-dimensional view. Drag, or use the arrow keys, to turn it."><span class="ij-cap">Illustrative schematic · constructed from published descriptions, not a real specimen</span><span class="ij-end l">← <span class="lg">towards the </span>spinal cord</span><span class="ij-end r"><span class="lg">towards the </span>muscle or skin →</span><div class="ij-tools"><button type="button" class="ij-zoom" aria-pressed="false">Closer</button><button type="button" class="ij-reset">Reset view</button></div></div>
<div class="ij-side"><h4 class="ij-h"></h4><p class="ij-sed"></p><p class="ij-text"></p><ol class="ij-leg"></ol><div class="ij-trans"><figure><canvas role="img"></canvas><figcaption></figcaption></figure><figure><canvas role="img"></canvas><figcaption></figcaption></figure></div><p class="ij-note">Cross-sections of the whole fascicle, painted to match. Constructed from the same descriptions.</p></div></div>
<div class="ij-map"><h4>Seddon and Sunderland classifications</h4><div class="ij-grid"><span class="rl">Seddon</span><span class="sd" data-s="1">Neurapraxia</span><span class="sd" data-s="2" style="grid-column:span 3">Axonotmesis</span><span class="sd" data-s="3">Neurotmesis</span><span class="rl">Sunderland</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" data-g="${n}" aria-pressed="false">${GRADES[n].chip}</button>`).join('')}</div>
<p class="ij-note">The two systems do not match one to one. In one review, Seddon's axonotmesis covers Sunderland grades II to IV.${c('r5')} Another gives a Seddon type only for grades I and II.${c('r6')} For grade IV, one review expects little recovery without surgery, as for grade V.${c('r6')} Some authors add a mixed injury, with different grades in one nerve. They define it in different ways.${c('r5', 'r6')}</p></div>
<div class="ij-foot"><div class="ij-box"><b>Timing of nerve conduction studies.</b> For up to a week after an injury, the electrical response below the lesion may be normal, even if the nerve is completely cut.${c('r6')}</div>
<div class="ij-box p"><b>Points to ponder.</b> <b>Can MR neurography distinguish a grade II from a grade III injury?</b> The endoneurial tubes are preserved in grade II and disrupted in grade III.${c('r5')} Current MR neurography cannot resolve the endoneurium and therefore cannot distinguish these two grades.${c('r6')}</div>
<p class="ij-note">Drawn at the stage when the part below the lesion has broken down. No time scale is shown. The length of the lesion, the number of fibres affected and the layout of the scar are constructed.</p><p class="ij-sr" aria-live="polite"></p></div></div>`;
  const el = host.firstElementChild, stage = el.querySelector('.ij-stage'), live = el.querySelector('.ij-sr'), cvs = el.querySelectorAll('.ij-trans canvas'), caps = el.querySelectorAll('.ij-trans figcaption');
  const S = { g: 0, az: -0.3, el: 0.3, zoom: 0, zoomT: 0, t: 0 }; let three = null, pins = [];
  const paint = () => { const w = S.g === 5 ? ['above', 'below'] : ['lesion', 'below']; cvs.forEach((cv, i) => paintSection(cv, S.g, S.g === 0 ? 'above' : w[i])); };
  function side() { const G = GRADES[S.g]; el.querySelector('.ij-h').textContent = G.head; el.querySelector('.ij-sed').textContent = G.seddon ? 'Seddon: ' + G.seddon : 'Before any injury'; el.querySelector('.ij-text').innerHTML = G.cap + c(G.c);
    el.querySelector('.ij-leg').innerHTML = G.labels.map((t, i) => `<li><i>${i + 1}</i><span>${t}</span></li>`).join('');
    cvs.forEach((cv, i) => { caps[i].textContent = G.trans[i]; cv.setAttribute('aria-label', `Cross-section, ${G.trans[i].toLowerCase()}: ${G.head}`); }); paint();
    el.querySelectorAll('button[data-g]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.g === S.g))); el.querySelectorAll('.sd').forEach(s => { const on = (S.g === 1 && s.dataset.s === '1') || (S.g >= 2 && S.g <= 4 && s.dataset.s === '2') || (S.g === 5 && s.dataset.s === '3'); s.classList.toggle('on', on); if (on) s.setAttribute('aria-current', 'true'); else s.removeAttribute('aria-current'); });
    const gl = stage.querySelector('canvas'); if (gl) { gl.setAttribute('role', 'img'); gl.setAttribute('aria-label', `Drawing of an opened fascicle. ${G.head}${G.seddon ? ', ' + G.seddon : ''}. ${G.cap} Labels: ${G.labels.join('; ')}.`); } live.textContent = `${G.head}. ${G.cap}`; }
  function setGrade(g) { S.g = g; side(); if (three) three.show(g); }
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g != null) setGrade(+b.dataset.g); else if (b.classList.contains('ij-reset')) { S.az = -0.3; S.el = 0.3; S.zoomT = 0; el.querySelector('.ij-zoom').setAttribute('aria-pressed', 'false'); three && three.kick(); } else if (b.classList.contains('ij-zoom')) { S.zoomT = S.zoomT ? 0 : 1; b.setAttribute('aria-pressed', String(!!S.zoomT)); three && three.kick(); } });
  if (stage.clientWidth && stage.clientWidth < 520) { S.zoom = S.zoomT = 0.55; }
  try { three = build3D(stage, S, calm); three.show(0); } catch (err) { const p = document.createElement('p'); p.className = 'ij-note'; p.style.cssText = 'position:absolute;left:14px;right:14px;top:44%;text-align:center'; p.textContent = 'The 3D view needs WebGL, which is not available in this browser. The captions and cross-sections still work.'; stage.appendChild(p); }
  side(); if ('ResizeObserver' in window) new ResizeObserver(() => { paint(); three && three.kick(); }).observe(stage);
  return { state: S, setGrade, three };
}

/* ------------------------------------------------ the 3D scene ------------------------------------------------ */
function build3D(stage, S, calm) {
  const D = DIM, canvas = document.createElement('canvas'); stage.insertBefore(canvas, stage.firstChild);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1.6, 2, 900), G = new THREE.Group(); scene.add(G);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x565e7c, 1.0)); const key = new THREE.DirectionalLight(0xfff3e4, 2.1); key.position.set(0.35, 0.9, 0.8); scene.add(key); const fill = new THREE.DirectionalLight(0xfff8ee, 0.65); fill.position.set(-0.5, -0.4, 1); scene.add(fill); const rimL = new THREE.DirectionalLight(0xbcd2ff, 0.7); rimL.position.set(-0.8, 0.2, -0.7); scene.add(rimL);
  const tex = (cv, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const std = p => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, p));
  /* textures: the same painters as the healthy nerve figures, turned so that the streaks run along the nerve */
  const tMy = tex(fibCanvas('#F3E8CC', ['#ffffff', '#DCCDA6', '#FBF4E2'], 40, 0, 7), 2, 0.6), tPeri = tex(fibCanvas('#D8B49A', ['#E6C9B2', '#C39C82', '#DFBFA6', '#CBA68C'], 110, 0, 5), 6, 0.35), tEpi = tex(fibCanvas('#D9D2C8', ['#F2ECE4', '#BDB4A8', '#E6DFD5', '#C9C0B4'], 90, 40, 13), 5, 0.3);
  const tOv = tex(fibCanvas('#D6C28C', ['#EADBAE', '#B9A36C', '#CDB77E'], 26, 30, 17), 1, 0.4), tFat = tex(fatCanvas([236, 198, 104], 7, false), 1.2, 1.2), tScar = tex(fibCanvas('#B9B3C8', ['#ECE8F4', '#8F88A6', '#D7D2E4', '#A29BB8'], 60, 110, 21), 2, 0.5);
  const M = { axon: std({ color: 0x9F8CD0, roughness: 0.45 }), myelin: std({ map: tMy, roughness: 0.42 }), ovoid: std({ map: tOv, roughness: 0.74 }),
    tube: std({ color: 0xF4A597, roughness: 0.3, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }), peri: std({ map: tPeri, roughness: 0.72, side: THREE.DoubleSide }), periRim: std({ color: 0x7A5A46, roughness: 0.8, side: THREE.DoubleSide }),
    epi: std({ map: tEpi, roughness: 0.78, side: THREE.DoubleSide }), fat: std({ map: tFat, roughness: 0.62, side: THREE.DoubleSide }), art: std({ color: 0xB5524C, roughness: 0.5 }), scar: std({ map: tScar, roughness: 0.9, transparent: true, opacity: 0.5, depthWrite: false }), strand: std({ color: 0xE4DFEE, roughness: 0.8 }), strand2: std({ color: 0x9C95B4, roughness: 0.8 }),
    sprout: std({ color: 0xA78BFF, roughness: 0.4, emissive: 0x4A32A8, emissiveIntensity: 0.75 }), wrong: std({ color: 0x3FE0F0, roughness: 0.4, emissive: 0x0E5560, emissiveIntensity: 0.6 }), blood: std({ color: 0x6E1218, roughness: 0.75, transparent: true, opacity: 0.88 }) };
  const cache = {}, pulse = makePulse();
  const add = (grp, geo, m, ro) => { const me = new THREE.Mesh(geo, m); if (ro != null) me.renderOrder = ro; me.frustumCulled = false; grp.add(me); return me; };

  function buildGrade(g) {
    const grp = new THREE.Group(), sh = sheathFns(g), L = D.L, zero = () => [0, 0], A0 = D.A0, A1 = D.A1, pinAt = [];
    /* epineurium: outer skin, inner face, the two cut edges (fat between), and the cut ends */
    add(grp, sweep(zero, (x, th) => sh.epiOL(x, th), -L, L, 0.5, 44, { a0: A0, a1: A1, ru: 1, tv: 1 }), M.epi);
    add(grp, sweep(zero, x => sh.epiI(x), -L, L, 0.5, 44, { a0: A0, a1: A1, ru: 1, tv: 1 }), M.epi);
    for (const th of [A0, A1]) add(grp, rim(sh.epiI, x => sh.epiOL(x, th), th, -L, L, 0.5), M.fat);
    const ends = g === 5 ? [-L, 9.001, L] : [-L, L]; for (const x of ends) add(grp, endFace(x, sh.epiI(x), sh.epiO(x), A0, A1), M.fat);
    /* a small artery in the epineurium, lying in the upper cut edge */
    { const rv = x => (sh.epiO(x) > 0 && sh.epiO(x) - sh.epiI(x) > 2.4 ? (sh.epiI(x) + sh.epiO(x)) / 2 : 0), th = A1 - 0.02; add(grp, sweep(x => { const r = rv(x) + 0.5 * Math.sin(x / 9); return [r * Math.cos(th), r * Math.sin(th)]; }, x => (rv(x) > 0 ? 0.85 : 0), -L, L, 0.5, 10), M.art); }
    /* perineurium: one thin wall with a darker cut edge */
    add(grp, sweep(zero, (x, th) => sh.peri(x, th), -L, L, 0.4, 44, { a0: A0, a1: A1, ru: 1, tv: 1 }), M.peri);
    for (const th of [A0, A1]) add(grp, rim(x => (sh.peri(x, th) > 0 ? D.RP - D.RPt / 2 : 0), x => (sh.peri(x, th) > 0 ? D.RP + D.RPt / 2 : 0), th, -L, L, 0.4), M.periRim);
    for (const x of ends) if (sh.peri(x, 4.7) > 0) add(grp, endFace(x, D.RP - D.RPt / 2, D.RP + D.RPt / 2, A0, A1), M.periRim);
    /* the fibres */
    const degen = g >= 2;
    for (const f of FIBRES) { const fn = layerFns(g, f), p = pathOf(f);
      add(grp, sweep(p, fn.axon, -L, L, 0.2, 8, { tv: 4 }), M.axon);
      if (degen) { add(grp, sweep(p, x => (x < fn.lastNode ? fn.myelin(x, 0) : 0), -L, fn.lastNode, 0.22, 12, { ru: 1, tv: 1 }), M.myelin); add(grp, sweep(p, (x, th) => (x >= fn.lastNode ? fn.myelin(x, th) : 0), fn.lastNode, L, 0.2, 14, { ru: 1, tv: 1 }), M.ovoid); }
      else add(grp, sweep(p, fn.myelin, -L, L, 0.22, 12, { ru: 1, tv: 1 }), M.myelin);
      add(grp, sweep(p, fn.tube, -L, L, 0.5, 12), M.tube, 5);
      /* cut ends of each fibre at the two ends of the specimen */
      for (const x of [-L, L]) { if (degen && x > 0) continue; const q = p(x), d = new THREE.Mesh(new THREE.CircleGeometry(D.rm * 0.98, 14), M.myelin), a = new THREE.Mesh(new THREE.CircleGeometry(D.ra, 10), M.axon); for (const m of [d, a]) { m.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; m.position.set(x + (m === a ? (x < 0 ? -0.02 : 0.02) : 0), q[0], q[1]); grp.add(m); } }
    }
    /* scar, sprouts and swelling */
    const R = (() => { let a = 1234 + g * 77; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
    const thread = (pts, m, r = 0.17, dashed) => { const cv = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], q[2])), false, 'catmullrom', 0.5); if (!dashed) { add(grp, new THREE.TubeGeometry(cv, pts.length * 14, r, 6, false), m); return; } const P = cv.getPoints(90); for (let i = 0; i + 5 < P.length; i += 8) add(grp, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.slice(i, i + 6)), 8, r, 6, false), m); };
    const inBlob = (cx, cy, cz, hx, ry, rz) => { for (;;) { const a = R() * 2 - 1, b = R() * 2 - 1, d = R() * 2 - 1; if (a * a + b * b + d * d < 0.72) return [cx + a * hx, cy + b * ry, cz + d * rz]; } };
    /* scar: a pale mass with collagen strands running in every direction */
    const scarAt = (cx, hx, ry, rz, n) => { add(grp, lump(cx, 0, -4.2, hx, ry, rz, 4 + g), M.scar, 2); for (let q = 0; q < n; q++) { const a = inBlob(cx, 0, -3.4, hx * 0.95, ry * 0.92, rz * 0.8), b = inBlob(cx, 0, -3.4, hx * 0.95, ry * 0.92, rz * 0.8), m = [(a[0] + b[0]) / 2 + (R() - 0.5) * 3, (a[1] + b[1]) / 2 + (R() - 0.5) * 4, (a[2] + b[2]) / 2 + (R() - 0.5) * 2]; thread([a, m, b], q % 3 ? M.strand : M.strand2, 0.07 + 0.08 * R()); } };
    if (g === 3) { scarAt(0, 6.9, 11.6, 4.6, 70);
      const from = [2, 5, 1, 7, 10], to = [2, 6, 0, null, null];   /* one finds its own tube, two enter a neighbour's, two are lost in the scar */
      from.forEach((fi, n) => { const f = FIBRES[fi], fn = layerFns(3, f), a = pathOf(f)(fn.up), start = [fn.up - 0.6, a[0], a[1]], mid = [inBlob(-2.5, 0, 0.6, 2, 9, 1.6), inBlob(1.5, 0, 0.6, 2, 9, 1.6)];
        if (to[n] == null) { thread([start, mid[0], inBlob(0, 0, 0.6, 3, 8, 1.6), inBlob(-1.5, 0, 0.6, 3, 8, 1.6)], M.sprout, 0.22); return; }
        const t = FIBRES[to[n]], tn = layerFns(3, t), b = pathOf(t)(tn.down + 3), b2 = pathOf(t)(tn.down + 11); thread([start, mid[0], mid[1], [tn.down + 3, b[0], b[1] + 0.9], [tn.down + 11, b2[0], b2[1] + 0.9]], to[n] === fi ? M.sprout : M.wrong, 0.24, to[n] !== fi); if (to[n] !== fi && !pinAt.wrong) pinAt.wrong = [tn.down + 6, b[0], b[1] + 1.2]; }); }
    if (g === 4 || g === 5) { const cx = g === 4 ? 0 : -9, hx = g === 4 ? 10.4 : 7.4, ry = g === 4 ? 14.6 : 15, rz = 6; scarAt(cx, hx, ry, rz, g === 4 ? 110 : 80);
      FIBRES.forEach((f, n) => { if (n % 4 === 3 && g === 5) return; const fn = layerFns(g, f), a = pathOf(f)(fn.up), pts = [[fn.up - 0.6, a[0], a[1]]]; for (let q = 0; q < 5; q++) pts.push(inBlob(cx + (g === 4 ? 0 : 1), 0, -0.4, hx * 0.72, ry * 0.7, 2.6)); thread(pts, M.sprout, 0.2); });
      if (g === 4) for (let n = 0; n < 9; n++) { const q = inBlob(0, 0, 1.6, 7.5, 10, 1), m = add(grp, lump(0, 0, 0, 0.7 + 1.1 * R(), 0.5 + 0.7 * R(), 0.28, 30 + n, 12), M.blood, 3); m.position.set(q[0], q[1], Math.max(1.2, q[2])); m.rotation.z = R() * 3; } }
    /* where the numbered pins sit, in the order of the labels in GRADES */
    const f2 = FIBRES[2], p2 = pathOf(f2), f0 = FIBRES[0], at = (f, x, dz = 0.7, dy = 0) => { const q = pathOf(f)(x); return [x, q[0] + dy, q[1] + dz]; }, edge = (x, r, th = A1) => [x, r * Math.cos(th), r * Math.sin(th) + 0.4];
    const nodeNear = (f, x) => f.ph + Math.round((x - f.ph) / D.IL) * D.IL;
    const P = { 0: [at(f2, nodeNear(f2, -14), 0.8), at(FIBRES[3], nodeNear(FIBRES[3], 6) + D.IL / 2, 1.6), at(f0, 22, 0.6, -2.1), edge(30, D.RP), edge(-30, (sh.epiI(0) + sh.epiO(0)) / 2)],
      1: [at(f2, 0, 0.8, 1.2), at(FIBRES[4], 1.5, 0.8), edge(28, D.RP + 2.5), at(f2, layerFns(1, f2).from - 1.5, 1.7), at(f2, layerFns(1, f2).to + 6, 1.7)],
      2: [at(f2, 0, 0.7), at(f0, 14, 0.6, -2.1), at(FIBRES[3], 22, 1.7), edge(-28, D.RP + 2.5)],
      3: [at(FIBRES[4], 2, 2.2), [0, -3, 2.6], edge(0, D.RP), pinAt.wrong || [8, 0, 1]],
      4: [edge(0, sh.epiO(0) - 2.2), edge(-9.5, D.RP), [0, -5, 3.6], [1.5, 5, 3.4]],
      5: [edge(-30, sh.epiO(-30) - 2.5), [4.5, 0, 0], [-8, 4, 3.2], at(FIBRES[3], 24, 1.7)] };
    grp.userData.pins = P[g]; return grp;
  }
  function makePulse() { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(120,240,255,.95)'); gr.addColorStop(1, 'rgba(63,224,240,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthTest: false, transparent: true })); sp.renderOrder = 9; sp.scale.set(4.4, 4.4, 1); G.add(sp); return sp; }
  /* the signal: a spot of light on the middle fibre of the near row. It stops where the axon or its myelin is lost. */
  function pulseAt(t) { const g = S.g, f = FIBRES[2], p = pathOf(f), fn = layerFns(g, f), stop = g === 0 ? D.L : g === 1 ? fn.from + 0.6 : fn.up - 0.8, span = stop + D.L, T1 = span / 46, T = g === 1 ? T1 + 0.7 + (D.L - fn.to - 1) / 46 + 0.5 : T1 + 0.9, u = t % T; let x, a = 1;
    if (u < T1) { x = -D.L + u * 46; a = g === 0 ? 1 : Math.min(1, (stop - x) / 3 + 0.25); } else if (g === 1 && u > T1 + 0.7 && u < T - 0.5) { x = fn.to + 1 + (u - T1 - 0.7) * 46; a = Math.min(1, (u - T1 - 0.7) * 5); } else { x = stop; a = 0; }
    const q = p(x); pulse.position.set(x, q[0], q[1] + 0.3); pulse.material.opacity = a; pulse.visible = a > 0.01; }
  let cur = null, raf = 0, last = 0, pinEls = [];
  function show(g) { if (cur) G.remove(cur); cur = cache[g] || (cache[g] = buildGrade(g)); G.add(cur); pinEls.forEach(p => p.remove()); pinEls = cur.userData.pins.map((_, i) => { const p = document.createElement('i'); p.className = 'ij-pin'; p.textContent = i + 1; p.setAttribute('aria-hidden', 'true'); stage.appendChild(p); return p; });
    if (!calm) { canvas.style.opacity = '0.25'; requestAnimationFrame(() => { canvas.style.opacity = '1'; }); } S.t = 0; kick(); }
  const v = new THREE.Vector3();
  function frame(now) { raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; const w = stage.clientWidth, h = stage.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { renderer.setPixelRatio(d); renderer.setSize(w, h, false); cam.aspect = w / h; }
    S.zoom += (S.zoomT - S.zoom) * (calm ? 1 : Math.min(1, dt * 6)); if (Math.abs(S.zoom - S.zoomT) < 0.002) S.zoom = S.zoomT;
    const vf = cam.fov * Math.PI / 360, hf = Math.atan(Math.tan(vf) * cam.aspect), halfX = 54 - 28 * S.zoom, halfY = 24 - 6 * S.zoom, dist = Math.max(halfX / Math.tan(hf), halfY / Math.tan(vf)) * 1.04; cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    G.rotation.set(S.el, S.az, 0); if (!calm) { S.t += dt; pulseAt(S.t); } else pulse.visible = false;
    renderer.render(scene, cam); G.updateMatrixWorld();
    if (cur) cur.userData.pins.forEach((q, i) => { v.set(q[0], q[1], q[2]).applyMatrix4(G.matrixWorld).project(cam); const e = pinEls[i]; if (!e) return; const on = v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.94; e.style.display = on ? '' : 'none'; e.style.left = (v.x * 0.5 + 0.5) * w + 'px'; e.style.top = (-v.y * 0.5 + 0.5) * h + 'px'; });
    if (!calm || S.zoom !== S.zoomT) raf = requestAnimationFrame(frame); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  /* turn by dragging, or with the arrow keys */
  let drag = null; const lim = () => { S.az = Math.max(-1.25, Math.min(1.25, S.az)); S.el = Math.max(-0.5, Math.min(0.95, S.el)); };
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, az: S.az, el: S.el }; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  stage.addEventListener('pointermove', e => { if (!drag) return; S.az = drag.az + (e.clientX - drag.x) * 0.008; S.el = drag.el + (e.clientY - drag.y) * 0.006; lim(); kick(); });
  const end = () => { drag = null; stage.classList.remove('drag'); }; stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', e => { const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (!k) return; e.preventDefault(); S.az += k[0]; S.el += k[1]; lim(); kick(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(en => { if (en.some(q => q.isIntersecting)) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } }).observe(stage);
  return { show, kick, frame: () => frame(performance.now()), renderer, scene, cam, G };
}
