/* NORA² nerve injury: how a needle and an injection can damage a nerve, in six steps (three.js). Own work for NORA².
   A pathology lesson for the nerve injury page only. (The healthy-nerve figures never show a needle in the nerve.)
   One nerve opened lengthwise: the epineurium with its fat, five fascicles each in its perineurium, and a needle that comes from above.
   Every statement carries its source and the kind of evidence: ANIMAL (species named), CADAVER or PATIENTS.
   Facts and wording follow docs/nora2-ai/foundations/ni-needle-facts.md (drawing sheet, six panels). No pressure threshold, no dose,
   no "safe" zone. Illustrative schematic, constructed from published descriptions; nothing is traced or copied from any picture. */
import * as THREE from './vendor/three.module.min.js';
import { fibCanvas, fatCanvas } from './nervekit.js';
import { sweep, rim, endFace, lump, ss, hash, noise1, citer, ensureCss } from './injury3d.js';

const TAU = Math.PI * 2;
export const ND = { L: 36, REo: 19, wall: 2.2, A0: Math.PI - 0.32, A1: TAU + 0.32, zN: 3.5, xT: 2, tilt: 0.5 };
/* the fascicles: centre (y, z) and radius. F0 is the one under the needle. */
export const FASC = [{ y: 5.5, z: 0.8, r: 3.9 }, { y: -5.5, z: -1.5, r: 4.6 }, { y: 0.8, z: -10.5, r: 3.6 }, { y: 11.5, z: -7.5, r: 2.4 }, { y: -10, z: -9, r: 2.5 }, { y: 12.5, z: -1.5, r: 2.0 }, { y: -13, z: -3, r: 1.9 }];
/* where the needle tip is at each step (height y; the tip stays in the plane z = ND.zN) */
export const TIP = { 1: 28, 2: 16.5, 3: 12.4, 4: 6.3, 5: 6.3, 6: 44 };
export const STEPS = [
  { n: 1, chip: 'Approach', head: 'Needle paths towards and alongside the nerve', labels: ['A path straight at the nerve', 'A path beside the nerve', 'Epineurium', 'Fascicle in its perineurium', 'Fat between the fascicles'],
    ev: [['CADAVER', 'Aiming straight at the nerve, the operator saw injection inside the nerve in 58% of blocks; with a path beside it, 12%. On histology, 83% and 14%. No injection inside a fascicle was seen. The needle was pushed about 1 mm past the edge of the nerve on purpose.', ['N22']]] },
  { n: 2, chip: 'Pressing', head: 'The tip presses on the nerve', labels: ['Epineurium pushed in', 'Fascicles intact', 'Needle tip, still outside'],
    ev: [['ANIMAL', 'Pig: pressing the needle against the nerve without entering it caused more injury than contact without force. Myelin damage and bleeding inside the nerve followed forced contact only.', ['N15']],
      ['PATIENTS', 'Sixteen patients: when the needle was advanced until it moved an interscalene root slightly, the opening pressure was high in 35 of 36 injections. Injury was not measured.', ['N28']],
      ['ANIMAL', 'Pig: seeking a twitch at a very low current brought the needle into contact with the nerve far more often than a higher current.', ['N16']]] },
  { n: 3, chip: 'Between fascicles', head: 'Inside the epineurium, between fascicles', labels: ['Needle tip between fascicles', 'Fluid spreads inside the epineurium', 'Fascicles pushed apart', 'Each perineurium intact'],
    ev: [['CADAVER', 'One human sciatic nerve, ten needle passes: of 134 fascicles touched by the tracks, four were damaged, all by the sharp needle. The authors suggest a needle in the nerve more often lies between fascicles than inside one.', ['N5']],
      ['CADAVER', 'Ink placed at the interscalene level lay inside the epineurium in 5 of 10 cases. It never crossed the perineurium.', ['N19']],
      ['PATIENTS', 'In several series, injection judged on ultrasound or CT to lie inside the epineurium was common. No nerve injury was found in follow-up of one week to six months. These series are small and cannot exclude a rare injury. They could not show whether the perineurium was breached.', ['N6', 'N7', 'N23', 'N26', 'N27']],
      ['ANIMAL', 'Rat: ropivacaine placed outside the fascicle still damaged the perineurium and some myelin, less than inside the fascicle.', ['N29']]] },
  { n: 4, chip: 'Into a fascicle', head: 'The tip pierces the perineurium', labels: ['Perineurium pierced', 'Tip inside the fascicle', 'Nerve fibres', 'Other fascicles untouched'],
    ev: [['ADVISORY', 'Injury seems to need a breach of the perineurium, and a needle breaches it only with difficulty (expert advisory, 2008).', ['N35']],
      ['ANIMAL', 'Rabbit: a long bevel damaged fascicles more often than a short bevel.', ['N1']],
      ['ANIMAL', 'Pig: after the needle went through the nerve, a larger needle caused more injury. Pencil-point, short-bevel and Tuohy tips caused similar injury.', ['N12', 'N13', 'N14']]] },
  { n: 5, chip: 'Injection inside', head: 'Injection inside the fascicle', labels: ['Fascicle swollen by the injection', 'Fluid runs along the fascicle', 'Perineurium holds the fluid in'],
    ev: [['ANIMAL', 'Rabbit: injection inside a fascicle met high pressure and spread fast along the fascicle, sometimes over long distances.', ['N2']],
      ['ANIMAL', 'Dog: every high-pressure injection inside the nerve left a deficit that lasted to the end of the one-week study. Low-pressure ones recovered.', ['N8', 'N9']],
      ['ANIMAL', 'Rabbit: two parts to the harm. The injection itself, and the drug: worse with a higher concentration and with adrenaline.', ['N4']]] },
  { n: 6, chip: 'Tissue changes', head: 'Tissue findings several days to two weeks after injection', labels: ['A wedge of damaged fibres', 'Worst near the injection', 'Neighbouring fibres normal', 'Other fascicles normal'],
    ev: [['ANIMAL', 'Rat, two weeks after ropivacaine inside the fascicle: a wedge-shaped zone of lost myelin and lost axons, with normal fibres beside it.', ['N29']],
      ['ANIMAL', 'Rat: injury was worst nearest the injection and faded with distance.', ['N30']],
      ['ANIMAL', 'Dog, seven days after high-pressure injection: broken-down axons and damaged perineurial layers, greatest at the injection site.', ['N8', 'N9', 'N10']]] }
];
const BADGE = { ANIMAL: '#F6B92B', CADAVER: '#3FE0F0', PATIENTS: '#8BE39A', ADVISORY: '#C9B8FF' };
/* the fibres drawn inside F0 (seen from step 4, when its perineurium is made see-through) */
export const INNER = (() => { const out = []; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const y = (i + (j & 1 ? 0.5 : 0)) * 1.18, z = j * 1.02; if (Math.hypot(y, z) < 3.0) out.push({ y, z, k: out.length }); } return out; })();
/* step 6: is this fibre inside the wedge under the needle track? (the wedge opens from the point where the needle entered, at the top) */
export const WEDGE = { y: 2.9, z: 2.6, dir: Math.atan2(-2.6, 2.9), half: 0.36, len: 4.6 };
export const inWedge = f => { let a = Math.atan2(f.z - WEDGE.z, WEDGE.y - f.y) - WEDGE.dir; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < WEDGE.half && Math.hypot(f.y - WEDGE.y, f.z - WEDGE.z) < WEDGE.len; };

/* ------------------------------------------------ cross-section at the needle (2D) ------------------------------------------------ */
export function paintNeedleSection(cv, n) {
  const d = Math.min(2, window.devicePixelRatio || 1), css = cv.clientWidth || 200, N = Math.round(css * d); if (cv.width !== N) cv.width = cv.height = N; const x = cv.getContext('2d'); x.clearRect(0, 0, N, N);
  const k = N * 0.4 / ND.REo, cx = N * 0.46, cy = N * 0.56, X = z => cx + z * k, Y = y => cy - y * k, disc = (px, py, r, f) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fillStyle = f; x.fill(); };
  const dent = n === 2 ? 2.6 : 0;
  /* epineurium and fat */
  x.beginPath(); for (let i = 0; i <= 120; i++) { const th = i / 120 * TAU, top = Math.exp(-Math.pow((th - 0.185 + (th > Math.PI ? -TAU : 0)) / 0.22, 2)), r = ND.REo - dent * top, px = X(r * Math.sin(th)), py = Y(r * Math.cos(th)); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.fillStyle = '#E3BC62'; x.fill(); x.save(); x.clip();
  for (let i = 0; i < 170; i++) { const a = hash(i + 1) * TAU, r = ND.REo * k * Math.sqrt(hash(i + 71)), s = N * (0.014 + 0.018 * hash(i + 141)); x.beginPath(); x.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), s, 0, TAU); x.fillStyle = `rgba(${246 - 20 * hash(i)},${214 - 26 * hash(i + 5)},${130 - 30 * hash(i + 9)},.9)`; x.fill(); x.strokeStyle = 'rgba(150,110,40,.3)'; x.lineWidth = d * 0.6; x.stroke(); } x.restore();
  x.strokeStyle = '#E6DED2'; x.lineWidth = N * 0.02; x.stroke();
  const push = n === 3 ? 1 : 0, swell = n === 5 ? 1.22 : 1;
  /* fluid between the fascicles (step 3) */
  if (n === 3) { x.save(); x.globalAlpha = 0.62; x.fillStyle = '#3FE0F0'; x.beginPath(); x.ellipse(X(1.5), Y(11.6), 9.5 * k, 2.6 * k, 0.2, 0, TAU); x.fill(); x.beginPath(); x.ellipse(X(-1.2), Y(-0.4), 6.5 * k, 1.5 * k, 0.12, 0, TAU); x.fill(); x.restore(); }
  FASC.forEach((f, i) => { const py = f.y + (i === 0 ? -0.9 * push : i === 1 ? -0.7 * push : 0), pz = f.z + (i === 0 ? 0.8 * push : i === 1 ? -0.9 * push : 0), r = f.r * (i === 0 ? swell : 1) * k;
    disc(X(pz), Y(py), r, '#8A6A54'); disc(X(pz), Y(py), r - N * 0.012, '#F1DDD7');
    const m = i === 0 ? INNER : INNER.filter((q, j) => Math.hypot(q.y, q.z) < f.r - 1.3 && j % 2 === 0);
    for (const q of m) { const fy = Y(py + q.y * (i === 0 ? swell : 1)), fx = X(pz + q.z * (i === 0 ? swell : 1)), bad = i === 0 && n === 6 && inWedge(q); if (!bad) disc(fx, fy, 0.44 * k, '#F6ECD0'); disc(fx, fy, 0.2 * k, bad ? '#6F6390' : '#8E78C9'); }
    if (i === 0 && n >= 4) { x.fillStyle = '#F1DDD7'; x.fillRect(X(pz + WEDGE.z) - 0.95 * k, Y(py + WEDGE.y) - N * 0.02, 1.9 * k, N * 0.036); }
    if (i === 0 && n === 5) { x.save(); x.globalAlpha = 0.5; disc(X(pz), Y(py), r - N * 0.014, '#3FE0F0'); x.restore(); }
    if (i === 0 && n === 6) { x.save(); x.globalAlpha = 0.32; x.fillStyle = '#B9B3C8'; x.beginPath(); { const ax = X(pz + WEDGE.z), ay = Y(py + WEDGE.y), mid = Math.atan2(WEDGE.y, -WEDGE.z); x.moveTo(ax, ay); x.arc(ax, ay, WEDGE.len * k, mid - WEDGE.half, mid + WEDGE.half); } x.closePath(); x.fill(); x.restore(); } });
  /* the needle, coming from the upper right in this view; its tip is where the 3D view shows it */
  if (n < 6) { const ty = TIP[n], tz = ND.zN, len = N; x.save(); x.translate(X(tz), Y(ty)); x.fillStyle = '#C9D2DE'; x.strokeStyle = '#5C6780'; x.lineWidth = d; x.beginPath(); x.moveTo(0, 0); x.lineTo(0.55 * k, -2.2 * k); x.lineTo(0.55 * k, -len); x.lineTo(-0.55 * k, -len); x.lineTo(-0.55 * k, -0.4 * k); x.closePath(); x.fill(); x.stroke(); x.restore(); }
}

/* ------------------------------------------------ the figure ------------------------------------------------ */
export function mountNeedleFigure(host, opts = {}) {
  ensureCss(); const c = citer(opts.refs), calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.getElementById('nd-css')) { const s = document.createElement('style'); s.id = 'nd-css'; s.textContent = `.nd-ev{margin:0 0 12px;padding:0;list-style:none;display:grid;gap:9px;font-size:.92rem;line-height:1.42}.nd-ev b{display:inline-block;margin-right:7px;padding:1px 7px;border-radius:999px;color:#0B1020;font:700 .64rem "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.06em;vertical-align:1px}
.nd-nav{display:flex;gap:8px;margin:0 0 10px}.nd-one canvas{width:100%;max-width:230px;aspect-ratio:1;display:block;margin:0 auto}.nd-one figcaption{margin-top:4px;text-align:center;font:600 .72rem "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.04em;text-transform:uppercase;color:#C9D5EE}.nd-one{margin:0}
.nd-keys{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0 0;font-size:.8rem;color:#C9D5EE}.nd-keys span i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}`; document.head.appendChild(s); }
  host.innerHTML = `<div class="ij"><div class="ij-head"><h3>Mechanisms of nerve injury during needle insertion and injection</h3><p class="ij-key">Six steps, from the path of the needle to the tissue afterwards. Each statement shows <b>its source</b> and <b>the kind of evidence</b>: cadaver, animal, patients or expert advisory.</p><span class="ij-tag">Six steps · drag to turn</span></div>
<div class="ij-chips" role="group" aria-label="Step">${STEPS.map(s => `<button type="button" data-n="${s.n}" aria-pressed="${s.n === 1}">${s.n} · ${s.chip}</button>`).join('')}</div>
<div class="ij-body"><div class="ij-stage" tabindex="0" role="group" aria-label="Three-dimensional view. Drag, or use the arrow keys, to turn it."><span class="ij-cap">Illustrative schematic · a pathology lesson, not a technique</span><span class="ij-end l">← <span class="lg">towards the </span>spinal cord</span><span class="ij-end r"><span class="lg">towards the </span>muscle or skin →</span><div class="ij-tools"><button type="button" class="ij-zoom" aria-pressed="false">Closer</button><button type="button" class="ij-reset">Reset view</button></div></div>
<div class="ij-side"><h4 class="ij-h"></h4><p class="ij-sed"></p><div class="nd-nav"><button type="button" class="nd-prev">← Back</button><button type="button" class="nd-next">Next step →</button></div><ul class="nd-ev"></ul><ol class="ij-leg"></ol><figure class="nd-one"><canvas role="img"></canvas><figcaption>Cross-section at the needle</figcaption></figure></div></div>
<div class="ij-foot"><div class="nd-keys"><span><i style="background:${BADGE.CADAVER}"></i>Cadaver study</span><span><i style="background:${BADGE.ANIMAL}"></i>Animal study, species named</span><span><i style="background:${BADGE.PATIENTS}"></i>Patients</span><span><i style="background:${BADGE.ADVISORY}"></i>Expert advisory</span></div>
<div class="ij-box"><b>Spread within a fascicle.</b> In a rabbit study, one in five injections made inside a fascicle spread as far as the spinal cord.${c('N2')}</div>
<div class="ij-box p"><b>Points to ponder.</b> <b>How far can findings from animal studies of intrafascicular injection be applied to patients?</b> Most of the evidence comes from animal studies. Findings in nerves exposed surgically in animals may not apply directly to patients undergoing a nerve block.</div>
<p class="ij-note">The tissue changes in steps 5 and 6 come from animal studies. No human tissue study of a block injection inside a fascicle was found. The pictures show no pressure value and no dose, and they do not mark any place as safe.</p><p class="ij-sr" aria-live="polite"></p></div></div>`;
  const el = host.firstElementChild, stage = el.querySelector('.ij-stage'), live = el.querySelector('.ij-sr'), cv = el.querySelector('.nd-one canvas');
  const S = { n: 1, az: -0.3, el: 0.3, zoom: 0, zoomT: 0, t: 0 }; let three = null;
  function side() { const T = STEPS[S.n - 1]; el.querySelector('.ij-h').textContent = T.head; el.querySelector('.ij-sed').textContent = `Step ${T.n} of ${STEPS.length}`;
    el.querySelector('.nd-ev').innerHTML = T.ev.map(e => `<li><b style="background:${BADGE[e[0]]}">${e[0]}</b>${e[1]}${c(e[2])}</li>`).join(''); el.querySelector('.ij-leg').innerHTML = T.labels.map((t, i) => `<li><i>${i + 1}</i><span>${t}</span></li>`).join('');
    paintNeedleSection(cv, S.n); cv.setAttribute('aria-label', `Cross-section of the nerve at the needle. ${T.head}.`); el.querySelectorAll('button[data-n]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.n === S.n)));
    el.querySelector('.nd-prev').disabled = S.n === 1; el.querySelector('.nd-next').disabled = S.n === STEPS.length; const gl = stage.querySelector('canvas'); if (gl) { gl.setAttribute('role', 'img'); gl.setAttribute('aria-label', `Drawing of a nerve opened lengthwise with a needle. ${T.head}. Labels: ${T.labels.join('; ')}.`); }
    live.textContent = `Step ${T.n}. ${T.head}. ${T.ev.map(e => e[1]).join(' ')}`; }
  function setStep(n) { S.n = Math.max(1, Math.min(STEPS.length, n)); side(); if (three) three.show(S.n); }
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.n != null) setStep(+b.dataset.n); else if (b.classList.contains('nd-prev')) setStep(S.n - 1); else if (b.classList.contains('nd-next')) setStep(S.n + 1);
    else if (b.classList.contains('ij-reset')) { S.az = -0.3; S.el = 0.3; S.zoomT = 0; el.querySelector('.ij-zoom').setAttribute('aria-pressed', 'false'); three && three.kick(); } else if (b.classList.contains('ij-zoom')) { S.zoomT = S.zoomT ? 0 : 1; b.setAttribute('aria-pressed', String(!!S.zoomT)); three && three.kick(); } });
  if (stage.clientWidth && stage.clientWidth < 520) { S.zoom = S.zoomT = 0.4; }
  try { three = buildNeedle3D(stage, S, calm); three.show(1); } catch (err) { const p = document.createElement('p'); p.className = 'ij-note'; p.style.cssText = 'position:absolute;left:14px;right:14px;top:44%;text-align:center'; p.textContent = 'The 3D view needs WebGL, which is not available in this browser. The steps, the evidence and the cross-section still work.'; stage.appendChild(p); }
  side(); if ('ResizeObserver' in window) new ResizeObserver(() => { paintNeedleSection(cv, S.n); three && three.kick(); }).observe(stage);
  return { state: S, setStep, three };
}

function buildNeedle3D(stage, S, calm) {
  const D = ND, canvas = document.createElement('canvas'); stage.insertBefore(canvas, stage.firstChild);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1.6, 2, 900), G = new THREE.Group(); scene.add(G);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x565e7c, 1.0)); const key = new THREE.DirectionalLight(0xfff3e4, 2.1); key.position.set(0.35, 0.9, 0.8); scene.add(key); const fill = new THREE.DirectionalLight(0xfff8ee, 0.65); fill.position.set(-0.5, -0.4, 1); scene.add(fill); const rimL = new THREE.DirectionalLight(0xbcd2ff, 0.7); rimL.position.set(-0.8, 0.2, -0.7); scene.add(rimL);
  const tex = (cv, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, std = p => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, p));
  const tPeri = tex(fibCanvas('#EAD3C4', ['#FCEFE5', '#CDAC98', '#F4DFD2', '#DBBDAA'], 150, 46, 5), 2, 0.22), tEpi = tex(fibCanvas('#D9D2C8', ['#F2ECE4', '#BDB4A8', '#E6DFD5', '#C9C0B4'], 90, 40, 13), 5, 0.3), tFat = tex(fatCanvas([236, 198, 104], 7, false), 1.4, 1.4), tFat2 = tex(fatCanvas([236, 198, 104], 7, false), 4, 2), tMy = tex(fibCanvas('#F3E8CC', ['#ffffff', '#DCCDA6', '#FBF4E2'], 40, 0, 7), 1, 0.5);
  /* painted cut end of a fascicle: perineurium rim, endoneurium, fibre profiles */
  const capTex = (() => { const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'); x.fillStyle = '#8A6A54'; x.fillRect(0, 0, N, N); x.beginPath(); x.arc(N / 2, N / 2, N * 0.455, 0, TAU); x.fillStyle = '#F1DDD7'; x.fill(); for (let i = 0; i < 150; i++) { const a = hash(i + 3) * TAU, r = N * 0.42 * Math.sqrt(hash(i + 33)), px = N / 2 + r * Math.cos(a), py = N / 2 + r * Math.sin(a), s = 4 + 5 * hash(i + 63); x.beginPath(); x.arc(px, py, s, 0, TAU); x.fillStyle = '#F6ECD0'; x.fill(); x.beginPath(); x.arc(px, py, s * 0.42, 0, TAU); x.fillStyle = '#8E78C9'; x.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const M = { epi: std({ map: tEpi, roughness: 0.78, side: THREE.DoubleSide }), fat: std({ map: tFat, roughness: 0.62, side: THREE.DoubleSide }), lining: std({ map: tFat2, roughness: 0.66, side: THREE.DoubleSide }), lobule: std({ map: tFat, roughness: 0.55 }),
    peri: std({ map: tPeri, roughness: 0.5 }), periGlass: std({ map: tPeri, roughness: 0.5, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), cap: std({ map: capTex, roughness: 0.8 }),
    fibre: std({ map: tMy, roughness: 0.45 }), bare: std({ color: 0x8477A8, roughness: 0.6 }), frag: std({ color: 0xCDB77E, roughness: 0.75 }), art: std({ color: 0xB5524C, roughness: 0.5 }),
    fluid: std({ color: 0x3FE0F0, roughness: 0.15, transparent: true, opacity: 0.46, depthWrite: false, emissive: 0x0C6672, emissiveIntensity: 0.55 }), steel: std({ color: 0xD3DBE6, roughness: 0.28, metalness: 0.75, side: THREE.DoubleSide }), bevel: std({ color: 0x9AA6B8, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide }),
    ghost: new THREE.LineDashedMaterial({ color: 0xF6B92B, dashSize: 1.1, gapSize: 0.8 }), ghost2: new THREE.LineDashedMaterial({ color: 0x8BE39A, dashSize: 1.1, gapSize: 0.8 }) };
  const add = (grp, geo, m, ro) => { const me = new THREE.Mesh(geo, m); if (ro != null) me.renderOrder = ro; me.frustumCulled = false; grp.add(me); return me; };
  const cache = {}, zero = () => [0, 0], thN = Math.asin(D.zN / D.REo);   /* angle of the needle's entry point, measured from the top */

  /* the needle: a bevelled tube built along +Y from its tip at the origin, then tilted */
  const needle = new THREE.Group(); { const R0 = 0.52, R1 = 0.3, BL = 2.4, LEN = 46, n = 20, P = [], idx = []; for (let j = 0; j <= n; j++) { const a = j / n * TAU, c = Math.cos(a), s = Math.sin(a), y0 = BL * (1 - c) / 2; P.push(R0 * c, y0, R0 * s, R0 * c, LEN, R0 * s, R1 * c, y0 + 0.02, R1 * s); }
    for (let j = 0; j < n; j++) { const a = j * 3, b = a + 3; idx.push(a, b, a + 1, b, b + 1, a + 1); } const shaft = new THREE.BufferGeometry(); shaft.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); shaft.setIndex(idx); shaft.computeVertexNormals(); needle.add(new THREE.Mesh(shaft, M.steel));
    const idb = []; for (let j = 0; j < n; j++) { const a = j * 3, b = a + 3; idb.push(a, a + 2, b, b, a + 2, b + 2); } const bev = new THREE.BufferGeometry(); bev.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bev.setIndex(idb); bev.computeVertexNormals(); needle.add(new THREE.Mesh(bev, M.bevel)); needle.rotation.z = -D.tilt; needle.children.forEach(m => { m.frustumCulled = false; }); G.add(needle); }
  const tipAt = y => new THREE.Vector3(D.xT + (y - TIP[4]) * Math.tan(D.tilt), y, D.zN);   /* the tip slides along its own axis */

  function buildStep(n) {
    const grp = new THREE.Group(), L = D.L, A0 = D.A0, A1 = D.A1, dent = n === 2 ? 2.6 : 0, push = n === 3 ? 1 : 0, xc = tipAt(TIP[2]).x;
    const epiO = (x, th) => D.REo - dent * Math.exp(-Math.pow((x - xc) / 3.2, 2)) * Math.exp(-Math.pow((th - TAU - thN) / 0.22, 2)), epiI = (x, th) => epiO(x, th) - D.wall;
    add(grp, sweep(zero, epiO, -L, L, 0.5, 48, { a0: A0, a1: A1, ru: 1, tv: 1 }), M.epi); add(grp, sweep(zero, epiI, -L, L, 0.5, 48, { a0: A0, a1: A1, ru: 1, tv: 1 }), M.lining);
    for (const th of [A0, A1]) add(grp, rim(x => epiI(x, th), x => epiO(x, th), th, -L, L, 0.4), M.fat); for (const x of [-L, L]) add(grp, endFace(x, D.REo - D.wall, D.REo, A0, A1), M.fat);
    add(grp, sweep(x => { const r = D.REo - D.wall / 2 + 0.4 * Math.sin(x / 8); return [r * Math.cos(A0 + 0.03), r * Math.sin(A0 + 0.03)]; }, () => 0.8, -L, L, 0.5, 10), M.art);
    /* fascicles. Step 3 pushes two of them apart; step 5 swells the one that is injected. From step 4 its perineurium is see-through. */
    const paths = FASC.map((f, i) => { const dy = i === 0 ? -0.9 * push : i === 1 ? -0.7 * push : 0, dz = i === 0 ? 0.8 * push : i === 1 ? -0.9 * push : 0, w = x => Math.exp(-Math.pow((x - D.xT) / 11, 2)); return x => [f.y + dy * w(x) + 0.75 * Math.sin(x / (15 + 3 * i) + i * 2.1) + 0.3 * Math.sin(x / 6.3 + i), f.z + dz * w(x) + 0.6 * Math.sin(x / (19 + 2 * i) + i * 1.3)]; });
    const swell = x => (n === 5 ? 1 + 0.22 * Math.exp(-Math.pow((x - D.xT) / 9, 2)) : 1), tip = tipAt(TIP[Math.min(n, 5)]);
    FASC.forEach((f, i) => { const glass = i === 0 && n >= 4, rF = (x, th) => { let r = f.r * (i === 0 ? swell(x) : 1) * (1 + 0.05 * Math.sin(x / 5.3 + i * 1.7) + 0.035 * (noise1(x * 0.4 + th * 1.3, i + 2) - 0.5)); if (glass && n < 6) { const p = paths[0](x), py = p[0] + r * Math.cos(th), pz = p[1] + r * Math.sin(th); if (Math.hypot(x - (tip.x + (py - tip.y) * Math.tan(D.tilt)), pz - D.zN) < 0.75 && py > tip.y) return 0; } return r; };
      add(grp, sweep(paths[i], rF, -L, L, 0.4, 30, { ru: 1, tv: 1 }), glass ? M.periGlass : M.peri, glass ? 6 : 0);
      for (const x of [-L, L]) { const q = paths[i](x), m = add(grp, new THREE.CircleGeometry(f.r, 30), M.cap); m.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; m.position.set(x, q[0], q[1]); } });
    /* the fibres inside F0 */
    for (const q of INNER) { const sw = x => swell(x), p = x => { const a = paths[0](x); return [a[0] + q.y * sw(x) + 0.12 * Math.sin(x / 7 + q.k), a[1] + q.z * sw(x) + 0.1 * Math.sin(x / 9 + q.k * 2)]; }, bad = n === 6 && inWedge(q), half = bad ? 6 + 7 * hash(q.k + 5) : 0;
      if (!bad) { add(grp, sweep(p, () => 0.44, -L, L, 1, 8, { ru: 1, tv: 1 }), M.fibre); continue; }
      add(grp, sweep(p, x => (Math.abs(x - D.xT) > half ? 0.44 : 0), -L, L, 0.5, 8, { ru: 1, tv: 1 }), M.fibre);
      add(grp, sweep(p, x => { const dx = Math.abs(x - D.xT); if (dx > half + 0.3) return 0; const u = Math.round(x / 2.1), t = (x - u * 2.1) / (0.5 + 0.4 * hash(u + q.k)); return dx < half * 0.45 && t * t < 1 && hash(u * 3 + q.k) > 0.45 ? 0 : 0.2; }, D.xT - half - 0.3, D.xT + half + 0.3, 0.25, 6), M.bare);
      add(grp, sweep(p, x => { const dx = Math.abs(x - D.xT); if (dx > half) return 0; const u = Math.round(x / 3.3), t = (x - u * 3.3) / (0.7 + 0.5 * hash(u * 7 + q.k)); return t * t < 1 && hash(u + q.k * 3) > 0.5 ? 0.44 * Math.pow(1 - t * t, 0.35) : 0; }, D.xT - half, D.xT + half, 0.25, 8), M.frag); }
    /* fat lobules between the fascicles (kept clear of the needle track) */
    { let a = 4242; const R = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; let made = 0; for (let t = 0; t < 2600 && made < 110; t++) { const x = (R() * 2 - 1) * (L - 2), th = A0 + 0.2 + R() * (A1 - A0 - 0.4), rr = 3 + R() * (D.REo - D.wall - 4.4), y = rr * Math.cos(th), z = rr * Math.sin(th), s = 0.9 + 1.2 * R();
        if (z > 0.33 * y + 0.5 || FASC.some((f, i) => Math.hypot(y - paths[i](x)[0], z - paths[i](x)[1]) < f.r * (i === 0 ? 1.25 : 1) + s * 0.75) || (Math.abs(x - D.xT) < 9 && y > 2 && z > -4)) continue; const m = add(grp, lump(0, 0, 0, s * 1.5, s, s * 0.9, 40 + made, 12), M.lobule); m.position.set(x, y, z); made++; } }
    /* injected fluid */
    const fl = [], fluidAt = (cx, cy, cz, hx, ry, rz, seed, ro) => { const m = add(grp, lump(0, 0, 0, hx, ry, rz, seed, 24), M.fluid, ro); m.position.set(cx, cy, cz); fl.push(m); };
    if (n === 3) { fluidAt(D.xT - 1, 12.4, 1.2, 13, 2.2, 4.4, 3, 7); fluidAt(D.xT - 2, -0.5, -1.6, 10, 1.5, 5, 5, 7); }
    if (n === 5) { const m = add(grp, sweep(paths[0], x => { const u = (x - D.xT) / 27; return u * u >= 1 ? 0 : 0.78 * FASC[0].r * swell(x) * (1 + 0.05 * Math.sin(x / 5.3)) * Math.pow(1 - u * u, 0.4); }, D.xT - 27, D.xT + 27, 0.4, 22), M.fluid.clone(), 5); m.userData.fade = true; fl.push(m); }
    /* step 1: the two paths */
    if (n === 1) { const dash = (a, b, m) => { const g = new THREE.BufferGeometry().setFromPoints([a, b]), l = new THREE.Line(g, m); l.computeLineDistances(); grp.add(l); }; dash(tipAt(TIP[1]), tipAt(TIP[2] + 0.4), M.ghost); dash(new THREE.Vector3(24, D.REo + 9, D.zN), new THREE.Vector3(-20, D.REo + 2.2, D.zN), M.ghost2); }
    /* numbered pins, in the order of the labels in STEPS */
    const f0 = paths[0], top = (x, r = D.REo) => [x, r * Math.cos(TAU + thN) , r * Math.sin(thN) + 0.6], onF = (i, x, up = 1) => { const q = paths[i](x); return [x, q[0] + FASC[i].r * 0.2 * up, q[1] + FASC[i].r * 0.98]; };
    grp.userData.pins = { 1: [[tipAt(22).x, 22, D.zN + 0.4], [2, D.REo + 5.6, D.zN + 0.4], top(-22, D.REo - 1.1), onF(1, -12), [-24, -0.5, 1]],
      2: [top(xc + 3.6, D.REo - 0.6), onF(0, -8), [tip.x + 1.6, tip.y + 2.4, D.zN + 0.6]],
      3: [[tip.x + 1.4, tip.y + 2.2, D.zN + 0.6], [D.xT - 9, 12.6, 4.4], onF(1, 10), onF(0, 16)],
      4: [[tip.x + 0.9, f0(tip.x)[0] + FASC[0].r + 0.4, D.zN + 1], [tip.x - 0.6, tip.y - 0.6, D.zN + 1.4], [-14, f0(-14)[0], FASC[0].z + 3.6], onF(1, -8)],
      5: [[D.xT - 4, f0(D.xT)[0] + 1, FASC[0].z + 5.6], [-18, f0(-18)[0], FASC[0].z + 4], onF(0, 24)],
      6: [[D.xT, f0(D.xT)[0] + 2.6, FASC[0].z + 3.6], [D.xT + 6, f0(D.xT)[0] + 2.4, FASC[0].z + 3.4], [D.xT - 3, f0(D.xT)[0] - 2.4, FASC[0].z + 4.2], onF(1, -8)] }[n];
    grp.userData.fluid = fl; return grp;
  }
  let cur = null, raf = 0, last = 0, pinEls = [], tipY = TIP[1], grow = 1;
  function show(n) { if (cur) G.remove(cur); cur = cache[n] || (cache[n] = buildStep(n)); G.add(cur); pinEls.forEach(p => p.remove()); pinEls = cur.userData.pins.map((_, i) => { const p = document.createElement('i'); p.className = 'ij-pin'; p.textContent = i + 1; p.setAttribute('aria-hidden', 'true'); stage.appendChild(p); return p; });
    grow = calm ? 1 : 0; if (calm) tipY = TIP[n]; else { canvas.style.opacity = '0.3'; requestAnimationFrame(() => { canvas.style.opacity = '1'; }); } kick(); }
  const v = new THREE.Vector3();
  function frame(now) { raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; const w = stage.clientWidth, h = stage.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { renderer.setPixelRatio(d); renderer.setSize(w, h, false); cam.aspect = w / h; }
    S.zoom += (S.zoomT - S.zoom) * (calm ? 1 : Math.min(1, dt * 6)); if (Math.abs(S.zoom - S.zoomT) < 0.002) S.zoom = S.zoomT;
    const want = TIP[S.n]; tipY += (want - tipY) * (calm ? 1 : Math.min(1, dt * 4.5)); if (Math.abs(want - tipY) < 0.01) tipY = want; needle.position.copy(tipAt(tipY)); needle.visible = tipY < 42;
    grow = Math.min(1, grow + dt / 2.2); if (cur) cur.userData.fluid.forEach(m => { const e = ss(0, 1, grow); if (m.userData.fade) m.material.opacity = 0.46 * e; else m.scale.set(0.12 + 0.88 * e, 0.5 + 0.5 * e, 0.5 + 0.5 * e); });
    const vf = cam.fov * Math.PI / 360, hf = Math.atan(Math.tan(vf) * cam.aspect), halfX = 41 - 17 * S.zoom, halfY = 30 - 9 * S.zoom, dist = Math.max(halfX / Math.tan(hf), halfY / Math.tan(vf)) * 1.04; cam.position.set(0, 5 - 2 * S.zoom, dist); cam.lookAt(0, 5 - 2 * S.zoom, 0); cam.updateProjectionMatrix();
    G.rotation.set(S.el, S.az, 0); renderer.render(scene, cam); G.updateMatrixWorld();
    if (cur) cur.userData.pins.forEach((q, i) => { v.set(q[0], q[1], q[2]).applyMatrix4(G.matrixWorld).project(cam); const e = pinEls[i]; if (!e) return; const on = v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.94; e.style.display = on ? '' : 'none'; e.style.left = (v.x * 0.5 + 0.5) * w + 'px'; e.style.top = (-v.y * 0.5 + 0.5) * h + 'px'; });
    if (tipY !== want || grow < 1 || S.zoom !== S.zoomT) raf = requestAnimationFrame(frame); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  let drag = null; const lim = () => { S.az = Math.max(-1.25, Math.min(1.25, S.az)); S.el = Math.max(-0.5, Math.min(0.95, S.el)); };
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, az: S.az, el: S.el }; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  stage.addEventListener('pointermove', e => { if (!drag) return; S.az = drag.az + (e.clientX - drag.x) * 0.008; S.el = drag.el + (e.clientY - drag.y) * 0.006; lim(); kick(); });
  const end = () => { drag = null; stage.classList.remove('drag'); }; stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', e => { const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (!k) return; e.preventDefault(); S.az += k[0]; S.el += k[1]; lim(); kick(); });
  return { show, kick, frame: () => frame(performance.now()), settle: () => { tipY = TIP[S.n]; grow = 1; frame(performance.now()); }, renderer, scene, cam, G };
}
