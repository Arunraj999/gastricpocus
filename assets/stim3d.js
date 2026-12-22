/* NORA² · Nerve stimulator: rotatable 3D teaching model.
   Own generic design: no maker or model is copied or named. three.js r160, no other library.
   The bench drives it: update(view) repaints the display and the dial, pulse() blinks the lamp.
   The model sends the user's actions back through api.onCurrent(mA) and api.onKey(name). */
import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2, q = Math.PI / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -q, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, q); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, q, 2 * q); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, 2 * q, 3 * q); return s; };

const CSS = `
.s3-stage{position:relative;border-radius:14px;overflow:hidden;background:radial-gradient(120% 90% at 50% 32%,#151c32 0,#080b15 58%,#020308 100%);border:1px solid #26304d}
.s3-stage canvas{display:block;width:100%;height:560px;touch-action:pan-y;cursor:grab;outline:0}
.s3-tag{position:absolute;left:10px;top:10px;font:700 10.5px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#c9d3ea;background:#0b1020cc;border:1px solid #33416b;border-radius:5px;padding:5px 7px;pointer-events:none}
.s3-hint{position:absolute;right:10px;bottom:10px;max-width:calc(100% - 20px);font-size:12px;color:#c5cce0;background:#0b1020cc;border-radius:6px;padding:4px 8px;pointer-events:none}
.s3-views{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
@media (max-width:520px){.s3-stage canvas{height:430px}}
`;
function ensureCss() { if (document.getElementById('s3-css')) return; const s = document.createElement('style'); s.id = 's3-css'; s.textContent = CSS; document.head.appendChild(s); }

/* ---------- painted surfaces ---------- */
function grain(size = 256) { const [c, g] = cvs(size, size), d = g.createImageData(size, size); for (let i = 0; i < d.data.length; i += 4) { const v = 112 + Math.random() * 32; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const t = tex(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; }

const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function seg7(g, x, y, w, h, ch, on, off) {
  const t = w * 0.18, k = t / 2, lit = SEG[ch] || '', mid = y + h / 2;
  const hb = yc => { g.beginPath(); g.moveTo(x + k + 3, yc); g.lineTo(x + t + 3, yc - k); g.lineTo(x + w - t - 3, yc - k); g.lineTo(x + w - k - 3, yc); g.lineTo(x + w - t - 3, yc + k); g.lineTo(x + t + 3, yc + k); g.closePath(); g.fill(); };
  const vb = (xc, a, b) => { g.beginPath(); g.moveTo(xc, a + 3); g.lineTo(xc + k, a + k + 3); g.lineTo(xc + k, b - k - 3); g.lineTo(xc, b - 3); g.lineTo(xc - k, b - k - 3); g.lineTo(xc - k, a + k + 3); g.closePath(); g.fill(); };
  const S = { a: () => hb(y + k), g: () => hb(mid), d: () => hb(y + h - k), f: () => vb(x + k, y + k, mid), b: () => vb(x + w - k, y + k, mid), e: () => vb(x + k, mid, y + h - k), c: () => vb(x + w - k, mid, y + h - k) };
  for (const s in S) { g.fillStyle = lit.includes(s) ? on : off; S[s](); }
}
function drawLcd(g, v, blinkOn, flash) {
  const W = 768, H = 448, on = '#0e1c16', off = 'rgba(14,28,22,.06)', mono = 'ui-monospace,Menlo,Consolas,monospace';
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#dcecdc'); bg.addColorStop(1, '#c2d8c7'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = on; g.strokeStyle = on; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = `700 22px ${mono}`; g.fillText('SIMULATION', 26, 34);
  g.lineWidth = 3; g.beginPath(); g.moveTo(300, 46); g.lineTo(316, 46); g.lineTo(316, 22); g.lineTo(334, 22); g.lineTo(334, 46); g.lineTo(350, 46); g.stroke(); if (flash) g.fillRect(316, 22, 18, 24);
  g.fillText(v.run ? 'PULSING' : 'PAUSED', 366, 34);
  g.strokeRect(668, 20, 58, 28); g.fillRect(726, 28, 7, 12); for (let i = 0; i < 3; i++) g.fillRect(674 + i * 17, 25, 13, 18);
  g.font = `700 18px ${mono}`; g.fillText('SET CURRENT', 26, 78);
  const s = (v.iSet * 1e3).toFixed(2), dw = 96, dh = 168, y0 = 98; let x = 26;
  for (const ch of s) { if (ch === '.') { g.fillStyle = on; g.fillRect(x + 2, y0 + dh - 20, 20, 20); x += 34; } else { seg7(g, x, y0, dw, dh, ch, on, off); x += dw + 16; } }
  g.fillStyle = on; g.font = `700 50px ${mono}`; g.fillText('mA', x + 6, y0 + dh - 26);
  g.font = `700 18px ${mono}`; g.fillText('DELIVERED', 500, 78); g.font = `700 40px ${mono}`; g.fillText((v.open ? 0 : v.iDel * 1e3).toFixed(2) + ' mA', 500, 122);
  g.font = `700 18px ${mono}`; g.fillText('CHARGE PER PULSE', 500, 176); g.font = `700 32px ${mono}`; g.fillText((v.charge * 1e6).toFixed(3) + ' µC', 500, 216);
  const cells = [(v.width * 1e3).toFixed(2) + ' ms', v.freq + ' Hz', v.pad ? v.load / 1e3 + ' kΩ load' : 'PAD OFF']; g.lineWidth = 2.5; g.font = `700 28px ${mono}`; g.textAlign = 'center';
  cells.forEach((c, i) => { const bx = 26 + i * 243; g.strokeRect(bx, 292, 230, 56); g.fillText(c, bx + 115, 321); });
  const msg = v.open ? 'OPEN CIRCUIT · NO CURRENT' : v.limited ? 'VOLTAGE LIMIT · DELIVERED < SET' : 'CIRCUIT COMPLETE';
  if ((v.open && blinkOn) || v.limited) { g.fillRect(26, 366, 716, 58); g.fillStyle = '#d3e6d5'; }
  g.font = `700 27px ${mono}`; g.fillText(msg, W / 2, 396); g.textAlign = 'left';
}
function fasciaTex() {
  const W = 1024, k = W / 6.2, H = Math.round(12.8 * k), [c, g] = cvs(W, H), P = v => v * k, sans = 'system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#242933'); bg.addColorStop(1, '#14171d'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textBaseline = 'middle'; g.fillStyle = '#e3e7ef'; g.font = `700 ${P(0.3)}px ${sans}`; g.fillText('NERVE STIMULATOR', P(0.5), P(0.6));
  g.textAlign = 'right'; g.fillStyle = '#8f99ad'; g.font = `600 ${P(0.17)}px ${sans}`; g.fillText('TEACHING MODEL', P(5.72), P(0.62));
  g.fillStyle = '#b3bccd'; g.font = `600 ${P(0.19)}px ${sans}`; g.textAlign = 'left'; g.fillText('PULSE', P(1.1), P(1.3)); g.textAlign = 'right'; g.fillText('ALARM', P(5.1), P(1.3));
  for (const x of [0.75, 5.45]) { g.beginPath(); g.arc(P(x), P(1.3), P(0.24), 0, TAU); g.fillStyle = '#090b0e'; g.fill(); g.lineWidth = P(0.025); g.strokeStyle = '#444b5a'; g.stroke(); }
  g.fillStyle = '#05070a'; rrect(g, P(0.42), P(1.72), P(5.36), P(3.26), P(0.2)); g.fill(); g.strokeStyle = '#353c49'; g.lineWidth = P(0.02); g.stroke();
  g.textAlign = 'center'; g.font = `600 ${P(0.165)}px ${sans}`;
  [[0.95, 'DURATION'], [2.38, 'RATE'], [3.82, 'START · PAUSE'], [5.25, 'SINGLE']].forEach(([x, t]) => { g.fillStyle = '#0b0d11'; rrect(g, P(x - 0.66), P(5.1), P(1.32), P(1.0), P(0.26)); g.fill(); g.fillStyle = '#aab3c5'; g.fillText(t, P(x), P(6.36)); });
  const cx = P(3.1), cy = P(9.35); g.beginPath(); g.arc(cx, cy, P(1.62), 0, TAU); g.fillStyle = '#0a0c10'; g.fill(); g.strokeStyle = '#d7dce6';
  for (let i = 0; i <= 50; i++) { const a = ((-135 + i * 5.4) * Math.PI) / 180, big = i % 10 === 0, mid = i % 5 === 0, r0 = P(1.84), r1 = P(big ? 2.14 : mid ? 2.04 : 1.95);
    g.lineWidth = P(big ? 0.045 : 0.025); g.beginPath(); g.moveTo(cx + r0 * Math.sin(a), cy - r0 * Math.cos(a)); g.lineTo(cx + r1 * Math.sin(a), cy - r1 * Math.cos(a)); g.stroke();
    if (big) { g.fillStyle = '#e3e7ef'; g.font = `700 ${P(0.3)}px ${sans}`; g.fillText(String(i / 10), cx + P(2.48) * Math.sin(a), cy - P(2.48) * Math.cos(a)); } }
  g.fillStyle = '#b3bccd'; g.font = `600 ${P(0.2)}px ${sans}`; g.fillText('CURRENT · mA', cx, P(11.9));
  g.fillStyle = '#7c8699'; g.font = `600 ${P(0.15)}px ${sans}`; g.fillText('SIMULATION · NOT A MEDICAL DEVICE', cx, P(12.42));
  return tex(c);
}
function backTex() {
  const W = 1024, k = W / 6.2, H = Math.round(12.8 * k), [c, g] = cvs(W, H), P = v => v * k, sans = 'system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';
  g.fillStyle = '#dfe2e7'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#c9cdd4' : '#eef0f3'; g.fillRect(P(0.9), P(1.0 + i * 0.16), P(4.4), P(0.08)); }                    /* grip ribs */
  g.fillStyle = '#d2d6dc'; rrect(g, P(0.7), P(7.0), P(4.8), P(4.9), P(0.3)); g.fill(); g.strokeStyle = '#9aa1ad'; g.lineWidth = P(0.03); g.stroke();   /* battery door */
  g.fillStyle = '#9aa1ad'; g.beginPath(); g.moveTo(P(2.8), P(7.5)); g.lineTo(P(3.4), P(7.5)); g.lineTo(P(3.1), P(7.9)); g.closePath(); g.fill();
  g.fillStyle = '#f6f7f9'; rrect(g, P(0.9), P(3.0), P(4.4), P(3.3), P(0.12)); g.fill(); g.strokeStyle = '#b3b9c3'; g.lineWidth = P(0.015); g.stroke();   /* rating label */
  g.fillStyle = '#20242c'; g.textBaseline = 'middle'; g.font = `700 ${P(0.26)}px ${sans}`; g.fillText('NERVE STIMULATOR', P(1.1), P(3.4));
  g.font = `500 ${P(0.19)}px ${sans}`; ['Teaching model for a simulation', 'Constant-current source', 'Model voltage limit 10 V', 'Current 0 to 5 mA · pulse 0.05 to 1 ms', 'Rate 1, 2 or 4 Hz', 'Not a medical device'].forEach((t, i) => g.fillText(t, P(1.1), P(3.9 + i * 0.36)));
  for (const [x, y] of [[0.45, 0.45], [5.75, 0.45], [0.45, 12.35], [5.75, 12.35]]) { g.beginPath(); g.arc(P(x), P(y), P(0.16), 0, TAU); g.fillStyle = '#aeb4be'; g.fill(); g.strokeStyle = '#6f7682'; g.lineWidth = P(0.03); g.beginPath(); g.moveTo(P(x - 0.09), P(y)); g.lineTo(P(x + 0.09), P(y)); g.moveTo(P(x), P(y - 0.09)); g.lineTo(P(x), P(y + 0.09)); g.stroke(); }
  return tex(c);
}
function keyTex(col, label) {
  const [c, g] = cvs(256, 170); g.fillStyle = col; g.fillRect(0, 0, 256, 170); g.fillStyle = col === '#3fae6a' ? '#ffffff' : '#1b1f27'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (label === 'run') { g.beginPath(); g.moveTo(66, 48); g.lineTo(118, 85); g.lineTo(66, 122); g.closePath(); g.fill(); g.fillRect(146, 50, 17, 70); g.fillRect(175, 50, 17, 70); }
  else { g.font = '700 84px system-ui,-apple-system,Arial,sans-serif'; g.fillText(label, 128, 90); }
  return tex(c);
}
function padTex() { const [c, g] = cvs(256, 256); g.fillStyle = '#f1f2f4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8fb6dc'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 86, 0, TAU); g.stroke(); g.fillStyle = '#d9dde3'; g.beginPath(); g.arc(128, 128, 42, 0, TAU); g.fill(); return tex(c); }
function marksTex() { const [c, g] = cvs(8, 500); g.fillStyle = '#e6e9ec'; g.fillRect(0, 0, 8, 500); g.fillStyle = '#39404b'; for (let i = 1; i < 5; i++) g.fillRect(0, i * 100 - 5, 8, 10); return tex(c); }
function studioEnv(renderer) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.BoxGeometry(60, 60, 60), new THREE.MeshBasicMaterial({ color: 0x0b0d13, side: THREE.BackSide })));
  const panel = (w, h, x, y, z, col, gain) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(gain), side: THREE.DoubleSide, toneMapped: false })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(18, 12, -10, 18, 14, 0xffffff, 7); panel(10, 20, 22, 6, 6, 0xbcd0ff, 3.5); panel(16, 8, 0, 8, -24, 0xfff1dc, 3); panel(8, 8, -22, 4, -6, 0xffffff, 2);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.035).texture; p.dispose(); return t;
}

/* ---------- the model ---------- */
export function mountStim3D(host, api = {}) {
  ensureCss();
  host.innerHTML = `<div class="s3-stage"><canvas role="img" aria-label="Rotatable model of a nerve stimulator"></canvas><span class="s3-tag">Teaching model · generic design, not a real product</span><span class="s3-hint">${window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'Drag sideways to rotate or to turn the dial · tap the keys' : 'Drag to rotate · turn the dial · press the keys'}</span></div>
  <div class="s3-views" role="group" aria-label="View of the model"><button type="button" data-v="0">Front</button><button type="button" data-v="1">Left side</button><button type="button" data-v="2">Back</button><button type="button" data-v="3">Right side</button><button type="button" data-v="4">Leads and needle</button><button type="button" data-v="5">Display close-up</button><button type="button" data-v="6">Dial close-up</button></div>`;
  const canvas = host.querySelector('canvas'), stage = host.querySelector('.s3-stage'), reduced = !!api.reduced;
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { host.hidden = true; return null; }
  try {
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.environment = studioEnv(renderer);
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 220);
  scene.add(new THREE.HemisphereLight(0xcfd9ff, 0x0a0c12, 0.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-10, 26, 20); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -18, right: 18, top: 20, bottom: -16, near: 2, far: 80 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; key.shadow.radius = 5; scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc0ff, 1.3); rim.position.set(13, 11, -18); scene.add(rim);

  const G = grain(), table = new THREE.Group(); scene.add(table);
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const ex = (shape, depth, bevel, seg = 6) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return g; };
  const uvFit = (g, w, h) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h); return g; };
  const mBody = new THREE.MeshPhysicalMaterial({ color: 0xe6e8ec, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.45, bumpMap: G, bumpScale: 0.5 });
  const mRubber = new THREE.MeshStandardMaterial({ color: 0x1f4a7a, roughness: 0.86, bumpMap: G, bumpScale: 1 });
  const mDark = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.45, metalness: 0.25 });
  const mChrome = new THREE.MeshStandardMaterial({ color: 0xdfe4ec, roughness: 0.2, metalness: 1 });
  const mBlk = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.55 }), mRed = new THREE.MeshStandardMaterial({ color: 0xb81d1a, roughness: 0.5 });

  /* bench top */
  add(table, new THREE.CylinderGeometry(12, 12, 0.5, 96), new THREE.MeshPhysicalMaterial({ color: 0x0b0e16, roughness: 0.7, metalness: 0.1, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.3 }), 0, -0.25, 0, false);
  add(table, new THREE.TorusGeometry(12, 0.05, 8, 120), new THREE.MeshStandardMaterial({ color: 0x3a4670, roughness: 0.4, metalness: 0.6 }), 0, 0, 0, false).rotation.x = Math.PI / 2;

  /* the unit leans back on a wire stand */
  const LEAN = 0.21, dev = new THREE.Group(), unit = new THREE.Group(); dev.rotation.x = -LEAN; dev.position.y = 1.3 * Math.sin(LEAN); unit.position.y = 7.1; dev.add(unit); table.add(dev);
  add(unit, ex(rr(6.6, 13.2, 0.9), 1.6, 0.5, 10), mBody);                                                     /* housing, 7.6 × 14.2 × 2.6 cm */
  add(unit, ex(rr(7.72, 14.32, 1.45), 0.8, 0.08, 3), mRubber);                                                /* rubber bumper band */
  add(unit, new THREE.ShapeGeometry(rr(6.36, 12.96, 0.78), 16), new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 0.6 }), 0, 0, 1.304, false);
  add(unit, uvFit(new THREE.ShapeGeometry(rr(6.2, 12.8, 0.7), 16), 6.2, 12.8), new THREE.MeshPhysicalMaterial({ map: fasciaTex(), roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.28 }), 0, 0, 1.31, false);
  const back = add(unit, uvFit(new THREE.ShapeGeometry(rr(6.2, 12.8, 0.7), 16), 6.2, 12.8), new THREE.MeshStandardMaterial({ map: backTex(), roughness: 0.6, bumpMap: G, bumpScale: 0.4 }), 0, 0, -1.31, false); back.rotation.y = Math.PI;
  const [lc, lg] = cvs(768, 448), lcdT = tex(lc);
  add(unit, new THREE.PlaneGeometry(5, 3), new THREE.MeshStandardMaterial({ map: lcdT, emissive: 0xffffff, emissiveMap: lcdT, emissiveIntensity: 0.5, roughness: 0.6 }), 0, 3.15, 1.325, false);
  add(unit, new THREE.PlaneGeometry(5.3, 3.22), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.04 }), 0, 3.15, 1.345, false);

  const glowT = (() => { const [c, g] = cvs(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tex(c); })();
  const led = (x, col) => { const mat = new THREE.MeshStandardMaterial({ color: 0x4a4f58, emissive: col, emissiveIntensity: 0, roughness: 0.25 }), m = add(unit, new THREE.SphereGeometry(0.17, 24, 12, 0, TAU, 0, Math.PI / 2), mat, x, 5.1, 1.31, false); m.rotation.x = Math.PI / 2;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(1.7, 1.7, 1); s.position.set(x, 5.1, 1.52); unit.add(s); return { mat, s }; };
  const ledPulse = led(-2.35, 0x35e07a), ledAlarm = led(2.35, 0xff3b30);

  const picks = [], keyGeo = ex(rr(1.12, 0.78, 0.2), 0.06, 0.04, 3);
  const keys = [['width', -2.15, '#d5d9e0', 'ms'], ['freq', -0.72, '#d5d9e0', 'Hz'], ['run', 0.72, '#3fae6a', 'run'], ['one', 2.15, '#e8b23c', '1×']].map(([name, x, col, label]) => {
    const grp = new THREE.Group(); grp.position.set(x, 0.8, 1.345); unit.add(grp);
    const body = add(grp, keyGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 })), top = add(grp, new THREE.PlaneGeometry(1.0, 0.66), new THREE.MeshStandardMaterial({ map: keyTex(col, label), roughness: 0.75 }), 0, 0, 0.072, false);
    body.userData.act = top.userData.act = name; picks.push(body, top); return { grp, name, t: -1e9 }; });

  const knob = new THREE.Group(); knob.position.set(0, -2.95, 1.31); unit.add(knob);
  const kg = new THREE.LatheGeometry([[0, 1.0], [1.02, 1.0], [1.15, 0.94], [1.22, 0.8], [1.22, 0.32], [1.44, 0.2], [1.5, 0.02], [1.5, 0]].map(p => new THREE.Vector2(p[0], p[1])), 96); kg.rotateX(Math.PI / 2);
  const knurl = (() => { const [c, g] = cvs(64, 8); g.fillStyle = '#808080'; g.fillRect(0, 0, 64, 8); g.fillStyle = '#ececec'; g.fillRect(0, 0, 26, 8); g.fillStyle = '#2c2c2c'; g.fillRect(40, 0, 14, 8); const t = tex(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 1); return t; })();
  const brushed = (() => { const [c, g] = cvs(512, 512); g.fillStyle = '#c9ced6'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); for (let i = 0; i < 720; i++) { g.rotate(TAU / 720); const v = i % 3 ? 255 : 40; g.strokeStyle = `rgba(${v},${v},${v},${0.05 + Math.random() * 0.12})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.stroke(); } return tex(c); })();
  const kb = add(knob, kg, new THREE.MeshStandardMaterial({ color: 0x24272e, roughness: 0.48, metalness: 0.4, bumpMap: knurl, bumpScale: 1.4, side: THREE.DoubleSide }));
  const cap = add(knob, new THREE.CircleGeometry(0.98, 64), new THREE.MeshStandardMaterial({ map: brushed, roughness: 0.32, metalness: 0.9 }), 0, 0, 1.004, false);
  add(knob, new THREE.BoxGeometry(0.1, 0.56, 0.03), new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.4, emissive: 0xff7a1a, emissiveIntensity: 0.3 }), 0, 0.6, 1.02, false);
  add(knob, new THREE.BoxGeometry(0.08, 0.3, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), 0, 1.38, 0.2, false);
  kb.userData.act = cap.userData.act = 'dial'; picks.push(kb, cap);

  const plug = (x, col) => { const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.5 }); add(unit, new THREE.CylinderGeometry(0.4, 0.4, 0.16, 32), mDark, x, 7.12, 0); add(unit, new THREE.CylinderGeometry(0.28, 0.3, 1.3, 28), mat, x, 7.8, 0); add(unit, new THREE.CylinderGeometry(0.11, 0.24, 0.75, 20), mat, x, 8.8, 0); };
  plug(-1.3, 0x17181c); plug(1.3, 0xc4201c);
  dev.updateMatrix(); const U = (x, y, z) => V(x, y + 7.1, z).applyMatrix4(dev.matrix);
  const cable = (pts, r, mat) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 140, r, 10), mat); m.castShadow = true; m.receiveShadow = true; table.add(m); return m; };
  cable([V(-2.1, 8.01, -3.02), V(-2.1, 0.5, -6.22), V(-1.9, 0.08, -6.4), V(1.9, 0.08, -6.4), V(2.1, 0.5, -6.22), V(2.1, 8.01, -3.02)], 0.09, mChrome);   /* wire stand */

  /* insulated stimulating needle, lying on the bench: black lead (negative), injection line */
  const needle = new THREE.Group(); needle.position.set(-5.0, 0.21, 3.5); needle.quaternion.setFromUnitVectors(V(1, 0, 0), V(0.95, -0.024, 0.3).normalize()); table.add(needle);
  const cylX = (rt, rb, len, seg = 24) => { const g = new THREE.CylinderGeometry(rt, rb, len, seg); g.rotateZ(-Math.PI / 2); return g; };
  const mHub = new THREE.MeshPhysicalMaterial({ color: 0x4aa3e0, roughness: 0.22, clearcoat: 0.8, transparent: true, opacity: 0.9 });
  add(needle, cylX(0.14, 0.2, 1.1), mHub); add(needle, cylX(0.26, 0.26, 0.2), mHub, -0.62, 0, 0); add(needle, new THREE.BoxGeometry(0.34, 0.05, 1.0), mHub, -0.12, 0, 0);
  add(needle, cylX(0.045, 0.045, 5, 12), new THREE.MeshStandardMaterial({ map: marksTex(), roughness: 0.7 }), 3.05, 0, 0);
  add(needle, cylX(0.004, 0.044, 0.42, 12), mChrome, 5.76, 0, 0);
  needle.updateMatrix(); const N = (x, y, z) => V(x, y, z).applyMatrix4(needle.matrix), flat = (p, y = 0.08) => { p.y = y; return p; };
  cable([U(-1.3, 9.15, 0), U(-1.3, 10.2, 0), V(-3.2, 16.9, -4.4), V(-6.0, 13.6, -3.6), V(-8.0, 6.5, -1.6), V(-8.5, 1.0, 0.3), flat(V(-7.9, 0, 2.0), 0.1), flat(N(-1.5, 0, -0.75), 0.1), N(-0.42, 0.02, -0.3)], 0.085, mBlk);
  cable([N(-0.72, 0, 0), N(-1.5, 0, 0.3), flat(N(-2.0, 0, 1.6)), flat(N(-1.2, 0, 2.9)), flat(N(0.5, 0, 3.4))], 0.07, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, roughness: 0.08, clearcoat: 1 }));
  { const p = flat(N(0.72, 0, 3.42), 0.11), c = add(table, cylX(0.13, 0.16, 0.5), new THREE.MeshPhysicalMaterial({ color: 0xf4f5f7, roughness: 0.3, clearcoat: 0.5 }), p.x, p.y, p.z); c.quaternion.copy(needle.quaternion); }

  /* skin electrode with its red lead (positive); the clip lifts off when the pad is disconnected */
  const pad = new THREE.Group(); pad.position.set(5.2, 0, 3.6); table.add(pad);
  const mFoam = new THREE.MeshStandardMaterial({ color: 0xf1f2f4, roughness: 0.95, bumpMap: G, bumpScale: 1 });
  const disc = add(pad, new THREE.CylinderGeometry(1.4, 1.4, 0.09, 48), [mFoam, new THREE.MeshStandardMaterial({ map: padTex(), roughness: 0.95, bumpMap: G, bumpScale: 1 }), mFoam], 0, 0.045, 0);
  add(pad, new THREE.BoxGeometry(0.9, 0.05, 0.7), mFoam, -1.6, 0.03, 0.4); add(pad, new THREE.CylinderGeometry(0.2, 0.25, 0.12, 24), mChrome, 0, 0.15, 0); add(pad, new THREE.SphereGeometry(0.17, 20, 12), mChrome, 0, 0.25, 0);
  const clip = new THREE.Group(); table.add(clip); const mClip = new THREE.MeshPhysicalMaterial({ color: 0xc4201c, roughness: 0.35, clearcoat: 0.6 });
  const cb = add(clip, new THREE.CylinderGeometry(0.44, 0.47, 0.28, 32), mClip), cb2 = add(clip, new THREE.BoxGeometry(0.62, 0.2, 0.34), mClip, 0.55, 0, 0);
  disc.userData.act = cb.userData.act = cb2.userData.act = 'pad'; picks.push(disc, cb, cb2);
  let redCable = null, padOn = null;
  function setPad(on) {
    if (on === padOn) return; padOn = on; const p = on ? V(5.2, 0.42, 3.6) : V(7.8, 0.15, 5.0), a = on ? 0.64 : 1.25; clip.position.copy(p); clip.rotation.set(0, a, 0);
    const out = d => V(p.x + d * Math.cos(a), p.y, p.z - d * Math.sin(a)); if (redCable) { redCable.geometry.dispose(); table.remove(redCable); }
    redCable = cable([U(1.3, 9.15, 0), U(1.3, 10.2, 0), V(3.2, 16.9, -4.4), V(6.0, 13.6, -3.6), V(8.0, 6.5, -1.6), V(8.6, 1.2, 0.2), flat(out(2.1), 0.12), out(0.86)], 0.085, mRed);
  }

  /* ---------- state, view and interaction ---------- */
  let view = { iSet: 1e-3, iDel: 1e-3, width: 0.2e-3, freq: 2, load: 5e3, pad: true, open: false, limited: false, run: false, charge: 0.2e-6 };
  let az = -0.42, el = 0.26, tAz = az, tEl = el, zoom = 1, tZoom = 1, auto = !reduced, drag = null, pulseT = -1e9, pulseCol = 0x35e07a, lcdDirty = true, lastPhase = '', kAng = 0, kTarget = 0, vis = true, w = 0, h = 0, dirty = true;
  const t0 = performance.now(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tgt = V(0, 7.0, 0.6), tTgt = tgt.clone();
  const angleFor = mA => -((-135 + (Math.min(5, Math.max(0, mA)) / 5) * 270) * Math.PI) / 180;
  function size() { const W = stage.clientWidth || 300, H = canvas.clientHeight || 500; if (W !== w || H !== h) { w = W; h = H; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = true; } }
  function frame(now) {
    requestAnimationFrame(frame); if (!vis) return; size(); const t = (now - t0) / 1000;
    if (auto) tAz = -0.42 + 0.5 * Math.sin(t * 0.3);
    const moving = Math.abs(tAz - az) + Math.abs(tEl - el) + Math.abs(tZoom - zoom) + tgt.distanceTo(tTgt) > 1e-4; az += (tAz - az) * 0.12; el += (tEl - el) * 0.12; zoom += (tZoom - zoom) * 0.12; tgt.lerp(tTgt, 0.12);
    const dist = 37 * zoom * Math.max(1, 0.98 / cam.aspect); cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * dist, tgt.y + Math.sin(el) * dist, tgt.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(tgt);
    const decay = Math.max(0, 1 - (now - pulseT) / 160), blink = view.open ? (reduced || Math.floor(t * 2.5) % 2 === 0 ? 1 : 0) : 0;
    ledPulse.mat.emissive.setHex(pulseCol); ledPulse.mat.emissiveIntensity = 3.2 * decay; ledPulse.s.material.color.setHex(pulseCol); ledPulse.s.material.opacity = 0.9 * decay;
    ledAlarm.mat.emissiveIntensity = 3.2 * blink; ledAlarm.s.material.opacity = 0.9 * blink;
    const phase = `${blink}${decay > 0 ? 1 : 0}`; if (lcdDirty || phase !== lastPhase) { drawLcd(lg, view, !!blink, decay > 0); lcdT.needsUpdate = true; lcdDirty = false; lastPhase = phase; dirty = true; }
    let keyAnim = false; for (const k of keys) { const d = now - k.t < 140; k.grp.position.z = 1.345 - (d ? 0.05 : 0); keyAnim = keyAnim || d || now - k.t < 200; }
    const turning = Math.abs(kTarget - kAng) > 1e-3; kAng += (kTarget - kAng) * 0.3; knob.rotation.z = kAng;
    if (dirty || moving || auto || decay > 0 || keyAnim || turning) { renderer.render(scene, cam); dirty = false; }
  }
  const hit = e => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); const o = ray.intersectObjects(picks, false)[0]; return o ? o.object.userData.act : null; };
  function press(name) { const k = keys.find(q => q.name === name); if (k) k.t = performance.now(); dirty = true; if (api.onKey) api.onKey(name); }
  canvas.addEventListener('pointerdown', e => {
    auto = false; const act = hit(e); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capture */ }
    if (act === 'dial') drag = { mode: 'dial', x: e.clientX, y: e.clientY, v: view.iSet * 1e3 }; else if (act) drag = { mode: 'key', act, x: e.clientX, y: e.clientY }; else drag = { mode: 'orbit', x: e.clientX, y: e.clientY, az: tAz, el: tEl };
    canvas.style.cursor = drag.mode === 'orbit' ? 'grabbing' : canvas.style.cursor;
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) { const a = hit(e); canvas.style.cursor = a === 'dial' ? 'ew-resize' : a ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.mode === 'orbit') { views.forEach(q => q.setAttribute('aria-pressed', 'false')); tAz = drag.az - dx * 0.008; tEl = Math.min(1.3, Math.max(0.04, drag.el + dy * 0.006)); }
    else if (drag.mode === 'dial' && api.onCurrent) api.onCurrent(Math.min(5, Math.max(0, Math.round((drag.v + ((dx - dy) / 5) * 0.05) * 20) / 20)));
  });
  const end = (e, ok) => { if (ok && drag && drag.mode === 'key' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) press(drag.act); drag = null; canvas.style.cursor = 'grab'; }; canvas.addEventListener('pointerup', e => end(e, true)); canvas.addEventListener('pointercancel', e => end(e, false));
  const views = [...host.querySelectorAll('.s3-views button')];
  const VIEWS = [[0, 0.24, 1, 7, 0.6], [-1.4, 0.2, 1, 7, 0.6], [Math.PI, 0.22, 1, 7, 0.6], [1.4, 0.2, 1, 7, 0.6], [0.25, 0.95, 0.9, 3.5, 1.5], [0, 0.2, 0.44, 9.5, -0.6], [0, 0.2, 0.44, 4.6, 0.6]];
  host.querySelector('.s3-views').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); auto = false; const [a, b2, z, ty, tz] = VIEWS[+b.dataset.v]; tAz = a + Math.round((az - a) / TAU) * TAU; tEl = b2; tZoom = z; tTgt.set(0, ty, tz); views.forEach(q => q.setAttribute('aria-pressed', String(q === b))); if (reduced) { az = tAz; el = tEl; zoom = tZoom; tgt.copy(tTgt); } dirty = true; });
  if (window.IntersectionObserver) new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; dirty = true; }).observe(stage);
  setPad(true); kAng = kTarget = angleFor(1); requestAnimationFrame(frame);

  return {
    update(v) { view = { ...view, ...v }; setPad(view.pad !== false); kTarget = angleFor(view.iSet * 1e3); if (reduced) kAng = kTarget; lcdDirty = dirty = true;
      canvas.setAttribute('aria-label', `Rotatable model of a nerve stimulator. Display: set current ${(view.iSet * 1e3).toFixed(2)} milliamp, delivered ${(view.open ? 0 : view.iDel * 1e3).toFixed(2)} milliamp, pulse ${(view.width * 1e3).toFixed(2)} milliseconds, ${view.freq} hertz. ${view.open ? 'Open circuit alarm.' : view.limited ? 'Voltage limit.' : 'Circuit complete.'}`); },
    pulse() { if (view.open || !(view.iDel > 0)) return; pulseT = performance.now(); pulseCol = view.limited ? 0xffb020 : 0x35e07a; },
    look(a, e, z = 1, ty = 7, tz = 0.6) { auto = false; tAz = az = a; tEl = el = e; tZoom = zoom = z; tTgt.set(0, ty, tz); tgt.copy(tTgt); dirty = true; },
    debug: { scene, cam, renderer, picks, leds: [ledPulse, ledAlarm], get az() { return az; } }
  };
  } catch (e) { console.error('stim3d', e); try { renderer.dispose(); } catch (err) { /* nothing to free */ } host.hidden = true; return null; }
}
