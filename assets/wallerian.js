/* NORA² nerve injury, figure NI-10: one lesion, step by step. Wallerian degeneration below the lesion, then regrowth.
   One myelinated fibre drawn lengthways (cell body, proximal stump, lesion, distal stump, target) plus a cross-section
   of the distal stump for each step. Painted on canvas; labels and captions are in the page text so they stay readable
   on a phone. Constructed from published descriptions (drawing sheet ni-drawing-sheet.md, NI-10). Nothing here is traced.
   Rules kept: no needle, no clock or countdown, no prognosis wording, timing only as "approximate, from animal studies".
   Citation numbers come from the mounting page. */

const CSS = `
.wl{background:#0b1020;border:1px solid #26304d;border-radius:18px;padding:20px;color:#e9eefb;font-size:15px;line-height:1.5}
.wl h3{margin:0 0 2px;font-size:20px;color:#fff}.wl p{margin:0 0 8px}.wl-sub{color:#b8c3de;max-width:720px}
.wl-tag{display:inline-block;font:700 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#c9d3ea;border:1px solid #3a4566;border-radius:5px;padding:5px 8px;margin:6px 0 12px}
.wl-steps{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.wl button{font-weight:600;font-size:13px;line-height:1.2;font-family:inherit;color:#e9eefb;background:#232b42;border:1px solid #3a4566;border-radius:9px;padding:9px 11px;cursor:pointer;min-height:38px}
.wl button:hover{border-color:#8fa3d8}.wl button:focus-visible{outline:3px solid #f2c14e;outline-offset:2px}
.wl button[aria-pressed=true]{background:#f2c14e;color:#1b1503;border-color:#f2c14e}.wl button[aria-disabled=true]{opacity:.4;cursor:not-allowed}
.wl-ends{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#aab6d3;margin:0 2px 6px}.wl-ends span:last-child{text-align:right}
.wl-stage{background:#070b16;border:1px solid #1d2742;border-radius:14px;overflow:hidden}.wl canvas{display:block;width:100%}
.wl-info{display:grid;grid-template-columns:132px 1fr;gap:14px;margin-top:12px;align-items:start}
@media (max-width:520px){.wl{padding:12px}.wl-info{grid-template-columns:96px 1fr;gap:10px}}
.wl-x{background:#070b16;border:1px solid #1d2742;border-radius:12px;padding:6px;text-align:center;font-size:11.5px;color:#aab6d3}
.wl-cap{font-size:16.5px;color:#fff;margin-bottom:8px}.wl-lab{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-wrap:wrap;gap:6px 12px;font-size:13.5px;color:#d5def2}
.wl-lab b{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#f2c14e;color:#1b1503;font-size:12px;margin-right:5px}
.wl-time{font-size:13px;color:#aab6d3}.wl-nav{display:flex;gap:8px;margin-top:10px}
.wl-fact{background:#10203a;border:1px solid #27477a;border-radius:12px;padding:10px 14px;margin-top:14px}.wl-fact b{color:#7fd6ff}
.wl-pond{background:#231b06;border:1px solid #6d5514;border-radius:12px;padding:10px 14px;margin-top:10px}.wl-pond b{color:#f2c14e}
.wl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;
function ensureCss() { if (document.getElementById('wl-css')) return; const s = document.createElement('style'); s.id = 'wl-css'; s.textContent = CSS; document.head.appendChild(s); }

/* {n} marks a citation by the evidence pack's reference number. at: where each numbered marker sits (0..1 along the
   fibre from the proximal end to the target; second value is the row: 0 fibre, -1 above, 1 below, 'cell' = cell body). */
export const PHASES = [
  { name: 'The lesion', cap: 'Just after the injury, the lower part of the axon still looks normal and can carry signals for a while.', labels: [['Lesion', 'lesion', -1], ['Upper (proximal) end', 'prox', -1], ['Lower (distal) end', 0.55, -1], ['Still intact for now', 0.75, 1]], time: 'The delay before breakdown is about 1 to 2 days in rodents and several days in primates.{8,9}', refs: [5, 8, 9] },
  { name: 'Axon breakdown', cap: 'The axon below the lesion breaks into fragments; above the lesion the change goes back only a short way.', labels: [['Axon breaks up', 0.6, -1], ['Change stops at the first node', 'node', -1], ['Cell body reacts', 'cell', -1]], time: '', refs: [5, 8, 13] },
  { name: 'Myelin breakdown', cap: 'The myelin breaks into small pieces, and the Schwann cells begin to clear them.', labels: [['Myelin breaks into ovoids', 0.55, -1], ['Schwann cells clear some debris', 0.8, 1]], time: '', refs: [8, 10] },
  { name: 'Clearing the debris', cap: 'Macrophages from the blood join in and remove most of the debris.', labels: [['Macrophages arrive', 0.52, 0], ['Debris removed', 0.92, -1]], time: 'In mice, clearance is largely complete after about two weeks.{9}', refs: [8, 9] },
  { name: 'Guide bands', cap: 'Schwann cells line up inside the empty tube to form a guide band for the regrowing axon.', labels: [['Repair Schwann cells', 0.55, -1], ['Guide band (band of Büngner)', 0.75, 1], ['Tube', 0.95, -1]], time: '', refs: [5, 8, 10] },
  { name: 'Sprouting', cap: 'New sprouts grow from the upper end, led by a growth cone that feels its way forward.', labels: [['Sprouts', 'last', 1], ['Growth cone', 'lesion', -1], ['Last node', 'node', -1]], time: '', refs: [5, 11] },
  { name: 'Crossing the lesion', cap: 'Some sprouts find their old tube, some enter a wrong one, and some never cross.', labels: [['Right tube', 0.8, 0], ['Wrong tube', 0.75, -2], ['Lost sprouts can form a neuroma', 'last', 1]], time: '', refs: [5, 6, 11] },
  { name: 'Possible reinnervation', cap: 'If an axon reaches its target, it may reconnect, but the new myelin is thinner than before.', labels: [['Possible reconnection', 'muscle', -2], ['Thinner new myelin', 0.6, -1], ['Extra branches removed', 'last', 1]], time: '', refs: [5, 8] },
  { name: 'Loss of distal support', side: true, cap: 'Support from distal Schwann cells declines over time, and denervated muscle wastes. A long distance to the target can therefore limit recovery.', labels: [['Support fades with time', 0.62, -1], ['Tube shrinks', 0.92, 1], ['Muscle wastes', 'muscle', -2]], time: 'Durations differ between species and studies.{8,10,11}', refs: [5, 8, 10, 11, 12] }
];
const TRANS_ALT = ['a normal myelin ring around the axon', 'axon fragments inside the myelin ring', 'myelin ovoids and two Schwann cell nuclei', 'a macrophage holding debris', 'Schwann cell profiles, no axon', 'Schwann cell profiles, no axon', 'Schwann cell profiles with one regrowing axon', 'a regrown axon in a thin myelin ring', 'a shrunken tube with small Schwann cell profiles'];
export const FACTS = [
  'A cut-off axon can still carry signals for a while. In mice, the lower stump conducts for 2 to 3 days.{8}',
  'Schwann cells digest their own myelin: roughly half of it in the first 5 to 7 days, according to one review (species not stated).{10}',
  'Below a complete cut, the electrical response may stay normal for up to a week.{6}',
  'In mice, myelin clearance starts at 3 to 4 days and is complete after 12 to 14 days.{9}',
  'More sprouts form than survive. Unsuccessful branches are pruned.{5}',
  'In animal genetics, rapid breakdown of the cut axon needs a protein called SARM1.{13}'
];
export const PONDER = [
  '<b>Why might stimulation distal to a nerve injury still produce a normal response on the first day?</b> The distal axon initially remains intact and can conduct impulses. Even after complete transection, the response to stimulation distal to the lesion may remain normal for up to a week.{6}',
  '<b>How does the distance from the lesion to the target affect recovery?</b> The support given by the distal Schwann cells fades with time, and denervated muscle wastes. A long distance can therefore limit recovery.{8,10,11}',
  '<b>Why might axonal regrowth fail to restore function completely?</b> Some sprouts enter the wrong endoneurial tube and may reach the wrong target. Sprouts that fail to cross the lesion may form a neuroma. Regenerated myelinated axons may have thinner myelin sheaths.'
];

export function mountWallerian(host, { refs = {} } = {}) {
  ensureCss();
  const r = (...ns) => ns.map(n => (refs[n] ? `<a class="cite" href="#ref-${refs[n]}">${refs[n]}</a>` : '')).join('');
  const cite = s => s.replace(/\{([\w,]+)\}/g, (_, a) => r(...a.split(',')));
  const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const S = { k: 0, from: 0, t: 1, fact: 0 };
  host.innerHTML = `<div class="wl">
  <h3>Changes in one nerve fibre after a lesion</h3>
  <p class="wl-sub">Below a lesion the fibre is taken apart in an orderly way. Then, if the path is kept, it may regrow. Step through what happens.</p>
  <span class="wl-tag">Illustrative schematic · constructed from published descriptions, not a real specimen</span>
  <div class="wl-steps" role="group" aria-label="Steps">${PHASES.map((p, i) => `<button type="button" data-k="${i}" aria-pressed="false">${p.side ? 'Side panel · ' : (i + 1) + ' · '}${p.name}</button>`).join('')}</div>
  <div class="wl-ends"><span><span aria-hidden="true">← </span>towards the spinal cord</span><span>towards the muscle or skin<span aria-hidden="true"> →</span></span></div>
  <div class="wl-stage"><canvas data-o="long" role="img"></canvas></div>
  <div class="wl-info"><div class="wl-x"><canvas data-o="trans" width="240" height="240" style="width:100%" role="img" aria-label="Cross-section of the fibre below the lesion"></canvas>Cross-section at the dashed line</div>
    <div><p class="wl-cap" data-o="cap"></p><ul class="wl-lab" data-o="lab"></ul><p class="wl-time" data-o="time"></p>
      <div class="wl-nav"><button type="button" data-a="prev"><span aria-hidden="true">← </span>Back</button><button type="button" data-a="next">Next<span aria-hidden="true"> →</span></button></div></div></div>
  <div class="wl-fact"><b>Background:</b> <span data-o="fact" aria-live="polite"></span> <button type="button" data-a="fact" style="margin-left:6px">Next fact</button></div>
  <div class="wl-pond"><b>Points to ponder.</b> <span data-o="pond"></span></div>
  <span class="wl-sr" aria-live="polite" data-o="sr"></span></div>`;
  const $ = k => host.querySelector(`[data-o="${k}"]`), cv = $('long'), tv = $('trans');

  /* ---- small painters ---- */
  const C = { tube: '#c9a27a', my: '#efe3c2', myD: '#b9a877', ax: '#f6d77a', sc: '#8d6bd1', mac: '#9ec7d9', deb: '#6b5a33', ves: '#b3413c', mus: '#b5524a', spr: '#ffd98a' };
  const rr = (g, x, y, w, h, q) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, q) : g.rect(x, y, w, h); };
  const ell = (g, x, y, a, b, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); g.fill(); };
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  function geo(W) { /* virtual units; draw() scales them up. The internode table is the same in every step. */
    const ph = W < 400, x0 = W * 0.13, xl = W * 0.4, end = xl - 14, L = ph ? 34 : 46, nodeX = end - Math.round(L * 0.62), segs = [];
    for (let b = nodeX - 6; b > x0 + 8; b -= L + 6) segs.push([Math.max(x0, b - L), b]);
    return { W, H: 190, ph, cy: 95, x0, xl, end, x1: W * 0.9, rt: ph ? 16 : 21, ra: ph ? 4 : 5, L, nodeX, segs };
  }
  function tube(g, G, xa, xb, y, rA, rB = rA, a = 1) { g.globalAlpha *= a; g.fillStyle = 'rgba(201,162,122,.09)'; g.beginPath(); g.moveTo(xa, y - rA); g.lineTo(xb, y - rB); g.lineTo(xb, y + rB); g.lineTo(xa, y + rA); g.closePath(); g.fill(); g.strokeStyle = C.tube; g.lineWidth = 1.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(xa, y + s * rA); g.lineTo(xb, y + s * rB); g.stroke(); } g.globalAlpha /= a; }
  function internode(g, x, w, y, rm) { const gr = g.createLinearGradient(0, y - rm, 0, y + rm); gr.addColorStop(0, '#fbf3d9'); gr.addColorStop(0.5, C.my); gr.addColorStop(1, C.myD); g.fillStyle = gr; rr(g, x, y - rm, w, rm * 2, rm * 0.7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 6, y - rm * 0.55); g.lineTo(x + w - 6, y - rm * 0.55); g.stroke(); if (w > 24) ell(g, x + w / 2, y - rm + 1, 6.5, 2.6, C.sc); }
  function myelin(g, G, xa, xb, y, L, rm) { for (let x = xa; x < xb - 8; x += L + 6) internode(g, x, Math.min(L, xb - x), y, rm); }
  function axon(g, G, xa, xb, y, w = G.ra) { g.strokeStyle = C.ax; g.lineWidth = w * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(xa, y); g.lineTo(xb, y); g.stroke(); g.lineCap = 'butt'; }
  function granules(g, G, xa, xb, y) { for (let x = xa + 6, i = 0; x < xb - 4; x += 13, i++) ell(g, x, y + (rnd(i) - 0.5) * 3, 2 + rnd(i + 9) * 3.5, G.ra * (0.7 + rnd(i + 3) * 0.7), C.ax); }
  function ovoids(g, G, xa, xb, y, rm, keep) { for (let x = xa + 12, i = 0; x < xb - 8; x += 26, i++) if (rnd(i + 40) < keep) ell(g, x, y + (rnd(i) - 0.5) * rm * 0.9, 9 + rnd(i + 5) * 5, rm * (0.42 + rnd(i + 7) * 0.2), C.my); }
  function nuclei(g, G, xa, xb, y, step, off, pairs) { for (let x = xa + step / 2, i = 0; x < xb; x += step, i++) { const yy = y + (i % 2 ? off : -off); ell(g, x, yy, 6, 3.2, C.sc); if (pairs && i % 2 === 0) ell(g, x + 9, yy + 1.5, 5.5, 3, C.sc); } }   /* pairs: cells that have just divided */
  function bands(g, G, xa, xb, y, rA, rB = rA, a = 1) { /* repair Schwann cells: long bipolar cells in two rows */
    g.globalAlpha *= a; const n = Math.max(3, Math.round((xb - xa) / 46));
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = xa + u * (xb - xa), rad = rA + (rB - rA) * u; for (const s of [-1, 1]) { ell(g, x + s * 9, y + s * rad * 0.42, 21, Math.max(2, rad * 0.26), '#7a5fc0'); ell(g, x + s * 9, y + s * rad * 0.42, 5, Math.max(1.5, rad * 0.16), '#c9b7f5'); } }
    g.globalAlpha /= a;
  }
  function muscle(g, G, scale) { const w = G.W * 0.075, h = (G.ph ? 46 : 62) * scale, x = G.x1 + 6; g.fillStyle = C.mus; rr(g, x, G.cy - h / 2, w, h, 8); g.fill(); g.strokeStyle = '#7d2f2a'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + (w * i) / 6, G.cy - h / 2 + 3); g.lineTo(x + (w * i) / 6, G.cy + h / 2 - 3); g.stroke(); } }
  function cell(g, G, react) {
    const x = G.W * 0.05, y = G.cy, R = react ? (G.ph ? 13 : 18) : (G.ph ? 11 : 15);
    g.strokeStyle = C.ax; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x + R, y); g.lineTo(G.x0, y); g.stroke(); g.setLineDash([]);
    ell(g, x, y, R, R * 0.92, '#e8cf8a'); for (let i = 0; i < 9; i++) ell(g, x + (rnd(i) - 0.5) * R * 1.2, y + (rnd(i + 20) - 0.5) * R * 1.2, 1.6, 1.6, react ? 'rgba(138,104,48,.25)' : '#8a6830');
    ell(g, x + (react ? R * 0.48 : 0), y - (react ? R * 0.2 : 0), R * 0.36, R * 0.36, '#fff4cf'); ell(g, x + (react ? R * 0.48 : 0), y - (react ? R * 0.2 : 0), R * 0.12, R * 0.12, '#6b4a1a');
  }
  function proximal(g, G, k) { /* above the lesion. Every internode above the last node stays as it was; only the piece from that node to the cut changes */
    const rm = G.rt - 4, y = G.cy; tube(g, G, G.x0, G.end, y, G.rt); axon(g, G, G.x0, k === 0 ? G.end : G.nodeX, y);
    G.segs.forEach(([a, b]) => internode(g, a, b - a, y, rm));
    if (k === 0) { internode(g, G.nodeX, G.end - G.nodeX, y, rm); ell(g, G.end + 2, y, G.ra * 2.1, G.ra * 2.1, C.ax); }   /* swollen cut end */
    else if (k <= 3) { g.globalAlpha *= k === 3 ? 0.35 : 0.8; for (let i = 0; i < 2; i++) ell(g, G.nodeX + 8 + i * ((G.end - G.nodeX) / 2), y + (i ? 4 : -4), 6, rm * 0.5, C.my); g.globalAlpha /= k === 3 ? 0.35 : 0.8; if (k <= 2) granules(g, G, G.nodeX, G.end, y); }
    else if (k === 7) internode(g, G.nodeX + 2, G.end - G.nodeX - 2, y, rm * 0.72);
  }
  function lesion(g, G) { g.strokeStyle = '#8a6a5e'; g.lineWidth = 1.4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(G.xl + i * 5 - 3, G.cy - G.rt - 6); g.lineTo(G.xl + i * 5 + 3, G.cy + G.rt + 6); g.stroke(); } }
  const nbOff = G => G.rt * 2 + 16;                                              /* centre-to-centre distance to a neighbouring fibre */
  function distal(g, G, k, nb) {
    const a = G.xl + 14, b = G.x1, y = G.cy, L = G.L, rm = G.rt - 4, len = b - a;
    if (k === 8) { const m = a + len * 0.4; tube(g, G, a, m, y, G.rt); tube(g, G, m, b, y, G.rt, G.rt * 0.45); bands(g, G, a, m, y, G.rt * 0.82); bands(g, G, m, b, y, G.rt * 0.8, G.rt * 0.42, 0.4); if (!nb) { axon(g, G, G.nodeX, a + len * 0.3, y, G.ra * 0.7); cone(g, a + len * 0.3, y, 0); muscle(g, G, 0.6); } return; }
    tube(g, G, a, b, y, G.rt);
    if (k === 0) { myelin(g, G, a, b, y, L, rm); axon(g, G, a, b, y); ell(g, a - 2, y, G.ra * 2.1, G.ra * 2.1, C.ax); }
    if (k === 1) { myelin(g, G, a, b, y, L, rm); granules(g, G, a, b, y); }
    if (k === 2 || k === 3) { ovoids(g, G, a, b, y, rm, k === 2 ? 1 : 0.35); nuclei(g, G, a, b, y, G.ph ? 38 : 52, rm * 0.62, k === 2); }
    if (k === 3 && !nb) { const vy = y + G.rt + 10; g.strokeStyle = C.ves; g.lineWidth = G.ph ? 4 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(a + len * 0.14, vy); g.lineTo(a + len * 0.7, vy); g.stroke(); g.lineCap = 'butt';   /* small vessel in the gap beside the tube */
      [[0.3, y + G.rt + 1], [0.42, y + 3], [0.63, y - 4], [0.82, y + 2]].forEach(([u, my], i) => { ell(g, a + len * u, my, i ? 10 : 8, i ? 8.5 : 6.5, C.mac); ell(g, a + len * u - 3, my + 1, 2.4, 2.4, C.deb); if (i) ell(g, a + len * u + 3, my - 2, 1.8, 1.8, C.deb); }); }
    if (k >= 4 && k <= 6) bands(g, G, a, b, y, G.rt * 0.82);
    if (k === 6 && !nb) { for (const s of [-1, 1]) { const ny = y + s * nbOff(G); tube(g, G, a + 6, b, ny, G.rt * 0.8, G.rt * 0.8, 0.55); bands(g, G, a + 6, b, ny, G.rt * 0.62, G.rt * 0.62, 0.5); } }
    if (k === 7) { myelin(g, G, a, b - 4, y, L * 0.55, rm * 0.72); axon(g, G, G.nodeX, b + (nb ? 0 : 8), y, G.ra * 0.85); }
    if (!nb) muscle(g, G, 1);
  }
  function cone(g, x, y, dir) { g.strokeStyle = C.spr; g.fillStyle = C.spr; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y - 5 + dir); g.lineTo(x + 9, y + 5 + dir); g.closePath(); g.fill(); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + 8, y + i * 2 + dir); g.lineTo(x + 17, y + i * 4.2 + dir); g.stroke(); } }
  function sprouts(g, G, k) { /* every sprout leaves from the last node of the upper stump */
    const s0 = G.nodeX, e = G.end, y = G.cy; g.strokeStyle = C.spr; g.lineWidth = 2; g.lineCap = 'round';
    const line = (pts, dash) => { g.setLineDash(dash || []); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); g.stroke(); g.setLineDash([]); };
    if (k === 5) { line([[s0, y], [s0 + 10, y - 8], [e - 4, y - 8]]); line([[s0, y], [s0 + 10, y + 8], [e - 9, y + 9]]); line([[s0, y], [e, y], [G.xl + 4, y + 1]]); cone(g, G.xl + 4, y + 1, 0); }
    if (k === 6) { const b = G.x1, ny = y - nbOff(G), u = G.xl + 14, ty = y + G.rt + 10;
      line([[s0, y], [G.xl, y + 2], [u + (b - u) * 0.55, y]]); cone(g, u + (b - u) * 0.55, y, 0);
      line([[s0, y], [e, y - 6], [G.xl, y - G.rt], [u + 6, ny], [u + (b - u) * 0.2, ny], [u + (b - u) * 0.3, ny], [u + (b - u) * 0.4, ny]], [6, 5]); cone(g, u + (b - u) * 0.4, ny, 0);
      line([[s0, y], [e, y + 6], [G.xl - 2, ty]]); g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 20; i++) { const an = i * 0.9, rad = 2 + i * 0.32, px = G.xl - 2 + Math.cos(an) * rad, py = ty + Math.sin(an) * rad * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
    if (k === 7) { g.globalAlpha *= 0.35; line([[s0, y], [s0 + 10, y - 9], [e - 6, y - 12]], [3, 4]); line([[s0, y], [s0 + 10, y + 9], [e - 8, y + 12]], [3, 4]); g.globalAlpha /= 0.35; }
    g.lineCap = 'butt';
  }
  const levelX = (G, k) => G.xl + 14 + (G.x1 - G.xl - 14) * (k === 8 ? 0.8 : 0.35);   /* where the cross-section is taken */
  function level(g, G, k) { const x = levelX(G, k); g.strokeStyle = '#9fb4e8'; g.lineWidth = 1.2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x, G.cy - G.rt - 7); g.lineTo(x, G.cy + G.rt + 7); g.stroke(); g.setLineDash([]); }
  function marks(g, G, k, s) { g.font = '700 12px system-ui,-apple-system,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const a = G.xl + 14, b = G.x1, X = u => (typeof u === 'number' ? a + u * (b - a) : { cell: G.W * 0.05, prox: (G.x0 + G.nodeX) / 2, node: G.nodeX - 3, last: (G.nodeX + G.end) / 2, lesion: G.xl, muscle: G.x1 + 6 + G.W * 0.0375 }[u]);
    const Y = row => G.cy + (row ? Math.sign(row) * (Math.abs(row) === 1 ? G.rt + 10 : nbOff(G)) : 0);
    PHASES[k].labels.forEach(([, u, row], i) => { const xx = X(u) * s, yy = Math.max(8, Math.min(G.H - 8, Y(row))) * s; g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(xx, yy, 10, 0, 7); g.fill(); g.fillStyle = '#1b1503'; g.fillText(String(i + 1), xx, yy + 0.5); });
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
  function scene(g, G, k, alpha) { if (alpha <= 0) return; g.save(); g.globalAlpha = alpha;
    for (const s of [-1, 1]) { g.save(); g.globalAlpha = alpha * 0.26; g.translate(0, G.cy + s * nbOff(G)); g.scale(1, 0.8); g.translate(0, -G.cy); proximal(g, G, k); if (k !== 6) distal(g, G, k, true); g.restore(); }   /* neighbouring fibres, dimmed */
    cell(g, G, k >= 1); proximal(g, G, k); lesion(g, G); distal(g, G, k); sprouts(g, G, k); level(g, G, k); g.restore(); }

  function trans(k) { /* cross-section of the distal stump */
    const g = tv.getContext('2d'), c = 120; g.clearRect(0, 0, 240, 240); g.strokeStyle = C.tube; g.lineWidth = 3; const R = k === 8 ? 52 : 86; g.beginPath(); g.arc(c, c, R, 0, 7); g.stroke();
    const ring = (ro, ri) => { ell(g, c, c, ro, ro, C.my); ell(g, c, c, ri, ri, '#070b16'); };
    if (k === 0) { ring(74, 28); ell(g, c, c, 28, 28, C.ax); }
    if (k === 1) { ring(74, 28); for (let i = 0; i < 7; i++) ell(g, c + (rnd(i) - 0.5) * 40, c + (rnd(i + 4) - 0.5) * 40, 5 + rnd(i + 8) * 4, 5, C.ax); }
    if (k === 2) { for (let i = 0; i < 5; i++) { const an = i * 1.26; ell(g, c + Math.cos(an) * 44, c + Math.sin(an) * 44, 20, 15, C.my, an); } ell(g, c - 16, c - 6, 17, 10, C.sc, 0.5); ell(g, c + 20, c + 14, 17, 10, C.sc, -0.4); }
    if (k === 3) { ell(g, c - 34, c + 36, 16, 12, C.my); ell(g, c + 8, c - 4, 46, 40, C.mac); for (let i = 0; i < 5; i++) ell(g, c + 8 + (rnd(i) - 0.5) * 46, c - 4 + (rnd(i + 3) - 0.5) * 40, 6, 6, C.deb); ell(g, c + 26, c - 20, 12, 9, '#5f8ea3'); }
    if (k >= 4 && k <= 6 || k === 8) { const n = k === 8 ? 3 : 5, rad = k === 8 ? 24 : 48; for (let i = 0; i < n; i++) { const an = i * (6.283 / n) + 0.4; ell(g, c + Math.cos(an) * rad, c + Math.sin(an) * rad, k === 8 ? 15 : 26, k === 8 ? 12 : 21, '#7a5fc0'); ell(g, c + Math.cos(an) * rad, c + Math.sin(an) * rad, k === 8 ? 5 : 9, k === 8 ? 4 : 7, '#c9b7f5'); } }
    if (k === 6) ell(g, c, c, 10, 10, C.ax);
    if (k === 7) { ring(52, 30); ell(g, c, c, 24, 24, C.ax); }
  }

  let raf = 0;
  function draw() {
    const W = cv.clientWidth || 600, s = W < 520 ? 1.25 : Math.min(2.1, W / 500), G = geo(W / s), Hr = Math.round(G.H * s), d = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(Hr * d)) { cv.width = Math.round(W * d); cv.height = Math.round(Hr * d); cv.style.height = Hr + 'px'; }
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, Hr);
    g.strokeStyle = 'rgba(130,150,200,.09)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { const y = Hr * (0.06 + i * 0.11); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 40) g.lineTo(x, y + Math.sin(x * 0.02 + i * 1.7) * 4); g.stroke(); }   /* endoneurial collagen, faint */
    g.setTransform(d * s, 0, 0, d * s, 0, 0); if (S.t < 1) scene(g, G, S.from, 1 - S.t); scene(g, G, S.k, S.t);
    g.setTransform(d, 0, 0, d, 0, 0); if (S.t >= 1) marks(g, G, S.k, s);
  }
  function tick() { S.t = Math.min(1, S.t + 0.07); draw(); if (S.t < 1) raf = requestAnimationFrame(tick); }
  function show(k, quiet) {
    k = Math.max(0, Math.min(PHASES.length - 1, k)); if (k !== S.k) { S.from = S.k; S.k = k; S.t = still ? 1 : 0; }
    const p = PHASES[k]; host.querySelectorAll('[data-k]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    $('cap').textContent = p.cap; $('lab').innerHTML = p.labels.map((l, i) => `<li><b>${i + 1}</b>${l[0]}</li>`).join('');
    $('time').innerHTML = (p.time ? cite(p.time) + ' ' : '') + 'Timing is approximate and from animal studies. Sources for this step:' + r(...p.refs);
    cv.setAttribute('aria-label', `${p.name}. ${p.cap}`); host.querySelector('[data-a="prev"]').setAttribute('aria-disabled', String(k === 0)); host.querySelector('[data-a="next"]').setAttribute('aria-disabled', String(k === PHASES.length - 1)); tv.setAttribute('aria-label', 'Cross-section below the lesion: ' + TRANS_ALT[k]);
    $('fact').innerHTML = cite(FACTS[S.fact % FACTS.length]); $('pond').innerHTML = cite(PONDER[S.fact % PONDER.length]);
    if (!quiet) $('sr').textContent = `${p.side ? 'Side panel' : 'Step ' + (k + 1)}: ${p.name}. ${p.cap}`;
    trans(k); cancelAnimationFrame(raf); S.t < 1 ? (raf = requestAnimationFrame(tick)) : draw();
  }
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.k) show(+d.k); else if (d.a === 'prev') show(S.k - 1); else if (d.a === 'next') show(S.k + 1); else if (d.a === 'fact') { S.fact++; show(S.k, true); } });
  if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(cv);
  show(0, true);
  return { state: S, show, draw };
}
