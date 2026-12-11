/* NORA² erector spinae plane (ESP) block: interactive 3D anatomy explorer. LAB DRAFT for clinical sign-off.
   ADULT anatomy only (Z-Anatomy on BodyParts3D, CC BY-SA 4.0 / CC BY-SA 2.1 JP; skin: BodyParts3D). There is no child muscle
   model and these meshes are never scaled to look like a child. Fibre lines are illustrative. Nothing here is clinically
   validated and no measurement taken from the model is shown as a number.

   Data (all read-only): media/model3d/esp/esp.json (merged manifest, loaded first), bones.bin, bones_full.bin, fibre/*.bin,
   group.json (the opening view), info.json (names, attachments, captions, tour, sources); skin from media/model3d/skin2_*.wasm;
   humerus and clavicle are NOT in the ESP bone set. They can be shown for context from the site atlas (media/model3d/bone_*.wasm)
   with opts.armBones = true, but that costs 6.9 MB and takes the scene over its 25 MB budget, so it is off by default.
   Look and behaviour follow assets/blockscene3d.js (dark stage, pale real bones, ghosted context, tags, sources at the foot).

   Usage:
     import { mountEspScene } from './esp3d.js';
     const s = mountEspScene(el, { view: 'group' });      // opts: view, layer, side, labels, isolate, columns, select, tour, still,
     await s.ready;                                       //       preload (default true), armBones (default false), zoom, az, el
     s.setLayer(4); s.setSide('both'); s.setView('thoracic'); s.setLabels(true); s.isolate('erector'); s.setColumns(true);
     s.select('longissimus_thoracis_r'); s.setTourStep(5); s.tourLength(); s.dispose();

   What is on screen:
     view 'group' (default)  whole skeleton from behind, erector spinae group on the patient's right, multifidus alone on the left,
                             two leader labels, a dashed arc at about T9 to T10, T5 marked as the block level.
     layers 0..6             0 skin, 1 trapezius and latissimus dorsi, 2 rhomboids and levator scapulae, 3 serratus posterior and
                             splenius, 4 erector spinae, 5 deep muscles, 6 bone. setLayer(n) removes every layer above n on the
                             peeled side (right by default; the left stays intact as the reference; setSide('both') peels both).
     isolate('erector')      the three columns on the skeleton, rib cage ghosted, spine solid.
   Events on el (bubbling): 'nora-esp-tour' { index, id, n, of, caption, pending }, 'nora-esp-state' { state }, 'nora-esp-select' { id }.

   BLOCK MODE (the probe, the scan plane, the opened cut, the needle, the fluid, the nerves). Data: cuts.json (the true section of
   every structure in the two scan planes, needle paths, nerve crossings), nerves.source.json, nerves.constructed.json; loaded on
   first use. The group view stays the opening view; the "Anatomy | Block" switch in the heading goes there and back.
     s.setMode('anatomy' | 'block')   block: probe on the skin over T5, long-axis plane, right side peeled to bone under a ghost skin
     s.setPlane('long' | 'short' | null)   long = parasagittal over the transverse processes, short = transverse through T5. The plane
                               and the probe turn; the camera moves only when the new plane would be hidden.
     s.setCut(true | false)    takes away what lies on the viewer's side of the plane and draws the true section on it
     s.setNeedle(phase)        'idle', 'skin', 'trapezius', 'rhomboid', 'erector', 'contact', 'inject', 'spread', and the teaching
                               contrast 'flatTop' (a second, pale red needle on the flat top; the real one stays on the corner)
     s.setDirection('caudal-to-cranial' | 'cranial-to-caudal')   long axis only; the short-axis needle is lateral to medial
     s.play() / s.play(false)  in block mode outside the tour: the needle sequence, one phase at a time; otherwise the guided tour
     s.needlePhases()          the phase names
   One thing moves at a time: the cut closes before the probe turns, the probe finishes turning before the cut opens, the needle
   waits for the open cut, and the camera goes to a cut view only once that cut is open (to the tip only once the needle is near).
   With prefers-reduced-motion (or still) every change is a step, with no tween.
   Event on el (bubbling): 'nora-esp-step' { phase } whenever the needle phase changes. s.info also reports block, plane, cut,
   needle, dir. Illustrative (and tagged so on screen): plane, probe, footprint, needle, fluid and its spread, the grain of the cut
   muscle, the pale fill between muscles. Dashed nerve marks are drawn by NORA². No depth, angle, volume or count of levels is shown.

   SEAMS (used by the block mode below; kept for anything added later):
     s.graph()                 { THREE, scene, camera, controls, renderer, root, overlay, items, byId, manifest, info, group, stage, el }
                               root is in site millimetres (+x patient's left, +y posterior, +z superior); add block objects to root.
     s.onFrame(fn)             fn({ now, dt, camera, renderer, state }) runs before every rendered frame; returns an unsubscribe.
                               Rendering is on demand: call s.invalidate() whenever your objects change.
     s.panel(id, title)        returns (and creates on first call) a section of the control panel to put buttons in (class esp3d-b).
     s.addStateKey(key, def)   declares a new declarative key: def = { initial, apply(value, ctx) }; apply runs on every state change.
     s.addRule(fn)             fn(item, state, target) may change target.a (0..1 presence) and target.g (0 solid .. 1 ghost) of any item.
     s.defineTourStep(id, def) def = { state, beats: [partial states added one at a time], view }. Steps without a definition are
                               shown as "pending": their caption appears and the picture does not change (see TOUR below).
     s.setState(patch, o), s.getState(), s.tint(token, colour, o), s.callout(def), s.settled(), s.project(p)
   Tokens name structures: a mesh id ('t5', 'longissimus_thoracis_r'), a canonical id ('trapezius_asc': both sides),
   'layer:4:r', 'kind:rib', 'col:longissimus:r'. */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { muscleFibreGeometry, muscleFibreMaterial, disposeFibreShared } from './musclefibre.js';

const MODEL = new URL('../media/model3d/', import.meta.url).href, ESP = MODEL + 'esp/';
const V3 = THREE.Vector3, FONT = '"Plus Jakarta Sans","Segoe UI",system-ui,-apple-system,sans-serif';
const CACHE = new Map(); let LIVE = 0;
const once = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f().catch(e => { CACHE.delete(k); throw e; })); return CACHE.get(k); };
const getJSON = (u, init) => once(u, () => fetch(u, init).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }));
/* binary fetch with byte progress (the local server sends content-length; chunks are joined at the end) */
function getBytes(u, onProg) {
  return once(u, async () => {
    const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status);
    if (!r.body || !r.body.getReader) return r.arrayBuffer();
    const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; if (onProg) onProg(n); }
    const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer;
  });
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

/* ---------- names, layers, views ---------- */
const LAYERS = ['Skin', 'Trapezius and latissimus dorsi', 'Rhomboids and levator scapulae', 'Serratus posterior and splenius', 'Erector spinae', 'Deep muscles', 'Bone'];
/* name written along the belly: [main line, second line or '', cap height in mm]. The cap height is a drawing size, not anatomy. */
const NAME = {
  trapezius_desc: ['Trapezius', 'descending part', 9.5], trapezius_trans: ['Trapezius', 'transverse part', 8], trapezius_asc: ['Trapezius', 'ascending part', 11],
  latissimus: ['Latissimus dorsi', '', 12, 11], rhomboid_major: ['Rhomboid major', '', 8.5, 9], rhomboid_minor: ['Rhomboid minor', '', 5.2, 5.6], levator_scapulae: ['Levator scapulae', '', 5.6, 5.6],
  serratus_post_sup: ['Serratus posterior superior', '', 5.2, 5.6], serratus_post_inf: ['Serratus posterior inferior', '', 5.6, 6.6], splenius_cervicis: ['Splenius cervicis', '', 5.8], splenius_capitis: ['Splenius capitis', '', 6.8],
  spinalis_thoracis: ['Spinalis thoracis', '', 6.6], spinalis_cervicis: ['Spinalis cervicis', '', 3.6], longissimus_thoracis: ['Longissimus thoracis', '', 8.4], longissimus_cervicis: ['Longissimus cervicis', '', 4.8],
  longissimus_capitis: ['Longissimus capitis', '', 4.4], iliocostalis_thoracis: ['Iliocostalis thoracis', '', 6.6], iliocostalis_cervicis: ['Iliocostalis cervicis', '', 4.6], iliocostalis_lumborum: ['Iliocostalis lumborum', '', 8.4],
  semispinalis_thoracis: ['Semispinalis thoracis', '', 6.4], semispinalis_cervicis: ['Semispinalis cervicis', '', 5], semispinalis_capitis: ['Semispinalis capitis', '', 6.8], multifidus: ['Multifidus', '', 7],
  rotatores: ['Rotatores', '', 3.4], levatores_costarum: ['Levatores costarum', '', 3.6], ext_intercostal: ['External intercostal', '', 3.8], int_intercostal: ['Internal intercostal', '', 3.6]
};
/* the three columns of erector spinae: 'soft' = a shade apart (group view), 'strong' = three distinguishable tints (colour carries no anatomical meaning) */
const COLS = {
  spinalis: { label: 'Spinalis', where: 'medial', soft: '#A44642', strong: '#8C3040', cap: 9, at: 0.42 },
  longissimus: { label: 'Longissimus', where: 'intermediate', soft: '#B8564A', strong: '#C5513C', cap: 13, at: 0.36 },
  iliocostalis: { label: 'Iliocostalis', where: 'lateral', soft: '#C8694F', strong: '#E0946C', cap: 11.5, at: 0.5 }
};
const COLORDER = ['spinalis', 'longissimus', 'iliocostalis'];
const C = { bone: '#EADFC6', disc: '#B5C2CF', cart: '#C3CED8', teeth: '#F1EDE2', lung: '#C79AA0', lig: '#E8E0CF', skin: '#DEC0AA', gold: '#F6B92B', teal: '#3FD6C4', violet: '#A78BFA', sky: '#7DB8FF', rose: '#FF8FA3' };
/* camera frames in site mm; 'full' comes from group.json */
const BOX = { back: [[-208, -150, 936], [208, 40, 1566]], backTall: [[-150, -150, 1012], [150, 40, 1548]], upper: [[-150, -120, 1205], [150, 34, 1470]], thor: [[-118, -70, 1160], [118, 34, 1378]], close: [[-92, -46, 1254], [2, 24, 1348]],
  scan: [[-135, -70, 1195], [45, 62, 1402]], scanShort: [[-140, -70, 1250], [70, 62, 1345]], cutLong: [[-33, -80, 1205], [-32, 72, 1392]], mid: [[-33, -62, 1245], [-32, 48, 1352]], deep: [[-33, -70, 1262], [-32, 6, 1342]],
  tip: [[-33, -37, 1284], [-32, -5, 1321]], cutShort: [[-122, -76, 1301], [52, 62, 1302]], tipShort: [[-54, -42, 1301], [-12, -2, 1302]], pleuraShort: [[-84, -66, 1301], [-6, 8, 1302]] };
const VIEWS = [
  { id: 'group', label: 'Erector spinae group', dir: [0, 1, 0.03], box: 'full' },
  { id: 'posterior', label: 'Posterior', dir: [0, 1, 0.04] },
  { id: 'thoracic', label: 'Thoracic, T2 to T9', dir: [0, 1, 0.04], box: 'thor' },
  { id: 'posterolateral', label: 'Right posterolateral', dir: [-0.64, 0.76, 0.14] },
  { id: 'lateral', label: 'Right lateral', dir: [-1, 0.06, 0.04] },
  { id: 'superior', label: 'Superior', dir: [0, 0.45, 1] },
  { id: 'close', label: 'Close, T4 to T6', dir: [-0.5, 0.84, 0.2], box: 'close' },
  { id: 'upper', label: 'Upper back', dir: [0, 1, 0.04], box: 'upper', hidden: true },
  /* block mode (chosen by the scene from plane, cut and needle phase): the cut is seen from the side that was taken away */
  { id: 'scan', dir: [-0.5, 0.68, 0.54], box: 'scan', hidden: true, block: true }, { id: 'scanShort', dir: [-0.3, 0.5, 0.81], box: 'scanShort', hidden: true, block: true },
  { id: 'cutLong', dir: [-0.8, 0.45, 0.4], box: 'cutLong', hidden: true, block: true }, { id: 'mid', dir: [-0.94, 0.3, 0.14], box: 'mid', hidden: true, block: true }, { id: 'deep', dir: [-0.97, 0.2, 0.1], box: 'deep', hidden: true, block: true }, { id: 'tip', dir: [-1, 0.14, 0.06], box: 'tip', hidden: true, block: true },
  { id: 'cutShort', dir: [0.08, -0.42, 0.9], box: 'cutShort', hidden: true, block: true }, { id: 'tipShort', dir: [0.04, -0.3, 0.95], box: 'tipShort', hidden: true, block: true }, { id: 'pleuraShort', dir: [0.04, -0.32, 0.95], box: 'pleuraShort', hidden: true, block: true }
];
const TAGS = { illustrative: ['ill', 'illustrative'], schematic: ['sch', 'schematic'], unresolved: ['unr', 'unresolved'], draft: ['warn', 'draft for sign-off'], check: ['chk', 'needs clinical check'], made: ['chk', 'drawn by NORA²'], sourced: ['', 'sourced'], expert: ['ill', 'expert opinion'], mapped: ['chk', 'name mapped by position'], pending: ['unr', 'block mode: pending'] };
const tagHTML = fl => (fl || []).filter(f => TAGS[f]).map(f => `<span class="esp3d-tag ${TAGS[f][0]}">${TAGS[f][1]}</span>`).join(' ');
const GRADE = { 'sourced': 'sourced', 'standard anatomy text, needs his check': 'check', 'expert opinion of Dr Mohanraj': 'expert', 'unresolved': 'unresolved' };

/* ---------- guided tour: declarative states for the steps that need only the anatomy explorer ----------
   Every key of TOUR is an id from info.json "tour". state = the whole picture for the step; beats = partial states applied one
   after another (one new thing each). Steps that are not listed here are PENDING for the block mode: caption only. */
const TOUR_BASE = { mode: 'layers', layer: 1, side: 'right', names: true, only: null, columns: false, colNames: false, select: null, skin: 'auto', ghost: [], tint: [], teach: [], levels: null, ribs: null, marks: [], callouts: [], lung: false, ligaments: false,
  block: false, plane: null, cut: false, probe: false, needle: 'idle', dir: 'caudal-to-cranial', nerves: false, cutLabels: null, card: null, warn: false, bview: null };
const lv = (...a) => a;
const TOUR = {
  back: { view: 'posterior', state: { layer: 0, side: 'both', names: false } },
  landmarks: { view: 'upper', state: { layer: 6, side: 'both', skin: 'ghost', only: [], levels: [], ribs: false },
    beats: [{ tint: [{ id: 'c7', part: 'spinous', colour: C.gold }], levels: lv('c7'), callouts: [{ id: 'c7', text: 'C7 spinous process', sub: 'vertebra prominens', at: 'level:c7', colour: C.gold, dx: 120, dy: -34 }] },
      { levels: lv('c7', 't1') }, { levels: lv('c7', 't1', 't2') }, { levels: lv('c7', 't1', 't2', 't3') }, { levels: lv('c7', 't1', 't2', 't3', 't4') }, { levels: lv('c7', 't1', 't2', 't3', 't4', 't5') }, { levels: lv('c7', 't1', 't2', 't3', 't4', 't5', 't6') }] },
  trapezius: { view: 'posterior', state: { layer: 1, only: ['trapezius_asc_r'], tint: [{ id: 'trapezius_desc_r', colour: C.violet, k: 0.34 }, { id: 'trapezius_trans_r', colour: C.sky, k: 0.34 }, { id: 'trapezius_asc_r', colour: C.gold, k: 0.36 }], teach: ['trapezius_asc_r'] } },
  rhomboids: { view: 'posterior', state: { layer: 2, only: ['rhomboid_major_r'], tint: [{ id: 'rhomboid_major_r', colour: C.gold, k: 0.36 }], teach: ['rhomboid_major_r'] } },
  erector_spinae: { view: 'posterior', state: { layer: 4, only: [], teach: ['layer:4:r'], callouts: [{ id: 'es', text: 'Erector spinae', sub: 'one muscle mass beside the spine', at: [-52, 2, 1235], owner: 'layer:4:r', colour: C.sky, dx: 150, dy: -10 }] } },
  columns: { view: 'thoracic', state: { layer: 4, only: [], colNames: true, columns: [] }, beats: [{ columns: ['spinalis'] }, { columns: ['spinalis', 'longissimus'] }, { columns: ['spinalis', 'longissimus', 'iliocostalis'] }] },
  transverse_processes: { view: 'close', state: { layer: 4, only: [], ghost: ['layer:4:r', 'levatores_costarum_r'], levels: [], ribs: false },
    beats: [{ tint: [{ id: 't4', part: 'tp_r', colour: C.sky }], marks: [{ id: 'tp4', text: 'T4', at: 'tp_t4_r', owner: 't4', colour: C.sky }] },
      { tint: [{ id: 't4', part: 'tp_r', colour: C.sky }, { id: 't5', part: 'tp_r', colour: C.gold }], marks: [{ id: 'tp4', text: 'T4', at: 'tp_t4_r', owner: 't4', colour: C.sky }, { id: 'tp5', text: 'T5', at: 'tp_t5_r', owner: 't5', colour: C.gold }], callouts: [{ id: 'tgt', text: 'T5 transverse process', sub: 'the target in this scene', at: 'tp_t5_r', owner: 't5', colour: C.gold, dx: -150, dy: -46 }] },
      { tint: [{ id: 't4', part: 'tp_r', colour: C.sky }, { id: 't5', part: 'tp_r', colour: C.gold }, { id: 't6', part: 'tp_r', colour: C.teal }], marks: [{ id: 'tp4', text: 'T4', at: 'tp_t4_r', owner: 't4', colour: C.sky }, { id: 'tp5', text: 'T5', at: 'tp_t5_r', owner: 't5', colour: C.gold }, { id: 'tp6', text: 'T6', at: 'tp_t6_r', owner: 't6', colour: C.teal }] }] }
};

/* ---------- small geometry helpers (after blockscene3d.js) ---------- */
function tubeGeometry(lines, r, segs = 8) {
  const P = [], I = [];
  for (const line of lines) {
    const n = line.length; if (n < 2) continue; const base = P.length / 3, T = new V3(), N = new V3(0, 0, 1), B = new V3();
    for (let i = 0; i < n; i++) {
      T.copy(line[Math.min(i + 1, n - 1)]).sub(line[Math.max(i - 1, 0)]).normalize(); if (Math.abs(T.dot(N)) > 0.95) N.set(1, 0, 0); B.crossVectors(T, N).normalize(); N.crossVectors(B, T).normalize();
      for (let j = 0; j < segs; j++) { const an = j / segs * Math.PI * 2, c = Math.cos(an) * r, s = Math.sin(an) * r; P.push(line[i].x + N.x * c + B.x * s, line[i].y + N.y * c + B.y * s, line[i].z + N.z * c + B.z * s); }
      if (i < n - 1) for (let j = 0; j < segs; j++) { const a = base + i * segs + j, b = base + i * segs + (j + 1) % segs, c = a + segs, d = b + segs; I.push(a, b, c, b, d, c); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
function dashedLines(pts, dash = 5, gap = 3.5) {
  const out = []; let cur = [], s = 0, on = true;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = a.distanceTo(b); let u = 0;
    while (u < L - 1e-9) { const lim = on ? dash : gap, step = Math.min(lim - s, L - u); if (on && !cur.length) cur.push(a.clone().lerp(b, u / L)); u += step; s += step; if (on) cur.push(a.clone().lerp(b, u / L)); if (s >= lim - 1e-6) { if (on && cur.length > 1) out.push(cur); cur = []; s = 0; on = !on; } }
  }
  if (on && cur.length > 1) out.push(cur); return out;
}
function binGeometry(buf, s) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, s.pos_offset, s.vert_count * 3), 3));
  g.setIndex(new THREE.BufferAttribute(s.idx_type === 'u32' ? new Uint32Array(buf, s.idx_offset, s.tri_count * 3) : new Uint16Array(buf, s.idx_offset, s.tri_count * 3), 1));
  g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
function seg2(ax, ay, bx, by, px, py) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
function polyDist(A, B) { let d = 1e9; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length; j++) d = Math.min(d, seg2(A[i][0], A[i][1], A[i + 1][0], A[i + 1][1], B[j][0], B[j][1])); for (let i = 0; i < B.length - 1; i++) for (let j = 0; j < A.length; j++) d = Math.min(d, seg2(B[i][0], B[i][1], B[i + 1][0], B[i + 1][1], A[j][0], A[j][1])); return d; }

/* ---------- text drawn to a canvas ---------- */
function nameCanvas(main, sub, stacked) {
  const F = 44, pad = 16, c = document.createElement('canvas'), x = c.getContext('2d');
  const rows = stacked ? [main].concat(sub.split('\n')).map(t => ({ t: t.toUpperCase(), size: F, w8: 700, tr: 0.085 })) : [{ t: main.toUpperCase(), size: F, w8: 700, tr: 0.085 }].concat(sub ? [{ t: sub, size: F * 0.64, w8: 600, tr: 0.03 }] : []);
  for (const r of rows) { x.font = `${r.w8} ${r.size}px ${FONT}`; r.font = x.font; r.adv = [...r.t].map(ch => x.measureText(ch).width + r.size * r.tr); r.w = r.adv.reduce((a, b) => a + b, 0) - r.size * r.tr; }
  const W = Math.ceil(Math.max(...rows.map(r => r.w)) + pad * 2), H = Math.ceil(rows.reduce((s, r) => s + r.size * 1.1, 0) + pad * 2);
  c.width = W; c.height = H; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const draw = (fill, stroke, blur) => { let y = pad; for (const r of rows) { x.font = r.font; let cx = (W - r.w) / 2; const by = y + r.size * 0.86; x.shadowColor = 'rgba(28,6,4,0.9)'; x.shadowBlur = blur;
    [...r.t].forEach((ch, i) => { if (stroke) { x.lineWidth = r.size * 0.13; x.strokeStyle = stroke; x.strokeText(ch, cx, by); } if (fill) { x.fillStyle = fill; x.fillText(ch, cx, by); } cx += r.adv[i]; }); y += r.size * 1.1; } };
  draw(null, 'rgba(34,8,6,0.55)', 7); draw('#FFF7EC', null, 3);
  return { canvas: c, aspect: W / H, capFrac: F * 0.72 / H, ink: (H - pad * 2) / H / 2 };
}
function pillCanvas(text, o = {}) {
  const F = 40, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = `800 ${F}px ${FONT}`;
  const tw = x.measureText(text).width, padX = o.bare ? 8 : 16, W = Math.ceil(tw + padX * 2), H = F + 18; c.width = W; c.height = H; x.font = `800 ${F}px ${FONT}`; x.textBaseline = 'middle'; x.textAlign = 'center';
  if (o.bare) { x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = o.halo || 'rgba(244,236,214,0.95)'; x.strokeText(text, W / 2, H / 2 + 2); x.fillStyle = o.fg || '#1A2238'; x.fillText(text, W / 2, H / 2 + 2); }
  else { const r = H / 2 - 2; x.beginPath(); x.moveTo(r + 2, 2); x.lineTo(W - r - 2, 2); x.arc(W - r - 2, H / 2, r, -Math.PI / 2, Math.PI / 2); x.lineTo(r + 2, H - 2); x.arc(r + 2, H / 2, r, Math.PI / 2, Math.PI * 1.5); x.closePath(); x.fillStyle = o.bg || 'rgba(9,15,32,0.9)'; x.fill(); x.lineWidth = 3; x.strokeStyle = o.border || 'rgba(255,255,255,0.75)'; x.stroke(); x.fillStyle = o.fg || '#FFFFFF'; x.fillText(text, W / 2, H / 2 + 2); }
  return { canvas: c, aspect: W / H };
}

/* ---------- styles (the visual language of blockscene3d.js) ---------- */
const CSS = `.esp3d{background:#0B1020;color:#E9EEF8;border-radius:14px;overflow:hidden;font:14px/1.5 ${FONT};box-shadow:0 18px 50px rgba(0,0,0,.45);max-width:100%}
.esp3d *{box-sizing:border-box}
.esp3d-cap{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 14px 9px;border-bottom:1px solid rgba(255,255,255,.08)}
.esp3d-t{font-size:16px;font-weight:800;color:#fff;margin:0}
.esp3d-sub{flex:1 1 420px;font-size:12.5px;color:#AEB9D0;margin:0}.esp3d-sub b{color:#FFD27A;font-weight:700}
.esp3d-tag{display:inline-block;font:700 10px/1 "DM Mono",ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.05em;padding:4px 7px;border-radius:999px;background:rgba(255,255,255,.12);color:#DCE4F5;white-space:nowrap;vertical-align:middle}
.esp3d-tag.warn{background:#F4B63F;color:#2A1A00}.esp3d-tag.ill{background:#8B6CF6;color:#fff}.esp3d-tag.sch{background:#11B8A8;color:#02201C}.esp3d-tag.unr{background:#E5484D;color:#fff}.esp3d-tag.chk{background:#F97316;color:#1F0A00}
.esp3d-main{display:grid;grid-template-columns:minmax(0,1fr)}
.esp3d.wide .esp3d-main{grid-template-columns:minmax(0,1fr) 332px}
.esp3d-left{min-width:0}
.esp3d-stage{position:relative;height:clamp(340px,62vh,600px);background:radial-gradient(ellipse at 50% 42%,#18223F,#0B1020 72%);touch-action:none;outline:none;overflow:hidden}
.esp3d.wide .esp3d-stage{height:clamp(460px,calc(100vh - var(--esp3d-chrome,208px)),920px)}
.esp3d-stage:focus-visible{box-shadow:inset 0 0 0 2px #F6B92B}
.esp3d-stage canvas{display:block;width:100%;height:100%}
.esp3d-lines,.esp3d-comp{position:absolute;pointer-events:none;overflow:visible}.esp3d-lines{inset:0;width:100%;height:100%}
.esp3d-comp{left:6px;bottom:6px;width:74px;height:74px}.esp3d-comp text{font:700 10px/1 "DM Mono",ui-monospace,monospace;fill:#C9D3E6;text-anchor:middle;dominant-baseline:central}
.esp3d-labs{position:absolute;inset:0;pointer-events:none}
.esp3d-lab{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;font:700 12.5px/1.15 ${FONT};color:#fff;background:rgba(8,14,30,.88);border:0;border-left:3px solid #F6B92B;border-radius:6px;padding:5px 8px;white-space:nowrap;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.esp3d-lab small{display:block;font:600 9.5px/1.2 "DM Mono",ui-monospace,monospace;color:#C9D3E6;text-transform:uppercase;letter-spacing:.04em;margin-top:2px}
.esp3d-lab.sel{outline:2px solid #fff;outline-offset:1px}
.esp3d-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;color:#AEB9D0;font-size:13px;text-align:center;padding:20px;pointer-events:none}
.esp3d-prog{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);margin:0;font:600 11px/1.2 "DM Mono",ui-monospace,monospace;color:#DCE4F5;background:rgba(8,14,30,.82);padding:5px 9px;border-radius:999px;pointer-events:none}
.esp3d-prog[hidden]{display:none}
.esp3d-hint{position:absolute;right:8px;bottom:6px;margin:0;font-size:11px;color:#AEB9D0;pointer-events:none;text-align:right;background:rgba(8,14,30,.62);padding:3px 8px;border-radius:6px}
.esp3d-badge{position:absolute;top:8px;right:8px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none;max-width:62%}
.esp3d-badge span{font:600 10.5px/1.25 "DM Mono",ui-monospace,monospace;background:rgba(8,14,30,.8);color:#DCE4F5;padding:4px 7px;border-radius:6px;text-align:right}
.esp3d-key{position:absolute;top:8px;left:8px;display:flex;flex-direction:column;gap:4px;pointer-events:none;font-size:12px;color:#E9EEF8;background:rgba(8,14,30,.78);padding:7px 9px;border-radius:8px;max-width:56%}
.esp3d-key[hidden]{display:none}.esp3d-key b{font:700 10px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0}
.esp3d-key span{display:flex;align-items:center;gap:7px;line-height:1.2}.esp3d-key i,.esp3d-leg i,.esp3d-info i.dot,.esp3d-list i{display:inline-block;width:11px;height:11px;border-radius:50%;flex:0 0 auto}
.esp3d-key em{font-style:normal;color:#AEB9D0}
.esp3d-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:9px 12px 0;margin:0}
.esp3d-bar>span,.esp3d-sec>h3{font:700 10.5px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0;margin:0 2px 0 0}
.esp3d button.esp3d-b{background:rgba(255,255,255,.08);color:#E9EEF8;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:6px 11px;font:600 12.5px/1.1 ${FONT};cursor:pointer;min-height:32px}
.esp3d button.esp3d-b[aria-pressed=true]{background:#fff;color:#0B1020;border-color:#fff}
.esp3d button.esp3d-b:disabled{opacity:.4;cursor:default}
.esp3d button:focus-visible,.esp3d summary:focus-visible,.esp3d input:focus-visible{outline:2px solid #F6B92B;outline-offset:2px}
.esp3d-side{display:flex;flex-direction:column;min-width:0;padding-bottom:10px}
.esp3d.wide .esp3d-side{border-left:1px solid rgba(255,255,255,.08);max-height:calc(clamp(460px,calc(100vh - var(--esp3d-chrome,208px)),920px) + 162px);overflow:hidden}
.esp3d.wide .esp3d-info{flex:1 1 auto;min-height:150px;overflow:auto}
.esp3d-views{padding-bottom:9px}
.esp3d-sec{padding:11px 12px 0}.esp3d-sec>h3{margin:0 0 7px}
.esp3d-sec .esp3d-bar{padding:0}
.esp3d-layers{display:grid;gap:4px;margin:0;padding:0;list-style:none}
.esp3d-layers button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:rgba(255,255,255,.05);color:#DCE4F5;border:1px solid rgba(255,255,255,.14);border-radius:9px;padding:6px 9px;font:600 12.5px/1.2 ${FONT};cursor:pointer;min-height:32px}
.esp3d-layers button b{font:700 10.5px/1 "DM Mono",ui-monospace,monospace;color:#8A96B0;width:12px;flex:0 0 auto}
.esp3d-layers button.off{opacity:.5}.esp3d-layers button.off span{text-decoration:line-through;text-decoration-color:rgba(255,255,255,.45)}
.esp3d-layers button[aria-pressed=true]{background:#fff;color:#0B1020;border-color:#fff;opacity:1}.esp3d-layers button[aria-pressed=true] b{color:#43506B}
.esp3d-range{display:flex;align-items:center;gap:8px;margin:8px 0 0;font-size:11.5px;color:#AEB9D0}.esp3d-range input{flex:1;min-width:0;accent-color:#F6B92B;height:24px}
.esp3d-tour{margin:0;padding:9px 12px 10px;border-top:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.035)}
.esp3d-tour-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.esp3d-count{font:700 11px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#FFD27A;margin-right:4px;min-width:104px}
.esp3d-dots{display:flex;flex-wrap:wrap;gap:0;margin-left:auto}
.esp3d-dots button{width:15px;height:26px;padding:0;border:0;background:none;cursor:pointer;position:relative}
.esp3d-dots button::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:rgba(255,255,255,.34)}
.esp3d-dots button.done::after{background:#C9D3E6}.esp3d-dots button.pend::after{background:none;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.34)}
.esp3d-dots button[aria-current=step]::after{background:#F6B92B;width:10px;height:10px;margin:-5px;box-shadow:0 0 0 3px rgba(246,185,43,.25)}
.esp3d-capline{margin:8px 0 0;font-size:15px;line-height:1.4;color:#fff;min-height:42px}
.esp3d-capline small{display:block;font-size:11.5px;color:#AEB9D0;margin-top:3px}.esp3d-capline small a{color:#9CC3FF}
.esp3d-info{margin:11px 12px 0;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.05);min-height:92px;font-size:13px}
.esp3d-info h3{margin:2px 0 5px;font-size:16px;line-height:1.25;color:#fff;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.esp3d-info p{margin:4px 0}
.esp3d-info dl{margin:6px 0 4px;display:grid;grid-template-columns:auto 1fr;gap:3px 10px}.esp3d-info dt{font:700 10px/1.5 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.05em;color:#8A96B0;padding-top:1px}.esp3d-info dd{margin:0;color:#E9EEF8}
.esp3d-kind{font:700 10.5px/1.3 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0}
.esp3d-cite{font-size:12px;color:#AEB9D0}.esp3d-cite a{color:#9CC3FF}
.esp3d-structs{margin:10px 12px 0;font-size:12px;color:#AEB9D0}.esp3d-structs summary{cursor:pointer;color:#DCE4F5;font-weight:700}
.esp3d-list{display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:8px 0 0}
.esp3d-list span{font:700 10px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0;flex:1 1 100%;margin-top:4px}
.esp3d-list button{display:inline-flex;align-items:center;gap:6px;background:transparent;color:#DCE4F5;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:4px 9px;font:600 12px/1.2 ${FONT};cursor:pointer;min-height:28px}
.esp3d-list button[aria-pressed=true]{background:rgba(255,255,255,.16);border-color:#fff}
.esp3d-leg{display:flex;flex-wrap:wrap;gap:5px 12px;padding:10px 14px 0;font-size:12px;color:#C9D3E6}.esp3d-leg span{display:inline-flex;align-items:center;gap:6px}
.esp3d-leg i.dash{border-radius:0;height:0;width:16px;border-top:2px dashed currentColor;background:none!important}
.esp3d-src{margin:10px 12px 12px;font-size:12px;color:#AEB9D0}.esp3d-src summary{cursor:pointer;color:#DCE4F5;font-weight:700}.esp3d-src ul{margin:6px 0;padding-left:18px}.esp3d-src li{margin:3px 0}.esp3d-src h4{margin:10px 0 2px;font-size:12px;color:#fff}.esp3d-src a{color:#9CC3FF}.esp3d-src details{margin:6px 0}
.esp3d:not(.wide) .esp3d-info{order:-1}
.esp3d.narrow .esp3d-stage{height:min(64vh,520px)}.esp3d.narrow .esp3d-lab{font-size:11px;padding:4px 6px;white-space:normal;max-width:118px}.esp3d.narrow .esp3d-lab small{font-size:8.5px}.esp3d.narrow .esp3d-hint,.esp3d.used .esp3d-hint{display:none}.esp3d.narrow .esp3d-comp{width:58px;height:58px}
.esp3d.narrow .esp3d-badge span{font-size:9.5px}.esp3d.narrow .esp3d-key{font-size:11px;padding:5px 7px}.esp3d.narrow .esp3d-capline{font-size:14px}
.esp3d.narrow button.esp3d-b,.esp3d.narrow .esp3d-layers button,.esp3d.narrow .esp3d-list button{min-height:44px}.esp3d.narrow .esp3d-count{flex:1 1 100%;margin:0 0 2px}.esp3d.narrow .esp3d-dots{margin-left:0;flex:1 1 100%}.esp3d.narrow .esp3d-dots button{width:17.5px;height:44px}.esp3d.narrow .esp3d-range input{height:44px}
.esp3d-mode{display:inline-flex;border:1px solid rgba(255,255,255,.3);border-radius:999px;overflow:hidden;flex:0 0 auto}
.esp3d-mode button{background:none;border:0;color:#DCE4F5;font:700 12.5px/1 ${FONT};padding:0 14px;min-height:32px;cursor:pointer}
.esp3d-mode button[aria-pressed=true]{background:#F6B92B;color:#1A1200}
.esp3d-mode button:focus-visible{outline-offset:-3px}
.esp3d-ori{position:absolute;left:0;top:0;font:700 10.5px/1 "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:#CFE4FF;text-shadow:0 0 4px #0B1020,0 0 2px #0B1020,0 1px 2px #0B1020;pointer-events:none;white-space:nowrap}
.esp3d-phase{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:max-content;max-width:min(72%,620px);margin:0;padding:8px 12px 9px;border-radius:10px;background:rgba(8,14,30,.92);border:1px solid rgba(255,255,255,.18);font-size:14px;line-height:1.35;color:#fff;text-align:left;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.4)}
.esp3d-phase[hidden],.esp3d-card[hidden],.esp3d-sec[hidden]{display:none}
.esp3d-phase b{display:block;font:700 10px/1.2 "DM Mono",ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#FFD27A;margin-bottom:3px}
.esp3d-phase small{display:block;font-size:11.5px;color:#AEB9D0;margin-top:4px;pointer-events:auto}.esp3d-phase small a{color:#9CC3FF}.esp3d-phase em{display:block;font-style:normal;font-size:12.5px;color:#FFB8AE;margin-top:3px}
.esp3d-card{position:absolute;left:10px;top:10px;width:min(330px,64%);padding:10px 12px;border-radius:10px;background:rgba(8,14,30,.95);border:1px solid rgba(255,255,255,.2);border-left:4px solid #58D6C4;font-size:14px;line-height:1.4;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.4)}
.esp3d-card b{display:block;font:700 10px/1.2 "DM Mono",ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#8FE3D6;margin-bottom:4px}.esp3d-card p{margin:0 0 6px}.esp3d-card small{display:block;font-size:11.5px;line-height:1.35;color:#AEB9D0;margin-top:3px}.esp3d-card a{color:#9CC3FF}
.esp3d.blockmode .esp3d-sec[data-sec=peel],.esp3d.blockmode .esp3d-sec[data-sec=focus]{display:none}
.esp3d-sec[data-sec=block] .esp3d-bar{margin-bottom:7px}
.esp3d.blockmode .esp3d-hint{display:none}
.esp3d.narrow .esp3d-phase{left:6px;right:6px;bottom:6px;transform:none;width:auto;max-width:none;font-size:12.5px;line-height:1.3;padding:6px 9px 7px}.esp3d.narrow .esp3d-phase small{font-size:10.5px}.esp3d.narrow .esp3d-card{top:auto;bottom:6px;left:6px;right:6px;width:auto;font-size:12.5px;line-height:1.32;padding:8px 10px}.esp3d.narrow .esp3d-card small{font-size:10.5px}.esp3d.narrow .esp3d-ori{font-size:9px}.esp3d.narrow .esp3d-tour{display:flex;flex-direction:column}.esp3d.narrow .esp3d-tour .esp3d-capline{order:-1;margin:0 0 8px;min-height:0}.esp3d.narrow .esp3d-mode button{min-height:44px}
@media (pointer:coarse){.esp3d button.esp3d-b,.esp3d-layers button,.esp3d-list button{min-height:44px}.esp3d-dots button{height:44px}.esp3d-range input{height:44px}}
@media (prefers-reduced-motion:reduce){.esp3d *{transition:none!important;animation:none!important}}`;
function injectCSS() { if (document.getElementById('esp3d-css')) return; const s = document.createElement('style'); s.id = 'esp3d-css'; s.textContent = CSS; document.head.appendChild(s); }

/* ---------- materials ---------- */
function ghostMat(col, op = 0.12) {
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, metalness: 0, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat esF=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor.a*=0.45+2.2*pow(esF,2.0);'); };
  m.customProgramCacheKey = () => 'esp3d-ghost'; return m;
}
/* bone: pale, matt; a translucent colour wash can be laid over a box-shaped part of it (the tint facility) */
function boneMat(col, o = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.74, metalness: 0 }, o));
  const U = m.userData.u = { uTintCol: { value: new THREE.Color('#ffffff') }, uTintK: { value: 0 }, uTintMin: { value: new V3(-1e5, -1e5, -1e5) }, uTintMax: { value: new V3(1e5, 1e5, 1e5) } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vEsP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEsP=position;');
    sh.fragmentShader = 'uniform vec3 uTintCol;uniform float uTintK;uniform vec3 uTintMin;uniform vec3 uTintMax;varying vec3 vEsP;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 d=min(vEsP-uTintMin,uTintMax-vEsP);float inb=smoothstep(0.0,1.6,min(d.x,min(d.y,d.z)));diffuseColor.rgb=mix(diffuseColor.rgb,uTintCol,uTintK*inb);}')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb*=mix(0.7,1.0,pow(abs(dot(normalize(normal),normalize(vViewPosition))),0.75));');
  };
  m.customProgramCacheKey = () => 'esp3d-bone2'; return m;
}
/* skin: a see-through shell of the back only; it fades out towards the front and below the loin, so nothing looks cut */
function skinMat() {
  const m = new THREE.MeshStandardMaterial({ color: C.skin, roughness: 0.78, metalness: 0, transparent: true, opacity: 1, depthWrite: false });
  const U = m.userData.u = { uBase: { value: 0.1 }, uRim: { value: 0.5 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vEsP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEsP=position;');
    sh.fragmentShader = 'uniform float uBase;uniform float uRim;varying vec3 vEsP;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat esF=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor.a*=(uBase+uRim*pow(esF,2.2))*smoothstep(872.0,958.0,vEsP.z)*smoothstep(-156.0,-104.0,vEsP.y);');
  };
  m.customProgramCacheKey = () => 'esp3d-skin'; return m;
}
/* thin glowing outline round a selected or taught structure. The marked structures are drawn white into a small mask (everything
   else that is solid is drawn black, so what covers them also covers the outline), and this screen pass draws a line and a soft
   glow just outside the white. A hull pushed out along the normals was tried first and draws a line along every fibre bundle. */
function outlineQuadMat() {
  return new THREE.ShaderMaterial({ uniforms: { tMask: { value: null }, uInv: { value: new THREE.Vector2(1, 1) } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader: `uniform sampler2D tMask;uniform vec2 uInv;varying vec2 vUv;
void main(){vec2 c=texture2D(tMask,vUv).rg;vec2 nr=vec2(0.0),fr=vec2(0.0);
for(int i=0;i<12;i++){float a=float(i)*0.5236;vec2 d=vec2(cos(a),sin(a))*uInv;nr=max(nr,texture2D(tMask,vUv+d*1.7).rg);fr+=texture2D(tMask,vUv+d*4.6).rg+texture2D(tMask,vUv+d*8.0).rg*0.6;}
fr/=12.0;vec2 line=nr*(1.0-c),glow=fr*(1.0-c);
float aS=clamp(line.r*0.96+glow.r*0.55,0.0,1.0),aT=clamp(line.g*0.85+glow.g*0.5,0.0,1.0);float al=max(aS,aT);if(al<0.012)discard;
vec3 col=aS>=aT?mix(vec3(0.58,0.81,1.0),vec3(1.0),line.r):mix(vec3(0.5,0.78,1.0),vec3(0.86,0.95,1.0),line.g);gl_FragColor=vec4(col,al);}` });
}
/* a name written along a muscle: unlit and drawn over the surface it lies on. It is not depth-tested, because a flat strip cannot
   follow the curve of a belly and would sink into it; instead the id pass (see idPass) places a name only on a stretch of its own
   muscle that is in front of everything else, across the whole height of the text. */
function ribbonMat(tex) { return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, opacity: 0.97, toneMapped: false }); }

/* ---------- block mode: constants and the drawing helpers of the opened cut ----------
   The cut is drawn from media/model3d/esp/cuts.json: the true section of every structure in each scan plane, in plane
   millimetres (u along the probe, v towards the skin). Tissue looks are drawn by the shader below from those outlines; nothing in
   it is sampled from an image. Colours of cut bone are the ones the caudal scene uses, so the two blocks read as one family. */
const PLANE_COL = { long: '#6FB7FF', short: '#FFA45C' }, LA_COL = '#58D6C4', WARN_COL = '#FF6B5E', NEEDLE_COL = '#DDE3EE', NERVE_COL = '#F4D35E';
const PHASES = ['idle', 'skin', 'trapezius', 'rhomboid', 'erector', 'contact', 'inject', 'spread'];
/* phase: [button label, key of info.json "steps"] */
const PHASE = { idle: ['Needle out', null], skin: ['Skin', 'skin'], trapezius: ['Trapezius', 'trapezius'], rhomboid: ['Rhomboid major', 'rhomboid_major'], erector: ['Erector spinae', 'erector_spinae'], contact: ['Contact', 'contact'], inject: ['Inject', 'inject'], spread: ['Spread', 'spread'], flatTop: ['Flat top: not here', null] };
const TPMARK = [{ id: 'tp4', text: 'T4', at: 'tp_t4_r', owner: 't4', colour: C.sky }, { id: 'tp5', text: 'T5', at: 'tp_t5_r', owner: 't5', colour: C.gold }, { id: 'tp6', text: 'T6', at: 'tp_t6_r', owner: 't6', colour: C.teal }];
const TPTINT = [{ id: 't4', part: 'tp_r', colour: C.sky }, { id: 't5', part: 'tp_r', colour: C.gold }, { id: 't6', part: 'tp_r', colour: C.teal }];
/* the guided tour, steps 8 to 20: the block. Same rules as TOUR: state = the whole picture, beats = one new thing each. */
const BLK = { block: true, layer: 6, side: 'right', skin: 'ghost', names: false, probe: true }, CUTS = Object.assign({}, BLK, { plane: 'long', cut: true });
const blk = (o, base) => Object.assign({}, base || CUTS, o);
const BLOCK_TOUR = {
  probe: { state: blk({ marks: TPMARK, tint: TPTINT }, BLK), beats: [{ plane: 'long' }], firstMs: 1900, hold: 3600 },
  cut: { state: blk({ cutLabels: [] }), beats: [{ cutLabels: ['skin'] }, { cutLabels: ['skin', 'trapezius'] }, { cutLabels: ['skin', 'trapezius', 'rhomboid'] }, { cutLabels: ['skin', 'trapezius', 'rhomboid', 'erector'] }, { cutLabels: ['skin', 'trapezius', 'rhomboid', 'erector', 'tp'] }], firstMs: 2400, beatMs: 1300 },
  between_processes: { state: blk({ bview: 'deep', cutLabels: ['tp'] }), beats: [{ cutLabels: ['tp', 'levatores'] }, { cutLabels: ['tp', 'levatores', 'sctl'] }, { cutLabels: ['tp', 'levatores', 'sctl', 'pvs', 'pleuraDeep'] }], beatMs: 1700 },
  needle: { state: blk({ needle: 'skin', cutLabels: ['trapezius', 'rhomboid', 'erector', 'tp5'] }), beats: [{ needle: 'trapezius' }, { needle: 'rhomboid' }, { needle: 'erector' }], firstMs: 2600, beatMs: 2800 },
  corner: { state: blk({ needle: 'contact', cutLabels: ['erector', 'tp5'] }), hold: 4200 },
  flat_top: { state: blk({ needle: 'flatTop', cutLabels: ['erector', 'tp5'] }), hold: 4200 },
  inject: { state: blk({ needle: 'inject', cutLabels: ['erector', 'tp5'] }), hold: 4600 },
  spread: { state: blk({ needle: 'spread', cutLabels: ['erector', 'tp'] }), hold: 5600 },
  nerves: { state: blk({ needle: 'spread', nerves: true, cutLabels: ['erector', 'tp'] }), hold: 5200 },
  evidence: { state: blk({ needle: 'spread', nerves: true, card: 'evidence', cutLabels: ['erector'] }), hold: 7000 },
  evidence_children: { state: blk({ needle: 'spread', nerves: true, card: 'evidence_children', cutLabels: ['erector'] }), hold: 7000 },
  short_axis: { state: blk({ plane: 'short' }, BLK), beats: [{ cut: true, bview: 'cutShort' }, { needle: 'erector' }, { needle: 'contact' }], firstMs: 3600, beatMs: 3400, hold: 4200 },
  pleura: { state: blk({ plane: 'short', cut: true, needle: 'contact', warn: true, cutLabels: ['erector', 'tp5', 'rib', 'pleura'] }, BLK), hold: 6000 }
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ringOf = P => { const n = P.length; return n > 3 && Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 1e-6 ? P.slice(0, n - 1) : P; };
const areaOf = P => { let a = 0; for (let i = 0, n = P.length; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
/* the stretches of the line u = x that lie inside the outlines: [v from, v to] */
function spansAt(polys, x) {
  const out = [];
  for (const P of polys) { const c = []; for (let i = 0, n = P.length; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if ((a[0] <= x) !== (b[0] <= x)) c.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } c.sort((p, q) => p - q); for (let i = 0; i + 1 < c.length; i += 2) out.push([c[i], c[i + 1]]); }
  return out;
}
const inPoly = (P, x, y) => { let c = false; for (let i = 0, n = P.length, j = n - 1; i < n; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const ringDist = (P, x, y) => { let d = 1e9; for (let i = 0, n = P.length; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; d = Math.min(d, seg2(a[0], a[1], b[0], b[1], x, y)); } return d; };
/* a point well inside an outline, for a label; ur limits it to a range of u */
function innerPoint(polys, ur) {
  let best = null, bd = -1;
  for (const P of polys) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    if (ur) { x0 = Math.max(x0, ur[0]); x1 = Math.min(x1, ur[1]); } if (x1 <= x0) continue; const nx = clamp(Math.round((x1 - x0) / 1.5), 2, 22), ny = clamp(Math.round((y1 - y0) / 0.8), 2, 22);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const x = x0 + (x1 - x0) * i / nx, y = y0 + (y1 - y0) * j / ny; if (!inPoly(P, x, y)) continue; const d = ringDist(P, x, y); if (d > bd) { bd = d; best = [x, y]; } } }
  return best;
}
/* flat triangles in plane millimetres: position, a colour and one free number per vertex; own = the structure of each triangle */
const mkSheet = () => ({ uv: [], col: [], par: [], idx: [], own: [], lift: [] });
function addPoly(S, outer, holes, col, par, own, lift) {
  const base = S.uv.length / 2, pts = outer.map(p => new THREE.Vector2(p[0], p[1])), hs = (holes || []).map(h => ringOf(h).map(p => new THREE.Vector2(p[0], p[1])));
  const tris = THREE.ShapeUtils.triangulateShape(pts, hs);
  for (const p of pts.concat(...hs)) { S.uv.push(p.x, p.y); S.col.push(col[0], col[1], col[2]); S.par.push(par); S.lift.push(lift ? 1 : 0); }
  for (const t of tris) { S.idx.push(base + t[0], base + t[1], base + t[2]); S.own.push(own); }
}
/* a band beside a line, from w0 to w1 mm to its left (inwards, for an outline that runs anticlockwise); skip(a, b) leaves a stretch out */
function addBand(S, P, closed, w0, w1, col, par0, par1, own, lift, skip) {
  const n = P.length, runs = [], segs = closed ? n : n - 1; let cur = [];
  for (let i = 0; i < segs; i++) { const a = P[i], b = P[(i + 1) % n]; if (skip && skip(a, b)) { if (cur.length > 1) runs.push(cur); cur = []; continue; } if (!cur.length) cur.push(i); cur.push((i + 1) % n); }
  const loop = closed && !runs.length && cur.length === n + 1; if (cur.length > 1) runs.push(cur);
  for (const r of runs) {
    const m = loop ? r.length - 1 : r.length, base = S.uv.length / 2;
    for (let k = 0; k < m; k++) {
      const p = P[r[k]], a = P[r[loop ? (k - 1 + m) % m : Math.max(0, k - 1)]], b = P[r[loop ? (k + 1) % m : Math.min(m - 1, k + 1)]];
      let ax = p[0] - a[0], ay = p[1] - a[1], bx = b[0] - p[0], by = b[1] - p[1]; const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (la < 1e-9) { ax = bx / (lb || 1); ay = by / (lb || 1); } else { ax /= la; ay /= la; } if (lb < 1e-9) { bx = ax; by = ay; } else { bx /= lb; by /= lb; }
      let nx = -(ay + by), ny = ax + bx; const l = Math.hypot(nx, ny); if (l < 1e-6) { nx = -ay; ny = ax; } else { nx /= l; ny /= l; } const mit = 1 / Math.max(0.55, nx * -ay + ny * ax);
      for (const [w, pr] of [[w0, par0], [w1, par1]]) { S.uv.push(p[0] + nx * w * mit, p[1] + ny * w * mit); S.col.push(col[0], col[1], col[2]); S.par.push(pr); S.lift.push(lift ? 1 : 0); }
    }
    for (let k = 0, q = loop ? m : m - 1; k < q; k++) { const i0 = base + k * 2, i1 = base + ((k + 1) % m) * 2; S.idx.push(i0, i0 + 1, i1, i0 + 1, i1 + 1, i1); S.own.push(own, own); }
  }
}
function sheetMesh(S, to3, off, mat) {
  const n = S.uv.length / 2, pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(), p = new V3();
  for (let i = 0; i < n; i++) { to3(S.uv[i * 2], S.uv[i * 2 + 1], off, p); pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('cuv', new THREE.Float32BufferAttribute(S.uv, 2)); g.setAttribute('tint', new THREE.Float32BufferAttribute(S.col, 3)); g.setAttribute('par', new THREE.Float32BufferAttribute(S.par, 1)); g.setIndex(S.idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat); m.userData.own = S.own; m.userData.S = S; m.userData.off = off; m.frustumCulled = false; return m;
}
/* the cut faces. uKind: 0 fat and fascia, 1 muscle, 2 bone (par 1 = cartilage or disc), 3 lung, 4 skin (par 0 at the surface .. 1 deep),
   5 local anaesthetic (par 0..1 across the layer), 6 flat colour (par = opacity). Colours are display values; nothing is lit. */
const SEC_VS = 'attribute vec2 cuv;attribute vec3 tint;attribute float par;varying vec2 vC;varying vec3 vT;varying float vP;void main(){vC=cuv;vT=tint;vP=par;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const SEC_FS = `uniform float uKind,uA,uWarn;uniform vec4 uWin,uFade;uniform float uSurf[64];uniform vec2 uSurfR;varying vec2 vC;varying vec3 vT;varying float vP;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}
vec3 voro(vec2 p){vec2 i=floor(p),f=fract(p);float d1=9.0,d2=9.0,id=0.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 r=g+h22(i+g)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h21(i+g+3.7);}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2)-sqrt(d1),id);}
float surf(float u){float x=clamp((u-uSurfR.x)/uSurfR.y,0.0,62.999);int i=int(floor(x));return mix(uSurf[i],uSurf[i+1],fract(x));}
float det(float cell,float px){return clamp(cell/px/2.4-0.3,0.0,1.0);}
void main(){float px=max(length(fwidth(vC)),1e-4);vec3 col=vT;float a=1.0;
if(uKind<0.5){float deep=smoothstep(0.4,2.6,surf(vC.x)-vC.y);vec3 v=voro(vC/mix(3.1,2.1,deep)+vec2(7.3,1.9));float k=det(2.4,px);
 vec3 sub=mix(vec3(0.925,0.80,0.50),vec3(0.965,0.865,0.60),mix(0.5,v.z,k));sub=mix(sub,vec3(0.99,0.95,0.83),(1.0-smoothstep(0.03,0.13,v.y))*0.85*k);
 vec3 dp=mix(vec3(0.865,0.815,0.73),vec3(0.915,0.875,0.80),vn(vC*vec2(0.45,1.5)+3.0));dp=mix(dp,vec3(0.95,0.925,0.87),(1.0-smoothstep(0.02,0.09,v.y))*0.45*k);col=mix(sub,dp,deep);}
else if(uKind<1.5){vec2 q=vC*vec2(mix(1.0,0.2,vP),1.0)/0.9+vT.xy*37.0;vec3 v=voro(q);float k=det(0.9,px);
 col=vT*(0.9+0.2*mix(0.5,v.z,k));col=mix(col,vT*0.5+vec3(0.47,0.34,0.31),(1.0-smoothstep(0.03,0.13,v.y))*0.5*k);col*=0.93+0.12*vn(vC*0.3+vT.xy*9.0);}
else if(uKind<2.5){if(vP>0.5){col=mix(vec3(0.624,0.769,0.894),vec3(0.70,0.82,0.92),vn(vC*1.3));}
 else{vec3 v=voro(vC/1.05+3.1);float k=det(1.05,px);vec3 mar=mix(vec3(0.561,0.204,0.188),vec3(0.659,0.275,0.243),v.z);float tr=1.0-smoothstep(0.06,0.21,v.y);col=mix(mar,vec3(0.886,0.839,0.776),mix(0.34,tr,k));}}
else if(uKind<3.5){vec3 v=voro(vC/0.85+1.7);float k=det(0.85,px);col=mix(vec3(0.68,0.34,0.41),vec3(0.78,0.45,0.51),mix(0.5,v.z,k));col=mix(col,vec3(0.54,0.24,0.31),(1.0-smoothstep(0.0,0.32,v.x))*0.4*k);col*=0.9+0.16*vn(vC*0.16);col=mix(col,vec3(0.90,0.32,0.30),uWarn*0.3);}
else if(uKind<4.5){col=mix(vec3(0.79,0.58,0.47),vec3(0.95,0.81,0.72),smoothstep(0.1,0.28,vP));col*=0.96+0.06*vn(vC*2.0);}
else if(uKind<5.5){float e=pow(abs(vP*2.0-1.0),3.0);col=mix(vec3(0.345,0.839,0.769),vec3(0.78,0.98,0.94),e*0.6+0.12*vn(vC*1.7));a=0.92;}
else{col=mix(vT,vec3(1.0,0.42,0.37),uWarn);a=vP;}
if(uFade.x>0.0)a*=smoothstep(uWin.x,uWin.x+uFade.x,vC.x);if(uFade.y>0.0)a*=smoothstep(uWin.y,uWin.y+uFade.y,vC.y);if(uFade.z>0.0)a*=1.0-smoothstep(uWin.z-uFade.z,uWin.z,vC.x);
a*=uA;if(a<0.004)discard;gl_FragColor=vec4(col,a);}`;
/* the scan plane as a sheet of light, feathered at its edges; and the field under the probe, which fades with depth */
const PLANE_FS = 'uniform vec3 uCol;uniform float uA,uField;varying vec2 vUv;void main(){vec2 d=min(vUv,1.0-vUv);float e=mix(smoothstep(0.0,0.09,d.x)*smoothstep(0.0,0.09,d.y),1.0,uField);float a=mix(0.27,mix(0.05,0.42,vUv.y*vUv.y)+(1.0-smoothstep(0.0,0.02,d.x))*0.5*vUv.y,uField);gl_FragColor=vec4(uCol,a*e*uA);if(gl_FragColor.a<0.003)discard;}';
function planeMat(col, field) { return new THREE.ShaderMaterial({ uniforms: { uCol: { value: new V3(...rgb(col)) }, uA: { value: 0 }, uField: { value: field ? 1 : 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}', fragmentShader: PLANE_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide }); }
/* a surface of revolution about +x from [x, radius] pairs (needle hub) */
function latheX(prof, segs = 20) {
  const P = [], I = []; prof.forEach(([x, r], k) => { for (let j = 0; j < segs; j++) { const t = j / segs * Math.PI * 2; P.push(x, r * Math.cos(t), r * Math.sin(t)); } if (k) for (let j = 0; j < segs; j++) { const a = (k - 1) * segs + j, b = (k - 1) * segs + (j + 1) % segs; I.push(a, b, a + segs, b, b + segs, a + segs); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* the bevelled end of a needle of radius 1: the sharp point is at (0, 1, 0), the heel of the bevel at (bl, -1, 0), the tube runs on to x = len */
function needleTipGeometry(bl, len, segs = 18) {
  const P = [], I = [], x0 = t => bl * (1 - Math.cos(t)) / 2;
  for (let j = 0; j < segs; j++) { const t = j / segs * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); P.push(x0(t), c, s, len, c, s, x0(t) + 0.02, c * 0.62, s * 0.62); }
  for (let j = 0; j < segs; j++) { const a = j * 3, b = ((j + 1) % segs) * 3; I.push(a, b, a + 1, b, b + 1, a + 1, a, a + 2, b, b, a + 2, b + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const L = [bl / 2 + 0.03, 0, 0]; for (let j = 0; j < segs; j++) { const t = j / segs * Math.PI * 2; L.push(x0(t) + 0.03, Math.cos(t) * 0.62, Math.sin(t) * 0.62); } const LI = []; for (let j = 0; j < segs; j++) LI.push(0, 1 + j, 1 + (j + 1) % segs);
  const lumen = new THREE.BufferGeometry(); lumen.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); lumen.setIndex(LI);
  return { tube: g, lumen };
}
/* a linear probe of our own design: a smooth moulded body lofted from rounded cross-sections [z, half length, half width, roundness] */
function probeGeometry() {
  const SEC = [[0, 25, 6, 7, 0], [1.4, 25.7, 6.7, 6, 0], [8.4, 25.5, 7.3, 5, 0], [8.8, 25.4, 7.4, 5, 1], [21, 21.6, 9, 3.6, 1], [36, 16.2, 10.4, 3, 1], [60, 14.2, 10.8, 2.6, 1], [80, 12.6, 9.8, 2.5, 1], [91, 8.6, 7.6, 2.2, 1], [91.4, 8.4, 7.4, 2.2, 2], [100, 4.6, 4.6, 2, 2], [114, 3.4, 3.4, 2, 2]];
  const lin = h => new THREE.Color(h).toArray(), COL = [lin('#5B647C'), lin('#E9EDF3'), lin('#3C4459')], n = 64, P = [], K = [], I = [];
  const pt = (a, b, e, j) => { const t = j / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / e)]; };
  SEC.forEach(([z, a, b, e, c], k) => { for (let j = 0; j < n; j++) { const q = pt(a, b, e, j); P.push(q[0], q[1], z); K.push(...COL[c]); } if (k) for (let j = 0; j < n; j++) { const a0 = (k - 1) * n + j, a1 = (k - 1) * n + (j + 1) % n; I.push(a0, a1, a0 + n, a1, a1 + n, a0 + n); } });
  /* the face (the lens) and the top, with their own vertices so the edge stays crisp */
  for (const [z, a, b, e, col, flip] of [[0, 25, 6, 7, lin('#232836'), true], [114, 3.4, 3.4, 2, COL[2], false]]) { const c0 = P.length / 3; P.push(0, 0, z); K.push(...col); for (let j = 0; j < n; j++) { const q = pt(a, b, e, j); P.push(q[0], q[1], z); K.push(...col); } for (let j = 0; j < n; j++) { const a0 = c0 + 1 + j, a1 = c0 + 1 + (j + 1) % n; if (flip) I.push(c0, a1, a0); else I.push(c0, a0, a1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function mountEspScene(el, opts = {}) {
  injectCSS(); LIVE++;
  const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, STILL = !!opts.still, DUR = RM || STILL ? 0 : 480;
  let disposed = false, raf = 0, dirty = false, onScreen = true, lastT = 0, M = null, G = null, I = null, bonesBuf = null, fullBuf = null;
  let layoutDirty = true, idDirty = true, idTimer = 0, idRT = null, idBuf = null, idW = 0, idH = 0, lastCam = '', idAt = 0, layoutFull = false, pending = 0, turning = false, camAnim = null, tw = null, curView = null, frameCount = 0;
  const items = [], byId = {}, frameFns = new Set(), rules = [], extraKeys = {}, waiters = [], calls = [], marks = [], ribbons = [], timers = new Set();
  const BASE = Object.assign({}, TOUR_BASE), st = Object.assign({}, BASE, { mode: 'group', view: 'group' });
  const tour = { index: -1, active: false, playing: false, beat: 0, timer: 0, defs: Object.assign({}, TOUR, BLOCK_TOUR), steps: [] };

  el.classList.add('esp3d');
  el.innerHTML = `<div class="esp3d-cap"><h2 class="esp3d-t">Erector spinae plane block · 3D anatomy</h2><span class="esp3d-tag">Adult</span><span class="esp3d-tag warn">Draft for clinical sign-off</span><p class="esp3d-sub"><b>Adult anatomy. Fibre lines illustrative. Draft for clinical sign-off.</b> <span class="esp3d-modeline"></span></p></div>
<div class="esp3d-main"><div class="esp3d-left">
<div class="esp3d-stage" tabindex="0" role="application" aria-roledescription="3D model" aria-label="3D anatomy model of the back. Drag or use the arrow keys to turn it; plus and minus zoom; Page Up and Page Down peel one layer; Escape clears the selection."><p class="esp3d-load">Loading 3D anatomy…</p><svg class="esp3d-lines" aria-hidden="true"></svg><div class="esp3d-labs"></div><div class="esp3d-key" hidden></div><div class="esp3d-badge" aria-hidden="true"></div><svg class="esp3d-comp" viewBox="-37 -37 74 74" aria-hidden="true"></svg><p class="esp3d-prog" hidden></p><p class="esp3d-hint">Drag to turn · scroll or pinch to zoom · select a structure for its name</p></div>
<div class="esp3d-tour" role="group" aria-label="Guided tour"><div class="esp3d-tour-row"><span class="esp3d-count">Guided tour</span><button type="button" class="esp3d-b" data-tour="back" aria-label="Previous step">Back</button><button type="button" class="esp3d-b" data-tour="play" aria-pressed="false">Play</button><button type="button" class="esp3d-b" data-tour="next" aria-label="Next step">Next</button><button type="button" class="esp3d-b" data-tour="exit" hidden>Explore freely</button><div class="esp3d-dots" role="group" aria-label="Tour steps"></div></div><p class="esp3d-capline" aria-live="polite"></p></div>
<div class="esp3d-bar esp3d-views" role="toolbar" aria-label="Views"></div>
</div><div class="esp3d-side">
<div class="esp3d-sec" data-sec="peel"><h3 id="esp3d-peel-h">Peel layer by layer</h3><ol class="esp3d-layers" role="group" aria-labelledby="esp3d-peel-h"></ol><label class="esp3d-range"><span>Depth</span><input type="range" min="0" max="6" step="1" value="1" aria-label="Peel depth, skin to bone"></label><div class="esp3d-bar esp3d-sides" role="group" aria-label="Which side is peeled" style="margin-top:8px"></div></div>
<div class="esp3d-sec" data-sec="focus"><h3>Teaching focus</h3><div class="esp3d-bar esp3d-focus" role="toolbar" aria-label="Teaching focus"></div></div>
<div class="esp3d-sec" data-sec="show"><h3>Show</h3><div class="esp3d-bar esp3d-togs" role="toolbar" aria-label="Show or hide"></div></div>
<div class="esp3d-info" aria-live="polite"></div>
</div></div>
<details class="esp3d-structs" open><summary>Structures (keyboard list: Tab to the list, arrow keys to move, Enter to select)</summary><div class="esp3d-list" role="group" aria-label="Structures in this scene"></div></details>
<div class="esp3d-leg"></div><details class="esp3d-src"><summary>Sources, illustrative and unresolved items</summary><div></div></details>`;
  const $ = q => el.querySelector(q), $$ = q => el.querySelectorAll(q), stage = $('.esp3d-stage'), linesSvg = $('.esp3d-lines'), labLayer = $('.esp3d-labs'), info = $('.esp3d-info'), comp = $('.esp3d-comp'), prog = $('.esp3d-prog'), side = $('.esp3d-side');
  const m2w = v => new V3(v[0], v[2], -v[1]); /* site frame (z up, +y posterior) to world (y up) */
  const emit = (name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!disposed) fn(); }, ms); timers.add(t); return t; };

  /* ---------- three ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setClearColor(0x0B1020, 1);
  stage.insertBefore(renderer.domElement, stage.firstChild); renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 10, 9000);
  /* lights follow the camera: a warm key from the viewer's upper left, low enough to rake across the surface relief, and a cool rim */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x38425f, 0.92));
  const key = new THREE.DirectionalLight(0xfff3e4, 2.0); key.position.set(-560, 620, 760); const rim = new THREE.DirectionalLight(0xbcd2ff, 0.55); rim.position.set(640, -160, -700);
  for (const L of [key, rim]) { camera.add(L); L.target.position.set(0, 0, -1); camera.add(L.target); } scene.add(camera);
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root); const overlay = new THREE.Group(); root.add(overlay); root.updateMatrixWorld(true);
  const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = !RM && !STILL; controls.dampingFactor = 0.12; controls.rotateSpeed = 0.8; controls.zoomToCursor = true; controls.minDistance = 70; controls.maxDistance = 5200;
  const ray = new THREE.Raycaster(), _v = new V3(), _w = new V3();
  /* block mode cuts the model with these three planes: a point is removed only where it is behind all of them (see setClip). Until a cut opens they remove nothing. */
  const CLIP = [0, 1, 2].map(() => new THREE.Plane(new V3(0, 1, 0), 1e7)), clipM = m => { m.clippingPlanes = CLIP; m.clipIntersection = true; return m; }; renderer.localClippingEnabled = true;
  const mkBlack = clipM(new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide })), mkSel = clipM(new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide })), mkTeach = clipM(new THREE.MeshBasicMaterial({ color: 0x00ff00, side: THREE.DoubleSide }));
  const olMat = outlineQuadMat(), olScene = new THREE.Scene(), olCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), olQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), olMat); olQuad.frustumCulled = false; olScene.add(olQuad); let maskRT = null;

  function invalidate() { dirty = true; if (!raf && onScreen && !disposed) raf = requestAnimationFrame(frame); }
  const project = (p, out = []) => { _w.copy(p).applyMatrix4(root.matrixWorld).project(camera); out[0] = (_w.x + 1) / 2 * stage.clientWidth; out[1] = (1 - _w.y) / 2 * stage.clientHeight; out[2] = _w.z; return out; };
  const ppm = p => { _v.copy(p).applyMatrix4(root.matrixWorld); return stage.clientHeight / (2 * Math.max(1, camera.position.distanceTo(_v)) * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)); };

  /* ---------- tokens ---------- */
  function match(it, tok) {
    if (tok === it.id || tok === it.canonical) return true;
    if (typeof tok !== 'string' || tok.indexOf(':') < 0) return false; const p = tok.split(':');
    if (p[0] === 'layer') return it.kind === 'muscle' && it.layer === +p[1] && (!p[2] || it.side === p[2]);
    if (p[0] === 'kind') return it.kind === p[1] && (!p[2] || it.side === p[2]);
    if (p[0] === 'col') return it.column === p[1] && (!p[2] || it.side === p[2]);
    return false;
  }
  const matchAny = (it, list) => !!list && list.some(t => match(it, t));
  const find = tok => items.filter(it => match(it, tok));

  /* ---------- build ---------- */
  function mkItem(s, extra) {
    const it = Object.assign({ id: s.id, s, kind: s.kind, side: s.side === 'r' || s.side === 'l' ? s.side : 'm', layer: s.layer, column: s.column || null, canonical: s.canonical || s.id, name: s.name, mesh: null, mat: null, gmat: null, labels: [],
      cur: { a: 0, g: 0, tk: 0 }, from: { a: 0, g: 0, tk: 0 }, to: { a: 0, g: 0, tk: 0 }, col: new THREE.Color(), colFrom: new THREE.Color(), colTo: new THREE.Color(), col0: new THREE.Color(), pid: items.length + 1, info: null, outline: null }, extra);
    items.push(it); byId[it.id] = it; return it;
  }
  function setProg(t) { if (!t) { prog.hidden = true; return; } prog.hidden = false; prog.textContent = t; }
  async function build() {
    const load = $('.esp3d-load'), sizes = {}, say = () => { const got = Object.values(sizes).reduce((a, b) => a + b, 0), tot = M ? M.chunks.bones.bytes + M.chunks.bones_full.bytes : 7.6e6; if (load) load.textContent = `Loading 3D anatomy… ${Math.min(99, Math.round(got / tot * 100))}%`; };
    M = await getJSON(ESP + 'esp.json', { cache: 'no-cache' }); if (disposed) return;
    const v = '?v=' + encodeURIComponent(M.generated + '.' + M.version), bin = c => ESP + c.file + '?v=' + c.sha256.slice(0, 10);
    [G, I, bonesBuf, fullBuf] = await Promise.all([getJSON(ESP + 'group.json' + v), getJSON(ESP + 'info.json' + v), getBytes(bin(M.chunks.bones), n => { sizes.a = n; say(); }), getBytes(bin(M.chunks.bones_full), n => { sizes.b = n; say(); })]);
    if (disposed) return;
    BOX.full = G.camera.frame_box;
    for (const s of M.structures) {
      const it = mkItem(s); it.info = s.info ? I.structures[s.info] || null : null;
      if (s.chunk === 'bones' || s.chunk === 'bones_full') addBone(it, s.chunk === 'bones' ? bonesBuf : fullBuf);
      else if (s.kind === 'muscle') { it.col0.set(s.colour || '#B4574C'); it.col.copy(it.col0); }
    }
    /* the skin is one mesh in the data; here it is two halves so one side can be peeled */
    const sk = byId.skin; if (sk) { sk.kind = 'skinsrc'; for (const sd of ['r', 'l']) mkItem({ id: 'skin_' + sd, canonical: 'skin', name: 'Skin', kind: 'skin', side: sd, layer: 0, info: 'skin' }, { info: I.structures.skin }); }
    /* humerus and clavicle: used from the ESP bone set if a later build adds them (ids humerus_r, clavicle_r ...); otherwise only on request, from the site atlas */
    for (const it of items) if (/^(humerus|clavicle)_[rl]$/.test(it.id)) it.kind = 'arm';
    if (opts.armBones === true && !byId.humerus_r) for (const sd of ['r', 'l']) for (const b of ['clavicle', 'humerus']) mkItem({ id: b + '_' + sd, canonical: b + '_' + sd, name: (sd === 'r' ? 'Right ' : 'Left ') + b, kind: 'arm', side: sd, layer: 6 }, { atlas: (sd === 'r' ? 'right ' : 'left ') + b });
    buildMarks(); buildOverlays(); buildUI(); buildBlockUI(); tour.steps = (I.tour || []).map(s => Object.assign({ pending: !tour.defs[s.id] }, s)); buildTourUI();
    /* opening state */
    const o = opts, patch = {};
    if (o.isolate) patch.mode = 'isolate'; else if (o.layer != null && o.view !== 'group') { patch.mode = 'layers'; patch.layer = clamp(+o.layer || 0, 0, 6); }
    if (o.side === 'both') patch.side = 'both'; if (o.labels === false) patch.names = false; if (o.columns != null) patch.columns = !!o.columns; else if (patch.mode === 'isolate') patch.columns = true;
    Object.assign(st, patch);
    const bp = o.tour != null && o.tour !== '' && o.tour !== false ? null : blockOpts(o); if (bp) { B.prev = { mode: 'group', layer: 1, side: 'right', names: o.labels !== false, columns: false, view: 'group' }; Object.assign(st, bp); B.keepView = !!o.view; }
    ro.observe(stage); ro2.observe(el); resize(); layoutClass();
    const firstView = o.view && VIEWS.some(x => x.id === o.view) ? o.view : (st.mode === 'group' ? 'group' : st.mode === 'isolate' ? 'group' : 'posterior');
    if (o.tour != null && o.tour !== '' && o.tour !== false) await setTourStep(o.tour, { instant: true });
    else { await ensure(); if (disposed) return; setView(firstView, true); if (bp && !o.view) B.view = null; applyTargets(true); }
    if (o.az || o.el || o.zoom) orbit(THREE.MathUtils.degToRad(+o.az || 0), THREE.MathUtils.degToRad(-(+o.el || 0)), o.zoom ? 1 / +o.zoom : 1, true);
    if (o.select) select(o.select, null, true); else showInfo(null);
    if (load) load.remove(); syncUI(); hookInput(); prewarm(); invalidate();
    await settled();
    if (opts.preload !== false && !disposed) later(() => ensure(true).catch(() => {}), 350);
  }

  function addBone(it, buf) {
    const s = it.s, k = s.kind; if (s.off_by_default || k === 'fascia') { it.never = true; return; }
    const g = binGeometry(buf, s), col = k === 'disc' || k === 'symphysis' ? C.disc : k === 'cartilage' ? C.cart : k === 'teeth' ? C.teeth : k === 'pleura' ? C.lung : k === 'ligament' ? C.lig : C.bone;
    it.col0.set(col); it.col.copy(it.col0);
    if (k === 'pleura') it.mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, transparent: true, opacity: 0.8 });
    else if (k === 'ligament') it.mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    else it.mat = boneMat(col, k === 'disc' || k === 'cartilage' || k === 'symphysis' ? { roughness: 0.6 } : k === 'teeth' ? { roughness: 0.4 } : {});
    it.baseOp = k === 'pleura' ? 0.8 : k === 'ligament' ? 0.9 : 1; it.sheet = k === 'pleura' || k === 'ligament';
    clipM(it.mat); it.mesh = new THREE.Mesh(g, it.mat); it.mesh.visible = false; it.mesh.userData.item = it; root.add(it.mesh);
    /* where a leader line or a number may sit: the most posterior point (ribs: lateral to the transverse process, near the angle) */
    const P = g.attributes.position.array; let b = -1, by = -1e9; for (let i = 0; i < P.length; i += 3) { if (k === 'rib' && Math.abs(P[i] + 0.6) < (s.number === 1 ? 36 : 52)) continue; /* the first rib is short: its number sits at the tubercle so that it does not land on the second rib's */ if (P[i + 1] > by) { by = P[i + 1]; b = i; } }
    if (b < 0) b = 0; it.anchor = new V3(P[b], P[b + 1], P[b + 2]);
  }
  async function loadMuscle(it) {
    if (it.mesh || it.loading) return it.loading; const s = it.s;
    return it.loading = (async () => {
      const g = await muscleFibreGeometry(s.fibre); if (!g || disposed) { if (g) g.dispose(); return; }
      it.mat = clipM(muscleFibreMaterial(s.fibre, { colour: '#' + it.col.getHexString(), opacity: 1 })); it.mat.color.copy(it.col);
      it.mesh = new THREE.Mesh(g, it.mat); it.mesh.visible = false; it.mesh.userData.item = it; root.add(it.mesh);
      const lp = (s.label && s.label.points) || null; it.anchor = lp ? new V3(...lp[Math.floor(lp.length / 2)]) : g.boundingBox.getCenter(new V3());
      const nm = NAME[it.canonical], two = nm && stackName(nm); if (nm) for (const [path, kind] of [[s.label, 'main'], [s.label_thoracic, 'thor']]) { addName(it, path, nm, 0.5, kind); if (two) addName(it, path, two, 0.5, kind); }
      /* the column name: on the path group.json gives, and on each member's own path so a close view can still name the column */
      for (const cn of G.column_names || []) if (cn.path.mesh === it.id) addName(it, cn.path, [COLS[cn.column].label, '', COLS[cn.column].cap], COLS[cn.column].at, 'col', cn.column);
      if (it.column && COLS[it.column] && it.side === 'r') { const c = COLS[it.column]; addName(it, s.label_thoracic || s.label, [c.label, '', Math.min(c.cap, (nm ? nm[2] : 6) * 1.25)], 0.5, 'col', it.column); }
    })();
  }
  async function loadSkin() {
    const a = byId.skin_r; if (!a || a.mesh || a.loading) return a && a.loading;
    return a.loading = (async () => {
      const [pb, ib] = await Promise.all([getBytes(MODEL + 'skin2_pos.wasm?v=34'), getBytes(MODEL + 'skin2_idx.wasm?v=34')]); if (disposed) return;
      const pos = new Float32Array(pb), idx = new Uint32Array(ib), full = new THREE.BufferGeometry(); full.setAttribute('position', new THREE.BufferAttribute(pos, 3)); full.setIndex(new THREE.BufferAttribute(idx, 1)); full.computeVertexNormals();
      const nrm = full.attributes.normal.array; full.dispose();
      for (const sd of ['r', 'l']) {
        const map = new Map(), P = [], N = [], T = [];
        for (let t = 0; t < idx.length; t += 3) { const i0 = idx[t], i1 = idx[t + 1], i2 = idx[t + 2], cx = (pos[i0 * 3] + pos[i1 * 3] + pos[i2 * 3]) / 3, cy = (pos[i0 * 3 + 1] + pos[i1 * 3 + 1] + pos[i2 * 3 + 1]) / 3, cz = (pos[i0 * 3 + 2] + pos[i1 * 3 + 2] + pos[i2 * 3 + 2]) / 3;
          if (cy < -158 || cz < 868 || (sd === 'r') !== (cx < -0.6)) continue; /* back only: the front of the body and everything below the loin is never built */
          for (const v of [i0, i1, i2]) { let j = map.get(v); if (j === undefined) { j = P.length / 3; map.set(v, j); P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); N.push(nrm[v * 3], nrm[v * 3 + 1], nrm[v * 3 + 2]); } T.push(j); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(T); g.computeBoundingBox(); g.computeBoundingSphere();
        const it = byId['skin_' + sd]; it.mat = clipM(skinMat()); it.col0.set(C.skin); it.col.copy(it.col0); it.mesh = new THREE.Mesh(g, it.mat); it.mesh.visible = false; it.mesh.renderOrder = 3; it.mesh.userData.item = it; root.add(it.mesh); it.anchor = new V3(sd === 'r' ? -70 : 70, 30, 1260);
      }
    })();
  }
  async function loadArm() {
    const a = byId.humerus_r; if (!a || a.mesh || a.loading) return a && a.loading;
    return a.loading = (async () => {
      const [pb, ib, db, MJ] = await Promise.all([getBytes(MODEL + 'bone_pos.wasm?v=34'), getBytes(MODEL + 'bone_idx.wasm?v=34'), getBytes(MODEL + 'bone_pid.wasm?v=34'), getJSON(MODEL + 'model.json?v=69')]); if (disposed) return;
      const pos = new Float32Array(pb), idx = new Uint32Array(ib), pid = new Uint16Array(db), want = new Map();
      for (const it of items) if (it.atlas) { const i = MJ.bones.indexOf(it.atlas); if (i >= 0) want.set(i, { it, map: new Map(), P: [], T: [] }); }
      for (let t = 0; t < idx.length; t += 3) { const w = want.get(pid[idx[t]]); if (!w || pid[idx[t + 1]] !== pid[idx[t]] || pid[idx[t + 2]] !== pid[idx[t]]) continue;
        for (let k = 0; k < 3; k++) { const v = idx[t + k]; let j = w.map.get(v); if (j === undefined) { j = w.P.length / 3; w.map.set(v, j); w.P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); } w.T.push(j); } }
      for (const w of want.values()) { if (!w.T.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(w.P, 3)); g.setIndex(w.T); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
        const it = w.it; it.col0.set(C.bone); it.col.copy(it.col0); it.mat = clipM(boneMat(C.bone)); it.baseOp = 1; it.mesh = new THREE.Mesh(g, it.mat); it.mesh.visible = false; it.mesh.userData.item = it; root.add(it.mesh); it.anchor = g.boundingBox.getCenter(new V3()); }
    })();
  }
  /* what the current state needs; all = everything (background preload) */
  function ensure(all) {
    const jobs = [], needAll = all || st.mode === 'layers';
    for (const it of items) if (it.kind === 'muscle' && !it.mesh && (needAll || wants(it))) jobs.push(() => loadMuscle(it));
    if (st.block && !B.ready) jobs.push(loadBlock);
    if (needAll || st.skin === 'ghost') { jobs.push(loadSkin); if (byId.humerus_r && byId.humerus_r.atlas) jobs.push(loadArm); }
    const todo = jobs.length; if (!todo) return Promise.resolve();
    pending++; let done = 0, i = 0; const tick = () => { if (todo > 6 && !all) setProg(`Loading muscles and skin… ${done} of ${todo}`); };
    tick();
    return new Promise(res => {
      const next = () => { if (disposed) return res(); if (i >= todo) { if (done >= todo) { pending--; setProg(''); applyTargets(false); res(); } return; }
        const job = jobs[i++]; Promise.resolve().then(job).catch(e => console.warn('[esp3d]', e)).then(() => { done++; tick(); next(); }); };
      for (let k = 0; k < 6; k++) next();
    });
  }

  /* ---------- names along the muscles ----------
     Each name is a strip of text laid along the label path the manifest gives for that muscle. The strip is rebuilt whenever
     the view comes to rest: it takes a readable size for the zoom, slides along the path to a stretch that is on screen and not
     covered by anything, turns round rather than read upside down, and is left out when it would be too small or would touch
     another name. */
  const NSEG = 60, CLEAR = [0.5, 0.72, 1], texCache = new Map(), _t3 = new V3(), _b3 = new V3(), _p3 = new V3(), _q = [];
  function nameTex(main, sub, stacked) {
    const k = main + '|' + (sub || '') + (stacked ? '|2' : ''); let t = texCache.get(k);
    if (!t) { const c = nameCanvas(main, sub, stacked), tex = new THREE.CanvasTexture(c.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t = { tex, aspect: c.aspect, capFrac: c.capFrac, ink: c.ink, mat: ribbonMat(tex) }; texCache.set(k, t); }
    return t;
  }
  function addName(it, path, nm, at, kind, column) {
    if (!path || !path.points || path.points.length < 2) return;
    const P = path.points.map(p => new V3(p[0], p[1], p[2])), Nn = path.normals.map(n => new V3(n[0], n[1], n[2]).normalize());
    const mean = Nn.reduce((a, n) => a.add(n), new V3()).normalize(), acc = [0]; for (let i = 1; i < P.length; i++) acc.push(acc[i - 1] + P[i].distanceTo(P[i - 1]));
    const tot = acc[acc.length - 1], curve = new THREE.CatmullRomCurve3(P, false, 'centripetal'), L = curve.getLength(), T = nameTex(nm[0], nm[1], nm[3] === 'stack'), capMin = Math.max(nm[2] * 0.4, 2);
    if (capMin / T.capFrac * T.aspect > L * 0.985) return; /* the path is too short for this name at any readable size */
    const nAt = (u, out) => { const s = u * tot; let i = 1; while (i < P.length - 1 && acc[i] < s) i++; const f = clamp((s - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]), 0, 1); return out.copy(Nn[i - 1]).lerp(Nn[i], f).multiplyScalar(0.4).addScaledVector(mean, 0.6).normalize(); };
    const K = clamp(Math.round(L / 7), 6, 56), S = [], B = [], nn = new V3(), tt = new V3(); for (let k = 0; k < K; k++) { const u = (k + 0.5) / K; nAt(u, nn); curve.getTangentAt(u, tt); B.push(new V3().crossVectors(nn, tt).normalize()); S.push(curve.getPointAt(u).addScaledVector(nn, 0.9)); }
    const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NSEG + 1) * 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((NSEG + 1) * 4), 2));
    for (let i = 0; i < NSEG; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(idx); g.setDrawRange(0, 0);
    const mesh = new THREE.Mesh(g, T.mat); mesh.renderOrder = 6; mesh.visible = false; mesh.frustumCulled = false; mesh.raycast = () => {}; it.mesh.add(mesh);
    const R = { it, kind, stack: nm[3] === 'stack', column: column || null, curve, L, nAt, S, B, vis: new Uint8Array(K), ok: new Uint8Array(K), scr: new Uint8Array(K), cap0: 0, mean, capMax: nm[2], capMin, at, mesh, T, place: null, flip: false, on: false, a: new V3(), b: new V3(), mid: new V3() };
    it.labels.push(R); ribbons.push(R);
  }
  /* a long name on a short muscle may be written on two lines instead */
  function stackName(nm) { if (nm[1] || nm[0].indexOf(' ') < 0) return null; const w = nm[0].split(' '); return [w[0], w.slice(1).join('\n'), nm[3] || nm[2] * 0.86, 'stack']; }
  function nameWanted(it, R) {
    if (!st.names || (st.block && st.cut)) return false; if (st.mode === 'layers' && st.layer === 0 && st.skin === 'auto') return false;
    const colMode = st.mode !== 'layers' || st.colNames;
    if (R.kind === 'col') { if (!colMode || it.side !== 'r') return false; return st.mode !== 'layers' || st.columns === true || (Array.isArray(st.columns) && st.columns.includes(R.column)); }
    if (colMode && it.layer === 4) return false; if (st.mode === 'group') return false;
    if (st.only) return matchAny(it, st.only); return true;
  }
  /* the cap height (mm) a name would like at this zoom: about the same size on screen at any distance, never wider than the belly */
  function wantCap(R, pm) { const col = R.kind === 'col', target = clamp((col ? 11.5 : 9.6) + 1.25 * pm, 10.5, col ? 17 : 15); return clamp(target / pm, R.capMin, R.capMax); }
  /* where, and how large, the name can be written just now; null if nowhere */
  function fitName(R, w, h, fresh) {
    const K = R.S.length, ok = R.ok, scr = R.scr; let any = 0;
    for (let k = 0; k < K; k++) { const q = project(R.S[k], _q); scr[k] = q[2] < 1 && q[0] > 9 && q[0] < w - 9 && q[1] > 9 && q[1] < h - 9 ? 1 : 0; if (scr[k] && R.vis[k]) any++; }
    if (any < 2) return null;
    /* R.vis[k] says how much of the wanted text height is clear at sample k (0..100): a smaller name needs less */
    const mark = cap => { const need = Math.min(1, cap / (R.cap0 || cap)) * 100 - 15; for (let k = 0; k < K; k++) ok[k] = scr[k] ? (R.vis[k] > 0 && R.vis[k] >= need ? 1 : 2) : 0;
      for (let k = 0; k < K; k++) if (ok[k] === 2) ok[k] = k > 0 && k < K - 1 && ok[k - 1] === 1 && ok[k + 1] === 1 ? 3 : 0; }; /* one covered sample between two clear ones does not break the run */
    const step = R.L / K, minPx = R.kind === 'col' ? 6 : 6.1, runOk = (a, b) => { for (let k = Math.max(0, Math.floor(a / step + 0.3)); k <= Math.min(K - 1, Math.floor(b / step - 0.3)); k++) if (!ok[k]) return false; return true; };
    let km = 0, kd = 1e9; const pref = R.place && R.on ? R.place.s0 + R.place.W / 2 : R.at * R.L; for (let k = 0; k < K; k++) if (scr[k] && R.vis[k]) { const d = Math.abs((k + 0.5) * step - pref); if (d < kd) { kd = d; km = k; } }
    const pm = ppm(R.S[km]); let cap = wantCap(R, pm); if (cap * pm < minPx) return null;
    /* stay where it is while that still works: names should not creep about as the view changes */
    if (!fresh && R.place && R.on && R.place.cap > cap * 0.74 && R.place.cap < cap * 1.3 && R.place.cap * pm >= minPx) { mark(R.place.cap); if (runOk(R.place.s0, R.place.s0 + R.place.W)) return { keep: true, s0: R.place.s0, W: R.place.W, cap: R.place.cap, H: R.place.H, capPx: R.place.cap * pm, pref }; }
    for (let tries = 0; tries < 8; tries++) {
      const W = cap / R.T.capFrac * R.T.aspect;
      if (W <= R.L * 0.985) { const runs = []; let k = 0; mark(cap);
        while (k < K) { if (!ok[k]) { k++; continue; } let j = k; while (j + 1 < K && ok[j + 1]) j++; const a = (k + 0.2) * step, b = (j + 0.8) * step; if (b - a >= W) runs.push([a + W / 2, b - W / 2]); k = j + 1; }
        if (runs.length) return { runs, W, cap, H: cap / R.T.capFrac, capPx: cap * pm, pref }; }
      cap *= 0.88; if (cap < R.capMin || cap * pm < minPx) break;
    }
    return null;
  }
  function buildName(R, pl, flip) {
    const g = R.mesh.geometry, pos = g.attributes.position.array, uv = g.attributes.uv.array, n = clamp(Math.ceil(pl.W / 2.2), 8, NSEG), hh = pl.H / 2, nn = _w;
    for (let i = 0; i <= n; i++) { const u = clamp((pl.s0 + pl.W * i / n) / R.L, 0, 1), p = R.curve.getPointAt(u, _p3); R.nAt(u, nn); R.curve.getTangentAt(u, _t3); _b3.crossVectors(nn, _t3).normalize(); nn.crossVectors(_t3, _b3).normalize();
      const cx = p.x + nn.x * 0.9, cy = p.y + nn.y * 0.9, cz = p.z + nn.z * 0.9, o = i * 6, q = i * 4, uu = flip ? 1 - i / n : i / n;
      pos[o] = cx + _b3.x * hh; pos[o + 1] = cy + _b3.y * hh; pos[o + 2] = cz + _b3.z * hh; pos[o + 3] = cx - _b3.x * hh; pos[o + 4] = cy - _b3.y * hh; pos[o + 5] = cz - _b3.z * hh;
      uv[q] = uu; uv[q + 1] = flip ? 0 : 1; uv[q + 2] = uu; uv[q + 3] = flip ? 1 : 0;
      if (i === 0) R.a.set(cx, cy, cz); if (i === n) R.b.set(cx, cy, cz); if (i === (n >> 1)) R.mid.set(cx, cy, cz); }
    g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.setDrawRange(0, n * 6); R.place = pl; R.flip = flip;
  }
  /* never upside down or mirrored: the run is turned round when it would read right to left (or downwards, if it is upright) */
  function readsBackwards(R, a, b) { const dx = b[0] - a[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1, sc = Math.abs(dx) / L > 0.3 ? dx / L : dy / L; return R.flip ? sc < 0.12 : sc < -0.12; }
  const facing = R => { _v.copy(R.mid).applyMatrix4(root.matrixWorld); _w.copy(R.mean).transformDirection(root.matrixWorld); return _w.dot(_v.sub(camera.position).normalize().negate()); };
  function layoutLabels(full) {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    if (!full) { /* the view is still moving: keep each name where it is, turn it if it would read backwards, drop it if it faces away */
      for (const R of ribbons) { if (!R.on) continue; if (facing(R) < 0.2) { R.mesh.visible = false; continue; } R.mesh.visible = true; const a = project(R.a), b = project(R.b, _q); const f = readsBackwards(R, a, b); if (f !== R.flip) buildName(R, R.place, f); }
      layoutMarks(w, h); return; }
    const cand = [];
    for (const it of items) { if (!it.labels.length) continue; const live = it.mesh.visible && it.cur.a > 0.9 && it.cur.g < 0.5; let best = null;
      for (const R of it.labels) { R._f = null; if (!live || !nameWanted(it, R)) continue; const pl = fitName(R, w, h); if (!pl) continue; R._f = pl;
        const sc = pl.capPx * (R.stack ? 0.8 : 1) * (R.on ? 1.1 : 1); if (R.kind === 'col') cand.push(R); else if (!best || sc > best._sc) { best = R; R._sc = sc; } }
      if (best) cand.push(best); }
    const cutR = cut('r'), cutL = cut('l'), pri = R => (matchAny(R.it, st.teach) || st.select === R.it.id ? 200 : 0) + (R.kind === 'col' ? 100 : 0) + (st.mode === 'layers' && R.it.layer === (R.it.side === 'r' ? Math.max(1, cutR) : Math.max(1, cutL)) ? 40 : 0) + (R.on ? 6 : 0) + R._f.capPx;
    cand.sort((a, b) => pri(b) - pri(a)); const placed = [], cols = new Set(), keep = new Set();
    const tryAt = (R, pl, c) => { const px = []; for (let i = 0; i <= 6; i++) { const u = clamp((c - pl.W / 2 + pl.W * i / 6) / R.L, 0, 1); px.push(project(R.curve.getPointAt(u, _p3)).slice(0, 2)); } const r = pl.capPx / R.T.capFrac * R.T.ink + 2; return placed.some(p => polyDist(p.px, px) < p.r + r) ? null : { px, r }; };
    for (const R of cand) { let pl = R._f, hit = null, c = 0; if (R.kind === 'col' && cols.has(R.column + R.it.side)) continue;
      if (pl.keep) { c = pl.s0 + pl.W / 2; hit = tryAt(R, pl, c); if (!hit) { pl = R._f = fitName(R, w, h, true); if (!pl) continue; } }
      if (!hit) { /* the free stretch nearest the preferred place that does not touch a name already written */
        const cs = []; for (const [lo, hi] of pl.runs) { const n = Math.max(1, Math.ceil((hi - lo) / (pl.W / 4))); for (let i = 0; i <= n; i++) cs.push(lo + (hi - lo) * i / n); cs.push(clamp(pl.pref, lo, hi)); }
        cs.sort((x, y) => Math.abs(x - pl.pref) - Math.abs(y - pl.pref)); for (const x of cs) { hit = tryAt(R, pl, x); if (hit) { c = x; break; } } if (!hit) continue; }
      placed.push(hit); keep.add(R); if (R.kind === 'col') cols.add(R.column + R.it.side);
      const f = readsBackwards(R, hit.px[0], hit.px[6]), s0 = c - pl.W / 2; if (!R.on || !R.place || Math.abs(R.place.s0 - s0) > 0.01 || Math.abs(R.place.W - pl.W) > 0.01 || f !== R.flip) buildName(R, { s0, W: pl.W, cap: pl.cap, H: pl.H }, f); }
    for (const R of ribbons) { R.on = keep.has(R); R.mesh.visible = R.on && facing(R) >= 0.2; }
    layoutMarks(w, h);
  }
  /* numbers and levels (always face the viewer) */
  function layoutMarks(w, h) {
    const boxes = [], behind = (controls.target.z - camera.position.z) / Math.max(1, camera.position.distanceTo(controls.target)) > 0.45;
    for (const m of marks) { let on = markWanted(m) && (m.occ !== false || (m.group === 'level' && behind && cut('r') >= 5)); const p = on ? project(m.p) : null; if (on && (p[2] > 1 || p[0] < 4 || p[0] > w - 4 || p[1] < 4 || p[1] > h - 4)) on = false;
      if (on) { const k = ppm(m.p), hp = clamp(m.mm * k, m.minPx, m.maxPx), wp = hp * m.aspect, x0 = p[0] - wp * m.sprite.center.x, y0 = p[1] - hp / 2;
        if (boxes.some(q => x0 < q[0] + q[2] && x0 + wp > q[0] && y0 < q[1] + q[3] - 1 && y0 + hp - 1 > q[1])) on = false; else { boxes.push([x0, y0, wp, hp]); m.sprite.scale.set(wp / k, hp / k, 1); } }
      m.sprite.visible = on; }
  }

  /* ---------- rib numbers, vertebral levels and other small marks ---------- */
  function addMark(def) {
    const pc = pillCanvas(def.text, def.bare ? { bare: true } : { bg: def.bg, border: def.border }), tex = new THREE.CanvasTexture(pc.canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, toneMapped: false })); sp.renderOrder = 20; sp.visible = false; sp.position.copy(def.p); if (def.center) sp.center.set(def.center[0], def.center[1]); overlay.add(sp);
    const m = Object.assign({ sprite: sp, tex, aspect: pc.aspect, mm: 9, minPx: 13, maxPx: 30, occ: true }, def); marks.push(m); return m;
  }
  function buildMarks() {
    for (const L of G.levels || []) { const it = byId[L.id]; if (!it || !it.mesh) continue; const p = new V3(...L.posterior_point); it.level = p.clone(); addMark(Object.assign({ id: 'level:' + L.id, group: 'level', level: L.id, text: L.label, p: p.clone().add(new V3(0, 2.5, 0)), owner: it, mm: 9, minPx: 15.5, maxPx: 27, center: [1.12, 0.5] }, L.id === 't5' ? { bg: 'rgba(60,40,0,0.94)', border: '#F6B92B' } : {})); }
    for (const it of items) if (it.kind === 'rib' && it.mesh) addMark({ id: 'rib:' + it.id, group: 'rib', text: String(it.s.number), p: it.anchor.clone().add(new V3(0, 1.5, 0)), owner: it, bare: true, mm: 11, minPx: 17, maxPx: 30 });
  }
  function markWanted(m) {
    const o = m.owner; if (o && !(o.mesh && o.mesh.visible && o.cur.a > 0.9)) return false;
    if (st.block && st.cut) return false; if (m.group === 'tour') return true; if (!st.names) return false;
    if (m.group === 'level') { if (st.levels) return st.levels.includes(m.level); return st.mode === 'layers' && st.layer >= 5; }
    if (m.group === 'rib') { if (st.ribs === false) return false; if (st.mode !== 'layers' || st.layer < 5) return false; return o.side === 'r' || st.side === 'both'; }
    return true;
  }
  function syncTourMarks() {
    const want = st.marks || []; for (let i = marks.length - 1; i >= 0; i--) { const m = marks[i]; if (m.group === 'tour' && !want.some(d => d.id === m.id)) { overlay.remove(m.sprite); m.tex.dispose(); m.sprite.material.dispose(); marks.splice(i, 1); } }
    for (const d of want) { if (marks.some(m => m.group === 'tour' && m.id === d.id)) continue; const p = point(d.at); if (!p) continue; addMark({ id: d.id, group: 'tour', text: d.text, p: p.clone().add(new V3(0, 1.2, 0)), owner: d.owner ? find(d.owner)[0] : null, mm: d.mm || 6.5, minPx: 15, maxPx: 30, bg: 'rgba(9,15,32,0.92)', border: d.colour, center: d.center || [-0.28, 0.5] }); }
  }
  /* a point named by a landmark id, 'level:<id>', an item token or [x, y, z] */
  function point(at) {
    if (Array.isArray(at)) return new V3(at[0], at[1], at[2]); if (at && at.isVector3) return at.clone(); if (typeof at !== 'string') return null;
    const lm = (M.landmarks || []).find(l => l.id === at); if (lm) return new V3(...lm.p);
    if (at.startsWith('level:')) { const it = byId[at.slice(6)]; return it && it.level ? it.level.clone() : null; }
    const it = find(at)[0]; return it && it.anchor ? it.anchor.clone() : null;
  }

  /* ---------- drawn aids of the group view ---------- */
  let arcMesh = null, tickMesh = null;
  function buildOverlays() {
    const mk = (pts, col, dashed, r) => { const V = pts.map(p => new V3(p[0], p[1], p[2])), g = tubeGeometry(dashed ? dashedLines(V, 5.5, 3.6) : [V], r, 6), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); m.renderOrder = 4; m.visible = false; overlay.add(m); return m; };
    if (G.arc && G.arc.points) arcMesh = mk(G.arc.points, '#B9CCFF', true, 1.5);
    if (G.t5_marker && G.t5_marker.tick) tickMesh = mk(G.t5_marker.tick, '#5EEAD4', false, 1.1);
  }

  /* ---------- state to picture ---------- */
  const cut = sd => st.mode !== 'layers' ? 0 : (sd === 'r' || st.side === 'both' ? st.layer : 0);
  function wants(it) { const t = { a: 0, g: 0 }; target(it, t); return t.a > 0; }
  function target(it, t) {
    t.a = 0; t.g = 0; const k = it.kind, mode = st.mode; if (it.never) return;
    if (k === 'muscle') {
      if (mode === 'group') t.a = G.right.ids.includes(it.id) || G.left.ids.includes(it.id) ? 1 : 0;
      else if (mode === 'isolate') t.a = it.layer === 4 ? 1 : 0;
      else t.a = it.layer >= cut(it.side) ? 1 : 0;
    } else if (k === 'skin') {
      if (st.skin === 'off' || mode !== 'layers') t.a = 0; else if (st.skin === 'ghost') { t.a = 1; t.g = 1; } else if (cut(it.side) === 0) { t.a = 1; t.g = st.layer === 0 ? 0 : 1; }
    } else if (k === 'skinsrc') t.a = 0;
    else if (k === 'ligament') t.a = st.ligaments && mode !== 'group' ? 1 : 0;
    else if (k === 'pleura') t.a = st.lung ? 1 : 0;
    else if (k === 'scapula' || k === 'arm') { if (mode === 'group') t.a = 0; else if (mode === 'isolate') { t.a = k === 'arm' ? 0 : 1; t.g = 1; } else { t.a = 1; t.g = cut(it.side) >= 4 ? 1 : 0; } }
    else if (k === 'rib' || k === 'cartilage' || k === 'sternum') { t.a = 1; t.g = mode === 'isolate' ? 1 : 0; }
    else t.a = 1;
    if (t.a && matchAny(it, st.ghost)) t.g = 1;
    if (st.block) blockTarget(it, t);
    for (const r of rules) r(it, st, t);
  }
  function colourFor(it) {
    if (it.kind !== 'muscle') return it.col0; const c = it.column;
    if (c && COLS[c]) { const strong = st.columns === true || (Array.isArray(st.columns) && st.columns.includes(c)); if (strong) return _col.set(COLS[c].strong); if (st.mode === 'group' || st.mode === 'isolate') return _col.set(COLS[c].soft); }
    return it.col0;
  }
  const _col = new THREE.Color(), _tc = new THREE.Color();
  function applyTargets(instant) {
    if (!M) return; const t = { a: 0, g: 0 }, now = performance.now();
    for (const it of items) {
      target(it, t); const ti = (st.tint || []).find(x => match(it, x.id)); let col = colourFor(it), tk = 0;
      if (ti) { if (it.kind === 'muscle') { col = _tc.copy(col).lerp(_col.set(ti.colour), ti.k == null ? 0.4 : ti.k); } else if (it.mat && it.mat.userData.u) { tk = ti.k == null ? 0.72 : ti.k; setTintBox(it, ti); } }
      it.from.a = it.cur.a; it.from.g = it.cur.g; it.from.tk = it.cur.tk; it.colFrom.copy(it.col); it.to.a = t.a; it.to.g = t.g; it.to.tk = tk; it.colTo.copy(col);
      if (instant || !DUR || !it.mesh) { it.cur.a = t.a; it.cur.g = t.g; it.cur.tk = tk; it.col.copy(col); paint(it); }
    }
    tw = instant || !DUR ? null : { t0: now, dur: DUR };
    blockApply(instant); refreshOutlines(); syncTourMarks(); refreshCalls(); syncAids(); layoutDirty = true; idDirty = true; invalidate();
  }
  function setTintBox(it, ti) {
    const U = it.mat.userData.u; U.uTintCol.value.set(ti.colour); let mn = [-1e5, -1e5, -1e5], mx = [1e5, 1e5, 1e5];
    if (ti.box) { mn = ti.box[0]; mx = ti.box[1]; }
    else if (ti.part === 'tp_r' || ti.part === 'tp_l') { const lm = (M.landmarks || []).find(l => l.id === 'tp_' + it.id + (ti.part === 'tp_r' ? '_r' : '_l')); if (lm && lm.process) { if (ti.part === 'tp_r') mx = [lm.process.base_x + 1.5, 1e5, 1e5]; else mn = [lm.process.base_x - 1.5, -1e5, -1e5]; } }
    else if (ti.part === 'spinous' && it.level) { mn = [-9.6, it.level.y - 27, -1e5]; mx = [8.4, 1e5, 1e5]; }
    U.uTintMin.value.set(mn[0], mn[1], mn[2]); U.uTintMax.value.set(mx[0], mx[1], mx[2]);
  }
  function paint(it) {
    const m = it.mesh; if (!m) return; const a = it.cur.a, g = it.cur.g, k = it.kind; m.visible = a > 0.012; if (!m.visible) return;
    if (it.labels.length && (a < 0.9 || g > 0.5)) for (const R of it.labels) if (R.on) { R.on = false; R.mesh.visible = false; }
    if (k === 'muscle') { const M2 = it.mat, o = a * (1 - 0.86 * g), tr = o < 0.995; if (M2.transparent !== tr) { M2.transparent = tr; M2.needsUpdate = true; } M2.opacity = o; M2.depthWrite = o > 0.55; M2.color.copy(it.col); m.renderOrder = tr ? 1 : 0; const L = (1 - a) * 30; m.position.set((it.side === 'r' ? -0.3 : it.side === 'l' ? 0.3 : 0) * L, L, 0); }
    else if (k === 'skin') { const U = it.mat.userData.u; U.uBase.value = a * lerp(0.74, 0.085, g); U.uRim.value = a * lerp(0.26, 0.42, g); const L = (1 - a) * 34; m.position.set((it.side === 'r' ? -0.3 : 0.3) * L, L, 0); }
    else if (it.sheet) { it.mat.opacity = a * it.baseOp; it.mat.depthWrite = a > 0.6; }
    else {
      if (g > 0.5) { if (!it.gmat) it.gmat = clipM(ghostMat(k === 'cartilage' ? '#B9C8DA' : '#B4C4DC', 0.19)); if (m.material !== it.gmat) { m.material = it.gmat; m.renderOrder = 2; } it.gmat.opacity = a * lerp(0.62, 0.19, (g - 0.5) * 2); }
      else { if (m.material !== it.mat) { m.material = it.mat; } const o = a * (1 - g * 1.3), tr = o < 0.995; if (it.mat.transparent !== tr) { it.mat.transparent = tr; it.mat.needsUpdate = true; } it.mat.opacity = o; it.mat.depthWrite = o > 0.5; m.renderOrder = tr ? 1 : 0; }
      it.mat.color.copy(it.col); if (it.mat.userData.u) it.mat.userData.u.uTintK.value = it.cur.tk;
    }
  }
  function stepTween(now) {
    if (!tw) return false; const k = clamp((now - tw.t0) / tw.dur, 0, 1), e = ease(k);
    for (const it of items) { if (!it.mesh) continue; const F = it.from, T = it.to; if (F.a === T.a && F.g === T.g && F.tk === T.tk && it.colFrom.equals(it.colTo) && it.cur.a === T.a) continue;
      it.cur.a = lerp(F.a, T.a, e); it.cur.g = lerp(F.g, T.g, e); it.cur.tk = lerp(F.tk, T.tk, e); it.col.copy(it.colFrom).lerp(it.colTo, e); paint(it); }
    if (k >= 1) { tw = null; layoutDirty = true; idDirty = true; return false; } return true;
  }
  function syncAids() { const g = st.mode === 'group'; if (arcMesh) arcMesh.visible = g; if (tickMesh) tickMesh.visible = g; }
  function refreshOutlines() {
    for (const it of items) { const sel = st.select === it.id; it.hl = it.mesh && it.kind !== 'skin' ? (sel ? 's' : matchAny(it, st.teach) ? 't' : null) : null; if (it.mat && it.mat.emissive) it.mat.emissive.setHex(sel ? 0x2a1706 : 0x000000); }
  }
  function outlinePass() {
    let any = false; for (const it of items) if (it.hl && it.mesh.visible && it.cur.a > 0.5) { any = true; break; } if (!any) return;
    const w = stage.clientWidth, h = stage.clientHeight; if (w < 4 || h < 4) return;
    if (!maskRT || maskRT.width !== w || maskRT.height !== h) { if (maskRT) maskRT.dispose(); maskRT = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthBuffer: true }); olMat.uniforms.tMask.value = maskRT.texture; olMat.uniforms.uInv.value.set(1 / w, 1 / h); }
    const sw = [];
    for (const it of items) { const m = it.mesh; if (!m || !m.visible || it.kind === 'skin' || it.cur.a < 0.5 || (it.cur.g > 0.5 && !it.hl)) continue; sw.push([m, m.material]); m.material = it.hl === 's' ? mkSel : it.hl === 't' ? mkTeach : mkBlack; m.layers.enable(1); }
    const cc = renderer.getClearColor(_col).getHex(), ca = renderer.getClearAlpha(); camera.layers.set(1); renderer.setRenderTarget(maskRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); camera.layers.set(0); for (const [m, mat] of sw) { m.material = mat; m.layers.disable(1); }
    renderer.autoClear = false; renderer.render(olScene, olCam); renderer.autoClear = true;
  }

  /* ---------- leader-line labels (HTML over the stage) ---------- */
  function refreshCalls() {
    const want = [];
    if (st.mode === 'group' && st.names) for (const L of G.labels || []) want.push({ id: 'g:' + L.id, text: L.text, at: L.anchor, hint: L.label_pos_hint, colour: L.id === 'erector_spinae' ? '#9DB8FF' : '#F0C9B4', dashed: true, owner: L.id === 'erector_spinae' ? 'layer:4:r' : 'multifidus_l', pick: L.id === 'erector_spinae' ? 'group:erector' : 'multifidus_l' });
    if (st.mode === 'group' && st.names && G.t5_marker) want.push({ id: 'g:t5', text: G.t5_marker.text, sub: 'drawn aid', at: G.t5_marker.tick[G.t5_marker.tick.length - 1], hint: G.t5_marker.label_pos_hint, colour: '#5EEAD4', owner: 'layer:4:r', pick: 't5' });
    for (const c of st.callouts || []) want.push(c); for (const c of blockCalls()) want.push(c);
    const sel = st.select && byId[st.select]; if (sel && sel.selAt) want.push({ id: 'sel', text: shortName(sel), at: sel.selAt, colour: '#FFFFFF', sel: true, owner: sel.id });
    for (let i = calls.length - 1; i >= 0; i--) { const c = calls[i], w = want.find(x => x.id === c.id); if (!w || w.text !== c.def.text || (w.sel && w.at !== c.def.at)) { c.el.remove(); c.line.remove(); c.dot.remove(); calls.splice(i, 1); } }
    for (const d of want) { if (calls.some(c => c.id === d.id)) continue; const p = point(d.at); if (!p) continue;
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'esp3d-lab' + (d.sel ? ' sel' : ''); b.style.borderLeftColor = d.colour || C.gold; b.innerHTML = esc(d.text) + (d.sub ? `<small>${esc(d.sub)}</small>` : ''); b.style.display = 'none';
      b.addEventListener('click', e => { e.stopPropagation(); if (d.pick) select(d.pick, d.pickAt ? p.clone() : null, !d.pickAt); }); labLayer.appendChild(b);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line'), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      line.setAttribute('stroke', d.colour || 'rgba(233,238,248,.7)'); line.setAttribute('stroke-width', '1.4'); if (d.dashed) line.setAttribute('stroke-dasharray', '5 4'); dot.setAttribute('r', '3'); dot.setAttribute('fill', d.colour || C.gold); dot.setAttribute('stroke', '#0B1020'); linesSvg.append(line, dot);
      calls.push({ id: d.id, def: d, el: b, line, dot, p, hint: d.hint ? new V3(...d.hint) : null, owners: d.owner ? find(d.owner) : null, occ: true, w: 0, h: 0 }); }
    layoutDirty = true;
  }
  function placeCalls() {
    const w = stage.clientWidth, h = stage.clientHeight, boxes = [], sr = stage.getBoundingClientRect();
    B.boxes = boxes; for (const q of ['.esp3d-key', '.esp3d-badge', '.esp3d-comp', '.esp3d-phase', '.esp3d-card']) { const e = $(q); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (r.width) boxes.push([r.left - sr.left, r.top - sr.top, r.width, r.height]); }
    for (const c of calls) {
      const hide = () => { c.el.style.display = c.line.style.display = c.dot.style.display = 'none'; };
      if ((c.owners && !c.owners.some(o => o.mesh && o.mesh.visible && o.cur.a > 0.5)) || (c.def.cutOnly && A.cut.v < 0.97)) { hide(); continue; }
      const a = project(c.p); if (a[2] > 1 || a[0] < -20 || a[0] > w + 20 || a[1] < -20 || a[1] > h + 20 || (c.occ === false && !c.def.sel)) { hide(); continue; }
      c.el.style.display = ''; if (!c.w) { c.w = c.el.offsetWidth; c.h = c.el.offsetHeight; }
      let x, y, sd; const d = c.def;
      if (c.hint) { const q = project(c.hint); sd = q[0] >= a[0] ? 1 : -1; x = sd > 0 ? q[0] : q[0] - c.w; y = q[1] - c.h / 2; }
      else if (d.dx != null) { sd = d.dx >= 0 ? 1 : -1; const k = clamp(w / 900, 0.45, 1); x = a[0] + d.dx * k - (sd < 0 ? c.w : 0); y = a[1] + (d.dy || 0) * k - c.h / 2; }
      else { sd = a[0] >= w / 2 ? 1 : -1; x = sd > 0 ? a[0] + 26 : a[0] - 26 - c.w; y = a[1] - c.h / 2 - 22; }
      x = clamp(x, 4, w - c.w - 4); y = clamp(y, 4, h - c.h - 4);
      for (let k = 0; k < 14 && boxes.some(b => x < b[0] + b[2] + 4 && x + c.w + 4 > b[0] && y < b[1] + b[3] + 3 && y + c.h + 3 > b[1]); k++) y = clamp(y + (k % 2 ? -1 : 1) * (k + 1) * (c.h + 4), 4, h - c.h - 4);
      boxes.push([x, y, c.w, c.h]); c.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const lx = clamp(a[0], x, x + c.w), ly = clamp(a[1], y, y + c.h), ex = Math.abs(a[0] - (x + c.w / 2)) > c.w / 2 ? (a[0] < x ? x : x + c.w) : lx, ey = Math.abs(a[0] - (x + c.w / 2)) > c.w / 2 ? y + c.h / 2 : ly;
      c.line.setAttribute('x1', a[0].toFixed(1)); c.line.setAttribute('y1', a[1].toFixed(1)); c.line.setAttribute('x2', ex.toFixed(1)); c.line.setAttribute('y2', ey.toFixed(1)); c.dot.setAttribute('cx', a[0].toFixed(1)); c.dot.setAttribute('cy', a[1].toFixed(1)); c.line.style.display = c.dot.style.display = '';
    }
  }
  function drawCompass() {
    const dirs = [['S', [0, 0, 1], '#F6B92B'], ['P', [0, 1, 0], '#4DD0E1'], ['L', [1, 0, 0], '#C3B5FF']], inv = camera.matrixWorldInverse;
    comp.innerHTML = '<circle r="34" fill="rgba(8,14,30,.55)" stroke="rgba(255,255,255,.12)"/>' + dirs.map(([k, d, col]) => { const v = m2w(d).transformDirection(inv), x = v.x * 22, y = -v.y * 22, back = v.z < -0.2;
      return `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="2" opacity="${back ? 0.45 : 1}"/><text x="${(x * 1.32).toFixed(1)}" y="${(y * 1.32).toFixed(1)}" opacity="${back ? 0.55 : 1}">${k}</text>`; }).join('');
  }

  /* ---------- which structure is in front (one small id render, after the view comes to rest) ---------- */
  function idPass() {
    const w = Math.max(2, Math.round(stage.clientWidth / 2)), h = Math.max(2, Math.round(stage.clientHeight / 2)); if (stage.clientWidth < 4) return;
    if (!idRT || idW !== w || idH !== h) { if (idRT) idRT.dispose(); idRT = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true }); idW = w; idH = h; idBuf = new Uint8Array(w * h * 4); }
    const sw = [];
    for (const it of items) { const m = it.mesh; if (!m || !m.visible || it.kind === 'skin' || it.cur.a < 0.5 || it.cur.g > 0.5) continue; if (!it.idMat) it.idMat = clipM(new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB((it.pid & 255) / 255, (it.pid >> 8) / 255, 1, THREE.LinearSRGBColorSpace), side: it.sheet ? THREE.DoubleSide : THREE.FrontSide, toneMapped: false }));
      sw.push([m, m.material]); m.material = it.idMat; m.layers.enable(1); }
    const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); camera.layers.set(1); renderer.setRenderTarget(idRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
    renderer.readRenderTargetPixels(idRT, 0, 0, w, h, idBuf); renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); camera.layers.set(0);
    for (const [m, mat] of sw) { m.material = mat; m.layers.disable(1); }
    const seen = (p, ok) => { const q = project(p); if (q[2] > 1) return false; const x = Math.round(q[0] / 2), y = h - 1 - Math.round(q[1] / 2);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const o = (yy * w + xx) * 4; if (idBuf[o + 2] > 200 && ok(idBuf[o] | (idBuf[o + 1] << 8))) return true; } return false; };
    for (const R of ribbons) { if (!R.it.mesh.visible || R.it.cur.a < 0.5) { R.vis.fill(0); continue; } const pid = R.it.pid, own = id => id === pid, K = R.S.length; R.cap0 = wantCap(R, ppm(R.S[K >> 1])); const off = R.T.ink * R.cap0 / R.T.capFrac * 0.92;
      for (let k = 0; k < K; k++) { let v = 0; if (seen(R.S[k], own)) { v = 30; for (const f of CLEAR) { if (seen(_p3.copy(R.S[k]).addScaledVector(R.B[k], off * f), own) && seen(_p3.copy(R.S[k]).addScaledVector(R.B[k], -off * f), own)) v = f * 100; else break; } } R.vis[k] = v; } }
    for (const m of marks) m.occ = m.owner ? seen(m.p, id => id === m.owner.pid) : true;
    for (const c of calls) c.occ = c.owners ? seen(c.p, id => c.owners.some(o => o.pid === id)) : true;
    idDirty = false; idAt = performance.now(); layoutDirty = true; layoutFull = true;
  }

  /* ---------- camera ---------- */
  function boxFor(v) { return BOX[v.box || (st.mode === 'layers' ? (camera.aspect < 0.95 ? 'backTall' : 'back') : 'full')] || BOX.full; }
  function viewPose(id) {
    const v = VIEWS.find(x => x.id === id) || VIEWS[0], b = boxFor(v), dir = m2w(v.dir).normalize(), t = m2w([(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2]);
    if (v.id === 'group' && G.camera.target) t.copy(m2w(G.camera.target));
    const up0 = new V3(0, 1, 0), right = new V3().crossVectors(up0, dir).normalize(), up = new V3().crossVectors(dir, right), tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), th = tv * camera.aspect; let d = 0;
    for (const x of [b[0][0], b[1][0]]) for (const y of [b[0][1], b[1][1]]) for (const z of [b[0][2], b[1][2]]) { const o = m2w([x, y, z]).sub(t); d = Math.max(d, Math.abs(o.dot(right)) / th + o.dot(dir), Math.abs(o.dot(up)) / tv + o.dot(dir)); }
    return { v, t, p: t.clone().addScaledVector(dir, d * (v.id === 'group' ? 0.985 : 1.07)) }; /* the group box is fitted on its near face, so the figure itself is a little smaller than the box */
  }
  function setView(id, instant) {
    if (!M) return; if (id === 'reset') { select(null); id = st.block ? (st.bview || blockView()) : st.mode === 'layers' ? 'posterior' : 'group'; }
    const q = viewPose(id); curView = q.v.id; st.view = curView; $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === curView));
    if (instant || !DUR) { camAnim = null; controls.target.copy(q.t); camera.position.copy(q.p); controls.update(); invalidate(); return; }
    const t0 = controls.target.clone(), o0 = camera.position.clone().sub(t0), o1 = q.p.clone().sub(q.t), r0 = o0.length(), r1 = o1.length();
    camAnim = { t0, t1: q.t, o0: o0.normalize(), qq: new THREE.Quaternion().setFromUnitVectors(o0.clone().normalize(), o1.clone().normalize()), r0, r1, start: performance.now(), dur: 700 }; invalidate();
  }
  function stepCam(now) {
    if (!camAnim) return false; const A = camAnim, k = clamp((now - A.start) / A.dur, 0, 1), e = ease(k), q = new THREE.Quaternion().slerp(A.qq, e), o = A.o0.clone().applyQuaternion(q).multiplyScalar(lerp(A.r0, A.r1, e));
    controls.target.copy(A.t0).lerp(A.t1, e); camera.position.copy(controls.target).add(o); if (k >= 1) camAnim = null; return true;
  }
  function orbit(dTheta, dPhi, zoom, keepView) {
    camAnim = null; const off = camera.position.clone().sub(controls.target), sp = new THREE.Spherical().setFromVector3(off);
    sp.theta += dTheta; sp.phi = clamp(sp.phi + dPhi, 0.05, Math.PI - 0.05); sp.radius = clamp(sp.radius * (zoom || 1), controls.minDistance, controls.maxDistance);
    off.setFromSpherical(sp); camera.position.copy(controls.target).add(off); controls.update(); if (!keepView) { curView = null; $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', 'false')); } invalidate();
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    calls.forEach(c => c.w = 0); layoutDirty = true; idDirty = true; if (curView && !camAnim && M && Math.abs(a0 - camera.aspect) > 0.01) setView(curView, true); invalidate();
  }
  function layoutClass() { const w = el.clientWidth; el.classList.toggle('wide', w >= 940); el.classList.toggle('narrow', w < 600); }
  const ro = new ResizeObserver(resize), ro2 = new ResizeObserver(layoutClass);
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; if (onScreen && dirty) { raf = 0; invalidate(); } }) : null; if (io) io.observe(stage);

  /* ---------- the frame: drawn only when something changed ---------- */
  function frame(now) {
    raf = 0; if (disposed) return; dirty = false; const dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
    let busy = stepTween(now); busy = stepCam(now) || busy;
    if (turning && !camAnim) { const off = camera.position.clone().sub(controls.target), sp = new THREE.Spherical().setFromVector3(off); sp.theta += dt * 0.00022; off.setFromSpherical(sp); camera.position.copy(controls.target).add(off); busy = true; }
    controls.update(); const dist = camera.position.distanceTo(controls.target); camera.near = clamp(dist * 0.04, 1, 60); camera.far = dist + 3200; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    for (const fn of frameFns) fn({ now, dt, camera, renderer, state: st });
    const ck = camera.matrixWorld.elements.map(x => x.toFixed(3)).join() + stage.clientWidth + 'x' + stage.clientHeight, moved = ck !== lastCam; if (moved) { lastCam = ck; idDirty = true; layoutDirty = true; }
    if (idDirty && ((!busy && (STILL || !DUR)) || now - idAt > 380)) idPass(); /* at rest, and a few times a second while the view moves */
    if (layoutDirty) { layoutLabels(layoutFull); layoutFull = false; placeCalls(); drawCompass(); layoutDirty = false; }
    renderer.render(scene, camera); outlinePass(); frameCount++;
    if (idDirty) { if (idTimer) { clearTimeout(idTimer); timers.delete(idTimer); } idTimer = later(() => { idTimer = 0; if (tw || camAnim) { idDirty = true; invalidate(); return; } idPass(); invalidate(); }, 110); }
    if (busy || dirty) invalidate(); else if (!idDirty && !idTimer && !pending) { const ws = waiters.splice(0); for (const w of ws) w(); }
  }
  function settled() { return new Promise(res => { waiters.push(res); invalidate(); }); }
  /* compile the see-through variant of the fibre shader once, so the first peel does not stutter */
  function prewarm() {
    const it = items.find(x => x.kind === 'muscle' && x.mesh); if (!it) return; const m = it.mat.clone(); m.onBeforeCompile = it.mat.onBeforeCompile; m.customProgramCacheKey = it.mat.customProgramCacheKey; m.defines = it.mat.defines; m.transparent = true; m.opacity = 0.5;
    const d = new THREE.Mesh(it.mesh.geometry, m); d.scale.setScalar(1e-4); d.frustumCulled = false; scene.add(d); try { renderer.compile(scene, camera); } catch (e) { /* not fatal */ } scene.remove(d); m.dispose();
  }

  /* ---------- state API ---------- */
  function setState(patch, o = {}) {
    if (!M) { Object.assign(opts, o.opts || {}); return Promise.resolve(); }
    if (o.user && tour.active) leaveTour();
    Object.assign(st, patch); for (const k in extraKeys) if (k in patch && extraKeys[k].apply) extraKeys[k].apply(st[k], api);
    applyTargets(!!o.instant); const p = ensure(); syncUI(); if (!st.select) showInfo(null); emit('nora-esp-state', { state: getState() }); return p;
  }
  const getState = () => JSON.parse(JSON.stringify(st));
  /* the layer and focus controls belong to the anatomy explorer: using them leaves block mode */
  const BLOCK_OFF = () => { if (!st.block) return {}; blockPlay(false); return { block: false, plane: null, cut: false, probe: false, needle: 'idle', nerves: false, card: null, warn: false, bview: null, cutLabels: null, marks: [], tint: [], skin: 'auto', names: true }; };
  function setLayer(n, o) { n = clamp(Math.round(+n) || 0, 0, 6); const was = st.mode; const p = setState(Object.assign(BLOCK_OFF(), { mode: 'layers', layer: n, colNames: false }), Object.assign({ user: true }, o)); if (was !== 'layers' && (curView === 'group' || !curView)) setView('posterior'); return p; }
  function isolate(what, o) {
    if (!what) return setLayer(st.layer || 4, o);
    const p = setState(Object.assign(BLOCK_OFF(), { mode: 'isolate', columns: true, colNames: false }), Object.assign({ user: true }, o)); if (!curView || curView === 'posterior') setView('group'); return p;
  }
  function shortName(it) { const n = NAME[it.canonical]; if (it.kind === 'muscle' && n) return n[0] + (n[1] ? ', ' + n[1] : '') + (it.side === 'l' ? ' (left)' : ''); return (it.info && it.info.name) || it.name; }
  function select(id, hit, fromList) {
    if (!M) { opts.select = id; return; }
    if (id === 'group:erector') { st.select = null; applyTargets(false); showInfo({ group: 'erector' }); syncList(); emit('nora-esp-select', { id }); return; }
    let it = id && (byId[id] || byId[id + '_r'] || find(id)[0]) || null; if (it && it.kind === 'skinsrc') it = byId.skin_r;
    if (!it) { st.select = null; applyTargets(false); showInfo(null); syncList(); emit('nora-esp-select', { id: null }); return; }
    /* a structure chosen from the list is brought into view: peel down to its layer if something covers it */
    if (fromList && !(it.mesh && it.mesh.visible && it.cur.a > 0.5)) { if (it.kind === 'muscle' || it.kind === 'skin') { st.mode = 'layers'; st.layer = it.kind === 'skin' ? 0 : it.layer; if (it.side === 'l') st.side = 'both'; if (tour.active) leaveTour(); if (curView === 'group') setView('posterior'); } else if (it.kind === 'pleura') st.lung = true; else if (it.kind === 'ligament') st.ligaments = true; else if (st.mode === 'group' && (it.kind === 'scapula' || it.kind === 'arm')) { st.mode = 'layers'; if (curView === 'group') setView('posterior'); } }
    else if (fromList && it.kind === 'muscle' && st.mode === 'layers' && it.layer > cut(it.side)) { st.layer = it.layer; if (tour.active) leaveTour(); }
    it.selAt = hit ? hit.clone() : (it.anchor ? it.anchor.clone() : null); st.select = it.id; el.classList.add('used'); applyTargets(false); ensure(); showInfo(it); syncUI(); emit('nora-esp-select', { id: it.id });
  }
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera); ray.far = Infinity;
    const sec = st.block && st.cut && B.ready && A.cut.v >= 1 ? B.P[B.cutPlane].pick : [];
    const cand = items.filter(it => it.mesh && it.mesh.visible && it.cur.a > 0.5 && (it.kind !== 'skin' || (st.mode === 'layers' && st.layer === 0 && st.skin === 'auto'))).map(it => it.mesh), hits = ray.intersectObjects(cand.concat(sec), false).filter(h => h.object.userData.own || !blockRemoved(h.point));
    if (!hits.length) { select(null); return; }
    if (hits[0].object.userData.own) { const id = hits[0].object.userData.own[hits[0].faceIndex]; /* the cut face's base fill is tagged skin but is the fat and fascia between structures, which has no card */ if (id === 'skin') { select(null); return; } select(id, root.worldToLocal(hits[0].point.clone())); return; }
    const solid = hits.find(h => h.object.userData.item && h.object.userData.item.cur.g < 0.5), best = solid || hits.find(h => h.object.userData.item), it = best && best.object.userData.item; if (!it) { select(null); return; }
    select(it.id, root.worldToLocal(best.point.clone()));
  }

  /* ---------- information panel ---------- */
  const srcOf = k => (I.sources || []).find(s => s.key === k);
  const citeHTML = keys => { const a = (keys || []).filter(Boolean); if (!a.length) return ''; let pm = false; const h = a.map(k => { const s = srcOf(k); if (s && s.doi) { pm = true; return `<a href="https://doi.org/${esc(s.doi)}" rel="noopener" target="_blank" title="${esc(s.text)}">${esc(k)}</a>`; } return `<span title="${esc(s ? s.text : '')}">${esc(k)}</span>`; }).join('; '); return `<p class="esp3d-cite">Sources: ${h}.${pm ? ' According to PubMed for the journal papers; DOI links open the paper.' : ''}</p>`; };
  function showInfo(sel) {
    if (sel && sel.group === 'erector') { const L = I.layers || {}; info.innerHTML = `<p class="esp3d-kind">Muscle group · layer 4</p><h3><i class="dot" style="background:${COLS.longissimus.strong}"></i>Erector spinae muscle group ${tagHTML(['check'])}</h3><p>${esc(L['4'] || '')}</p><p>${esc(I.captions.columns)}</p><p class="esp3d-cite">The erector spinae aponeurosis is not in our anatomy data, so the lower part is drawn as muscle down to the sacrum and iliac crest. Fibre lines are illustrative.</p>${citeHTML(['Kot 2019', 'Gray\'s Anatomy'])}`; return; }
    if (!sel && st.block) { info.innerHTML = blockInfoHTML(); return; }
    if (!sel) {
      const L = I.layers || {}; let k = 'Select a structure', t = '';
      if (st.mode === 'group') { k = 'Erector spinae group'; t = 'On the patient\'s right, the erector spinae group at full length: spinalis, longissimus and iliocostalis, from the sacrum and iliac crest up to the ribs, neck and skull. On the left, multifidus alone, which lies deeper and is not erector spinae. T5 is the block level in this scene.'; }
      else if (st.mode === 'isolate') { k = 'Erector spinae: three columns'; t = I.captions.columns; }
      else { k = `Layer ${st.layer} · ${LAYERS[st.layer]}`; t = L[String(st.layer)] || ''; }
      info.innerHTML = `<p class="esp3d-kind">${esc(k)}</p><p>${esc(t)}</p><p class="esp3d-cite">Select any structure on the model or in the list for its attachments, nerve supply and relevance to the block. ${esc(I.captions.no_numbers || '')}</p>`; return;
    }
    const it = sel, i = it.info || {}, s = it.s || {}, fl = [], nm = (i.name || it.name) + (it.kind === 'muscle' ? (it.side === 'r' ? ' (right)' : ' (left)') : '');
    if (it.kind === 'muscle') fl.push('illustrative'); if (GRADE[i.grade]) fl.push(GRADE[i.grade]); const rv = ((M.review_notes && M.review_notes.names_mapped_by_position) || []).find(x => x.id === it.id || x.id === it.canonical + '_r'); if (rv) fl.push('mapped');
    const kind = it.kind === 'muscle' ? 'Muscle' : it.kind === 'skin' ? 'Skin' : it.kind === 'pleura' ? 'Pleural surface of the lung' : it.kind === 'ligament' ? 'Ligament' : it.kind === 'disc' ? 'Intervertebral disc' : it.kind === 'cartilage' ? 'Costal cartilage' : 'Bone';
    const lay = it.kind === 'muscle' ? ` · layer ${it.layer}, ${LAYERS[it.layer].toLowerCase()}${it.column ? ' · ' + it.column + ' column (' + COLS[it.column].where + ')' : ''}` : it.kind === 'skin' ? ' · layer 0' : ' · layer 6';
    const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '';
    const dl = row('Origin', i.origin) + row('Insertion', i.insertion) + row('Nerve supply', i.innervation) + row('Action', i.action) + row('In this block', i.block);
    const notes = []; if (it.kind === 'muscle') notes.push('Fibre lines are illustrative: they follow the relief of the source mesh, not measured fascicles.'); if (rv) notes.push(rv.note); if (i.ta_note) notes.push(i.ta_note); if (!it.info && s.what_it_is) notes.push(s.what_it_is); if (it.atlas) notes.push('Context only, from the site atlas (BodyParts3D, simplified): the ESP bone set has no ' + it.atlas.replace(/^(right|left) /, '') + '.'); if (it.kind === 'pleura') notes.push('This is the lung surface of the source model, not the parietal pleura.');
    info.innerHTML = `<p class="esp3d-kind">${kind}${esc(lay)}</p><h3><i class="dot" style="background:#${it.col0.getHexString()}"></i>${esc(nm)} ${tagHTML(fl)}</h3>${dl ? `<dl>${dl}</dl>` : `<p>${esc(i.block || 'Shown for orientation. No note has been written for this structure yet.')}</p>`}${i.grade ? `<p class="esp3d-cite">Evidence grade: ${esc(i.grade)}.</p>` : ''}${notes.map(n => `<p class="esp3d-cite">${esc(n)}</p>`).join('')}${citeHTML(i.sources)}`;
  }

  /* ---------- controls ---------- */
  function buildUI() {
    const vb = $('.esp3d-views'); vb.innerHTML = '<span>View</span>' + VIEWS.filter(v => !v.hidden).map(v => `<button type="button" class="esp3d-b" data-v="${v.id}" aria-pressed="false">${esc(v.label)}</button>`).join('') + '<button type="button" class="esp3d-b" data-v="reset">Reset</button>';
    vb.querySelectorAll('button').forEach(b => b.onclick = () => { const id = b.dataset.v; if (id === 'group') { if (st.block) setMode('anatomy'); setState({ mode: 'group', select: null, colNames: false }, { user: true }); showInfo(null); } setView(id); });
    const ol = $('.esp3d-layers'); ol.innerHTML = LAYERS.map((n, i) => `<li><button type="button" data-layer="${i}" aria-pressed="false" tabindex="${i === 1 ? 0 : -1}"><b>${i}</b><span>${esc(n)}</span></button></li>`).join('');
    ol.querySelectorAll('button').forEach(b => { b.onclick = () => { setLayer(+b.dataset.layer); showInfo(st.select ? byId[st.select] : null); };
      b.onkeydown = e => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = clamp((st.mode === 'layers' ? st.layer : +b.dataset.layer) + d, 0, 6); setLayer(n); showInfo(st.select ? byId[st.select] : null); const nb = ol.querySelector(`[data-layer="${n}"]`); nb && nb.focus(); }; });
    const rg = $('.esp3d-range input'); rg.oninput = () => { setLayer(+rg.value); showInfo(st.select ? byId[st.select] : null); };
    const sb = $('.esp3d-sides'); sb.innerHTML = '<span>Peel</span><button type="button" class="esp3d-b" data-side="right">Right side only</button><button type="button" class="esp3d-b" data-side="both">Both sides</button>';
    sb.querySelectorAll('button').forEach(b => b.onclick = () => setSide(b.dataset.side));
    const fb = $('.esp3d-focus'); fb.innerHTML = '<button type="button" class="esp3d-b" data-f="erector" aria-pressed="false">Erector spinae</button><button type="button" class="esp3d-b" data-f="columns" aria-pressed="false">Tint the three columns</button>';
    fb.querySelector('[data-f=erector]').onclick = () => { isolate(st.mode === 'isolate' ? null : 'erector'); showInfo(null); };
    fb.querySelector('[data-f=columns]').onclick = () => setColumns(!(st.columns === true));
    const tg = $('.esp3d-togs'), T = [['names', 'Names'], ['lung', 'Lung surface'], ['ligaments', 'Ligaments'], ['turn', 'Turn slowly']];
    tg.innerHTML = T.map(([k, l]) => `<button type="button" class="esp3d-b" data-t="${k}" aria-pressed="false">${l}</button>`).join('');
    tg.querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.t; if (k === 'turn') { turning = !turning && !RM; b.setAttribute('aria-pressed', turning); invalidate(); return; } if (k === 'names') setLabels(!st.names); else setState({ [k]: !st[k] }, { user: true }); });
    /* keyboard list of structures: one tab stop, arrow keys inside */
    const L = $('.esp3d-list'), parts = [];
    for (let n = 1; n <= 5; n++) { parts.push(`<span>Layer ${n} · ${esc(LAYERS[n])}</span>`); for (const id of (M.layers[n] || {}).ids || []) { const it = byId[id + '_r']; if (it) parts.push(`<button type="button" data-id="${id}_r" aria-pressed="false" tabindex="-1"><i style="background:#${it.col0.getHexString()}"></i>${esc((NAME[id] || [it.name])[0] + (NAME[id] && NAME[id][1] ? ', ' + NAME[id][1] : ''))}</button>`); } }
    parts.push('<span>Skin, bone and beyond</span>'); const bones = ['skin_r', 'c7', 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12', 'l1', 'rib4_r', 'rib5_r', 'rib6_r', 'scapula_r', 'sacrum', 'hip_r', 'skull', 'lung_r'];
    for (const id of bones) { const it = byId[id]; if (it) parts.push(`<button type="button" data-id="${id}" aria-pressed="false" tabindex="-1"><i style="background:${id === 'skin_r' ? C.skin : '#' + it.col0.getHexString()}"></i>${esc(id === 'skin_r' ? 'Skin' : (it.info && it.info.name) || it.name)}</button>`); }
    L.innerHTML = parts.join(''); const btns = [...L.querySelectorAll('button')]; if (btns[0]) btns[0].tabIndex = 0;
    btns.forEach((b, i) => { b.onclick = () => { select(b.dataset.id, null, true); btns.forEach(x => x.tabIndex = -1); b.tabIndex = 0; };
      b.onkeydown = e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'Home' ? -1e3 : e.key === 'End' ? 1e3 : 0; if (!d) return; e.preventDefault(); const j = clamp(i + d, 0, btns.length - 1); btns.forEach(x => x.tabIndex = -1); btns[j].tabIndex = 0; btns[j].focus(); }; });
    /* sources, unresolved, credits */
    const U = I.unresolved || [], src = $('.esp3d-src div'), S = M.statement || {};
    src.innerHTML = `<h4>What this is</h4><ul><li>${esc(S.adult)}</li><li>${esc(S.fibres)}</li><li>${esc(S.numbers)}</li><li>${esc(S.validation)}</li></ul>`
      + `<h4>Unresolved: not in our anatomy data, so not drawn</h4><ul>${(G.unresolved || []).slice(0, 3).map(u => `<li><b>${esc(u.name)}</b>: ${esc(u.why)}</li>`).join('')}${U.map(u => `<li><b>${esc(u.name)}</b>: ${esc(u.reason)}</li>`).join('')}</ul>`
      + `<details><summary>Limits of the source model (${(M.unresolved || []).length} recorded items)</summary><ul>${(M.source_limits || []).map(t => `<li>${esc(t)}</li>`).join('')}${(M.unresolved || []).map(u => `<li><b>${esc(u.name)}</b>: ${esc(u.why || u.reason || '')}</li>`).join('')}</ul></details>`
      + `<h4>Sources</h4><p>Journal papers were found and checked through PubMed (According to PubMed); each DOI link opens the paper.</p><ul>${(I.sources || []).map(s => `<li><b>${esc(s.key)}</b>. ${esc(s.text)}${s.doi ? ` <a href="https://doi.org/${esc(s.doi)}" rel="noopener" target="_blank">doi:${esc(s.doi)}</a>` : ''}</li>`).join('')}</ul>`
      + `<h4>Anatomy data and licences</h4><ul>${Object.values(M.licences || {}).filter(l => l && l.attribution).map(l => `<li>${esc(l.attribution)} ${esc(l.licence)}</li>`).join('')}${opts.armBones === true ? '<li>Humerus and clavicle, shown for context only: BodyParts3D site atlas (simplified copies).</li>' : ''}</ul>`;
    side.addEventListener('keydown', e => { if (e.key === 'Escape') select(null); });
  }
  function syncList() { $$('.esp3d-list button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === st.select)); }
  function syncUI() {
    if (!M) return; const lay = st.mode === 'layers';
    $$('.esp3d-layers button').forEach(b => { const n = +b.dataset.layer; b.setAttribute('aria-pressed', lay && n === st.layer); b.classList.toggle('off', lay && n < st.layer); b.tabIndex = (lay ? n === st.layer : n === 1) ? 0 : -1; });
    const rg = $('.esp3d-range input'); rg.value = st.layer; rg.setAttribute('aria-valuetext', LAYERS[st.layer]);
    $$('[data-side]').forEach(b => { b.setAttribute('aria-pressed', lay && b.dataset.side === st.side); });
    $('[data-f=erector]').setAttribute('aria-pressed', st.mode === 'isolate'); $('[data-f=columns]').setAttribute('aria-pressed', st.columns === true);
    $$('[data-t]').forEach(b => { const k = b.dataset.t; b.setAttribute('aria-pressed', k === 'turn' ? turning : !!st[k]); });
    $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === curView)); syncList();
    $('.esp3d-modeline').textContent = st.mode === 'group' ? 'Erector spinae group on the patient\'s right; multifidus alone on the left.' : st.mode === 'isolate' ? 'Erector spinae alone on the skeleton; rib cage ghosted.' : `Layer ${st.layer}: ${LAYERS[st.layer].toLowerCase()}${st.layer ? (st.side === 'both' ? ', both sides peeled.' : ', right side peeled; the left is left intact.') : '.'}`;
    $('.esp3d-badge').innerHTML = [st.mode === 'group' ? 'Adult anatomy model' : 'Adult anatomy', 'Fibre lines illustrative', 'Draft for clinical sign-off'].map(b => `<span>${b}</span>`).join('');
    const cols = st.mode !== 'layers' || st.columns === true || (Array.isArray(st.columns) && st.columns.length) ? COLORDER.filter(c => st.mode !== 'layers' || st.columns === true || st.columns.includes(c)) : [], strong = c => st.columns === true || (Array.isArray(st.columns) && st.columns.includes(c));
    const key = $('.esp3d-key'); key.hidden = !cols.length; key.innerHTML = cols.length ? '<b>' + (st.mode === 'group' ? 'Erector spinae, patient\'s right' : 'Erector spinae: three columns') + '</b>' + cols.map(c => `<span><i style="background:${strong(c) ? COLS[c].strong : COLS[c].soft}"></i>${COLS[c].label} <em>${COLS[c].where}</em></span>`).join('') + (st.mode === 'group' ? `<span><i style="background:#A9534A"></i>Multifidus <em>left side, deeper</em></span>` : '') : '';
    const leg = [['Bone', C.bone], ['Disc and costal cartilage', C.disc], ['Muscle, fibre lines illustrative', '#B4574C']]; if (lay && st.layer < 6) leg.push(['Skin (ghost)', C.skin]); if (st.lung) leg.push(['Lung surface', C.lung]); if (st.ligaments) leg.push(['Ligament sheets', C.lig]);
    $('.esp3d-leg').innerHTML = leg.map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('') + (st.mode === 'group' ? '<span style="color:#9DB8FF"><i class="dash"></i>Drawn aids: arc, level mark, leader lines</span>' : '');
    syncBlockUI();
  }
  const setSide = s => setState({ mode: 'layers', side: s === 'both' ? 'both' : 'right' }, { user: true });
  const setLabels = on => setState({ names: !!on }, { user: true });
  const setColumns = on => setState({ columns: !!on }, { user: true });

  /* ---------- guided tour ---------- */
  function buildTourUI() {
    const d = $('.esp3d-dots'); d.innerHTML = tour.steps.map((s, i) => `<button type="button" data-step="${i}" class="${s.pending ? 'pend' : ''}" aria-label="Step ${i + 1} of ${tour.steps.length}: ${esc(s.caption)}${s.pending ? ' (block mode, pending)' : ''}"></button>`).join('');
    d.querySelectorAll('button').forEach(b => b.onclick = () => setTourStep(+b.dataset.step));
    $('[data-tour=back]').onclick = () => setTourStep(Math.max(0, tour.index - 1)); $('[data-tour=next]').onclick = () => setTourStep(tour.index < 0 ? 0 : Math.min(tour.steps.length - 1, tour.index + 1));
    $('[data-tour=play]').onclick = () => play(!tour.playing); $('[data-tour=exit]').onclick = () => { leaveTour(); applyTargets(false); syncUI(); showInfo(st.select ? byId[st.select] : null); }; syncTour();
  }
  function syncTour() {
    const n = tour.steps.length, i = tour.index, s = tour.steps[i], cap = $('.esp3d-capline');
    $('.esp3d-count').textContent = i < 0 ? `Guided tour · ${n} steps` : `Step ${i + 1} of ${n}`;
    $('[data-tour=back]').disabled = i <= 0; $('[data-tour=next]').disabled = i >= n - 1; $('[data-tour=exit]').hidden = !tour.active; const pb = $('[data-tour=play]'); pb.textContent = tour.playing ? 'Pause' : (i < 0 ? 'Start tour' : 'Play'); pb.setAttribute('aria-pressed', tour.playing);
    $$('.esp3d-dots button').forEach((b, k) => { b.classList.toggle('done', i >= 0 && k < i && !tour.steps[k].pending); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    if (i < 0 || !s) { cap.innerHTML = 'Explore freely, or start the guided tour: one new thing at each step, from the intact back to the block.<small>You can turn the model and select structures at any step.</small>'; return; }
    const tg = [GRADE[s.grade] || ''].concat(s.pending ? ['pending'] : []), keys = (s.cite || '').split(';').map(x => x.trim()).filter(Boolean);
    const cites = keys.map(k => { const q = srcOf(k); return q && q.doi ? `<a href="https://doi.org/${esc(q.doi)}" rel="noopener" target="_blank">${esc(k)}</a>` : esc(k); }).join('; ');
    cap.innerHTML = `${esc(s.caption)}<small>${tagHTML(tg)} ${cites ? 'Sources: ' + cites + '.' : ''}${tour.active ? '' : ' Tour paused: Next or Play carries on.'}</small>`;
  }
  function clearTourTimers() { if (tour.timer) { clearTimeout(tour.timer); timers.delete(tour.timer); tour.timer = 0; } }
  function leaveTour() { clearTourTimers(); if (tour.active) emit('nora-esp-tour', { index: -1, id: null, n: 0, of: tour.steps.length, caption: '', pending: false }); tour.active = false; tour.playing = false; Object.assign(st, { only: null, teach: [], callouts: [], marks: st.block && !st.cut ? TPMARK : [], tint: st.block && !st.cut ? TPTINT : [], ghost: [], levels: null, ribs: null, skin: st.block ? 'ghost' : 'auto', card: null, bview: null, cutLabels: null, colNames: false, columns: Array.isArray(st.columns) ? (st.columns.length === 3) : st.columns }); syncTour(); }
  async function setTourStep(i, o = {}) {
    if (!M) { opts.tour = i; return; }
    if (typeof i === 'string' && isNaN(+i)) i = tour.steps.findIndex(s => s.id === i); else if (o.instant && typeof i === 'string') i = +i - 1; i = Math.round(+i);
    if (!(i >= 0)) { leaveTour(); applyTargets(false); syncUI(); return; } i = clamp(i, 0, tour.steps.length - 1);
    clearTourTimers(); blockPlay(false); const s = tour.steps[i], def = tour.defs[s.id]; tour.index = i; tour.active = true; tour.beat = 0;
    emit('nora-esp-tour', { index: i, id: s.id, n: i + 1, of: tour.steps.length, caption: s.caption, pending: !def }); syncTour();
    if (!def) { if (tour.playing) play(false); if (o.instant) { await ensure(); setView(curView || 'group', true); applyTargets(true); } return; }
    const beats = def.beats || [], base = Object.assign({}, BASE, def.state || {}), all = !DUR || o.instant;
    const state = k => Object.assign({}, base, ...beats.slice(0, k));
    Object.assign(st, state(all ? beats.length : 0)); for (const k in extraKeys) if (extraKeys[k].apply) extraKeys[k].apply(st[k], api);
    const ld = ensure(); if (o.instant) await ld; if (disposed) return;
    if (def.view) setView(def.view, !!o.instant); applyTargets(!!o.instant); syncUI(); showInfo(null); emit('nora-esp-state', { state: getState() });
    if (!all) { let k = 0; const nextBeat = () => { if (tour.index !== i || !tour.active) return; k++; if (k <= beats.length) { Object.assign(st, state(k)); tour.beat = k; applyTargets(false); syncUI(); tour.timer = later(nextBeat, def.beatMs || 900); } else if (tour.playing) tour.timer = later(() => { const j = i + 1; if (j >= tour.steps.length || tour.steps[j].pending) { play(false); return; } setTourStep(j); }, def.hold || 3200); };
      tour.timer = later(nextBeat, def.firstMs || (beats.length ? 1000 : 1300)); }
  }
  function play(on) { tour.playing = !!on; if (!on) { clearTourTimers(); syncTour(); return; } blockPlay(false); const nx = tour.index < 0 || tour.index >= tour.steps.length - 1 || !tour.active ? Math.max(0, tour.index) : tour.index; setTourStep(tour.index < 0 ? 0 : nx); }

  /* ---------- input ---------- */
  const H = {};
  function hookInput() {
    let down = null; const cv = renderer.domElement;
    H.pd = e => { down = [e.clientX, e.clientY]; camAnim = null; el.classList.add('used'); }; H.pu = e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) pick(e); down = null; };
    H.kd = e => { const s = THREE.MathUtils.degToRad(12), k = e.key; let h = true;
      if (k === 'ArrowLeft') orbit(s, 0); else if (k === 'ArrowRight') orbit(-s, 0); else if (k === 'ArrowUp') orbit(0, s); else if (k === 'ArrowDown') orbit(0, -s);
      else if (k === '+' || k === '=') orbit(0, 0, 0.85); else if (k === '-' || k === '_') orbit(0, 0, 1.18); else if (k === 'Escape') select(null); else if (k === 'Home' || k === '0') setView('reset');
      else if (k === 'PageDown') { setLayer(st.mode === 'layers' ? st.layer + 1 : 1); showInfo(null); } else if (k === 'PageUp') { setLayer(st.mode === 'layers' ? st.layer - 1 : 0); showInfo(null); } else h = false; if (h) e.preventDefault(); };
    H.ch = () => invalidate(); H.st = () => { if (curView && !camAnim) { curView = null; $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', 'false')); } };
    cv.addEventListener('pointerdown', H.pd); cv.addEventListener('pointerup', H.pu); stage.addEventListener('keydown', H.kd); controls.addEventListener('change', H.ch); controls.addEventListener('start', H.st);
  }

  /* ====================================================================================================================
     BLOCK MODE: the scan plane, the probe, the opened cut, the needle, the local anaesthetic and the nerves.
     State keys (all declarative, so that tour steps can set them): block, plane ('long' | 'short' | null), cut, probe, needle (a
     phase), dir, nerves, cutLabels (null = the usual set, or a list of label keys), card (an evidence card: a tour step id), warn
     (the pleura caution) and bview (a camera frame asked for by a tour step). Everything that moves is one number in A, stepped
     towards its target on each frame; with reduced motion or still = 1 it jumps there.
     Drawn objects, not anatomy: plane, probe, footprint, needle, fluid, nerve marks. The cut faces are the true sections of the
     meshes (cuts.json). The pale fill between them stands for fascia and fat where the model has no mesh, and says so.
     The long-axis cut is a window in the back (the height of the section in cuts.json); the short-axis cut takes away
     everything above the plane. Both are done with clipping planes shared by every anatomy material (CLIP).
     ==================================================================================================================== */
  const noAnim = !DUR, A = {}, B = { ready: false, loading: null, P: {}, grp: null, view: null, prev: null, cutPlane: 'long', dirty: true, playing: false, timer: 0, phase: 'idle', pathId: '', clipOn: false, fillOn: false, reopen: false, labs: {}, open: 0, laSig: '', words: [], keepView: false };
  for (const [k, ms] of [['plane', 420], ['axis', 950], ['probe', 520], ['cut', 2000], ['adv', 62], ['flat', 520], ['inj', 1500], ['spr', 2600], ['nerve', 500], ['warn', 500]]) A[k] = { v: 0, to: 0, ms };
  A.adv.v = A.adv.to = -14;
  const _X = new V3(), _Y = new V3(), _Z = new V3(), _T = new V3(), _O = new V3(), _lp = new V3(), _m4 = new THREE.Matrix4(), ZERO = { value: 0 }, FILL = {};
  const MRED = { 1: '#A53E37', 2: '#96332F', 3: '#A2423B', 4: '#8B2B2B', 5: '#983638' };
  const curPlane = () => B.P[st.plane === 'short' ? 'short' : 'long'];
  const curPath = P => P.long ? P.paths[st.dir === 'cranial-to-caudal' ? 'cranial_to_caudal' : 'caudal_to_cranial'] : P.paths.lateral_to_medial;

  function loadBlock() {
    if (B.ready || B.loading) return B.loading;
    return B.loading = (async () => {
      const v = '?v=' + encodeURIComponent(M.generated + '.' + M.version), N = M.nerves || {};
      const [cuts, ns, nc] = await Promise.all([getJSON(ESP + 'cuts.json' + v), getJSON(ESP + ((N.source && N.source.file) || 'nerves.source.json') + v).catch(() => null), getJSON(ESP + ((N.constructed && N.constructed.file) || 'nerves.constructed.json') + v).catch(() => null)]); if (disposed) return;
      B.grp = new THREE.Group(); B.grp.visible = false; root.add(B.grp);
      for (const pn of ['long', 'short']) B.P[pn] = buildPlane(pn, cuts.planes[pn]);
      buildAids(); B.nd = mkNeedle(false); B.nf = mkNeedle(true); buildNerves(ns, nc); B.ready = true; B.dirty = true;
    })();
  }

  /* one scan plane: its frame, the cut faces, the outlines shown before the cut opens, the needle paths and the fluid layer */
  function buildPlane(pn, D) {
    const long = pn === 'long', O = new V3(...D.origin), U = new V3(...D.u), Vv = new V3(...D.v), N = new V3(...D.normal);
    const to3 = (u, v, off = 0, out = new V3()) => out.copy(O).addScaledVector(U, u).addScaledVector(Vv, v).addScaledVector(N, off);
    const win = long ? [-140, -80, 110, 90] : [-134, -80, 80, 90];
    const P = { id: pn, long, D, O, U, V: Vv, N, to3, uA: { value: 0 }, uWarn: { value: 0 }, uWarnA: { value: 0 }, uNerve: { value: 0 }, uFlat: { value: 0 }, uLines: { value: 0 }, win4: new THREE.Vector4(...win), fade4: new THREE.Vector4(...(long ? [0, 14, 0, 0] : [18, 14, 18, 0])),
      surf: new Float32Array(64), surfR: new THREE.Vector2(win[0], (win[2] - win[0]) / 63), sec: new THREE.Group(), lines: new THREE.Group(), st: {}, paths: {}, pick: [], lifts: [], nerveAt: {} };
    const W = D.window || {}, wu = W.u || [-1e9, 1e9], wv = W.v || [-1e9, 1e9], nr = (a, b) => Math.abs(a - b) < 0.03;
    const onWin = (a, b) => (nr(a[0], wu[0]) && nr(b[0], wu[0])) || (nr(a[0], wu[1]) && nr(b[0], wu[1])) || (nr(a[1], wv[0]) && nr(b[1], wv[0])) || (nr(a[1], wv[1]) && nr(b[1], wv[1]));
    const ST = D.structures.map(s => ({ s, polys: (s.polygons || []).filter(p => !(p.flags || []).includes('sliver')).map(p => ({ P: ringOf(p.outer), holes: p.holes || [], area: Math.abs(p.area) })) }));
    for (const x of ST) P.st[x.s.id] = x; const rings = f => ST.filter(x => f(x.s)).flatMap(x => x.polys.map(p => p.P)), sgn = R => Math.sign(areaOf(R)) || 1;
    const musc = rings(s => s.kind === 'muscle'), top = (R, u, dflt) => { const sp = spansAt(R, u); return sp.length ? Math.max(...sp.map(q => q[1])) : dflt; };
    P.muscTop = u => top(musc, u, -1e3); for (let i = 0; i < 64; i++) P.surf[i] = P.muscTop(P.surfR.x + P.surfR.y * i);
    const mat = (kind, extra) => new THREE.ShaderMaterial({ uniforms: Object.assign({ uKind: { value: kind }, uA: P.uA, uWarn: ZERO, uWin: { value: P.win4 }, uFade: { value: P.fade4 }, uSurf: { value: P.surf }, uSurfR: { value: P.surfR } }, extra || {}), vertexShader: SEC_VS, fragmentShader: SEC_FS, transparent: true, side: THREE.DoubleSide });
    let order = 0; const lay = (S, kind, extra, pickable) => { const k = order++; if (!S.idx.length) return null; const m = sheetMesh(S, to3, -0.8 + 0.04 * k, mat(kind, extra)); m.renderOrder = 10 + k; if (pickable) P.pick.push(m); else m.raycast = () => {}; P.sec.add(m); return m; };
    /* short axis: the rest of the body outline at this height as a plain fill, so that nothing beside the drawn part looks hollow */
    /* behind the drawn part: the colour of the stage, so that where the section stops the eye does not fall into the hollow model */
    const BG = rgb('#0B1020'), noFade = { uWin: { value: new THREE.Vector4(-1e4, -1e4, 1e4, 1e4) }, uFade: { value: new THREE.Vector4(0, 0, 0, 0) } };
    if (D.body_outline_full) { const S = mkSheet(), S0 = mkSheet(); for (const p of D.body_outline_full.polygons || []) { const R = ringOf(p.outer); addPoly(S0, R, p.holes, BG, 1, 'skin'); addPoly(S, R, p.holes, [0.80, 0.725, 0.60], 1, 'skin'); } lay(S0, 6, noFade); lay(S, 6, { uWin: { value: new THREE.Vector4(-1e4, -140, 1e4, 90) }, uFade: { value: new THREE.Vector4(0, 56, 0, 0) } }); }
    else { const S0 = mkSheet(); addPoly(S0, ringOf([[win[0], -215], [win[2], -215], [win[2], -62], [win[0], -62]]), [], BG, 1, 'skin'); lay(S0, 6, { uWin: { value: new THREE.Vector4(win[0], -215, win[2], 90) }, uFade: { value: new THREE.Vector4(0, 70, 0, 0) } }); }
    const sk = P.st.skin, skR = sk.polys.map(p => p.P), fat = mkSheet(), skn = mkSheet();
    for (const p of sk.polys) { addPoly(fat, p.P, p.holes, [1, 1, 1], 0, 'skin'); addBand(skn, p.P, true, 0, 2.2 * sgn(p.P), [1, 1, 1], 0, 1, 'skin', false, onWin); }
    { const ok = Array.from(P.surf, v => v > -900), val = Float32Array.from(P.surf); for (let i = 0; i < 64; i++) { if (ok[i]) continue; let k = i, j = i; while (k >= 0 && !ok[k]) k--; while (j < 64 && !ok[j]) j++; if (k < 0 && j >= 64) break; P.surf[i] = Math.min(val[k >= 0 && (j >= 64 || i - k <= j - i) ? k : j], top(skR, P.surfR.x + P.surfR.y * i, 45) - 5); } }
    lay(fat, 0, null, true);
    const mus = mkSheet(), peri = mkSheet(), lung = mkSheet(), pl = mkSheet(), plw = mkSheet(), lig = mkSheet(), bone = mkSheet(), rimS = mkSheet();
    for (const x of ST) {
      const s = x.s, k = s.kind;
      if (k === 'muscle') { /* deep red, a shade apart from its neighbours; the grain runs along the cut where the fibres do (illustrative) */
        const h = (s.id.length * 37 + s.id.charCodeAt(0) * 11 + s.id.charCodeAt(Math.max(0, s.id.length - 3)) * 7) % 100 / 100, c = rgb(MRED[s.layer] || '#9A3734').map(v => v * (0.93 + 0.14 * h)), lift = s.layer === 4 && s.side === 'r', an = long ? (s.layer === 4 ? 1 : s.layer === 5 ? 0.6 : 0.45) : (s.layer <= 2 ? 0.75 : 0);
        for (const p of x.polys) { addPoly(mus, p.P, p.holes, c, an, s.id, lift); addBand(peri, p.P, true, 0, Math.min(0.3, Math.sqrt(p.area) * 0.08) * sgn(p.P), [0.93, 0.77, 0.70], 0.9, 0.9, s.id, lift, onWin); }
      } else if (k === 'pleura') for (const p of x.polys) { const sg = sgn(p.P); addPoly(lung, p.P, p.holes, [1, 1, 1], 0, s.id); addBand(pl, p.P, true, -0.12 * sg, 0.8 * sg, [1, 0.955, 0.93], 1, 1, s.id, false, onWin); addBand(plw, p.P, true, -1.5 * sg, 0.9 * sg, rgb(WARN_COL), 0.85, 0.85, s.id, false, onWin); }
      else if (s.lines) { for (const l of s.lines) if (l.length > 1) addBand(lig, l, false, -0.2, 0.2, [0.93, 0.90, 0.83], 0.95, 0.95, s.id); }
      else if (k !== 'skin') { const soft = k === 'disc' || k === 'cartilage';
        for (const p of x.polys) { const sg = sgn(p.P); addPoly(bone, p.P, p.holes, [1, 1, 1], soft ? 1 : 0, s.id); if (!soft) addBand(rimS, p.P, true, 0, Math.min(0.95, Math.sqrt(p.area) * 0.17) * sg, rgb('#F3F1EC'), 1, 1, s.id, false, onWin); addBand(rimS, p.P, true, -0.06 * sg, 0.14 * sg, rgb('#B9B4A8'), 1, 1, s.id, false, onWin); } }
    }
    P.mus = lay(mus, 1, null, true); P.peri = lay(peri, 6); lay(lung, 3, { uWarn: P.uWarn }, true); lay(pl, 6, { uWarn: P.uWarn }); lay(plw, 6, { uA: P.uWarnA }); lay(lig, 6);
    /* local anaesthetic: a layer between the deep face of erector spinae and what lies beneath it; rebuilt as it grows (updateLA) */
    const er = rings(s => s.kind === 'muscle' && s.layer === 4 && s.side === 'r'), under = rings(s => s.polygons && s.kind !== 'skin' && s.kind !== 'pleura' && !(s.kind === 'muscle' && s.layer <= 4));
    const L = P.la = { u0: -85, du: 0.5, n: 341, d: new Float32Array(341), ok: new Uint8Array(341), floor: new Float32Array(341), off: -0.8 + 0.04 * order, T: () => 0 };
    for (let i = 0; i < L.n; i++) { const c = spansAt(er, L.u0 + i * L.du).map(q => q[0]).filter(v => v > -14 && v < 32); if (c.length) { L.d[i] = Math.min(...c); L.ok[i] = 1; } }
    { let last = -1; for (let i = 0; i < L.n; i++) { if (L.ok[i]) { if (last < 0) for (let j = 0; j < i; j++) L.d[j] = L.d[i]; last = i; } else if (last >= 0) L.d[i] = L.d[last]; }
      const d0 = Float32Array.from(L.d); for (let i = 0; i < L.n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 3); j <= Math.min(L.n - 1, i + 3); j++) { s += d0[j]; c++; } L.d[i] = s / c; }
      for (let i = 0; i < L.n; i++) { const t = spansAt(under, L.u0 + i * L.du).map(q => q[1]).filter(v => v <= L.d[i] + 0.5); L.floor[i] = Math.min(L.d[i], t.length ? Math.max(...t) : -1e3); }
      const g = new THREE.BufferGeometry(), idx = [], par = new Float32Array(L.n * 2); for (let i = 0; i < L.n; i++) { par[i * 2 + 1] = 1; if (i < L.n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L.n * 6), 3)); g.setAttribute('cuv', new THREE.BufferAttribute(new Float32Array(L.n * 4), 2)); g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(L.n * 6), 3)); g.setAttribute('par', new THREE.BufferAttribute(par, 1)); g.setIndex(idx);
      L.mesh = new THREE.Mesh(g, mat(5)); L.mesh.renderOrder = 10 + order; L.mesh.frustumCulled = false; L.mesh.visible = false; L.mesh.raycast = () => {}; P.sec.add(L.mesh); order++; }
    lay(bone, 2, null, true); lay(rimS, 6); lay(skn, 4);
    /* nerves where they meet this plane: a dot for an atlas path that passed its checks; broken marks for anything drawn by NORA² */
    const nv = mkSheet(), NC = rgb(NERVE_COL), circ = (c, r, a0 = 0, a1 = Math.PI * 2, n = 22) => { const o = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; o.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); } return o; };
    for (const c of D.nerve_crossings || []) { if (!c.draw) continue; P.nerveAt[c.id] = c.p;
      if (/construct/i.test(c.origin || '')) for (let k = 0; k < 6; k++) addBand(nv, circ(c.p, 1.25, k * Math.PI / 3, k * Math.PI / 3 + 0.7, 5), false, -0.3, 0.3, NC, 1, 1, c.id);
      else { const r = circ(c.p, 1.15).slice(0, -1); addPoly(nv, r, null, NC, 1, c.id); addBand(nv, r, true, 0, -0.4, [0.2, 0.15, 0.02], 1, 1, c.id); } }
    for (const q of D.nerve_projections || []) { const a = q.points[0], b = q.points[q.points.length - 1], Ld = Math.hypot(b[0] - a[0], b[1] - a[1]), at = s => [a[0] + (b[0] - a[0]) * s / Ld, a[1] + (b[1] - a[1]) * s / Ld]; P.nerveAt[q.id] = at(Ld / 2);
      for (let s = 0; s < Ld; s += 2.7) addBand(nv, [at(s), at(Math.min(Ld, s + 1.7))], false, -0.42, 0.42, NC, 1, 1, q.id); }
    lay(nv, 6, { uA: P.uNerve });
    /* the endpoint, marked on the outline of the T5 process: gold along the curved corner, red along the flat top */
    const t5 = P.st.t5 && (P.st.t5.polys.find(p => inPoly(p.P, 0, 0)) || P.st.t5.polys[0]);
    const arc = (pt, half, col, uni) => { if (!t5) return; const R = t5.P, n = R.length, sg = sgn(R); let i0 = 0, bd = 1e9; R.forEach((p, i) => { const d = Math.hypot(p[0] - pt[0], p[1] - pt[1]); if (d < bd) { bd = d; i0 = i; } });
      const walk = dir => { const o = []; let acc = 0, i = i0; while (acc < half && o.length < n / 2) { const j = (i + dir + n) % n; acc += Math.hypot(R[j][0] - R[i][0], R[j][1] - R[i][1]); o.push(R[j]); i = j; } return o; };
      const S = mkSheet(); addBand(S, walk(-1).reverse().concat([R[i0]], walk(1)), false, -0.2 * sg, -0.8 * sg, rgb(col), 1, 1, 't5'); lay(S, 6, { uA: uni }); };
    for (const np of D.needle_paths || []) {
      const mk = q => { const e = q.entry, t = q.tip, Ln = Math.hypot(t[0] - e[0], t[1] - e[1]); return { id: q.id, entry: e, tip: t, contact: q.contact, hub: q.hub_direction, L: Ln, dir: [(t[0] - e[0]) / Ln, (t[1] - e[1]) / Ln] }; };
      const p = mk(np), cr = np.crosses_from_skin || [], mid = re => { const c = cr.filter(x => re.test(x.id)); return c.length ? (Math.min(...c.map(x => x.enters_mm)) + Math.max(...c.map(x => x.leaves_mm))) / 2 : null; };
      p.flat = np.flat_top_contrast ? mk(np.flat_top_contrast) : null; p.corner = (((D.t5_process || {}).corners || []).find(c => c.id === np.endpoint_landmark) || { p: np.contact }).p;
      p.at = { idle: -14, skin: 3.5, trapezius: mid(/^trapezius/), rhomboid: mid(/^rhomboid/), erector: mid(/^(longissimus|iliocostalis|spinalis)/), contact: p.L, inject: p.L, spread: p.L, flatTop: p.L };
      let prev = 3.5; for (const k of ['trapezius', 'rhomboid', 'erector']) { if (p.at[k] == null) p.at[k] = (prev + p.L) / 2; prev = p.at[k]; }
      p.uArc = { value: 0 }; arc(p.corner, 2.6, C.gold, p.uArc); P.paths[np.id] = p;
    }
    P.flatTop = ((D.t5_process || {}).flat_top || { p: [0, 5] }).p; arc(P.flatTop, 2.0, WARN_COL, P.uFlat);
    for (const m of [P.mus, P.peri]) if (m) { const S = m.userData.S, ids = []; for (let i = 0; i < S.lift.length; i++) if (S.lift[i]) ids.push(i); P.lifts.push({ m, ids }); }
    /* before the cut opens: where the plane meets bone and skin, as bright lines in the colour of the plane (seen through the body) */
    const ln = mkSheet(), pc = rgb(PLANE_COL[pn]).map(v => v * 0.45 + 0.55), lim = long ? [-122, 102] : [-118, 66];
    for (const x of ST) if (['vertebra', 'rib', 'scapula'].includes(x.s.kind)) for (const p of x.polys) if (p.P.every(q => q[0] > lim[0] && q[0] < lim[1] && q[1] > -72)) addBand(ln, p.P, true, -0.3, 0.3, pc, 0.95, 0.95, x.s.id, false, onWin);
    for (const R of skR) addBand(ln, R, true, -0.35, 0.35, pc, 0.8, 0.8, 'skin', false, (a, b) => onWin(a, b) || Math.min(a[0], b[0]) < lim[0] || Math.max(a[0], b[0]) > lim[1] || Math.min(a[1], b[1]) < -40);
    const lmat = mat(6, { uA: P.uLines, uFade: { value: new THREE.Vector4(0, 0, 0, 0) } }); lmat.depthTest = false; lmat.depthWrite = false; const lm = sheetMesh(ln, to3, 0, lmat); lm.renderOrder = 6; lm.raycast = () => {}; P.lines.add(lm);
    /* the skin under the probe: a straight line fitted over the width of the footprint */
    { const xs = [], ys = []; for (let u = -24; u <= 24; u += 2) { const v = top(skR, u, null); if (v != null) { xs.push(u); ys.push(v); } } const n = xs.length || 1, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n; let sxx = 0, sxy = 0; xs.forEach((x, i) => { sxx += (x - mx) * (x - mx); sxy += (x - mx) * (ys[i] - my); });
      const slope = sxx ? sxy / sxx : 0; P.skin = { slope, v0: xs.length ? my - slope * mx : 45, top: u => top(skR, u, 45) }; }
    P.lungTop = u => top(rings(s => s.kind === 'pleura' && s.side !== 'l'), u, -20); P.rings = id => (P.st[id] ? P.st[id].polys.map(p => p.P) : []);
    P.sec.visible = false; P.lines.visible = false; B.grp.add(P.sec, P.lines); return P;
  }

  /* the drawn aids: plane, probe with its field and footprint, the words on the edges of the plane */
  function buildAids() {
    const g = B.grp, nr = o => { o.raycast = () => {}; return o; };
    B.sheetG = new THREE.Group(); B.sheet = nr(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), planeMat(PLANE_COL.long))); B.sheet.renderOrder = 5; B.sheetX = nr(new THREE.Mesh(B.sheet.geometry, planeMat(PLANE_COL.long))); B.sheetX.material.depthTest = false; B.sheetX.renderOrder = 4; B.sheetG.add(B.sheet, B.sheetX); g.add(B.sheetG);
    const pg = B.probeG = new THREE.Group(), body = nr(new THREE.Mesh(probeGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.04 })));
    const mark = nr(new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 10, 12), new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.4, emissive: '#5A3F00' }))); mark.rotation.x = Math.PI / 2; mark.position.set(23.4, 0, 15.5);
    const cable = nr(new THREE.Mesh(tubeGeometry([new THREE.CatmullRomCurve3([[0, 0, 110], [0, 0, 126], [2, 5, 142], [9, 15, 157], [21, 29, 168], [36, 44, 172]].map(p => new V3(...p))).getPoints(28)], 2.7, 12), new THREE.MeshStandardMaterial({ color: '#3C4459', roughness: 0.6 })));
    const fg = new THREE.PlaneGeometry(46, 74); fg.rotateX(Math.PI / 2); fg.translate(0, 0, -37); B.field = nr(new THREE.Mesh(fg, planeMat(PLANE_COL.long, true))); B.field.renderOrder = 28;
    pg.add(body, mark, cable, B.field); pg.visible = false; g.add(pg);
    const fp = []; for (let j = 0; j <= 96; j++) { const t = j / 96 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); fp.push(new V3(26.8 * Math.sign(c) * Math.pow(Math.abs(c), 2 / 7), 7.8 * Math.sign(s) * Math.pow(Math.abs(s), 2 / 7), 0.4)); }
    B.footG = new THREE.Group(); B.foot = nr(new THREE.Mesh(tubeGeometry(dashedLines(fp, 3.4, 2.2), 0.45, 6), new THREE.MeshBasicMaterial({ color: PLANE_COL.long, toneMapped: false }))); B.footG.add(B.foot); B.footG.visible = false; g.add(B.footG);
    B.words = [0, 1, 2, 3].map(() => { const s = document.createElement('span'); s.className = 'esp3d-ori'; s.setAttribute('aria-hidden', 'true'); s.style.display = 'none'; labLayer.appendChild(s); return s; });
  }
  function mkNeedle(ghost) {
    const grp = new THREE.Group(), T = needleTipGeometry(3.6, 9), metal = ghost ? new THREE.MeshStandardMaterial({ color: '#F1B3AA', roughness: 0.5, metalness: 0.1, emissive: '#6E2F2B', transparent: true, opacity: 0.8, depthWrite: false }) : new THREE.MeshStandardMaterial({ color: NEEDLE_COL, roughness: 0.35, metalness: 0.2, emissive: '#6A7180' });
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true); cyl.rotateZ(-Math.PI / 2); cyl.translate(0.5, 0, 0);
    const tip = new THREE.Mesh(T.tube, metal), shaft = new THREE.Mesh(cyl, metal), lumen = new THREE.Mesh(T.lumen, new THREE.MeshBasicMaterial({ color: ghost ? 0x545b6b : 0x2b3140, side: THREE.DoubleSide, transparent: ghost, opacity: ghost ? 0.6 : 1 }));
    const hub = new THREE.Mesh(latheX([[0, 1.5], [4, 1.5], [4, 2.8], [15, 3.3], [15, 3.9], [18, 3.9], [18, 3.0], [24, 3.0], [24, 0.01]], 22), new THREE.MeshStandardMaterial({ color: ghost ? '#8C97AB' : '#7FD3FF', roughness: 0.35, transparent: true, opacity: ghost ? 0.4 : 0.85 }));
    tip.add(lumen); grp.add(tip, shaft, hub);
    if (!ghost) { /* a dark edge so that the needle stands off pale tissue, and a faint copy that shows through whatever covers it */
      const dark = new THREE.MeshBasicMaterial({ color: 0x0a1024, side: THREE.BackSide }), xr = new THREE.MeshBasicMaterial({ color: NEEDLE_COL, transparent: true, opacity: 0.3, depthTest: false, depthWrite: false });
      for (const m of [tip, shaft]) { const h = new THREE.Mesh(m.geometry, dark); h.scale.set(1, 1.55, 1.55); m.add(h); const x = new THREE.Mesh(m.geometry, xr); x.renderOrder = 40; m.add(x); } }
    grp.traverse(o => { o.raycast = () => {}; if (ghost) o.renderOrder = 46; }); grp.visible = false; B.grp.add(grp); return { grp, tip, shaft, hub };
  }
  /* the needle lies in the plane along its path; adv = how far the point has travelled from the skin (mm); rr = drawn radius */
  function placeNeedle(nd, P, q, adv, rr, off) {
    const NL = 80, tu = q.entry[0] + q.dir[0] * adv, tv = q.entry[1] + q.dir[1] * adv;
    _X.copy(P.U).multiplyScalar(q.hub[0]).addScaledVector(P.V, q.hub[1]).normalize(); _Z.copy(P.N); _Y.crossVectors(_Z, _X);
    P.to3(tu, tv, off, nd.grp.position).addScaledVector(_Y, -rr); nd.grp.quaternion.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
    nd.tip.scale.setScalar(rr); nd.shaft.position.x = 9 * rr; nd.shaft.scale.set(NL - 9 * rr, rr, rr); nd.hub.position.x = NL; nd.hub.scale.setScalar(clamp(rr / 0.55, 1, 2.2));
  }
  /* nerves in 3D: an atlas path is drawn solid only where it passed its checks; anything constructed is dashed ("drawn by NORA²") */
  function buildNerves(NS, NCo) {
    const g = B.nerveG = new THREE.Group(); g.visible = false; B.grp.add(g); B.nerve3 = {};
    const mat = clipM(new THREE.MeshStandardMaterial({ color: NERVE_COL, roughness: 0.5, emissive: '#3A2E00' })), Vp = p => new V3(p[0], p[1], p[2]), add = (lines, r) => { if (!lines.length) return; const m = new THREE.Mesh(tubeGeometry(lines, r, 8), mat); m.raycast = () => {}; g.add(m); };
    const pass = new Set((((M.nerves || {}).source || {}).paths || []).filter(p => p.tests_pass === true && p.in_scope !== false).map(p => p.id)), con = new Map(((NCo && NCo.paths) || []).map(p => [p.id, p]));
    for (const p of (NS && NS.paths) || []) { if (!pass.has(p.id) || con.has(p.id)) continue; const pts = p.points.map(Vp); add([pts], 0.95); if (p.level === 5) B.nerve3.vr = pts[Math.min(pts.length - 1, 34)]; }
    for (const p of con.values()) { const pts = p.points.map(Vp), d = p.draw || {};
      if (d.dashed_range_point_index) { const [a, b] = d.dashed_range_point_index; add([pts.slice(0, a + 1), pts.slice(b)].filter(l => l.length > 1), 0.95); add(dashedLines(pts.slice(a, b + 1), 2.2, 1.6), 0.8); }
      else { add(dashedLines(pts, 2.2, 1.6), 0.9); if (p.level === 5) B.nerve3.dr = pts[pts.length - 1]; } }
  }

  /* ---------- block mode: state to picture ---------- */
  function blockTarget(it, t) {
    if (!st.cut || it.never || it.kind === 'skinsrc') return; /* cut closed: the layer picture stands (bone on the right under a ghost skin) */
    if (it.kind === 'ligament') t.a = 0; else { t.a = 1; t.g = 0; }
  }
  function blockView() {
    const sh = st.plane === 'short', ph = st.needle, tip = ph === 'contact' || ph === 'flatTop' || ph === 'inject';
    if (!st.cut || !st.plane) return 'scan'; /* one view shows both planes, so turning the probe does not move the camera */
    if (sh) return st.warn ? 'pleuraShort' : tip ? 'tipShort' : 'cutShort';
    return tip ? 'tip' : ph === 'spread' || st.nerves || st.card ? 'mid' : 'cutLong';
  }
  function blockApply(instant) {
    el.classList.toggle('blockmode', !!st.block); syncPhase(); syncCard();
    if (!B.ready) return;
    const P = curPlane(), now = instant || noAnim, set = (k, to) => { A[k].to = to; if (now) A[k].v = to; }, on = !!st.block, ph = on ? (PHASE[st.needle] ? st.needle : 'idle') : 'idle', path = curPath(P), wantCut = on && !!st.cut && !!st.plane;
    set('plane', on && st.plane ? 1 : 0); set('axis', st.plane === 'short' ? 1 : 0); set('probe', on && st.probe ? 1 : 0);
    if (wantCut && B.cutPlane !== P.id && A.cut.v > 0 && !now) { A.cut.to = 0; B.reopen = true; } else { if (wantCut || A.cut.v === 0) B.cutPlane = P.id; B.reopen = false; set('cut', wantCut ? 1 : 0); }
    set('adv', path.at[ph]); if (B.pathId !== path.id) { if (B.pathId && A.adv.v > -13.9) A.adv.v = A.adv.to; B.pathId = path.id; }
    set('flat', ph === 'flatTop' ? 1 : 0); set('inj', ph === 'inject' || ph === 'spread' ? 1 : 0); set('spr', ph === 'spread' ? 1 : 0); set('nerve', on && st.nerves ? 1 : 0); set('warn', on && st.warn ? 1 : 0);
    if (!on) { /* leaving block mode: nothing of the block lingers over the anatomy picture */
      for (const k of ['adv', 'inj', 'spr', 'flat', 'warn', 'nerve', 'cut', 'axis']) A[k].v = A[k].to; B.reopen = false; B.pend = null;
      if (B.view && VIEWS.some(v => v.id === curView && v.block)) setView(st.mode === 'layers' ? 'posterior' : 'group', !!instant); }
    if (ph !== B.phase) { B.phase = ph; emit('nora-esp-step', { phase: ph }); }
    const bv = on ? (st.bview || blockView()) : null;
    if (B.keepView) { B.keepView = false; B.pend = null; }
    else if (bv !== B.view || B.pend) { B.pend = null;
      if (bv && (now || viewReady(bv))) setView(bv, !!instant);
      else if (bv) { /* the camera waits for the picture it is going to: an open cut, or a needle that has nearly arrived */
        B.pend = bv; const cutOk = B.cutPlane === P.id && A.cut.v >= 0.6, wide = cutOk ? (P.long ? 'cutLong' : 'cutShort') : 'scan';
        if (curView !== wide && (cutOk ? !(OPENV[curView] === P.id) : (OPENV[curView] || !VIEWS.some(v => v.id === curView && v.block)) && curView)) setView(wide); } }
    B.view = bv;
    B.dirty = true; invalidate();
  }
  const OPENV = { cutLong: 'long', mid: 'long', deep: 'long', tip: 'long', cutShort: 'short', tipShort: 'short', pleuraShort: 'short' };
  function viewReady(bv) { const P = curPlane(); if (OPENV[bv] && !(B.cutPlane === P.id && A.cut.to === 1 && A.cut.v >= 0.6)) return false; return !((bv === 'tip' || bv === 'tipShort') && A.adv.to - A.adv.v > 14); }
  function setClip(P, k) {
    if (!P || k <= 0) { for (const c of CLIP) { c.normal.set(0, 1, 0); c.constant = 1e7; } B.clipOn = false; return; }
    const n = m2w([P.N.x, P.N.y, P.N.z]), o = m2w([P.O.x, P.O.y, P.O.z]);
    CLIP[0].normal.copy(n).negate(); CLIP[0].constant = n.dot(o) + lerp(P.long ? 240 : 480, -2.4, ease(k));
    CLIP[1].normal.set(0, 1, 0); CLIP[1].constant = P.long ? -(P.O.z + 110) : -1e7; CLIP[2].normal.set(0, -1, 0); CLIP[2].constant = P.long ? P.O.z - 140 : -1e7; B.clipOn = true;
  }
  const blockRemoved = p => B.clipOn && CLIP.every(c => c.distanceToPoint(p) < 0);
  /* a cut mesh is hollow: its inner faces are painted in the plain colour of the tissue, so the walls of the window look solid */
  function addFills() {
    for (const it of items) { if (it.fill || !it.mesh || it.kind === 'ligament' || it.kind === 'skinsrc') continue; const k = it.kind === 'muscle' ? 'muscle' : it.kind === 'skin' ? 'skin' : it.kind === 'pleura' ? 'lung' : it.kind === 'disc' || it.kind === 'cartilage' || it.kind === 'symphysis' ? 'cart' : 'bone';
      if (!FILL[k]) FILL[k] = clipM(new THREE.MeshBasicMaterial({ color: { muscle: '#8E2F2C', skin: '#E6D2A2', lung: '#B25A66', cart: '#9FC4E4', bone: '#B4685C' }[k], side: THREE.BackSide }));
      it.fill = new THREE.Mesh(it.mesh.geometry, FILL[k]); it.fill.raycast = () => {}; it.fill.visible = B.clipOn; it.mesh.add(it.fill); }
  }
  function updateLA(P, q) {
    const L = P.la, inj = q ? A.inj.v : 0, spr = q ? A.spr.v : 0, tu = q ? q.tip[0] : 0, tv = q ? q.tip[1] : 0, g = L.mesh.geometry, pos = g.attributes.position.array, cuv = g.attributes.cuv.array, reach = P.long ? 46 : 17, p = _lp;
    const bump = x => x * x < 1 ? (1 - x * x) * (1 - x * x) : 0, T = L.T = u => inj * 2.5 * bump((u - tu) / 8.5) + spr * 1.6 * bump((u - tu) / reach), any = inj > 0.002 || spr > 0.002; L.mesh.visible = any;
    if (any) {
      for (let i = 0; i < L.n; i++) { const u = L.u0 + i * L.du, d = L.d[i], t = L.ok[i] ? T(u) : 0; let hi = d, lo = d;
        if (t > 0.01) { hi = d + t; lo = Math.max(L.floor[i], d - 0.5 - 1.5 * Math.min(1, t / 1.2)); const nr = Math.abs(u - tu); if (nr < 2.6) lo = Math.min(lo, lerp(tv - 0.45, lo, smooth(1.2, 2.6, nr))); }
        for (let k = 0; k < 2; k++) { const o = i * 2 + k, v = k ? hi : lo; P.to3(u, v, L.off, p); pos[o * 3] = p.x; pos[o * 3 + 1] = p.y; pos[o * 3 + 2] = p.z; cuv[o * 2] = u; cuv[o * 2 + 1] = v; } }
      g.attributes.position.needsUpdate = true; g.attributes.cuv.needsUpdate = true;
    }
    /* erector spinae is lifted by the fluid: its deep face rises by the thickness of the layer, the rest of the belly a little less */
    for (const { m, ids } of P.lifts) { const S = m.userData.S, pa = m.geometry.attributes.position.array, off = m.userData.off;
      for (const i of ids) { const u = S.uv[i * 2], v = S.uv[i * 2 + 1]; let dv = 0; if (any) { const x = (u - L.u0) / L.du, j = clamp(Math.floor(x), 0, L.n - 2), d = lerp(L.d[j], L.d[j + 1], clamp(x - j, 0, 1)); if (x >= 0 && x <= L.n - 1 && v >= d - 0.8) dv = T(u) * clamp(1 - (v - d) / 9, 0, 1); } P.to3(u, v + dv, off, p); pa[i * 3] = p.x; pa[i * 3 + 1] = p.y; pa[i * 3 + 2] = p.z; }
      m.geometry.attributes.position.needsUpdate = true; }
  }
  function blockUpdate() {
    const kc = A.cut.v, kp = A.plane.v, t = ease(A.axis.v), Pc = B.P[B.cutPlane], Pn = curPlane(), open = smooth(0.72, 1, kc), L = B.P.long, S = B.P.short;
    const on = !!st.block || kp > 0 || kc > 0 || A.probe.v > 0 || A.nerve.v > 0 || A.adv.v > -13.9; B.grp.visible = on; B.open = open;
    setClip(kc > 0 ? Pc : null, kc); if (B.clipOn) addFills(); if (B.fillOn !== B.clipOn) { B.fillOn = B.clipOn; for (const it of items) if (it.fill) it.fill.visible = B.clipOn; }
    if (!on) return;
    for (const pn in B.P) { const Q = B.P[pn], a = Q === Pc ? open : 0; Q.uA.value = a; Q.sec.visible = a > 0.003; Q.uLines.value = kp * (1 - open) * (Q.long ? 1 - t : t); Q.lines.visible = Q.uLines.value > 0.003; Q.uNerve.value = a * A.nerve.v; Q.uWarn.value = A.warn.v; Q.uWarnA.value = a * A.warn.v; }
    /* the plane and the probe turn together about the line they share: straight back through the T5 transverse process */
    const th = t * Math.PI / 2; _X.copy(L.U).multiplyScalar(Math.cos(th)).addScaledVector(S.U, -Math.sin(th)); _Z.crossVectors(_X, L.V);
    B.sheetG.position.copy(L.O); B.sheetG.quaternion.setFromRotationMatrix(_m4.makeBasis(_X, L.V, _Z)); B.sheet.position.set(lerp(-10, 26.5, t), 2.5, 0); B.sheet.scale.set(lerp(220, 177, t), 145, 1);
    const su = B.sheet.material.uniforms, c0 = rgb(PLANE_COL.long), c1 = rgb(PLANE_COL.short); su.uCol.value.set(lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t)); su.uA.value = kp * (1 - open); B.sheet.visible = su.uA.value > 0.003; B.sheetX.position.copy(B.sheet.position); B.sheetX.scale.copy(B.sheet.scale); B.sheetX.material.uniforms.uCol.value.copy(su.uCol.value); B.sheetX.material.uniforms.uA.value = su.uA.value * 0.5; B.sheetX.visible = B.sheet.visible;
    const al = lerp(Math.atan(L.skin.slope), Math.atan(-S.skin.slope), t), v0 = lerp(L.skin.v0, S.skin.v0, t), kq = ease(A.probe.v);
    _T.copy(_X).multiplyScalar(Math.cos(al)).addScaledVector(L.V, Math.sin(al)); _O.copy(_X).multiplyScalar(-Math.sin(al)).addScaledVector(L.V, Math.cos(al)); _Y.crossVectors(_O, _T);
    B.footG.position.copy(L.O).addScaledVector(L.V, v0); B.footG.quaternion.setFromRotationMatrix(_m4.makeBasis(_T, _Y, _O)); B.footG.visible = Math.max(kp, A.probe.v) > 0.01; B.foot.material.color.setRGB(su.uCol.value.x, su.uCol.value.y, su.uCol.value.z, THREE.SRGBColorSpace);
    B.probeG.quaternion.copy(B.footG.quaternion); B.probeG.position.copy(B.footG.position).addScaledVector(_O, -0.9 + (1 - kq) * 30); B.probeG.visible = A.probe.v > 0.01;
    const fu = B.field.material.uniforms; fu.uA.value = kq; fu.uCol.value.copy(su.uCol.value); B.field.position.y = (t < 0.5 ? -1 : 1) * 0.32 * open;
    const path = curPath(Pn), sig = Pn.id + path.id + A.inj.v.toFixed(3) + A.spr.v.toFixed(3);
    if (sig !== B.laSig) { B.laSig = sig; for (const pn in B.P) updateLA(B.P[pn], B.P[pn] === Pn ? path : null); }
    const tipPh = !!st.block && (st.needle === 'contact' || st.needle === 'flatTop' || st.needle === 'inject');
    for (const pn in B.P) { const Q = B.P[pn]; for (const id in Q.paths) Q.paths[id].uArc.value = Q === Pn && Q.paths[id] === path && tipPh ? open : 0; Q.uFlat.value = Q === Pn && tipPh && st.needle !== 'inject' ? open * lerp(0.55, 1, A.flat.v) : 0; }
    B.nerveG.visible = A.nerve.v > 0.01; layoutDirty = true;
  }
  /* [word, u, v on the edge of the plane sheet, u, v on the edge of the opened cut] */
  const WORDS = { long: [['Cranial', 117, -30, 62, -62], ['Caudal', -147, -30, -93, -30], ['Posterior', -104, 66, -93, 62], ['Anterior', -104, -91, 22, -78]], short: [['Lateral', -142, -28, -118, 8], ['Midline', 32, 63, 32, 62], ['Posterior', -96, 65, -96, 60], ['Anterior', -60, -91, -52, -70]] };
  /* every frame: the needle keeps a width that can be seen at any zoom, and the words stay on the edges of the plane */
  function blockOverlay() {
    if (!B.ready) return; if (!B.grp.visible) { for (const w of B.words) w.style.display = 'none'; return; }
    const Pn = curPlane(), path = curPath(Pn), open = B.open, adv = A.adv.v, show = adv > -13.9; B.nd.grp.visible = show; B.nf.grp.visible = show && A.flat.v > 0.01 && !!path.flat;
    if (show) { Pn.to3(path.tip[0], path.tip[1], 0, _lp); const rr = clamp(2.5 / ppm(_lp), 0.45, 1.5), off = lerp(0, rr - 0.12, open); placeNeedle(B.nd, Pn, path, adv, rr, off); if (B.nf.grp.visible) placeNeedle(B.nf, Pn, path.flat, lerp(path.flat.L - 18, path.flat.L, ease(A.flat.v)), rr, off + 0.03); }
    const k = Math.max(A.plane.v, open), sh = A.axis.v > 0.5, P = sh ? B.P.short : B.P.long, w = stage.clientWidth, h = stage.clientHeight, turning2 = A.axis.v > 0.02 && A.axis.v < 0.98;
    WORDS[sh ? 'short' : 'long'].forEach((d, i) => { const e = B.words[i], q = project(P.to3(lerp(d[1], d[3], open), lerp(d[2], d[4], open), 0, _lp), _q), ok = k > 0.5 && !turning2 && q[2] < 1 && q[0] > 30 && q[0] < w - 30 && q[1] > 12 && q[1] < h - 12 && !(B.boxes || []).some(b => q[0] > b[0] - 44 && q[0] < b[0] + b[2] + 44 && q[1] > b[1] - 10 && q[1] < b[1] + b[3] + 10);
      if (!ok) { e.style.display = 'none'; return; } if (e.textContent !== d[0]) e.textContent = d[0]; e.style.display = ''; e.style.color = sh ? '#FFD9B8' : '#CFE4FF'; e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; });
  }
  function blockFrame({ dt }) {
    if (!B.ready) return; let moving = false;
    for (const k in A) { const a = A[k]; if (a.v === a.to) continue; moving = true; if ((k === 'inj' || k === 'spr') && a.to > a.v && A.adv.v !== A.adv.to) continue; /* one thing at a time: the cut closes before the probe turns, the probe finishes turning before the cut opens, and the needle waits for the open cut */
      if (k === 'axis' && A.cut.v > 0 && (B.reopen || B.cutPlane !== curPlane().id)) continue; if (k === 'cut' && a.to > a.v && A.axis.v !== A.axis.to) continue; if (k === 'adv' && a.to > a.v && A.cut.to === 1 && A.cut.v < 0.9) continue; const d = a.to - a.v, s = dt / a.ms; a.v = Math.abs(d) <= s ? a.to : a.v + Math.sign(d) * s; }
    if (B.reopen && A.cut.v === 0) { B.reopen = false; B.cutPlane = curPlane().id; A.cut.to = st.block && st.cut && st.plane ? 1 : 0; moving = true; }
    if (moving || B.dirty || B.wasMoving) { blockUpdate(); B.dirty = false; if (!moving) { idDirty = true; layoutDirty = true; } }
    if (B.pend && viewReady(B.pend)) { setView(B.pend); B.pend = null; }
    B.wasMoving = moving; blockOverlay(); if (moving) invalidate();
  }
  frameFns.add(blockFrame);

  /* ---------- block mode: labels on the cut ---------- */
  function cutLabelDefs(P, path) {
    const key = P.id + path.id; if (B.labs[key]) return B.labs[key];
    const R = P.rings, ip = (ids, ur) => innerPoint([].concat(...[].concat(ids).map(R)), ur), cen = (id, f) => { const rs = R(id), r = (f && rs.find(f)) || rs[0]; if (!r) return null; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return [(x0 + x1) / 2, (y0 + y1) / 2]; };
    const out = [], add = (k, grp, uv, text, sub, colour, dx, dy, pick, dflt = true) => { if (uv) out.push({ key: k, grp, uv, text, sub, colour, dx, dy, pick, dflt }); }, bone = '#ECEAE4';
    if (P.long) {
      const up = path.id !== 'cranial_to_caudal', ur = up ? [30, 68] : [-72, -34], sx = up ? 64 : -68, sv = P.skin.top(sx), mt = P.muscTop(sx - 6);
      add('skin', 'skin', [sx, sv - 1], 'Skin', '', '#F0C9B4', -130, -70, 'skin_r');
      add('fat', 'skin', [sx - 6, (P.skin.top(sx - 6) - 2.2 + (mt > -900 ? mt : sv - 9)) / 2], 'Fat and fascia', 'pale fill: no mesh in the model', '#EAD9A6', -150, -50);
      add('trapezius', 'trapezius', ip(['trapezius_asc_r', 'trapezius_trans_r'], ur), 'Trapezius', '', '#E58E84', -190, -20, 'trapezius_asc_r');
      add('rhomboid', 'rhomboid', ip('rhomboid_major_r', ur), 'Rhomboid major', '', '#E58E84', -200, 8, 'rhomboid_major_r');
      add('erector', 'erector', ip(up ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r', up ? [26, 52] : [-70, -38]), 'Erector spinae (longissimus)', '', '#F2A39A', -210, 36, up ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r');
      for (const n of [4, 5, 6]) add('tp' + n, 'tp', cen('t' + n), `T${n} transverse process`, n === 5 ? 'the target in this scene' : '', n === 5 ? C.gold : bone, 150, n === 5 ? 4 : n === 4 ? -16 : 46, 't' + n);
      add('rib', 'rib', cen('rib6_r'), 'Rib 6', 'cut across', bone, 150, 6, 'rib6_r');
      add('levatores', 'levatores', cen('levatores_costarum_r', r => r[0][0] > 17 && r[0][0] < 26) || cen('levatores_costarum_r', r => r[0][0] > -8 && r[0][0] < 50), 'Levatores costarum', 'between the processes', '#F2A39A', 150, -40, 'levatores_costarum_r', false);
      add('pleura', 'pleura', [-52, P.lungTop(-52) - 0.3], 'Pleura', 'lung surface of the model', '#FFE3DC', 150, 16, 'lung_r');
      add('lung', 'lung', [-68, P.lungTop(-68) - 18], 'Lung', '', '#E79AA6', 120, 30, 'lung_r', false);
      add('sctl', 'sctl', [13, -3.5], 'Superior costotransverse ligament', 'not in our anatomy data, so not drawn', '#C9D3E6', 150, 6, null, false);
      { const lt = P.lungTop(-12); if (lt > -900) { add('pvs', 'pvs', [-12, lt + 3.2], 'Paravertebral space', 'between ligament and pleura · no mesh in the model', '#C9D3E6', 150, -22, null, false); add('pleuraDeep', 'pleuraDeep', [-12, lt - 0.3], 'Pleura', 'lung surface of the model', '#FFE3DC', 130, 26, 'lung_r', false); } }
    } else {
      add('skin', 'skin', [-84, P.skin.top(-84) - 1], 'Skin', '', '#F0C9B4', -90, -50, 'skin_r');
      { const mt = P.muscTop(-96), sv = P.skin.top(-96); add('fat', 'skin', [-96, (sv - 2.2 + (mt > -900 ? mt : sv - 9)) / 2], 'Fat and fascia', 'pale fill: no mesh in the model', '#EAD9A6', -120, -16); }
      add('trapezius', 'trapezius', ip('trapezius_asc_r', [-84, -62]), 'Trapezius', '', '#E58E84', -190, 20, 'trapezius_asc_r');
      add('rhomboid', 'rhomboid', ip('rhomboid_major_r', [-78, -56]), 'Rhomboid major', '', '#E58E84', -200, 50, 'rhomboid_major_r');
      add('erector', 'erector', ip('longissimus_thoracis_r'), 'Erector spinae (longissimus)', '', '#F2A39A', -250, 76, 'longissimus_thoracis_r');
      add('tp5', 'tp', ip('t5', [-3, 9]), 'T5 transverse process', 'the target in this scene', C.gold, 120, 150, 't5');
      add('spinous', 'bone', cen('t4'), 'T4 spinous process', 'its tip lies at this level', bone, 130, -30, 't4');
      { const g = spansAt(R('t5'), 28).sort((a, b) => a[0] - b[0]); let best = null; for (let i = 0; i + 1 < g.length; i++) if (!best || g[i + 1][0] - g[i][1] > best[1] - best[0]) best = [g[i][1], g[i + 1][0]]; if (best && best[1] - best[0] > 4) add('canal', 'bone', [32.5, (best[0] + best[1]) / 2], 'Vertebral canal', 'cord and coverings: not in the model', '#C9D3E6', 170, 40); }
      add('rib', 'rib', ip('rib5_r', [-34, -14]), 'Rib 5', '', bone, -170, 110, 'rib5_r');
      add('scapula', 'bone', ip('scapula_r', [-110, -70]), 'Scapula', '', bone, -90, 60, 'scapula_r');
      add('pleura', 'pleura', [-40, P.lungTop(-40) - 0.3], 'Pleura', 'lung surface of the model', '#FFE3DC', -150, 130, 'lung_r');
    }
    return B.labs[key] = out;
  }
  function blockCalls() {
    if (!st.block || !B.ready) return []; const out = [], P = curPlane(), path = curPath(P), ph = st.needle, at = (uv, off = 0.5) => { const p = P.to3(uv[0], uv[1], off); return [p.x, p.y, p.z]; }, L = P.long;
    if (st.cut && st.plane) {
      const tipPh = ph === 'contact' || ph === 'flatTop' || ph === 'inject', nar = stage.clientWidth < 560, defs = cutLabelDefs(P, path); let want = st.cutLabels == null ? defs.filter(d => d.dflt) : defs.filter(d => st.cutLabels.includes(d.key) || st.cutLabels.includes(d.grp));
      if (nar && tipPh) want = want.filter(d => d.key === 'tp5'); /* a phone has room for the endpoint and little else */
      const quiet = nar && !!st.card; if (quiet) want = []; if (nar && want.length > 4) want = want.filter(d => d.key !== 'tp4' && d.key !== 'tp6' && d.key !== 'fat');
      for (const d of want) out.push({ id: 'cut:' + P.id + path.id + d.key + (nar ? 'n' : ''), text: d.text, sub: nar ? '' : d.sub, at: at(d.uv), colour: d.colour, dx: nar && tipPh ? 110 : d.dx, dy: nar && tipPh ? -230 : d.dy, pick: d.pick, pickAt: true, cutOnly: true });
      if (ph === 'contact' || ph === 'flatTop' || ph === 'inject') {
        out.push({ id: 'blk:corner' + path.id + (nar ? 'n' : ''), text: nar ? 'Curved corner: tip here' : 'Curved corner: the tip stops here', sub: nar ? '' : 'just off bone · Dr Mohanraj, expert opinion', at: at(path.corner), colour: C.gold, dx: nar ? 60 : L ? 70 : -230, dy: nar ? (L && path.hub[0] > 0 ? -90 : 90) : L ? (path.hub[0] < 0 ? 110 : -120) : 120, cutOnly: true });
        { const gi = out.findIndex(c => c.id.endsWith('erector')); if (gi >= 0) out.splice(gi, 1); } if (!path.erAt) path.erAt = innerPoint(P.rings(L ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r'), [path.tip[0] - 14, path.tip[0] + (L ? 14 : 2)]); if (path.erAt) out.push({ id: 'blk:er' + path.id + (nar ? 'n' : ''), text: 'Erector spinae (longissimus)', sub: nar ? '' : 'lies on the transverse process', at: at(path.erAt), colour: '#F2A39A', dx: L ? -230 : -250, dy: L ? (path.hub[0] < 0 ? -150 : 150) : 40, pick: L ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r', pickAt: true, cutOnly: true });
        if (ph !== 'inject' && !st.warn) out.push({ id: 'blk:flat' + P.id + ph + (nar ? 'n' : ''), text: ph === 'flatTop' ? 'Flat top: not here' : 'Flat top', sub: nar ? (ph === 'flatTop' ? '' : 'not the endpoint') : ph === 'flatTop' ? 'the tip can slide · Dr Mohanraj, expert opinion' : 'not the endpoint', at: at(P.flatTop), colour: WARN_COL, dx: L ? -230 : 200, dy: L ? -50 : -30, cutOnly: true });
      }
      if ((ph === 'inject' || ph === 'spread') && !quiet) { const u = path.tip[0] + (L ? (path.hub[0] < 0 ? -4 : 4) : -4), i = clamp(Math.round((u - P.la.u0) / P.la.du), 0, P.la.n - 1); out.push({ id: 'blk:la' + P.id + ph, text: 'Local anaesthetic', sub: ph === 'spread' ? 'spread: illustrative' : 'lifts the muscle · illustrative', at: at([u, P.la.d[i] + 0.9]), colour: LA_COL, dx: L ? -230 : -250, dy: L ? 30 : 110, cutOnly: true }); }
      if (st.nerves) { const ev = st.card === 'evidence', vr = P.nerveAt.vr_t5_r || P.nerveAt.vr_t4_r, dr = P.nerveAt.dr_t5_r_trunk;
        if (vr) out.push({ id: 'blk:vr' + P.id + ev + (st.card || ''), text: ev ? 'Ventral ramus: reached?' : 'Ventral ramus (intercostal nerve)', sub: ev ? 'unresolved: studies disagree' : 'from the atlas · placement to check', at: at(vr), colour: NERVE_COL, dx: nar ? 70 : 170, dy: nar ? -120 : L ? 70 : -40, cutOnly: true });
        if (dr) out.push({ id: 'blk:dr' + P.id + ev, text: ev ? 'Dorsal ramus: reached consistently' : 'Dorsal (posterior) ramus', sub: 'drawn by NORA² · lies medial to this cut', at: at(dr), colour: NERVE_COL, dx: nar ? -130 : 180, dy: nar ? 70 : L ? 118 : 0, cutOnly: true }); }
      if (st.warn) out.push({ id: 'blk:warn' + P.id, text: 'Pleura: keep the tip in view', sub: 'do not slide past the corner', at: at([L ? -12 : -20, P.lungTop(L ? -12 : -20) - 0.3]), colour: WARN_COL, dx: L ? 150 : 70, dy: L ? -50 : 110, cutOnly: true });
    } else {
      if (st.plane) out.push({ id: 'blk:plane' + P.id, text: L ? 'Scan plane: long axis' : 'Scan plane: short axis', sub: L ? 'parasagittal, over the transverse processes · illustrative' : 'across the spine at T5 · illustrative', at: at(L ? [84, -40] : [-100, -36], 0), colour: PLANE_COL[P.id], dx: L ? 90 : 110, dy: L ? -40 : -30 });
      if (st.nerves && B.nerve3) { if (B.nerve3.vr) out.push({ id: 'blk:vr3', text: 'Ventral rami (intercostal nerves)', sub: 'T2 to T5 from the atlas · placement to check', at: B.nerve3.vr.toArray(), colour: NERVE_COL, dx: 150, dy: 40 }); if (B.nerve3.dr) out.push({ id: 'blk:dr3', text: 'Dorsal rami, trunks only', sub: 'dashed: drawn by NORA²', at: B.nerve3.dr.toArray(), colour: NERVE_COL, dx: -170, dy: 70 }); }
    }
    if (st.probe && !st.cut) { const p = B.P.long.O.clone().addScaledVector(B.P.long.V, B.P.long.skin.v0 + 46); out.push({ id: 'blk:probe' + P.id, text: 'Linear probe', sub: 'footprint and scan field: illustrative', at: [p.x, p.y, p.z], colour: '#E9EDF3', dx: st.cut ? -70 : -150, dy: st.cut ? -80 : -50 }); }
    if (ph !== 'idle' && PHASE[ph] && !(st.card && stage.clientWidth < 560)) out.push({ id: 'blk:needle' + path.id + (st.cut ? 1 : 0), text: 'Needle, in plane', sub: 'illustrative', at: at([path.entry[0] + path.hub[0] * 14, path.entry[1] + path.hub[1] * 14], 1), colour: NEEDLE_COL, dx: L ? -120 : 150, dy: L ? (path.hub[0] < 0 ? 60 : -60) : 60 });
    return out;
  }

  /* ---------- block mode: captions, card, panel ---------- */
  const citeLinks = str => String(str || '').split(';').map(x => x.trim()).filter(Boolean).map(k => { const q = srcOf(k); return q && q.doi ? `<a href="https://doi.org/${esc(q.doi)}" rel="noopener" target="_blank" title="${esc(q.text)}">${esc(k)}</a>` : esc(k); }).join('; ');
  const hasDoi = str => String(str || '').split(';').some(k => { const q = srcOf(k.trim()); return q && q.doi; });
  function syncPhase() {
    const e = B.phaseEl; if (!e || !I) return; const ph = st.block ? st.needle : 'idle', sh = st.plane === 'short'; let html = '';
    /* in the guided tour the step caption speaks; the strip stays only where the needle moves on within one step */
    const ts = tour.active && tour.steps[tour.index], quiet = !!st.card || (ts && ts.id !== 'needle' && ts.id !== 'short_axis');
    if (st.block && ph !== 'idle' && PHASE[ph] && !quiet) {
      const key = PHASE[ph][1], flat = ph === 'flatTop', cap = flat ? I.captions.flat_top : (I.steps || {})[key], meta = flat ? { grade: 'expert opinion of Dr Mohanraj', cite: 'Dr Mohanraj, expert opinion' } : ((I.steps_meta || {})[key] || {}), g = GRADE[meta.grade];
      html = `<b>${flat ? 'Teaching contrast' : `Needle · step ${PHASES.indexOf(ph)} of ${PHASES.length - 1}`} · ${sh ? 'short axis' : 'long axis'}</b>${esc(cap || '')}${sh ? `<em>${esc(I.captions.pleura)}</em>` : ''}<small>${tagHTML(['illustrative'].concat(g && g !== 'sourced' ? [g] : []))} ${meta.cite ? (hasDoi(meta.cite) ? 'According to PubMed: ' : 'Source: ') + citeLinks(meta.cite) + '.' : ''}</small>`;
    }
    if (html !== B.phaseHTML) { B.phaseHTML = html; e.innerHTML = html; e.hidden = !html; }
  }
  function syncCard() {
    const e = B.cardEl; if (!e || !I) return; const id = st.block ? st.card : null, s = id && (I.tour || []).find(x => x.id === id); let html = '';
    if (s) { const kids = id === 'evidence_children', keys = String(s.cite || '').split(';').map(x => x.trim()).filter(Boolean), one = keys.length === 1 && srcOf(keys[0]);
      html = `<b>${kids ? 'Evidence in children' : 'Evidence: what the block reaches'}</b><p>${esc(s.caption)}</p><small>According to PubMed: ${citeLinks(s.cite)}.${one ? ' ' + esc(one.text) : ''}</small><small>Evidence grade: ${esc(s.grade || '')}. ${kids ? esc('Class for children: ' + (I.evidence_class_for_children || '')) : esc(I.captions.no_coverage_map || '')}</small>`; }
    if (html !== B.cardHTML) { B.cardHTML = html; e.innerHTML = html; e.hidden = !html; }
  }
  function blockInfoHTML() {
    const sh = st.plane === 'short', c = I.captions, ph = st.needle, notes = [c.probe, 'The cut face is an anatomical section drawn from the 3D model. It is not an ultrasound image.', 'Pale fill between the muscles stands for fascia and fat: the model has no mesh there.'];
    if (ph !== 'idle') notes.push(c.needle); if (ph === 'inject' || ph === 'spread') notes.push(c.spread, c.no_coverage_map);
    if (st.nerves) notes.push(c.nerves, 'Medial and lateral branches of the dorsal rami, and the dorsal rami of T2 and T3: unresolved, so not drawn. Ventral rami of T6 and T8 failed our checks and are not drawn. The ventral ramus of T7 is the atlas path except one short dashed stretch, drawn by NORA².', c.ventral_unresolved);
    if (st.cut && !sh) notes.push(c.sctl_absent);
    return `<p class="esp3d-kind">Block · ${!st.plane ? 'probe on the skin' : sh ? 'short axis' : 'long axis'}${st.cut ? ' · cut open' : ''}</p><p>${esc(!st.plane ? c.level : sh ? c.short_axis : c.long_axis)}</p>${sh ? `<p>${esc(c.pleura)}</p>` : `<p>${esc(c.corner)}</p>`}${notes.map(n => `<p class="esp3d-cite">${esc(n)}</p>`).join('')}<p class="esp3d-cite">${esc(c.no_numbers)} Select a cut face for the name and notes of that structure.</p>`;
  }
  function buildBlockUI() {
    const cap = $('.esp3d-cap'), mode = document.createElement('div'); mode.className = 'esp3d-mode'; mode.setAttribute('role', 'group'); mode.setAttribute('aria-label', 'Mode');
    mode.innerHTML = '<button type="button" data-mode="anatomy" aria-pressed="true">Anatomy</button><button type="button" data-mode="block" aria-pressed="false">Block</button>'; cap.insertBefore(mode, cap.querySelector('.esp3d-sub'));
    mode.querySelectorAll('button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
    const s = document.createElement('div'), btn = (attr, label, extra = '') => `<button type="button" class="esp3d-b" ${attr} aria-pressed="false"${extra}>${label}</button>`; s.className = 'esp3d-sec'; s.dataset.sec = 'block'; s.hidden = true;
    s.innerHTML = `<h3>Block: scan plane, cut and needle</h3><div class="esp3d-bar" role="group" aria-label="Scan plane"><span>Plane</span>${btn('data-plane="long"', 'Long axis')}${btn('data-plane="short"', 'Short axis')}${btn('data-bt="probe"', 'Probe')}</div>
<div class="esp3d-bar" role="group" aria-label="Cut and nerves">${btn('data-bt="cut"', 'Open the cut')}${btn('data-bt="nerves"', 'Nerves')}</div>
<div class="esp3d-bar" role="group" aria-label="Needle direction"><span>Needle from</span>${btn('data-dir="caudal-to-cranial"', 'Caudal end')}${btn('data-dir="cranial-to-caudal"', 'Cranial end')}${btn('data-dir="lateral"', 'Lateral end', ' hidden')}</div>
<div class="esp3d-bar" role="group" aria-label="Needle steps"><span>Needle</span>${PHASES.concat('flatTop').map(p => btn(`data-ph="${p}"`, PHASE[p][0])).join('')}</div>
<div class="esp3d-bar" role="group" aria-label="Needle sequence"><button type="button" class="esp3d-b" data-bt="prev" aria-label="Previous needle step">Step back</button>${btn('data-bt="play"', 'Play')}<button type="button" class="esp3d-b" data-bt="next" aria-label="Next needle step">Step on</button></div>`;
    side.insertBefore(s, side.firstChild);
    s.querySelectorAll('[data-plane]').forEach(b => b.onclick = () => setPlane(b.dataset.plane)); s.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { if (b.dataset.dir !== 'lateral') setDirection(b.dataset.dir); }); s.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => setNeedle(b.dataset.ph));
    const q = k => s.querySelector(`[data-bt=${k}]`), stepBy = d => { const i = PHASES.indexOf(st.needle); setNeedle(PHASES[clamp((i < 0 ? PHASES.indexOf('contact') : i) + d, 0, PHASES.length - 1)]); };
    q('cut').onclick = () => setCut(!st.cut); q('probe').onclick = () => { blockPlay(false); setState({ probe: !st.probe }, { user: true }); }; q('nerves').onclick = () => { blockPlay(false); setState({ nerves: !st.nerves }, { user: true }); };
    q('prev').onclick = () => stepBy(-1); q('next').onclick = () => stepBy(1); q('play').onclick = () => blockPlay(!B.playing);
    B.phaseEl = document.createElement('p'); B.phaseEl.className = 'esp3d-phase'; B.phaseEl.setAttribute('aria-live', 'polite'); B.phaseEl.hidden = true; B.cardEl = document.createElement('div'); B.cardEl.className = 'esp3d-card'; B.cardEl.setAttribute('role', 'note'); B.cardEl.hidden = true; stage.append(B.phaseEl, B.cardEl);
  }
  function syncBlockUI() {
    const on = !!st.block, sec = $('.esp3d-sec[data-sec=block]'); if (!sec) return; sec.hidden = !on; const sh = st.plane === 'short';
    $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.mode === 'block') === on));
    $$('[data-plane]').forEach(b => b.setAttribute('aria-pressed', on && st.plane === b.dataset.plane));
    $$('[data-dir]').forEach(b => { const d = b.dataset.dir; b.hidden = (d === 'lateral') !== sh; b.setAttribute('aria-pressed', sh ? d === 'lateral' : st.dir === d); });
    $$('[data-ph]').forEach(b => b.setAttribute('aria-pressed', st.needle === b.dataset.ph));
    const q = k => sec.querySelector(`[data-bt=${k}]`); q('cut').setAttribute('aria-pressed', !!st.cut); q('cut').textContent = st.cut ? 'Close the cut' : 'Open the cut'; q('probe').setAttribute('aria-pressed', !!st.probe); q('nerves').setAttribute('aria-pressed', !!st.nerves); q('play').textContent = B.playing ? 'Pause' : 'Play'; q('play').setAttribute('aria-pressed', B.playing);
    if (!on) return;
    $('.esp3d-modeline').textContent = `Block: ${!st.plane ? 'probe on the skin over T5' : (sh ? 'short axis' : 'long axis') + (st.cut ? ', cut open: an anatomical section, not an ultrasound image' : ', cut closed')}.`;
    $('.esp3d-badge').innerHTML = ['Adult anatomy', st.cut ? 'Anatomical section from the 3D model · not an ultrasound image' : 'Probe and scan plane: illustrative'].concat(st.needle !== 'idle' ? ['Needle' + (st.needle === 'inject' || st.needle === 'spread' ? ', fluid and spread' : '') + ': illustrative'] : [], st.nerves ? ['Dashed nerve paths: drawn by NORA²'] : [], ['Draft for clinical sign-off']).map(b => `<span>${b}</span>`).join('');
    const leg = st.cut ? [['Skin', '#F2CFB8'], ['Fat and fascia (fill)', '#EFDC99'], ['Muscle, cut', '#96332F'], ['Bone: pale rim, red marrow', '#F3F1EC'], ['Lung', '#B8626E'], ['Pleural line', '#FFF4EE']] : [['Bone', C.bone], ['Skin (ghost)', C.skin], ['Scan plane', PLANE_COL[sh ? 'short' : 'long']]];
    if (st.needle === 'inject' || st.needle === 'spread') leg.push(['Local anaesthetic (illustrative)', LA_COL]); if (st.nerves) leg.push(['Nerve', NERVE_COL]);
    $('.esp3d-leg').innerHTML = leg.map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('') + (st.nerves ? `<span style="color:${NERVE_COL}"><i class="dash"></i>drawn by NORA²</span>` : '');
  }

  /* ---------- block mode: API ---------- */
  const enterPatch = () => ({ block: true, mode: 'layers', layer: 6, side: 'right', skin: 'ghost', names: false, columns: false, colNames: false, select: null, probe: true, plane: st.plane || 'long', marks: TPMARK, tint: TPTINT, only: null, teach: [], callouts: [], ghost: [], levels: null, ribs: null, lung: false, ligaments: false });
  const savePrev = () => { if (!st.block) B.prev = { mode: st.mode, layer: st.layer, side: st.side, names: st.names, columns: st.columns, view: curView }; };
  const inBlock = patch => { const first = !st.block; savePrev(); const p = setState(Object.assign(first ? enterPatch() : {}, patch), { user: true }); showInfo(st.select ? byId[st.select] : null); return p; };
  function setMode(m) {
    if (!M) { opts.mode = m; return Promise.resolve(); }
    if (m === 'block') return st.block ? Promise.resolve() : inBlock({});
    if (!st.block) return Promise.resolve(); blockPlay(false); const p = B.prev || { mode: 'group', layer: 1, side: 'right', names: true, columns: false, view: 'group' };
    const r = setState({ block: false, plane: null, cut: false, probe: false, needle: 'idle', nerves: false, card: null, warn: false, bview: null, cutLabels: null, marks: [], tint: [], skin: 'auto', select: null, mode: p.mode, layer: p.layer, side: p.side, names: p.names, columns: p.columns }, { user: true });
    setView(p.view && VIEWS.some(v => v.id === p.view && !v.block) ? p.view : (p.mode === 'layers' ? 'posterior' : 'group')); showInfo(null); return r;
  }
  function setPlane(p, o = {}) { if (!M) { opts.plane = p; return Promise.resolve(); } if (!o.keep) blockPlay(false); p = p === 'short' ? 'short' : p === 'long' ? 'long' : null; return inBlock(p ? { plane: p } : { plane: null, cut: false, needle: 'idle', marks: TPMARK, tint: TPTINT }); }
  function setCut(on, o = {}) { if (!M) { opts.cut = !!on; return Promise.resolve(); } if (!o.keep) blockPlay(false); return inBlock(on ? { cut: true, plane: st.plane || 'long', marks: [], tint: [], cutLabels: null, select: null } : { cut: false, needle: 'idle', marks: TPMARK, tint: TPTINT, select: null }); }
  function setNeedle(ph, o = {}) { if (!M) { opts.needle = ph; return Promise.resolve(); } if (!o.keep) blockPlay(false); return inBlock({ needle: PHASE[ph] ? ph : 'idle', plane: st.plane || 'long' }); }
  function setDirection(d, o = {}) { if (!M) { opts.dir = d; return Promise.resolve(); } if (!o.keep) blockPlay(false); return inBlock({ dir: d === 'cranial-to-caudal' ? 'cranial-to-caudal' : 'caudal-to-cranial' }); }
  /* the needle sequence on its own (outside the tour): one phase at a time, each held long enough to read its caption */
  function blockPlay(on) {
    const was = B.playing; B.playing = !!on; if (B.timer) { clearTimeout(B.timer); timers.delete(B.timer); B.timer = 0; } if (was !== B.playing) syncBlockUI(); if (!on) return;
    const seq = PHASES.slice(1), busyNow = () => ['adv', 'inj', 'spr', 'cut', 'axis'].some(k => A[k].v !== A[k].to) || !!camAnim || !B.ready;
    const stepOn = () => { B.timer = 0; if (!B.playing || !st.block || tour.active) { blockPlay(false); return; } if (busyNow()) { B.timer = later(stepOn, 250); return; } const i = seq.indexOf(st.needle); if (i >= seq.length - 1) { blockPlay(false); return; } setNeedle(seq[i + 1], { keep: true }); B.timer = later(stepOn, 3000); };
    if (tour.active) leaveTour(); if (!st.cut) setCut(true, { keep: true }); if (st.needle === 'spread' || st.needle === 'flatTop') setNeedle('idle', { keep: true }); B.timer = later(stepOn, 900);
  }
  /* the opening state asked for by the options (lab page URL parameters) */
  function blockOpts(o) {
    const ph = PHASE[o.needle] ? o.needle : 'idle'; if (o.mode !== 'block' && !o.cut && ph === 'idle' && !(o.plane === 'long' || o.plane === 'short' || o.plane === 'none')) return null;
    const cutOn = o.cut === true || o.cut === 1 || o.cut === '1';
    return Object.assign(enterPatch(), { plane: o.plane === 'short' ? 'short' : o.plane === 'none' ? null : 'long', cut: cutOn && o.plane !== 'none', needle: ph, dir: o.dir === 'cranial-to-caudal' ? 'cranial-to-caudal' : 'caudal-to-cranial', nerves: !!o.nerves, probe: o.probe !== false }, cutOn ? { marks: [], tint: [] } : {});
  }

  const api = {
    ready: null, root, settled, invalidate,
    setLayer: n => setLayer(n), setSide: s => setSide(s), setView: id => { if (id === 'group' && M) { if (st.block) setMode('anatomy'); setState({ mode: 'group', colNames: false }, { user: true }); } setView(id); }, setLabels: on => setLabels(on), isolate: w => isolate(w), setColumns: on => setColumns(on),
    select: id => select(id, null, true), setTourStep: (i, o) => setTourStep(i, o), tourLength: () => tour.steps.length, tourInfo: () => tour.steps.map((s, i) => ({ index: i, id: s.id, caption: s.caption, pending: !tour.defs[s.id] })),
    /* block mode. play() runs the needle sequence when the scene is in block mode outside the tour, and the guided tour otherwise; play(false) pauses whichever is running. */
    setMode: m => setMode(m === 'block' ? 'block' : 'anatomy'), setPlane: p => setPlane(p), setCut: on => setCut(on !== false), setNeedle: ph => setNeedle(ph), setDirection: d => setDirection(d), needlePhases: () => PHASES.concat('flatTop'),
    play: on => { if (on === false) { blockPlay(false); play(false); } else if (st.block && !tour.active) blockPlay(true); else play(true); },
    setState: (p, o) => setState(p, o), getState, orbit: (dt, dp, z) => orbit(dt, dp, z), project: p => project(point(p) || new V3()),
    tint: (id, colour, o = {}) => setState({ tint: (st.tint || []).filter(t => t.id !== id).concat(colour ? [Object.assign({ id, colour }, o)] : []) }), clearTints: () => setState({ tint: [] }),
    callout: def => setState({ callouts: (st.callouts || []).filter(c => c.id !== def.id).concat(def.text ? [def] : []) }),
    onFrame: fn => { frameFns.add(fn); return () => frameFns.delete(fn); },
    addRule: fn => { rules.push(fn); if (M) applyTargets(false); return () => { const i = rules.indexOf(fn); if (i >= 0) rules.splice(i, 1); }; },
    addStateKey: (k, def = {}) => { extraKeys[k] = def; if (!(k in st)) st[k] = def.initial; BASE[k] = def.initial; },
    defineTourStep: (id, def) => { tour.defs[id] = def; const s = tour.steps.find(x => x.id === id); if (s) { s.pending = false; buildTourUI(); } },
    panel: (id, title) => { let s = el.querySelector(`.esp3d-sec[data-sec="${id}"]`); if (!s) { s = document.createElement('div'); s.className = 'esp3d-sec'; s.dataset.sec = id; s.innerHTML = `<h3>${esc(title || id)}</h3><div class="esp3d-bar" role="toolbar" aria-label="${esc(title || id)}"></div>`; side.insertBefore(s, info); } return s; },
    graph: () => ({ THREE, scene, camera, controls, renderer, root, overlay, items, byId, manifest: M, info: I, group: G, stage, el, marks, ribbons }),
    debugNames: () => ribbons.filter(R => R.it.mesh.visible && nameWanted(R.it, R)).map(R => ({ id: R.it.id, kind: R.kind + (R.stack ? '2' : ''), K: R.S.length, seen: R.vis.reduce((a, b) => a + (b ? 1 : 0), 0), clear: R.vis.reduce((a, b) => a + (b >= 100 ? 1 : 0), 0), fit: R._f ? +R._f.capPx.toFixed(1) : 0, on: R.on, capMax: R.capMax })),
    get info() { return { block: !!st.block, plane: st.plane, cut: !!st.cut, needle: st.needle, dir: st.dir, blockReady: B.ready, blockView: B.view, anim: Object.fromEntries(Object.entries(A).map(([k, a]) => [k, +a.v.toFixed(2)])), mode: st.mode, layer: st.layer, side: st.side, view: curView, tour: tour.index, frames: frameCount, loaded: items.filter(it => it.mesh).length, names: ribbons.filter(R => R.mesh.visible).map(R => R.it.id + ':' + R.kind), marks: marks.filter(m => m.sprite.visible).map(m => m.id), callouts: calls.filter(c => c.el.style.display !== 'none').map(c => c.def.text) }; },
    dispose() {
      if (disposed) return; disposed = true; cancelAnimationFrame(raf); for (const t of timers) clearTimeout(t); timers.clear(); ro.disconnect(); ro2.disconnect(); if (io) io.disconnect();
      const cv = renderer.domElement; cv.removeEventListener('pointerdown', H.pd); cv.removeEventListener('pointerup', H.pu); stage.removeEventListener('keydown', H.kd); controls.removeEventListener('change', H.ch); controls.removeEventListener('start', H.st); controls.dispose();
      const seen = new Set(), drop = m => { if (m && !seen.has(m)) { seen.add(m); if (m.map) m.map.dispose(); m.dispose(); } };
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(drop); });
      for (const it of items) { drop(it.mat); drop(it.gmat); drop(it.idMat); } for (const m of [mkBlack, mkSel, mkTeach, olMat]) m.dispose(); olQuad.geometry.dispose(); if (idRT) idRT.dispose(); if (maskRT) maskRT.dispose();
      renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); for (const k in FILL) FILL[k].dispose(); el.innerHTML = ''; el.classList.remove('esp3d', 'wide', 'narrow', 'used', 'blockmode');
      if (--LIVE <= 0) { LIVE = 0; CACHE.clear(); disposeFibreShared(); }
    }
  };
  const fontsReady = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 44px "Plus Jakarta Sans"').catch(() => {}), new Promise(r => setTimeout(r, 500))]) : Promise.resolve();
  api.ready = fontsReady.then(build).catch(e => { console.error('[esp3d]', e); const l = $('.esp3d-load'); if (l) l.textContent = 'The 3D model could not be loaded on this device.'; throw e; });
  api.ready.catch(() => {});
  return api;
}
