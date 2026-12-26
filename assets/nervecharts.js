/* NORA² nerve anatomy charts. Own work for NORA². Plain canvas, no library.
   mountShareChart: neural tissue as a share of the area inside the sciatic epineurium at four levels (the page's own numbers and citation).
   The disc is a proportional-area diagram: the pale circles together cover the stated share of the disc. It is not a drawing of a nerve. */
export const LEVELS = [{ id: 'midgluteal', name: 'Midgluteal', share: 67 }, { id: 'subgluteal', name: 'Subgluteal', share: 57 }, { id: 'midfemoral', name: 'Midfemoral', share: 46 }, { id: 'popliteal', name: 'Popliteal', share: 46 }];
const FONT = '"Plus Jakarta Sans","Segoe UI",Helvetica,Arial,sans-serif', MONO = '"DM Mono",ui-monospace,Menlo,monospace', TAU = Math.PI * 2;
/* fixed hexagonal layout of circle centres inside a unit disc (spacing 0.27, so circles of radius up to 0.135 never touch) */
export const CENTRES = (() => { const out = [], sp = 0.27; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * sp, y = j * sp * 0.866; if (Math.hypot(x, y) <= 0.865) out.push([x, y]); } return out; })();
export const radiusFor = share => Math.sqrt(share / 100 / CENTRES.length);   /* total circle area = share of the unit disc */
const CSS = `
.nc2{background:#0B1020;border:1px solid #223055;border-radius:18px;color:#EAF0FF;font-family:${FONT};overflow:hidden}.nc2 *{box-sizing:border-box}
.nc2-head{padding:16px 18px 6px}.nc2-head h3{margin:0 0 6px;font-size:1.18rem;color:#fff}.nc2-key{margin:0;font-size:1.02rem;line-height:1.45;color:#fff;max-width:72ch}.nc2-key b{color:#F6B92B}
.nc2-tag{display:inline-block;margin:10px 0 0;padding:3px 9px;border-radius:999px;background:#F6B92B;color:#0B1020;font:700 .68rem ${MONO};letter-spacing:.06em;text-transform:uppercase}
.nc2-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0;align-items:center}.nc2-stage{padding:10px 14px}.nc2-stage canvas{display:block;width:100%;max-width:420px;height:auto;margin:0 auto}
.nc2-side{padding:12px 18px 16px;border-left:1px solid #1B274A}.nc2-big{font:700 3.2rem ${MONO};line-height:1;color:#F1E6DA}.nc2-big small{font:600 1rem ${FONT};color:#C9D5EE;margin-left:8px}
.nc2-lv{display:grid;gap:8px;margin:14px 0 0}.nc2 button{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;width:100%;text-align:left;font:600 .92rem ${FONT};color:#EAF0FF;background:#141D3A;border:1px solid #2B3A66;border-radius:12px;padding:9px 12px;cursor:pointer;min-height:44px}
.nc2 button b{font:700 .9rem ${MONO}}.nc2 button i{grid-column:1 / 3;height:6px;border-radius:3px;background:#1B274A;overflow:hidden;display:block}.nc2 button i u{display:block;height:100%;border-radius:3px;background:#F1E6DA}
.nc2 button[aria-pressed="true"]{background:#fff;color:#0B1020;border-color:#fff}.nc2 button[aria-pressed="true"] i{background:#C9D0E2}.nc2 button[aria-pressed="true"] i u{background:#0B1020}.nc2 button:focus-visible{outline:3px solid #F6B92B;outline-offset:2px}
.nc2-foot{padding:0 18px 16px}.nc2-box{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#111A36;border:1px solid #2B3A66;font-size:.92rem;line-height:1.45}.nc2-box b{color:#3FE0F0}.nc2-box.p b{color:#F6B92B}
.nc2-note{margin:10px 0 0;font-size:.8rem;line-height:1.4;color:#B9C6E4}.nc2 a.cite{font:600 .68rem ${MONO};background:#F6B92B;color:#0B1020;border-radius:999px;padding:1px 6px;margin-left:3px;text-decoration:none}
@media (max-width:760px){.nc2-body{grid-template-columns:1fr}.nc2-side{border-left:0;border-top:1px solid #1B274A}}
.nc2{container-type:inline-size}@container (max-width:640px){.nc2-body{grid-template-columns:1fr}.nc2-side{border-left:0;border-top:1px solid #1B274A}}`;
const citer = refs => (...keys) => [...new Set(keys.flatMap(k => (refs && refs[k] != null ? [].concat(refs[k]) : [])))].map(n => `<a class="cite" href="#ref-${n}">${n}</a>`).join('');

export function mountShareChart(host, opts = {}) {
  if (!document.getElementById('nc2-css')) { const s = document.createElement('style'); s.id = 'nc2-css'; s.textContent = CSS; document.head.appendChild(s); }
  const c = citer(opts.refs), calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, S = { i: 0, show: LEVELS[0].share };
  host.innerHTML = `<div class="nc2"><div class="nc2-head"><h3>Proportion of neural tissue at different levels of the sciatic nerve</h3><p class="nc2-key">Neural tissue occupies a smaller proportion of the cross-sectional area within the epineurium nearer the knee.${c('share')}</p><span class="nc2-tag">Choose a level</span></div>
<div class="nc2-body"><div class="nc2-stage"><canvas role="img"></canvas></div>
<div class="nc2-side"><div class="nc2-big"><span class="nc2-v"></span><small>neural tissue</small></div><div class="nc2-lv" role="group" aria-label="Level along the sciatic nerve">${LEVELS.map((l, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}"><span>${l.name}</span><b>${l.share}%</b><i><u style="width:${l.share}%"></u></i></button>`).join('')}</div></div></div>
<div class="nc2-foot"><div class="nc2-box"><b>Ratio of neural to non-neural tissue.</b> The authors summarise it as about 2 parts neural to 1 part non-neural at the two upper levels, and about 1 to 1 at the two lower levels.${c('share')} In 17 cadavers the sciatic nerve held 27 to 70 fascicles.${c('count')}</div>
<div class="nc2-box p"><b>Points to ponder.</b> <b>What lies inside the epineurium apart from neural tissue?</b> At the popliteal level, about half of the area inside the epineurium is non-neural.${c('share')} The non-neural tissue includes collagen, fat and blood vessels between the fascicles.</div>
<p class="nc2-note">Neural tissue as a share of the area inside the epineurium, measured in five cadavers.${c('share')} The disc is a diagram of area only: the pale circles together cover that share of the disc. It is not a drawing of the nerve.</p><p class="nc2-sr" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"></p></div></div>`;
  const el = host.firstElementChild, cv = el.querySelector('canvas'), val = el.querySelector('.nc2-v'); let raf = 0;
  function draw() { raf = 0; S.show = calm || Math.abs(S.show - LEVELS[S.i].share) < 0.15 ? LEVELS[S.i].share : S.show + (LEVELS[S.i].share - S.show) * 0.14;
    const w = Math.max(220, Math.min(420, cv.clientWidth || 360)), d = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = cv.height = Math.round(w * d); } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, w);
    const R = w * 0.44, cx = w / 2, cy = w / 2, g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R); g.addColorStop(0, '#F2D377'); g.addColorStop(1, '#C99A3C'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); x.strokeStyle = '#F7E9C8'; x.lineWidth = 3; x.stroke();
    const r = radiusFor(S.show) * R; for (const [px, py] of CENTRES) { const X = cx + px * R, Y = cy + py * R, q = x.createRadialGradient(X - r * 0.3, Y - r * 0.3, r * 0.1, X, Y, r); q.addColorStop(0, '#FFFBF4'); q.addColorStop(1, '#E3D3BF'); x.fillStyle = q; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
    val.textContent = Math.round(S.show) + '%'; cv.setAttribute('aria-label', `Area diagram for the ${LEVELS[S.i].name.toLowerCase()} level: pale circles cover ${LEVELS[S.i].share} per cent of the disc.`);
    if (S.show !== LEVELS[S.i].share) raf = requestAnimationFrame(draw); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  el.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; S.i = +b.dataset.i; el.querySelectorAll('button[data-i]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); el.querySelector('.nc2-sr').textContent = `${LEVELS[S.i].name || LEVELS[S.i].k || LEVELS[S.i].label}: ${LEVELS[S.i].share}% neural tissue`; kick(); });
  if ('ResizeObserver' in window) new ResizeObserver(kick).observe(cv); else window.addEventListener('resize', kick); kick();
  return { state: S, pick: i => el.querySelector(`button[data-i="${i}"]`).click(), draw };
}
