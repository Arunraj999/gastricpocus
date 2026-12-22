/* NORA² · Nerve injury: one realistic, rotatable nerve.
   A nerve trunk whose outer sheath is drawn back from its middle as a whole sleeve, and the sheath of one fascicle too,
   so the nerve fibres can be seen from every side. The same model shows a healthy nerve, three types of injury,
   and six steps of a needle and an injection (for those the sheaths slide back into place and turn see-through).
   Words come from the two checked figures (GRADES in injury3d.js, STEPS in needle3d.js); nothing new is claimed here.
   Constructed from published descriptions; not a real specimen. three.js r160, no other library. */
import * as THREE from './vendor/three.module.min.js';
import { GRADES } from './injury3d.js';
import { STEPS } from './needle3d.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

const R0 = 6.4, WALL = 0.5, HALF = 30, EX = 9, FX = 6, EXT = 7.1, NX = -2.2, BUNDLE = 5.0;   /* trunk radius, sheath thickness, half length, where the two sleeves end, needle level */
export const Rf = (x, th) => R0 * (1 - 0.03 * Math.cos(2 * th)) + 0.16 * Math.sin(x * 0.21 + th) + 0.09 * Math.sin(x * 0.45 + th * 2) + 0.05 * Math.sin(x * 1.1 - th * 3 + 1);
/* a sleeve that has been drawn back: it bunches into an uneven roll behind its edge (cuffE, cuffF), and the edge itself is not a straight line (edgeE, edgeF) */
const cuffE = (a, th) => (a < 0 ? 0 : 0.55 * (0.8 + 0.2 * Math.sin(2 * th + 0.7) + 0.12 * Math.sin(5 * th + 2)) * Math.exp(-Math.pow((a - 1.1) / 0.8, 2)) + 0.07 * Math.sin(a * 2.4 + 0.9 * Math.sin(3 * th)) * Math.exp(-a / 1.8) + 0.035 * Math.sin(7 * th + a * 2.2) * Math.exp(-a / 2.2));
const cuffF = (a, th) => (a < 0 ? 0 : 0.15 * (0.8 + 0.25 * Math.sin(3 * th + 1)) * Math.exp(-Math.pow((a - 0.4) / 0.32, 2)) + 0.035 * Math.sin(a * 8 + 2 * Math.sin(2 * th)) * Math.exp(-a / 0.7));
const edgeE = th => 0.42 * Math.sin(2 * th + 0.6) + 0.15 * Math.sin(5 * th + 1.9), edgeF = th => 0.2 * Math.sin(2 * th + 1) + 0.1 * Math.sin(5 * th);
export const wob = (k, x) => [0.1 * Math.sin(0.31 * x + k * 1.7), 0.1 * Math.cos(0.27 * x + k * 2.3)];   /* fascicles do not run dead straight */
export const FASC = [{ y: 0, z: 2.9, r: 1.75 }, { y: 3.1, z: 1.4, r: 1.35 }, { y: -3.2, z: 1.2, r: 1.45 }, { y: 1.5, z: -1.9, r: 1.6 }, { y: -1.9, z: -2.4, r: 1.5 }, { y: 3.7, z: -1.5, r: 0.85 }];
const PITCH = 2.5, HIT = { y: 0.75, z: 0.4 };                                 /* internode spacing; where the needle enters fascicle 0, in its own cross-section */
export const FIB = (() => { const out = []; for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) { const y = (a + (b & 1 ? 0.5 : 0)) * 0.34, z = b * 0.294; if (Math.hypot(y, z) < 1.4) out.push({ y: y + (hash(a * 9 + b) - 0.5) * 0.05, z: z + (hash(a + b * 7) - 0.5) * 0.05, ph: hash(a * 3 + b * 5) * PITCH, s: 0.7 + hash(a * 5 + b * 11) * 0.42, k: out.length }); } return out; })();
const E_TH = 0.71, ENTRY = V(NX - 1.4, Rf(NX - 1.4, E_TH) * Math.sin(E_TH), Rf(NX - 1.4, E_TH) * Math.cos(E_TH)), T3 = V(NX, 1.95, 2.3), T4 = V(NX + 0.3, FASC[0].y + wob(0, NX + 0.3)[0] + HIT.y, FASC[0].z + wob(0, NX + 0.3)[1] + HIT.z);   /* entry point on the sheath; tip between fascicles; tip inside fascicle 0 */

/* what each fibre segment looks like in each state */
export function modeOf(s, f, x) {
  const hit = Math.hypot(f.y - HIT.y, f.z - HIT.z), dx = Math.abs(x - NX - 0.3);
  if (s === 'g1') return Math.abs(x) < 2.1 ? 'bare' : 'ok';
  if (s === 'g2') return x > 0.4 ? 'beads' : x > -0.6 ? 'gone' : 'ok';
  if (s === 'g5') return x > 0 ? 'beads' : x > -1 - hash(f.k) * 1.2 ? 'gone' : 'ok';
  if (s === 'n4' || s === 'n5') return hit < 0.36 && dx < 0.9 ? 'gone' : 'ok';
  if (s === 'n6') { const ay = 1.23, az = 0.66, d = Math.hypot(f.y - ay, f.z - az), ang = Math.atan2(f.z - az, f.y - ay) - Math.atan2(-az, -ay), a = Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang))); if (a < 0.42 && d < 1.9 && dx < 3.6 - 1.2 * d) return hit < 0.3 ? 'beads' : 'bare'; return f.z > 0.62 && f.y > -0.45 && dx < 3.3 ? 'gone' : 'ok'; }   /* a wedge: apex at the fascicle edge on the needle side, opening inward; the healthy fibres in front of it are left out (a teaching cutaway, said in a note) */
  return 'ok';
}
/* which words are shown, and where their markers sit: [index into the checked label list, [x, y, z]] */
export const STATES = [
  { id: 'g0', chip: 'Healthy', g: 0, use: [[0, [3.6, 0.5, 4.3]], [1, [-3.4, -0.3, 4.35]], [2, [0.2, -0.7, 4.3]], [3, [-7.6, 0.3, 4.75]], [4, [-13, 2.6, 5.9]]] },
  { id: 'g1', chip: 'Neurapraxia', g: 1, use: [[0, [0.3, 0.55, 4.35]], [1, [2.0, -0.6, 4.3]], [2, [-7.6, 0.3, 4.75]], [3, [-2.2, 0.95, 4.2]], [4, [4.4, 0.1, 4.35]]] },
  { id: 'g2', chip: 'Axonotmesis', g: 2, use: [[0, [-0.1, 0.3, 4.35]], [1, [1.9, -0.55, 4.3]], [2, [4.3, 0.4, 4.35]], [3, [-7.6, 0.3, 4.75]]] },
  { id: 'g5', chip: 'Neurotmesis', g: 5, use: [[0, [-5.2, 5.3, 4.2]], [1, [3.3, 1.2, 3.0]], [2, [-0.4, -1.6, 6.8]], [3, [8.4, -0.8, 4.4]]] },
  { id: 'n1', chip: '1 · Approach', n: 0, use: [[0, [-5.3, 7.2, 8.3]], [1, [-3.4, -6.2, 6.3]], [2, [6.5, 2.2, 6.0]]] },
  { id: 'n2', chip: '2 · Pressing', n: 1, use: [[0, [-2.5, 3.6, 5.0]], [2, [-4.3, 5.2, 6.0]]] },
  { id: 'n3', chip: '3 · Between fascicles', n: 2, use: [[0, [NX - 0.3, 2.43, 2.87]], [1, [NX + 1.75, 2.1, 3.3]], [2, [-5.6, 1.7, 2.6]], [3, [3.6, 0.2, 4.7]]] },
  { id: 'n4', chip: '4 · Into a fascicle', n: 3, use: [[0, [NX - 0.6, 1.7, 3.9]], [1, [NX + 1.3, 0.45, 3.75]], [2, [2.4, -0.4, 4.4]], [3, [1.6, 3.3, 2.75]]] },
  { id: 'n5', chip: '5 · Injection inside', n: 4, use: [[0, [-5.7, 1.0, 4.6]], [1, [1.2, 0.4, 4.0]], [2, [0.0, 0.3, 4.9]]] },
  { id: 'n6', chip: '6 · Afterwards', n: 5, use: [[0, [0.65, 0.05, 3.5]], [1, [-5.25, 0.75, 3.45]], [2, [4.2, -0.8, 4.35]], [3, [1.6, 3.3, 2.75]]] }
];
/* the pose of the model in each state: A = upper half, B = lower half; epi/fas = how solid the middle sleeve is; lip = how far it is rolled back */
const POSE = {
  g0: { lipA: 1, lipB: 1, lipF: 1 }, g1: { lipA: 1, lipB: 1, lipF: 1 }, g2: { lipA: 1, lipB: 1, lipF: 1 },
  g5: { gap: 1, neuroma: 1, epiA: 1, lipB: 1, lipF: 1 },
  n1: { epiA: 1, epiB: 1, fas: 1, needle: 1, tip: -3.4, ghost: 1 }, n2: { epiA: 1, epiB: 1, fas: 1, needle: 1, tip: 0.5, dent: 0.6 },
  n3: { epiA: 0.16, epiB: 0.16, fas: 1, needle: 1, aim: 0, tip: 1, bleb: 1, push: 1 }, n4: { epiA: 0.12, epiB: 0.12, fas: 0.16, needle: 1, aim: 1, tip: 1 },
  n5: { epiA: 0.12, epiB: 0.12, fas: 0.16, needle: 1, aim: 1, tip: 1, fluid: 1, swell: 1 }, n6: { epiA: 0.12, epiB: 0.12, fas: 0.16 }
};
const BADGE = { ANIMAL: '#F6B92B', CADAVER: '#3FE0F0', PATIENTS: '#8BE39A', ADVISORY: '#C9B8FF' };
const VIEWS = [['Whole nerve', 0.42, 0.27, 1, 0, 0.3, 0], ['Close-up of the fibres', 0.12, 0.2, 0.34, 0, 0.2, 2.9], ['From the end', -1.32, 0.1, 0.6, -22, 0, 0], ['Looking down on it', 0.2, 1.2, 0.85, 0, 0, 0], ['From behind', 3.4, 0.25, 1, 0, 0.3, 0]];

const CSS = `
.nr{background:#0b1020;border:1px solid #26304d;border-radius:18px;padding:20px;color:#e9eefb;font-size:15px;line-height:1.5;container-type:inline-size}
.nr h3{margin:0 0 2px;font-size:20px;color:#fff}.nr h4{margin:10px 0 4px;font-size:17px;color:#fff}.nr p{margin:0 0 8px}.nr-sub{color:#b8c3de;max-width:780px}
.nr-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:16px;margin-top:12px;align-items:start}@container (max-width:860px){.nr-grid{grid-template-columns:1fr}}
.nr-stage{position:relative;border-radius:14px;overflow:hidden;background:radial-gradient(120% 90% at 50% 38%,#151b2d 0,#070a13 58%,#020308 100%);border:1px solid #26304d}
.nr-stage canvas{display:block;width:100%;height:560px;touch-action:pan-y;cursor:grab;outline:0}
.nr-tag{position:absolute;left:10px;top:10px;font:700 10.5px/1.25 ui-monospace,Menlo,monospace;letter-spacing:.07em;text-transform:uppercase;color:#c9d3ea;background:#0b1020cc;border:1px solid #33416b;border-radius:5px;padding:5px 7px;pointer-events:none;max-width:calc(100% - 20px)}
.nr-ends{position:absolute;left:10px;right:10px;bottom:8px;display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#aab6d3;pointer-events:none}.nr-ends.flip{flex-direction:row-reverse}
.nr-marks{position:absolute;inset:0;pointer-events:none}.nr-mark{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#f2c14e;color:#1b1503;font:700 12px/22px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #0b1020}
.nr-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}.nr-lab{flex:0 0 100%;font-size:12px;color:#c5cce0;letter-spacing:.04em}
.nr button{font-weight:600;font-size:13px;line-height:1.2;font-family:inherit;color:#e9eefb;background:#232b42;border:1px solid #3a4566;border-radius:9px;padding:9px 11px;cursor:pointer;min-height:38px}
.nr button:hover{border-color:#8fa3d8}.nr button:focus-visible{outline:3px solid #f2c14e;outline-offset:2px}.nr button[aria-pressed=true]{background:#f2c14e;color:#1b1503;border-color:#f2c14e}
.nr-text{background:#121a30;border:1px solid #26304d;border-radius:14px;padding:12px 14px;margin-bottom:10px}.nr-eye{font:700 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:#7fd6ff}
.nr-key{list-style:none;margin:8px 0 0;padding:0}.nr-key li{display:flex;gap:8px;align-items:baseline;margin:4px 0;font-size:14px}.nr-key b{flex:none;width:20px;height:20px;border-radius:50%;background:#f2c14e;color:#1b1503;font:700 11.5px/20px system-ui,sans-serif;text-align:center}
.nr-ev{font-size:13.5px;color:#d5dcf0;margin:8px 0 0}.nr-ev i{font:700 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;font-style:normal;color:#10131c;border-radius:4px;padding:3px 5px;margin-right:6px}
.nr-note{font-size:12.5px;color:#aab6d3;margin:8px 0 0}.nr-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#7fe9ff;margin-right:6px}.nr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:520px){.nr{padding:12px}.nr-stage canvas{height:410px}}
`;
function ensureCss() { if (document.getElementById('nr-css')) return; const s = document.createElement('style'); s.id = 'nr-css'; s.textContent = CSS; document.head.appendChild(s); }

/* ---------- painted tissue ---------- */
function epiTex() {
  const W = 2048, H = 1024, [c, g] = cvs(W, H), [b, h] = cvs(W, H); g.fillStyle = '#e7d5b8'; g.fillRect(0, 0, W, H); h.fillStyle = '#808080'; h.fillRect(0, 0, W, H);
  const wrap = (k, fn) => { for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { k.save(); k.translate(ox, oy); fn(k); k.restore(); } };
  for (let i = 0; i < 520; i++) { const x = hash(i) * W, y = hash(i + 500) * H, r = 30 + hash(i + 900) * 110, col = i % 6 === 0 ? '222,160,140' : i % 3 === 0 ? '236,206,128' : i % 2 ? '248,240,224' : '208,188,156';
    wrap(g, k => { const gr = k.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},.2)`); gr.addColorStop(1, `rgba(${col},0)`); k.fillStyle = gr; k.fillRect(x - r, y - r, 2 * r, 2 * r); });
    if (i % 4 === 0) wrap(h, k => { const gr = k.createRadialGradient(x, y, 0, x, y, r * 0.8); gr.addColorStop(0, `rgba(${i % 8 ? '255,255,255' : '0,0,0'},.16)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); k.fillStyle = gr; k.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
  for (let i = 0; i < 1500; i++) { const y0 = hash(i * 3 + 1) * H, a = 0.025 + hash(i * 7) * 0.05, light = i % 3, wv = 3 + hash(i * 13) * 6; g.strokeStyle = light ? `rgba(255,250,240,${a})` : `rgba(140,110,84,${a})`; h.strokeStyle = light ? `rgba(255,255,255,${a * 3})` : `rgba(0,0,0,${a * 3})`; g.lineWidth = h.lineWidth = 0.8 + hash(i * 11) * 2.2;
    for (const k of [g, h]) { k.beginPath(); for (let x = 0; x <= W; x += 32) { const y = y0 + Math.sin((x / W) * TAU * 2 + i) * wv + Math.sin((x / W) * TAU * 7 + i * 2) * 1.6; if (x) k.lineTo(x, y); else k.moveTo(x, y); } k.stroke(); } }
  /* fine surface vessels: wandering trunks with side twigs */
  const vessel = (x, y, ang, len, wd, depth, seed) => { let px = x, py = y, a = ang; const pts = [[px, py]]; for (let s = 0; s < len; s++) { a += (hash(seed + s * 1.7) - 0.5) * 0.5 - (a - ang) * 0.12; px += Math.cos(a) * 9; py += Math.sin(a) * 9; pts.push([px, py]); if (depth < 2 && hash(seed + s * 3.1) > 0.9) vessel(px, py, a + (hash(seed + s) > 0.5 ? 1 : -1) * (0.5 + hash(seed + s * 2) * 0.6), len * 0.4, wd * 0.55, depth + 1, seed + s * 17 + 5); }
    const col = seed % 2 < 1 ? '150,34,34' : '96,40,66'; for (const [k, st, lw] of [[g, `rgba(${col},${0.5 - depth * 0.12})`, wd], [g, 'rgba(255,170,150,.18)', wd * 0.35], [h, 'rgba(255,255,255,.35)', wd * 1.2]]) wrap(k, q => { q.strokeStyle = st; q.lineWidth = lw; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); pts.forEach(([u, v], n) => (n ? q.lineTo(u, v) : q.moveTo(u, v))); q.stroke(); }); };
  for (let i = 0; i < 9; i++) vessel(hash(i * 7.7) * W, hash(i * 3.3 + 1) * H, (hash(i * 5.1) - 0.5) * 0.5 + (i % 2 ? Math.PI : 0), 70 + hash(i) * 60, 2.6 + hash(i * 2.3) * 1.8, 0, i * 101 + 3);
  return { map: tex(c), bump: tex(b, false) };
}
function periTex() {
  const [c, g] = cvs(512, 256), [b, h] = cvs(512, 256); g.fillStyle = '#e0cfb6'; g.fillRect(0, 0, 512, 256); h.fillStyle = '#808080'; h.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 90; i++) { const x = hash(i * 1.9) * 512, y = hash(i * 4.7) * 256, r = 20 + hash(i * 7.3) * 50, col = i % 4 === 0 ? '226,170,150' : i % 2 ? '250,244,230' : '206,186,156'; for (const ox of [-512, 0, 512]) for (const oy of [-256, 0, 256]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, `rgba(${col},.22)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); } }
  for (let i = -4; i < 12; i++) { const x0 = i * 64 + hash(i + 40) * 8; for (let q = 0; q < 26; q++) { const t = q / 25, a = Math.sin(t * Math.PI) * (0.07 + hash(i + 20) * 0.04), x = x0 + q; g.strokeStyle = `rgba(255,252,244,${a})`; h.strokeStyle = `rgba(255,255,255,${a * 0.9})`; for (const k of [g, h]) { k.lineWidth = 1.6; k.beginPath(); k.moveTo(x, 0); k.lineTo(x + 128, 256); k.stroke(); } } }   /* oblique light bands seen on fresh nerve */
  for (let i = 0; i < 200; i++) { g.strokeStyle = `rgba(${i % 5 ? '170,150,122' : '196,116,106'},${0.04 + hash(i * 3) * 0.07})`; g.lineWidth = 1; g.beginPath(); const y = hash(i * 5) * 256; g.moveTo(0, y); g.lineTo(512, y + (hash(i) - 0.5) * 4); g.stroke(); }
  for (let i = 0; i < 5; i++) { let x = 0, y = hash(i * 8.3) * 256; g.strokeStyle = 'rgba(160,50,46,.42)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); const y0 = y; while (x < 512) { x += 16; y = y0 + Math.sin(x / 512 * TAU * 2 + i) * 9 + Math.sin(x / 512 * TAU * 5 + i * 3) * 3; g.lineTo(x, y); } g.stroke(); }
  return { map: tex(c), bump: tex(b, false) };
}
function sectionTex(xAt) {
  const [c, g] = cvs(512, 512), s = 256 / EXT, X = z => 256 + z * s, Y = y => 256 - y * s, ring = k => { g.beginPath(); for (let j = 0; j <= 96; j++) { const th = (TAU * j) / 96, r = Rf(xAt, th) - k; g.lineTo(X(r * Math.cos(th)), Y(r * Math.sin(th))); } g.closePath(); };
  g.fillStyle = '#d9bd76'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { const x = hash(i * 1.7) * 512, y = hash(i * 4.3 + 2) * 512, r = 6 + hash(i * 8.1) * 9, gr = g.createRadialGradient(x - 2, y - 2, 0, x, y, r); gr.addColorStop(0, 'rgba(250,228,150,.95)'); gr.addColorStop(1, 'rgba(214,180,96,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  for (let i = 0; i < 9; i++) { const a = hash(i * 3.3) * TAU, r = (2.6 + hash(i * 6.1) * 2.6) * s; g.fillStyle = i % 2 ? '#a33a32' : '#6f2c3c'; g.beginPath(); g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 2.5 + hash(i) * 3, 0, TAU); g.fill(); }
  g.strokeStyle = '#ead9bf'; g.lineWidth = WALL * s * 2; ring(0); g.stroke(); g.strokeStyle = 'rgba(150,120,90,.5)'; g.lineWidth = 1.5; ring(WALL); g.stroke();
  FASC.forEach((F, k) => { const x = X(F.z), y = Y(F.y), r = F.r * s; g.fillStyle = '#f3ead8'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    for (let i = 0; i < r * r * 0.13; i++) { const a = hash(i * 2.1 + k) * TAU, d = Math.sqrt(hash(i * 3.7 + k * 5)) * (r - 5), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; g.fillStyle = '#fdf9ef'; g.beginPath(); g.arc(px, py, 2.4, 0, TAU); g.fill(); g.fillStyle = '#b89858'; g.beginPath(); g.arc(px, py, 0.9, 0, TAU); g.fill(); }
    g.strokeStyle = '#c2ad8c'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, r - 1.5, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r - 4, 0, TAU); g.stroke(); });
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function fascEndTex() {
  const [c, g] = cvs(128, 128); g.fillStyle = '#f3ead8'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) { const a = hash(i * 2.1) * TAU, d = Math.sqrt(hash(i * 3.7)) * 56, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d; g.fillStyle = '#fdf9ef'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); g.fillStyle = '#b89858'; g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); }
  g.strokeStyle = '#c2ad8c'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.stroke(); const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function studioEnv(renderer) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.BoxGeometry(80, 80, 80), new THREE.MeshBasicMaterial({ color: 0x10131b, side: THREE.BackSide })));
  const panel = (w, h, x, y, z, col, gain) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(gain), side: THREE.DoubleSide, toneMapped: false })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(30, 14, -10, 26, 16, 0xffffff, 6); panel(10, 28, 30, 8, 10, 0xbcd0ff, 3); panel(22, 10, 0, 12, -32, 0xfff1dc, 2.6); panel(12, 12, -30, 0, -4, 0xffffff, 1.4); panel(36, 6, 0, -30, 6, 0xffd9c0, 0.8);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.035).texture; p.dispose(); return t;
}

/* ---------- geometry ---------- */
/* a tube wall between x0 and x1; P(x, th, inner, out) writes the point of its outer (0) or inner (1) surface; w0/w1 close the wall at either end */
function shell(x0, x1, nx, nth, P, tu, vr, w0, w1) {
  const UV = [], I = [], M = [], n1 = nth + 1, N = (nx + 1) * n1;
  for (let s = 0; s < 2; s++) for (let i = 0; i <= nx; i++) for (let j = 0; j <= nth; j++) { const x = x0 + ((x1 - x0) * i) / nx; M.push(x, -Math.PI + (TAU * j) / nth, s); UV.push(x / tu, (j / nth) * vr); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nth; j++) { const a = i * n1 + j, b = a + n1, c = b + 1, d = a + 1; I.push(a, b, d, b, c, d, a + N, d + N, b + N, b + N, d + N, c + N); }
  let rows = (nx + 1) * 2; const wall = (i, flip) => { const base = rows * n1; for (let s = 0; s < 2; s++) for (let j = 0; j <= nth; j++) { const k = (s * N + i * n1 + j) * 3; M.push(M[k], M[k + 1], s); UV.push(UV[(k / 3) * 2], UV[(k / 3) * 2 + 1]); } rows += 2; for (let j = 0; j < nth; j++) { const a = base + j, d = a + 1, a2 = a + n1, d2 = d + n1; flip ? I.push(a, a2, d, d, a2, d2) : I.push(a, d, a2, d, d2, a2); } };
  if (w0) wall(0, false); if (w1) wall(nx, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(M.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.userData = { M, n1, rows }; reshape(g, P); return g;
}
const _o = [0, 0, 0];
function reshape(g, P) {
  const { M, n1, rows } = g.userData, p = g.attributes.position;
  for (let k = 0; k < p.count; k++) { P(M[k * 3], M[k * 3 + 1], M[k * 3 + 2], _o); p.setXYZ(k, _o[0], _o[1], _o[2]); }
  p.needsUpdate = true; g.computeVertexNormals(); const n = g.attributes.normal;
  for (let r = 0; r < rows; r++) { const a = r * n1, b = a + n1 - 1, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }   /* no shading seam where the tube closes */
  n.needsUpdate = true; g.computeBoundingSphere();
}
function capGeo(x, out) {
  const P = [x, 0, 0], UV = [0.5, 0.5], I = [], n = 96;
  for (let j = 0; j <= n; j++) { const th = -Math.PI + (TAU * j) / n, r = Rf(x, th) - 0.03, y = r * Math.sin(th), z = r * Math.cos(th); P.push(x, y, z); UV.push(0.5 + z / EXT / 2, 0.5 + y / EXT / 2); }
  for (let j = 0; j < n; j++) out > 0 ? I.push(0, j + 2, j + 1) : I.push(0, j + 1, j + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function needleGeo(L, r, b) {
  const P = [], I = [], n = 24, xs = [-L, -b - 0.02, -b * 0.8, -b * 0.6, -b * 0.4, -b * 0.2, 0];
  xs.forEach(xk => { for (let j = 0; j < n; j++) { const a = (TAU * j) / n; P.push(Math.min(xk, (-b * (1 - Math.cos(a))) / 2), r * Math.cos(a) - r, r * Math.sin(a)); } });
  for (let k = 0; k < xs.length - 1; k++) for (let j = 0; j < n; j++) { const a = k * n + j, b2 = k * n + ((j + 1) % n), c = a + n, d = b2 + n; I.push(a, c, b2, b2, c, d); }
  const side = I.length, base = P.length / 3, last = (xs.length - 1) * n; P.push(-b / 2, -r, 0); for (let j = 0; j < n; j++) I.push(base, last + j, last + ((j + 1) % n));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.addGroup(0, side, 0); g.addGroup(side, I.length - side, 1); g.computeVertexNormals(); return g;
}

export function mountNerveReal(host, opts = {}) {
  ensureCss();
  const refs = opts.refs || {}, still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches), touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const cite = keys => [...new Set((keys || []).flatMap(k => [].concat(refs[k] ?? [])))].sort((a, b) => a - b).map(n => `<a class="cite" href="#ref-${n}">${n}</a>`).join('');
  const chips = from => STATES.map((s, i) => [s, i]).filter(([s]) => (from === 'g') === (s.g != null)).map(([s, i]) => `<button type="button" data-s="${i}">${s.chip}</button>`).join('');
  host.innerHTML = `<div class="nr"><h3>One nerve in 3D: the injury and the needle</h3>
  <p class="nr-sub">${touch ? 'Drag sideways to rotate.' : 'Drag to rotate.'} For the injuries, the outer sheath has been drawn back from the middle of the nerve, and so has the sheath of one fascicle, so that the nerve fibres can be seen. For the needle steps, the sheaths are back in place. Pick a type of injury, or follow the needle step by step.</p>
  <div class="nr-grid"><div class="nr-stage"><canvas role="img" aria-label="Rotatable model of a nerve"></canvas><div class="nr-marks" aria-hidden="true"></div><span class="nr-tag">Illustrative model · sheaths drawn back for teaching · not a real specimen</span><span class="nr-ends" data-o="ends"><span><span aria-hidden="true">· </span>towards the spinal cord</span><span>towards the muscle or skin<span aria-hidden="true"> ·</span></span></span></div>
  <div class="nr-side"><div class="nr-row" role="group" aria-label="Type of injury"><span class="nr-lab">The injury</span>${chips('g')}</div>
    <div class="nr-row" role="group" aria-label="The needle and the injection, step by step"><span class="nr-lab">The needle and the injection: a pathology lesson, not a technique</span>${chips('n')}</div>
    <div class="nr-text" data-o="text"></div>
    <div class="nr-row" role="group" aria-label="View"><span class="nr-lab">View</span>${VIEWS.map((v, i) => `<button type="button" data-v="${i}" aria-pressed="${i === 0}">${v[0]}</button>`).join('')}</div>
  </div></div><span class="nr-sr" aria-live="polite" data-o="sr"></span></div>`;
  const $ = k => host.querySelector(`[data-o="${k}"]`), canvas = host.querySelector('canvas'), stage = host.querySelector('.nr-stage'), marks = host.querySelector('.nr-marks');
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { host.innerHTML = '<p class="note" style="color:#C9D5EE">This 3D figure could not start in this browser. The table further down gives the grades in words.</p>'; return null; }
  try {
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.environment = studioEnv(renderer); const cam = new THREE.PerspectiveCamera(30, 1, 1, 300); scene.add(cam);
  scene.add(new THREE.HemisphereLight(0xe6ebff, 0x2a1c14, 0.45));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.9); key.position.set(-14, 26, 22); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -32, right: 32, top: 16, bottom: -16, near: 2, far: 90 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; key.shadow.radius = 5; scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc0ff, 1.0); rim.position.set(16, 8, -20); scene.add(rim);
  const head = new THREE.DirectionalLight(0xfff0e0, 0.5); cam.add(head);                                                          /* a lamp that travels with the viewer, so the inside is never in the dark */

  const epi = epiTex(), peri = periTex();
  const wet = o => new THREE.MeshPhysicalMaterial({ roughness: 0.46, clearcoat: 0.65, clearcoatRoughness: 0.26, sheen: 0.7, sheenColor: new THREE.Color(0xffd9c0), sheenRoughness: 0.5, emissive: 0x2a120c, emissiveIntensity: 0.35, side: THREE.DoubleSide, ...o });
  const mEpi = wet({ map: epi.map, bumpMap: epi.bump, bumpScale: 1.6 }), mEpiMid = [0, 1].map(() => wet({ map: epi.map, bumpMap: epi.bump, bumpScale: 1.6, transparent: true }));
  const pOpt = { map: peri.map, bumpMap: peri.bump, bumpScale: 0.5, roughness: 0.3, clearcoat: 0.95, clearcoatRoughness: 0.16, emissiveIntensity: 0.25 }, mPeri = wet(pOpt), mPeriMid = wet({ ...pOpt, transparent: true });
  const mFat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.18, emissive: 0x2c1c02, emissiveIntensity: 0.3 });
  const mMyelin = new THREE.MeshPhysicalMaterial({ color: 0xfbf4e4, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.15, emissive: 0x201608, emissiveIntensity: 0.3 }), mAxon = new THREE.MeshStandardMaterial({ color: 0xe0a94c, roughness: 0.45 });
  const mBead = new THREE.MeshStandardMaterial({ color: 0xcdbf93, roughness: 0.75 }), mTube = new THREE.MeshPhysicalMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.22, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const faceMat = x => new THREE.MeshPhysicalMaterial({ map: sectionTex(x), roughness: 0.42, clearcoat: 0.75, clearcoatRoughness: 0.22, side: THREE.DoubleSide }), mFascEnd = new THREE.MeshPhysicalMaterial({ map: fascEndTex(), roughness: 0.42, clearcoat: 0.75, side: THREE.DoubleSide });
  const mSteel = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.18, metalness: 1 }), mLumen = new THREE.MeshStandardMaterial({ color: 0x3a3e46, roughness: 0.45, metalness: 0.8 });
  const mFluid = new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transmission: 1, roughness: 0.05, ior: 1.33, thickness: 2.6, attenuationColor: new THREE.Color(0x3fa8ff), attenuationDistance: 1.6, emissive: 0x0a3a66, emissiveIntensity: 0.5, clearcoat: 1, clearcoatRoughness: 0.05 });
  const mScar = wet({ color: 0xe6c9b4, map: epi.map, bumpMap: epi.bump, bumpScale: 2.2, roughness: 0.55, clearcoat: 0.45 });
  const vMat = (col, t) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.32, clearcoat: 0.8, transparent: t });

  const root = new THREE.Group(); scene.add(root); const halves = [new THREE.Group(), new THREE.Group()]; root.add(halves[0], halves[1]);
  const mesh = (parent, geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const dummy = new THREE.Object3D(), put = (im, i, x, y, z, sx, sy, sz) => { dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); };
  const capsule = new THREE.CapsuleGeometry(0.125, PITCH - 0.42, 3, 10); capsule.rotateZ(-Math.PI / 2); const axonG = new THREE.CylinderGeometry(0.052, 0.052, PITCH + 0.02, 6); axonG.rotateZ(-Math.PI / 2);
  const tubeG = new THREE.CylinderGeometry(0.155, 0.155, PITCH + 0.02, 9, 1, true); tubeG.rotateZ(-Math.PI / 2); const beadG = new THREE.SphereGeometry(1, 9, 7), lobG = new THREE.SphereGeometry(1, 8, 6);
  const epiOut = [], epiMid = [], periOut = [], periMid = [], fasc = [[], []], sets = [], midVessels = [[], []], endCaps = [];
  const Pepi = lip => (x, th, inner, o) => { const a = Math.max(0, Math.abs(x) - EX), rf = Rf(x, th); let r = rf - inner * WALL - lip * (rf - WALL - BUNDLE - 0.05) * Math.exp(-a / 0.9); if (!inner) r += lip * cuffE(a, th);   /* at its edge the sleeve hugs the bundle, then swells into the roll */
    o[0] = x + Math.sign(x) * lip * edgeE(th) * Math.exp(-a / 2.5); o[1] = r * Math.sin(th); o[2] = r * Math.cos(th); };
  const Pmid = dent => (x, th, inner, o) => { const dx = x - ENTRY.x, dt = (th - E_TH) * R0, r = Rf(x, th) - inner * WALL - dent * Math.exp(-(dx * dx + dt * dt) / 1.7); o[0] = x; o[1] = r * Math.sin(th); o[2] = r * Math.cos(th); };
  const Pfas = (F, k, lip) => (x, th, inner, o) => { const a = Math.max(0, Math.abs(x) - FX), w = wob(k, x); let r = F.r + 0.04 * Math.sin(x * 0.7 + th * 2 + k) + 0.025 * Math.sin(x * 1.9 - th * 3 + k * 2) - inner * 0.12; if (!inner) r += lip * cuffF(a, th);
    o[0] = x + Math.sign(x) * lip * edgeF(th) * Math.exp(-a / 1.2); o[1] = w[0] + r * Math.sin(th); o[2] = w[1] + r * Math.cos(th); };
  const VES = [[1.36, 0xb5372f, 0.11, 0.4], [-1.42, 0x6c2a3a, 0.13, 2.1], [2.45, 0xb5372f, 0.085, 4.0], [-2.7, 0x6c2a3a, 0.095, 5.2], [0.25, 0xa8342e, 0.07, 1.3]];
  const vesselPts = (a, b, t0, rad, ph) => { const pts = [], n = Math.ceil((b - a) / 0.75); for (let q = 0; q <= n; q++) { const x = a + ((b - a) * q) / n, th = t0 + 0.2 * Math.sin(x * 0.33 + ph) + 0.06 * Math.sin(x * 1.3 + ph), r = Rf(x, th) + rad * 0.3 - (Math.abs(Math.abs(x) - EX) < 0.01 || q === 0 || q === n ? rad * 2.2 : 0); pts.push(V(x, r * Math.sin(th), r * Math.cos(th))); } return new THREE.CatmullRomCurve3(pts); };
  for (const hi of [0, 1]) {
    const h = hi ? 1 : -1, G = halves[hi], xa = hi ? 0 : -HALF, xb = hi ? HALF : 0, oa = hi ? EX : -HALF, ob = hi ? HALF : -EX, ma = hi ? 0 : -EX, mb = hi ? EX : 0;
    epiOut.push(mesh(G, shell(oa, ob, 56, 128, Pepi(1), 22, 2, !hi, !!hi), mEpi)); epiMid.push(mesh(G, shell(ma, mb, 27, 128, Pmid(0), 22, 2, false, false), mEpiMid[hi]));
    mesh(G, capGeo(h * HALF, h), faceMat(h * HALF), false); if (!hi) { const cut = mesh(G, capGeo(0.02, 1), faceMat(0), false); cut.visible = false; endCaps.push(cut); }
    FASC.forEach((F, k) => { const fg = new THREE.Group(); fg.position.set(0, F.y, F.z); G.add(fg); fasc[hi].push(fg);
      if (k) { mesh(fg, shell(xa, xb, 40, 40, Pfas(F, k, 0), 3, 3, false, false), mPeri); if (hi) { const e = mesh(fg, new THREE.CircleGeometry(F.r - 0.02, 32), mFascEnd, false); e.rotation.y = -Math.PI / 2; e.position.set(-0.015, wob(k, 0)[0], wob(k, 0)[1]); e.visible = false; endCaps.push(e); } }
      else { const fo = hi ? FX : -HALF, fb = hi ? HALF : -FX; periOut.push(mesh(fg, shell(fo, fb, 48, 48, Pfas(F, 0, 1), 3, 3, !hi, !!hi), mPeri)); periMid.push(mesh(fg, shell(hi ? 0 : -FX, hi ? FX : 0, 12, 48, Pfas(F, 0, 0), 3, 3, false, false), mPeriMid)); } });
    /* fatty tissue between the fascicles: many small lobules that fill the grooves */
    const lob = [], per = touch ? 110 : 210; for (let x = Math.max(xa, -EX - 1.4) + 0.25; x < Math.min(xb, EX + 1.4); x += 0.5) for (let n = 0; n < per; n++) { const sd = x * 31.7 + n * 7.3, a = hash(sd) * TAU, s = 0.17 + hash(sd + 2) * 0.24, rad = Math.sqrt(hash(sd + 1)) * (BUNDLE - s), y = rad * Math.sin(a), z = rad * Math.cos(a); if (FASC.some((F, k) => { const w = wob(k, x); return Math.hypot(y - F.y - w[0], z - F.z - w[1]) < F.r + s * 0.3 + (k ? 0 : 0.5); })) continue; lob.push([x + (hash(sd + 3) - 0.5) * 0.5, y, z, s]); }
    const lim = new THREE.InstancedMesh(lobG, mFat, lob.length); lob.forEach(([x, y, z, s], i) => { dummy.rotation.set(hash(i) * 3, hash(i * 2) * 3, 0); put(lim, i, x, y, z, s * 1.25, s * 0.9, s * 0.95); lim.setColorAt(i, new THREE.Color().setHSL(0.108 + hash(i * 3.1) * 0.022, 0.74 + hash(i * 7.7) * 0.18, 0.52 + hash(i * 1.3) * 0.12)); }); dummy.rotation.set(0, 0, 0); lim.receiveShadow = true; lim.castShadow = true; G.add(lim);
    [[1.95, 3.0, 0x9c302b, 0.05, 0.3], [-2.05, 2.85, 0x64283a, 0.055, 1.9], [-0.2, -4.2, 0x9c302b, 0.05, 3.1], [4.1, -0.1, 0x64283a, 0.045, 4.4]].forEach(([gy, gz, col, rad, ph]) => { const pts = [], va = Math.max(xa, -EX - 1.2), vb = Math.min(xb, EX + 1.2), n = Math.ceil((vb - va) / 0.5); for (let q = 0; q <= n; q++) { const x = va + ((vb - va) * q) / n; pts.push(V(x, gy + 0.2 * Math.sin(x * 0.7 + ph) + 0.1 * Math.sin(x * 2.3 + ph * 2), gz + 0.14 * Math.cos(x * 0.55 + ph) + 0.06 * Math.sin(x * 1.9 + ph))); } mesh(G, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, rad, 6), vMat(col, false), false); });
    /* vessels lying on the outer sheath */
    VES.forEach(([t0, col, rad, ph]) => { mesh(G, new THREE.TubeGeometry(vesselPts(hi ? EX + 2.6 : oa, hi ? ob : -EX - 2.6, t0, rad, ph), 80, rad, 7), vMat(col, false), false); const m = mesh(G, new THREE.TubeGeometry(vesselPts(ma, mb, t0, rad, ph), 40, rad, 7), vMat(col, true), false); midVessels[hi].push(m); });
    /* the fibres of fascicle 0 */
    const fg0 = fasc[hi][0], nodes = []; FIB.forEach(f => { for (let x = -9 + f.ph; x < 9; x += PITCH) if ((x < 0) === !hi) { const w = wob(0, x); nodes.push({ f, x, y: f.y + w[0] + 0.045 * Math.sin(x * 0.9 + f.k), z: f.z + w[1] + 0.045 * Math.cos(x * 0.8 + f.k * 2) }); } });
    const my = new THREE.InstancedMesh(capsule, mMyelin, nodes.length), ax = new THREE.InstancedMesh(axonG, mAxon, nodes.length), tu = new THREE.InstancedMesh(tubeG, mTube, nodes.length), be = new THREE.InstancedMesh(beadG, mBead, nodes.length * 2);
    my.castShadow = true; my.receiveShadow = true; be.receiveShadow = true; nodes.forEach((n, i) => my.setColorAt(i, new THREE.Color().setHSL(0.11 + hash(i * 1.9) * 0.02, 0.4, 0.88 + hash(i * 2.7) * 0.08))); fg0.add(ax, my, be, tu); sets.push({ nodes, my, ax, tu, be });
  }
  /* neuroma on the upper stump, needle, fluid */
  const bulbG = new THREE.SphereGeometry(1, 64, 44); { const p = bulbG.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + 0.07 * Math.sin(v.x * 4 + v.y * 3) + 0.06 * Math.sin(v.y * 6 - v.z * 4) + 0.04 * Math.sin(v.z * 10 + v.x * 6) + 0.02 * Math.sin(v.y * 17 + v.z * 13); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } bulbG.computeVertexNormals(); }
  const bulb = mesh(halves[0], bulbG, mScar); bulb.position.set(0.5, 0, 0); bulb.scale.setScalar(0.001);
  const nG = needleGeo(46, 0.3, 1.6), needle = mesh(root, nG, [mSteel, mLumen]), ghost = mesh(root, nG, [new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.3, metalness: 1, transparent: true, opacity: 0.32 }), mLumen], false);
  const d3 = T3.clone().sub(ENTRY).normalize(), d4 = T4.clone().sub(ENTRY).normalize(), X1 = V(1, 0, 0);
  ghost.position.set(NX + 2.4, -6.75, 4.3); ghost.quaternion.setFromUnitVectors(X1, V(0.42, -0.2, -0.88).normalize());              /* a path that passes beside the nerve */
  const bleb = mesh(root, new THREE.SphereGeometry(1, 28, 18), mFluid, false); bleb.position.set(NX + 0.3, 2.1, 3.05);
  const fluidG = new THREE.CapsuleGeometry(1.62, 6.2, 8, 24); fluidG.rotateZ(-Math.PI / 2); const fluid = mesh(root, fluidG, mFluid, false); fluid.position.set(NX + 0.3, FASC[0].y + wob(0, NX + 0.3)[0], FASC[0].z + wob(0, NX + 0.3)[1]);
  const pf = FIB.filter(f => Math.hypot(f.y, f.z) > 1.0).filter((f, i) => i % 3 === 0).slice(0, 12), pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0x7fe9ff, toneMapped: false }), pf.length); root.add(pulses);

  /* ---------- state ---------- */
  let cur = 0, az = 0.42, el = 0.27, tAz = az, tEl = el, zoom = 1, tZoom = 1, auto = !still, drag = null, vis = true, w = 0, h = 0, dirty = true, lastDent = -1, lastLip = [-1, -1, -1], flipped = null;
  const tgt = V(0, 0.3, 0), tTgt = tgt.clone(), K = { gap: 0, neuroma: 0, epiA: 0, epiB: 0, lipA: 1, lipB: 1, lipF: 1, fas: 0, needle: 0, tip: -3.4, aim: 0, dent: 0, bleb: 0, fluid: 0, swell: 0, push: 0, ghost: 0 }, T = { ...K }, t0 = performance.now();
  function applyFibres(id) {
    for (const s of sets) { s.nodes.forEach((n, i) => { const m = modeOf(id, n.f, n.x), tubes = id === 'g0' || (id === 'g2' && m !== 'ok') || (id === 'g5' && m === 'beads'), thin = m === 'bare' && (i + n.f.k) % 3 === 0, mk = m === 'ok' ? 1 : thin ? 0.5 : 0;
        const fs = n.f.s; put(s.my, i, n.x, n.y, n.z, mk ? (thin ? 0.55 : 1) : 0, mk * fs, mk * fs); const a = m === 'ok' || m === 'bare' ? 1 : 0; put(s.ax, i, n.x, n.y, n.z, a, a * fs, a * fs); const t = tubes ? 1 : 0; put(s.tu, i, n.x, n.y, n.z, t, t * fs, t * fs);
        for (let b = 0; b < 2; b++) { const on = m === 'beads' && hash(i * 5.3 + b) > 0.18, q = hash(i * 9.1 + b * 3); put(s.be, i * 2 + b, n.x + (b - 0.5) * 0.9 + (q - 0.5) * 0.25, n.y + (hash(i + b) - 0.5) * 0.06, n.z, on ? 0.17 + q * 0.13 : 0, on ? 0.105 * fs : 0, on ? 0.105 * fs : 0); } });
      for (const im of [s.my, s.ax, s.tu, s.be]) im.instanceMatrix.needsUpdate = true; }
  }
  function show(i, quiet) {
    cur = i; const s = STATES[i], src = s.g != null ? GRADES.find(q => q.g === s.g) : STEPS[s.n], pose = POSE[s.id];
    for (const k in T) T[k] = pose[k] != null ? pose[k] : k === 'tip' ? T.tip : 0;
    applyFibres(s.id); host.querySelector('.nr-tag').textContent = s.g != null ? 'Illustrative model · constructed from published descriptions · sheaths drawn back · not a real specimen' : 'Illustrative model · constructed from published descriptions · a pathology lesson, not a technique';
    host.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.s === i)));
    const key = `<ol class="nr-key">${s.use.map(([k], n) => `<li><b>${n + 1}</b><span>${src.labels[k]}</span></li>`).join('')}</ol>`;
    $('text').innerHTML = s.g != null
      ? `<span class="nr-eye">${src.seddon ? 'Sunderland ' + src.head.replace('Grade', 'grade') : 'Before any injury'}</span><h4>${s.g ? s.chip : src.head}</h4><p>${src.cap} ${cite(src.c)}</p>${key}<p class="nr-note"><span class="nr-dot"></span>The blue dots stand for signals travelling from the spinal cord towards the muscle.${s.g === 1 ? ' Below the lesion the fibres still conduct if they are stimulated there.' : ''}${s.g === 2 ? ' Grades III and IV, where the tubes and then the fascicle are also broken, are in the next figure.' : ''}${s.g === 5 ? ' The sheath of the lower stump is drawn back to show the fibres.' : ''}</p>`
      : `<span class="nr-eye">Step ${s.n + 1} of 6 · a pathology lesson, not a technique</span><h4>${src.head}</h4>${key}${src.ev.map(([b, t, c]) => `<p class="nr-ev"><i style="background:${BADGE[b]}">${b}</i>${t} ${cite(c)}</p>`).join('')}${s.n === 2 ? '<p class="nr-note">The outer sheath is shown see-through from this step on.</p>' : s.n > 2 ? '<p class="nr-note">The outer sheath and the sheath of this fascicle are shown see-through.</p>' : ''}${s.n === 5 ? '<p class="nr-note">Some undamaged fibres at the front are left out over a short length, so that the wedge behind them can be seen.</p>' : ''}${s.n >= 4 ? '<p class="nr-note">The tissue changes in steps 5 and 6 come from animal studies. No human tissue study of a block injection inside a fascicle was found.</p>' : ''}`;
    marks.innerHTML = s.use.map((u, n) => `<span class="nr-mark">${n + 1}</span>`).join('');
    canvas.setAttribute('aria-label', `Rotatable model of a nerve. ${s.g != null ? (src.seddon || 'Healthy nerve') + '. ' + src.cap : 'Needle step ' + (s.n + 1) + ': ' + src.head + '.'}`);
    if (!quiet) $('sr').textContent = s.g != null ? `${s.chip}. ${src.cap}` : `Step ${s.n + 1}. ${src.head}.`; dirty = true;
  }
  function size() { const W = stage.clientWidth || 300, H = canvas.clientHeight || 560; if (W !== w || H !== h) { w = W; h = H; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = true; } }
  const pv = new THREE.Vector3(), near = (a, b) => Math.abs(a - b) > 0.004;
  function frame(now) {
    requestAnimationFrame(frame); if (!vis) return; size(); const t = (now - t0) / 1000, id = STATES[cur].id; let moving = false, shaped = false;
    for (const k in K) { const d = T[k] - K[k]; if (Math.abs(d) > 1e-3) { K[k] += d * (still ? 1 : 0.1); moving = true; } else K[k] = T[k]; }
    if (auto) tAz = 0.42 + 0.5 * Math.sin(t * 0.25);
    const camMove = Math.abs(tAz - az) + Math.abs(tEl - el) + Math.abs(tZoom - zoom) + tgt.distanceTo(tTgt) > 1e-4; az += (tAz - az) * 0.12; el += (tEl - el) * 0.12; zoom += (tZoom - zoom) * 0.12; tgt.lerp(tTgt, 0.12);
    const dist = 70 * zoom * Math.max(1, 0.95 / cam.aspect); cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * dist, tgt.y + Math.sin(el) * dist, tgt.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(tgt);
    endCaps.forEach(f => { f.visible = K.gap > 0.02; }); halves[0].position.x = -1.2 * K.gap; halves[1].position.set(4.4 * K.gap, -0.5 * K.gap, 0); halves[1].rotation.z = -0.05 * K.gap; bulb.scale.set(Math.max(0.001, 3.1 * K.neuroma), Math.max(0.001, 7 * K.neuroma), Math.max(0.001, 7 * K.neuroma));
    [K.epiA, K.epiB].forEach((o, hi) => { mEpiMid[hi].opacity = o; mEpiMid[hi].depthWrite = o > 0.6; epiMid[hi].visible = o > 0.02; epiMid[hi].castShadow = o > 0.6; midVessels[hi].forEach(v => { v.visible = o > 0.02; v.material.opacity = Math.min(1, o * 2.5); }); });
    mPeriMid.opacity = K.fas; mPeriMid.depthWrite = K.fas > 0.6; periMid.forEach(p => { p.visible = K.fas > 0.02; p.castShadow = K.fas > 0.6; });
    [K.lipA, K.lipB].forEach((l, hi) => { if (near(l, lastLip[hi])) { lastLip[hi] = l; reshape(epiOut[hi].geometry, Pepi(l)); shaped = true; } });
    if (near(K.lipF, lastLip[2])) { lastLip[2] = K.lipF; periOut.forEach(p => reshape(p.geometry, Pfas(FASC[0], 0, K.lipF))); shaped = true; }
    if (near(K.dent, lastDent)) { lastDent = K.dent; epiMid.forEach(p => reshape(p.geometry, Pmid(K.dent))); shaped = true; }
    const dir = d3.clone().lerp(d4, K.aim).normalize(), end = T3.clone().lerp(T4, K.aim), tip = K.tip >= 1 ? end : ENTRY.clone().addScaledVector(d3, Math.min(K.tip, 0.5)).lerp(end, Math.max(0, (K.tip - 0.5) * 2));
    needle.visible = K.needle > 0.02; needle.position.copy(tip).addScaledVector(dir, -(1 - K.needle) * 16); needle.quaternion.setFromUnitVectors(X1, dir); ghost.visible = K.ghost > 0.05; ghost.material[0].opacity = 0.32 * K.ghost;
    bleb.visible = K.bleb > 0.02; bleb.scale.set(1.6 * K.bleb, 0.6 * K.bleb, 0.9 * K.bleb); fluid.visible = K.fluid > 0.02; fluid.scale.set(Math.max(0.01, K.fluid), 0.3 + 0.7 * K.fluid, 0.3 + 0.7 * K.fluid);
    fasc.forEach(f => { f[0].position.y = FASC[0].y - 0.26 * K.push; f[1].position.y = FASC[1].y + 0.3 * K.push; f[2].position.y = FASC[2].y - 0.12 * K.push; f[0].scale.set(1, 1 + 0.13 * K.swell, 1 + 0.13 * K.swell); });
    const stop = id === 'g0' ? 99 : id === 'g1' ? -2.2 : id === 'g2' ? -0.7 : id === 'g5' ? -2.4 : -99, span = 18;
    pf.forEach((f, i) => { const x = still ? -6 + ((i * 1.37) % 5) : -9 + ((t * 6 + i * 2.3) % span), on = x < stop && x < 9 ? 1 : 0; const w = wob(0, x); put(pulses, i, x + (x < 0 ? halves[0].position.x : halves[1].position.x), FASC[0].y + f.y + w[0], FASC[0].z + f.z + w[1], on, on, on); }); pulses.instanceMatrix.needsUpdate = true;
    const running = stop > -99 && !still, R = canvas.getBoundingClientRect(), ms = marks.children;
    STATES[cur].use.forEach(([, p], n) => { pv.set(p[0], p[1], p[2]).project(cam); const m = ms[n]; if (!m) return; m.style.left = ((pv.x + 1) / 2) * R.width + 'px'; m.style.top = ((1 - pv.y) / 2) * R.height + 'px'; m.style.display = pv.z < 1 ? '' : 'none'; });
    const fl = pv.set(-HALF, 0, 0).project(cam).x > pv.clone().set(HALF, 0, 0).project(cam).x; if (fl !== flipped) { flipped = fl; $('ends').classList.toggle('flip', fl); }
    if (dirty || moving || shaped) renderer.shadowMap.needsUpdate = true;
    if (dirty || moving || shaped || camMove || auto || running) { renderer.render(scene, cam); dirty = false; }
  }
  canvas.addEventListener('pointerdown', e => { auto = false; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ } drag = { x: e.clientX, y: e.clientY, az: tAz, el: tEl }; canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => { if (!drag) return; tAz = drag.az - (e.clientX - drag.x) * 0.008; tEl = Math.min(1.35, Math.max(-0.6, drag.el + (e.clientY - drag.y) * 0.006)); host.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', 'false')); });
  const endDrag = () => { drag = null; canvas.style.cursor = 'grab'; }; canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
  const look = (a, e, z, x = 0, y = 0.3, zz = 0, snap = false) => { auto = false; tAz = a; tEl = e; tZoom = z; tTgt.set(x, y, zz); if (snap || still) { az = a; el = e; zoom = z; tgt.copy(tTgt); } dirty = true; };
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !host.contains(b)) return; if (b.dataset.s) show(+b.dataset.s); else if (b.dataset.v) { const v = VIEWS[+b.dataset.v]; look(v[1] + Math.round((az - v[1]) / TAU) * TAU, v[2], v[3], v[4], v[5], v[6]); host.querySelectorAll('[data-v]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); } });
  if (window.IntersectionObserver) new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; dirty = true; }).observe(stage);
  show(0, true); requestAnimationFrame(frame);
  return { show, look, state: () => STATES[cur].id, debug: { scene, cam, renderer, K, T } };
  } catch (e) { console.error('nervereal', e); try { renderer.dispose(); } catch (err) { /* nothing to free */ } host.innerHTML = '<p class="note" style="color:#C9D5EE">This 3D figure could not start in this browser. The table further down gives the grades in words.</p>'; return null; }
}
