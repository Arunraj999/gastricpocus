/* NORA² FND-01 "Inside the sciatic nerve": the figure (poster, step selector, transverse section, labels, key).
   Plain ES module. It needs no WebGL and no motion: the default view is a still poster for each step with real text labels,
   and the transverse section is painted in 2D from the shared geometry (assets/nervemodel.js).
   The 3D cutaway (assets/nerve3d.js, three.js) is loaded only when the reader asks for the guided tour or the 3D view.
   Rules built in (Dr Mohanraj's visual brief, 21 Dec 2026): no needle anywhere; no "safe" zone; the endoneurium is tissue inside
   the fascicle, never a sleeve; the shared paraneural sheath and each epineurium are separate labelled layers; no scale bar;
   caption "Illustrative cutaway · layers separated for teaching". */
import { buildModel, LV, TAU, cell2 } from './nervemodel.js';
export const M = buildModel();
const VER = '2', MEDIA = new URL('../media/nerve/', import.meta.url).href, FONT = '"Plus Jakarta Sans","Segoe UI",Helvetica,Arial,sans-serif', MONO = '"DM Mono",ui-monospace,Menlo,monospace';
export const COL = { cyan: '#3FE0F0', sheath: '#C9D2DE', epi: '#CFC8BE', fat: [236, 198, 104], fatPara: [240, 212, 138], fasc: '#EBDCB6', peri: '#6F5442', art: '#B5524C', artL: '#4E1A19', vein: '#6377B5', veinL: '#232B4E', muscle: '#5C272C' };

/* ------------------------------------------------ figure record: steps, labels, key ------------------------------------------------ */
export const STEPS = [
  { n: 1, id: 'locate', short: 'Locate', head: 'Distal thigh and popliteal fossa', sec: 30,
    cap: 'Right distal posterior thigh and popliteal fossa. The sciatic nerve is used as the example. Here it runs as two trunks, tibial and common fibular, in one shared sheath. They part at a level that varies between people.', refs: [5, 6, 7],
    note: 'Skin and muscle are made translucent. The ring marks the level drawn in the next steps, just above the division in this example.',
    alt: 'Back of a right thigh and knee, skin and muscle made translucent, showing the sciatic nerve running down to the popliteal fossa and dividing into the tibial nerve, medially, and the common fibular nerve, laterally. Illustrative cutaway, layers separated for teaching.' },
  { n: 2, id: 'envelope', short: 'Outer boundary', head: 'The shared sheath', sec: 30,
    cap: 'A thin, multilayered sheath of collagen wraps both components. Fat lies between this sheath and each component’s own epineurium, and more fat lies between the sheath and the muscle around it.', refs: [1, 3, 4],
    note: 'Magnified view of a short length of the nerve. The sheath is drawn back as one sleeve, so that the layers under it stand out beyond its edge. This is the arrangement at the popliteal fossa. It is not the same at every nerve or level.',
    alt: 'A short length of the sciatic nerve. A thin shared sheath wraps both components. Near the cut end it is drawn back as one sleeve with a soft rolled edge. Yellow fat lies under the sheath. The larger tibial and the smaller common fibular component each keep their own epineurium and stand out beyond the fat.' },
  { n: 3, id: 'epineurium', short: 'Open the epineurium', head: 'Inside the tibial epineurium', sec: 38,
    cap: 'Fascicles of unequal size sit in a bed of interfascicular collagen, fat and vessels. In the popliteal sciatic nerve as a whole, about half of the area inside the epineurium is non-neural tissue.', refs: [1, 9, 10],
    note: 'The outer epineurium is drawn back as one sleeve. Further up it carries on unbroken. The fascicles stand out beyond its edge, and each keeps its own unbroken perineurium.',
    alt: 'The tibial component with its epineurium drawn back as one sleeve. Fascicles of unequal size stand out beyond its edge. They take a gently wavy course in a bed of collagen, yellow fat and small vessels, and a small bundle links two of them.' },
  { n: 4, id: 'fascicle', short: 'Follow one fascicle', head: 'One fascicle', sec: 42,
    cap: 'Each fascicle is wrapped by a perineurium of several flat cell layers, with a thin collagen coat outside it and no fat in between. The perineurium is the main diffusion barrier of the nerve.', refs: [1, 11],
    note: 'Magnified again. The collagen coat and the cell layers of the perineurium are drawn thicker than life. Each layer stops a little further along than the one outside it, so that every layer shows. The short length followed here makes no claim about a fixed map of fascicles along the limb.',
    alt: 'One fascicle standing out from the tibial component. Its thin collagen coat is drawn back, and the concentric cell layers of its perineurium stop one after another, so that each inner layer projects beyond the one outside it. The inside of the fascicle is shown only as a textured surface.' }
];
/* stage labels: text boxes on a wide stage (slot = where the box sits, in % of the stage), numbered pins on a narrow one */
export const LABELS = {
  1: [{ id: 'sciatic', t: 'Sciatic nerve', w: [70, 13], q: [80, 10] }, { id: 'bf', t: 'Biceps femoris', w: [74, 27], q: [86, 27] }, { id: 'sm', t: 'Semimembranosus and semitendinosus', w: [3, 20, 'l'], q: [13, 34] },
      { id: 'level', t: 'Level drawn in the next steps', w: [3, 42, 'l'], q: [11, 49], hot: 1 }, { id: 'fibular', t: 'Common fibular nerve', w: [72, 52], q: [87, 58] }, { id: 'tibial', t: 'Tibial nerve', w: [3, 60, 'l'], q: [13, 63] },
      { id: 'vessels', t: 'Popliteal vein and artery', w: [3, 78, 'l'], q: [34, 89] }, { id: 'fibhead', t: 'Head of the fibula', w: [74, 66], q: [87, 81] }],
  2: [{ id: 'sciatic.fatOutside', t: 'Fat outside the sheath', w: [3, 33, 'l'], q: [9, 40] }, { id: 'sciatic.sharedEnvelope', t: 'Shared paraneural sheath', w: [58, 9], q: [64, 21] }, { id: 'sciatic.rim', t: 'Sheath, drawn back', w: [66, 26], q: [91, 40] },
      { id: 'fibular.epineurium', t: 'Epineurium of the common fibular component', w: [62, 43], q: [92, 59] }, { id: 'sciatic.fatInside', t: 'Fat inside the sheath', w: [3, 52, 'l'], q: [9, 54] },
      { id: 'tibial.epineurium', t: 'Epineurium of the tibial component', w: [3, 70, 'l'], q: [72, 88] }],
  3: [{ id: 'tibial.epineurium', t: 'Epineurium, drawn back', w: [21, 7, 'l'], q: [9, 10] }, { id: 'tibial.link', t: 'A link between two fascicles', w: [66, 30], q: [90, 38] },
      { id: 'tibial.interfascicular', t: 'Interfascicular tissue and fat', w: [3, 40, 'l'], q: [8, 42] }, { id: 'tibial.vessels', t: 'Vessels between the bundles', w: [3, 58, 'l'], q: [91, 54] },
      { id: 'tibial.fascicles', t: 'Fascicles of unequal size', w: [3, 78, 'l'], q: [91, 74] }],
  4: [{ id: 'tibial.neighbours', t: 'Neighbouring fascicles, left in place', w: [60, 17], q: [90, 12] }, { id: 'tibial.fascicleA', t: 'The fascicle we follow', w: [21, 7, 'l'], q: [8, 18], hot: 1 },
      { id: 'tibial.fascicleA.coat', t: 'Collagen coat, drawn back', w: [3, 38, 'l'], q: [8, 40] }, { id: 'tibial.fascicleA.perineurium', t: 'Perineurium: flat cell layers', w: [3, 56, 'l'], q: [90, 44] },
      { id: 'tibial.fascicleA.inside', t: 'Inside: endoneurium (covered later)', w: [3, 80, 'l'], q: [92, 60] }]
};
export const KEY = [
  ['sheath', 'Shared paraneural sheath (circumneurium)', 'Thin, multilayered collagen sheath around both components.', [1, 2, 3, 4], ''],
  ['fatout', 'Fat outside the sheath', 'Fat between the surrounding muscle and the shared sheath.', [1, 4], ''],
  ['fatin', 'Fat inside the sheath', 'Fat between the sheath and each component’s epineurium.', [1, 4], ''],
  ['epi', 'Epineurium, tibial and common fibular', 'Each component’s own collagen outer coat.', [1, 7, 11], ''],
  ['inter', 'Interfascicular tissue and fat', 'Collagen, fat and vessels between the fascicles.', [1, 8, 10, 11], ''],
  ['coat', 'Collagen coat of a fascicle', 'Collagen layer on each fascicle, joined to the perineurium with no fat between.', [1], ''],
  ['peri', 'Perineurium', 'Concentric flat cell layers with basement membranes and tight junctions.', [11], ''],
  ['endo', 'Endoneurium (pointer only)', 'The tissue inside the fascicle that holds axons and Schwann cells. Covered later.', [11], ''],
  ['ves', 'Vessels', 'Coiled vessels in the epineurium, with feeders running inwards.', [12, 13], ''],
  ['con', 'Number, size and branching of the fascicles drawn', 'Unequal bundles that take a wavy course and interconnect. The number drawn is illustrative.', [1, 8, 10], 'Constructed from published anatomy'],
  ['con', 'Number of perineurial layers drawn', 'One to about fifteen by fascicle size in the source. Nine are drawn on the fascicle we follow.', [11], 'Constructed from published anatomy'],
  ['con', 'Septum between the two components', 'Drawn as a thin collagen sheet in the fat between them.', [7], 'Constructed from published anatomy'],
  ['loc', 'Limb in step 1', 'Adult geometry from Z-Anatomy (CC BY-SA 4.0), built on BodyParts3D (CC BY-SA 2.1 Japan), cropped by height only.', [], 'Sourced model']
];
export const QUIZ = { q: 'Which layer surrounds a single fascicle?', opts: [
  ['epi', 'Epineurium', 'Not the best answer. The epineurium wraps the whole nerve and runs between the fascicles, but it is not the fascicle’s own wrap. Its collagen gives strength; the main diffusion barrier is the perineurium. Every fascicle still inside that boundary is now lit.', [11]],
  ['peri', 'Perineurium', 'Correct. Concentric layers of flat cells, joined by tight junctions, wrap each fascicle. It is the main diffusion barrier. Exactly one bundle is now outlined.', [11]],
  ['endo', 'Endoneurium', 'Not correct. The endoneurium lies inside the fascicle. It is the tissue around the axons and their Schwann cells. The inside of the bundle is now tinted.', [11]]] };
const TERMS = 'Neurosurgical texts called this layer around nerves the gliding apparatus, and in 2012 Andersen and colleagues named the popliteal layer the paraneural sheath to keep it apart from the epineurium. In 2014 Boezaart argued that “para-” means beside, so “circumneural” fits a layer that goes around the nerve. McLeod, Reina and colleagues now use “circumneurium”, and older papers call the same layer the common epineural sheath.';
const cite = refs => refs.map(n => `<a class="cite" href="#ref-${n}">${n}</a>`).join('');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ------------------------------------------------ 2D painter (also paints the cut faces of the 3D view) ------------------------------------------------ */
let tiles = null;
export const getTiles = () => tiles || (tiles = makeTiles());
function makeTiles() {
  const fatTile = tint => { const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = cell2(i / N * 56, j / N * 56, 11, 56, 56), b = cell2(i / N * 10, j / N * 10, 23, 10, 10), e = a.d2 - a.d1, l = b.d2 - b.d1, o = (j * N + i) * 4;
      let r = tint[0] + 16 * (a.id - 0.5) + 12 * (b.id - 0.5) + 9 * (1 - a.d1 * 1.5), g = tint[1] + 18 * (a.id - 0.5) + 14 * (b.id - 0.5) + 9 * (1 - a.d1 * 1.5), bl = tint[2] + 22 * (a.id - 0.5) + 6 * (1 - a.d1 * 1.5);
      if (e < 0.11) { const t = (1 - e / 0.11) * 0.62; r += (250 - r) * t; g += (238 - g) * t; bl += (198 - bl) * t; }
      if (l < 0.075) { const t = 1 - l / 0.075; r += (233 - r) * t; g += (222 - g) * t; bl += (212 - bl) * t; }
      d[o] = r; d[o + 1] = g; d[o + 2] = bl; d[o + 3] = 255; }
    x.putImageData(im, 0, 0); return c; };
  const fibre = (() => { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#E7D6B4'; x.fillRect(0, 0, N, N); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const dot = (cx, cy, r, big) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { x.beginPath(); x.arc(cx + ox, cy + oy, r, 0, TAU); if (big) { x.fillStyle = '#F6ECD6'; x.fill(); x.lineWidth = Math.max(1.1, r * 0.42); x.strokeStyle = '#A98F6C'; x.stroke(); } else { x.fillStyle = '#C6AF89'; x.fill(); } } };
    for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) { const cx = (i + 0.2 + 0.6 * rnd()) * N / 18, cy = (j + 0.2 + 0.6 * rnd()) * N / 18, r = 2.6 + 3.4 * rnd() * rnd(); dot(cx, cy, r, true); if (rnd() < 0.8) dot(cx + (rnd() - 0.5) * 14, cy + (rnd() - 0.5) * 14, 1.1, false); }
    return c; })();
  return { fatIn: fatTile(COL.fat), fatPara: fatTile(COL.fatPara), fibre };
}
const ptsPath = (ctx, pts, X, Y) => { ctx.moveTo(X(pts[0]), Y(pts[1])); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(X(pts[i]), Y(pts[i + 1])); ctx.closePath(); };
const scaled = (pts, c, f) => { const o = new Float32Array(pts.length); for (let i = 0; i < pts.length; i += 2) { o[i] = c[0] + (pts[i] - c[0]) * f; o[i + 1] = c[1] + (pts[i + 1] - c[1]) * f; } return o; };
const centroid = pts => { let x = 0, y = 0; for (let i = 0; i < pts.length; i += 2) { x += pts[i]; y += pts[i + 1]; } return [x / (pts.length / 2), y / (pts.length / 2)]; };
export const WALL = 0.24;   /* drawn wall of a fascicle as a share of its radius when magnified: thicker than life, said so on the figure */
/* V = { k: pixels per unit, ox, oy }: screen x = ox + u*k (lateral to the right), y = oy - v*k (posterior, the skin side, up).
   o.layers switches layers (0..1 alpha), o.hl lists highlights, o.skipFasc / o.onlyFasc / o.clear serve the 3D cut faces. */
export function paintSection(ctx, sec, V, o = {}) {
  const T = tiles || (tiles = makeTiles()), L = Object.assign({ outside: 1, sheath: 1, paraFat: 1, fibular: 1, tibialEpi: 1, tibialIn: 1 }, o.layers), k = V.k, X = u => V.ox + u * k, Y = v => V.oy - v * k;
  const pat = (tile, per) => { const p = ctx.createPattern(tile, 'repeat'); p.setTransform(new DOMMatrix([k / per, 0, 0, k / per, V.ox, V.oy])); return p; };
  const path = (...rings) => { ctx.beginPath(); for (const r of rings) ptsPath(ctx, r, X, Y); };
  const G = centroid(sec.sheath.outer), isA = f => f.alias === 'tibial.fascicleA', match = (f, id) => id && (f.id === id || f.alias === id);
  ctx.save(); ctx.lineJoin = 'round';
  if (L.outside) { /* muscle edges and the fat between muscle and sheath (dim: context only) */
    for (const sg of [-1, 1]) { ctx.globalAlpha = 0.5 * L.outside; ctx.beginPath(); ctx.arc(X(G[0] + sg * 21.6), Y(G[1] - 1.2), 11.3 * k, 0, TAU); ctx.fillStyle = COL.muscle; ctx.fill(); ctx.globalAlpha = 0.55 * L.outside; ctx.lineWidth = Math.max(1.2, 0.09 * k); ctx.strokeStyle = '#DCCFC2'; ctx.stroke(); }
    for (const [f, a] of [[1.3, 0.1], [1.2, 0.14], [1.1, 0.2]]) { ctx.globalAlpha = a * L.outside; path(scaled(sec.sheath.outer, G, f), sec.sheath.outer); ctx.fillStyle = pat(T.fatPara, 100); ctx.fill('evenodd'); }
  }
  if (L.paraFat) { ctx.globalAlpha = L.paraFat; path(sec.sheath.inner, sec.comps.tibial.outer, sec.comps.fibular.outer); ctx.fillStyle = pat(T.fatPara, 100); ctx.fill('evenodd');
    /* thin collagen strand between the two components (constructed) */
    const a = sec.comps.tibial.c, b = sec.comps.fibular.c, to = sec.comps.tibial.outer, fo = sec.comps.fibular.outer; let pa = null, pb = null, da = -1e9, db = -1e9; const dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy);
    for (let i = 0; i < to.length; i += 2) { const d = (to[i] - a[0]) * dx + (to[i + 1] - a[1]) * dy; if (d > da) { da = d; pa = [to[i], to[i + 1]]; } } for (let i = 0; i < fo.length; i += 2) { const d = -((fo[i] - b[0]) * dx + (fo[i + 1] - b[1]) * dy); if (d > db) { db = d; pb = [fo[i], fo[i + 1]]; } }
    const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2, nx = -dy / dl, ny = dx / dl; ctx.save(); path(sec.sheath.inner); ctx.clip(); ctx.beginPath();
    for (let t = -9; t <= 9; t += 0.25) { const w = 0.07 * Math.sin(t * 2.3), px = mx + nx * t + dx / dl * w, py = my + ny * t + dy / dl * w; t === -9 ? ctx.moveTo(X(px), Y(py)) : ctx.lineTo(X(px), Y(py)); }
    ctx.globalAlpha = 0.6 * L.paraFat; ctx.lineWidth = Math.max(1, 0.05 * k); ctx.strokeStyle = '#EFE8DE'; ctx.stroke(); ctx.restore(); }
  if (L.sheath) { ctx.globalAlpha = L.sheath; path(sec.sheath.outer); ctx.lineWidth = Math.max(1.6, M.tS * k * 1.4); ctx.strokeStyle = COL.sheath; ctx.stroke(); path(sec.sheath.inner); ctx.lineWidth = Math.max(0.7, 0.03 * k); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke();
    for (const v of sec.vessels) if (v.kind === 'para') vessel(v); }
  function vessel(v) { const r = Math.max(1.2, v.r * k); ctx.beginPath(); ctx.arc(X(v.u), Y(v.v), r, 0, TAU); ctx.fillStyle = v.type === 'artery' ? COL.art : COL.vein; ctx.fill(); ctx.beginPath(); ctx.arc(X(v.u), Y(v.v), r * (v.type === 'artery' ? 0.45 : 0.62), 0, TAU); ctx.fillStyle = v.type === 'artery' ? COL.artL : COL.veinL; ctx.fill(); }
  for (const id of ['fibular', 'tibial']) { const C = sec.comps[id], aE = id === 'tibial' ? L.tibialEpi : L.fibular, aI = id === 'tibial' ? L.tibialIn : L.fibular;
    if (aI) { ctx.globalAlpha = aI; path(o.useBed && C.bed ? C.bed : C.inner); ctx.fillStyle = pat(T.fatIn, 100); ctx.fill(); }
    if (aE) { ctx.globalAlpha = aE; path(C.outer, C.inner); const g = ctx.createRadialGradient(X(C.c[0]), Y(C.c[1]), 0, X(C.c[0]), Y(C.c[1]), 4.6 * k); g.addColorStop(0, '#B9B1A6'); g.addColorStop(1, '#D6D0C7'); ctx.fillStyle = g; ctx.fill('evenodd');
      for (let q = 1; q <= 3; q++) { ctx.beginPath(); for (let i = 0; i < C.outer.length; i += 2) { const f = q / 4 + 0.07 * Math.sin(i * 0.9 + q * 2.1), px = C.inner[i] + (C.outer[i] - C.inner[i]) * f, py = C.inner[i + 1] + (C.outer[i + 1] - C.inner[i + 1]) * f; i ? ctx.lineTo(X(px), Y(py)) : ctx.moveTo(X(px), Y(py)); } ctx.closePath(); ctx.lineWidth = Math.max(0.6, 0.022 * k); ctx.strokeStyle = q % 2 ? 'rgba(255,255,255,.55)' : 'rgba(120,108,96,.5)'; ctx.stroke(); }
      path(C.outer); ctx.lineWidth = Math.max(0.8, 0.03 * k); ctx.strokeStyle = 'rgba(245,241,234,.9)'; ctx.stroke();
      for (const v of sec.vessels) if (v.kind === 'epi' && v.comp === id) vessel(v); }
    if (!aI) continue; ctx.globalAlpha = aI;
    const F = sec.fasc.filter(f => f.comp === id && !(o.skipFasc && match(f, o.skipFasc)) && !(o.onlyFasc && !match(f, o.onlyFasc)));
    if (!o.onlyFasc) { for (const f of F) { path(f.pts); ctx.lineWidth = Math.max(1.6, 0.1 * k); ctx.strokeStyle = 'rgba(241,233,221,.8)'; ctx.stroke(); } for (const v of sec.vessels) if ((v.kind === 'inter' || v.kind === 'sub') && v.comp === id) vessel(v); }
    for (const f of F.slice().sort((p, q) => (p.branch ? -1 : 0) - (q.branch ? -1 : 0))) { const c = f.c;
      path(f.pts); ctx.fillStyle = pat(T.fibre, 400); ctx.fill(); const g = ctx.createRadialGradient(X(c[0]), Y(c[1]), f.R * k * 0.3, X(c[0]), Y(c[1]), f.R * k * 1.15); g.addColorStop(0, 'rgba(120,90,60,0)'); g.addColorStop(1, 'rgba(110,80,52,.3)'); ctx.fillStyle = g; ctx.fill();
      if (k * f.R < 26) { path(f.pts); ctx.lineWidth = Math.max(1, 0.045 * k); ctx.strokeStyle = COL.peri; ctx.stroke(); }
      else { const w = WALL, n = f.nLam; path(f.pts, scaled(f.pts, c, 1 - 0.34 * w)); ctx.fillStyle = '#F0E7D8'; ctx.fill('evenodd'); path(scaled(f.pts, c, 1 - 0.34 * w), scaled(f.pts, c, 1 - w)); ctx.fillStyle = '#DCC6A4'; ctx.fill('evenodd');
        for (let i = 0; i < n; i++) { path(scaled(f.pts, c, 1 - w * (0.34 + 0.66 * (i + 0.5) / n))); ctx.lineWidth = Math.max(0.8, 0.66 * w * f.R * k / n * 0.5); ctx.strokeStyle = COL.peri; ctx.stroke(); }
        path(f.pts); ctx.lineWidth = Math.max(0.8, 0.012 * k); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); } }
  }
  ctx.globalAlpha = 1;
  if (o.clear) { ctx.globalCompositeOperation = 'destination-out'; for (const c of o.clear) { if (c === 'comps') path(sec.comps.tibial.outer, sec.comps.fibular.outer); else if (c === 'tibialInner') path(sec.comps.tibial.inner); else { const f = sec.fasc.find(q => match(q, c)); if (!f) continue; path(f.pts); } ctx.fillStyle = '#000'; ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
  for (const h of o.hl || []) { ctx.lineWidth = h.w || 2.2; ctx.strokeStyle = COL.cyan; ctx.setLineDash(h.dash || []);
    if (h.t === 'sheath') { path(sec.sheath.outer); ctx.stroke(); } else if (h.t === 'epi') { path(sec.comps[h.id].outer); ctx.stroke(); }
    else if (h.t === 'allTib') { for (const f of sec.fasc) if (f.comp === 'tibial') { path(f.pts); ctx.fillStyle = 'rgba(255,244,200,.32)'; ctx.fill(); } path(sec.comps.tibial.outer); ctx.stroke(); }
    else { const f = sec.fasc.find(q => match(q, h.id)); if (f) { if (h.t === 'endo') { path(scaled(f.pts, f.c, 1 - WALL)); ctx.fillStyle = 'rgba(63,224,240,.34)'; ctx.fill(); } else { path(f.pts); ctx.stroke(); } } }
    ctx.setLineDash([]); }
  ctx.restore();
}
/* the wall of a fascicle, magnified further: a schematic strip from outside (top) to inside (bottom) */
function paintLens(ctx, cx, cy, r, n) {
  const T = tiles || (tiles = makeTiles()); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); ctx.fillStyle = '#0B1020'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  const top = cy - r, H = 2 * r, yFat = top + H * 0.16, yCoat = top + H * 0.34, yEnd = top + H * 0.74; let p = ctx.createPattern(T.fatIn, 'repeat'); p.setTransform(new DOMMatrix([2.4, 0, 0, 2.4, cx, cy])); ctx.fillStyle = p; ctx.fillRect(cx - r, top, 2 * r, yFat - top);
  ctx.fillStyle = '#EFE6D6'; ctx.fillRect(cx - r, yFat, 2 * r, yCoat - yFat); ctx.strokeStyle = 'rgba(150,135,118,.7)'; ctx.lineWidth = 1; for (let q = 0; q < 6; q++) { ctx.beginPath(); for (let x = -r; x <= r; x += 4) { const y = yFat + (q + 0.5) * (yCoat - yFat) / 6 + 1.6 * Math.sin(x * 0.11 + q * 1.7); x === -r ? ctx.moveTo(cx + x, y) : ctx.lineTo(cx + x, y); } ctx.stroke(); }
  ctx.fillStyle = '#E3CFAE'; ctx.fillRect(cx - r, yCoat, 2 * r, yEnd - yCoat); const band = (yEnd - yCoat) / n;
  for (let i = 0; i < n; i++) { const y = yCoat + (i + 0.5) * band; ctx.fillStyle = COL.peri; ctx.fillRect(cx - r, y - band * 0.27, 2 * r, band * 0.54); ctx.fillStyle = '#3F2D22'; const nx = cx - r + ((i * 97) % 100) / 100 * 2 * r; ctx.beginPath(); ctx.ellipse(nx, y, band * 1.1, band * 0.33, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,248,235,.55)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(cx - r, y - band * 0.36); ctx.lineTo(cx + r, y - band * 0.36); ctx.moveTo(cx - r, y + band * 0.36); ctx.lineTo(cx + r, y + band * 0.36); ctx.stroke(); }
  p = ctx.createPattern(T.fibre, 'repeat'); p.setTransform(new DOMMatrix([1.5, 0, 0, 1.5, cx, cy])); ctx.fillStyle = p; ctx.fillRect(cx - r, yEnd, 2 * r, top + H - yEnd); ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = COL.cyan; ctx.stroke();
}

/* ------------------------------------------------ styles ------------------------------------------------ */
const CSS = `.nf{--nf-ink:#E9EEF8;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);grid-template-rows:auto auto auto auto auto 1fr;grid-template-areas:"head head" "stage side" "leg side" "steps side" "acts side" "info side" "d1 d1" "d2 d2" "d3 d3";background:#0B1020;color:var(--nf-ink);border-radius:14px;overflow:hidden;font:14px/1.5 ${FONT};box-shadow:0 18px 50px rgba(0,0,0,.45);max-width:100%;text-align:left}
.nf *{box-sizing:border-box}.nf a.cite{font-size:.7em;font-weight:700;vertical-align:.4em;text-decoration:none;background:#F6B92B;color:#1A1400;padding:1px 6px;margin-left:3px;border-radius:999px}
.nf-head{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;padding:12px 14px 8px}.nf-head h3{margin:0;font:800 17px/1.2 ${FONT};color:#fff}.nf-head p{margin:0;color:#C9D3E6;font-size:13.5px}
.nf-tag{display:inline-block;font:700 10px/1 ${MONO};text-transform:uppercase;letter-spacing:.05em;padding:4px 7px;border-radius:999px;background:#F4B63F;color:#2A1A00;white-space:nowrap}
.nf-head{grid-area:head;border-bottom:1px solid rgba(255,255,255,.08)}.nf-side{grid-area:side}.nf-leg{grid-area:leg}.nf-bar.steps{grid-area:steps}.nf-bar.acts{grid-area:acts}.nf-info{grid-area:info}.nf-terms{grid-area:d1}.nf-keyd{grid-area:d2}.nf-txt{grid-area:d3}
.nf-stage{grid-area:stage;position:relative;aspect-ratio:3/2;background:radial-gradient(ellipse at 50% 42%,#18223F,#0B1020 72%);overflow:hidden;outline:none;touch-action:pan-y}
.nf-stage:focus-visible,.nf button:focus-visible,.nf input:focus-visible,.nf summary:focus-visible{outline:2px solid ${COL.cyan};outline-offset:2px}
.nf-stage img.nf-poster,.nf-stage canvas.nf-gl{position:absolute;inset:0;width:100%;height:100%;display:block}.nf-stage img.nf-poster{object-fit:cover}.nf-stage canvas.nf-gl{touch-action:pan-y;cursor:grab}
.nf-stage svg.nf-lead{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.nf-stage svg.nf-lead line{stroke:rgba(233,238,248,.72);stroke-width:1.2}.nf-stage svg.nf-lead circle{fill:#fff;stroke:#0B1020;stroke-width:1}
.nf-lab{position:absolute;transform:translateY(-50%);max-width:34%;font:700 12.5px/1.2 ${FONT};color:#fff;background:rgba(8,14,30,.88);border:0;border-left:3px solid #F6B92B;border-radius:6px;padding:5px 8px;text-align:left;cursor:pointer;user-select:text}
.nf-lab.r{border-left:0;border-right:3px solid #F6B92B;text-align:right}.nf-lab.hot{border-color:${COL.cyan}}.nf-lab[aria-pressed=true]{background:#fff;color:#0B1020}
.nf-pin{position:absolute;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;border:1.5px solid #F6B92B;background:rgba(8,14,30,.92);color:#fff;font:700 12px/1 ${MONO};padding:0;cursor:pointer}.nf-pin.hot{border-color:${COL.cyan}}.nf-pin[aria-pressed=true]{background:#fff;color:#0B1020}
.nf-cap{position:absolute;left:8px;bottom:6px;margin:0;font:600 11px/1.25 ${MONO};color:#DCE4F5;background:rgba(8,14,30,.82);padding:4px 8px;border-radius:6px;pointer-events:none}
.nf-mag{position:absolute;right:8px;top:8px;font:700 10.5px/1.2 ${MONO};text-transform:uppercase;letter-spacing:.04em;background:${COL.cyan};color:#04222A;padding:4px 8px;border-radius:999px;pointer-events:none}
.nf-orient{position:absolute;right:8px;bottom:8px;width:92px;height:92px;pointer-events:none}.nf-orient svg{display:block;width:100%;height:100%}.nf-orient text{font:700 9.5px ${MONO};fill:#DCE4F5}.nf-orient line{stroke:#DCE4F5;stroke-width:1.3}
.nf-loc{position:absolute;left:8px;top:8px;width:15%;min-width:64px;border:1px solid rgba(255,255,255,.28);border-radius:8px;overflow:hidden;background:#0B1020;pointer-events:none}.nf-loc img{display:block;width:100%}.nf-loc i{position:absolute;width:13px;height:13px;margin:-6.5px;border:2px solid ${COL.cyan};border-radius:50%}
.nf-loc b{display:block;font:600 9px/1.2 ${MONO};color:#DCE4F5;padding:3px 5px;background:rgba(8,14,30,.9)}
.nf-zoom{display:inline-flex;gap:6px}.nf-zoom button{min-width:38px;padding:7px 0}
.nf-hint{font-size:11.5px;color:#AEB9D0}
.nf-dissolve{position:absolute;inset:0;background:#0B1020;opacity:0;pointer-events:none}
.nf-side{border-left:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;min-width:0}
.nf-sec{position:relative;aspect-ratio:1/1;background:#070B16}.nf-sec canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.nf-sec svg{position:absolute;inset:0;width:100%;height:100%}
.nf-sec svg path{fill:transparent;stroke:none;cursor:pointer;pointer-events:all;outline:none}.nf-sec svg path:focus-visible{stroke:${COL.cyan};stroke-width:2.5}.nf-sec svg line{stroke:rgba(233,238,248,.72);stroke-width:1.1;pointer-events:none}
.nf-sec .o{position:absolute;font:700 9.5px/1 ${MONO};color:#AEB9D0;text-transform:uppercase;letter-spacing:.04em;pointer-events:none}
.nf-secnote{margin:0;padding:6px 10px;font-size:11.5px;color:#AEB9D0;border-top:1px solid rgba(255,255,255,.08)}
.nf-secleg{margin:0;padding:4px 10px 8px 30px;font-size:12.5px;color:#DCE4F5}.nf-secleg li{margin:2px 0}
.nf-ctl{padding:8px 10px;display:grid;gap:6px;border-top:1px solid rgba(255,255,255,.08)}.nf-ctl label{display:grid;grid-template-columns:1fr;gap:2px;font-size:12px;font-weight:600;color:#DCE4F5}.nf-ctl input[type=range]{width:100%;accent-color:#F6B92B;min-height:24px}
.nf-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:9px 12px;border-top:1px solid rgba(255,255,255,.08);background:#0E1529}
.nf-steps{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 auto}
.nf button.nf-b{background:rgba(255,255,255,.08);color:var(--nf-ink);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:7px 12px;font:600 12.5px/1.1 ${FONT};cursor:pointer;min-height:36px}
.nf button.nf-b[aria-pressed=true],.nf button.nf-b[aria-current=step]{background:#fff;color:#0B1020;border-color:#fff}.nf button.nf-b.go{background:#F6B92B;border-color:#F6B92B;color:#1A1400;font-weight:800}.nf button.nf-b:disabled{opacity:.4;cursor:default}
.nf button.nf-b b{font:700 11px ${MONO};margin-right:5px;opacity:.75}
.nf-info{padding:12px 14px 14px;display:grid;gap:8px;align-content:start}.nf-info h4{margin:0;font:800 15px/1.25 ${FONT};color:#fff}.nf-info p{margin:0;font-size:13.5px;color:#DCE4F5}.nf-info p.n{color:#AEB9D0;font-size:12.5px}
.nf-quiz{border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:10px 12px;display:grid;gap:8px;background:rgba(255,255,255,.04)}.nf-quiz div{display:flex;flex-wrap:wrap;gap:6px}
.nf details{border-top:1px solid rgba(255,255,255,.08);padding:8px 14px}.nf details summary{cursor:pointer;font-weight:700;font-size:13px;color:#fff}.nf details p{font-size:13px;color:#DCE4F5;margin:8px 0 0}
.nf-key{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}.nf-key li{display:grid;grid-template-columns:22px 1fr;gap:8px;font-size:12.5px;color:#DCE4F5}.nf-key b{color:#fff}.nf-key em{font-style:normal;font:600 10px ${MONO};text-transform:uppercase;color:#F4B63F}
.nf-sw{width:20px;height:14px;border-radius:3px;margin-top:2px;border:1px solid rgba(255,255,255,.3)}
.nf-sw.sheath{background:repeating-linear-gradient(135deg,#C9D2DE 0 2px,#8E98A8 2px 3.2px)}.nf-sw.fatout{background:radial-gradient(circle at 30% 40%,#F0D48A 0 3px,#B79D55 3.4px)}.nf-sw.fatin{background:radial-gradient(circle at 60% 50%,#ECC668 0 3.4px,#C9A14A 3.8px)}
.nf-sw.epi{background:repeating-linear-gradient(90deg,#CFC8BE 0 2.4px,#A89F93 2.4px 3.4px)}.nf-sw.inter{background:linear-gradient(135deg,#ECC668 50%,#EFE8DE 50%)}.nf-sw.coat{background:#F0E7D8}.nf-sw.peri{background:repeating-linear-gradient(0deg,#6F5442 0 1.6px,#DCC6A4 1.6px 3.2px)}
.nf-sw.endo{background:radial-gradient(circle,#F6ECD6 0 2px,#A98F6C 2.4px 3.4px,#E7D6B4 3.6px)}.nf-sw.ves{background:linear-gradient(90deg,#B5524C 50%,#6377B5 50%)}.nf-sw.con{background:none;border-style:dashed}.nf-sw.loc{background:#8C5A52}
.nf [hidden]{display:none!important}
.nf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.nf.narrow{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-template-areas:"head" "stage" "leg" "info" "side" "steps" "acts" "d1" "d2" "d3"}.nf.narrow .nf-stage{aspect-ratio:1/1}.nf.narrow .nf-side{border-left:0;border-top:1px solid rgba(255,255,255,.08)}.nf.narrow .nf-sec{aspect-ratio:4/3}
.nf.narrow .nf-bar.steps{position:sticky;bottom:0;z-index:3;box-shadow:0 -8px 18px rgba(0,0,0,.4)}.nf.narrow .nf-loc{top:auto;bottom:24px;left:6px;width:20%}.nf.narrow .nf-orient{left:calc(20% + 12px);right:auto;bottom:24px;width:60px;height:60px}.nf.narrow .nf-cap{left:0;right:0;bottom:0;border-radius:0;text-align:center;font-size:10px;padding:3px 4px}.nf.narrow[data-step="1"] .nf-orient{left:6px}
.nf-leg{margin:0;padding:6px 12px 8px 34px;font-size:13px;color:#DCE4F5;border-top:1px solid rgba(255,255,255,.08)}.nf-leg li{margin:2px 0}
@media (prefers-reduced-motion:reduce){.nf *{transition:none!important;animation:none!important}}`;

/* ------------------------------------------------ the figure ------------------------------------------------ */
export function mountNerveFigure(host, opts = {}) {
  if (!document.getElementById('nf-css')) { const st = document.createElement('style'); st.id = 'nf-css'; st.textContent = CSS; document.head.appendChild(st); }
  const reduced = () => !!opts.reduced || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const S = { step: opts.step || 1, labels: opts.labels !== false, sel: null, hot: null, secS: STEPS[(opts.step || 1) - 1].sec, tilt: 0, quiz: null, mode: 'poster', playing: false, narrow: false, stills: null, api: null, view: null };
  host.classList.add('nf'); host.innerHTML = `
<div class="nf-head"><h3>Microanatomy of the nerve</h3><p>${esc(QUIZ.q)}</p><span class="nf-tag">Draft awaiting review</span></div>
<div class="nf-stage" tabindex="0" role="group" aria-label="Nerve cutaway. The sciatic nerve is used as the example. Use the step buttons below to change the view.">
  <img class="nf-poster" alt="" decoding="async"><svg class="nf-lead" aria-hidden="true"></svg><div class="nf-labs"></div>
  <div class="nf-loc" hidden><img alt="" loading="lazy"><i></i><b>Right knee from behind</b></div><span class="nf-mag" hidden></span>
  <div class="nf-orient" hidden><svg viewBox="-46 -46 92 92" aria-hidden="true"></svg></div>
  <div class="nf-dissolve"></div>
  <p class="nf-cap">Illustrative cutaway &middot; layers separated for teaching</p>
 </div>
 <div class="nf-side">
  <div class="nf-sec"><canvas aria-hidden="true"></canvas><svg role="group" aria-label="Transverse section. Each bundle can be selected."></svg><div class="nf-pins"></div>
   <span class="o" style="left:50%;top:5px;transform:translateX(-50%)">Posterior &middot; skin side</span><span class="o" style="left:50%;bottom:5px;transform:translateX(-50%)">Anterior</span><span class="o" style="left:6px;bottom:5px">&larr; Medial</span><span class="o" style="right:6px;bottom:5px">Lateral &rarr;</span></div>
  <p class="nf-secnote"><b>Transverse section.</b> Right limb, seen from the distal end, looking towards the hip. <span class="nf-secmag"></span></p>
  <ol class="nf-secleg"></ol>
  <div class="nf-ctl"><label><span>Move the section plane along the nerve</span><input type="range" class="nf-s" min="${LV.secMin}" max="${LV.secMax}" step="0.25"></label><label><span>Tilt the cut (oblique slice): <span class="nf-tv">0</span>&deg;</span><input type="range" class="nf-t" min="0" max="25" step="1" value="0"></label></div>
 </div>
<ol class="nf-leg" hidden></ol>
<div class="nf-bar steps"><button class="nf-b" data-go="-1" aria-label="Previous step">&larr; Back</button><div class="nf-steps" role="group" aria-label="Steps">${STEPS.map(s => `<button class="nf-b" data-step="${s.n}"><b>${s.n}</b>${esc(s.short)}</button>`).join('')}</div><button class="nf-b go" data-go="1">Reveal the layers</button></div>
<div class="nf-bar acts"><button class="nf-b" data-act="tour" aria-pressed="false">&#9654; Play guided tour (about 20 s)</button><button class="nf-b" data-act="rev" hidden>Reverse</button><button class="nf-b" data-act="3d" aria-pressed="false">Explore in 3D</button><button class="nf-b" data-act="labels" aria-pressed="true">Labels</button><button class="nf-b" data-act="plane" aria-pressed="false" hidden>Section plane</button><span class="nf-zoom" hidden><button class="nf-b" data-z="1" aria-label="Zoom in">+</button><button class="nf-b" data-z="-1" aria-label="Zoom out">&minus;</button></span><button class="nf-b" data-act="reset">Reset view</button><span class="nf-hint" hidden>Drag to turn. Arrow keys also turn. + and &minus; zoom.</span></div>
<div class="nf-info" aria-live="polite"></div>
<details class="nf-terms"><summary>Why this layer has several names</summary><p>${esc(TERMS)} ${cite([1, 2, 3, 5])}</p></details>
<details class="nf-keyd"><summary>Layer key and sources</summary><ul class="nf-key">${KEY.map(k => `<li><span class="nf-sw ${k[0]}"></span><span><b>${esc(k[1])}.</b> ${esc(k[2])} ${cite(k[3])}${k[4] ? ` <em>${esc(k[4])}</em>` : ''}</span></li>`).join('')}</ul>
<p class="n">Every layer is drawn from the published descriptions cited. Nothing here is measured from a specimen, and no dimension is to scale. No needle is shown, and the figure marks no place as free of risk.</p></details>
<details class="nf-txt"><summary>Text description of this view</summary><p></p></details>`;
  const $ = q => host.querySelector(q), stage = $('.nf-stage'), poster = $('.nf-poster'), lead = $('.nf-lead'), labs = $('.nf-labs'), info = $('.nf-info'), secBox = $('.nf-sec'), cv = $('.nf-sec canvas'), svg = $('.nf-sec svg'), pins = $('.nf-pins'), leg = $('.nf-leg'), secLeg = $('.nf-secleg');
  const sIn = $('.nf-s'), tIn = $('.nf-t'), loc = $('.nf-loc'), mag = $('.nf-mag'), orient = $('.nf-orient');
  const still = n => `${MEDIA}fnd01-step${n}-${S.narrow ? 'q' : 'w'}.jpg?v=${VER}`;

  /* ---- stage labels (poster and 3D share this) ---- */
  let labEls = [];
  function buildLabels() {
    labs.innerHTML = ''; labEls = []; const list = LABELS[S.step]; leg.hidden = !(S.narrow && S.labels); leg.innerHTML = '';
    list.forEach((L, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = L.id; b.setAttribute('aria-pressed', S.hot === L.id ? 'true' : 'false');
      if (S.narrow) { b.className = 'nf-pin' + (L.hot ? ' hot' : ''); b.textContent = i + 1; b.setAttribute('aria-label', L.t); b.style.left = L.q[0] + '%'; b.style.top = L.q[1] + '%'; const li = document.createElement('li'); li.textContent = L.t; leg.appendChild(li); }
      else { const right = L.w[2] !== 'l'; b.className = 'nf-lab' + (right ? ' r' : '') + (L.hot ? ' hot' : ''); b.textContent = L.t; if (right) b.style.right = Math.max(1.5, 100 - L.w[0] - 28) + '%'; else b.style.left = L.w[0] + '%'; b.style.top = L.w[1] + '%'; }
      b.addEventListener('click', () => { S.hot = S.hot === L.id ? null : L.id; S.api && S.api.setHot(S.hot); buildLabels(); paint(); }); labs.appendChild(b); labEls.push({ L, b }); });
    labs.hidden = lead.hidden = !S.labels; placeLeaders();
  }
  /* leaders run from each label to its anchor: anchors come from the 3D view when it is on, else from the still's record */
  function anchors() { if (S.mode === '3d' && S.api) return S.api.anchors(); const st = S.stills && S.stills[S.narrow ? 'q' : 'w']; return (st && st[S.step] && st[S.step].anchors) || {}; }
  function placeLeaders() {
    if (!S.labels) return; const A = anchors(), W = stage.clientWidth, H = stage.clientHeight, sr = stage.getBoundingClientRect(); let h = '';
    for (const { L, b } of labEls) { const a = A[L.id]; if (!a || a[2] === 0) { b.style.opacity = S.mode === '3d' ? 0.35 : 1; continue; } b.style.opacity = 1; const r = b.getBoundingClientRect(), ax = a[0] * W, ay = a[1] * H, bx = Math.min(Math.max(ax, r.left - sr.left), r.right - sr.left), by = Math.min(Math.max(ay, r.top - sr.top), r.bottom - sr.top);
      h += `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.6"/>`; }
    lead.setAttribute('viewBox', `0 0 ${W} ${H}`); lead.innerHTML = h;
  }
  function orientDraw(o) { /* o: { prox:[x,y], lat:[x,y], post:[x,y] } screen directions, y down */
    if (!o) { orient.hidden = true; return; } orient.hidden = false; const mx = Math.max(Math.hypot(o.prox[0], o.prox[1]), Math.hypot(o.lat[0], o.lat[1])) || 1;
    const ax = (v, a, b) => { const n = Math.hypot(v[0], v[1]) || 1, L = 25 * n / mx; if (L < 8) return ''; const x = v[0] / n, y = v[1] / n, f = n => n.toFixed(1); return `<line x1="${f(-x * L)}" y1="${f(-y * L)}" x2="${f(x * L)}" y2="${f(y * L)}"/><text x="${f(x * (L + 11))}" y="${f(y * (L + 11) + 3)}" text-anchor="middle">${a}</text><text x="${f(-x * (L + 11))}" y="${f(-y * (L + 11) + 3)}" text-anchor="middle">${b}</text>`; };
    orient.firstElementChild.innerHTML = `<circle r="44" fill="rgba(8,14,30,.72)"/>` + ax(o.prox, 'Prox', 'Dist') + ax(o.lat, 'Lat', 'Med');
  }

  /* ---- transverse section ---- */
  let V = null, Vt = null, vRaf = 0, secNow = null;
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  function targetView(W, H, sec) {
    let pts, pad; if (S.step === 4) { const f = sec.fasc.find(q => q.alias === 'tibial.fascicleA'); pts = f.pts; pad = f.R * 1.35; } else if (S.step === 3) { pts = sec.comps.tibial.outer; pad = 0.9; } else { pts = sec.sheath.outer; pad = 2.1; }
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
    const k = Math.min(W / (x1 - x0 + 2 * pad), H / (y1 - y0 + 2 * pad)); return { k, cu: (x0 + x1) / 2, cv: (y0 + y1) / 2 };
  }
  const SECLAB = {
    1: sec => [['Tibial component: larger, medial', sec.comps.tibial.c], ['Common fibular component: smaller, lateral, nearer the skin', sec.comps.fibular.c], ['Shared paraneural sheath', pt(sec.sheath.outer, 0.3)], ['Muscle on each side, with fat between muscle and sheath', [centroid(sec.sheath.outer)[0] - 10.6, centroid(sec.sheath.outer)[1] - 1]]],
    2: sec => [['Shared paraneural sheath', pt(sec.sheath.outer, 0.22)], ['Fat inside the sheath', mid(pt(sec.sheath.inner, 0.62), pt(sec.comps.tibial.outer, 0.66))], ['Epineurium of the tibial component', mid(pt(sec.comps.tibial.outer, 0.45), pt(sec.comps.tibial.inner, 0.45))], ['Epineurium of the common fibular component', mid(pt(sec.comps.fibular.outer, 0.08), pt(sec.comps.fibular.inner, 0.08))], ['Fat outside the sheath', scaledPt(pt(sec.sheath.outer, 0.8), centroid(sec.sheath.outer), 1.09)]],
    3: sec => { const F = sec.fasc.filter(f => f.comp === 'tibial' && !f.branch), iv = sec.vessels.filter(v => v.kind === 'inter' && v.comp === 'tibial'), f1 = F[Math.floor(F.length * 0.45)], f2 = F[F.length - 3];
      return [['Outer epineurium', mid(pt(sec.comps.tibial.outer, 0.3), pt(sec.comps.tibial.inner, 0.3))], ['A fascicle: one of many, unequal in size', f1.c], ['Rim of a fascicle: collagen coat and perineurium', [f2.pts[0], f2.pts[1]]], ['Vessel between the bundles', [iv[0].u, iv[0].v]], ['Interfascicular tissue and fat', [iv[3].u + iv[3].r + 0.1, iv[3].v]]]; },
    4: sec => { const f = sec.fasc.find(q => q.alias === 'tibial.fascicleA'), at = (a, fr) => { const i = Math.floor(a * f.pts.length / 2) * 2; return [f.c[0] + (f.pts[i] - f.c[0]) * fr, f.c[1] + (f.pts[i + 1] - f.c[1]) * fr]; };
      return [['Collagen coat', at(0.2, 1 - WALL * 0.17)], ['Perineurium: flat cell layers, drawn thicker than life', at(0.42, 1 - WALL * 0.67)], ['Inside the fascicle: endoneurium, with nerve fibres in section', f.c], ['Interfascicular tissue and fat', at(0.68, 1.16)]]; }
  };
  const pt = (pts, a) => { const i = Math.floor(a * pts.length / 2) * 2; return [pts[i], pts[i + 1]]; }, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], scaledPt = (p, c, f) => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f];
  function paint() {
    const W = secBox.clientWidth, H = secBox.clientHeight; if (!W || !H) return; const r = dpr(); if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    const sec = secNow = M.section(S.secS, Math.tan(S.tilt * Math.PI / 180)), tv = targetView(W, H, sec); Vt = tv; if (!V || reduced()) V = { ...tv };
    const ctx = cv.getContext('2d'); ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, W, H); const view = { k: V.k, ox: W / 2 - V.cu * V.k, oy: H / 2 + V.cv * V.k };
    const hl = [], st = S.step, dim = st >= 3 ? 0.42 : 1;
    if (st === 2) hl.push({ t: 'sheath', w: 1.6 }, { t: 'epi', id: 'tibial', w: 1.6 }, { t: 'epi', id: 'fibular', w: 1.6 });
    if (st === 3) { if (S.quiz === 'epi') hl.push({ t: 'allTib' }); else if (S.quiz === 'peri') hl.push({ t: 'fasc', id: 'tibial.fascicleA' }); else if (S.quiz === 'endo') hl.push({ t: 'endo', id: 'tibial.fascicleA' }); else hl.push({ t: 'epi', id: 'tibial', w: 1.6 }); }
    if (st === 4) hl.push({ t: 'fasc', id: 'tibial.fascicleA' });
    if (S.sel) hl.push({ t: 'fasc', id: S.sel, dash: [5, 3] });
    if (S.hot) { if (/sharedEnvelope|rim/.test(S.hot)) hl.push({ t: 'sheath' }); else if (S.hot === 'tibial.epineurium' || S.hot === 'tibial.sleeve') hl.push({ t: 'epi', id: 'tibial' }); else if (S.hot === 'fibular.epineurium') hl.push({ t: 'epi', id: 'fibular' }); else if (S.hot === 'tibial.fascicles' || S.hot === 'tibial.neighbours') hl.push({ t: 'allTib' }); }
    paintSection(ctx, sec, view, { layers: { outside: dim, sheath: dim, paraFat: dim, fibular: dim }, hl });
    if (st === 4) { const R = Math.min(W, H) * 0.2, ly = H - R - 22, t = 'Wall, magnified further (schematic)'; paintLens(ctx, W - R - 10, ly, R, M.sel.nLam); ctx.save(); ctx.font = `600 10px ${MONO}`; const tw = ctx.measureText(t).width; ctx.fillStyle = 'rgba(7,11,22,.84)'; ctx.fillRect(W - tw - 15, ly - R - 22, tw + 11, 17); ctx.fillStyle = '#DCE4F5'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(t, W - 9, ly - R - 13); ctx.restore(); }
    /* selectable outlines */
    let h = ''; const X = u => view.ox + u * view.k, Y = v => view.oy - v * view.k;
    for (const f of sec.fasc) { if (f.branch) continue; let d = ''; for (let i = 0; i < f.pts.length; i += 2) d += (i ? 'L' : 'M') + X(f.pts[i]).toFixed(1) + ' ' + Y(f.pts[i + 1]).toFixed(1); const nm = (f.comp === 'tibial' ? 'Tibial' : 'Common fibular') + ' component, bundle ' + f.n + (f.alias ? ' (the fascicle we follow)' : '');
      h += `<path d="${d}Z" tabindex="0" role="button" data-id="${f.id}" aria-label="${nm}" aria-pressed="${S.sel === f.id}"><title>${nm}</title></path>`; }
    /* numbered pins round the edge, with leaders to the exact spot */
    const labsNow = S.labels ? SECLAB[st](sec) : []; let ph = '', lh = ''; const cx = W / 2, cy = H / 2, rx = W / 2 - 17, ry = H / 2 - 30, used = [];
    labsNow.forEach(([t, p], i) => { const ax = X(p[0]), ay = Y(p[1]); let a = Math.atan2(ay - cy, ax - cx); if (Math.hypot(ax - cx, ay - cy) < 8) a = -2.2 + i; for (let g = 0; g < 40; g++) { if (used.every(u => Math.abs(Math.atan2(Math.sin(u - a), Math.cos(u - a))) > 0.34)) break; a += 0.12; } used.push(a);
      const px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a); h += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.4" fill="#fff" pointer-events="none"/>`;
      ph += `<span class="nf-pin" style="left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;display:grid;place-items:center;cursor:default" aria-hidden="true">${i + 1}</span>`; lh += `<li>${esc(t)}</li>`; });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = h; pins.innerHTML = ph; secLeg.innerHTML = lh; secLeg.hidden = !S.labels;
    $('.nf-secmag').textContent = st === 4 ? 'Magnified on the fascicle we follow.' : st === 3 ? 'Closer view of the tibial component.' : 'The section shows the whole nerve at this level; only the 3D view removes layers.';
    if (!reduced() && (Math.abs(V.k - Vt.k) > 0.02 * Vt.k || Math.hypot(V.cu - Vt.cu, V.cv - Vt.cv) > 0.02)) { cancelAnimationFrame(vRaf); vRaf = requestAnimationFrame(() => { V.k += (Vt.k - V.k) * 0.22; V.cu += (Vt.cu - V.cu) * 0.22; V.cv += (Vt.cv - V.cv) * 0.22; paint(); }); } else V = { ...Vt };
  }
  svg.addEventListener('click', e => { const p = e.target.closest('path'); if (!p) return; S.sel = S.sel === p.dataset.id ? null : p.dataset.id; S.api && S.api.setSel(S.sel); paint(); renderInfo(); const again = svg.querySelector(`path[data-id="${S.sel}"]`); again && again.focus(); });
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('path')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  /* ---- step state ---- */
  function renderInfo() {
    const s = STEPS[S.step - 1], f = S.sel && M.byId[S.sel]; let h = `<h4>Step ${s.n} of ${STEPS.length} &middot; ${esc(s.head)}</h4><p>${esc(s.cap)} ${cite(s.refs)}</p><p class="n">${esc(s.note)}</p>`;
    if (S.step === 3) { const ans = S.quiz && QUIZ.opts.find(o => o[0] === S.quiz); h += `<div class="nf-quiz"><p><b>${esc(QUIZ.q)}</b> Choose one. There is no time limit.</p><div>${QUIZ.opts.map(o => `<button class="nf-b" data-quiz="${o[0]}" aria-pressed="${S.quiz === o[0]}">${esc(o[1])}</button>`).join('')}</div>${ans ? `<p><b>${esc(ans[1])}.</b> ${esc(ans[2])} ${cite(ans[3])}</p>` : ''}</div>`; }
    if (f) h += `<p class="n">Selected: ${f.comp === 'tibial' ? 'tibial' : 'common fibular'} component, bundle ${f.n} (id ${esc(f.id)}${f.alias ? ', the fascicle we follow' : ''}). Bundle numbers are labels for this drawing only. Its outline is dashed in the section${S.mode === '3d' ? ' and lit in the 3D view' : ''}.</p>`;
    if (S.step === 4) h += `<p class="n">End question: which of these boundaries can you actually identify on ultrasound? The text below answers it.</p>`;
    info.innerHTML = h; $('.nf-txt p').textContent = s.alt + ' ' + s.note;
  }
  function renderStep(fromEngine) {
    const s = STEPS[S.step - 1]; host.dataset.step = S.step; S.hot = null; if (S.step !== 3) S.quiz = null;
    host.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-current', +b.dataset.step === S.step ? 'step' : 'false'));
    $('[data-go="-1"]').disabled = S.step === 1; const go = $('[data-go="1"]'); go.textContent = S.step === 1 ? 'Reveal the layers' : S.step === STEPS.length ? 'Back to the start' : 'Next layer →';
    S.secS = s.sec; sIn.value = S.secS; mag.hidden = S.step === 1; mag.textContent = S.step === 4 ? 'Magnified again · not to scale' : 'Magnified view · not to scale';
    loc.hidden = S.step === 1; $('.nf-terms').hidden = S.step !== 2;
    if (S.mode === 'poster') { poster.src = still(S.step); poster.alt = s.alt; orientDraw(stillRec() && stillRec().orient); } else if (!fromEngine && S.api) S.api.goTo(S.step, !reduced());
    const l1 = S.stills && S.stills[S.narrow ? 'q' : 'w']; if (l1 && l1[1] && l1[1].anchors.level) { loc.querySelector('img').src = still(1); const a = l1[1].anchors.level; loc.querySelector('i').style.cssText = `left:${a[0] * 100}%;top:${a[1] * 100}%`; }
    buildLabels(); renderInfo(); paint();
  }
  const stillRec = () => { const st = S.stills && S.stills[S.narrow ? 'q' : 'w']; return st && st[S.step]; };
  function setStep(n) { n = Math.min(STEPS.length, Math.max(1, n)); if (n === S.step && S.mode === 'poster') return; S.step = n; renderStep(false); }

  /* ---- 3D on request ---- */
  let loading = null;
  function load3D() {
    if (S.api) return Promise.resolve(S.api); if (loading) return loading; const b = $('[data-act="3d"]'); b.textContent = 'Loading the 3D view…';
    loading = import('./nerve3d.js?v=' + VER).then(m => m.mountNerve3D(stage, { M, paintSection, tiles: getTiles, step: S.step, narrow: S.narrow, reduced: reduced(),
      onFrame: o => { placeLeaders(); orientDraw(o.orient); }, onStep: n => { if (n !== S.step) { S.step = n; renderStep(true); } }, onPick: id => { S.sel = S.sel === id ? null : id; S.api.setSel(S.sel); paint(); renderInfo(); },
      onEnd: () => { S.playing = false; syncBar(); }, onLost: () => { leave3D('The 3D view was lost. The still pictures are shown instead.'); } })).then(api => { S.api = api; S.mode = '3d'; poster.hidden = true; syncBar(); renderStep(true); api.setSel(S.sel); return api; })
      .catch(e => { console.warn('nerve3d', e); loading = null; leave3D('The 3D view could not start on this device. The still pictures and the section still work.'); throw e; });
    return loading;
  }
  function leave3D(msg) { if (S.api) { try { S.api.dispose(); } catch (e) { /* already gone */ } } S.api = null; loading = null; S.mode = 'poster'; S.playing = false; poster.hidden = false; syncBar(); renderStep(false); if (msg) { const p = document.createElement('p'); p.className = 'n'; p.textContent = msg; info.appendChild(p); } }
  function syncBar() {
    const on = S.mode === '3d', b3 = $('[data-act="3d"]'), bt = $('[data-act="tour"]'); b3.setAttribute('aria-pressed', on); b3.textContent = on ? 'Back to still pictures' : 'Explore in 3D';
    bt.setAttribute('aria-pressed', S.playing); bt.innerHTML = S.playing ? '&#10073;&#10073; Pause the tour' : reduced() ? '&#9654; Step through the tour' : '&#9654; Play guided tour (about 20 s)';
    $('[data-act="rev"]').hidden = !on; $('[data-act="plane"]').hidden = !on; $('.nf-zoom').hidden = !on; $('.nf-hint').hidden = !on;
  }
  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !host.contains(b)) return;
    if (b.dataset.step) { S.playing && S.api && S.api.pause(); S.playing = false; syncBar(); setStep(+b.dataset.step); }
    else if (b.dataset.go) { S.playing && S.api && S.api.pause(); S.playing = false; syncBar(); setStep(+b.dataset.go > 0 && S.step === STEPS.length ? 1 : S.step + +b.dataset.go); }
    else if (b.dataset.quiz) { S.quiz = S.quiz === b.dataset.quiz ? null : b.dataset.quiz; S.api && S.api.setQuiz(S.quiz); renderInfo(); paint(); const again = info.querySelector(`[data-quiz="${b.dataset.quiz}"]`); again && again.focus(); }
    else if (b.dataset.z) { S.api && S.api.zoom(+b.dataset.z); }
    else if (b.dataset.act === 'labels') { S.labels = !S.labels; b.setAttribute('aria-pressed', S.labels); buildLabels(); paint(); }
    else if (b.dataset.act === '3d') { if (S.mode === '3d') leave3D(); else load3D().catch(() => {}); }
    else if (b.dataset.act === 'tour') { if (S.playing) { S.api.pause(); S.playing = false; syncBar(); } else load3D().then(api => { if (reduced()) { setStep(S.step === STEPS.length ? 1 : S.step + 1); return; } S.playing = true; syncBar(); api.play(1); }).catch(() => {}); }
    else if (b.dataset.act === 'rev') { if (S.api && !reduced()) { S.playing = true; syncBar(); S.api.play(-1); } else setStep(S.step - 1); }
    else if (b.dataset.act === 'plane') { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); S.plane = on; S.api && S.api.setSection(S.secS, S.tilt, on); }
    else if (b.dataset.act === 'reset') { S.sel = null; S.quiz = null; S.tilt = 0; tIn.value = 0; $('.nf-tv').textContent = '0'; S.secS = STEPS[S.step - 1].sec; sIn.value = S.secS; S.api && (S.api.setSel(null), S.api.setQuiz(null), S.api.reset(), S.api.setSection(S.secS, 0, !!S.plane)); renderInfo(); paint(); }
  });
  sIn.addEventListener('input', () => { S.secS = +sIn.value; S.api && S.api.setSection(S.secS, S.tilt, true); paint(); }); sIn.addEventListener('change', () => { S.api && S.api.setSection(S.secS, S.tilt, !!S.plane); });
  tIn.addEventListener('input', () => { S.tilt = +tIn.value; $('.nf-tv').textContent = S.tilt; S.api && S.api.setSection(S.secS, S.tilt, true); paint(); }); tIn.addEventListener('change', () => { S.api && S.api.setSection(S.secS, S.tilt, !!S.plane); });
  stage.addEventListener('keydown', e => { if (!S.api) return; const k = e.key; if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); S.api.orbit(k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0); } else if (k === '+' || k === '=') S.api.zoom(1); else if (k === '-') S.api.zoom(-1); });
  const ro = new ResizeObserver(() => { const n = host.clientWidth < 760; if (n !== S.narrow) { S.narrow = n; host.classList.toggle('narrow', n); S.api && S.api.setNarrow(n); renderStep(true); if (S.mode === 'poster') { poster.src = still(S.step); } } else { placeLeaders(); paint(); } }); ro.observe(host);
  S.narrow = host.clientWidth < 760; host.classList.toggle('narrow', S.narrow);
  fetch(`${MEDIA}fnd01-stills.json?v=${VER}`).then(r => r.ok ? r.json() : null).then(j => { S.stills = j; renderStep(true); }).catch(() => {});
  poster.addEventListener('load', placeLeaders); syncBar(); renderStep(false);
  const fig = { state: S, setStep, load3D, leave3D, paint, model: M, dispose() { ro.disconnect(); S.api && S.api.dispose(); host.innerHTML = ''; } };
  return fig;
}
