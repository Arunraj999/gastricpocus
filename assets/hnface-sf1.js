/* The turning face: the skin nerves of the face, scalp and neck on photographs of one man.
   Sixteen fixed views. On every view the same layers, locked together: photograph, coloured skin areas, nerves, numbers.
   Skin only: the pack has no view with "skull": true, so the fade control (Skin, Half, Skull and the slider) is not put on the page, its hint stays empty, and fade() and the fade option do nothing.
   The skull code below is kept as it was and runs only for a pack whose views say "skull": true (skull picture k and nerves-on-skull layer m per view).
   Self-contained: no library. Loads only its own files from media/model3d/hn/head_sf1/fig/ (figure.json, then the pictures of one view at a time).
   Use:  import { mountFaceSF1 } from './assets/hnface-sf1.js';  mountFaceSF1(document.getElementById('face-sf1'));
   Options: { v: cache key, view: 0..15, fade: 0..1, select: '6' | '6a', labels: true, areas: true }                                                   */
const PACK = new URL('../media/model3d/hn/head_sf1/fig/', import.meta.url), ROOT = new URL('../', import.meta.url);
const W = 898, H = 1122, NV = 16;
const CSS = `
.sf1{--pn:#0d131b;--ln:#233145;--tx:#dbe4ee;--mut:#a3b3c4;color:var(--tx);background:#070a0f;border-radius:14px;padding:12px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,330px);gap:12px;align-items:start;text-align:left}
.sf1 *{box-sizing:border-box}
:where(.sf1) button{font:inherit;color:inherit}
.sf1-main{min-width:0}
.sf1-stage{position:relative;width:100%;max-width:740px;margin:0 auto;aspect-ratio:898/1122;background:#04060a;border-radius:10px;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;outline:none}
.sf1-stage.drag{cursor:grabbing}
.sf1-stage:focus-visible{box-shadow:0 0 0 2px #7fb2ff}
.sf1-stage canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}
.sf1-skin{position:absolute;left:0;top:0;width:100%;height:100%}
.sf1-tint{filter:blur(.6px)}
.sf1.noareas .sf1-tint{display:none}
.sf1-labels,.sf1-names{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.sf1.nolabels .sf1-labels{display:none}
.sf1-num{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;font-weight:600;font-size:var(--nf,11px);line-height:1;padding:.24em .4em;min-width:1.7em;border-radius:4px;border:1px solid rgba(255,255,255,.32);background:rgba(8,12,18,.8);color:#f5edd8;cursor:pointer;text-align:center;white-space:nowrap}
.sf1-num:hover,.sf1-num:focus-visible{border-color:#fff;outline:none}
.sf1-num[aria-pressed="true"]{background:#f0c24b;color:#14100a;border-color:#fff}
.sf1-num.dim{opacity:.5}
.sf1-num.txt{font-weight:500;min-width:0;padding:.28em .55em;line-height:1.15}
.sf1-stage.narrow .sf1-num.txt{white-space:normal;width:30%;}
.sf1-name{position:absolute;font-size:var(--of,11px);line-height:1.22;color:#e9eef5;background:rgba(14,19,27,.9);border:1px solid #33455c;border-radius:4px;padding:.18em .45em;white-space:nowrap}
.sf1-lead{position:absolute;height:1px;background:rgba(233,238,245,.7);transform-origin:0 50%}
.sf1-ring{position:absolute;transform:translate(-50%,-50%);border:1.5px solid #fff;border-radius:50%;background:none;box-shadow:0 0 0 1px rgba(0,0,0,.5)}
.sf1-load{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:var(--mut);font-size:14px}
.sf1-arrow{position:absolute;bottom:10px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(8,12,18,.72);color:#fff;font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 0 3px}
.sf1-arrow:hover,.sf1-arrow:focus-visible{background:rgba(30,44,62,.95);outline:none;border-color:#fff}
.sf1-prev{left:10px}.sf1-next{right:10px}
.sf1-where{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);font-size:12.5px;color:#e6edf5;background:rgba(8,12,18,.72);border-radius:999px;padding:3px 11px;white-space:nowrap;pointer-events:none}
.sf1-bar{max-width:740px;margin:10px auto 0;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
.sf1-fade{display:flex;align-items:center;gap:6px;flex:1 1 300px;min-width:0}
.sf1-fade input{flex:1 1 90px;min-width:70px;accent-color:#f0c24b}
.sf1-btn{border:1px solid var(--ln);background:var(--pn);border-radius:999px;padding:6px 12px;font-size:13.5px;cursor:pointer;white-space:nowrap}
.sf1-btn:hover,.sf1-btn:focus-visible{border-color:#7f95ad;outline:none}
.sf1-btn[aria-pressed="true"]{background:#e8eef6;color:#0b1017;border-color:#e8eef6}
.sf1-btn:disabled,.sf1-fade input:disabled{opacity:.42;cursor:default}
.sf1-hint{flex:1 1 100%;margin:0;font-size:12.5px;color:var(--mut)}
.sf1-cap{max-width:740px;margin:8px auto 0;font-size:12.5px;color:var(--mut)}
.sf1-side{min-width:0}
.sf1-card{background:var(--pn);border:1px solid var(--ln);border-radius:10px;padding:12px 14px}
.sf1-card h3{margin:0 0 2px;font-size:17px;line-height:1.25;color:#fff;display:flex;gap:8px;align-items:baseline}
.sf1-card .no{display:inline-block;min-width:1.9em;text-align:center;font-weight:700;font-size:14px;background:#f0c24b;color:#14100a;border-radius:5px;padding:1px 5px;flex:none}
.sf1-card .grp{margin:0 0 8px;font-size:13px;color:var(--mut);display:flex;gap:6px;align-items:center}
.sf1-chip{width:12px;height:12px;border-radius:3px;display:inline-block;flex:none;border:1px solid rgba(255,255,255,.35)}
.sf1-card dl{margin:0}
.sf1-card dt{font-size:11.5px;letter-spacing:.05em;text-transform:uppercase;color:#8fa3b8;margin-top:8px}
.sf1-card dd{margin:1px 0 0;font-size:14px}
.sf1-card dd.block{color:#ffe9a8;font-weight:600;margin-top:10px}
.sf1-card dd a{color:#9cc4ff;display:inline-block;margin:3px 10px 0 0;font-weight:400}
.sf1-card p{margin:0;font-size:14px}
.sf1-br{display:block;width:100%;text-align:left;background:none;border:0;border-radius:5px;padding:3px 4px;margin:0 -4px;cursor:pointer;font-size:14px}
.sf1-br:hover,.sf1-br:focus-visible{background:#18222f;outline:none}
.sf1-br b{color:#f0c24b;margin-right:6px}
.sf1-all{margin-top:10px}
.sf1-key{grid-column:1/-1;background:var(--pn);border:1px solid var(--ln);border-radius:10px;padding:10px 12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:6px 18px}
.sf1-key h4{margin:0 0 4px;font-size:13px;line-height:1.3;color:#fff;display:flex;gap:7px;align-items:flex-start}
.sf1-key h4 .sf1-chip{margin-top:3px}
.sf1-key .sf1-card{margin:6px 0 10px}
.sf1-row{display:flex;gap:7px;align-items:baseline;width:100%;text-align:left;background:none;border:0;border-radius:5px;padding:2.5px 4px;cursor:pointer;font-size:13.5px}
.sf1-row:hover,.sf1-row:focus-visible{background:#18222f;outline:none}
.sf1-row .k{flex:none;min-width:2.1em;font-weight:700;color:#f0c24b;font-variant-numeric:tabular-nums}
.sf1-row.sub{padding-left:18px;font-size:12.5px;color:#c3cfdb}
.sf1-row.sub .k{min-width:2.4em;font-weight:600}
.sf1-row[aria-pressed="true"]{background:#24344a;color:#fff}
.sf1-notes{grid-column:1/-1;font-size:12.5px;color:var(--mut)}
.sf1-notes p{margin:0 0 3px}
.sf1-notes .st{color:#ffcf7a}
@media (max-width:860px){.sf1{grid-template-columns:minmax(0,1fr);padding:8px;border-radius:10px}.sf1-arrow{width:36px;height:36px;bottom:8px}.sf1-where{bottom:13px;font-size:12px}}
`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function mountFaceSF1(host, opts = {}) {
  const ver = opts.v ? '?v=' + encodeURIComponent(opts.v) : '';
  if (!document.getElementById('sf1-css')) { const st = el('style'); st.id = 'sf1-css'; st.textContent = CSS; document.head.appendChild(st); }
  const D = await (await fetch(new URL('figure.json' + ver, PACK))).json();
  const items = new Map(D.items.map(i => [i.c, i])), nerves = new Map(D.nerves.map(n => [n.n, n])), groups = new Map(D.groups.map(g => [g.id, g]));
  const areaTint = [], areaNerve = []; D.nerves.forEach(n => { areaTint[n.area] = n; areaNerve[n.area] = n; });
  const TS = D.tintsel || { chosen: 1.3, others: 0.35 };
  const label = c => { const i = items.get(c); return i.nonum ? '' : i.n + i.l; };

  /* ---------- the parts of the page ---------- */
  const root = el('div', 'sf1'); host.textContent = ''; host.appendChild(root);
  const main = el('div', 'sf1-main'), side = el('aside', 'sf1-side'), key = el('div', 'sf1-key'), notes = el('div', 'sf1-notes'); root.append(main, side, key, notes);
  const stage = el('div', 'sf1-stage'); stage.tabIndex = 0; stage.setAttribute('role', 'application');
  stage.setAttribute('aria-label', 'Photographs of a man\'s head with the skin nerves of the face, scalp and neck and the skin each one supplies. Drag, or use the arrow keys, to turn the head.');
  const mk = cls => { const c = el('canvas', cls); c.width = W; c.height = H; return c; };
  const cSkull = mk('sf1-skullpic'), cNerveK = mk('sf1-nk'), skin = el('div', 'sf1-skin'), cPhoto = mk('sf1-photo'), cTint = mk('sf1-tint'), cNerveS = mk('sf1-ns');
  const names = el('div', 'sf1-names'), labels = el('div', 'sf1-labels'), loadMsg = el('div', 'sf1-load', 'Loading'), where = el('div', 'sf1-where');
  const prev = el('button', 'sf1-arrow sf1-prev', '&#8249;'), next = el('button', 'sf1-arrow sf1-next', '&#8250;'); prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Turn the head one step'); next.setAttribute('aria-label', 'Turn the head one step the other way');
  skin.append(cPhoto, cTint); stage.append(cSkull, skin, cNerveK, cNerveS, names, labels, where, prev, next, loadMsg);
  const bar = el('div', 'sf1-bar'), fadeBox = el('div', 'sf1-fade'), range = el('input'); range.type = 'range'; range.min = 0; range.max = 100; range.value = 0; range.setAttribute('aria-label', 'Fade from the skin to the skull');
  const stops = [['Skin', 0], ['Half', 0.5], ['Skull', 1]].map(([t, val]) => { const b = el('button', 'sf1-btn', t); b.type = 'button'; b.onclick = () => setFade(val); return b; });
  fadeBox.append(stops[0], range, stops[1], stops[2]);
  const bLab = el('button', 'sf1-btn', 'Numbers'), bAr = el('button', 'sf1-btn', 'Areas'); bLab.type = bAr.type = 'button';
  const hint = el('p', 'sf1-hint'), anySkull = D.views.some(v => v.skull); if (anySkull) bar.append(fadeBox); bar.append(bLab, bAr, hint);
  const cap = el('p', 'sf1-cap', esc(D.caption)); main.append(stage, bar, cap);
  const card = el('div', 'sf1-card'); card.setAttribute('aria-live', 'polite'); side.append(card);
  notes.innerHTML = D.notes.map(n => '<p>' + esc(n) + '</p>').join('') + '<p>' + esc(D.credit) + '</p><p class="st">' + esc(D.status) + '</p>';
  for (const g of D.groups) {
    const box = el('div'), h = el('h4', null, '<span class="sf1-chip" style="background:' + g.colour + '"></span><span>' + esc(g.name) + '</span>'); box.append(h);
    for (const num of g.nerves) { const n = nerves.get(num); box.append(row(n.c, false)); for (const k of n.kids) box.append(row(k, true)); }
    key.append(box);
  }
  function row(c, sub) { const i = items.get(c), b = el('button', 'sf1-row' + (sub ? ' sub' : ''), '<span class="k">' + (esc(label(c)) || '&middot;') + '</span><span>' + esc(i.name) + '</span>'); b.type = 'button'; b.dataset.c = c; b.setAttribute('aria-pressed', 'false'); b.onclick = () => choose(sel === c ? 0 : c, b); return b; }

  /* ---------- state ---------- */
  let vi = Math.min(NV - 1, Math.max(0, opts.view | 0)), fade = 0, sel = 0, cur = null, tok = 0, boneSet = false, labelsOn = opts.labels !== false, areasOn = opts.areas !== false;
  const xP = cPhoto.getContext('2d'), xT = cTint.getContext('2d'), xS = cNerveS.getContext('2d'), xK = cNerveK.getContext('2d'), xB = cSkull.getContext('2d');
  const cache = new Map();
  const img = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => rej(new Error('A picture of the figure did not load.')); i.src = new URL(src + ver, PACK).href; });
  const pix = im => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
  const dist = (a, b) => { const d = Math.abs(a - b); return Math.min(d, NV - d); };
  function load(i) {
    if (!cache.has(i)) { const v = D.views[i]; cache.set(i, (async () => { const [p, a, n] = await Promise.all([img('p' + v.id + '.jpg'), img('a' + v.id + '.png'), img('n' + v.id + '.png')]); const pd = pix(p), lum = new Uint8Array(W * H); for (let j = 0, k = 0; j < lum.length; j++, k += 4) lum[j] = (pd[k] * 77 + pd[k + 1] * 150 + pd[k + 2] * 29) >> 8; return { i, v, p, lum, a: pix(a), n: pix(n), k: null, m: null, kp: null }; })()); cache.get(i).catch(() => cache.delete(i)); }
    return cache.get(i);
  }
  async function loadSkull(i) { const d = await load(i); if (d.v.skull && !d.k) { if (!d.kp) d.kp = Promise.all([img('k' + d.v.id + '.webp'), img('m' + d.v.id + '.png')]).then(([k, m]) => { d.m = pix(m); d.k = k; }); await d.kp; } return d; }
  const trim = () => { for (const i of [...cache.keys()]) if (dist(i, vi) > 2) cache.delete(i); };

  /* ---------- painting ---------- */
  const selCodes = () => { if (!sel) return null; const i = items.get(sel); return new Set(i.l ? [sel] : [sel, ...nerves.get(i.nerve).kids]); };
  function paintTint() {
    const im = xT.createImageData(W, H), o = im.data, a = cur.a, L = cur.lum, selA = sel ? nerves.get(items.get(sel).nerve).area : 0;
    for (let j = 0, k = 0; j < W * H; j++, k += 4) {
      const id = a[k], st = a[k + 1]; if (!id || !st) continue; const n = areaTint[id]; if (!n) continue; const c = n.tint, y = Math.min(1, L[j] / 255 * n.gain); let r = c[0] * y, g = c[1] * y, b = c[2] * y; const m = Math.max(r, g, b);
      if (m > 1) { const t = (1 - y) / (m - y); r = y + (r - y) * t; g = y + (g - y) * t; b = y + (b - y) * t; }
      o[k] = r * 255; o[k + 1] = g * 255; o[k + 2] = b * 255; o[k + 3] = Math.min(0.85, n.alpha * (selA ? (id === selA ? TS.chosen : TS.others) : 1)) * st;
    }
    xT.putImageData(im, 0, 0);
  }
  function paintNerves(ctx, map) {
    const im = ctx.createImageData(W, H), o = im.data, S = selCodes();
    for (let k = 0; k < W * H * 4; k += 4) { const al = map[k + 2]; if (!al) continue; const s = map[k] / 255; let f = 1, a = al * 0.95; if (S) { if (S.has(map[k + 1])) f = 1.1; else { f = 0.66; a = al * 0.5; } } o[k] = (84 + 158 * s) * f; o[k + 1] = (60 + 142 * s) * f; o[k + 2] = (18 + 92 * s) * f; o[k + 3] = a; }
    ctx.putImageData(im, 0, 0);
  }
  function paintAll() { if (!cur) return; xP.drawImage(cur.p, 0, 0, W, H); paintTint(); paintNerves(xS, cur.n); xB.clearRect(0, 0, W, H); xK.clearRect(0, 0, W, H); if (cur.k) { xB.drawImage(cur.k, 0, 0, W, H); paintNerves(xK, cur.m); } }
  function applyFade() {
    const can = !!(cur && cur.v.skull), t = can && cur.k ? fade : 0;
    const bs = t > 0.5 && !!(cur && cur.v.labels.bone); if (bs !== boneSet) { boneSet = bs; place(); }
    skin.style.opacity = String(1 - t); cNerveS.style.opacity = String(1 - sstep(0.5, 1, t)); cNerveK.style.opacity = String(sstep(0, 0.5, t)); cSkull.style.opacity = t > 0 ? '1' : '0'; names.style.opacity = String(sstep(0.55, 0.9, t));
    range.value = Math.round(fade * 100); range.disabled = !can; stops[1].disabled = stops[2].disabled = !can;
    stops.forEach((b, j) => b.setAttribute('aria-pressed', String(Math.abs(fade - [0, 0.5, 1][j]) < 0.02)));
    hint.textContent = can || !anySkull ? '' : 'Turn to the front, a side or the back to fade from the skin to the skull.';
  }
  function place() {
    if (!cur) return; const sw = stage.clientWidth || W, wide = sw >= 600, S = selCodes(), selN = sel ? items.get(sel).nerve : 0; labels.textContent = ''; names.textContent = ''; stage.classList.toggle('narrow', !wide);
    stage.style.setProperty('--nf', (wide ? Math.min(12.5, Math.max(10, sw * 0.0148)) : Math.min(13, Math.max(11, sw * 0.031))).toFixed(2) + 'px'); stage.style.setProperty('--of', (wide ? Math.min(13, Math.max(10, sw * 0.0158)) : Math.min(12.5, Math.max(11, sw * 0.031))).toFixed(2) + 'px');
    const set = (boneSet && cur.v.labels.bone ? cur.v.labels.bone : cur.v.labels.skin)[wide ? 'wide' : 'narrow'];
    for (const r of set) {
      const i = items.get(r.c); if (!wide && i.l && i.nerve !== selN) continue;
      const b = el('button', 'sf1-num' + (i.nonum ? ' txt' : '') + (S && !S.has(r.c) && r.c !== nerves.get(selN).c ? ' dim' : '')); b.type = 'button'; b.textContent = r.t; b.style.left = (r.x * 100) + '%'; b.style.top = (r.y * 100) + '%';
      b.setAttribute('aria-label', i.nonum ? i.name : r.t + ', ' + i.name + (i.l ? ', branch of the ' + nerves.get(i.nerve).name.toLowerCase() : '')); b.setAttribute('aria-pressed', String(sel === r.c)); b.onclick = e => { e.stopPropagation(); choose(sel === r.c ? 0 : r.c); }; labels.appendChild(b);
    }
    if (cur.v.names) {
      const sh = sw * H / W;
      for (const r of cur.v.names[wide ? 'wide' : 'narrow']) {
        const box = el('div', 'sf1-name', r.lines.map(esc).join('<br>')); box.style.left = (r.x * 100) + '%'; box.style.top = (r.y * 100) + '%';
        const x1 = r.ox * sw, y1 = r.oy * sh, rr = Math.max(4, r.r * sw), ld = el('div', 'sf1-lead'), ring = el('div', 'sf1-ring'); ring.style.left = x1 + 'px'; ring.style.top = y1 + 'px'; ring.style.width = ring.style.height = (2 * rr) + 'px'; names.append(ld, ring, box);
        const bx = r.x * sw, by = r.y * sh, x0 = Math.min(Math.max(x1, bx), bx + box.offsetWidth), y0 = Math.min(Math.max(y1, by), by + box.offsetHeight), len = Math.hypot(x1 - x0, y1 - y0);   /* the leader runs from the edge of the name to the edge of the ring */
        ld.style.left = x0 + 'px'; ld.style.top = y0 + 'px'; ld.style.width = Math.max(0, len - rr) + 'px'; ld.style.transform = 'rotate(' + Math.atan2(y1 - y0, x1 - x0) + 'rad)';
      }
    }
  }
  async function show(i, keepFade) {
    const my = ++tok; vi = ((i % NV) + NV) % NV; const v = D.views[vi]; if (!v.skull) fade = 0;
    let d; try { d = await (fade > 0.01 && v.skull ? loadSkull(vi) : load(vi)); } catch (e) { if (my === tok) { loadMsg.textContent = e.message; loadMsg.hidden = false; } return; }
    if (my !== tok) return; cur = d; loadMsg.hidden = true; paintAll(); boneSet = fade > 0.5 && !!d.k && !!v.labels.bone; applyFade(); place(); where.textContent = v.title; trim();
    for (const j of [vi + 1, vi - 1]) load(((j % NV) + NV) % NV).catch(() => {});
  }
  function step(dir) { let i = vi, n = 0; do { i = (i + dir + NV) % NV; n++; } while (fade > 0.02 && !D.views[i].skull && n < NV); return show(i, true); }
  async function setFade(t) {
    if (!cur || !cur.v.skull) return; fade = Math.min(1, Math.max(0, t));
    if (fade > 0.01 && !cur.k) { const my = tok; await loadSkull(vi).catch(() => {}); if (my !== tok) return; if (cur.k) { xB.drawImage(cur.k, 0, 0, W, H); paintNerves(xK, cur.m); } }
    applyFade();
  }
  function choose(c, fromRow) {
    sel = c || 0;
    if (sel && fromRow && window.matchMedia && window.matchMedia('(max-width:860px)').matches) fromRow.after(card); else if (card.parentNode !== side) side.append(card);
    if (cur) { paintTint(); paintNerves(xS, cur.n); if (cur.k) paintNerves(xK, cur.m); place(); }
    key.querySelectorAll('.sf1-row').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.c === sel))); fillCard();
  }
  function fillCard() {
    if (!sel) { card.innerHTML = '<h3>' + esc(D.title) + '</h3><p>' + esc(D.intro) + '</p>'; return; }
    const it = items.get(sel), n = nerves.get(it.nerve), g = groups.get(n.group); let h = '<h3>' + (label(sel) ? '<span class="no">' + esc(label(sel)) + '</span>' : '') + '<span>' + esc(it.name) + '</span></h3>';
    h += '<p class="grp"><span class="sf1-chip" style="background:' + g.colour + '"></span><span>' + (it.l ? 'Branch of the ' + esc(n.name.charAt(0).toLowerCase() + n.name.slice(1)) + ' (' + n.n + '). ' : '') + esc(g.name) + '</span></p><dl>';
    if (it.l) h += '<dt>Course</dt><dd>' + esc(it.line) + '</dd>';
    if (n.roots) h += '<dt>Roots</dt><dd>' + esc(n.roots) + '</dd>';
    h += '<dt>' + (it.l ? 'The nerve comes out' : 'Comes out') + '</dt><dd>' + esc(n.out) + '</dd><dt>' + (it.l ? 'Skin supplied by the nerve' : 'Skin supplied') + '</dt><dd>' + esc(n.skin) + '</dd>';
    if (!it.l && n.kids.length) h += '<dt>Branches</dt><dd>' + n.kids.map(k => '<button type="button" class="sf1-br" data-c="' + k + '"><b>' + esc(label(k)) + '</b>' + esc(items.get(k).name) + '. ' + esc(items.get(k).line) + '</button>').join('') + '</dd>';
    if (!it.l && n.variation) h += '<dt>Variation</dt><dd>' + esc(n.variation) + '</dd>';
    if (n.block) h += '<dd class="block">' + esc(n.block) + '</dd>' + (n.links && n.links.length ? '<dd>' + n.links.map(l => '<a href="' + esc(new URL(l.href, ROOT).href) + '">' + esc(l.text) + '</a>').join('') + '</dd>' : '');
    h += '</dl><button type="button" class="sf1-btn sf1-all">Show all nerves</button>' + (it.l ? ' <button type="button" class="sf1-btn sf1-all" data-c="' + n.c + '">' + esc(n.n + ' ' + n.name) + '</button>' : '');
    card.innerHTML = h; card.querySelectorAll('[data-c]').forEach(b => b.onclick = () => choose(+b.dataset.c)); card.querySelector('.sf1-all:not([data-c])').onclick = () => choose(0);
  }

  /* ---------- controls ---------- */
  range.oninput = () => setFade(range.value / 100);
  const toggles = () => { root.classList.toggle('nolabels', !labelsOn); root.classList.toggle('noareas', !areasOn); bLab.setAttribute('aria-pressed', String(labelsOn)); bAr.setAttribute('aria-pressed', String(areasOn)); bLab.textContent = 'Numbers ' + (labelsOn ? 'on' : 'off'); bAr.textContent = 'Areas ' + (areasOn ? 'on' : 'off'); };
  bLab.onclick = () => { labelsOn = !labelsOn; toggles(); }; bAr.onclick = () => { areasOn = !areasOn; toggles(); };
  prev.onclick = e => { e.stopPropagation(); step(-1); }; next.onclick = e => { e.stopPropagation(); step(1); };
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } else if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } else if (e.key === 'Escape') choose(0); });
  let drag = null;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, n: 0, moved: false, id: e.pointerId }; });
  stage.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.moved = true; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (_) {} } if (!drag.moved) return; const n = Math.trunc(dx / Math.max(30, stage.clientWidth / 13)); if (n !== drag.n) { step(n > drag.n ? 1 : -1); drag.n += n > drag.n ? 1 : -1; } });
  const up = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; stage.classList.remove('drag'); if (d.moved || e.type === 'pointercancel' || !cur) return; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return; const r = stage.getBoundingClientRect(); pick((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, W / r.width); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  function pick(x, y, inv) {
    const useK = fade > 0.5 && cur.m, map = useK ? cur.m : cur.n, R = Math.round(Math.max(6, 9 * inv)), cx = Math.round(x), cy = Math.round(y); let best = 0, bd = 1e9;
    if (!useK && cx >= 0 && cy >= 0 && cx < W && cy < H && cur.a[(cy * W + cx) * 4 + 2] > 127) return choose(0);   /* the open eye */
    for (let yy = Math.max(0, cy - R); yy <= Math.min(H - 1, cy + R); yy++) for (let xx = Math.max(0, cx - R); xx <= Math.min(W - 1, cx + R); xx++) { const k = (yy * W + xx) * 4; if (map[k + 2] > 60 && map[k + 1]) { const d = (xx - cx) * (xx - cx) + (yy - cy) * (yy - cy); if (d < bd && d <= R * R) { bd = d; best = map[k + 1]; } } }
    if (best) return choose(best === sel ? 0 : best);
    if (areasOn && fade < 0.6 && cx >= 0 && cy >= 0 && cx < W && cy < H) { const k = (cy * W + cx) * 4, n = cur.a[k] && cur.a[k + 1] > 60 ? areaNerve[cur.a[k]] : null; if (n) return choose(n.c === sel ? 0 : n.c); }
    choose(0);
  }
  if (typeof ResizeObserver !== 'undefined') { let w0 = 0; new ResizeObserver(() => { const w = stage.clientWidth; if (w !== w0) { w0 = w; place(); } }).observe(stage); } else window.addEventListener('resize', place);

  /* ---------- start ---------- */
  toggles(); fillCard();
  if (opts.fade && D.views[vi].skull) fade = Math.min(1, Math.max(0, +opts.fade));
  await show(vi, true);
  if (opts.select) { const m = String(opts.select).match(/^(\d+)([a-e]?)$/), it = m && D.items.find(i => i.n === +m[1] && i.l === m[2]); if (it) choose(it.c); }
  return { data: D, view: i => show(i, true), step, fade: setFade, select: choose, state: () => ({ view: vi, fade, select: sel ? label(sel) : '', skull: !!(cur && cur.k) }) };
}
