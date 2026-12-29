/* NORA² cutaway tissue block (standalone ES module; three.js r160, WebGL2).
   --------------------------------------------------------------------------------------------------------------------------
   mountCutaway(el, opts) draws, for one block page:
     1. a STILL picture of the patient with the probe resting in place (rendered once, then left as a picture: it does not turn);
     2. beside it the MAGNIFIED TISSUE BLOCK cut out under the probe, which turns freely: skin, subcutaneous fat, each muscle in
        cross-section, bone and target, the probe on top, the needle through every layer and the local anaesthetic in its plane;
     3. every needle and every deposit the block's data holds, each named.

     import { mountCutaway } from '../assets/cutaway3d.js';
     const fig = mountCutaway(el, { block: 'paediatric-esp', style: 'stepped', labels: true, autoRotate: true });
     fig.ready.then(...);  fig.setView('face');  fig.setNeedle(0.6);  fig.setDeposit(1);  fig.setTourStep(3);  fig.dispose();

   opts   block      id of a manifest in media/model3d/cutaway/ (required)
          style      'box' | 'stepped' (default: the preset the manifest marks as default)
          labels     true (default) | false
          autoRotate true (default): a slow gentle sway that stops at the first touch; never when the reader asks for reduced motion
          stage      'dark' (default, the approved block-scene stage) | 'paper' (white, as printed illustrations)
          def        optional figure words for this block: an object, or the address of a JSON file holding one definition or a list
                     of them (the shape of defs-*.json: labels, tour captions, key lines, orientation words).
                     A manifest may carry the same object under "figure". Without it the engine writes plain words from the manifest.
          indentation optional: false (no needle indentation), or the data itself, or the address of an indentation file; left out,
                     the manifest's "indentation" is used, else <block>.indentation.json is asked for once (see INDENTATION below)
          view, needle (0..1), deposit (0..1), probe, beam, needleMarks, labDraft (passed through; nothing is un-held by this module)
   returns { ready, setView, setStyle, setLayer, setLabels, setNeedle, setDeposit, setProbe, setBeam, play, setTourStep, tourSteps,
             getState, dispose }  and fires a bubbling event "nora-cutaway-tour" on el at every guided step.

   THE ENGINE KNOWS NO BLOCK. Everything block-specific is read from the manifest (FORMAT.md): frame and face
   words, box and presets, pieces (real geometry, cut by the block), zones (drawn layers), extras, deposits and their parting fields,
   needles with the layers they pass, probe, anchors, paths, the still. A new block is data only.

   WHAT IS REAL AND WHAT IS DRAWN
   Real    every piece of the manifest: adult model geometry (Z-Anatomy, CC BY-SA 4.0, on BodyParts3D, CC BY-SA 2.1 JP), cut exactly
           by the block's planes. Outlines of all cut faces are the true cuts.
   Drawn   the inside of every cut face (fascicles, perimysium, marrow, trabeculae, lobules: procedural, ILLUSTRATIVE); the layers the
           manifest tags "drawn to sourced relations, illustrative" (skin thickness, fat, fascia and loose tissue, pleura or
           peritoneum, the spinal cord); fibre lines (assets/musclefibre.js); the probe, the needle, the local anaesthetic and the
           way it parts its plane. No depth, angle or volume is shown: nothing measured from the model is a fact.
   Body    the still uses the body the manifest names (child: MakeHuman, CC0, about 1 year). The face is kept out of the picture.
   Rules   No external requests. One WebGL context per figure, given back when the figure is off screen.
           Software checking is never clinical validation.

   PROBE OPTIONS (25 December 2026). All in the manifest's "probe"; left out, everything is drawn as before. No number here is a fact.
     face        { "shape": "curved", "radius_mm": R, "skin_blend_mm": B }: a convex array. The face is an arc of radius R across
                 length_mm (its chord); its middle stays at probe.centre, axes and scan plane unchanged. Skin and fat are fitted to
                 the arc and ease back to their own shape over B mm; from the bottom of the fat down nothing moves. The beam opens
                 from the arc's centre of curvature. Needs radius_mm above half of length_mm, the skin and fat interfaces, the
                 probe along u and facing w; otherwise a console warning is given and the flat probe is drawn.
     beam_edge   "line" (default) | "soft" (the sheet fades out sideways, no line over the tissue) | "none" (even sheet, no line)
     skin_strip  "square" (default) | "blend": the strip of skin and fat kept in front of the cut is rounded into the cut face at
                 both ends and at its bottom, so that no step and no dark underside shows.

   LABELS (VER 3, 10 December 2026)
   Anchor  a label with an anchor goes to that point whenever the point can be seen from the view: the anchor wins over the placer's
           cost, which then only chooses the column. Anchors come from the definition (labels.anchors: { "<label words>": [u, v, w] or
           { p: [u, v, w] } }) or else from the manifest (anchors.*.label and .p). Where the anchor cannot be seen the label falls back to
           its other points, or is not shown.
   Leaders no two leaders cross, and no leader runs through another label, where exchanging two labels or moving one (in its
           column, or to the other column) removes it; on a narrow screen the rows keep inside the stage and the inner row stands
           clear of the outer row's leaders where the width allows.
   Needles the label of a needle travels with its hub, and is moved off every other label, the leader lines, the still picture,
           the side word, the compass and the other needle labels, joined to its hub by a leader.
   Compass the six words are kept inside the stage (never cut at the edge on a narrow screen).
   Key     a figure line that begins with a layer's name and a colon ("Nerves: ...") replaces the standard words of that layer's row
           (or labels.key_layers / key_layers: { "<layer id or name>": "words" }); a mixed path layer says "source curves of the model;
           dashed: drawn by NORA²", never "real model geometry, with drawn tissue round it".

   INDENTATION (VER 4, 18 December 2026)
   Rule    on every block the needle indents the skin and the fat, and each fascial layer and muscle surface tents ahead of the tip
           and then gives (the pop), on the surfaces and on the cut face alike.
   Data    <block>.indentation.json beside the manifest (written by indent_*.py). For each needle: the surfaces
           it meets, with at_mm (where along the needle), depth_mm and t_pop (how far the surface is pushed before it gives),
           radius_mm and decay_mm (how wide and how deep the push reaches), residual_mm over relax_mm of further advance (what is
           left after the pop; or over settles_after_stop_s where the pop falls at the end of the travel), layers_moved, interface,
           and the runs where fat or loose tissue is pressed (kind "compress", at_mm to to_mm). never_move lists what stays still.
   Found   opts.indentation, else the manifest's "indentation" (false: none; a file name beside the manifest; or the data itself),
           else ONE quiet request for <block>.indentation.json (a block without the file answers 404 once and is drawn exactly as
           in VER 3; nothing is logged by this module). Data written for another build of the block (manifest_bin_sha256, needle
           paths) is not drawn; getState().indentation says why.
   Drawn   one smooth displacement field for all soft tissue, summed in the vertex shader from at most 16 kernels (section 1b).
           While the needle moves only those few uniforms change: no mesh is rebuilt. Once, at load, the triangles round each
           needle are made finer (so that a dent has vertices to bend) and each vertex gets a hold (0 at bone, lung, cord, vessels,
           nerves, whatever never_move lists and under the probe's face; 1 from 1.75 mm away). Outer surfaces, cut faces and the
           drawn insides of the cut faces move together, because all are moved by the same field from their place at rest.
           Under the probe (the strip of skin and fat kept in front of the cut) the tissue moves as its point in the scan plane
           moves, so the front of that strip shows the same dent as the cut face behind it (indentStrip).
   Timing  as the data's timeline_rule, with what the picture needs added: a surface is met where it is DRAWN (where the mesh lies
           0.3 mm or more off the data's at_mm, the drawn place is used and getState().indentation.notes says so); it is never
           behind the sharp point of the bevel before its pop; a push never folds the tissue ahead of it; the pressed fat is a
           swelling that travels with the tip. While
           the needle plays or glides between tour steps it slows where a surface tents, so the tent and the pop can be seen.
   Limits  ILLUSTRATIVE. Depths, widths and timing are figure choices of the data, not measurements; no tissue mechanics is solved.
           Software checking of this is never clinical validation. */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { muscleFibreMaterial } from './musclefibre.js';

const VER = '5';
const SITE = new URL('../', import.meta.url);
const DATA = new URL('media/model3d/cutaway/', SITE);
const POSTERS = new URL('media/figs/cutaway/', SITE);
const store = new Map();
const once = (k, f) => { if (!store.has(k)) { const p = f(); store.set(k, p); p.catch(() => store.delete(k)); } return store.get(k); };
const getJSON = u => once('j:' + u, () => fetch(u).then(r => { if (!r.ok) throw new Error('cutaway3d: ' + u + ' (' + r.status + ')'); return r.json(); }));
const getBuf = u => once('b:' + u, () => fetch(u).then(r => { if (!r.ok) throw new Error('cutaway3d: ' + u + ' (' + r.status + ')'); return r.arrayBuffer(); }));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ss = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
/* Words shown on a page never carry an internal note: pub() drops such clauses; scrub() applies it to every string of a figure's words once, at load. */
const REVW = /\b(?:(?:this|the|its|source) model\b|adult model's|real model geometry|model (?:line|data)|the source leaves|source fault|than in life|not drawn|not shown|left out|not added|not in this block|held back|held until|held in the data|thinned|drawn thin|layers closed up|not modelled|not built|the viewer|said so in the key|figure choice|corrected (?:path|paths|line|centre line)|Dr [a-z]{8}|not a measured layer|not posed|not turned in this picture|as it is: standing)|\(spec /i;
const pub = s => {
  let t = String(s == null ? '' : s); if (!REVW.test(t)) return t;
  t = t.replace(/\s*\([^()]*\)/g, m => REVW.test(m) ? '' : m);
  t = t.replace(/\S[^]*?(?:[.!?;](?=\s)|$)\s*/g, m => {
    if (!REVW.test(m)) return m;
    const stop = /[.!?]\s*$/.test(m), good = [];
    for (const c of m.replace(/[.!?;]\s*$/, '').split(/,\s+/)) { if (REVW.test(c)) break; good.push(c); }
    const k = good.join(', '); return k.length > 3 ? k + (stop ? '. ' : ' ') : '';
  });
  return t.replace(/\s{2,}/g, ' ').replace(/\s+([.,;:])/g, '$1').trim().replace(/[;,:]$/, '.');
};
const scrub = o => { if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) { if (typeof o[i] === 'string') o[i] = pub(o[i]); else scrub(o[i]); } } else if (o && typeof o === 'object') { for (const k of Object.keys(o)) { if (typeof o[k] === 'string') o[k] = pub(o[k]); else scrub(o[k]); } } };
const noPaths = s => String(s || '').replace(/\(?\b(?:media|docs|assets|lab)\/[^\s),;]+\)?/g, '').replace(/\s{2,}/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();   /* never show a local file path */
const bare = s => String(s || '').replace(/\s*\([^)]*\)/g, '').trim();
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const low1 = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const norm = s => bare(String(s || '')).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(the|a|an|of|muscle|muscles)\b/g, ' ').replace(/(es|s)\b/g, '').replace(/\s+/g, ' ').trim();

/* ====================================================================================================================
   1. DATA: decoding (FORMAT.md section 5), preset rule, parting fields
   ==================================================================================================================== */
function decodeMesh(buf, r) {
  const q16 = new Uint16Array(buf, r.pos, r.vertices * 3), pos = new Float32Array(r.vertices * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = r.q_min[i % 3] + q16[i] * r.q_step;
  const idx = r.index_type === 'u16' ? new Uint16Array(buf, r.idx, r.triangles * 3) : new Uint32Array(buf, r.idx, r.triangles * 3);
  const out = { pos, idx, groups: r.groups.map(g => ({ start: g[0], count: g[1], part: g[2], surf: g[3], face: g[4] })) };
  if (r.nrm !== undefined) out.nrm = Float32Array.from(new Int8Array(buf, r.nrm, r.vertices * 3), v => v / 127);
  if (r.fib !== undefined) {
    const p16 = new Uint16Array(buf, r.pi, r.vertices * 3); out.pi = new Float32Array(r.vertices * 3);
    for (let i = 0; i < out.pi.length; i++) out.pi[i] = r.pi_min[i % 3] + p16[i] * r.pi_step;
    out.ten = new Uint8Array(buf.slice(r.ten, r.ten + r.vertices)); out.lc = new Uint8Array(buf.slice(r.lc, r.lc + r.vertices));
    out.fib = new Int8Array(buf.slice(r.fib, r.fib + r.vertices * 3));
  }
  if (r.rest !== undefined) out.rest = new Float32Array(buf.slice(r.rest, r.rest + r.vertices * 4));
  return out;
}
/* ====================================================================================================================
   1c. OPTIONAL PROBE SETTINGS (see the head of this file): convex face, tissue fitted to it, blended strip. None set: null, and
       nothing below runs.
   ==================================================================================================================== */
function probeFace(P) {
  const F = P && P.face; if (!F || F === 'flat' || F.shape === 'flat') return null;
  const R = +(F.radius_mm || P.face_radius_mm), hl = P.length_mm / 2, no = t => { console.warn('cutaway3d: probe.face: ' + t + ': the flat probe is drawn'); return null; };
  if ((F.shape || F) !== 'curved') return no('unknown shape'); if (!(hl > 0) || !(R > hl * 1.02)) return no('radius_mm must be larger than half of length_mm');
  const x = unit3(P.long_axis), z = unit3(P.normal); if (Math.abs(x[0]) < 0.999 || z[2] < 0.999) return no('the probe does not lie along u facing w');
  const end = R - Math.sqrt(R * R - hl * hl), slope = hl / Math.sqrt(R * R - hl * hl), sag = t => { t = Math.abs(t); return t <= hl ? R - Math.sqrt(R * R - t * t) : end + (t - hl) * slope; };
  return { R, hl, hw: (P.width_mm || 10) / 2, end, slope, sag, half: Math.asin(hl / R), blend: +F.skin_blend_mm > 0 ? +F.skin_blend_mm : Math.max(8, 2.2 * end) };
}
/* the drawn layers under the probe, read once from the manifest's own surfaces (changed in this figure's copy of the data, so that
   labels and needle surfaces follow). C.fit = { surfaces, lift, disp, strip } */
function fitTissue(C) {
  const man = C.man, P = man.probe; C.face = probeFace(P); C.fit = null; const blend = P && P.skin_strip === 'blend'; if (!C.face && !blend) return;
  const I = man.interfaces, sk = (man.zones || []).find(z => z.kind === 'skin'), ft = sk && (man.zones || []).find(z => z.kind === 'fat' && z.top_interface === sk.bottom_interface);
  if (!I || !I.grid || !ft || ![sk.top_interface, sk.bottom_interface, ft.bottom_interface].every(k => I.surfaces && I.surfaces[k])) { console.warn('cutaway3d: probe options need the skin and fat interfaces of the block: drawn as before'); C.face = null; return; }
  const g = I.grid, F = n => new Float32Array(C.buf.slice(I.surfaces[n].offset, I.surfaces[n].offset + g.nu * g.nv * 4)), S0 = F(sk.top_interface), S1 = F(sk.bottom_interface), top1 = S1.slice(), SF = F(ft.bottom_interface).slice();
  const ix = (A, x) => { x = clamp(x, A[0], A[A.length - 1]); let lo = 0, hi = A.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= x) lo = m; else hi = m; } return [lo, (x - A[lo]) / ((A[hi] - A[lo]) || 1)]; };
  const at = (T, u, v) => { const [i, a] = ix(g.u, u), [j, b] = ix(g.v, v), f = (p, q) => T[p * g.nv + q]; return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b; };
  const fc = C.face, c = P.centre, fit = C.fit = { lift: null, disp: null, strip: null };
  if (fc) {
    /* along the face: the arc; past its ends the skin leaves the edge a little flatter than the arc and eases back to its own shape */
    const along = t => { t = Math.abs(t); if (t <= fc.hl) return fc.sag(t); const q = (t - fc.hl) / fc.blend; if (q >= 1) return 0; return fc.end * (1 + 2 * q) * (1 - q) * (1 - q) + 0.35 * fc.slope * fc.blend * q * (1 - q) * (1 - q); };
    fit.lift = (u, v) => along(u - c[0]) * (1 - sm(fc.hw, fc.hw + fc.blend, Math.abs(v - c[1])));
    fit.disp = (u, v, w) => { const L = fit.lift(u, v); if (!L) return 0; const b = at(SF, u, v), t = at(top1, u, v); return L * clamp((w - b) / Math.max(t - b, 0.05), 0, 1); };
    for (let i = 0; i < g.nu; i++) for (let j = 0; j < g.nv; j++) { const L = fit.lift(g.u[i], g.v[j]); S0[i * g.nv + j] += L; S1[i * g.nv + j] += L; }
    new Uint8Array(C.buf).set(new Uint8Array(S0.buffer), I.surfaces[sk.top_interface].offset); new Uint8Array(C.buf).set(new Uint8Array(S1.buffer), I.surfaces[sk.bottom_interface].offset);
    for (const n of man.needles || []) if (n.entry && fit.lift(n.entry[0], n.entry[1]) > 0.3) console.warn('cutaway3d: probe.face: needle ' + n.id + ' enters where the skin is fitted to the curved face; its entry point needs new figure data');
  }
  if (blend) { const cuts = (man.box && man.box.cuts) || [], sc = cuts.find(q => q.id === 'scan'), lp = cuts.find(q => q.id === 'lip'); if (sc && lp && sc.axis === 'v' && lp.axis === 'v') fit.strip = { at: +sc.at, lip: +lp.at, s0: (u, v) => at(S0, u, v), s1: (u, v) => at(S1, u, v), sf: (u, v) => at(SF, u, v) }; }
}
/* one decoded mesh fitted to the arc; normals are turned by the slope of the same shift */
function fitMesh(C, m) {
  const D = C.fit.disp, p = m.pos, e = 0.15;
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], d = D(x, y, z);
    if (m.nrm && Math.abs(m.nrm[i + 2]) > 1e-3 && (d || D(x + e, y, z) || D(x - e, y, z))) { const gx = (D(x + e, y, z) - D(x - e, y, z)) / (2 * e), gy = (D(x, y + e, z) - D(x, y - e, z)) / (2 * e), n = unit3([m.nrm[i] - gx * m.nrm[i + 2], m.nrm[i + 1] - gy * m.nrm[i + 2], m.nrm[i + 2]]); m.nrm[i] = n[0]; m.nrm[i + 1] = n[1]; m.nrm[i + 2] = n[2]; }
    p[i + 2] = z + d; }
}
/* the strip in front of the cut: how far each of its points goes back towards the cut face (attribute aStrip: along v, along w, and v of its pattern) and how its normal
   turns (aStripN). Drawn only where the tissue in front of the strip is cut away (uStrip, set by applyPreset). */
function fitStrip(C, R) {
  const s = C.fit.strip, bu = C.man.box.u, bv = C.man.box.v, lo = Math.min(s.at, s.lip), hi = Math.max(s.at, s.lip), same1 = (a, b) => Math.abs(a - b) < 0.01, wid = hi - lo;
  if (R.list !== 'zones' || (R.T !== 'skin' && R.T !== 'fat') || !(wid > 0.5)) return;
  const pi = (R.rec.parts || []).findIndex(p => p.u && p.v && same1(p.v[0], lo) && same1(p.v[1], hi) && p.u[0] > bu[0] + 0.01 && p.u[1] < bu[1] - 0.01); if (pi < 0) return;
  const pt = R.rec.parts[pi], pos = R.m.pos, nr = R.geo.attributes.normal.array, d = new Float32Array(R.n * 3), dn = new Float32Array(R.n * 3), q = Float32Array.from(pos);
  for (const gr of R.m.groups) if (gr.part === pi) for (const v of gr.vs) { const u = pos[v * 3], y = pos[v * 3 + 1], w = pos[v * 3 + 2], e = clamp(Math.min(u - pt.u[0], pt.u[1] - u) / wid, 0, 1), fat = R.T === 'fat', t0 = s.s1(u, y), low = fat ? clamp((t0 - w) / Math.max(t0 - s.sf(u, y), 0.05), 0, 1) : 0;
    const y1 = s.at + (y - s.at) * Math.sqrt(1 - (1 - e) * (1 - e)) * (1 - low), w1 = fat ? s.s1(u, y1) * (1 - low) + s.sf(u, y1) * low : w + s.s0(u, y1) - s.s0(u, y);   /* it stays on the surfaces of its own layer */
    d[v * 3] = y1 - y; d[v * 3 + 1] = w1 - w; q[v * 3 + 1] = y1; q[v * 3 + 2] = w1; }
  for (const gr of R.m.groups) if (gr.part === pi && gr.F && gr.face !== 'scan-' && gr.face !== 'scan+') {   /* the front wall: normals of its new shape, lit mainly as the cut face it runs into */
    const acc = new Map(); for (const v of gr.vs) acc.set(v, [0, 0, 0]);
    for (let i = gr.start; i < gr.start + gr.count; i += 3) { const t = [R.m.idx[i], R.m.idx[i + 1], R.m.idx[i + 2]], P = t.map(v => [q[v * 3], q[v * 3 + 1], q[v * 3 + 2]]), n = cross3([P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]]); for (const v of t) { const a = acc.get(v); a[0] += n[0]; a[1] += n[1]; a[2] += n[2]; } }
    const f = [0, s.lip < s.at ? -1 : 1, 0]; for (const v of gr.vs) d[v * 3 + 2] = s.at - q[v * 3 + 1];   /* its tissue pattern is that of the cut face behind it, so the two run on without a seam */
    for (const [v, a] of acc) { const n = dot3(a, a) > 1e-12 ? unit3(a) : f, k = R.T === 'fat' ? 0.1 : 0.45, w = unit3([n[0] * k + f[0] * (1 - k), n[1] * k + f[1] * (1 - k), n[2] * k]); for (let j = 0; j < 3; j++) dn[v * 3 + j] = w[j] - nr[v * 3 + j]; }
  }
  R.geo.setAttribute('aStrip', new THREE.BufferAttribute(d, 3)); R.geo.setAttribute('aStripN', new THREE.BufferAttribute(dn, 3)); R.strip = { front: { u: pt.u, v: s.lip < s.at ? [bv[0], s.lip] : [s.lip, bv[1]] }, u: { value: 1 } };
}
/* the patient picture: the body skin under the footprint fitted to the same arc (s: the size the probe is drawn at there) */
function fitBodySkin(fc, g, s, c, x, y, z) {
  const p = Float32Array.from(g.attributes.position.array), nq = g.attributes.normal.array, k = nq instanceof Int16Array ? 32767 : 1, n = nq.slice(), idx = g.index.array, hit = new Map(), hl = fc.hl * s, hw = fc.hw * s, B = fc.blend * s;
  for (let i = 0; i < p.length; i += 3) { const dx = p[i] - c.x, dy = p[i + 1] - c.y, dz = p[i + 2] - c.z, a = Math.abs(dx * x.x + dy * x.y + dz * x.z), b = Math.abs(dx * y.x + dy * y.y + dz * y.z); if (a > hl + B || b > hw + B) continue;
    const h = dx * z.x + dy * z.y + dz * z.z; if (Math.abs(h) > hl + 10 || n[i] * z.x + n[i + 1] * z.y + n[i + 2] * z.z < 0.15 * k) continue;
    const w = (1 - sm(hl, hl + B, a)) * (1 - sm(hw, hw + B, b)), d = (fc.sag(Math.min(a, hl) / s) * s - h) * w; if (!w) continue; p[i] += z.x * d; p[i + 1] += z.y * d; p[i + 2] += z.z * d; hit.set(i / 3, [0, 0, 0]); }
  for (let i = 0; i + 2 < idx.length; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]]; if (!t.some(v => hit.has(v))) continue; const A = t[0] * 3, D = t[1] * 3, E = t[2] * 3, q = cross3([p[D] - p[A], p[D + 1] - p[A + 1], p[D + 2] - p[A + 2]], [p[E] - p[A], p[E + 1] - p[A + 1], p[E + 2] - p[A + 2]]); for (const v of t) { const o = hit.get(v); if (o) { o[0] += q[0]; o[1] += q[1]; o[2] += q[2]; } } }
  for (const [v, q] of hit) { if (dot3(q, q) < 1e-12) continue; let u = unit3(q); if (u[0] * n[v * 3] + u[1] * n[v * 3 + 1] + u[2] * n[v * 3 + 2] < 0) u = u.map(t => -t); for (let j = 0; j < 3; j++) n[v * 3 + j] = u[j] * k; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3, k !== 1));
}
/* the housing of a convex probe: the flat probe's sections, their head bent to the arc (the bend runs out in the neck) */
function probeGeometryCurved(len, wid, face) {
  const hl = len / 2, hw = wid / 2, hL = Math.max(hl * 0.74, 13), hW = Math.max(hw + 4.2, 8.5), S = [
    [0, hl - 0.5, hw - 0.5, 9], [0.5, hl, hw, 9], [2.6, hl + 0.3, hw + 0.4, 9], [3.4, hl + 1.6, hw + 1.9, 7.5], [7, hl + 2.1, hw + 2.4, 6.5], [12, hl + 1.2, hw + 2.5, 6],
    [16, hl * 0.93, hw + 2.2, 5.2], [21, hl * 0.7, hw + 1.7, 4.2], [28, hL * 0.9, hW * 0.86, 3.4], [40, hL * 0.92, hW, 3.1], [60, hL * 0.95, hW * 0.97, 3], [76, hL * 0.82, hW * 0.86, 2.8],
    [85, hL * 0.5, hW * 0.56, 2.3], [89, hL * 0.2, hW * 0.24, 2], [90.5, 1.2, 1.2, 2]];
  const NR = 72, NS = 160, P = [], Z = [], I = [], zs = [], cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  const bend = z => 1 - sm(3.4, 27, z), put = (x, y, z) => { P.push(x, y, z + face.sag(x) * bend(z)); Z.push(z); };
  const ring = (a, b, n) => { const M = 1440, e = 2 / Math.max(2, n), pt = i => { const th = i / M * Math.PI * 2, c = Math.cos(th), s = Math.sin(th); return [Math.sign(c) * Math.pow(Math.abs(c), e) * a, Math.sign(s) * Math.pow(Math.abs(s), e) * b]; };   /* points evenly spaced round the section, so that the long sides can bend */
    const L = [0]; let p = pt(0); const all = [p]; for (let i = 1; i <= M; i++) { const q = pt(i); L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); all.push(q); p = q; }
    const out = []; let k = 0; for (let s = 0; s < NS; s++) { const w = s / NS * L[M]; while (k < M - 1 && L[k + 1] < w) k++; const t = (w - L[k]) / ((L[k + 1] - L[k]) || 1); out.push([all[k][0] + (all[k + 1][0] - all[k][0]) * t, all[k][1] + (all[k + 1][1] - all[k][1]) * t]); } return out; };
  for (let r = 0; r < NR; r++) { const f = r / (NR - 1) * (S.length - 1), k = Math.min(S.length - 2, Math.floor(f)), t = f - k, i0 = Math.max(0, k - 1), i3 = Math.min(S.length - 1, k + 2), lin = k < 2;
    const [z, a, b, n] = [0, 1, 2, 3].map(j => lin ? S[k][j] + (S[k + 1][j] - S[k][j]) * t : cr(S[i0][j], S[k][j], S[k + 1][j], S[i3][j], t)); zs.push(z); for (const [x, y] of ring(a, b, n)) put(x, y, z); }
  for (let r = 0; r < NR - 1; r++) for (let s = 0; s < NS; s++) { const a = r * NS + s, b = r * NS + (s + 1) % NS, c = a + NS, d = b + NS; I.push(a, b, c, b, d, c); }
  const nBody = I.length, NX = 72, NY = 4, c0 = P.length / 3, a0 = S[0][1], b0 = S[0][2];   /* the lens face: a grid bent to the arc */
  for (let i = 0; i <= NX; i++) { const x = -Math.cos(i / NX * Math.PI) * a0, h = b0 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / a0, 9)), 1 / 9); for (let j = 0; j <= NY; j++) put(x, (j / NY * 2 - 1) * h, 0); }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = c0 + i * (NY + 1) + j, b = a + NY + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const nCap = I.length - nBody, c1 = P.length / 3; put(0, 0, zs[NR - 1]); for (let s = 0; s < NS; s++) I.push(c1, (NR - 1) * NS + s, (NR - 1) * NS + (s + 1) % NS);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aPz', new THREE.Float32BufferAttribute(Z, 1)); g.setIndex(I); g.computeVertexNormals();
  let split = 0; while (split < NR && zs[split] < 2.9) split++; const nLens = (split - 1) * NS * 6;
  g.addGroup(0, nLens, 1); g.addGroup(nLens, nBody - nLens, 0); g.addGroup(nBody, nCap, 1); g.addGroup(nBody + nCap, NS * 3, 0); g.computeBoundingSphere(); g.userData.top = 90.5; return g;
}
/* the beam when the manifest asks for a curved face or for another edge: a sector from the arc's centre of curvature (or the plain
   sheet), kept inside the block, with an edge line, a soft edge or none. Local frame: x along the probe, y away from the skin, 0 at the middle of the face */
function beamOptional(C, P, depth, bm) {
  const fc = C.face, B = C.man.box, N = fc ? 48 : 1, M = fc ? 24 : 1, pos = [], uv = [], I = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const s = i / N, t = j / M; uv.push(s, 1 - t); if (fc) { const a = (2 * s - 1) * fc.half, r = fc.R + t * depth; pos.push(Math.sin(a) * r, fc.R - Math.cos(a) * r, 0); } else pos.push((s - 0.5) * P.length_mm, -t * depth, 0); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I);
  const sx = Math.sign(P.long_axis[0]) || 1, x0 = (B.u[0] - P.centre[0]) * sx, x1 = (B.u[1] - P.centre[0]) * sx, edge = P.beam_edge || 'line';
  bm.uniforms.uClip = { value: new THREE.Vector3(Math.min(x0, x1), Math.max(x0, x1), B.w[0] - P.centre[2]) }; bm.uniforms.uEdge = { value: edge === 'soft' ? 1 : edge === 'none' ? 2 : 0 };
  bm.vertexShader = 'varying vec2 vU;varying vec2 vQ;void main(){vU=uv;vQ=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  bm.fragmentShader = 'uniform vec3 uCol;uniform float uOp;uniform vec3 uClip;uniform float uEdge;varying vec2 vU;varying vec2 vQ;void main(){if(vQ.x<uClip.x||vQ.x>uClip.y||vQ.y<uClip.z)discard;float m=min(vU.x,1.0-vU.x);float d=mix(0.45,1.0,vU.y);float q=uEdge<0.5?0.5*smoothstep(0.0,0.035,m)+0.9*(1.0-smoothstep(0.0,0.02,m)):uEdge<1.5?0.5*smoothstep(0.0,0.22,m):0.5;gl_FragColor=vec4(uCol,uOp*q*d*smoothstep(0.0,0.06,vU.y));}';
  return g;
}
function partShown(preset, cutGroup, ext) {
  const regions = preset.show[cutGroup] || preset.show['*'] || [];
  const inside = (r, e) => !r || ((r[0] == null || e[0] >= r[0]) && (r[1] == null || e[1] <= r[1]));
  return regions.some(r => inside(r.u, ext.u) && inside(r.v, ext.v));
}
const BIG = 1e5;
const shownRects = (preset, cutGroup) => (preset.show[cutGroup] || preset.show['*'] || []).map(r => [r.u && r.u[0] != null ? r.u[0] : -BIG, r.u && r.u[1] != null ? r.u[1] : BIG, r.v && r.v[0] != null ? r.v[0] : -BIG, r.v && r.v[1] != null ? r.v[1] : BIG]);
function fieldOf(buf, dep) {
  const f = dep.field, F = n => new Float32Array(buf, f[n], f.nu * f.nv);
  return { f, roof: F('roof'), floor: F('floor'), lift: F('lift'), push: F('push') };
}
function sampleField(f, a, u, v) {
  const x = (u - f.u0) / f.step, y = (v - f.v0) / f.step;
  if (x < 0 || y < 0 || x > f.nu - 1 || y > f.nv - 1) return null;
  const i = Math.min(Math.floor(x), f.nu - 2), j = Math.min(Math.floor(y), f.nv - 2), s = x - i, t = y - j;
  return a[i * f.nv + j] * (1 - s) * (1 - t) + a[(i + 1) * f.nv + j] * s * (1 - t) + a[i * f.nv + j + 1] * (1 - s) * t + a[(i + 1) * f.nv + j + 1] * s * t;
}
/* how far a soft-tissue point moves along w when the pocket of one deposit is full (the partPlane rule of FORMAT.md, amount 1) */
function partShift(F, dep, u, v, w) {
  const r = sampleField(F.f, F.roof, u, v); if (r === null) return 0;
  const fl = sampleField(F.f, F.floor, u, v), li = sampleField(F.f, F.lift, u, v), pu = sampleField(F.f, F.push, u, v);
  if (w >= r) return li * (1 - ss((w - r) / dep.parting.decay_up_mm));
  if (w <= fl) return -pu * (1 - ss((fl - w) / dep.parting.decay_down_mm));
  return w - fl > r - w ? li : -pu;
}

/* ====================================================================================================================
   1b. NEEDLE INDENTATION (VER 4): the data of <block>.indentation.json, the one displacement field it makes, and the
       work done once at load (finer triangles round each needle, the hold near bone). The shader side is in section 3.
   ==================================================================================================================== */
const IND_MAX = 16, NEEDLE_R = 0.62, NEEDLE_BEVEL = 1.35, IND_REACH = 1.75, IND_REACH_SOFT = 0.9;
const sm = (a, b, x) => (b <= a ? (x < a ? 0 : 1) : ss((x - a) / (b - a)));
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit3 = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/* a file that may not be there: asked for once, by GET, and remembered; a missing file is no error */
const getQuiet = u => once('q:' + u, () => fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null));
/* where the data comes from: opts.indentation (false: none; an object; an address), else the manifest's "indentation" (false or
   null: none; an object; a file name beside the manifest), else <block>.indentation.json beside the manifest, asked for once */
function indentFetch(C) {
  const o = C.opts.indentation, m = C.man.indentation;
  if (o === false || (o == null && (m === false || m === null))) return Promise.resolve(null);
  const src = o != null && o !== true ? o : m;
  if (src && typeof src === 'object') return Promise.resolve(src);
  return getQuiet(typeof src === 'string' ? new URL(src, src === o ? document.baseURI : DATA).href : new URL(C.opts.block + '.indentation.json', DATA).href);
}
/* squared distances: point to segment, segment to segment, point to triangle (t: nine numbers at o) */
function ptSeg2(x, y, z, ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz, t = l2 > 1e-12 ? clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / l2, 0, 1) : 0, cx = ax + dx * t - x, cy = ay + dy * t - y, cz = az + dz * t - z;
  return cx * cx + cy * cy + cz * cz;
}
function segSeg2(p1x, p1y, p1z, q1x, q1y, q1z, p2x, p2y, p2z, q2x, q2y, q2z) {
  const d1x = q1x - p1x, d1y = q1y - p1y, d1z = q1z - p1z, d2x = q2x - p2x, d2y = q2y - p2y, d2z = q2z - p2z, rx = p1x - p2x, ry = p1y - p2y, rz = p1z - p2z;
  const a = d1x * d1x + d1y * d1y + d1z * d1z, e = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz; let s = 0, t = 0;
  if (a > 1e-12 || e > 1e-12) {
    if (a <= 1e-12) t = clamp(f / e, 0, 1);
    else { const c = d1x * rx + d1y * ry + d1z * rz;
      if (e <= 1e-12) s = clamp(-c / a, 0, 1);
      else { const b = d1x * d2x + d1y * d2y + d1z * d2z, den = a * e - b * b; s = den > 1e-12 ? clamp((b * f - c * e) / den, 0, 1) : 0; t = (b * s + f) / e;
        if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); } } }
  }
  const cx = rx + d1x * s - d2x * t, cy = ry + d1y * s - d2y * t, cz = rz + d1z * s - d2z * t; return cx * cx + cy * cy + cz * cz;
}
function ptTri2(px, py, pz, t, o) {
  const ax = t[o], ay = t[o + 1], az = t[o + 2], abx = t[o + 3] - ax, aby = t[o + 4] - ay, abz = t[o + 5] - az, acx = t[o + 6] - ax, acy = t[o + 7] - ay, acz = t[o + 8] - az, apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; let u = 0, v = 0;
  if (!(d1 <= 0 && d2 <= 0)) {
    const bpx = apx - abx, bpy = apy - aby, bpz = apz - abz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) u = 1;
    else { const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) u = d1 / (d1 - d3 || 1);
      else { const cpx = apx - acx, cpy = apy - acy, cpz = apz - acz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
        if (d6 >= 0 && d5 <= d6) v = 1;
        else { const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) v = d2 / (d2 - d6 || 1);
          else { const va = d3 * d6 - d5 * d4;
            if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { v = (d4 - d3) / ((d4 - d3) + (d5 - d6) || 1); u = 1 - v; }
            else { const den = 1 / (va + vb + vc || 1); u = vb * den; v = vc * den; } } } } }
  }
  const cx = abx * u + acx * v - apx, cy = aby * u + acy * v - apy, cz = abz * u + acz * v - apz; return cx * cx + cy * cy + cz * cz;
}
/* one kernel of the field: K = { P (a point on the needle), m (depth gradient: h = (p - P) . m is the distance past the dented
   surface, measured along the needle), d (needle direction), a (mm), iR, iDa, iDb (1 / radius, 1 / reach ahead, 1 / reach behind) }.
   The shader (VS_IND) does the same sum; this copy times the tents and serves the checks. */
function indentF(K, x, y, z) {
  const qx = x - K.Px, qy = y - K.Py, qz = z - K.Pz, ax = qx * K.dx + qy * K.dy + qz * K.dz, r = Math.hypot(qx - ax * K.dx, qy - ax * K.dy, qz - ax * K.dz) * K.iR; if (r >= 1) return 0;
  const h = qx * K.mx + qy * K.my + qz * K.mz, ta = clamp(h * K.iDa, 0, 1), tb = clamp(-h * K.iDb, 0, 1); if (ta >= 1 || tb >= 1) return 0;
  return K.a * (1 - r * r * (3 - 2 * r)) * (1 - ta * ta * (3 - 2 * ta)) * (1 - tb * tb * (3 - 2 * tb));
}
/* the outward normal of the surface an event names, where the needle meets it: from the mesh itself (two rays beside the needle,
   since the needle lies in the cut plane), averaged over the dent; else from the stack interface the event names; else none */
function indentNormal(C, recs, ev, S, dir) {
  const ids = new Set(ev.moved); let list = recs.filter(R => R.list !== 'deposits' && ids.has(R.id)); if (!list.length) list = recs.filter(R => R.list !== 'deposits' && ids.has(String(R.rec.group)));
  let ox = cross3(dir, [0, 0, 1]); if (dot3(ox, ox) < 1e-6) ox = [0, 1, 0]; ox = unit3(ox); const sum = [0, 0, 0], BACK = 4, WIN = 2.5, WINF = 4.5; let offS = 0, offN = 0; ev.off = null;
  for (const off of [0.4, -0.4]) {
    const O = [S[0] + ox[0] * off - dir[0] * BACK, S[1] + ox[1] * off - dir[1] * BACK, S[2] + ox[2] * off - dir[2] * BACK]; let best = null, near = null;
    for (const R of list) { const pos = R.m.pos, idx = R.m.idx;
      for (const gr of R.m.groups) { const lip = gr.surf === 'cut' && /^lip/.test(String(gr.face || '')); if (gr.surf === 'edge' || (gr.surf === 'cut' && !lip)) continue;   /* the wall of the probe's lip is skin too: it tells where the layer is met, not how it lies */
        for (let i = gr.start; i < gr.start + gr.count; i += 3) {
          const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, e1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], e2 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
          const pv = cross3(dir, e2), det = dot3(e1, pv); if (Math.abs(det) < 1e-9) continue;
          const tv = [O[0] - pos[a], O[1] - pos[a + 1], O[2] - pos[a + 2]], u = dot3(tv, pv) / det; if (u < -1e-4 || u > 1.0001) continue;
          const qv = cross3(tv, e1), v = dot3(dir, qv) / det; if (v < -1e-4 || u + v > 1.0001) continue;
          const t = dot3(e2, qv) / det, o = t - BACK, dt = Math.abs(o); if (o < -WIN || o > WINF) continue;
          if (near === null || dt < Math.abs(near)) near = o; if (lip || (best && dt >= best.dt)) continue;
          best = { dt, off: o, n: unit3(cross3(e1, e2)), H: [O[0] + dir[0] * t, O[1] + dir[1] * t, O[2] + dir[2] * t], R };
        } } }
    if (near !== null) { offS += near; offN++; } if (!best) continue;
    if (dot3(best.n, dir) > 0) best.n = best.n.map(x => -x);
    const rho2 = Math.pow(Math.max(1.5, 0.8 * ev.rad), 2), pos = best.R.m.pos, idx = best.R.m.idx, H = best.H, acc = [0, 0, 0];
    for (const gr of best.R.m.groups) { if (gr.surf === 'cut' || gr.surf === 'edge') continue;
      for (let i = gr.start; i < gr.start + gr.count; i += 3) {
        const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, cx = (pos[a] + pos[b] + pos[c]) / 3 - H[0], cy = (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3 - H[1], cz = (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3 - H[2]; if (cx * cx + cy * cy + cz * cz > rho2) continue;
        let n = cross3([pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]); const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) continue;
        let k = dot3(n, best.n) / l; if (best.R.rec.sheet && k < 0) { n = n.map(x => -x); k = -k; } if (k < 0.3) continue;
        acc[0] += n[0]; acc[1] += n[1]; acc[2] += n[2];
      } }
    const u = dot3(acc, acc) > 1e-12 ? unit3(acc) : best.n; sum[0] += u[0]; sum[1] += u[1]; sum[2] += u[2];
  }
  if (offN) ev.off = offS / offN;
  if (dot3(sum, sum) > 1e-9) return unit3(sum);
  const I = C.man.interfaces, sf = I && I.surfaces && ev.iface && I.surfaces[ev.iface];
  if (sf && I.grid) {   /* the stack interface the event names: its slope at the needle */
    const g = I.grid, F = new Float32Array(C.buf.slice(sf.offset, sf.offset + g.nu * g.nv * 4));
    const ix = (A, x) => { x = clamp(x, A[0], A[A.length - 1]); let i = 0; while (i < A.length - 2 && A[i + 1] < x) i++; return [i, (x - A[i]) / ((A[i + 1] - A[i]) || 1)]; };
    const at = (u, v) => { const [i, a] = ix(g.u, u), [j, b] = ix(g.v, v), f = (p, q) => F[p * g.nv + q]; return f(i, j) * (1 - a) * (1 - b) + f(i + 1, j) * a * (1 - b) + f(i, j + 1) * (1 - a) * b + f(i + 1, j + 1) * a * b; };
    const n = unit3([-(at(S[0] + 1, S[1]) - at(S[0] - 1, S[1])) / 2, -(at(S[0], S[1] + 1) - at(S[0], S[1] - 1)) / 2, 1]); return dot3(n, dir) > 0 ? n.map(x => -x) : n;
  }
  return null;
}
/* finer triangles round the needles, made once. An edge is halved when it is longer than its zone allows and passes within the
   zone's radius of the needle (a long edge a little further out); the choice depends on the two end points only, so every triangle that shares the edge splits it at
   the same point and no crack can open (cut faces stay joined to their rims). New vertices take the mean of every attribute of
   their two parents, so the picture at rest is the picture as before. */
/* The strip of skin and fat that is kept under the probe in front of the cut (its lip walls), and all tissue under the probe's
   face down to the bottom of that strip: it moves as its own point in the scan plane moves (the dent is drawn right across the
   probe's width there, fading out over 3 mm beyond the face and over 3 mm below the strip). Without this the reader, who looks
   straight at the cut, would see the front of the strip stand still while the cut face 5 mm behind it dents: a step at the
   probe's edge and a gap under the strip. Only where the cut is the scan plane of the box frame and every needle lies in it.
   Returns the shift along v for a place (0 away from the probe), or null. */
function indentStrip(C, recs, needles) {
  const P = C.man.probe, scan = ((C.man.box && C.man.box.cuts) || []).find(c => c.id === 'scan') || { axis: 'v', at: 0 };
  if (!P || !P.centre || !P.long_axis || !P.normal || !(P.length_mm > 0) || scan.axis === 'u') return null;
  const x = unit3(P.long_axis), z = unit3(P.normal); if (Math.abs(x[0]) < 0.999 || Math.abs(z[2]) < 0.999) return null;
  const at = +scan.at || 0; if (needles.some(N => Math.abs(N.dir[1]) > 0.02 || Math.abs(N.E[1] - at) > 0.3)) return null;
  const c = P.centre, hl = P.length_mm / 2, hw = (P.width_mm || 10) / 2;
  /* how deep the strip goes: the lowest point of its lip walls under the probe itself (beyond the probe's ends the same walls follow the skin wherever it slopes to) */
  let low = Infinity; for (const R of recs) { if (R.list === 'deposits') continue; const pos = R.m.pos, idx = R.m.idx; for (const gr of R.m.groups) if (gr.surf === 'cut' && /^lip/.test(String(gr.face || ''))) for (let i = gr.start; i < gr.start + gr.count; i++) { const v = idx[i] * 3; if (Math.abs(pos[v] - c[0]) <= hl + 0.5 && Math.abs(pos[v + 1] - c[1]) <= hw + 0.5 && pos[v + 2] < low) low = pos[v + 2]; } }
  const deep = c[2] - low; if (!(deep > 0.5 && deep < 40)) return null;
  const sh = (px, py, pz) => { const dx = Math.abs(px - c[0]) - hl, dy = Math.abs(py - c[1]) - hw; if (dx >= 3 || dy >= 3) return 0; const dz = c[2] - pz; if (dz >= deep + 3.5) return 0;
    return (1 - sm(0, 3, Math.hypot(Math.max(dx, 0), Math.max(dy, 0)))) * (1 - sm(deep + 0.5, deep + 3.5, dz)) * (py - at); };
  sh.lo = Math.min(at, c[1] - hw - 3); sh.hi = Math.max(at, c[1] + hw + 3); sh.deep = deep; return sh;
}
function indentRefine(R, zones, zb, sh) {
  const g = R.geo, m = R.m, n0 = R.n; let P = g.attributes.position.array, cap = n0, n = n0;
  let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < n0 * 3; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  if (x1 < zb[0] || x0 > zb[3] || y1 < zb[1] || y0 > zb[4] || z1 < zb[2] || z0 > zb[5]) return [0, 0];
  const par = [], mid = new Map(), minL2 = zones.reduce((s, z) => Math.min(s, z.L2), 1e9), LIMIT = n0 + 600000;
  const edge = (a, b) => {
    const lo = a < b ? a : b, hi = a < b ? b : a, key = lo * 4194304 + hi; let v = mid.get(key); if (v !== undefined) return v; v = -1;
    const ax = P[lo * 3], ay = P[lo * 3 + 1], az = P[lo * 3 + 2], bx = P[hi * 3], by = P[hi * 3 + 1], bz = P[hi * 3 + 2], l2 = (bx - ax) * (bx - ax) + (by - ay) * (by - ay) + (bz - az) * (bz - az);
    const e = l2 > minL2 ? 0.3 * Math.sqrt(l2) : 0;   /* a long edge is halved a little further out as well: a large triangle with the needle inside it always has such an edge (the sum of its squared sides is at least 4 x root 3 x its area), and the triangles grade out */
    if (l2 > minL2 && n < LIMIT && !(Math.max(ax, bx) < zb[0] - e || Math.min(ax, bx) > zb[3] + e || Math.max(ay, by) < zb[1] - e || Math.min(ay, by) > zb[4] + e || Math.max(az, bz) < zb[2] - e || Math.min(az, bz) > zb[5] + e)) {
      const ya = sh ? ay - sh(ax, ay, az) : ay, yb = sh ? by - sh(bx, by, bz) : by;   /* where the field is taken for the two ends (indentStrip) */
      for (const z of zones) { if (l2 <= z.L2) continue; const ha = (ax - z.Px) * z.mx + (ya - z.Py) * z.my + (az - z.Pz) * z.mz, hb = (bx - z.Px) * z.mx + (yb - z.Py) * z.my + (bz - z.Pz) * z.mz, eh = e * z.ml;
        if ((ha < z.h0 - eh && hb < z.h0 - eh) || (ha > z.h1 + eh && hb > z.h1 + eh) || segSeg2(ax, ya, az, bx, yb, bz, z.ax, z.ay, z.az, z.bx, z.by, z.bz) >= (z.r + e) * (z.r + e)) continue;
        if (n >= cap) { cap = Math.ceil(cap * 1.6) + 64; const q = new Float32Array(cap * 3); q.set(P.subarray(0, n * 3)); P = q; }
        P[n * 3] = (ax + bx) / 2; P[n * 3 + 1] = (ay + by) / 2; P[n * 3 + 2] = (az + bz) / 2; par.push(lo, hi); v = n++; break; }
    }
    mid.set(key, v); return v;
  };
  const d2 = (a, b) => { const x = P[a * 3] - P[b * 3], y = P[a * 3 + 1] - P[b * 3 + 1], z = P[a * 3 + 2] - P[b * 3 + 2]; return x * x + y * y + z * z; };
  const grs = m.groups.slice().sort((p, q) => p.start - q.start), T = [], t0 = m.idx.length / 3;
  for (const gr of grs) {
    const done = []; let work = Array.from(m.idx.subarray(gr.start, gr.start + gr.count));
    for (let pass = 0; pass < 12 && work.length; pass++) { const next = [];
      for (let i = 0; i < work.length; i += 3) {
        const a = work[i], b = work[i + 1], c = work[i + 2];
        if (!pass) {   /* a triangle well away from every needle is passed on at once (none of its edges could be halved) */
          const X0 = Math.min(P[a * 3], P[b * 3], P[c * 3]), X1 = Math.max(P[a * 3], P[b * 3], P[c * 3]), Y0 = Math.min(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]), Y1 = Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]), Z0 = Math.min(P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]), Z1 = Math.max(P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]), dg = 0.3 * Math.hypot(X1 - X0, Y1 - Y0, Z1 - Z0);
          if (X1 < zb[0] - dg || X0 > zb[3] + dg || Y1 < zb[1] - dg || Y0 > zb[4] + dg || Z1 < zb[2] - dg || Z0 > zb[5] + dg) { done.push(a, b, c); continue; } }
        const ab = edge(a, b), bc = edge(b, c), ca = edge(c, a), k = (ab >= 0) + (bc >= 0) + (ca >= 0);
        if (!k) done.push(a, b, c);
        else if (k === 3) next.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
        else if (k === 1) { if (ab >= 0) next.push(a, ab, c, ab, b, c); else if (bc >= 0) next.push(a, b, bc, a, bc, c); else next.push(a, b, ca, ca, b, c); }
        else if (ca < 0) { next.push(ab, b, bc); if (d2(a, bc) <= d2(ab, c)) next.push(a, ab, bc, a, bc, c); else next.push(a, ab, c, ab, bc, c); }
        else if (ab < 0) { next.push(ca, bc, c); if (d2(a, bc) <= d2(b, ca)) next.push(a, b, bc, a, bc, ca); else next.push(a, b, ca, b, bc, ca); }
        else { next.push(a, ab, ca); if (d2(ab, c) <= d2(b, ca)) next.push(ab, b, c, ab, c, ca); else next.push(ab, b, ca, b, c, ca); }
      }
      work = next; }
    for (let i = 0; i < work.length; i++) done.push(work[i]);
    T.push(done);
  }
  if (n === n0) return [0, 0];
  const grown = (A, k, unit) => { const B = new A.constructor(n * k), fl = A instanceof Float32Array; B.set(A.subarray(0, n0 * k));
    for (let v = n0; v < n; v++) { const a = par[(v - n0) * 2] * k, b = par[(v - n0) * 2 + 1] * k, o = v * k; for (let j = 0; j < k; j++) { const x = (B[a + j] + B[b + j]) / 2; B[o + j] = fl ? x : Math.round(x); }
      if (unit) { const l = Math.hypot(B[o], B[o + 1], B[o + 2]); if (l > 1e-6) { B[o] /= l; B[o + 1] /= l; B[o + 2] /= l; } } }
    return B; };
  for (const name of Object.keys(g.attributes)) { const at = g.attributes[name]; let B;
    if (name === 'position') { B = new Float32Array(n * 3); B.set(P.subarray(0, n * 3)); } else B = grown(at.array, at.itemSize, name === 'normal');
    g.setAttribute(name, new THREE.BufferAttribute(B, at.itemSize, at.normalized)); if (name === 'aFa') R.fa = B; }
  if (!g.attributes.aFa && R.fa) R.fa = grown(R.fa, 2, false);
  let tot = 0; for (const t of T) tot += t.length; const I = n > 65535 ? new Uint32Array(tot) : new m.idx.constructor(tot); let o = 0;
  grs.forEach((gr, i) => { I.set(T[i], o); gr.start = o; gr.count = T[i].length; o += T[i].length; gr.vs = new Set(T[i]); });
  g.setIndex(new THREE.BufferAttribute(I, 1)); m.idx = I; m.pos = g.attributes.position.array; R.n = n;
  return [n - n0, tot / 3 - t0];
}
/* the hold: every vertex of a soft part inside a needle zone gets a weight, 0 on a part that never moves, rising to 1 at
   IND_REACH mm from bone, lung, cord and whatever the data lists, at IND_REACH_SOFT mm from a vessel or a nerve (a mesh or a
   drawn tube), and from the edge of the probe's face inwards; outside the zones it is 0 and the shader skips the vertex.
   Returns the same weight for any point (to report an event whose own surface is held). */
function indentHold(C, recs, zones, zb, rigid, sh) {
  const CELL = 2, tris = [], trad = [], tsph = [], tsoft = [], gx = Math.floor(zb[0] / CELL), gy = Math.floor(zb[1] / CELL), gz = Math.floor(zb[2] / CELL), nx = Math.floor(zb[3] / CELL) - gx + 1, ny = Math.floor(zb[4] / CELL) - gy + 1, nz = Math.floor(zb[5] / CELL) - gz + 1;
  const grid = new Array(nx * ny * nz), cell = (x, y, z) => { const i = Math.floor(x / CELL) - gx, j = Math.floor(y / CELL) - gy, k = Math.floor(z / CELL) - gz; return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : i + nx * (j + ny * k); };
  const zbox = zones.map(z => [Math.min(z.ax, z.bx) - z.r, sh ? Math.min(Math.min(z.ay, z.by) - z.r, sh.lo) : Math.min(z.ay, z.by) - z.r, Math.min(z.az, z.bz) - z.r, Math.max(z.ax, z.bx) + z.r, sh ? Math.max(Math.max(z.ay, z.by) + z.r, sh.hi) : Math.max(z.ay, z.by) + z.r, Math.max(z.az, z.bz) + z.r]), HC = CELL * 0.8661;
  const add = (ax, ay, az, bx, by, bz, cx, cy, cz, r, soft) => { const R = (soft ? IND_REACH_SOFT : IND_REACH) + r;
    const x0 = Math.min(ax, bx, cx) - R, x1 = Math.max(ax, bx, cx) + R, y0 = Math.min(ay, by, cy) - R, y1 = Math.max(ay, by, cy) + R, z0 = Math.min(az, bz, cz) - R, z1 = Math.max(az, bz, cz) + R;
    if (x1 < zb[0] || x0 > zb[3] || y1 < zb[1] || y0 > zb[4] || z1 < zb[2] || z0 > zb[5] || !zbox.some(q => x1 >= q[0] && x0 <= q[3] && y1 >= q[1] && y0 <= q[4] && z1 >= q[2] && z0 <= q[5])) return;
    const t = trad.length, o = tris.length, mx = (ax + bx + cx) / 3, my = (ay + by + cy) / 3, mz = (az + bz + cz) / 3; tris.push(ax, ay, az, bx, by, bz, cx, cy, cz); trad.push(r); tsoft.push(soft ? 1 : 0);
    tsph.push(mx, my, mz, Math.sqrt(Math.max((ax - mx) * (ax - mx) + (ay - my) * (ay - my) + (az - mz) * (az - mz), (bx - mx) * (bx - mx) + (by - my) * (by - my) + (bz - mz) * (bz - mz), (cx - mx) * (cx - mx) + (cy - my) * (cy - my) + (cz - mz) * (cz - mz))));   /* its bounding sphere: most candidates are turned away by it */
    const i0 = Math.max(0, Math.floor(x0 / CELL) - gx), i1 = Math.min(nx - 1, Math.floor(x1 / CELL) - gx), j0 = Math.max(0, Math.floor(y0 / CELL) - gy), j1 = Math.min(ny - 1, Math.floor(y1 / CELL) - gy), k0 = Math.max(0, Math.floor(z0 / CELL) - gz), k1 = Math.min(nz - 1, Math.floor(z1 / CELL) - gz);
    const big = (i1 - i0 + 1) * (j1 - j0 + 1) * (k1 - k0 + 1) > 27, lim = (R + HC) * (R + HC);   /* a large triangle is entered only in the cells it comes near */
    for (let p = i0; p <= i1; p++) for (let q = j0; q <= j1; q++) for (let s = k0; s <= k1; s++) {
      if (big && ptTri2((p + gx + 0.5) * CELL, (q + gy + 0.5) * CELL, (s + gz + 0.5) * CELL, tris, o) > lim) continue;
      const kk = p + nx * (q + ny * s); (grid[kk] || (grid[kk] = [])).push(t); } };
  for (const R of recs) { if (R.ind || R.list === 'deposits') continue; const pos = R.m.pos, idx = R.m.idx, soft = !rigid(R);
    for (let i = 0; i + 2 < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3; add(pos[a], pos[a + 1], pos[a + 2], pos[b], pos[b + 1], pos[b + 2], pos[c], pos[c + 1], pos[c + 2], 0, soft); } }
  /* the nerve and vessel paths of the source (drawn as tubes): each run is held as a line with the tube's radius */
  for (const p of C.man.paths || []) { if (!/^(solid|dashed)/.test(p.draw || '') || !(p.points > 1)) continue;
    const f = new Float32Array(C.buf.slice(p.offset, p.offset + p.points * 16)); let rr = 0; for (let i = 0; i < p.points; i++) rr += f[i * 4 + 3]; rr = clamp(rr / p.points || 0.6, 0.45, 1.1);
    for (let i = 0; i + 1 < p.points; i++) { const a = i * 4, b = a + 4; add(f[a], f[a + 1], f[a + 2], f[b], f[b + 1], f[b + 2], f[b], f[b + 1], f[b + 2], rr, true); } }
  /* the probe rests on the skin: the skin under its face keeps to it, except the last 3 mm at its edge, which a needle beside the probe pulls down */
  const P = C.man.probe, pr = P && P.centre && P.long_axis && P.normal && P.length_mm ? { c: P.centre, x: unit3(P.long_axis), z: unit3(P.normal), hl: P.length_mm / 2, hw: (P.width_mm || 10) / 2 } : null; if (pr) pr.y = cross3(pr.z, pr.x);
  const probeHold = (x, y, z) => { if (!pr) return 1; const q = [x - pr.c[0], y - pr.c[1], z - pr.c[2]], dx = Math.abs(dot3(q, pr.x)) - pr.hl, dy = Math.abs(dot3(q, pr.y)) - pr.hw, out = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0), fi = sm(-3, 0, out), fd = sm(1.5, 5, -dot3(q, pr.z)); return fi + fd - fi * fd; };
  const holdAt = (x, y, z) => { let dR = IND_REACH, dS = IND_REACH_SOFT; const kk = cell(x, y, z), l = kk < 0 ? null : grid[kk];
    if (l) for (let i = 0; i < l.length; i++) { const t = l[i], soft = tsoft[t], r = trad[t], lim = (soft ? dS : dR) + r, o = t * 4, ex = x - tsph[o], ey = y - tsph[o + 1], ez = z - tsph[o + 2], far = lim + tsph[o + 3]; if (ex * ex + ey * ey + ez * ez >= far * far) continue;
      const q = ptTri2(x, y, z, tris, t * 9); if (q < lim * lim) { const d = Math.max(0, Math.sqrt(q) - r); if (soft) dS = d; else dR = d; if (d <= 0.25) break; } }
    return sm(0.25, IND_REACH, dR) * sm(0.25, IND_REACH_SOFT, dS) * probeHold(x, sh ? y - sh(x, y, z) : y, z); };
  for (const R of recs) { if (!R.ind) continue; const pos = R.m.pos, n = R.n, H = new Uint8Array(n), V = new Float32Array(n); let any = false;
    for (let v = 0; v < n; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; if (x < zb[0] || x > zb[3] || y < zb[1] || y > zb[4] || z < zb[2] || z > zb[5]) continue; let inz = false;
      const dv = sh ? sh(x, y, z) : 0, yp = y - dv;
      for (const zn of zones) { const h = (x - zn.Px) * zn.mx + (yp - zn.Py) * zn.my + (z - zn.Pz) * zn.mz; if (h >= zn.h0 && h <= zn.h1 && ptSeg2(x, yp, z, zn.ax, zn.ay, zn.az, zn.bx, zn.by, zn.bz) < zn.R2) { inz = true; break; } }
      if (!inz) continue; const h = Math.round(255 * holdAt(x, y, z)); if (h) { H[v] = h; V[v] = dv; any = true; } }
    if (any) { R.geo.setAttribute('aHold', new THREE.BufferAttribute(H, 1, true)); R.geo.setAttribute('aIndV', new THREE.BufferAttribute(V, 1)); } else R.ind = false; }
  return holdAt;
}
/* read the data against the built block: which parts may move, the events of each needle (the surface each one dents, its tilt
   to the needle, how far the bevel leads the needle's axis there), the zones to refine. Called from buildBlock, before the
   materials are made. Nothing here names a block. */
function indentBuild(C, recs) {
  const d = C.indData, man = C.man, t0 = performance.now(); C.ind = null; if (!d || !Array.isArray(d.needles)) { C.indNote = d ? 'the indentation data holds no needles' : (C.opts.indentation === false || man.indentation === false || man.indentation === null ? 'switched off (opts.indentation or the manifest)' : 'no indentation data for this block'); return; }
  if (d.manifest_bin_sha256 && man.bin && man.bin.sha256 && d.manifest_bin_sha256 !== man.bin.sha256) { C.indNote = 'the indentation data was written for another build of this block: not drawn'; console.warn('cutaway3d: ' + C.opts.block + ': ' + C.indNote); return; }
  const never = new Set((d.never_move || []).map(String)), named = new Set(), notes = [], HOLD = { nerve: 1, artery: 1, vein: 1, vessel: 1, bone: 1, vertebra: 1, rib: 1, cartilage: 1, disc: 1, lung: 1, cord: 1 };
  for (const n of d.needles) for (const e of n.events || []) for (const id of e.layers_moved || []) named.add(String(id));
  /* a part moves unless it is bone, lung, cord, vessel or nerve, or the data's never_move names it (its id, group, kind or layer);
     a part an event names by its own id among layers_moved always moves */
  const listed = R => [R.id, R.rec.group, R.rec.cut_group, R.rec.kind, R.T, R.gid].some(t => t != null && never.has(String(t)));
  const movable = R => R.list !== 'deposits' && (named.has(R.id) || !(listed(R) || HOLD[R.rec.kind] || HOLD[R.T]));
  const rigid = R => listed(R) || !/^(nerve|artery|vein|vessel)$/.test(R.rec.kind || '');   /* what holds the tissue round it firmly */
  const wAx = unit3(man.probe && man.probe.normal ? man.probe.normal : [0, 0, 1]), mn = new Map((man.needles || []).filter(n => !(n.checks && n.checks.passes === false)).map(n => [n.id, n])), needles = [], zones = [];
  /* a zone: where one kernel can ever reach. Round the needle between a and b (radius r), and between two planes: h0 <= (p - P) . m <= h1 */
  const zone = (a, b, r, L, P, m, h0, h1) => zones.push({ ax: a[0], ay: a[1], az: a[2], bx: b[0], by: b[1], bz: b[2], R2: r * r, r, L2: L * L, Px: P[0], Py: P[1], Pz: P[2], mx: m[0], my: m[1], mz: m[2], ml: Math.hypot(m[0], m[1], m[2]), h0, h1 });
  for (const dn of d.needles) {
    const n = mn.get(dn.id); if (!n) { notes.push('needle ' + dn.id + ': not a needle the block shows'); continue; }
    const E = n.entry, T = n.tip, L = Math.hypot(T[0] - E[0], T[1] - E[1], T[2] - E[2]); if (!(L > 0.5)) continue;
    if (!dn.entry || !dn.tip || [0, 1, 2].some(k => Math.abs(E[k] - dn.entry[k]) > 0.06 || Math.abs(T[k] - dn.tip[k]) > 0.06)) { notes.push('needle ' + dn.id + ': its path in the indentation data is not the path of the block: not drawn'); continue; }
    const dir = [(T[0] - E[0]) / L, (T[1] - E[1]) / L, (T[2] - E[2]) / L], Ld = +dn.length_mm > 0 ? +dn.length_mm : L, at3 = s => [E[0] + dir[0] * s, E[1] + dir[1] * s, E[2] + dir[2] * s];
    /* the needle's own frame, as buildProps turns it: the sharp point of the bevel lies at y = -r */
    const hub = [-dir[0], -dir[1], -dir[2]]; let nx = cross3(wAx, hub); if (dot3(nx, nx) < 1e-6) nx = [0, 1, 0]; nx = unit3(nx); const ny = cross3(hub, nx);
    const pops = [], press = [], NR = +n.shaft_radius_mm > 0 ? +n.shaft_radius_mm : NEEDLE_R;   /* a needle may state its own shaft radius (22G = 0.36 mm) */
    for (const e of dn.events || []) {
      const at = +e.at_mm, depth = +e.depth_mm, rad = +e.radius_mm, decay = Math.max(+e.decay_mm || 1, 0.5); if (!(depth > 0) || !(rad > 0.3) || !Number.isFinite(at)) continue;
      if (/compress/i.test(e.kind || '') || (e.to_mm != null && e.pop === false && e.t_pop == null)) { press.push({ id: String(e.id), at, to: e.to_mm != null ? +e.to_mm : L, depth, rad, decay, a: 0 }); continue; }
      let sPop = e.t_pop != null ? +e.t_pop * Ld : (e.pop === false ? Infinity : at + depth); if (Math.abs(sPop - (at + depth)) < 0.03) sPop = at + depth;
      const relax = +e.relax_mm > 0 ? +e.relax_mm : (e.t_settled != null && e.t_pop != null ? Math.max(0, (+e.t_settled - +e.t_pop) * Ld) : 0);
      pops.push({ id: String(e.id), kind: String(e.kind || ''), at, depth, rad, decay, sPop, relax, settle: +e.settles_after_stop_s > 0 ? +e.settles_after_stop_s : 0, target: !!e.target_fascia, held: e.pop === false && e.t_pop != null,
        res: e.residual_mm != null ? +e.residual_mm : depth * (1 - (e.spring_back == null ? 0.7 : +e.spring_back)), surfAt: e.surface_at_mm != null ? +e.surface_at_mm : at, given: e.surface_at_mm != null, dataAt: at, moved: (e.layers_moved || []).map(String), iface: e.interface, a: 0, tot: 0, k: 0, t0: 0, lastS: null, da: decay, hold: 1 });
    }
    for (const p of pops) if (p.held) p.follow = pops.find(q => q !== p && Math.abs(q.sPop - p.sPop) < 0.05) || null;
    /* how each surface lies to the needle, and where it is drawn: a surface that is drawn 0.3 mm or more off the data's at_mm is
       met where it is drawn (else the tissue would give way before the tip has reached it, or after it has gone through); a pop
       is never put so late that its spring-back has no travel left */
    for (const p of pops) { p.nr = indentNormal(C, recs, p, at3(p.surfAt), dir);
      if (p.off == null || p.given || Math.abs(p.off) < 0.3) continue;
      const sh = p.off > 0 ? Math.min(p.off, Math.max(0, L - p.relax - (p.sPop < Infinity ? p.sPop : p.at))) : p.off; if (Math.abs(sh) < 0.05) continue;
      p.at += sh; if (p.sPop < Infinity) p.sPop += sh;
      notes.push('needle ' + dn.id + ', ' + p.id + ': drawn ' + Math.abs(p.off).toFixed(2) + ' mm ' + (p.off > 0 ? 'further along' : 'earlier on') + ' the needle than at_mm ' + p.dataAt + ' of the data; the surface is met at ' + p.at.toFixed(2) + ' mm'); }
    for (const p of pops) if (p.held && p.follow) p.sPop = p.follow.sPop;
    pops.sort((p, q) => p.at - q.at); const deps = (man.deposits || []).map((dd, k) => (dd.needle === n.id ? k : -1)).filter(k => k >= 0);
    pops.forEach((p, i) => {
      p.P = at3(p.at); let nr = p.nr, nd = nr ? dot3(nr, dir) : 0; p.fromMesh = !!nr; p.nr = null;
      if (nr && nd > 0) { nr = nr.map(x => -x); nd = -nd; } if (!nr || nd > -0.15) { nr = hub.slice(); nd = -1; }
      const mp = [nr[0] / nd - dir[0], nr[1] / nd - dir[1], nr[2] / nd - dir[2]]; let tl = Math.hypot(mp[0], mp[1], mp[2]); if (tl > 2.5) { mp[0] *= 2.5 / tl; mp[1] *= 2.5 / tl; mp[2] *= 2.5 / tl; tl = 2.5; }
      p.m = [dir[0] + mp[0], dir[1] + mp[1], dir[2] + mp[2]]; p.tilt = tl;
      let lead = 0; for (let s = 0; s < 14; s++) { const th = s / 14 * Math.PI * 2, cx = Math.cos(th) * NR, cy = Math.sin(th) * NR; lead = Math.max(lead, cx * dot3(nx, p.m) + cy * dot3(ny, p.m) - (1 + Math.sin(th)) * NEEDLE_BEVEL); }
      p.lead = Math.min(lead, 1.5); p.wr0 = 1 - ss(NR / p.rad); p.dPop = Math.max(0.05, Math.min(p.depth, p.sPop - p.at)); p.dMax = (p.dPop + p.lead) / p.wr0; p.res = Math.min(p.res, p.dMax);
      p.gapN = i + 1 < pops.length ? pops[i + 1].at - p.at : Infinity; p.gapP = i ? p.at - pops[i - 1].at : 3; p.db = Math.max(0.25, Math.min(p.decay, p.gapP));   /* behind the first surface there is only air: 3 mm takes in a skin that curves */
      p.deps = deps.filter(k => { const dd = man.deposits[k], F = C.fields[k]; if (!F || !dd.centre_uv) return false; const fl = sampleField(F.f, F.floor, p.P[0], p.P[1]); if (fl === null) return false;
        return Math.hypot((p.P[0] - dd.centre_uv[0]) / (dd.radius_u * 1.3), (p.P[1] - dd.centre_uv[1]) / (dd.radius_v * 1.3)) < 1 && p.P[2] > fl - 6 && p.P[2] < sampleField(F.f, F.roof, p.P[0], p.P[1]) + 6; });
      const daMax = Math.max(Math.min(p.decay, p.gapN), 2 * p.dMax, 0.3);
      zone(at3(p.at - p.db - p.rad * tl - 0.4), at3(p.at + daMax + p.rad * tl + 0.4), p.rad + 0.25, clamp(p.rad / 4.5, 0.55, 1.1), p.P, p.m, -p.db - 0.3, daMax + 0.3);
    });
    for (const pr of press) {   /* the swelling round the tip never reaches past the surface behind it or the surface ahead of it */
      let sa = -Infinity, sb = Infinity; for (const p of pops) { if (p.at <= pr.at) sa = Math.max(sa, p.at); if (p.at > Math.min(pr.to, L) + 0.8) sb = Math.min(sb, p.at); }
      const h0 = Math.max(pr.at - 6.5, sa - 0.5), h1 = Math.min(Math.min(pr.to, L) + 0.8 + pr.decay, sb) + 0.3; zone(at3(h0), at3(h1), pr.rad + 0.25, clamp(pr.rad / 3, 0.8, 1.6), E, dir, h0, h1); }
    if (pops.length || press.length) needles.push({ id: n.id, E, dir, L, pops, press, deps, eng: null });
  }
  if (!needles.length) { C.indNote = notes.join('; ') || 'no needle of the indentation data is a needle of the block'; return; }
  const zb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const z of zones) for (let k = 0; k < 3; k++) { const a = [z.ax, z.ay, z.az][k], b = [z.bx, z.by, z.bz][k]; zb[k] = Math.min(zb[k], a - z.r, b - z.r); zb[k + 3] = Math.max(zb[k + 3], a + z.r, b + z.r); }
  const sh = indentStrip(C, recs, needles); if (sh) { zb[1] = Math.min(zb[1], sh.lo); zb[4] = Math.max(zb[4], sh.hi); }
  const t1 = performance.now(); let addV = 0, addT = 0; for (const R of recs) { R.ind = movable(R); if (R.ind) { const r = indentRefine(R, zones, zb, sh); addV += r[0]; addT += r[1]; } }
  const t2 = performance.now(), holdAt = indentHold(C, recs, zones, zb, rigid, sh);
  for (const N of needles) for (const p of N.pops) { p.hold = +holdAt(p.P[0], p.P[1], p.P[2]).toFixed(3); if (p.hold < 0.98) notes.push('needle ' + N.id + ', ' + p.id + ': the surface lies close to a part that never moves, so its tent is held back (' + p.hold + ' of the push is drawn there)'); }
  const S = C.G.shared; S.uIndN = { value: 0 }; S.uIndA = { value: new Float32Array(IND_MAX * 4) }; S.uIndB = { value: new Float32Array(IND_MAX * 4) }; S.uIndC = { value: new Float32Array(IND_MAX * 4) }; S.uIndD = { value: new Float32Array(IND_MAX) };
  C.ind = { needles, zones, notes, addV, addT, holdAt, strip: sh, ms: [t1 - t0, t2 - t1, performance.now() - t2].map(Math.round), uN: S.uIndN, uA: S.uIndA.value, uB: S.uIndB.value, uC: S.uIndC.value, uD: S.uIndD.value, act: [], anim: false,
    moved: (x, y, z) => { const o = [0, 0, 0]; if (sh) y -= sh(x, y, z); for (const K of C.ind.act) { const f = indentF(K, x, y, z); o[0] += K.dx * f; o[1] += K.dy * f; o[2] += K.dz * f; } return o; } };
}
/* the field for the needles as they stand now (their progress t, shown or not, how far their local anaesthetic has spread).
   Timeline rule of the data, with four things added so that the picture holds together:
   1 one field for all soft tissue (so no layer parts from its neighbour), clipped at the next and the last surface of the needle;
   2 before its pop a surface is never behind the needle's sharp point: the bevel leads the axis by "lead", so the tent starts
     that much sooner and is that much deeper;
   3 no fold: the reach ahead is at least twice the push; a surface pushed by the one above it tents only by what is left;
   4 the pressed fat is a moving swelling round the tip, between the surfaces on either side of it. */
function indentUpdate(C, now) {
  const I = C.ind; if (!I) return false; if (now == null) now = performance.now();
  const act = I.act; act.length = 0; let anim = false;
  const kern = (N, P, m, a, iR, iDa, iDb) => act.push({ N, Px: P[0], Py: P[1], Pz: P[2], mx: m[0], my: m[1], mz: m[2], dx: N.dir[0], dy: N.dir[1], dz: N.dir[2], a, iR, iDa, iDb, o: act.length });
  for (const N of I.needles) {
    const q = N.eng, on = !!(q && q.on && q.obj.visible), s = on ? q.t * N.L : -1e3, dir = N.dir, from = on && hasRestart(q) ? needleFrom(C, C.needles.indexOf(q)) * N.L : 0;  let gmax = 0; if (on) for (const k of N.deps) gmax = Math.max(gmax, C.depAmt[k] || 0);
    for (const p of N.pops) {
      p.past = from > 0 && p.at < from;   /* a surface behind the place where the needle starts again was passed before: only the cuff round the shaft is left */
      if (p.past) { p.k = 1; p.lastS = s; continue; }
      if (s < p.sPop) { p.k = 0; p.t0 = 0; }
      else { let k = p.relax > 1e-3 ? sm(0, p.relax, s - p.sPop) : (p.settle ? 0 : 1);
        if (p.settle) { if (!p.t0) p.t0 = (C.reduce || !C.live || p.lastS == null || p.lastS < p.sPop - 3) ? -1 : now; const kt = p.t0 < 0 ? 1 : ease(clamp((now - p.t0) / (p.settle * 1000), 0, 1)); if (kt < 1) anim = true; k = Math.max(k, kt); }
        p.k = k; }
      p.lastS = s;
    }
    for (let i = 0; i < N.pops.length; i++) { const p = N.pops[i]; let c = 0, T = 0;
      if (p.follow && s >= p.sPop) p.k = p.follow.k;
      for (let j = 0; j < i; j++) { const o = N.pops[j]; if (o.a > 1e-5) c += o.a * (1 - ss((p.at - o.at) / o.da)); }
      for (const K of act) if (K.N !== N) c += indentF(K, p.P[0], p.P[1], p.P[2]) * (K.dx * dir[0] + K.dy * dir[1] + K.dz * dir[2]);
      if (on) { T = s < p.sPop && !p.past ? clamp((s - p.at + p.lead) / p.wr0, 0, p.dMax) : p.res + (p.dMax - p.res) * (1 - p.k); let g = 0; for (const k of p.deps) g = Math.max(g, C.depAmt[k] || 0); T *= 1 - sm(0, 0.45, g); }
      p.a = Math.max(0, T - c); p.tot = Math.max(T, c, 0); p.da = Math.max(Math.min(p.decay, p.gapN), 2 * p.a, 0.3);
      if (p.a > 1e-4) kern(N, p.P, p.m, p.a, 1 / p.rad, 1 / p.da, 1 / p.db);
    }
    if (!on) { for (const pr of N.press) pr.a = 0; continue; }
    /* the tip's place in the tissue at rest: the point that the tents have carried to the tip */
    let lo = s, hi = s; for (const p of N.pops) lo -= p.a;
    for (let it = 0; it < 16 && hi - lo > 1e-5; it++) { const x = (lo + hi) / 2; let S = x; for (const p of N.pops) if (p.a > 1e-5) { const h = x - p.at; S += p.a * (h >= 0 ? 1 - ss(h / p.da) : 1 - ss(-h / p.db)); } if (S > s) hi = x; else lo = x; }
    const sr = (lo + hi) / 2, fade = 1 - sm(0, 0.45, gmax);
    for (const pr of N.press) {
      let A = pr.depth * sm(0, 1.2, sr - pr.at) * (1 - sm(pr.to, pr.to + 0.8, sr)) * fade; pr.a = 0; if (A < 1e-4) continue;
      let sa = -Infinity, sb = Infinity; for (const p of N.pops) { if (p.at <= sr) sa = Math.max(sa, p.at); else sb = Math.min(sb, p.at); }
      const la = Math.min(pr.decay, sb - sr), lb = Math.min(6, sr - sa); A = Math.min(A * sm(0, 2, lb), la / 4); if (A < 1e-4) continue; pr.a = A;
      kern(N, [N.E[0] + dir[0] * sr, N.E[1] + dir[1] * sr, N.E[2] + dir[2] * sr], dir, A, 1 / pr.rad, 1 / Math.max(la, 0.05), 1 / Math.max(lb, 0.3));
    }
  }
  if (act.length > IND_MAX) { act.sort((a, b) => b.a - a.a); act.length = IND_MAX; act.sort((a, b) => a.o - b.o); }
  const A = I.uA, B = I.uB, Cu = I.uC, D = I.uD;
  act.forEach((K, i) => { A[i * 4] = K.Px; A[i * 4 + 1] = K.Py; A[i * 4 + 2] = K.Pz; A[i * 4 + 3] = K.a; B[i * 4] = K.mx; B[i * 4 + 1] = K.my; B[i * 4 + 2] = K.mz; B[i * 4 + 3] = K.iR; Cu[i * 4] = K.dx; Cu[i * 4 + 1] = K.dy; Cu[i * 4 + 2] = K.dz; Cu[i * 4 + 3] = K.iDa; D[i] = K.iDb; });
  I.uN.value = act.length; I.anim = anim; C.dirty = true; return anim;
}
/* how fast the needle may go (mm a second) with its tip s mm in, so that a tent can be seen before it gives: slow while a
   surface tents, a little slow while it springs back, else the speed asked for */
function indentSpeed(n, s, base, from = 0) {
  let v = base;
  for (const p of n.pops) { if (from > 0 && p.at < from) continue; if (s > p.at - p.lead - 0.05 && s < p.at + p.dPop) v = Math.min(v, 2.2); else if (s >= p.sPop && s < p.sPop + p.relax) v = Math.min(v, 5); }
  return v;
}
/* the same as a share of the timeline's own pace at x (1: as without indentation); the end of the travel is held a little where a
   surface gives there, so that the pop can be read before the local anaesthetic comes */
function indentRate(C, x) {
  const I = C.ind, n = C.needles.length; if (!I || !n) return 1;
  const i = clamp(Math.floor(x), 0, n - 1), s = x - i, N = C.needles[i], q = I.needles.find(k => k.eng === N); if (!q) return 1;
  if (s >= T_NEEDLE) return s < T_DEP && q.pops.some(p => p.settle) ? 0.45 : 1;
  const t0 = hasRestart(N) ? needleFrom(C, i) : 0, base = N.len * (1 - t0) / (T_NEEDLE * 7.5) || 1; return indentSpeed(q, (t0 + (1 - t0) * s / T_NEEDLE) * N.len, base, t0 * N.len) / base;
}
/* for getState(): what is drawn now (mm along each needle) */
function indentState(C) {
  const I = C.ind, r = (x, k = 3) => (Number.isFinite(x) ? +x.toFixed(k) : null); if (!I) return { drawn: false, why: C.indNote || 'no indentation data for this block' };
  return { drawn: true, kernels: I.act.length, addedVertices: I.addV, addedTriangles: I.addT, underProbe: I.strip ? 'the tissue under the probe, to ' + r(I.strip.deep, 1) + ' mm below its face, moves as its point in the scan plane moves' : 'as everywhere', notes: I.notes,
    needles: I.needles.map(N => { const on = !!(N.eng && N.eng.on), s = on ? N.eng.t * N.L : null;
      return { id: N.id, tip_mm: r(s, 2), surfaces: N.pops.map(p => ({ id: p.id, at_mm: r(p.at, 2), data_at_mm: p.dataAt, pop_mm: r(p.sPop, 2), moved_mm: r(p.tot), own_mm: r(p.a), popped: on && (s >= p.sPop || !!p.past), back: r(p.k), tilt: r(p.tilt, 2), lead_mm: r(p.lead, 2), normal: p.fromMesh ? 'mesh' : 'needle', hold: p.hold, mesh_off_mm: r(p.off, 2) })), pressed: N.press.map(q => ({ id: q.id, mm: r(q.a) })) }; }) };
}

/* ====================================================================================================================
   2. DISTANCE ATLAS: for every real cut face, the distance from each point to the true outline of the cut (millimetres).
      It carries the compact rim of cut bone and the thin fascial edge of each cut muscle. Outlines come from the cut triangles
      themselves (their boundary edges), so they are the exact cuts of the data. Exact Euclidean transform (Felzenszwalb).
   ==================================================================================================================== */
function buildAtlas(regions, maxSize) {
  /* regions: [{ a0, b0, a1, b1, edges: Float32Array [ax, ay, bx, by, ...] in face millimetres }] ; fills x, y, s on each */
  const PAD = 3; let ppm = maxSize >= 4096 ? 12 : 9, W = 0, H = 0;
  for (;;) {
    const order = regions.slice().sort((p, q) => (q.b1 - q.b0) - (p.b1 - p.b0)); let x = 0, y = 0, row = 0, ok = true; W = maxSize;
    for (const r of order) {
      r.w = Math.ceil((r.a1 - r.a0) * ppm) + 2 * PAD; r.h = Math.ceil((r.b1 - r.b0) * ppm) + 2 * PAD;
      if (r.w > W) { ok = false; break; }
      if (x + r.w > W) { x = 0; y += row; row = 0; }
      r.x = x; r.y = y; x += r.w; row = Math.max(row, r.h);
    }
    H = y + row; if (ok && H <= maxSize) break; ppm *= 0.88; if (ppm < 2) break;
  }
  H = Math.max(4, H); const data = new Uint8Array(W * H * 2), INF = 1e12;
  let n = 16; for (const r of regions) n = Math.max(n, r.w, r.h);
  const d = new Float64Array(n), z = new Float64Array(n + 1), vv = new Int32Array(n), tmp = new Float64Array(n), xs = [];
  for (const r of regions) {
    const w = r.w, h = r.h, f = new Float64Array(w * h), E = r.edges;
    /* even-odd scan fill of the outline, 3 sub-rows per pixel row for a smooth start value */
    const cov = new Float32Array(w * h);
    for (let py = 0; py < h; py++) for (let sub = 0; sub < 3; sub++) {
      const yy = r.b0 + (py - PAD + (sub + 0.5) / 3) / ppm; xs.length = 0;
      for (let e = 0; e < E.length; e += 4) { const y0 = E[e + 1], y1 = E[e + 3]; if ((y0 > yy) !== (y1 > yy)) xs.push(E[e] + (yy - y0) / (y1 - y0) * (E[e + 2] - E[e])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = (xs[k] - r.a0) * ppm + PAD, xb = (xs[k + 1] - r.a0) * ppm + PAD, i0 = Math.max(0, Math.floor(xa)), i1 = Math.min(w - 1, Math.floor(xb));
        for (let i = i0; i <= i1; i++) cov[py * w + i] += (Math.min(xb, i + 1) - Math.max(xa, i)) / 3;
      }
    }
    for (let i = 0; i < w * h; i++) { const c = Math.min(1, Math.max(0, cov[i])); f[i] = c >= 0.999 ? INF : c <= 0.001 ? 0 : c * c * 0.25; }
    const edt = (get, set, len) => { let k = 0; vv[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 0; q < len; q++) tmp[q] = get(q);
      for (let q = 1; q < len; q++) { let s; do { const p = vv[k]; s = ((tmp[q] + q * q) - (tmp[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0); k++; vv[k] = q; z[k] = s; z[k + 1] = INF; }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const p = vv[k]; d[q] = (q - p) * (q - p) + tmp[p]; } for (let q = 0; q < len; q++) set(q, d[q]); };
    for (let x = 0; x < w; x++) edt(q => f[q * w + x], (q, val) => { f[q * w + x] = val; }, h);
    for (let y = 0; y < h; y++) edt(q => f[y * w + q], (q, val) => { f[y * w + q] = val; }, w);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const mm = Math.sqrt(f[y * w + x]) / ppm, o = ((r.y + y) * W + r.x + x) * 2; data[o] = Math.min(255, mm / 3 * 255); data[o + 1] = Math.min(255, mm / 16 * 255); }
    r.s = ppm; r.pad = PAD;
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGFormat, THREE.UnsignedByteType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.unpackAlignment = 1; tex.colorSpace = THREE.NoColorSpace; tex.needsUpdate = true;
  return { tex, W, H, ppm };
}

/* ====================================================================================================================
   3. MATERIALS. All numbers are visual approximations, not tissue measurements. Colours are restrained natural tones.
   ==================================================================================================================== */
const GL_NOISE = `
float cwH1(vec3 p){p=fract(p*0.3183099+vec3(0.1,0.17,0.13));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float cwN3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(cwH1(i),cwH1(i+vec3(1,0,0)),f.x),mix(cwH1(i+vec3(0,1,0)),cwH1(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(cwH1(i+vec3(0,0,1)),cwH1(i+vec3(1,0,1)),f.x),mix(cwH1(i+vec3(0,1,1)),cwH1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cwF3(vec3 p){return 0.55*cwN3(p)+0.3*cwN3(p*2.17+11.3)+0.15*cwN3(p*4.61+3.7);}
vec3 cwH33(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec3 cwVor(vec3 x){vec3 n=floor(x),f=fract(x);float f1=8.0,f2=8.0,id=0.0;
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(float(i),float(j),float(k));vec3 o=cwH33(n+g);vec3 r=g+o-f;float d=dot(r,r);if(d<f1){f2=f1;f1=d;id=o.z;}else if(d<f2){f2=d;}}
  return vec3(sqrt(f1),sqrt(f2),id);}
vec2 cwH22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float cwH21(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float cwN2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(cwH21(i),cwH21(i+vec2(1,0)),f.x),mix(cwH21(i+vec2(0,1)),cwH21(i+vec2(1,1)),f.x),f.y);}
float cwF2(vec2 p){return 0.55*cwN2(p)+0.3*cwN2(p*2.17+11.3)+0.15*cwN2(p*4.61+3.7);}
vec3 cwVor2(vec2 x){vec2 n=floor(x),f=fract(x);float f1=8.0,f2=8.0,id=0.0;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+cwH22(n+g)-f;float d=dot(r,r);if(d<f1){f2=f1;f1=d;id=cwH21(n+g);}else if(d<f2){f2=d;}}
  return vec3(sqrt(f1),sqrt(f2),id);}
`;
/* vertex side, shared by every tissue material: the parting of a plane by a deposit is a shift along w (box frame) */
const VS_PARS = `
varying vec3 vBx; varying vec3 vNb; varying vec4 vExt; attribute vec4 aExt;
float cwFront(float s,float dn){return s*smoothstep(0.0,1.0,clamp((s*1.9-dn)/0.9,0.0,1.0));}
#ifdef CW_PART
attribute vec3 aPart; attribute vec3 aPartDn; uniform vec3 uPartAmt;
#endif
#ifdef CW_FACE
attribute vec2 aFa; attribute vec2 aAt; varying vec2 vFa; varying vec2 vAt;
#endif
#ifdef CW_ZONE
attribute vec2 aLay; varying vec2 vLay;
#endif
#ifdef CW_MUS
attribute vec3 aPi; attribute float aTen; attribute vec3 aFib; varying vec3 vPi; varying float vTen; varying vec3 vFibD;
#endif
#ifdef CW_CORD
attribute vec2 aCn; varying vec2 vCn;
#endif
#ifdef CW_DEP
attribute float aRest; uniform float uGrow; uniform vec4 uDepC; varying float vThick; varying float vFull;
#endif
`;
/* needle indentation (section 1b): the sum of the kernels at the vertex's place at rest, times its hold; the normal is turned by
   the same field (n' = n - g (d.n) / (1 + d.g) for a push along d with gradient g), so a dent is lit as a dent */
const VS_IND_PARS = `
#ifdef CW_IND
attribute float aHold; attribute float aIndV; uniform int uIndN; uniform vec4 uIndA[16]; uniform vec4 uIndB[16]; uniform vec4 uIndC[16]; uniform float uIndD[16];
vec3 cwIndent(vec3 p,float hold,inout vec3 nrm){
  vec3 disp=vec3(0.0),G=vec3(0.0),dc=vec3(0.0);
  for(int i=0;i<16;i++){ if(i>=uIndN)break;
    vec4 A=uIndA[i],B=uIndB[i],D=uIndC[i]; vec3 d=D.xyz,q=p-A.xyz,rv=q-dot(q,d)*d; float rho=length(rv)*B.w; if(rho>=1.0)continue;
    float h=dot(q,B.xyz),ib=uIndD[i],ta=clamp(h*D.w,0.0,1.0),tb=clamp(-h*ib,0.0,1.0); if(ta>=1.0||tb>=1.0)continue;
    float am=A.w*hold,wr=1.0-rho*rho*(3.0-2.0*rho),wa=1.0-ta*ta*(3.0-2.0*ta),wb=1.0-tb*tb*(3.0-2.0*tb);
    float dh=h>0.0?-6.0*ta*(1.0-ta)*D.w*wb:6.0*tb*(1.0-tb)*ib*wa;
    if(dot(d,dc)<0.9999){ nrm-=G*(dot(dc,nrm)/max(0.25,1.0+dot(dc,G))); G=vec3(0.0); dc=d; }
    disp+=d*(am*wr*wa*wb); G+=am*(wr*dh*B.xyz-6.0*(1.0-rho)*B.w*B.w*wa*wb*rv);
  }
  nrm-=G*(dot(dc,nrm)/max(0.25,1.0+dot(dc,G)));
  return disp;
}
#endif
`;
const VS_IND_NRM = `
#ifdef CW_IND
vec3 cwInd=vec3(0.0); if(aHold>0.0)cwInd=cwIndent(vec3(position.x,position.y-aIndV,position.z),aHold,objectNormal);
#endif
`;
const VS_IND_POS = `
#ifdef CW_IND
transformed+=cwInd;
#endif
`;
const VS_MAIN = `
vBx=position; vNb=normal; vExt=aExt;
#ifdef CW_PART
transformed.z+=aPart.x*cwFront(uPartAmt.x,aPartDn.x)+aPart.y*cwFront(uPartAmt.y,aPartDn.y)+aPart.z*cwFront(uPartAmt.z,aPartDn.z);
#endif
#ifdef CW_FACE
vFa=aFa; vAt=aAt;
#endif
#ifdef CW_ZONE
vLay=aLay;
#endif
#ifdef CW_MUS
vPi=aPi; vTen=aTen; vFibD=aFib;
#endif
#ifdef CW_CORD
vCn=aCn;
#endif
#ifdef CW_DEP
{ float cwf=cwFront(uGrow,length((position.xy-uDepC.xy)*uDepC.zw)); transformed.z=aRest+(position.z-aRest)*cwf; vThick=abs(position.z-aRest)*cwf; vFull=cwf; }
#ifdef CW_PART
transformed.z+=aPart.x*cwFront(uPartAmt.x,aPartDn.x)+aPart.y*cwFront(uPartAmt.y,aPartDn.y)+aPart.z*cwFront(uPartAmt.z,aPartDn.z);
#endif
#endif
` + VS_IND_POS;
/* the blended strip (section 1c): these lines are added to a material only when the block asks for it */
const VS_STRIP_PARS = '\nattribute vec3 aStrip; attribute vec3 aStripN; uniform float uStrip;\n', VS_STRIP_NRM = '\nobjectNormal+=aStripN*uStrip;\n', VS_STRIP_POS = '\ntransformed.yz+=aStrip.xy*uStrip; vBx.y+=(aStrip.x+aStrip.z)*uStrip; vBx.z+=aStrip.y*uStrip; vNb=normalize(vNb+aStripN*uStrip);\n';
const FS_PARS = `
varying vec3 vBx; varying vec3 vNb; varying vec4 vExt;
uniform float uGhost,uGhostOp,uDim,uFade,uLit; uniform vec3 uGhostCol;
uniform vec3 uCa,uCb,uCc,uCd,uCe,uSeedV; uniform float uCell,uRim,uBevel,uProbeOn; uniform vec4 uProbe; uniform vec4 uShown[6]; uniform int uShownN;
uniform sampler2D uAtlas;
#ifndef USE_NORMALMAP_OBJECTSPACE
uniform mat3 normalMatrix;
#endif
#ifdef CW_FACE
varying vec2 vFa; varying vec2 vAt;
#endif
#ifdef CW_ZONE
varying vec2 vLay;
#endif
#ifdef CW_MUS
varying vec3 vPi; varying float vTen; varying vec3 vFibD;
#endif
#ifdef CW_CORD
varying vec2 vCn;
#endif
#ifdef CW_DEP
varying float vThick; varying float vFull;
#endif
float cwRough=0.6,cwHt=0.0;
${GL_NOISE}
bool cwIn(vec2 q){for(int i=0;i<6;i++){if(i>=uShownN)break;vec4 s=uShown[i];if(q.x>=s.x&&q.x<=s.y&&q.y>=s.z&&q.y<=s.w)return true;}return false;}
/* a soft edge wherever a part ends in the open: the normal leans outwards over the last millimetre, so no edge looks cut with a blade */
vec2 cwEdge(vec3 p){float r=uBevel;vec2 b=vec2(0.0);float e=0.06,d;
  d=p.x-vExt.x;if(d<r&&!cwIn(vec2(vExt.x-e,p.y)))b.x-=1.0-max(d,0.0)/r;
  d=vExt.y-p.x;if(d<r&&!cwIn(vec2(vExt.y+e,p.y)))b.x+=1.0-max(d,0.0)/r;
  d=p.y-vExt.z;if(d<r&&!cwIn(vec2(p.x,vExt.z-e)))b.y-=1.0-max(d,0.0)/r;
  d=vExt.w-p.y;if(d<r&&!cwIn(vec2(p.x,vExt.w+e)))b.y+=1.0-max(d,0.0)/r;
  return b;}
vec3 cwBump(vec3 N,float h){vec3 P=-vViewPosition;vec3 sx=dFdx(P),sy=dFdy(P);vec3 r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);
  vec3 g=(dFdx(h)*r1+dFdy(h)*r2)*(sign(det)/max(abs(det),1e-9));float gl=length(g);g*=min(1.0,0.75/max(gl,1e-6));return normalize(N-g);}
`;
/* one colour block per tissue. Each sets vec3 col, and may set cwRough (0..1) and cwHt (relief height, mm). */
const FS_KIND = {
  SKINTOP: `
  float px=length(fwidth(vBx)),n1=cwN3(vBx*0.07+uSeedV),n2=cwN3(vBx*0.55+3.1),n3=mix(cwN3(vBx*4.2),0.5,smoothstep(0.07,0.2,px)),n4=mix(cwN3(vBx*9.0+5.0),0.5,smoothstep(0.03,0.09,px));
  vec3 col=uCa*(0.94+0.11*n1); col=mix(col,uCb,0.28*smoothstep(0.42,0.85,n2)); col*=1.0-0.06*smoothstep(0.55,0.95,n4);
  vec2 dq=abs(vBx.xy-uProbe.xy)-uProbe.zw; float sd=length(max(dq,0.0))+min(max(dq.x,dq.y),0.0);
  float sh=1.0-smoothstep(-1.0,10.0,sd); col*=1.0-uProbeOn*0.46*sh*sh;
  cwHt=0.05*n3+0.025*n4; cwRough=0.64-0.06*n2;`,
  SKINCUT: `
  float dT=vLay.x*vLay.y;
  vec3 derm=mix(uCb,uCc,smoothstep(0.15,1.0,vLay.x))*(0.94+0.12*cwN3(vBx*3.3));
  vec3 col=mix(uCa*0.80,derm,smoothstep(0.10,0.27,dT)); cwRough=0.56; cwHt=0.03*cwN3(vBx*5.0);`,
  FAT: `
  vec3 wq=vBx+0.9*uCell*(vec3(cwN3(vBx*0.17),cwN3(vBx*0.17+9.1),cwN3(vBx*0.17+17.3))-0.5)+0.28*uCell*(vec3(cwN3(vBx*0.62+3.0),cwN3(vBx*0.62+12.0),cwN3(vBx*0.62+21.0))-0.5);
  float px=length(fwidth(vBx)),aA=px/(uCell*1.9),aB=px/(uCell*0.72);
  vec3 vA=cwVor(wq/(uCell*1.9)+uSeedV); float eA=vA.y-vA.x;
  vec3 vB=cwVor(wq/(uCell*0.72)+uSeedV*2.3); float eB=vB.y-vB.x;
  float sA=1.0-smoothstep(0.028-aA,0.07+aA,eA),sB=1.0-smoothstep(0.03-aB,0.085+aB,eB),lodB=smoothstep(0.3,0.95,aB);
  sA=mix(sA,0.1,smoothstep(0.35,1.0,aA)); sB=mix(sB,0.15,lodB);
  float dome=mix(smoothstep(0.0,0.5,eB),0.6,lodB);
  vec3 col=mix(uCa,uCb,0.55*vB.z+0.45*vA.z)*(0.94+0.06*dome);
  col=mix(col,uCc,0.15*(1.0-smoothstep(0.0,0.3,eB))*(1.0-lodB)); col=mix(col,uCd,max(0.62*sA,0.3*sB));
  cwHt=uCell*0.05*dome*(1.0-lodB); cwRough=mix(0.6,0.46,dome);`,
  LOOSE: `
  /* loose connective tissue (a drawn layer, not a source mesh): pale, soft, a few fine fibrous wisps, no fat lobules and
     no cells; a thin grey fascia line along its border (the interface the needle crosses) */
  float n1=cwN3(vBx*0.12+uSeedV),n2=cwN3(vBx*0.035+uSeedV*2.0),n3=cwN3(vBx*0.6+3.0);
  vec3 wq=vBx+1.6*(vec3(cwN3(vBx*0.1+1.0),cwN3(vBx*0.1+9.1),cwN3(vBx*0.1+17.3))-0.5);
  float r1=abs(cwN3(wq*vec3(0.22,1.5,1.3)+uSeedV)-0.5),r2=abs(cwN3(wq*vec3(1.2,1.3,0.3)+5.0)-0.5);   /* strands drawn out along the block and across it */
  float px=length(fwidth(vBx)),lod=smoothstep(0.15,0.5,px);
  float wisp=max(1.0-smoothstep(0.006,0.028+px*0.4,r1),0.7*(1.0-smoothstep(0.005,0.022+px*0.4,r2)))*(1.0-lod)*smoothstep(0.35,0.7,cwN3(vBx*0.2+uSeedV*1.7));
  vec3 col=mix(uCa,uCb,0.4*n1+0.35*n2+0.25*n3); col=mix(col,uCc,0.32*wisp);
  cwHt=0.025*n3+0.012*wisp; cwRough=0.5;
  #ifdef CW_ZONE
  { float dT=vLay.x*vLay.y,aa=max(fwidth(dT),0.01); float ln=1.0-smoothstep(uRim-aa,uRim+aa,dT); col=mix(col*mix(0.86,1.0,smoothstep(uRim,uRim+0.9,dT)),uCd,ln*0.9); cwRough=mix(cwRough,0.3,ln); cwHt*=1.0-ln; }
  #endif`,
  LOOSESURF: `
  float n1=cwN3(vBx*0.35+uSeedV),n2=cwN3(vec3(vBx.x*0.5,vBx.y*2.6,vBx.z*0.8)+7.0);
  vec3 col=mix(uCd,uCa,0.25+0.25*n1)*(0.95+0.07*n2); cwHt=0.05*n2; cwRough=0.33;`,
  SEROSA: `
  float n1=cwN3(vBx*0.22+uSeedV); vec3 col=mix(uCa,uCb,0.35*n1); cwRough=0.2; cwHt=0.04*cwN3(vBx*1.3);`,
  MUSCUT: `
  vec3 nb=normalize(vNb),tf=vec3(0.0),bf=vec3(0.0); float kf=1.0,wA=1.0,tl=0.0,cf=1.0;
  #ifndef CW_NEUTRAL
  { vec3 f=vFibD; float fl=length(f); f=fl>1e-4?f/fl:nb; cf=abs(dot(f,nb)); vec3 tp=f-nb*dot(f,nb); tl=length(tp); if(tl>1e-4){tf=tp/tl;bf=normalize(cross(nb,tf));}
    kf=mix(1.0,1.0/max(cf,0.11),smoothstep(0.02,0.25,tl)); wA=smoothstep(0.22,0.5,cf); }
  #endif
  /* fascicles are round bundles along the fibre: cut end-on they are small polygons, cut along they are long streaks. The
     stretch follows the true angle of the fibre to the face (1/cos, up to about nine times), so a muscle cut along its fibres
     reads as grain and one cut across them as bundles; where the fibre lies in the face the cells follow the fibre lines
     themselves (the foot point vPi is constant along a fibre line) */
  vec3 q=vBx-tf*dot(vBx,tf)*(1.0-1.0/kf); q+=0.4*uCell*(vec3(cwN3(vBx*0.21+uSeedV),cwN3(vBx*0.21+8.0),cwN3(vBx*0.21+15.0))-0.5);   /* bundles of uneven size */
  vec3 v1=cwVor(q/uCell+uSeedV); float e1=v1.y-v1.x;
  vec3 v2=cwVor(q/(uCell*3.7)+uSeedV*1.7+3.1); float e2=v2.y-v2.x;
  float a1=length(fwidth(q))/uCell;
  #ifndef CW_NEUTRAL
  if(wA<0.999){ vec3 qp=vPi*1.15; vec3 w1=cwVor(qp/uCell+uSeedV); vec3 w2=cwVor(qp/(uCell*3.7)+uSeedV*1.7+3.1);
    e1=mix(w1.y-w1.x,e1,wA); v1.z=mix(w1.z,v1.z,wA); e2=mix(w2.y-w2.x,e2,wA); v2.z=mix(w2.z,v2.z,wA); a1=mix(length(fwidth(qp))/uCell,a1,wA); }
  #endif
  float lod=smoothstep(0.35,1.2,a1);
  /* grain along the fibres where they lie in the face: fine streaks of light and dark; the bundle walls (perimysium) are thin pale lines */
  float al=dot(vBx,tf),ac=dot(vBx,bf),inF=smoothstep(0.3,0.85,tl);
  float gr=mix(0.5,0.55*cwN2(vec2(ac*5.5,al*0.45)+uSeedV.xy)+0.45*cwN2(vec2(ac*13.0,al*0.9)+7.0),inF*(1.0-smoothstep(0.03,0.12,a1)));
  float p1=1.0-smoothstep(0.035-a1,0.05+a1,e1),p2=1.0-smoothstep(0.025-a1/3.7,0.035+a1/3.7,e2); p1=mix(p1,0.1,lod); p2=mix(p2,0.08,lod);
  float fine=mix(0.5,0.6*cwN3(q*6.5)+0.4*cwN3(q*14.0+3.0),1.0-smoothstep(0.03,0.09,a1));
  float dome=smoothstep(0.0,0.5,e1);
  vec3 red=mix(uCa,uCb,0.7*v1.z+0.3*cwN3(vBx*0.09+uSeedV))*(0.9+0.12*dome)*(0.95+0.1*fine)*(0.93+0.14*gr)*mix(0.965,1.03,v2.z);
  red=mix(red,red*vec3(0.72,0.6,0.62),0.5*smoothstep(0.6,0.95,cwN3(vBx*0.3+uSeedV*3.0))*(1.0-dome));
  vec3 col=mix(red,uCc,max(0.18*p1,0.42*p2)); col*=1.0-0.1*p2*(1.0-lod)*smoothstep(0.0,0.08,e2);
  float tw=smoothstep(0.32,0.7,vTen); col=mix(col,uCd*(0.93+0.1*fine),tw);
  float dR=texture2D(uAtlas,vAt).r*3.0,aR=max(fwidth(dR),0.02),rim=1.0-smoothstep(uRim-aR,uRim+aR,dR);
  col*=mix(0.84,1.0,smoothstep(uRim,uRim+1.1,dR)); col=mix(col,uCe,rim*0.9);
  cwHt=(1.0-rim)*(1.0-tw)*(1.0-lod)*uCell*(0.07*dome*(1.0-0.6*inF)+0.02*(gr-0.5)*inF); cwRough=mix(0.42,0.36,rim);`,
  BONEOUT: `
  float big=cwN3(vBx*0.11),mid=cwN3(vBx*0.42+3.0),fine=0.6*cwN3(vBx*1.35)+0.4*cwN3(vBx*3.1+5.0);
  vec3 col=uCa*(1.0-(0.06*(big-0.5)+0.05*(mid-0.5)+0.06*(fine-0.5))); cwHt=0.05*fine+0.10*mid; cwRough=0.76;`,
  BONECUT: `
  vec2 vC=vFa; vec2 df=texture2D(uAtlas,vAt).rg; float dF=df.r*3.0,dC=df.g*16.0,px=max(length(dFdx(vC)),length(dFdy(vC)));
  /* compact rim: thin (about half to one millimetre), pale grey-white, a little uneven. Under it the marrow: deep red, mottled,
     seen through a fine lattice of pale trabeculae (cells about a third to two thirds of a millimetre), denser just under the rim */
  float rimT=mix(0.45,0.95,cwF2(vC*0.13+2.0))*mix(0.85,1.15,cwN2(vC*0.035+9.0));
  float deep=max(dC-rimT,0.0),nearRim=1.0-smoothstep(0.2,1.6,deep),centre=smoothstep(1.5,8.0,deep);
  vec2 q=vC+0.3*vec2(cwN2(vC*1.15),cwN2(vC*1.15+19.0))+0.9*vec2(cwN2(vC*0.2+4.0),cwN2(vC*0.2+31.0));
  float c1=0.62,c2=0.36; vec3 v1=cwVor2(q/c1),v2=cwVor2((q+vec2(5.3,1.7))/c2); float e1=(v1.y-v1.x)*c1,e2=(v2.y-v2.x)*c2;
  float keep=smoothstep(0.2,0.42,cwN2(q*0.8+90.0)+0.35*nearRim-0.08*centre)*smoothstep(0.1,0.3,v1.z+0.5*nearRim);
  float w1=(mix(0.028,0.07,cwN2(vC*0.6+40.0))+0.05*nearRim+0.1*exp(-deep/0.25))*keep;
  float w2=mix(0.02,0.045,cwN2(vC*0.9+70.0))*(0.2+0.8*nearRim)*smoothstep(0.34,0.6,cwN2(q*1.3+7.0));
  float aa=max(px*0.8,0.01);
  float t1=(1.0-smoothstep(w1-aa,w1+aa,e1))*step(0.004,w1),t2=(1.0-smoothstep(w2-aa,w2+aa,e2))*step(0.004,w2);
  float trab=max(t1,t2*0.8); float mean=clamp(1.4*w1/c1+1.0*w2/c2,0.0,0.7),lod=smoothstep(0.5*c2,1.1*c1,px); trab=mix(trab,mean,lod);
  float tone=cwF2(vC*0.075+5.0),tone2=cwF2(vC*0.33+13.0);
  vec3 mar=mix(uCc,uCd,clamp(0.15+0.7*tone+0.35*(tone2-0.5)+0.25*nearRim-0.2*centre,0.0,1.0));
  mar*=(0.95+0.07*v1.z)*mix(1.03,0.9,centre)*(0.94+0.12*cwN2(vC*2.4+21.0));
  mar=mix(mar,mar*vec3(0.78,0.72,0.76),0.35*smoothstep(0.55,0.9,cwN2(vC*0.2+55.0)));
  vec3 tr=mix(uCb,mar,0.62)*(0.94+0.1*cwN2(vC*3.0));
  vec3 col=mix(mar,tr,trab*0.8);
  float aa2=max(px*0.9,0.04),rim=1.0-smoothstep(rimT-aa2,rimT+aa2,dF);
  vec3 comp=uCa*(0.955+0.06*cwN2(vC*2.2))*mix(0.86,1.0,smoothstep(0.0,rimT,dF));
  col=mix(col,comp,rim); cwRough=mix(0.4,0.7,max(trab,rim)); cwHt=0.04*max(trab*0.8,rim)*(1.0-lod);`,
  DISCOUT: `
  float n1=cwN3(vBx*0.5+uSeedV); vec3 col=mix(uCa,uCb,0.5*n1); cwRough=0.3;`,
  DISCCUT: `
  vec2 df=texture2D(uAtlas,vAt).rg; float dC=df.g*16.0;
  float ann=1.0-smoothstep(3.2,6.5,dC),ring=0.5+0.5*sin(dC*8.5+2.2*cwN2(vFa*0.35));
  vec3 col=mix(uCa,uCb,ann)*(1.0-0.13*ann*ring)*(0.96+0.06*cwN2(vFa*1.7));
  col=mix(col,uCc,(1.0-smoothstep(0.1,0.3,df.r*3.0))*0.6); cwRough=mix(0.24,0.36,ann); cwHt=0.05*ann*ring;`,
  CARTOUT: `
  float n1=cwN3(vBx*0.45+uSeedV),n2=cwN3(vBx*2.2); vec3 col=mix(uCa,uCb,0.45*n1)*(0.98+0.03*n2); cwRough=0.34; cwHt=0.015*n2;`,
  CARTCUT: `
  float n1=cwN2(vFa*0.4),n2=cwN2(vFa*3.1),n3=cwN2(vFa*9.0); vec3 col=mix(uCa,uCb,0.5*n1)*(0.975+0.04*n2);
  float dR=texture2D(uAtlas,vAt).r*3.0; col=mix(col,uCc,(1.0-smoothstep(0.1,0.3,dR))*0.5); col*=0.985+0.025*smoothstep(0.55,0.8,n3); cwRough=0.3; cwHt=0.012*n3;`,
  LUNGOUT: `
  float n1=cwN3(vBx*0.3+uSeedV),n2=cwN3(vBx*1.4); vec3 col=mix(uCa,uCb,0.4*n1)*(0.96+0.06*n2); cwRough=0.3; cwHt=0.04*n2;`,
  LUNGCUT: `
  float lod=smoothstep(0.14,0.42,length(fwidth(vBx))/0.85); vec3 v=cwVor(vBx/0.85+uSeedV); float e=mix(smoothstep(0.0,0.3,v.y-v.x),0.6,lod),big=cwN3(vBx*0.22+uSeedV);
  vec3 col=mix(uCa,uCb,mix(v.z,0.5,lod)*0.6+0.25*big)*(0.89+0.13*e);
  float dR=texture2D(uAtlas,vAt).r*3.0; col=mix(col,uCc,(1.0-smoothstep(0.12,0.3,dR))*0.85); cwRough=0.62; cwHt=0.05*e*(1.0-lod);`,
  SHEET: `
  float n1=cwN3(vBx*0.4+uSeedV),n2=cwN3(vec3(vBx.x*2.4,vBx.y*0.5,vBx.z*0.8)+3.0);
  vec3 col=mix(uCa,uCb,0.4*n1)*(0.93+0.1*n2); cwRough=0.36; cwHt=0.05*n2;`,
  CORDOUT: `
  float n1=cwN3(vec3(vBx.x*0.12,vBx.y*2.2,vBx.z*2.2)+uSeedV); vec3 col=uCa*(0.93+0.09*n1); cwRough=0.42;`,
  CORDCUT: `
  vec2 p=vCn; p.x=abs(p.x);
  float dv=length((p-vec2(0.30,-0.24))/vec2(0.21,0.27))-1.0;
  vec2 pd=p-vec2(0.24,0.30); pd=vec2(pd.x*0.94-pd.y*0.34,pd.x*0.34+pd.y*0.94); float dd=length(pd/vec2(0.085,0.36))-1.0;
  float db=max(p.x-0.30,abs(p.y+0.03)-0.085)*5.0;
  float gg=min(min(dv,dd),db),grey=1.0-smoothstep(-0.16,0.14,gg);
  vec3 col=mix(uCa,uCb,grey)*(0.95+0.07*cwN3(vBx*6.0));
  col=mix(col,uCc,1.0-smoothstep(0.025,0.06,length(vCn+vec2(0.0,0.03))));
  col*=mix(1.0,0.84,smoothstep(0.80,1.0,length(vCn))); cwRough=0.4;`,
  DEP: `
  /* local anaesthetic: a matte, translucent, mottled pool that thins to nothing at its edge; no gloss */
  float n1=cwF3(vBx*0.15+uSeedV),n2=cwN3(vBx*0.5+7.0),n3=cwN3(vBx*1.6+2.0);
  vec3 col=mix(uCa,uCb,smoothstep(0.2,0.8,n1)); col=mix(col,uCc,0.25*smoothstep(0.5,0.95,n2)+0.08*n3);
  #ifdef CW_CUTFACE
  diffuseColor.a*=0.86;
  #else
  diffuseColor.a*=0.55;
  #endif
  float cwDv=smoothstep(0.0,1.4,vThick+0.05);
  #ifdef CW_EVEN
  #ifdef CW_EVEN_EARLY
  cwDv=max(cwDv,0.94*smoothstep(0.03,0.25,vFull));
  #else
  cwDv=max(cwDv,0.94*smoothstep(0.55,0.90,vFull));
  #endif
  #endif
  diffuseColor.a*=cwDv*(0.85+0.15*n2); cwRough=0.62; cwHt=0.04*n2+0.02*n3;`,
};
const FS_END = `
if(uFade<0.999){float th=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));if(th>uFade)discard;}
gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(0.3,0.59,0.11)))*0.5+uGhostCol*0.12,uDim);
gl_FragColor.rgb+=uLit*vec3(0.22,0.17,0.03);
if(uGhost>0.5){float fr=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor=vec4(mix(gl_FragColor.rgb,uGhostCol,0.55),uGhostOp*(0.5+2.2*fr*fr));}
`;
const col = h => new THREE.Color(h);
function seedVec(s) { let x = 0; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; return new THREE.Vector3((x % 97) / 7.3, ((x >> 7) % 89) / 6.1, ((x >> 13) % 83) / 5.7); }
/* kind: a key of FS_KIND. o: { c: [hex...] (uCa..uCe), cell, rim, seed, defs: {...}, coat, side, po (polygon offset), transparent } */
function tissue(kind, G, L, o = {}) {
  const P = { color: '#ffffff', roughness: 0.6, metalness: 0, side: o.side || THREE.FrontSide, transparent: !!o.transparent, depthWrite: !o.transparent };
  if (o.po) Object.assign(P, { polygonOffset: true, polygonOffsetFactor: -o.po, polygonOffsetUnits: -o.po * 2 });
  const m = o.coat ? new THREE.MeshPhysicalMaterial(Object.assign(P, { clearcoat: o.coat, clearcoatRoughness: o.coatRough == null ? 0.35 : o.coatRough })) : new THREE.MeshStandardMaterial(P);
  const c = o.c || [], U = Object.assign({}, G.shared, L.u, {
    uCa: { value: col(c[0] || '#fff') }, uCb: { value: col(c[1] || c[0] || '#fff') }, uCc: { value: col(c[2] || '#fff') }, uCd: { value: col(c[3] || '#fff') }, uCe: { value: col(c[4] || '#fff') },
    uCell: { value: o.cell || 1 }, uRim: { value: o.rim || 0.3 }, uSeedV: { value: seedVec(o.seed || kind) }, uShown: { value: o.shown || G.noShown }, uShownN: { value: 0 } }, o.uni || {});
  const defs = Object.assign({ ['CW_K_' + kind]: 1 }, o.defs || {});
  m.defines = Object.assign({}, m.defines, defs); m.userData.U = U; m.userData.cw = kind;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VS_PARS + VS_IND_PARS).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + VS_IND_NRM).replace('#include <begin_vertex>', '#include <begin_vertex>' + VS_MAIN);
    if (defs.CW_STRIP) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VS_STRIP_PARS).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + VS_STRIP_NRM).replace(VS_MAIN, VS_MAIN + VS_STRIP_POS);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FS_PARS)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{' + FS_KIND[kind] + '\n diffuseColor.rgb=col; }')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=cwRough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifndef CW_NOBEVEL
{ vec3 bn=vec3(cwEdge(vBx),0.0); bn-=vNb*dot(bn,vNb); normal=normalize(normal+normalMatrix*bn*0.85); }
#endif
if(cwHt!=0.0) normal=cwBump(normal,cwHt);`)
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normalize(mix(clearcoatNormal,normal,0.7));\n#endif')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>' + FS_END);
  };
  m.customProgramCacheKey = () => 'cw' + VER + ':' + Object.keys(defs).sort().join(',') + (o.coat ? ':c' : '');
  return m;
}
/* outer surface of a muscle: the fibre material of assets/musclefibre.js (fibre lines along the true fibre direction), plus the
   parting shift and the shared ghost, dim and fade of this module */
function muscleOuter(rec, G, L, R) {
  const dirn = rec.fibre && rec.fibre.status === 'directional';
  const m = muscleFibreMaterial({ key: rec.id, status: dirn ? 'directional' : 'neutral', seed: seedVec(rec.id).x, colour: rec.colour || '#B4574C', strict_ok: true }, { colour: rec.colour || '#B4574C', quality: G.narrow ? 'low' : 'high', contrast: 1.05 });
  const inner = m.onBeforeCompile, key0 = m.customProgramCacheKey ? m.customProgramCacheKey() : '', U = Object.assign({}, G.shared, L.u, { uLit: R ? R.uLit : { value: 0 }, uFade: R ? R.uFade : { value: 1 } });
  m.defines = Object.assign({}, m.defines, { CW_PART: 1 }, R && R.ind ? { CW_IND: 1 } : {}); m.userData.U = U; m.userData.cw = 'MUSOUT';
  m.onBeforeCompile = (sh, r) => {
    inner(sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPart; attribute vec3 aPartDn; uniform vec3 uPartAmt;\nfloat cwFront(float s,float dn){return s*smoothstep(0.0,1.0,clamp((s*1.9-dn)/0.9,0.0,1.0));}' + VS_IND_PARS)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + VS_IND_NRM)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z+=aPart.x*cwFront(uPartAmt.x,aPartDn.x)+aPart.y*cwFront(uPartAmt.y,aPartDn.y)+aPart.z*cwFront(uPartAmt.z,aPartDn.z);' + VS_IND_POS);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGhost,uGhostOp,uDim,uFade,uLit; uniform vec3 uGhostCol;').replace('#include <dithering_fragment>', '#include <dithering_fragment>' + FS_END);
  };
  m.customProgramCacheKey = () => 'cw' + VER + ':mo:' + (R && R.ind ? 'i:' : '') + key0;
  return m;
}

/* ====================================================================================================================
   4. DRAWN OBJECTS: our own generic probe and needle (no maker's shape), nerve tubes
   ==================================================================================================================== */
/* A plain linear probe: lens face of the manifest's footprint (len x wid), moulded housing, cable stub. Local frame: x along the
   long axis, y across, z away from the skin; z = 0 is the lens face. No orientation mark unless the manifest states one. */
function probeGeometry(len, wid, marker) {
  /* the shape of a small linear probe: a flat head a little wider than its footprint, a short neck, a hand-sized handle with a
     rounded end, then the cable. z, half length, half width, squareness (2 = ellipse, higher = squarer) */
  const hl = len / 2, hw = wid / 2, hL = Math.max(hl * 0.74, 13), hW = Math.max(hw + 4.2, 8.5), S = [
    [0, hl - 0.5, hw - 0.5, 9], [0.5, hl, hw, 9], [2.6, hl + 0.3, hw + 0.4, 9], [3.4, hl + 1.6, hw + 1.9, 7.5], [7, hl + 2.1, hw + 2.4, 6.5], [12, hl + 2.0, hw + 2.5, 6],
    [15, hl + 1.2, hw + 2.1, 5.5], [20, hl * 0.6, hw + 1.5, 4.2], [27, hL * 0.94, hW * 0.86, 3.4], [40, hL, hW, 3.1], [60, hL * 0.97, hW * 0.97, 3], [76, hL * 0.82, hW * 0.86, 2.8],
    [85, hL * 0.5, hW * 0.56, 2.3], [89, hL * 0.2, hW * 0.24, 2], [90.5, 1.2, 1.2, 2]];
  const NR = 64, NS = 44, P = [], I = [], zs = [], cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  const at = (k, t) => { const i0 = Math.max(0, k - 1), i3 = Math.min(S.length - 1, k + 2); return [0, 1, 2, 3].map(j => cr(S[i0][j], S[k][j], S[k + 1][j], S[i3][j], t)); };
  for (let r = 0; r < NR; r++) { const f = r / (NR - 1) * (S.length - 1), k = Math.min(S.length - 2, Math.floor(f)); let [z, a, b, n] = at(k, f - k); if (k < 2) { const t = f - k; z = S[k][0] + (S[k + 1][0] - S[k][0]) * t; a = S[k][1] + (S[k + 1][1] - S[k][1]) * t; b = S[k][2] + (S[k + 1][2] - S[k][2]) * t; n = 9; }
    zs.push(z); for (let s = 0; s < NS; s++) { const th = s / NS * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th), e = 2 / Math.max(2, n); P.push(Math.sign(c) * Math.pow(Math.abs(c), e) * a, Math.sign(sn) * Math.pow(Math.abs(sn), e) * b, z); } }
  for (let r = 0; r < NR - 1; r++) for (let s = 0; s < NS; s++) { const a = r * NS + s, b = r * NS + (s + 1) % NS, c = a + NS, d = b + NS; I.push(a, b, c, b, d, c); }
  const c0 = P.length / 3; P.push(0, 0, 0); for (let s = 0; s < NS; s++) I.push(c0, (s + 1) % NS, s);   /* lens face */
  const c1 = P.length / 3; P.push(0, 0, zs[NR - 1]); for (let s = 0; s < NS; s++) I.push(c1, (NR - 1) * NS + s, (NR - 1) * NS + (s + 1) % NS);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  let split = 0; while (split < NR && zs[split] < 2.9) split++;
  const nBody = (NR - 1) * NS * 6, nLens = (split - 1) * NS * 6;
  g.addGroup(0, nLens, 1); g.addGroup(nLens, nBody - nLens, 0); g.addGroup(nBody, NS * 3, 1); g.addGroup(nBody + NS * 3, NS * 3, 0);
  g.computeBoundingSphere(); g.userData.top = 90.5; void marker;
  return g;
}
function probeObject(len, wid, marker, stage, fade, face) {
  const body = new THREE.MeshPhysicalMaterial({ color: stage === 'paper' ? '#D9DDE3' : '#E2E5EA', roughness: 0.46, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4, transparent: !!fade });
  /* moulded head a touch greyer than the handle, one seam, a few grip lines; with fade, only the head is drawn solid and the
     handle fades out, as a picture would crop it */
  body.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPz;' + (face ? 'attribute float aPz;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvPz=' + (face ? 'aPz' : 'position.z') + ';');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPz;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{float nose=1.0-smoothstep(14.6,15.2,vPz);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.74,0.77,0.82),nose);float seam=1.0-smoothstep(0.05,0.3,abs(vPz-15.3));float gz=abs(fract(vPz/3.4)-0.5)*3.4;float grip=(1.0-smoothstep(0.16,0.4,gz))*step(33.0,vPz)*step(vPz,62.0);diffuseColor.rgb*=1.0-0.4*seam-0.13*grip;}')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + (fade ? 'gl_FragColor.a*=1.0-smoothstep(' + fade[0].toFixed(1) + ',' + fade[1].toFixed(1) + ',vPz);' : ''));
  };
  body.customProgramCacheKey = () => 'cw-probe' + (face ? 'c' : '') + (fade ? fade.join('-') : '');
  const lens = new THREE.MeshStandardMaterial({ color: '#4A4F58', roughness: 0.55, metalness: 0 });
  const o = new THREE.Group(), m = new THREE.Mesh(face ? probeGeometryCurved(len, wid, face) : probeGeometry(len, wid, marker), [body, lens]); o.add(m);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 89), new THREE.Vector3(0, 0.6, 104), new THREE.Vector3(0, 3, 118), new THREE.Vector3(0, 8, 130)]), 20, 2.4, 12, false), new THREE.MeshStandardMaterial({ color: '#C9CDD4', roughness: 0.6 }));
  if (!fade) o.add(cable); o.userData.mats = [body, lens, cable.material]; o.userData.cable = cable;
  if (marker) { const mk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 9), new THREE.MeshStandardMaterial({ color: '#2F7BD0', roughness: 0.5 })); mk.position.set((marker.end === 'u-' ? -1 : 1) * (len / 2 + 1.7), 0, 10 + (face ? face.end * 0.8 : 0)); o.add(mk); o.userData.mats.push(mk.material); }
  return o;
}
/* A plain block needle: steel shaft with a bevelled tip, clear hub with small wings, coloured cap. Local frame: z from the tip (0)
   to the hub. No depth marks unless asked for: nothing on the figure is a measurement. */
function needleObject(shaftLen, o = {}) {
  const r = o.r || 0.62, NS = 14, P = [], I = [], zr = [0, 1.6, 3.2, shaftLen];
  for (let k = 0; k < zr.length; k++) for (let s = 0; s < NS; s++) { const th = s / NS * Math.PI * 2, x = Math.cos(th) * r, y = Math.sin(th) * r; P.push(x, y, k === 0 ? zr[0] + (1 + y / r) * 1.35 : zr[k]); }
  for (let k = 0; k < zr.length - 1; k++) for (let s = 0; s < NS; s++) { const a = k * NS + s, b = k * NS + (s + 1) % NS, c = a + NS, d = b + NS; I.push(a, b, c, b, d, c); }
  const c0 = P.length / 3; P.push(0, 0, 1.35); for (let s = 0; s < NS; s++) I.push(c0, (s + 1) % NS, s);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setIndex(I); sg.computeVertexNormals();
  const U = { uIn: { value: 0 }, uMarks: { value: o.marks ? 1 : 0 }, uTint: { value: col(o.tint || '#8E97A6') } };
  const steel = new THREE.MeshStandardMaterial({ color: o.grey ? '#9AA1AC' : '#D5D9E0', roughness: 0.3, metalness: o.grey ? 0.2 : 0.75, transparent: !!o.grey, opacity: o.grey ? 0.8 : 1 });
  steel.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vNz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNz=position.z;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNz;uniform float uIn,uMarks;uniform vec3 uTint;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{float ins=1.0-smoothstep(uIn-0.4,uIn+0.4,vNz);diffuseColor.rgb=mix(diffuseColor.rgb,uTint,0.55*ins);float mk=uMarks*step(8.0,vNz)*(1.0-smoothstep(0.35,0.5,abs(fract(vNz/10.0)-0.5)*10.0-4.6+0.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.02),mk);}')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.6,1.0-smoothstep(uIn-0.4,uIn+0.4,vNz));'); };
  steel.customProgramCacheKey = () => 'cw-needle' + VER;
  const g = new THREE.Group(), shaft = new THREE.Mesh(sg, steel); g.add(shaft);
  /* where tissue hides the shaft it still shows through, pale: the needle can be followed through every layer */
  const ghost = new THREE.ShaderMaterial({ uniforms: { uIn: U.uIn, uOp: { value: o.grey ? 0.3 : 0.58 }, uCol: { value: col(o.grey ? '#AEB6C2' : '#EEF2F8') } }, transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth,
    vertexShader: 'varying float vNz;varying vec3 vN;void main(){vNz=position.z;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);mv.xyz*=1.0-0.45/max(length(mv.xyz),1.0);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform float uIn,uOp;uniform vec3 uCol;varying float vNz;varying vec3 vN;void main(){if(vNz>uIn+0.3)discard;float e=0.62+0.38*abs(normalize(vN).z);gl_FragColor=vec4(uCol*e,uOp);}' });
  const gm = new THREE.Mesh(sg, ghost); gm.renderOrder = 30; g.add(gm);
  const hubM = new THREE.MeshPhysicalMaterial({ color: o.grey ? '#B9C0CC' : '#EEF3F8', roughness: 0.18, metalness: 0, transparent: true, opacity: o.grey ? 0.5 : 0.72, clearcoat: 0.5, clearcoatRoughness: 0.2, depthWrite: true });
  const capM = new THREE.MeshStandardMaterial({ color: o.grey ? '#8A919C' : (o.cap || '#F6B92B'), roughness: 0.42 });
  const rot = m => { m.rotation.x = Math.PI / 2; return m; };
  const cone = rot(new THREE.Mesh(new THREE.CylinderGeometry(2.5, 1.25, 12, 20), hubM)); cone.position.z = shaftLen + 5.5;
  const collar = rot(new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 2.2, 20), hubM)); collar.position.z = shaftLen + 12.4;
  const wings = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.9, 4.6), hubM); wings.position.z = shaftLen + 8.2;
  const cap = rot(new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 6.5, 20), capM)); cap.position.z = shaftLen + 16.6;
  g.add(cone, collar, wings, cap); g.userData = { U, len: shaftLen, hubAt: shaftLen + 9, mats: [steel, hubM, capM, ghost], geos: [sg, cone.geometry, collar.geometry, wings.geometry, cap.geometry] };
  return g;
}
function tubeGeometry(lines, rad, segs = 8) {
  const P = [], I = [];
  for (const line of lines) {
    const n = line.length; if (n < 2) continue; const base = P.length / 3, T = new THREE.Vector3(), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      T.copy(line[Math.min(i + 1, n - 1)]).sub(line[Math.max(i - 1, 0)]).normalize(); if (Math.abs(T.dot(N)) > 0.95) N.set(1, 0, 0); B.crossVectors(T, N).normalize(); N.crossVectors(B, T).normalize();
      for (let j = 0; j < segs; j++) { const an = j / segs * Math.PI * 2, c = Math.cos(an) * rad, s = Math.sin(an) * rad; P.push(line[i].x + N.x * c + B.x * s, line[i].y + N.y * c + B.y * s, line[i].z + N.z * c + B.z * s); }
      if (i < n - 1) for (let j = 0; j < segs; j++) { const a = base + i * segs + j, b = base + i * segs + (j + 1) % segs, c = a + segs, d = b + segs; I.push(a, b, c, b, d, c); }
    }
    /* closed ends: a cut nerve shows its round face on the cut */
    for (const [i, flip] of [[0, false], [n - 1, true]]) { const c = P.length / 3; P.push(line[i].x, line[i].y, line[i].z); for (let j = 0; j < segs; j++) { const a = base + i * segs + j, b = base + i * segs + (j + 1) % segs; if (flip) I.push(c, a, b); else I.push(c, b, a); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
function dashLines(pts, dash = 2.4, gap = 1.6) {
  const out = []; let cur = [], s = 0, on = true;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = a.distanceTo(b); let u = 0;
    while (u < L - 1e-6) { const lim = on ? dash : gap, st = Math.min(lim - s, L - u); if (on && !cur.length) cur.push(a.clone().lerp(b, u / L)); u += st; s += st; if (on) cur.push(a.clone().lerp(b, u / L)); if (s >= lim - 1e-6) { if (on && cur.length > 1) out.push(cur); cur = []; s = 0; on = !on; } } }
  if (on && cur.length > 1) out.push(cur); return out;
}
/* keep the parts of a polyline that lie inside any of the rectangles [u0, u1, v0, v1] */
function clipLine(pts, rects, proud = 0) {
  const inside = p => rects.some(r => p.x >= r[0] && p.x <= r[1] && p.y >= r[2] && p.y <= r[3]), out = []; let run = [];
  const fine = []; for (let i = 0; i < pts.length - 1; i++) { const n = Math.max(1, Math.ceil(pts[i].distanceTo(pts[i + 1]) / 0.3)); for (let k = 0; k < n; k++) fine.push(pts[i].clone().lerp(pts[i + 1], k / n)); } fine.push(pts[pts.length - 1]);
  const close = () => { if (run.length > 1) { if (proud > 0) { const a = run[0].clone().sub(run[1]).normalize(), b = run[run.length - 1].clone().sub(run[run.length - 2]).normalize(); run.unshift(run[0].clone().addScaledVector(a, proud)); run.push(run[run.length - 1].clone().addScaledVector(b, proud)); } out.push(run); } run = []; };
  for (const p of fine) { if (inside(p)) run.push(p); else close(); } close(); return out;
}

/* ====================================================================================================================
   5. STYLES (the furniture follows assets/blockscene3d.js: dark stage, labels on leader lines)
   ==================================================================================================================== */
const CSS = `.cw3d{--cw-bg:#0B1020;--cw-ink:#E9EEF8;--cw-mute:#AEB9D0;--cw-dim:#8A96B0;--cw-line:rgba(255,255,255,.2);--cw-panel:rgba(255,255,255,.05);--cw-lab:rgba(8,14,30,.9);--cw-labink:#fff;--cw-leader:#DCE4F5;--cw-acc:#F6B92B;--cw-accink:#FFD27A;
background:var(--cw-bg);color:var(--cw-ink);border-radius:14px;overflow:hidden;font:14px/1.5 "Plus Jakarta Sans","Segoe UI",system-ui,-apple-system,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.45);max-width:100%}
.cw3d.cw3d-paper{--cw-bg:#FBFAF7;--cw-ink:#1B2233;--cw-mute:#4A5568;--cw-dim:#6B7588;--cw-line:rgba(20,30,60,.22);--cw-panel:rgba(20,30,60,.05);--cw-lab:rgba(255,255,255,.94);--cw-labink:#141B2D;--cw-leader:#2B3550;--cw-acc:#B97A00;--cw-accink:#8A5A00;box-shadow:0 6px 24px rgba(20,30,60,.16);border:1px solid rgba(20,30,60,.12)}
.cw3d *{box-sizing:border-box}
.cw3d [hidden]{display:none!important}
.cw3d-cap{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 14px 9px;border-bottom:1px solid var(--cw-line)}
.cw3d-t{font-size:16px;font-weight:800;color:var(--cw-labink);margin:0;line-height:1.25}
.cw3d-sub{flex:1 1 100%;font-size:12.5px;color:var(--cw-mute);margin:0}
.cw3d-tag{display:inline-block;font:700 10px/1 "DM Mono",ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.05em;padding:4px 7px;border-radius:999px;background:var(--cw-panel);color:var(--cw-ink);border:1px solid var(--cw-line);white-space:nowrap;vertical-align:middle}
.cw3d-tag.warn{background:#F4B63F;color:#2A1A00;border-color:#F4B63F}.cw3d-tag.ill{background:#8B6CF6;color:#fff;border-color:#8B6CF6}
.cw3d-stage{position:relative;height:clamp(430px,71vh,740px);background:radial-gradient(ellipse at 56% 46%,#1A2542,#0B1020 74%);touch-action:none;outline:none;overflow:hidden}
.cw3d-paper .cw3d-stage{background:radial-gradient(ellipse at 56% 46%,#FFFFFF,#F1EFEA 82%)}
.cw3d-stage:focus-visible{box-shadow:inset 0 0 0 2px var(--cw-acc)}
.cw3d-stage canvas.cw3d-gl{display:block;width:100%;height:100%;cursor:grab}.cw3d-stage canvas.cw3d-gl:active{cursor:grabbing}
.cw3d-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:3}
.cw3d-lines .zoom{stroke:var(--cw-leader);stroke-width:1;opacity:.75;fill:none}.cw3d-lines .wedge{fill:var(--cw-leader);opacity:.07}
.cw3d-lines .ld{stroke:var(--cw-leader);stroke-width:1.1;fill:none;opacity:.9}.cw3d-lines .dot{fill:var(--cw-leader)}.cw3d-lines .ld.on,.cw3d-lines .dot.on{stroke:var(--cw-acc);fill:var(--cw-acc)}.cw3d-lines .ld.on{fill:none;stroke-width:1.6}
.cw3d-still{position:absolute;left:12px;top:12px;width:min(27%,300px);margin:0;z-index:2;border:1.5px solid var(--cw-leader);border-radius:3px;background:#141C33;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.35)}
.cw3d-paper .cw3d-still{background:#fff;border-color:#1F2A4D;box-shadow:0 3px 12px rgba(20,30,60,.18)}
.cw3d-still{transition:width .55s ease,left .55s ease,top .55s ease,transform .55s ease}.cw3d-still.hl{width:min(60%,660px);left:50%;top:47%;transform:translate(-50%,-50%)}.cw3d-narrow .cw3d-still.hl{width:92%;left:50%;top:44%}
@media (prefers-reduced-motion:reduce){.cw3d-still{transition:none}}
.cw3d-still canvas,.cw3d-still img{display:block;width:100%;height:auto}
.cw3d-stillR:not(.cw3d-narrow) .cw3d-still:not(.hl){left:calc(100% - min(27%,300px) - 15px)}.cw3d-stillR:not(.cw3d-narrow) .cw3d-side{right:auto;left:10px;text-align:left}
.cw3d-still.hl i{border-color:var(--cw-acc);border-width:2px;box-shadow:0 0 0 2px rgba(0,0,0,.25)}
.cw3d-still i{position:absolute;border:1.5px solid var(--cw-leader);border-radius:1px;pointer-events:none}.cw3d-paper .cw3d-still i{border-color:#1F2A4D}
.cw3d-still svg.cw3d-mk{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}.cw3d-mk text{paint-order:stroke;stroke:rgba(14,20,38,.78);stroke-width:2.6px;stroke-linejoin:round}.cw3d-mk text.ed{font:700 8.5px/1 "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.12em;fill:#E3E9F5}.cw3d-mk text.pt{font:600 9.5px/1 "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.04em;fill:#FFFFFF}.cw3d-mk line{stroke:#FFFFFF;stroke-width:1;opacity:.9}.cw3d-mk circle{fill:#FFFFFF}
.cw3d-still figcaption{font-size:10.5px;line-height:1.3;color:var(--cw-mute);padding:4px 7px 5px;border-top:1px solid var(--cw-line)}
.cw3d-clear .cw3d-still{z-index:auto}.cw3d-clear .cw3d-still figcaption{position:relative;z-index:4;background:var(--cw-bg)}
.cw3d-labs{position:absolute;inset:0;pointer-events:none;z-index:4}
.cw3d-lab{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;font:700 12px/1.2 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;color:var(--cw-labink);background:var(--cw-lab);border:0;border-radius:5px;padding:4px 7px;white-space:normal;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.28)}
.cw3d-lab.l{border-right:3px solid var(--cw-leader)}.cw3d-lab.r{border-left:3px solid var(--cw-leader)}.cw3d-lab.t{border-bottom:3px solid var(--cw-leader)}.cw3d-lab.b{border-top:3px solid var(--cw-leader)}
.cw3d-lab.on{border-color:var(--cw-acc);box-shadow:0 0 0 1.5px var(--cw-acc),0 2px 8px rgba(0,0,0,.28)}
.cw3d-lab small{display:block;font:600 9.5px/1.2 "DM Mono",ui-monospace,monospace;color:var(--cw-accink);letter-spacing:.02em;margin-top:2px}
.cw3d-num{position:absolute;left:0;top:0;pointer-events:none;font:800 13px/1 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;color:#2A2010;text-shadow:0 0 3px #FFF6DC,0 0 3px #FFF6DC,0 0 2px #FFF6DC,0 0 2px #FFF6DC;white-space:nowrap}
.cw3d-comp{position:absolute;left:44px;bottom:10px;width:128px;height:128px;pointer-events:none;overflow:visible;z-index:2}
.cw3d-comp text{font:700 10px/1 "DM Mono",ui-monospace,monospace;fill:var(--cw-ink);text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:var(--cw-bg);stroke-width:3px;stroke-linejoin:round}
.cw3d-comp line{stroke:var(--cw-dim);stroke-width:1.4;stroke-linecap:round}.cw3d-comp .far{opacity:.45}
.cw3d-side{position:absolute;right:10px;top:8px;margin:0;font:700 10.5px/1.3 "DM Mono",ui-monospace,monospace;letter-spacing:.03em;color:var(--cw-accink);background:var(--cw-lab);padding:4px 8px;border-radius:6px;pointer-events:none;z-index:2;max-width:46%;text-align:right}
.cw3d-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;color:var(--cw-mute);font-size:13px;text-align:center;padding:20px;z-index:5}
.cw3d-sleep,.cw3d-poster{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:6;background:var(--cw-bg)}.cw3d-sleep[hidden]{display:none}
.cw3d-tour{margin:10px 12px 0;padding:9px 12px;border-radius:10px;background:rgba(246,185,43,.10);border:1px solid rgba(246,185,43,.4)}
.cw3d-trow{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.cw3d-tn{font:800 13px/1.2 inherit;color:var(--cw-accink);margin-right:4px;min-width:92px}
.cw3d-tcap{margin:6px 0 0;font-size:15px;line-height:1.4;color:var(--cw-labink);font-weight:600;min-height:2.8em}.cw3d-tcap small{display:block;font-size:11.5px;font-weight:500;color:var(--cw-mute);margin-top:2px}
.cw3d-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:9px 12px 0;margin:0}
.cw3d-bar>span{font:700 10.5px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--cw-dim);margin-right:2px;min-width:54px}
.cw3d button.cw3d-b{background:var(--cw-panel);color:var(--cw-ink);border:1px solid var(--cw-line);border-radius:999px;padding:6px 11px;font:600 12.5px/1.1 inherit;cursor:pointer;min-height:32px}
.cw3d button.cw3d-b[aria-pressed=true]{background:var(--cw-labink);color:var(--cw-bg);border-color:var(--cw-labink)}
.cw3d button.cw3d-b.go{background:#F6B92B;color:#1D1400;border-color:#F6B92B;font-weight:800}
.cw3d button.cw3d-b:disabled{opacity:.4;cursor:default}
.cw3d button.cw3d-chip{display:inline-flex;align-items:center;gap:6px}.cw3d button.cw3d-chip i{width:11px;height:11px;border-radius:50%;flex:0 0 auto;border:1px solid rgba(128,128,128,.5)}
.cw3d button.cw3d-chip em{font:600 9.5px/1 "DM Mono",ui-monospace,monospace;font-style:normal;text-transform:uppercase;letter-spacing:.04em;opacity:.7}
.cw3d button.cw3d-chip[data-s=ghost]{border-style:dashed}.cw3d button.cw3d-chip[data-s=ghost] i{opacity:.4}.cw3d button.cw3d-chip[data-s=hidden]{opacity:.55;text-decoration:line-through}.cw3d button.cw3d-chip[data-s=hidden] i{background:transparent!important}
.cw3d button:focus-visible,.cw3d summary:focus-visible,.cw3d input:focus-visible{outline:2px solid var(--cw-acc);outline-offset:2px}
.cw3d-rng{flex:1 1 180px;min-width:120px;max-width:420px;accent-color:#F6B92B;height:28px}
.cw3d-ncap{flex:1 1 100%;margin:2px 0 0;font-size:13.5px;line-height:1.4;color:var(--cw-labink);font-weight:600;min-height:1.4em}.cw3d-ncap small{font-weight:500;color:var(--cw-mute);font-size:11.5px}
.cw3d-capn{margin:12px 14px 0;font-size:12.5px;line-height:1.45;color:var(--cw-ink)}.cw3d-capn b{color:var(--cw-accink)}
.cw3d-credit{margin:4px 14px 0;font-size:11px;color:var(--cw-dim)}
.cw3d-key{list-style:none;margin:10px 12px 0;padding:8px 10px;border-radius:10px;background:var(--cw-panel);display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:4px 14px;font-size:12px;color:var(--cw-ink)}
.cw3d-key li{display:flex;align-items:flex-start;gap:7px;line-height:1.35}.cw3d-key li.h{grid-column:1/-1;font:700 10.5px/1.2 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--cw-dim);margin-top:2px}
.cw3d-key li.n{grid-column:1/-1;color:var(--cw-mute)}
.cw3d-key button{all:unset;cursor:pointer;display:flex;align-items:flex-start;gap:7px}.cw3d-key button:hover span,.cw3d-key button[aria-pressed=true] span{text-decoration:underline}
.cw3d-key i{width:12px;height:12px;border-radius:3px;flex:0 0 auto;margin-top:2px;border:1px solid rgba(128,128,128,.45)}.cw3d-key i.dr{background-image:repeating-linear-gradient(45deg,rgba(0,0,0,.28) 0 2px,transparent 2px 4px)}.cw3d-key i.da{background:none!important;border:0;border-top:2px dashed currentColor;height:0;margin-top:7px;border-radius:0}
.cw3d-key em{font-style:normal;color:var(--cw-dim);font-size:11px}
.cw3d-src{margin:10px 12px 12px;font-size:12px;color:var(--cw-mute)}.cw3d-src summary{cursor:pointer;color:var(--cw-ink);font-weight:700}.cw3d-src ul{margin:6px 0;padding-left:18px}.cw3d-src li{margin:3px 0}.cw3d-src h4{margin:9px 0 2px;font-size:12px;color:var(--cw-labink)}
.cw3d-narrow .cw3d-stage{height:clamp(480px,86vh,640px)}.cw3d-narrow .cw3d-still{left:8px;top:8px;width:46%}.cw3d-narrow .cw3d-still figcaption{display:none}
.cw3d-narrow .cw3d-lab{font-size:10.5px;padding:3px 5px;white-space:normal;max-width:104px;text-align:center}.cw3d-narrow .cw3d-lab small{font-size:8.5px}
.cw3d-narrow .cw3d-comp{width:96px;height:96px;left:auto;right:8px;top:30px;bottom:auto}.cw3d-narrow .cw3d-comp text{font-size:9px}.cw3d-narrow .cw3d-side{font-size:9.5px;max-width:50%}
.cw3d-narrow .cw3d-num{font-size:11px}.cw3d-narrow .cw3d-tcap{font-size:14px}.cw3d-narrow .cw3d-t{font-size:15px}.cw3d-narrow .cw3d-bar>span{min-width:0;flex:1 1 100%}
@media (prefers-reduced-motion:reduce){.cw3d *{transition:none!important;animation:none!important}}`;
function injectCSS() { if (document.getElementById('cw3d-css')) return; const s = document.createElement('style'); s.id = 'cw3d-css'; s.textContent = CSS; document.head.appendChild(s); }
const SWATCH = { skin: '#E3B9A0', fat: '#EDC956', fascia: '#E8D9C4', muscle: '#B4574C', vertebra: '#ECEAE4', rib: '#ECEAE4', bone: '#ECEAE4', disc: '#B9CBDD', cartilage: '#E4E6E6', lung: '#D9A39C', pleura: '#D5DBE6', peritoneum: '#D5DBE6', ligament: '#E2DAC6', sheet: '#E2DAC6', cord: '#EFE2B6', nerve: '#E9D27A', deposit: '#4F9FE0' };

/* ====================================================================================================================
   6. THE BLOCK: every record of the manifest becomes one mesh; nothing here names a block
   ==================================================================================================================== */
const PATHCOL = { artery: '#B23A33', vein: '#3A5FB2' };   /* vessel paths: the colours of the drawn vessel tubes */
const KINDWORD = { ligament: 'Ligaments', sheet: 'Fascia sheets', nerve: 'Nerves', artery: 'Arteries', vein: 'Veins', vessel: 'Vessels' };
function tissueOf(rec, list) {
  if (list === 'deposits') return 'deposit';
  const k = rec.kind, f = rec.cut_fill;
  if (rec.sheet) return 'sheet';
  if (k === 'skin' || k === 'fat' || k === 'cord') return k;
  if (k === 'pleura' || k === 'peritoneum' || k === 'serosa') return 'serosa';
  if (f === 'muscle' || k === 'muscle') return 'muscle';
  if (f === 'marrow' || k === 'bone' || k === 'vertebra' || k === 'rib') return 'bone';
  if (f === 'disc' || f === 'cartilage' || k === 'disc' || k === 'cartilage') return 'disc';
  if (f === 'lung' || k === 'lung') return 'lung';
  return list === 'zones' ? 'loose' : 'sheet';
}
const tone = (hex, k) => { const c = col(hex), w = k > 0 ? 1 : 0; return c.lerp(new THREE.Color(w, w, w), Math.abs(k)); };
function materialsFor(R, G, L) {
  const rec = R.rec, soft = Object.assign(R.soft ? { CW_PART: 1 } : {}, R.ind ? { CW_IND: 1 } : {}, R.strip ? { CW_STRIP: 1 } : {}), uni = Object.assign({ uLit: R.uLit, uFade: R.uFade }, R.strip ? { uStrip: R.strip.u } : {}), sh = R.shown, base = { seed: rec.id, uni, shown: sh };
  const T = (kind, o) => tissue(kind, G, L, Object.assign({}, base, o, { defs: Object.assign({}, soft, o.defs || {}) }));
  switch (R.T) {
    case 'skin': { const top = T('SKINTOP', { c: ['#E3B9A0', '#DDA391'] }), cut = T('SKINCUT', { c: ['#D8A48E', '#E39A90', '#F0C4B2'], defs: { CW_ZONE: 1 } }); return [top, cut, cut]; }
    case 'fat': { const m = T('FAT', { c: ['#F6E3A0', '#F1D27E', '#DDB45E', '#FBF3DC'], cell: 3.1, coat: 0, coatRough: 0.4 }); return [m, m, m]; }
    case 'loose': { const s = T('LOOSESURF', { c: ['#DCCDBF', 0, 0, '#E6DED2'] }), cut = T('LOOSE', { c: ['#DCCBBD', '#CDB9AA', '#F3EDE5', '#A39E96'], cell: 2.0, rim: 0.34, defs: { CW_ZONE: 1 } }); return [s, cut, s]; }
    case 'serosa': { const m = T('SEROSA', { c: ['#D9DEE8', '#C7D0DF'], coat: 0.85, coatRough: 0.12 }); return [m, m, m]; }
    case 'muscle': { const c = rec.colour || '#B4574C', has = !!R.m.pi, sv = seedVec(rec.id).x;   /* bundle size differs a little from muscle to muscle */
      const cut = T('MUSCUT', { c: [tone(c, 0.03), tone(c, -0.12), '#E9C6BA', '#DCD2BE', '#EFE8DE'], cell: 0.95 + 0.45 * (sv - Math.floor(sv)), rim: 0.2, defs: Object.assign({ CW_FACE: 1 }, has ? { CW_MUS: 1 } : { CW_MUS: 1, CW_NEUTRAL: 1 }) });
      const out = muscleOuter(rec, G, L, R); return [out, cut, out]; }
    case 'bone': { const out = T('BONEOUT', { c: ['#ECEAE4'] }), cut = T('BONECUT', { c: Array.isArray(rec.cut_colours) && rec.cut_colours.length === 4 ? rec.cut_colours : ['#EEEBE4', '#E6D9CB', '#8A2E2B', '#B04A42'], defs: { CW_FACE: 1 } }); return [out, cut, out]; }
    case 'disc': if (rec.kind === 'cartilage' || rec.cut_fill === 'cartilage') { const out = T('CARTOUT', { c: ['#E6E8E8', '#D9DDDF'], coat: 0.45, coatRough: 0.25 }), cut = T('CARTCUT', { c: ['#E9EBEA', '#DDE1E2', '#CDD2D4'], defs: { CW_FACE: 1 }, coat: 0.35, coatRough: 0.25 }); return [out, cut, out]; }   /* costal and other hyaline cartilage: pale grey-white, no disc rings */
      { const out = T('DISCOUT', { c: ['#C4D3E2', '#AFC3D8'], coat: 0.6, coatRough: 0.2 }), cut = T('DISCCUT', { c: ['#CBD8E6', '#AFC3D8', '#EDF1F6'], defs: { CW_FACE: 1 }, coat: 0.5, coatRough: 0.2 }); return [out, cut, out]; }
    case 'lung': { const out = T('LUNGOUT', { c: ['#D9A39C', '#CF948E'], coat: 0.5, coatRough: 0.2 }), cut = T('LUNGCUT', { c: ['#D89F99', '#C4827E', '#EAD3CF'], defs: { CW_FACE: 1 } }); return [out, cut, out]; }
    case 'cord': { const out = T('CORDOUT', { c: ['#EFE2B6'] }), cut = T('CORDCUT', { c: ['#F3EBD0', '#C9B3A2', '#8F6F5E'], defs: { CW_CORD: 1 } }); return [out, cut, out]; }
    case 'deposit': { const c = ['#3588D4', '#63ADE8', '#C3E4FA'], u2 = Object.assign({ uGrow: R.uGrow, uDepC: R.uDepC }, uni);
      const body = tissue('DEP', G, L, { c, seed: rec.id, uni: u2, shown: sh, transparent: true, side: THREE.DoubleSide, defs: Object.assign({ CW_DEP: 1, CW_NOBEVEL: 1 }, rec.even === 'early' ? { CW_EVEN: 1, CW_EVEN_EARLY: 1 } : rec.even ? { CW_EVEN: 1 } : null, rec.lifted_by_later === true ? { CW_PART: 1 } : null) });
      const cut = tissue('DEP', G, L, { c, seed: rec.id, uni: u2, shown: sh, transparent: true, defs: Object.assign({ CW_DEP: 1, CW_CUTFACE: 1, CW_NOBEVEL: 1 }, rec.even === 'early' ? { CW_EVEN: 1, CW_EVEN_EARLY: 1 } : rec.even ? { CW_EVEN: 1 } : null, rec.lifted_by_later === true ? { CW_PART: 1 } : null) }); return [body, cut, body]; }   /* deposit.even: a pool in a closed compartment is shown in one even colour once it has filled; 'early': from the start of the spread */
    default: { const m = T('SHEET', { c: [rec.colour || '#E2DAC6', '#D4CAB2'], side: THREE.DoubleSide, defs: { CW_NOBEVEL: 1 } }); return [m, m, m]; }
  }
}
/* how far a real cut face is brought forward of its plane (mm), so that where two source meshes overlap in a cut face the
   deeper one is drawn over the more superficial one, bone over all (spec R4(c)). Drawn layers sit 0.01 mm behind the plane. */
const cutPriority = R => R.list !== 'pieces' ? (R.T === 'deposit' ? 0.034 : 0) : R.T === 'bone' ? 0.030 : R.T === 'disc' ? 0.028 : R.T === 'lung' ? 0.026 : R.T === 'muscle' ? 0.004 * clamp(R.rec.layer || 1, 1, 6) : 0;
function buildBlock(C) {
  const { man, buf, G } = C, faces = man.box.faces || {}, deps = man.deposits || [], bu = man.box.u, bv = man.box.v;
  C.fields = deps.map(d => d.field ? fieldOf(buf, d) : null);
  const never = new Set(); for (const d of deps) for (const g of (d.parting && d.parting.never_move_groups) || []) never.add(g);
  const recs = [], regions = [];
  for (const [list, arr] of [['pieces', man.pieces || []], ['zones', man.zones || []], ['extras', man.extras || []], ['deposits', deps]]) for (const rec of arr) {
    if (!rec.mesh || !rec.mesh.vertices) continue;
    const m = decodeMesh(buf, rec.mesh), n = m.pos.length / 3, R = { rec, list, m, n, id: rec.id, T: tissueOf(rec, list), uLit: { value: 0 }, uFade: { value: 1 }, vis: true, shown: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4()) };
    if (C.fit && C.fit.disp && list !== 'deposits' && R.T !== 'bone') fitMesh(C, m);
    R.gid = list === 'deposits' ? 'deposit' : (rec.group || rec.cut_group || 'other');
    R.soft = list === 'zones' || (list === 'pieces' && !never.has(rec.group) && !never.has(rec.cut_group));
    const pos = m.pos, ext = new Float32Array(n * 4), fa = new Float32Array(n * 2), lay = R.list === 'zones' ? new Float32Array(n * 2) : null, pr = cutPriority(R), wantAtlas = list === 'pieces' && (R.T === 'muscle' || R.T === 'bone' || R.T === 'disc' || R.T === 'lung');
    for (const gr of m.groups) {
      const p = (rec.parts || [])[gr.part] || {}, e = [p.u ? p.u[0] : bu[0], p.u ? p.u[1] : bu[1], p.v ? p.v[0] : bv[0], p.v ? p.v[1] : bv[1]];
      const vs = new Set(); for (let i = gr.start; i < gr.start + gr.count; i++) vs.add(m.idx[i]);
      const F = gr.surf === 'cut' ? faces[gr.face] : null; gr.F = F; let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (const v of vs) {
        ext.set(e, v * 4);
        if (F) {
          const x = pos[v * 3] - F.origin[0], y = pos[v * 3 + 1] - F.origin[1], z = pos[v * 3 + 2] - F.origin[2], a = x * F.a[0] + y * F.a[1] + z * F.a[2], b = x * F.b[0] + y * F.b[1] + z * F.b[2];
          fa[v * 2] = a; fa[v * 2 + 1] = b; if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b;
        }
      }
      gr.box = [a0, b0, a1, b1];
      if (lay && (gr.surf === 'cut' || gr.surf === 'edge')) {   /* walls of a drawn layer: depth below its top, and its thickness, per column */
        const colm = new Map();
        for (const v of vs) { const k = Math.round(pos[v * 3] * 50) + ':' + Math.round(pos[v * 3 + 1] * 50), w = pos[v * 3 + 2], c = colm.get(k); if (!c) colm.set(k, [w, w]); else { if (w < c[0]) c[0] = w; if (w > c[1]) c[1] = w; } }
        for (const v of vs) { const c = colm.get(Math.round(pos[v * 3] * 50) + ':' + Math.round(pos[v * 3 + 1] * 50)), th = c[1] - c[0]; lay[v * 2] = th > 1e-4 ? (c[1] - pos[v * 3 + 2]) / th : 0; lay[v * 2 + 1] = th; }
      }
      if (F && wantAtlas && gr.count >= 3) {   /* true outline of this cut = the edges used by one triangle only */
        const em = new Map(), key = v => Math.round(fa[v * 2] * 400) + ',' + Math.round(fa[v * 2 + 1] * 400);
        for (let i = gr.start; i < gr.start + gr.count; i += 3) for (let k = 0; k < 3; k++) {
          const a = m.idx[i + k], b = m.idx[i + (k + 1) % 3], ka = key(a), kb = key(b); if (ka === kb) continue; const kk = ka < kb ? ka + '|' + kb : kb + '|' + ka; em.set(kk, em.has(kk) ? null : [a, b]);
        }
        const E = []; for (const ab of em.values()) if (ab) E.push(fa[ab[0] * 2], fa[ab[0] * 2 + 1], fa[ab[1] * 2], fa[ab[1] * 2 + 1]);
        if (E.length) { gr.reg = { a0, b0, a1, b1, edges: new Float32Array(E) }; regions.push(gr.reg); }
      }
      if (F && pr) for (const v of vs) { pos[v * 3] += F.normal[0] * pr; pos[v * 3 + 1] += F.normal[1] * pr; pos[v * 3 + 2] += F.normal[2] * pr; }
      gr.vs = vs;
    }
    const g = new THREE.BufferGeometry(); R.geo = g;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(m.idx, 1));
    if (m.nrm) {   /* a vertex that belongs to cut faces only takes the plane's normal: the stored normals belong to the outer surface */
      const outer = new Set(); for (const gr of m.groups) if (!gr.F) for (const v of gr.vs) outer.add(v);
      for (const gr of m.groups) if (gr.F) for (const v of gr.vs) if (!outer.has(v)) { m.nrm[v * 3] = gr.F.normal[0]; m.nrm[v * 3 + 1] = gr.F.normal[1]; m.nrm[v * 3 + 2] = gr.F.normal[2]; }
      g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
    } else g.computeVertexNormals();
    g.setAttribute('aExt', new THREE.BufferAttribute(ext, 4)); if (lay) g.setAttribute('aLay', new THREE.BufferAttribute(lay, 2));
    R.fa = fa;
    if (R.T === 'muscle' && m.pi) { g.setAttribute('aPi', new THREE.BufferAttribute(m.pi, 3)); g.setAttribute('aTen', new THREE.BufferAttribute(m.ten, 1, true)); g.setAttribute('aLc', new THREE.BufferAttribute(m.lc, 1, true)); g.setAttribute('aFib', new THREE.BufferAttribute(m.fib, 3, true)); }
    const own = R.T === 'deposit' && rec.lifted_by_later === true ? deps.indexOf(rec) : -1;   /* deposit.lifted_by_later: a pool moves with the tissue round it when a later deposit opens its own pocket */
    if ((R.soft || own >= 0) && deps.length) {
      const pa = new Float32Array(n * 3), dn = new Float32Array(n * 3).fill(9); let any = false;
      deps.slice(0, 3).forEach((d, k) => { const F = C.fields[k]; if (!F || (own >= 0 && k <= own)) return; const cu = d.centre_uv[0], cv = d.centre_uv[1];
        for (let v = 0; v < n; v++) { const u = pos[v * 3], vv = pos[v * 3 + 1], s = partShift(F, d, u, vv, pos[v * 3 + 2]); if (s) { pa[v * 3 + k] = s; any = true; } dn[v * 3 + k] = Math.hypot((u - cu) / d.radius_u, (vv - cv) / d.radius_v); } });
      g.setAttribute('aPart', new THREE.BufferAttribute(pa, 3)); g.setAttribute('aPartDn', new THREE.BufferAttribute(dn, 3)); R.parts = any;
    }
    if (R.T === 'cord') { const cn = new Float32Array(n * 2); for (const gr of m.groups) if (gr.F) { const [a0, b0, a1, b1] = gr.box, ca = (a0 + a1) / 2, cb = (b0 + b1) / 2, ha = Math.max(1e-3, (a1 - a0) / 2), hb = Math.max(1e-3, (b1 - b0) / 2); for (const v of gr.vs) { cn[v * 2] = (fa[v * 2] - ca) / ha; cn[v * 2 + 1] = (fa[v * 2 + 1] - cb) / hb; } } g.setAttribute('aCn', new THREE.BufferAttribute(cn, 2)); }
    if (R.T === 'deposit') { g.setAttribute('aRest', new THREE.BufferAttribute(m.rest, 1)); R.uGrow = { value: 0 }; R.uDepC = { value: new THREE.Vector4(rec.centre_uv[0], rec.centre_uv[1], 1 / rec.radius_u, 1 / rec.radius_v) }; R.dep = deps.indexOf(rec); }
    if (C.fit && C.fit.strip) fitStrip(C, R);
    recs.push(R);
  }
  /* distance atlas of the real cut faces */
  if (regions.length) {
    const A = buildAtlas(regions, G.narrow ? 2048 : Math.min(4096, G.maxTex)); G.atlas = A; G.shared.uAtlas.value = A.tex;
    for (const R of recs) { let at = null;
      for (const gr of R.m.groups) if (gr.reg) { at = at || new Float32Array(R.n * 2); const r = gr.reg; for (const v of gr.vs) { at[v * 2] = ((R.fa[v * 2] - r.a0) * r.s + r.pad + r.x) / A.W; at[v * 2 + 1] = ((R.fa[v * 2 + 1] - r.b0) * r.s + r.pad + r.y) / A.H; } }
      if (at || R.T === 'muscle' || R.T === 'bone' || R.T === 'disc' || R.T === 'lung') { R.geo.setAttribute('aFa', new THREE.BufferAttribute(R.fa, 2)); R.geo.setAttribute('aAt', new THREE.BufferAttribute(at || new Float32Array(R.n * 2), 2)); }
    }
  }
  /* needle indentation: which parts move, finer triangles round the needles, the hold near what never moves (before the materials are made) */
  indentBuild(C, recs);
  /* layers: the stack first (layer_order), then every other group that holds something */
  const gname = new Map((man.groups || []).map(g => [g.id, g])), order = (man.layer_order || []).concat((man.groups || []).map(g => g.id)), layers = [], byId = new Map();
  for (const id of order) {
    if (byId.has(id) || id === 'deposit') continue; const mine = recs.filter(R => R.gid === id); if (!mine.length) continue;
    const g = gname.get(id) || { id, name: id }, labs = [...new Set(mine.filter(R => R.rec.show === 'label' && R.rec.label).map(R => bare(R.rec.label)))], kinds = [...new Set(mine.map(R => R.rec.kind))];
    let name = g.label || (labs.length === 1 ? labs[0] : null) || (kinds.length === 1 && KINDWORD[kinds[0]]) || bare(g.name); if (name.length > 32 && name.includes(' with ')) name = name.split(' with ')[0] + ' (group)';
    const L = { id, name, full: bare(g.name), recs: mine, state: 'solid', want: 1, real: mine.some(R => R.list === 'pieces'), drawn: mine.some(R => R.list !== 'pieces'), swatch: SWATCH[mine[0].rec.kind] || mine[0].rec.colour || SWATCH[mine[0].T] || '#C9CDD4',
      u: { uGhost: { value: 0 }, uGhostOp: { value: 0.16 }, uDim: { value: 0 }, uGhostCol: { value: col(C.paper ? '#5C6A85' : '#BFD0EE') } } };
    layers.push(L); byId.set(id, L);
  }
  const depL = { id: 'deposit', name: 'Local anaesthetic', recs: recs.filter(R => R.gid === 'deposit'), state: 'solid', u: { uGhost: { value: 0 }, uGhostOp: { value: 0.2 }, uDim: { value: 0 }, uGhostCol: { value: col('#9CCBF2') } } };
  for (const R of recs) {
    const L = R.gid === 'deposit' ? depL : byId.get(R.gid); R.L = L; R.mats = materialsFor(R, G, L);
    R.mesh = new THREE.Mesh(R.geo, R.mats); R.mesh.frustumCulled = false; R.mesh.userData.R = R; R.mesh.renderOrder = R.T === 'deposit' ? 5 : 0; C.block.add(R.mesh);
  }
  C.recs = recs; C.layers = layers; C.layerById = byId; C.depLayer = depL; C.recById = new Map(recs.map(R => [R.id, R]));
}
/* preset rule of FORMAT.md: a part is shown when its extent lies inside one of the regions of its cut group */
function applyPreset(C, name) {
  const man = C.man, preset = man.presets[name]; if (!preset) return false; C.preset = name; const bu = man.box.u, bv = man.box.v;
  for (const R of C.recs) {
    const g = R.geo, rec = R.rec; g.clearGroups(); let any = false, ls = -1, lc = 0, lm = -1;
    const flush = () => { if (lc) g.addGroup(ls, lc, lm); lc = 0; };
    for (const gr of R.m.groups) {
      gr.on = partShown(preset, rec.cut_group, (rec.parts || [])[gr.part] || { u: bu, v: bv }); if (!gr.on) continue; any = true;
      const mi = gr.surf === 'cut' || gr.surf === 'edge' ? 1 : gr.surf === 'bottom' ? 2 : 0;
      if (lc && mi === lm && ls + lc === gr.start) lc += gr.count; else { flush(); ls = gr.start; lc = gr.count; lm = mi; }
    }
    flush(); R.any = any; if (R.strip) R.strip.u.value = partShown(preset, rec.cut_group, R.strip.front) ? 0 : 1;
    const rects = shownRects(preset, rec.cut_group).slice(0, 6); rects.forEach((r, i) => R.shown[i].set(Math.max(r[0], bu[0]), Math.min(r[1], bu[1]), Math.max(r[2], bv[0]), Math.min(r[3], bv[1])));
    for (const m of new Set(R.mats)) if (m.userData.U && m.userData.U.uShownN) m.userData.U.uShownN.value = rects.length;
  }
  return true;
}
/* which side of the scan plane the reader looks from, and the box that is left standing, for one preset */
function presetShape(C, name) {
  const man = C.man, preset = man.presets[name], scan = (man.box.cuts || []).find(c => c.id === 'scan') || { axis: 'v', at: 0 }, ax = scan.axis === 'u' ? 'u' : 'v';
  let lo = 1e9, hi = -1e9, ulo = 1e9, uhi = -1e9; const o = ax === 'u' ? 'v' : 'u';
  for (const R of C.recs) if (R.list === 'pieces' || R.list === 'zones') for (const gr of R.m.groups) { const p = (R.rec.parts || [])[gr.part]; if (!p || !partShown(preset, R.rec.cut_group, p)) continue; lo = Math.min(lo, p[ax][0]); hi = Math.max(hi, p[ax][1]); ulo = Math.min(ulo, p[o][0]); uhi = Math.max(uhi, p[o][1]); }
  const main = (preset.show['*'] || Object.values(preset.show)[Object.keys(preset.show).length >> 1] || [{}])[0] || {}, r = main[ax];
  const side = r && r[0] === scan.at ? -1 : r && r[1] === scan.at ? 1 : 0;   /* -1: the tissue on the + side is kept, the reader looks from the - side */
  return { axis: ax, at: scan.at, side, ext: { [ax]: [lo, hi], [o]: [ulo, uhi] } };
}

/* ====================================================================================================================
   7. PROBE, NEEDLES, DEPOSITS, NERVE PATHS
   ==================================================================================================================== */
function buildProps(C) {
  const { man, G } = C, P = man.probe;
  if (P) {
    const o = probeObject(P.length_mm, P.width_mm, P.marker, C.paper ? 'paper' : 'dark', null, C.face), x = V3(P.long_axis).normalize(), z = V3(P.normal).normalize(), y = new THREE.Vector3().crossVectors(z, x).normalize();
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); o.position.copy(V3(P.centre)).addScaledVector(z, -0.35); C.block.add(o); C.probe = o;
    const cm = o.userData.cable.material; cm.transparent = true; cm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCz=position.z;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCz;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=1.0-smoothstep(104.0,128.0,vCz);'); }; cm.customProgramCacheKey = () => 'cw-cable';
    G.shared.uProbe.value.set(P.centre[0], P.centre[1], P.length_mm / 2, P.width_mm / 2);
    /* the beam: a faint sheet in the scan plane under the lens */
    const wb = man.box.w[0], bg = new THREE.PlaneGeometry(1, 1), bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uCol: { value: col(C.paper ? '#2E6FB8' : '#BFE0FF') }, uOp: { value: C.paper ? 0.10 : 0.13 } },
      vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'uniform vec3 uCol;uniform float uOp;varying vec2 vU;void main(){float e=smoothstep(0.0,0.035,vU.x)*smoothstep(0.0,0.035,1.0-vU.x);float edge=1.0-smoothstep(0.0,0.02,min(vU.x,1.0-vU.x));float d=mix(0.45,1.0,vU.y);gl_FragColor=vec4(uCol,uOp*(0.5*e*d+0.9*edge*d)*smoothstep(0.0,0.06,vU.y));}' });
    const depth = P.centre[2] - wb, own = C.face || (P.beam_edge && P.beam_edge !== 'line'), beam = new THREE.Mesh(own ? beamOptional(C, P, depth, bm) : bg, bm), side = C.shape.side || -1;
    if (!own) beam.scale.set(P.length_mm, depth, 1); beam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z, new THREE.Vector3().crossVectors(x, z)));
    beam.position.copy(V3(P.centre)).addScaledVector(z, own ? 0 : -depth / 2).addScaledVector(y, side * 0.07); beam.renderOrder = 6; C.block.add(beam); C.beam = beam;
    C.placeBeam = () => { beam.position.copy(V3(P.centre)).addScaledVector(z, own ? 0 : -depth / 2).addScaledVector(y, (C.shape.side || -1) * 0.07); };
  }
  /* needles: only those whose own checks pass */
  /* a needle taken on to another stop ("continues"), deeper or drawn back, is one needle: it has one length, that of its deepest stop */
  const oneNeedle = (man, n) => { const L = man.needles || [], S = new Set([n.id]); for (let k = 0; k < L.length; k++) for (const q of L) if (q.continues && (S.has(q.id) || S.has(q.continues))) { S.add(q.id); S.add(q.continues); } return Math.max(...[n].concat(L.filter(q => S.has(q.id))).map(q => V3(q.entry).distanceTo(V3(q.tip)))); };
  C.needles = []; const wAx = P ? V3(P.normal).normalize() : new THREE.Vector3(0, 0, 1);
  const place = (N, t) => { N.t = t; N.obj.position.copy(N.entry).lerp(N.tip, t); N.obj.userData.U.uIn.value = N.len * t; };
  const make = (n, tip, o) => {
    const entry = V3(n.entry), dir = entry.clone().sub(tip).normalize(), len = entry.distanceTo(tip), shaft = oneNeedle(man, n), obj = needleObject(shaft + 15, Object.assign({ marks: C.opts.needleMarks }, o));
    let x = new THREE.Vector3().crossVectors(wAx, dir); if (x.lengthSq() < 1e-6) x.set(0, 1, 0); x.normalize(); const y = new THREE.Vector3().crossVectors(dir, x);
    obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, dir)); C.block.add(obj); obj.visible = false;
    return { n, id: n.id, label: n.label, entry, tip, dir, len, shaft, obj, t: 0, on: false, place };   /* shaft: the drawn length from the skin to the deepest stop, which places the hub */
  };
  C.skipped = [];
  for (const n of man.needles || []) {
    if (n.checks && n.checks.passes === false) { C.skipped.push(n); continue; }
    const N = make(n, V3(n.tip), +n.shaft_radius_mm > 0 ? { r: +n.shaft_radius_mm } : {}); N.stops = (n.passes_through || []).map(p => ({ id: p.id, label: p.label || p.name, show: p.show, from: p.from_mm / N.len, to: Math.min(1, p.to_mm / N.len), real: !!p.real, group: p.group })); place(N, 0); C.needles.push(N);
    N.deps = (man.deposits || []).map((d, k) => (d.needle === n.id ? k : -1)).filter(k => k >= 0);
  }
  /* nerve and vessel paths of the source: solid where they pass their tests, dashed where NORA2 constructed them, else left out */
  C.paths = []; const ptsOf = p => { const f = new Float32Array(C.buf.slice(p.offset, p.offset + p.points * 16)), a = []; for (let i = 0; i < p.points; i++) a.push({ p: new THREE.Vector3(f[i * 4], f[i * 4 + 1], f[i * 4 + 2] + (C.fit && C.fit.disp ? C.fit.disp(f[i * 4], f[i * 4 + 1], f[i * 4 + 2]) : 0)), r: f[i * 4 + 3] }); return a; };
  for (const p of man.paths || []) {
    const how = /^solid/.test(p.draw || '') ? 'solid' : /^dashed/.test(p.draw || '') ? 'dashed' : null; if (!how || !p.points) continue;
    const a = ptsOf(p), rad = clamp(a.reduce((s, q) => s + q.r, 0) / a.length || 0.6, 0.45, 1.1);
    const mat = new THREE.MeshStandardMaterial({ color: PATHCOL[p.kind] || (how === 'dashed' ? '#DCC56A' : '#E9D27A'), roughness: 0.5, metalness: 0, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); C.block.add(mesh); C.paths.push({ p, how, pts: a.map(q => q.p), rad, mesh, mat, kind: p.kind || 'nerve' });
  }
  if (C.paths.length) { const kinds = [...new Set(C.paths.map(q => q.kind))]; for (const k of kinds) { const L = { id: 'path:' + k, name: KINDWORD[k] || cap1(k), full: KINDWORD[k] || cap1(k), recs: [], paths: C.paths.filter(q => q.kind === k), state: 'solid', want: 1, real: C.paths.some(q => q.kind === k && q.how === 'solid'), drawn: C.paths.some(q => q.kind === k && q.how === 'dashed'), swatch: PATHCOL[k] || SWATCH[k] || '#E9D27A', u: {} }; C.layers.push(L); C.layerById.set(L.id, L); } }
}
/* paths are cut to the footprint of everything standing in this preset (any cut group), so that nothing floats far from the
   block, and a nerve stays in view where only the bone is left; each run stays a little proud of the cut, so a cut nerve
   shows as a round pale-yellow face on the cut surface instead of vanishing into it */
function clipPaths(C) {
  const preset = C.man.presets[C.preset], rects = []; for (const k of Object.keys(preset.show)) rects.push(...shownRects(preset, k));
  for (const q of C.paths) {
    const runs = clipLine(q.pts, rects, 0.6), lines = q.how === 'dashed' ? runs.flatMap(r => dashLines(r)) : runs;
    q.mesh.geometry.dispose(); q.mesh.geometry = lines.length ? tubeGeometry(lines, q.rad) : new THREE.BufferGeometry(); q.runs = runs; q.any = lines.length > 0;
  }
}

/* ====================================================================================================================
   8. STAGE: renderer, light, camera, views
   ==================================================================================================================== */
function studioEnv(renderer, paper) {
  /* a plain soft studio: light ceiling, two soft boxes, darker floor. Made here, no picture is loaded. */
  const sc = new THREE.Scene(), g = new THREE.SphereGeometry(50, 32, 16), cA = new THREE.Color(paper ? '#FFFFFF' : '#E9EEF6'), cB = new THREE.Color(paper ? '#C9CDD6' : '#5A6478'), cC = new THREE.Color(paper ? '#8E939E' : '#1B2233');
  const p = g.attributes.position, cols = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > 0) c.copy(cB).lerp(cA, Math.pow(y, 0.6)); else c.copy(cB).lerp(cC, Math.pow(-y, 0.5)); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const box = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 0.97), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  box(-26, 30, 22, 30, 22, 5.5); box(30, 16, 14, 18, 26, 2.6); box(0, 38, -18, 34, 16, 2.2);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(sc, 0.035); pm.dispose(); g.dispose(); sc.traverse(o => { if (o.material) o.material.dispose(); if (o.geometry) o.geometry.dispose(); });
  return rt;
}
function initGL(C) {
  const canvas = C.dom.gl; let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
  if (!renderer.capabilities.isWebGL2) { renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* no context to lose */ } return false; }
  C.renderer = renderer; renderer.setPixelRatio(clamp(window.devicePixelRatio || 1, 1.5, 2));   /* never below 1.5: the drawn grain of fat and muscle needs it */ renderer.setClearColor(0x000000, 0);
  C.G.maxTex = renderer.capabilities.maxTextureSize;
  const scene = C.scene = new THREE.Scene(), cam = C.camera = new THREE.PerspectiveCamera(24, 1, 10, 2000); scene.add(cam);
  C.envRT = studioEnv(renderer, C.paper); scene.environment = C.envRT.texture;
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#9AA0AE', 0.55), key = new THREE.DirectionalLight('#FFF3E4', 2.1), fill = new THREE.DirectionalLight('#DDE8FF', 0.55);
  key.position.set(-0.55, 0.85, 1); key.target.position.set(0, 0, -1); fill.position.set(0.9, -0.1, 0.7); fill.target.position.set(0, 0, -1);
  cam.add(hemi, key, key.target, fill, fill.target); C.lights = [hemi, key, fill];
  C.root = new THREE.Group(); C.block = new THREE.Group(); C.root.add(C.block); scene.add(C.root);
  const ctl = C.controls = new OrbitControls(cam, C.dom.stage);
  ctl.enableDamping = true; ctl.dampingFactor = 0.12; ctl.rotateSpeed = 0.85; ctl.enablePan = false; ctl.enableZoom = false; ctl.zoomSpeed = 0.8; ctl.minPolarAngle = 0.04; ctl.maxPolarAngle = Math.PI - 0.04;
  return true;
}
/* box frame -> world: the block's "up" axis is turned to world Y. Up comes from the data (opts.up, manifest view.up, or the opening
   view words of the definition: "<face word> up" or "<face word> on top"); otherwise the skin is on top. */
function upOf(C) {
  const ax = { 'u+': [1, 0, 0], 'u-': [-1, 0, 0], 'v+': [0, 1, 0], 'v-': [0, -1, 0], 'w+': [0, 0, 1], 'w-': [0, 0, -1] }, def = C.def || {}, man = C.man;
  let k = C.opts.up || (man.view && man.view.up) || (man.figure && man.figure.view && man.figure.view.up);
  if (!k && def.orientation && def.orientation.opening_view && def.orientation.faces) {
    const txt = def.orientation.opening_view.toLowerCase(), f = def.orientation.faces;
    for (const [fk, word] of Object.entries(f)) { const w = String(word).toLowerCase().split(/[ (]/)[0]; if (w && new RegExp('\\b' + w + '\\s+(up|on top|uppermost)\\b').test(txt)) { k = fk[0] + (/plus/.test(fk) ? '+' : '-'); break; } }
  }
  return V3(ax[k] || ax['w+']);
}
/* labels.under_still <px>: on stages narrower than this the left names stand under the patient picture, not beside it, and the block has that room too (strict places only: they keep clear of the picture by themselves) */
const stillRight = C => !C.narrow && !!C.clearMarks && !!((C.def || {}).labels || {}).still_right;   /* labels.still_right (with under_still): the patient picture stands at the top right, for a needle that comes in from the upper left */
const underStill = C => !C.narrow && !!C.clearMarks && !!C.stillRect && C.W < (+((C.def || {}).labels || {}).under_still || 0);
function stageRects(C) {
  /* where the block may sit: clear of the still picture and of the label columns or rows */
  const W = C.W, H = C.H, lab = C.S.labels, st = C.stillRect;
  if (C.narrow) { const top = (st ? st.y + st.h : 0) + (lab ? 58 : 14), bot = H - (lab ? 92 : 12); return { x0: 10, x1: W - 10, y0: top, y1: Math.max(top + 120, bot) }; }
  const colW = lab ? clamp(W * 0.17, 150, 215) : 20, left = st && !underStill(C) ? st.x + st.w + 24 : 0;
  const spare = underStill(C) ? Math.max(0, (W - colW - 8 - Math.max(left, 12) - colW - 440) / 2) : 0;   /* not larger than this: the needle's hub needs room beside the patient picture */
  return { x0: Math.max(left, 12) + colW + spare, x1: W - colW - 8 - spare, y0: underStill(C) ? Math.min(st.y + st.h + 12, H * 0.42) : 34, y1: H - 30 };
}
function fitPoints(C) {
  const s = C.shape, man = C.man, e = s.ext, w = man.box.w, P = [];
  for (const u of e.u) for (const v of e.v) for (const z of [w[0], Math.min(w[1], w[0] + (man.box.depth || w[1] - w[0]) + 4)]) P.push(new THREE.Vector3(u, v, z));
  if (C.probe && C.S.probe) { const pr = man.probe, x = V3(pr.long_axis), z = V3(pr.normal), c = V3(pr.centre), hl = pr.length_mm / 2 + 2; for (const k of [-1, 1]) for (const h of [0, C.narrow ? 14 : 18]) P.push(c.clone().addScaledVector(x, k * hl * (h ? 0.7 : 1)).addScaledVector(z, h)); }
  for (const N of C.needles) P.push(N.tip.clone().addScaledVector(N.dir, (C.fitShaft ? N.shaft || N.len : N.len) + 15 + (C.fitShaft ? 20 : 14)));
  if (C.fitHub && C.narrow) for (const N of C.needles) for (const a of [[5.5, 0, 0], [0, 5.5, 0], [0, 0, 5.5]]) for (const k of [-1, 1]) P.push(N.tip.clone().addScaledVector(N.dir, (N.shaft || N.len) + N.len * (1 - (C.fitHub[N.id] || 1)) + 15 + 21).addScaledVector(V3(a), k));
  return P;
}
function viewDir(C, name) {
  const s = C.shape, face = (s.axis === 'v' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).multiplyScalar(s.side || -1), along = s.axis === 'v' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), w = new THREE.Vector3(0, 0, 1);
  const N = C.needles[0], hub = N ? Math.sign(N.dir.dot(along)) || 1 : 1, upW = Math.abs(C.upBox.z) > 0.9, d = new THREE.Vector3();
  if (name === 'side') d.copy(face).addScaledVector(w, upW ? 0.05 : 0.02);
  else if (name === 'end') d.copy(along).multiplyScalar(hub).addScaledVector(face, 0.04).addScaledVector(w, 0.05);   /* square on to the end face the needle comes from */
  else if (name === 'above') d.copy(w).addScaledVector(face, 0.16);
  else if (name === 'along') { if (N) d.copy(N.dir).addScaledVector(face, +((C.def || {}).labels || {}).along_face || 0.55).addScaledVector(w, 0.1); else d.copy(along).addScaledVector(face, 0.5); }
  else d.copy(face).addScaledVector(w, upW ? 0.42 : 0.3).addScaledVector(upW ? along.clone().multiplyScalar(hub) : C.upBox, upW ? 0.34 : 0.5);
  return d.normalize();
}
const VIEWS = [['three', 'Three-quarter'], ['along', 'Along the needle'], ['side', 'From the side'], ['end', 'End on'], ['above', 'From above']];
const VIEW_ALIAS = { face: 'side', needle: 'along', top: 'above', threequarter: 'three', 'three-quarter': 'three', reset: 'three', endon: 'end', 'end-on': 'end', foot: 'end' };
/* camera pose for one view: the standing block, the probe and the needle hub fitted into the free part of the stage */
function poseFor(C, name) {
  const cam = C.camera, dirW = viewDir(C, name).applyQuaternion(C.root.quaternion).normalize(), pts = fitPoints(C).map(p => p.applyQuaternion(C.root.quaternion));
  let up = new THREE.Vector3(0, 1, 0); if (Math.abs(dirW.dot(up)) > 0.86) { up = new THREE.Vector3(0, 0, 1).applyQuaternion(C.root.quaternion); up.addScaledVector(dirW, -up.dot(dirW)).normalize(); }   /* end on: skin up */
  const bb = new THREE.Box3().setFromPoints(pts), target = bb.getCenter(new THREE.Vector3()), R = bb.getSize(new THREE.Vector3()).length() / 2;
  const f = dirW.clone().negate(), right = new THREE.Vector3().crossVectors(f, up).normalize(), upv = new THREE.Vector3().crossVectors(right, f).normalize();
  const fr = stageRects(C), W = C.W, H = C.H, tanH = Math.tan(cam.fov * Math.PI / 360), tanW = tanH * W / H, fw = Math.max(0.2, (fr.x1 - fr.x0) / W), fh = Math.max(0.2, (fr.y1 - fr.y0) / H);
  let d = R / Math.sin(cam.fov * Math.PI / 360), cx = 0, cy = 0;
  for (let it = 0; it < 6; it++) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { const q = p.clone().sub(target), z = d - q.dot(dirW), x = q.dot(right) / z, y = q.dot(upv) / z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const k = Math.max((x1 - x0) / (2 * tanW * fw), (y1 - y0) / (2 * tanH * fh)); d *= clamp(k, 0.3, 3); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; if (Math.abs(k - 1) < 0.003) break;
  }
  /* shift the picture so that the fitted box sits in the middle of the free rectangle */
  const px = cx / tanW * W / 2 + W / 2, py = -cy / tanH * H / 2 + H / 2, ox = px - (fr.x0 + fr.x1) / 2, oy = py - (fr.y0 + fr.y1) / 2;
  return { pos: target.clone().addScaledVector(dirW, d), target, ox, oy, d, R, up };
}
function applyPose(C, P) {
  const cam = C.camera; cam.position.copy(P.pos); cam.up.copy(P.up || new THREE.Vector3(0, 1, 0)); C.controls.target.copy(P.target); cam.near = Math.max(5, P.d - P.R * 2.2); cam.far = P.d + P.R * 2.6;
  C.off = { x: P.ox, y: P.oy }; cam.setViewOffset(C.W, C.H, P.ox, P.oy, C.W, C.H); cam.updateProjectionMatrix(); C.controls.minDistance = P.d * 0.35; C.controls.maxDistance = P.d * 1.9; C.controls.update(); C.base = P;
}

/* ====================================================================================================================
   9. THE STILL PICTURE of the patient with the probe in place. Rendered once with the figure's own renderer and kept as a
      picture: it does not turn. Body, probe place and view come from the manifest ("still"). The face is kept out of it.
   ==================================================================================================================== */
async function loadStill(C) {
  const st = C.man.still; if (!st) return null;
  if (st.image) return { image: new URL(st.image.src || st.image, SITE).href, box: st.image.box || [0.4, 0.4, 0.2, 0.2], label: (st.body && st.body.label) || '' };
  const pose = st.poses && (st.poses[C.opts.pose] || st.poses[st.default_pose] || Object.values(st.poses)[0]); if (!pose || !pose.files) return null;
  const f = pose.files, [pb, nb, ib] = await Promise.all([getBuf(new URL(f.positions, SITE).href), getBuf(new URL(f.normals, SITE).href), getBuf(new URL(f.indices, SITE).href)]);
  let head = null;
  try {   /* the body data set says which vertices are the head */
    const dir = new URL(f.positions.replace(/[^/]+$/, ''), SITE), bm = await getJSON(new URL('manifest.json', dir).href), pf = bm.format && /^([\w.-]+)\s*:/.exec(bm.format.part || ''), hi = (bm.parts || []).indexOf('head');
    if (pf && hi >= 0) { const part = new Uint8Array(await getBuf(new URL(pf[1], dir).href)); head = { part, hi }; }
  } catch (e) { head = null; }
  return { pose, pos: new Float32Array(pb), nrm: new Int16Array(nb), idx: new Uint32Array(ib), head, label: (st.body && st.body.label) || '' };
}
function buildStillScene(C) {
  const S = C.still, pose = S.pose, P = pose.probe, sc = new THREE.Scene(); sc.environment = C.envRT.texture;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(S.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(S.nrm, 3, true)); g.setIndex(new THREE.BufferAttribute(S.idx, 1));
  const skin = new THREE.MeshPhysicalMaterial({ color: '#E2B59C', roughness: 0.6, metalness: 0, sheen: 0.5, sheenColor: new THREE.Color('#F6CDBA'), sheenRoughness: 0.45, envMapIntensity: 0.55 });
  skin.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSp=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSp;\n' + GL_NOISE).replace('#include <color_fragment>', '#include <color_fragment>\n{float n1=cwN3(vSp*0.02),n2=cwN3(vSp*0.09+3.0);diffuseColor.rgb*=0.95+0.08*n1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.86,0.60,0.54),0.16*smoothstep(0.45,0.9,n2));}'); };
  skin.customProgramCacheKey = () => 'cw-stillskin';
  /* optional view_hint.marks.tints: soft darker patches of skin (e.g. an areola and nipple): [{ at:[x,y,z], r_mm, colour, strength, core_mm, core_colour }] */
  const TN = (((pose.view_hint || {}).marks || {}).tints || []).slice(0, 4);
  if (TN.length) {
    const tu = { cwTP: { value: TN.map(t => V3(t.at)) }, cwTR: { value: TN.map(t => new THREE.Vector4(+t.r_mm || 12, +t.core_mm || 0, +t.strength || 0.5, 0)) }, cwTC: { value: TN.map(t => new THREE.Color(t.colour || '#B07A68')) }, cwTK: { value: TN.map(t => new THREE.Color(t.core_colour || t.colour || '#9A6656')) } };
    const ob = skin.onBeforeCompile, n = TN.length;
    skin.onBeforeCompile = sh => { ob(sh); Object.assign(sh.uniforms, tu);
      sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vSp;', 'varying vec3 vSp;\nuniform vec3 cwTP[' + n + '];uniform vec4 cwTR[' + n + '];uniform vec3 cwTC[' + n + '];uniform vec3 cwTK[' + n + '];')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfor(int q=0;q<' + n + ';q++){float dq=distance(vSp,cwTP[q]);diffuseColor.rgb=mix(diffuseColor.rgb,cwTC[q],cwTR[q].z*(1.0-smoothstep(cwTR[q].x*0.7,cwTR[q].x,dq)));if(cwTR[q].y>0.0)diffuseColor.rgb=mix(diffuseColor.rgb,cwTK[q],(1.0-smoothstep(cwTR[q].y*0.6,cwTR[q].y,dq)));}'); };
    skin.customProgramCacheKey = () => 'cw-stillskin-t' + n;
  }
  sc.add(new THREE.Mesh(g, skin));
  /* probe: at least large enough to read, never larger than the true probe of the block (a choice of the figure: not to scale) */
  const x = V3(P.long_axis).normalize(), z = V3(P.normal).normalize(), y = new THREE.Vector3().crossVectors(z, x).normalize(), c = V3(P.centre);
  const bb = new THREE.Box3().setFromBufferAttribute(g.attributes.position), bodyLen = bb.getSize(new THREE.Vector3()).length(), vwin = +((pose.view_hint || {}).window_mm) || 0, win = vwin > 0 ? clamp(vwin, 60, 1200) : clamp(bodyLen * 0.5, 240, 460);   /* optional view_hint.window_mm: picture width in mm, centred on the probe */
  const trueLen = (C.man.probe && C.man.probe.length_mm) || P.length_mm, k = clamp((win / 10.5) / P.length_mm, 1, Math.max(1, trueLen / P.length_mm));
  const trueWid = (C.man.probe && C.man.probe.width_mm) || P.width_mm, sP = P.length_mm * k / trueLen;
  if (C.face) fitBodySkin(C.face, g, sP, c, x, y, z);
  const pr = probeObject(trueLen, trueWid, null, 'paper', null, C.face); pr.scale.setScalar(sP); pr.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); pr.position.copy(c).addScaledVector(z, -0.6); sc.add(pr);
  if (pose.needle && pose.needle.entry_on_skin) {
    const e = V3(pose.needle.entry_on_skin), hd = V3(pose.needle.direction_towards_hub || [0, 0, 1]).normalize(), ne = c.clone().add(e.clone().sub(c).multiplyScalar(Math.min(k, 1.6))), nd = needleObject(Math.max(22, win * 0.085), { r: Math.max(0.55, win / 420) });
    let nx = new THREE.Vector3().crossVectors(z, hd); if (nx.lengthSq() < 1e-6) nx.copy(y); nx.normalize(); nd.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(nx, new THREE.Vector3().crossVectors(hd, nx), hd)); nd.position.copy(ne).addScaledVector(hd, -1.5); nd.scale.setScalar(Math.max(1, win / 300)); nd.userData.U.uIn.value = 0; sc.add(nd);
  }
  /* camera: the manifest's view; when that looks straight down the probe, lean over so that the probe stands up in the picture */
  const vh = pose.view_hint || {}; let t = V3(vh.towards_camera || [0, 1, 0]).normalize(), up = V3(vh.up || [0, 0, 1]).normalize();
  if (Math.abs(t.dot(z)) > Math.cos(27 * Math.PI / 180)) { const a = 36 * Math.PI / 180, t2 = t.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, -Math.sin(a)), u2 = up.clone().multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)); t = t2.normalize(); up = u2.normalize(); }
  const right = new THREE.Vector3().crossVectors(up, t).normalize(); up = new THREE.Vector3().crossVectors(t, right).normalize();
  const asp = 4 / 3, hw = win / 2, hh = hw / asp, proj = p => new THREE.Vector2(p.clone().sub(c).dot(right), p.clone().sub(c).dot(up));
  /* centre: the probe a little off the middle, away from the head; the head is pushed out of the picture */
  let cx = 0, cy = vwin > 0 ? 0 : hh * 0.12;
  if (S.head && !(vwin > 0)) { let hx0 = 1e9, hx1 = -1e9, hy0 = 1e9, hy1 = -1e9; const v = new THREE.Vector3(); for (let i = 0; i < S.head.part.length; i++) if (S.head.part[i] === S.head.hi) { v.fromArray(S.pos, i * 3); const q = proj(v); hx0 = Math.min(hx0, q.x); hx1 = Math.max(hx1, q.x); hy0 = Math.min(hy0, q.y); hy1 = Math.max(hy1, q.y); }
    const hcx = (hx0 + hx1) / 2, hwid = hx1 - hx0, lim = hw * 0.66;
    if (hcx < 0) cx = clamp(hx1 + 0.015 * win + hw, -lim, lim); else cx = clamp(hx0 - 0.015 * win - hw, -lim, lim); void hwid; }
  const cam = new THREE.OrthographicCamera(-hw, hw, hh, -hh, 1, 4000), eye = c.clone().addScaledVector(right, cx).addScaledVector(up, cy);
  cam.position.copy(eye).addScaledVector(t, 1500); cam.up.copy(up); cam.lookAt(eye); cam.updateMatrixWorld(); sc.add(cam);
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#8C93A6', 0.75), key = new THREE.DirectionalLight('#FFF4E8', 2.0); key.position.set(-0.6, 0.9, 1); key.target.position.set(0, 0, -1); cam.add(hemi, key, key.target);
  /* the small box round the probe, as a part of the picture (0..1) */
  const pts = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const h of [0, 62 * sP]) pts.push(c.clone().addScaledVector(x, a * P.length_mm * k / 2).addScaledVector(y, b * P.width_mm * k / 2).addScaledVector(z, h));
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const q = proj(p); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  const pad = win * 0.03, fx = v => (v - cx + hw) / (2 * hw), fy = v => 1 - (v - cy + hh) / (2 * hh);
  S.box = [clamp(fx(x0 - pad), 0.01, 0.9), clamp(fy(y1 + pad), 0.01, 0.9), 0, 0]; S.box[2] = clamp(fx(x1 + pad), 0.05, 0.99) - S.box[0]; S.box[3] = clamp(fy(y0 - pad), 0.05, 0.99) - S.box[1];
  /* optional view_hint.marks: words at the edges of the picture that a body axis points to in this camera ({ edges: [[word, [x,y,z]], ...] }),
     and point labels with a 3D anchor ({ points: [{ text, at:[x,y,z], label:[fx,fy] (picture fractions, y down) }] }) */
  const MK = (pose.view_hint || {}).marks; S.marks = null;
  if (MK) {
    const fr = p => { const q = proj(p); return [fx(q.x), fy(q.y)]; }, edges = {}, ws = [];
    for (const [w, d] of (MK.edges || [])) { const v = V3(d).normalize(), a = v.dot(right), b = v.dot(up); ws.push({ w, c: [['t', b], ['b', -b], ['r', a], ['l', -a]].sort((m, n) => n[1] - m[1]) }); }
    ws.sort((m, n) => n.c[0][1] - m.c[0][1]);
    for (const x of ws) { const e = x.c.find(([k_, v]) => v > 0.2 && !edges[k_]); if (e) edges[e[0]] = x.w; }
    S.marks = { edges, points: (MK.points || []).map(p => ({ text: p.text, at: fr(V3(p.at)), label: p.label || null })) };
  }
  S.scene = sc; S.cam = cam; S.asp = asp; S.k = k;
}
/* drawn once at the size it has when the first tour step enlarges it, so it stays sharp there */
function stillWidth(C) { return Math.round(clamp(C.narrow ? 0.92 * C.W : Math.min(0.6 * C.W, 660), 240, 700)); }
function drawStill(C) {
  const S = C.still, cv = C.dom.stillCv; if (!S || !cv || S.image) return;
  if (!S.scene) buildStillScene(C);
  const r = C.renderer, wCss = stillWidth(C), pr = Math.min(window.devicePixelRatio || 1, 2), pw = Math.round(wCss * pr), ph = Math.round(pw / S.asp), prev = r.getPixelRatio();
  cv.width = pw; cv.height = ph; r.setPixelRatio(1); r.setSize(pw, ph, false); r.setClearColor(0x000000, 0); r.clear(); r.render(S.scene, S.cam);
  const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, pw, ph); ctx.drawImage(r.domElement, 0, 0, pw, ph);
  r.setPixelRatio(prev); r.setSize(C.W, C.H, false); S.drawn = pw;
}
/* is the opening picture still on its way to its resting size? Asked of the browser, not of a clock */
function stillShrinks(C, w) {
  const e = C.dom.still; if (e.getAnimations) return e.getAnimations().some(a => a.playState !== 'finished' && a.playState !== 'idle');
  return !C.reduce && Math.abs(w - (C.narrow ? 0.46 * C.W : Math.min(0.27 * C.W, 300))) > 6;
}
function placeStill(C) {
  const S = C.still, d = C.dom; if (!S) { d.still.hidden = true; C.stillRect = null; return; }
  const b = S.box, i = d.stillBox;
  const ch = (d.stillImg || d.stillCv).clientHeight, cw = (d.stillImg || d.stillCv).clientWidth; i.style.left = (b[0] * cw) + 'px'; i.style.top = (b[1] * ch) + 'px'; i.style.width = (b[2] * cw) + 'px'; i.style.height = (b[3] * ch) + 'px';
  const sr = d.stage.getBoundingClientRect(), fr = d.still.getBoundingClientRect(), hl = d.still.classList.contains('hl'), run = !hl && stillShrinks(C, fr.width), big = hl || run || (C.stillMove || 0) > performance.now();
  if (run) C.stillMove = Math.max(C.stillMove || 0, performance.now() + 60);   /* a busy page can start the shrink late: look again until it has really ended */
  /* the place it rests in is what the block is laid out round; while it is enlarged for the first tour step only the small box follows it */
  if (!big) C.stillRect = { x: fr.left - sr.left, y: fr.top - sr.top, w: fr.width, h: fr.height };
  else if (!C.stillRect) { C.stillLate = true; const w = C.narrow ? 0.46 * C.W : Math.min(0.27 * C.W, 300); C.stillRect = { x: C.narrow ? 8 : stillRight(C) ? C.W - w - 15 : 12, y: C.narrow ? 8 : 12, w, h: w * ch / Math.max(cw, 1) + (C.narrow ? 3 : 37) }; }
  if (S.marks) {   /* the marks of view_hint.marks over the picture, in screen pixels (small fixed type at any size of the inset) */
    let g = d.stillMk; if (!g) { g = d.stillMk = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.setAttribute('class', 'cw3d-mk'); g.setAttribute('aria-hidden', 'true'); d.still.appendChild(g); }
    const key = cw + 'x' + ch; if (g.dataset.k !== key) { g.dataset.k = key; g.setAttribute('width', cw); g.setAttribute('height', ch);
      const E = S.marks.edges, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
      let h = '';
      if (E.t) h += `<text class="ed" x="${cw / 2}" y="11" text-anchor="middle">${esc(E.t)}</text>`;
      if (E.b) h += `<text class="ed" x="${cw / 2}" y="${ch - 6}" text-anchor="middle">${esc(E.b)}</text>`;
      if (E.l) h += `<text class="ed" x="0" y="0" text-anchor="middle" transform="translate(11 ${ch / 2}) rotate(-90)">${esc(E.l)}</text>`;
      if (E.r) h += `<text class="ed" x="0" y="0" text-anchor="middle" transform="translate(${cw - 11} ${ch / 2}) rotate(90)">${esc(E.r)}</text>`;
      for (const p of S.marks.points) { const x0 = p.at[0] * cw, y0 = p.at[1] * ch, l = p.label || [p.at[0] + 0.1, p.at[1] - 0.12], x1 = l[0] * cw, y1 = l[1] * ch, dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy) || 1;
        h += `<line x1="${x0 + dx / n * 3}" y1="${y0 + dy / n * 3}" x2="${x1}" y2="${y1}"/><circle cx="${x0}" cy="${y0}" r="1.6"/><text class="pt" x="${x1 + (dx >= 0 ? 3 : -3)}" y="${y1 + (dy < 0 ? -2 : 9)}" text-anchor="${dx >= 0 ? 'start' : 'end'}">${esc(p.text)}</text>`; }
      g.innerHTML = h; }
  }
  const br = i.getBoundingClientRect(); C.stillBoxRect = { x: br.left - sr.left, y: br.top - sr.top, w: br.width, h: br.height };
}

/* ====================================================================================================================
   10. LABELS on leader lines, numbers on bone, compass, zoom lines. All are real text over the picture.
   ==================================================================================================================== */
const same = (a, b) => { a = norm(a); b = norm(b); return !!a && !!b && (a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ')); };
/* well-inside points of a record's cut faces that look towards the reader (the scan plane), spread along the face */
function cutCandidates(C, R, limit = 9) {
  const out = [], s = C.shape, fd = (s.axis === 'v' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).multiplyScalar(s.side || -1), A = C.G.atlas, pos = R.m.pos, idx = R.m.idx, data = A && A.tex.image.data;
  for (const gr of R.m.groups) {
    if (!gr.on || !gr.F || V3(gr.F.normal).dot(fd) < 0.9 || gr.count < 3) continue; const reg = gr.reg, cand = []; let best = 0;
    for (let i = gr.start; i < gr.start + gr.count; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2], p = new THREE.Vector3((pos[a * 3] + pos[b * 3] + pos[c * 3]) / 3, (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1]) / 3, (pos[a * 3 + 2] + pos[b * 3 + 2] + pos[c * 3 + 2]) / 3);
      let d = 1;
      if (reg && data) { const fa = (R.fa[a * 2] + R.fa[b * 2] + R.fa[c * 2]) / 3, fb = (R.fa[a * 2 + 1] + R.fa[b * 2 + 1] + R.fa[c * 2 + 1]) / 3, px = Math.round((fa - reg.a0) * reg.s + reg.pad + reg.x), py = Math.round((fb - reg.b0) * reg.s + reg.pad + reg.y); d = data[(py * A.W + px) * 2 + 1] / 255 * 16; }
      cand.push({ p, d, a: R.fa[a * 2] }); if (d > best) best = d;
    }
    if (!(reg && data)) {   /* a cut face the atlas has no depth for (the cut of a tube): how far inside the cut's own outline each point lies */
      const key = v => pos[v * 3].toFixed(3) + ' ' + pos[v * 3 + 1].toFixed(3) + ' ' + pos[v * 3 + 2].toFixed(3), E = new Map(), at = v => new THREE.Vector3(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]), L3 = new THREE.Line3(), q = new THREE.Vector3();
      for (let i = gr.start; i < gr.start + gr.count; i += 3) for (let k = 0; k < 3; k++) { const a = idx[i + k], b = idx[i + (k + 1) % 3], ka = key(a), kb = key(b), e = ka < kb ? ka + '|' + kb : kb + '|' + ka, o = E.get(e); if (o) o.n++; else E.set(e, { n: 1, a, b }); }
      const rim = [...E.values()].filter(e => e.n === 1).map(e => [at(e.a), at(e.b)]); best = 0;
      for (const k of cand) { let m = 16; for (const [u, v] of rim) m = Math.min(m, L3.set(u, v).closestPointToPoint(k.p, true, q).distanceTo(k.p)); k.d = m; if (m > best) best = m; }
    }
    const bins = new Map(), bw = Math.max(2, (gr.box[2] - gr.box[0]) / limit);
    for (const k of cand) { if (k.d < Math.min(0.7, best * 0.55)) continue; const bi = Math.floor((k.a - gr.box[0]) / bw), o = bins.get(bi); if (!o || k.d > o.d) bins.set(bi, k); }
    for (const k of bins.values()) out.push({ p: k.p, n: fd, d: k.d, R, f: reg && data ? null : gr.face });
  }
  return out;
}
/* the outline (convex) of each cut face of a record that looks towards the reader */
function cutLoops(C, R) {
  const s = C.shape, v = s.axis === 'v', fd = (v ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).multiplyScalar(s.side || -1), pos = R.m.pos, idx = R.m.idx, out = [];
  for (const gr of R.m.groups) {
    if (!gr.on || !gr.F || V3(gr.F.normal).dot(fd) < 0.9 || gr.count < 3) continue; const pts = [];
    for (let i = gr.start; i < gr.start + gr.count; i++) pts.push([pos[idx[i] * 3 + (v ? 0 : 1)], pos[idx[i] * 3 + 2], idx[i]]);
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = a => { const h = []; for (const p of a) { while (h.length > 1 && o2(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    const hull = half(pts).concat(half(pts.reverse())); if (hull.length > 2) { const g = hull.map(p => new THREE.Vector3(pos[p[2] * 3], pos[p[2] * 3 + 1], pos[p[2] * 3 + 2])), c = g.reduce((m, p) => m.add(p), new THREE.Vector3()).multiplyScalar(1 / g.length); for (const p of g) p.sub(c).multiplyScalar(1.15).add(c); out.push(g); }   /* a little margin round the section */
  }
  const far = g => g[0].dot(fd), top = Math.max(...out.map(far)); return out.filter(g => far(g) > top - 0.5);   /* the face nearest to the reader only */
}
function zoneCandidates(C, Z, limit = 9) {
  const I = C.man.interfaces, s = C.shape, out = []; if (!I || !I.grid || !I.surfaces[Z.rec.top_interface] || !I.surfaces[Z.rec.bottom_interface] || s.axis !== 'v') return out;
  const g = I.grid, at = s.side ? s.at : s.ext.v[0], iv = g.v.indexOf(at); if (iv < 0) return out;   /* the face towards the reader: the scan cut, or (uncut block) the block's own end */ const F = n => new Float32Array(C.buf.slice(I.surfaces[n].offset, I.surfaces[n].offset + g.nu * g.nv * 4)), top = F(Z.rec.top_interface), bot = F(Z.rec.bottom_interface);
  const preset = C.man.presets[C.preset], rects = shownRects(preset, Z.rec.cut_group).filter(r => r[2] <= at && r[3] >= at), fd = new THREE.Vector3(0, 1, 0).multiplyScalar(s.side || -1), cand = []; let best = 0;
  for (let iu = 1; iu < g.nu - 1; iu++) { const u = g.u[iu]; if (!rects.some(r => u >= r[0] + 1 && u <= r[1] - 1)) continue; const t = top[iu * g.nv + iv], b = bot[iu * g.nv + iv], th = t - b; if (th < 0.25) continue; cand.push({ p: new THREE.Vector3(u, at, (t + b) / 2), d: th, a: u }); best = Math.max(best, th); }
  const lo = cand.length ? cand[0].a : 0, hi = cand.length ? cand[cand.length - 1].a : 1, bw = Math.max(2, (hi - lo) / limit), bins = new Map();
  for (const k of cand) { if (k.d < best * 0.5) continue; const bi = Math.floor((k.a - lo) / bw), o = bins.get(bi); if (!o || k.d > o.d) bins.set(bi, k); }
  for (const k of bins.values()) out.push({ p: k.p, n: fd, d: k.d, R: Z });
  if (Z.rec.top_is_real_skin) for (const k of bins.values()) { const iu = g.u.indexOf(k.a), jv = clamp(iv + (s.side <= 0 ? 3 : -3), 0, g.nv - 1); out.push({ p: new THREE.Vector3(k.a, g.v[jv], top[iu * g.nv + jv] + 0.05), n: new THREE.Vector3(0, 0, 1), d: 1, R: Z, top: true }); }
  return out;
}
/* an anchor the definition gives for one label: labels.anchors { "<label words>": [u, v, w] | { p: [u, v, w] } } */
function defAnchor(A, text) {
  if (!A || typeof A !== 'object') return null;
  for (const k of Object.keys(A)) { if (!same(text, k)) continue; const v = A[k], p = Array.isArray(v) ? v : v && v.p; if (Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)) return { p, label: k }; if (Array.isArray(p) && p.length && p.every(q => Array.isArray(q) && q.length === 3 && q.every(Number.isFinite))) return { p: p[0], more: p.slice(1), label: k }; }
  return null;
}
/* labels.hide_along: true = no button for the view along the needle, where it would be nearly the three-quarter view */
/* labels.along_face: how far the view along the needle is turned towards the scan face (0.55 where it is not given) */
/* labels.anchor_views { "<label words>": { "<view>": [u, v, w] } }: the point of a label in one named view only; every other view keeps its own choice */
function L0(def, text) { const A = ((def || {}).labels || {}).anchor_views; if (A) for (const k of Object.keys(A)) if (same(text, k)) return A[k]; return null; }
function buildLabels(C) {
  const man = C.man, def = C.def || {}, L = def.labels || {}, labs = [], recs = C.recs;
  let texts = L.picture && L.picture.slice();
  if (!texts) { texts = []; for (const R of recs) if (R.rec.show === 'label' && R.rec.label && R.list !== 'deposits' && !texts.some(t => same(t, R.rec.label))) texts.push(R.rec.label); for (const N of C.needles) texts.push(N.label); for (const d of man.deposits || []) texts.push(bare(d.label).split(/ (?:deep to|between|in the|on the|under|around|beneath|within|inside) /)[0]); if (man.probe) texts.push('Probe'); }
  const first = (L.first_six_at_360px || texts.slice(0, 6)).map(norm);
  for (const text of texts) {
    const lab = { text, kind: null, layers: new Set(), cands: [], prio: first.includes(norm(text)) ? 1 : 2, on: false };
    const N = C.needles.find(n => same(text, n.label) || same(text, bare(n.label).split(',')[0]));
    const dk = (man.deposits || []).findIndex(d => same(text, d.label) || norm(d.label).startsWith(norm(text)));
    const anc = defAnchor(L.anchors, text) || Object.values(man.anchors || {}).find(a => a && a.label && same(text, a.label) && a.p);
    if (N) { lab.kind = 'needle'; lab.needle = N; }
    else if (norm(text) === 'probe' && C.probe) lab.kind = 'probe';
    else if (dk >= 0) { lab.kind = 'deposit'; lab.dep = dk; const da = defAnchor(L.deposit_anchors, text); if (da) { lab.fixed = { p: V3(da.p), n: null, only: true }; if (da.more) lab.fixedMore = da.more.map(V3); } }
    else {
      let rs = recs.filter(R => R.list !== 'deposits' && R.rec.label && same(text, R.rec.label));
      if (!rs.length && def.layers) { const dl = def.layers.find(l => same(text, l.name)); if (dl && dl.data_name) { const ids = String(dl.data_name).split(/[^A-Za-z0-9_]+/); rs = recs.filter(R => ids.includes(R.id)); } }
      const pth = C.paths.filter(q => same(text, q.p.name) || norm(q.p.name).startsWith(norm(text)));
      if (rs.length) { lab.kind = 'rec'; lab.recs = rs; rs.forEach(R => lab.layers.add(R.L.id)); }
      else if (pth.length) { lab.kind = 'path'; lab.paths = pth; lab.layers.add('path:' + pth[0].kind); }
      if (anc) { lab.fixed = { p: V3(anc.p), n: null }; if (C.fit && C.fit.disp) lab.fixed.p.z += C.fit.disp(...anc.p); if (anc.more && anc.more.length) lab.fixedMore = anc.more.map(q => { const w = V3(q); if (C.fit && C.fit.disp) w.z += C.fit.disp(...q); return w; }); if (!lab.kind) { lab.kind = 'anchor'; const near = recs.filter(R => R.list === 'zones' && R.rec.show === 'label' && same(text, R.rec.label)); (near.length ? near : recs.filter(R => R.list === 'zones' && R.gid === (C.layers.find(l => l.recs.some(r => r.T === 'serosa')) || {}).id)).forEach(R => lab.layers.add(R.L.id)); } }
    }
    if (!lab.kind) { C.unplaced.push(text); continue; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cw3d-lab'; b.textContent = text; b.hidden = true; C.dom.labs.appendChild(b); lab.el = b;
    b.addEventListener('click', () => { C.flash(lab); });
    labs.push(lab);
  }
  C.labels = labs;
  /* optional settings of the definition; without them nothing below changes:
     labels.sides { "<label words>": "l" | "r" | "t" | "b" }: the side a label goes to (columns l and r, or t and b on a narrow screen; two letters, "lt", name one for each layout);
     labels.keep_clear [ "<label words>", ... ]: no leader may pass over the dot or the drawn section of these, other than its own;
     labels.leave_out [ "<label words>", ... ]: less important labels, first to go first, left out of a view where a leader still passes over one of those (never in the step that brings them in);
     labels.clear_marks true or { "dot": radius in pixels of the dots }: strict places. No leader passes over the dot of another label, the needle, or the drawn section
       of a structure of keep_clear that is not its own; no label lies over the needle, the patient picture, the compass or the place name. A label of leave_out (or an earlier deposit) that has no such place is left out;
     labels.fit_shaft true: the whole hub of every needle at every stop is fitted into the picture at all widths;
     clear_marks.seen true: a point counts as seen only when neither tissue nor the probe lies in front of it, and points seen at both ends of the slow rocking come first; clear_marks.lift { "<label words>": mm }: how far the local anaesthetic lifts that structure, other leaders keep clear of both places; clear_marks.needle: extra pixels between a leader and the needle;
     labels.narrow_dot: radius in pixels of the leader dots on a narrow screen; labels.needle_moving "<words>": what the label of a needle says until its tip has reached the stop;
     labels.fit_hub true: on a narrow screen the whole hub of every needle at its stop is fitted into the picture; { "<needle id>": t } also fits that needle when only the share t of its way is done */
  if (L.sides) for (const lab of labs) for (const k of Object.keys(L.sides)) if (same(lab.text, k)) lab.want = String(L.sides[k]);
  if (L.own_step) for (const lab of labs) for (const k of Object.keys(L.own_step)) if (same(lab.text, k)) lab.ownViews = L.own_step[k];
  if (L.off_step) for (const lab of labs) for (const k of Object.keys(L.off_step)) if (same(lab.text, k)) lab.offStep = L.off_step[k];
  if (L.off_step_narrow) for (const lab of labs) for (const k of Object.keys(L.off_step_narrow)) if (same(lab.text, k)) lab.offNarrow = L.off_step_narrow[k];
  C.el.classList.toggle('cw3d-clear', !!L.clear_marks); C.clearMarks = L.clear_marks ? Object.assign({}, L.clear_marks === true ? {} : L.clear_marks) : null; C.el.classList.toggle('cw3d-stillR', !!L.clear_marks && !!L.still_right);
  C.needleMoving = L.needle_moving || ''; C.fitHub = L.fit_hub || null; C.fitRows = !!L.fit_rows; C.fitShaft = !!L.fit_shaft; C.fixedOnly = L.fixed_only || null;
  C.leaveOut = L.leave_out && L.leave_out.length ? L.leave_out.map(k => labs.find(lab => same(lab.text, k))).filter(Boolean) : null;
  C.keepClear = L.keep_clear && L.keep_clear.length ? labs.filter(lab => L.keep_clear.some(k => same(lab.text, k))) : null;
  /* numbers printed on bone */
  C.numbers = []; const want = L.numbers_on_bone;
  for (const R of recs) { const num = R.rec.number; if (R.rec.show !== 'number' || !num || (want && !want.includes(String(num)))) continue;
    const s = document.createElement('span'); s.className = 'cw3d-num'; s.textContent = num; s.hidden = true; C.dom.labs.appendChild(s); C.numbers.push({ R, el: s, text: String(num), cands: [] }); }
}
/* candidates depend on the preset (what is standing) and are worked out again when it changes */
function refreshCandidates(C) {
  const man = C.man, s = C.shape;
  for (const lab of C.labels) {
    lab.cands = [];
    if (lab.kind === 'rec') {
      const hit = new Set(C.needles.flatMap(N => N.stops.map(q => q.id)));
      for (const R of lab.recs.slice().sort((a, b) => (hit.has(b.id) ? 1 : 0) - (hit.has(a.id) ? 1 : 0))) {
        if (!R.any) continue;
        const cs = R.list === 'zones' ? zoneCandidates(C, R) : cutCandidates(C, R); cs.forEach(c => { c.w = hit.has(R.id) ? 0 : 40; lab.cands.push(c); });
        if (R.list === 'extras' || (!cs.length && R.rec.anchor_surface)) { const p = R.rec.anchor_surface ? V3(R.rec.anchor_surface) : null; if (p && pointShown(C, R, p)) lab.cands.push({ p, n: null, R, w: 120, ray: true }); }
        if (R.list === 'extras') for (const gr of R.m.groups) if (gr.on && gr.F) { const c = new THREE.Vector3(); let k = 0; for (const v of gr.vs) { c.x += R.m.pos[v * 3]; c.y += R.m.pos[v * 3 + 1]; c.z += R.m.pos[v * 3 + 2]; k++; } lab.cands.push({ p: c.multiplyScalar(1 / k), n: V3(gr.F.normal), R, w: 0 }); }
      }
      { const mx = {}; for (const c of lab.cands) if (c.f) mx[c.f] = Math.max(mx[c.f] || 0, c.d); lab.cands = lab.cands.filter(c => !c.f || c.d >= mx[c.f] * 0.5); }   /* of the points on the cut of a tube, only those well inside (a vessel's lumen before its thin wall) */
    }
    if (lab.kind === 'path') for (const q of lab.paths) for (const run of q.runs || []) if (run.length > 1) { for (const f of [0.5, 0.25, 0.75]) lab.cands.push({ p: run[Math.floor((run.length - 1) * f)].clone(), n: null, w: f === 0.5 ? 0 : 20, ray: true }); }
    if (lab.kind === 'cath') lab.cands = lab.cpts.map((p, i) => ({ p: p.clone(), n: null, w: i * 25, ray: true }));
    if (lab.fixed) lab.cands.push({ p: lab.fixed.p.clone(), n: s.axis === 'v' && Math.abs(lab.fixed.p.y - s.at) < 0.5 ? new THREE.Vector3(0, s.side || -1, 0) : null, w: -30, fixed: true });
    const av = L0(C.def, lab.text); if (av && C.clearMarks) for (const k of Object.keys(av)) lab.cands.push({ p: V3(av[k]), n: null, w: -31, fixed: true, only: k });
    if (lab.fixedMore && C.clearMarks) lab.fixedMore.forEach((p, i) => lab.cands.push({ p: p.clone(), n: s.axis === 'v' && Math.abs(p.y - s.at) < 0.5 ? new THREE.Vector3(0, s.side || -1, 0) : null, w: i - 29, fixed: true }));
    if (lab.kind === 'deposit' && !(lab.fixed && lab.fixed.only)) { const d = man.deposits[lab.dep], F = C.fields[lab.dep], cu = d.centre_uv[0], cv = s.axis === 'v' ? s.at + 0.2 * -(s.side || -1) : d.centre_uv[1];
      for (const du of [0, 0.45, -0.45]) { const u = cu + du * d.radius_u, fl = F && sampleField(F.f, F.floor, u, cv); if (fl == null || fl === false) continue; const rf = sampleField(F.f, F.roof, u, cv) + sampleField(F.f, F.lift, u, cv), pu = sampleField(F.f, F.push, u, cv); lab.cands.push({ p: new THREE.Vector3(u, s.at, (fl - pu + rf) / 2), n: new THREE.Vector3(0, s.side || -1, 0), w: du ? 25 : 0 }); } }
  }
  if (C.keepClear) for (const lab of C.keepClear) lab.secs = (lab.recs || []).map(R => ({ R, loops: R.any ? cutLoops(C, R) : [] }));
  for (const nm of C.numbers) { nm.cands = []; const R = nm.R; if (!R.any) continue; const cs = cutCandidates(C, R, 5), ac = R.rec.anchor_cut && V3(R.rec.anchor_cut);
    cs.sort((a, b) => (ac ? a.p.distanceTo(ac) - b.p.distanceTo(ac) : b.d - a.d)); const best = cs.filter(c => c.d >= 1.2)[0] || cs[0]; if (best) nm.cands.push(best);
    if (R.rec.anchor_surface) { const p = V3(R.rec.anchor_surface); if (pointShown(C, R, p)) nm.cands.push({ p, n: null, ray: true }); } }
  C.layoutStamp = -1;
}
function pointShown(C, R, p) { const rects = shownRects(C.man.presets[C.preset], R.rec.cut_group); return rects.some(r => p.x >= r[0] - 0.01 && p.x <= r[1] + 0.01 && p.y >= r[2] - 0.01 && p.y <= r[3] + 0.01); }
const o2 = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
const segCross = (a, b, c, d) => (o2(a, b, c) > 0) !== (o2(a, b, d) > 0) && (o2(c, d, a) > 0) !== (o2(c, d, b) > 0);
const inRect = (p, r) => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3];
const segRect = (a, b, r) => inRect(a, r) || inRect(b, r) || segCross(a, b, [r[0], r[1]], [r[2], r[1]]) || segCross(a, b, [r[2], r[1]], [r[2], r[3]]) || segCross(a, b, [r[2], r[3]], [r[0], r[3]]) || segCross(a, b, [r[0], r[3]], [r[0], r[1]]);
const boxOf = g => { if (g.bb) return g.bb; const b = [1e30, 1e30, -1e30, -1e30]; for (const p of g) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; } g.bb = b; return b; };   /* the box round an outline, worked out once: what lies wholly beside it cannot meet it */
const segPoly = (a, b, g) => { const w = boxOf(g); if ((a[0] < w[0] && b[0] < w[0]) || (a[0] > w[2] && b[0] > w[2]) || (a[1] < w[1] && b[1] < w[1]) || (a[1] > w[3] && b[1] > w[3])) return false; let c = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) { const p = g[i], q = g[j]; if (segCross(a, b, p, q)) return true; if ((p[1] > a[1]) !== (q[1] > a[1]) && a[0] < (q[0] - p[0]) * (a[1] - p[1]) / (q[1] - p[1]) + p[0]) c = !c; } return c; };   /* a line that meets or starts in an outline */
function distSeg(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2, 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
/* the end of a label's leader on the label itself (a row label: the point of its edge nearest the anchor, so the leader stands upright) */
const fromOf = (l, A) => { const s = l.pick.side, rx = () => clamp((A || l.pick.A || [l.x + l.w / 2])[0], l.x + Math.min(6, l.w / 2), l.x + l.w - Math.min(6, l.w / 2)); return s === 'l' ? [l.x + l.w, l.y + l.h / 2] : s === 'r' ? [l.x, l.y + l.h / 2] : s === 't' ? [rx(), l.y + l.h] : [rx(), l.y]; };
/* spec G2, no leaders cross: count the faults of the leader lines (two leaders crossing, a leader through another label, two labels
   on each other, a label over a needle or its hub), then exchange the places of two labels in one column, move one up or down its
   column, exchange a label of one column with one of the other, move one label to the other column, or shift one a step up or down,
   while that lowers the count and adds no leaders over a needle or the probe in all. Nothing moves where there is no fault, so a
   figure without one keeps its layout. */
/* the drawn section of a structure where the local anaesthetic has lifted it (labels.clear_marks.lift, in mm): leaders keep clear of both places */
function raised(C, lab, P) { const M = (C.clearMarks || {}).lift; let h = 0; for (const k in M || {}) if (same(lab.text, k)) h = M[k]; if (!h) return []; const v = new THREE.Vector3(); return (lab.secs || []).filter(q => q.R.vis && q.R.L.state === 'solid').flatMap(q => q.loops.map(g => g.map(p => P(v.copy(p).setZ(p.z + h))))); }
/* strict places (labels.clear_marks): the labels are placed one by one, the important ones first, each at the nearest place that breaks no rule against
   those already placed; when an important one finds none it moves to the front of the queue and the round starts again. The best round is kept. */
function placeClear(C, K) {
  const { P, nd, prb, keep, sides, xl, xr, yt, yb, facing } = K, W = C.W, H = C.H, d = C.dom, n = C.narrow, GAP = n ? 4 : 5, DOT = (C.clearMarks.dot || 2.6) + 3.4, ring = +((C.def || {}).labels || {}).deposit_ring || 0, dotOf = l => ring && l.kind === 'deposit' ? Math.max(DOT, ring + 2) : DOT, swayOf = l => (ring && l.kind === 'deposit' ? Math.max(C.clearMarks.dot || 2.6, ring) : C.clearMarks.dot || 2.6) + 0.5;
  const pad = (q, g) => [q[0] - g, q[1] - g, q[2] + g, q[3] + g], hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], sr = d.stage.getBoundingClientRect();
  const fixed = []; for (const f of [d.still, d.side, ...(d.comp ? d.comp.querySelectorAll('text,line') : [])]) { if (!f || f.hidden || (f === d.side && !f.textContent)) continue; const q = f.getBoundingClientRect(); if (q.width || q.height) fixed.push(pad([q.left - sr.left, q.top - sr.top, q.right - sr.left, q.bottom - sr.top], 4)); }
  /* the block may sway 7 degrees to either side (render): the same projection at both ends; every place is tried there too */
  const busy = !!(C.S.playing || C.glide);   /* while the needle travels the quick placing is enough: the full one follows when it stops */
  const ends = []; if (!busy && C.S.sway && C.base && !C.reduce) for (const g of [-7, 0, 7]) { const cam = C.camera.clone(), tv = new THREE.Vector3(); cam.position.copy(C.base.pos).sub(C.base.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), g * Math.PI / 180).add(C.base.target); if (!g && cam.position.distanceTo(C.camera.position) < 0.01) continue; cam.lookAt(C.base.target); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    ends.push([g, cam, p => { tv.copy(p).applyMatrix4(C.block.matrixWorld).project(cam); return [(tv.x * 0.5 + 0.5) * W, (-tv.y * 0.5 + 0.5) * H]; }]); }
  if (C.stillRect && !d.still.hidden) fixed.push(pad([C.stillRect.x, C.stillRect.y, C.stillRect.x + C.stillRect.w, C.stillRect.y + C.stillRect.h], 4));
  const capsOf = P => { const caps = []; for (const m of nd) { const N = m.N, at = k => N.obj.position.clone().addScaledVector(N.dir, k), mid = at((N.shaft || N.len) + 15 + 8.2), q0 = P(mid), mm = Math.max(...[[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => { const w = P(mid.clone().addScaledVector(V3(v), 0.1)); return Math.hypot(w[0] - q0[0], w[1] - q0[1]) / 0.1; })), wx = new THREE.Vector3(1, 0, 0).applyQuaternion(N.obj.quaternion);
    caps.push({ N, a: P(N.obj.position), b: P(at((N.shaft || N.len) + 15)), r: 0.4 * mm + 1.2 + (C.clearMarks.needle || 0), shaft: true }, { N, a: P(at((N.shaft || N.len) + 14)), b: P(at((N.shaft || N.len) + 15 + 20)), r: 3.4 * mm + 2 }, { N, a: P(mid.clone().addScaledVector(wx, 5.4)), b: P(mid.clone().addScaledVector(wx, -5.4)), r: 2.3 * mm + 2 }); } return caps; }, caps = capsOf(P);
  const polysOf = P => (C.keepClear || []).map(lab => ({ lab, polys: (lab.secs || []).filter(q => q.R.vis && q.R.L.state === 'solid').flatMap(q => q.loops.map(g => g.map(P))), up: raised(C, lab, P) }));
  /* the name of a needle moves with its hub: between the ends of the sway it must not pass over a structure of keep_clear either, and it never lies over a pool */
  const poolsOf = P => C.labels.filter(l => l.kind === 'deposit').flatMap(l => { const R = C.depLayer.recs.find(r => r.id === (C.man.deposits[l.dep] || {}).id); if (!R || !R.vis) return []; if (!l.pool) l.pool = R.any ? cutLoops(C, R) : []; return l.pool.map(g => g.map(P)); }), pools = C.keepClear ? poolsOf(P) : [];
  const between = !ends.length || !C.keepClear || !C.labels.some(l => l.pick && l.pick.side === 'f') ? [] : [-5.25, -3.5, -1.75, 1.75, 3.5, 5.25].map(g => { const cam = C.camera.clone(), tv = new THREE.Vector3(); cam.position.copy(C.base.pos).sub(C.base.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), g * Math.PI / 180).add(C.base.target); cam.lookAt(C.base.target); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    const Q = p => { tv.copy(p).applyMatrix4(C.block.matrixWorld).project(cam); return [(tv.x * 0.5 + 0.5) * W, (-tv.y * 0.5 + 0.5) * H]; }; return { P: Q, keep: polysOf(Q), pools: poolsOf(Q) }; });
  const sway = ends.map(([g, cam, P]) => ({ g, cam, P, caps: capsOf(P), keep: polysOf(P), pools: C.keepClear ? poolsOf(P) : [] })), over = (B, polys) => polys.some(g => { const w = boxOf(g); return B[0] <= w[2] && w[0] <= B[2] && B[1] <= w[3] && w[1] <= B[3]; }) && polys.some(g => g.some(p => inRect(p, B)) || segPoly([B[0], B[1]], [B[2], B[3]], g));
  const apart = (a, b, p, q) => segCross(a, b, p, q) ? 0 : Math.min(distSeg(a, p, q), distSeg(b, p, q), distSeg(p, a, b), distSeg(q, a, b));
  const labs = C.labels.filter(l => l.pick), low = C.leaveOut || [], deps = labs.filter(l => l.kind === 'deposit'), last = deps[deps.length - 1], past = l => l.kind === 'deposit' && C.needles.some(N => N.deps.includes(l.dep) && !N.obj.visible) && C.needles.some(N => N.obj.visible), must = l => !past(l) && (l.on || l.kind === 'needle' || l.kind === 'contrast' || (C.keepClear || []).includes(l) || l === last);   /* past: a deposit whose needle has moved on */
  const rank = l => l.kind === 'needle' ? 0 : (C.keepClear || []).includes(l) ? 1 : must(l) ? 2 : low.includes(l) ? 100 - low.indexOf(l) : 3;
  const end = (l, x, y, side, A) => side === 'l' ? [x + l.w, y + l.h / 2] : side === 'r' ? [x, y + l.h / 2] : side === 'f' ? [clamp(A[0], x, x + l.w), clamp(A[1], y, y + l.h)] : [clamp(A[0], x + Math.min(6, l.w / 2), x + l.w - Math.min(6, l.w / 2)), side === 't' ? y + l.h : y];
  /* the places of one label, cheapest first; its points are tried in their own order, hidden ones are passed over */
  const inOwn = (l, A) => { const m = (keep || []).find(k => k.lab === l); return !!m && m.polys.some(g => { let c = false, e = 1e9; for (let i = 0, j = g.length - 1; i < g.length; j = i++) { const p = g[i], q = g[j]; e = Math.min(e, distSeg(A, p, q)); if ((p[1] > A[1]) !== (q[1] > A[1]) && A[0] < (q[0] - p[0]) * (A[1] - p[1]) / (q[1] - p[1]) + p[0]) c = !c; } return c && e > 2; }); };
  const sight = C.clearMarks.seen, meets = (m, F, A) => m.polys.concat(m.up || []).some(g => segPoly(F, A, g));
  /* under_still: the free ground below the block is a place too. The outline of the block at rest and at both ends of its sway, as hulls of its eight corners */
  const hulls = !n && underStill(C) ? [P, ...sway.map(V => V.P)].map(Q => { const s = C.shape.ext, p = []; for (const u of s.u) for (const v of s.v) for (const z of C.man.box.w) p.push(Q(new THREE.Vector3(u, v, z))); p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = a => { const h = []; for (const q of a) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(q); } h.pop(); return h; }; return half(p).concat(half(p.slice().reverse())); }) : [];
  const ground = {}, below = (w, h) => ground[w + 'x' + h] || (ground[w + 'x' + h] = (() => { const g = []; if (!hulls.length) return g; for (let x = 8; x <= W - 8 - w; x += 12) for (let y = H - 8 - h; y > H * 0.5; y -= 10) { const B = [x - 8, y - 8, x + w + 8, y + h + 8]; if (over(B, hulls)) break; if (!fixed.some(b => hits(B, b))) g.push([x, y]); } return g; })());
  const places = l => { const out = [];
    if (rank(l) === 0) { const N = l.needle; let ht = (N.shaft || N.len) + 15 + 16.6, A = P(N.obj.position.clone().addScaledVector(N.dir, ht)); while (ht > 6 && (A[0] < 8 || A[0] > W - 8 || A[1] < 8 || A[1] > H - 8)) { ht -= 3; A = P(N.obj.position.clone().addScaledVector(N.dir, ht)); }
      const c = { p: N.obj.position.clone().addScaledVector(N.dir, ht), n: null }; for (let y = A[1] - 150; y <= A[1] + 150; y += 6) for (let x = A[0] - l.w - 90; x <= A[0] + 90; x += 6) { const E = [clamp(A[0], x, x + l.w), clamp(A[1], y, y + l.h)]; out.push({ c, A, x, y, side: 'f', cost: Math.hypot(E[0] - A[0], E[1] - A[1]) + (y + l.h / 2 > A[1] ? 6 : 0) + Math.abs(x + l.w / 2 - A[0]) * 0.1 }); }
      return out.sort((p, q) => p.cost - q.cost); }
    let k = 0; const own = []; for (const o of l.dots) { if (!facing(o.c)) continue; if (!l.seen.has(o.c)) l.seen.set(o.c, (o.c.ray || !C.shape.side) && occluded(C, o.c.p, !C.shape.side && o.c.R && o.c.R.list === 'zones') || sight && l.kind !== 'probe' && occluded(C, o.c.p, false, null, true)); if (l.seen.get(o.c)) continue; own.push(o); if (++k >= (sight ? 12 : 6)) break; }
    if (sight && l.kind !== 'probe') { for (const o of own) o.c.part = sway.some(V => occluded(C, o.c.p, false, V.cam, true)); if (own.some(o => !o.c.part)) own.splice(0, own.length, ...own.filter(o => !o.c.part)); }
    if (own.some(o => o.c.fixed)) own.splice(0, own.length, ...own.filter(o => o.c.fixed || (!(C.fixedOnly || []).some(k => same(l.text, k)) && inOwn(l, o.A))));   /* the checked points of the definition, whenever one can be seen */
    own.length = Math.min(own.length, 6);
    own.forEach((o, i) => { for (const side of sides) { const A = o.A, off = l.want && sides.some(q => l.want.includes(q)) && !l.want.includes(side) ? 260 : 0, base = i * 24 + off;
      if (!n) { const x = side === 'l' ? xl - l.w : xr, dx = Math.abs((side === 'l' ? xl : xr) - A[0]) * 0.3; for (let y = 8; y <= H - 8 - l.h; y += 5) out.push({ c: o.c, A, x, y, side, cost: base + dx + Math.abs(y + l.h / 2 - A[1]) }); }
      else for (const row of [0, 1, 2]) for (let x = 4; x <= W - 4 - l.w; x += 5) out.push({ c: o.c, A, x, y: side === 't' ? yt - l.h - row * 39 : C.fitRows && !row && yb + l.h > H - 4 && yb + l.h < H + 12 ? H - 4 - l.h : yb + row * 39, side, cost: base + row * 26 + Math.abs(x + l.w / 2 - A[0]) + Math.abs(A[1] - (side === 't' ? yt : yb)) * 0.2 }); } });
    if (hulls.length && l.kind !== 'probe') own.forEach((o, i) => { for (const [x, y] of below(l.w, l.h)) out.push({ c: o.c, A: o.A, x, y, side: 'b', cost: 330 + i * 24 + Math.hypot(x + l.w / 2 - o.A[0], y - o.A[1]) * 0.6 }); });
    return out.sort((p, q) => p.cost - q.cost); };
  /* how many rules a place breaks against those already placed (stops counting at `lim`) */
  const bend = (l, q) => { q.S = sway.map(V => { const A = V.P(q.c.p), dx = q.side === 'f' ? A[0] - q.A[0] : 0, dy = q.side === 'f' ? A[1] - q.A[1] : 0, x = q.x + dx, y = q.y + dy; return { A, B: [x, y, x + l.w, y + l.h], F: end(l, x, y, q.side, A) }; }); let f = 0;
    q.S.forEach((z, i) => { const V = sway[i]; for (const m of V.caps) { if (segRect(m.a, m.b, pad(z.B, m.r))) f += 8; if (q.side === 'f' && m.N === l.needle) { if (m.shaft && apart(z.F, z.A, m.a, m.b) < m.r) f += 1; } else if (apart(z.F, z.A, m.a, m.b) < m.r) f += 5; }
      for (const m of V.keep) { if (m.lab !== l && meets(m, z.F, z.A)) f += 5; if (over(z.B, m.polys)) f += 8; } if (q.side === 'f') { for (const b of fixed) if (hits(z.B, b)) f += 2; if (over(z.B, V.pools)) f += 8; } });
    if (q.side === 'f') for (const V of between) { const A = V.P(q.c.p), x = q.x + A[0] - q.A[0], y = q.y + A[1] - q.A[1], B = [x, y, x + l.w, y + l.h]; if (V.keep.some(m => over(B, m.polys)) || over(B, V.pools)) f += 8; }
    return f; };
  const swing = (l, q, put, lim) => { if (!sway.length) return 0; if (q.g == null) q.g = bend(l, q); let f = q.g;
    for (const o of put) { if (f >= lim) return f; q.S.forEach((z, i) => { const w = o.q.S[i], g = sway[i].g; if (hits(z.B, w.B)) f += 6; if (distSeg(w.A, z.F, z.A) < (g ? swayOf(o.l) : dotOf(o.l))) f += 4; if (distSeg(z.A, w.F, w.A) < (g ? swayOf(l) : dotOf(l))) f += 4; if (inRect(w.A, z.B) || inRect(z.A, w.B)) f += 6; if (q.side === 'f' && segRect(w.F, w.A, pad(z.B, 2)) || o.q.side === 'f' && segRect(z.F, z.A, pad(w.B, 2))) f += 3; }); } return f; };
  const still = (l, q) => { let f = 0; const B = q.B, F = q.F, A = q.A, hub = q.side === 'f';   /* what does not depend on the other labels: worked out once for each place */
    if (B[0] < 2 || B[1] < 2 || B[2] > W - 2 || B[3] > H - 2) f += 50;
    for (const b of fixed) if (hits(B, b)) f += 6;
    for (const m of caps) { if (segRect(m.a, m.b, pad(B, m.r))) f += 8; if (hub && m.N === l.needle) { if (m.shaft && apart(F, A, m.a, m.b) < m.r) f += 4; } else if (apart(F, A, m.a, m.b) < m.r) f += 5; }
    if (hub && over(B, pools)) f += 8;
    if (keep) for (const m of keep) { if (over(B, m.polys)) f += 8; if (m.lab === l) continue; if (meets(m, F, A)) f += 6; }
    return f; };
  const faults = (l, q, put, lim) => { if (q.f == null) { q.B = [q.x, q.y, q.x + l.w, q.y + l.h]; q.F = end(l, q.x, q.y, q.side, q.A); q.f = still(l, q); } let f = q.f; const B = q.B, F = q.F, A = q.A;
    if (f < lim) for (const o of put) { const b = o.B; if (hits(pad(B, GAP), b)) f += 20; if (segRect(F, A, pad(b, 2))) f += 6; if (segRect(o.F, o.A, pad(B, 2))) f += 6; if (segCross(F, A, o.F, o.A)) f += 3; if (distSeg(o.A, F, A) < dotOf(o.l)) f += 5; if (distSeg(A, o.F, o.A) < dotOf(l)) f += 5; if (f >= lim) return f; }
    return f; };
  for (const l of labs) { l.seen = new Map(); l.all = places(l); }
  let queue = labs.slice().sort((a, b) => rank(a) - rank(b) || (a.pick.A ? a.pick.A[1] : 0) - (b.pick.A ? b.pick.A[1] : 0)), best = null; const been = new Set();
  for (let t = 0; t < (busy ? 6 : 40); t++) { const put = [], out = []; let bad = null, sum = 0;
    for (const l of queue) { const M = must(l); let q = null; for (const p of l.all) if (faults(l, p, put, 1) === 0 && swing(l, p, put, 1) === 0) { q = p; break; }
      if (!q && !M) { out.push(l); continue; }
      if (!q && sway.length) { let lo = 1e9; for (const p of l.all) if (faults(l, p, put, 1) === 0) { const f = swing(l, p, put, lo); if (f < lo) { lo = f; q = p; } } if (q) { bad = bad || l; sum += 20 + lo; } }
      if (!q) { bad = bad || l; let lo = 1e9; for (const p of l.all) { const f = faults(l, p, put, lo); if (f < lo) { lo = f; q = p; } } if (!q) { out.push(l); continue; } sum += 1000 + lo; if (q.S == null && sway.length) bend(l, q); }
      put.push({ l, q, B: [q.x, q.y, q.x + l.w, q.y + l.h], F: end(l, q.x, q.y, q.side, q.A), A: q.A }); sum += Math.min(q.cost, 600) * 0.01; }
    sum += out.length * 5; if (!best || sum < best.sum) best = { sum, put, out, bad }; if (!bad) break;
    if (queue.length < 2) { best = { sum, put: [], out: queue, bad }; break; }   /* one label alone without a clean place: left out of this view */
    const i = queue.indexOf(bad); queue = queue.slice(); queue.splice(i, 1); queue.splice(Math.max(0, been.has(bad) ? 0 : i - 1 - (t % 3)), 0, bad); been.add(bad); const key = queue.map(l => labs.indexOf(l)).join(); if (been.has(key)) { const j = queue.length > 2 ? t % (queue.length - 1) : 0; [queue[j], queue[j + 1]] = [queue[j + 1], queue[j]]; } been.add(key); }
  if (best.bad && !busy && queue.length > 1) { let tries = 0; const ok = (l, p, put) => faults(l, p, put, 1) === 0 && swing(l, p, put, 1) === 0, item = (l, q) => ({ l, q, B: [q.x, q.y, q.x + l.w, q.y + l.h], F: end(l, q.x, q.y, q.side, q.A), A: q.A });
    const pair = (l, p, x) => { const m = x.q.m || (x.q.m = new Map()); let v = m.get(p); if (v === undefined) { v = ok(l, p, [x]); m.set(p, v); } return v; };   /* the search meets the same two places many times: each pair is judged once */
    const seek = (rem, put) => { if (!rem.length) return put; rem = rem.slice().sort((a, b) => a.c.length - b.c.length); const h = rem[0], t = rem.slice(1);
      for (let i = 0; i < h.c.length; i += i < 3 ? 1 : Math.ceil(h.c.length / 12)) { if (++tries > 800) return null; const x = item(h.l, h.c[i]), nt = t.map(z => ({ l: z.l, c: z.c.filter(p => pair(z.l, p, x)) })); if (nt.some(z => !z.c.length)) continue; const g = seek(nt, put.concat(x)); if (g) return g; }
      return null; };
    const M = queue.filter(must).map(l => ({ l, c: l.all.filter(p => ok(l, p, [])) })), put = M.every(z => z.c.length) ? seek(M, []) : null;
    if (put) { const out = []; for (const l of queue) if (!must(l)) { const q = l.all.find(p => ok(l, p, put)); if (q) put.push(item(l, q)); else out.push(l); } best = { sum: 0, put, out, bad: null }; } }
  for (const { l, q } of best.put) { l.x = q.x; l.y = q.y; l.pick = { c: q.c, side: q.side, A: q.A, cost: q.cost }; if (q.side === 'f') { l.set = true; l.foff = [q.x - q.A[0], q.y - q.A[1]]; l.fright = q.x + l.w / 2 > q.A[0]; l.fclash = 0; } }
  for (const l of best.out) { l.pick = null; l.el.hidden = true; }
  C.hard = best.bad ? Math.round(best.sum) : 0; C.leftOut = best.out.map(l => l.text);
}
function untangle(C, sides, cols, lay, byAnchor, nd, prb, keep) {
  const all = () => sides.flatMap(sd => cols[sd]); let hard = 0;
  const tangle = () => { const a = all(), seg = a.map(l => [fromOf(l), l.pick.A]); let n = 0, m2 = 0; hard = 0;
    for (let i = 0; i < a.length; i++) { const [p, q] = seg[i];
      for (let j = i + 1; j < a.length; j++) if (segCross(p, q, seg[j][0], seg[j][1])) n += 3;   /* two leaders cross: the worst */
      for (let j = 0; j < a.length; j++) if (j !== i && segRect(p, q, [a[j].x + 1, a[j].y + 1, a[j].x + a[j].w - 1, a[j].y + a[j].h - 1])) n += 2;   /* a leader through another label */
      for (let j = i + 1; j < a.length; j++) if (a[i].x < a[j].x + a[j].w - 1 && a[j].x < a[i].x + a[i].w - 1 && a[i].y < a[j].y + a[j].h - 1 && a[j].y < a[i].y + a[i].h - 1) n += 4;   /* two labels on each other */
      for (const m of nd) { if (segCross(p, q, m.a, m.b)) m2++;   /* leaders over a needle or the probe: never more of them than before */
        const g = keep && m.h ? m.h.r : 0; if (segRect(m.a, m.b, [a[i].x, a[i].y, a[i].x + a[i].w, a[i].y + a[i].h]) || (g && segRect(m.h.a, m.h.b, [a[i].x - g, a[i].y - g, a[i].x + a[i].w + g, a[i].y + a[i].h + g]))) { n += 2; hard++; } }   /* a label over a needle or its hub */
      if (keep) { const own = keep.some(k => k.lab === a[i]) ? 9 : 3; for (const k of keep) { if (k.lab === a[i]) continue; if ((k.dot && distSeg(k.dot, p, q) < 4) || k.polys.some(g => segPoly(p, q, g))) { n += own; if (own > 3) hard++; } } }   /* a leader over a structure to be kept clear */
      if (prb && a[i].kind !== 'probe' && segRect(p, q, prb)) m2++; }
    return keep ? [n + m2 * 0.5, 0] : [n, m2]; };   /* with structures to keep clear, a leader over the needle or the probe is the lesser fault */
  let [cur, cur2] = tangle(); C.tangle = [cur, cur]; C.hard = hard; if (!cur) return 0;
  const snap = () => ({ c: Object.fromEntries(sides.map(sd => [sd, cols[sd].slice()])), s: all().map(l => [l, l.pick.side, l.ny || 0]) });
  const back = S => { for (const sd of sides) cols[sd] = S.c[sd]; for (const [l, sd, ny] of S.s) { l.pick.side = sd; l.ny = ny; } for (const sd of sides) lay(sd); };
  const attempt = f => { const S = snap(); f(); if (all().some(l => l.held && l.pick.side !== l.held)) { back(S); return false; } for (const sd of sides) lay(sd); const [t, t2] = tangle(); if (t < cur && t2 <= cur2) { cur = t; cur2 = t2; return true; } back(S); return false; };
  for (let round = 0; round < 6 && cur > 0; round++) {
    let better = false;
    for (const sd of sides) { const n = cols[sd].length;
      for (let i = 0; i < n && cur > 0; i++) for (let j = i + 1; j < n && cur > 0; j++) if (attempt(() => { const a = cols[sd]; [a[i], a[j]] = [a[j], a[i]]; })) better = true;   /* exchange two */
      for (let i = 0; i < n && cur > 0; i++) for (let j = 0; j < n && cur > 0; j++) if (j !== i && Math.abs(j - i) > 1 && attempt(() => { const a = cols[sd], [l] = a.splice(i, 1); a.splice(j, 0, l); })) better = true;   /* move one up or down the column */
      if (!C.narrow) for (const l of cols[sd].slice()) for (const k of keep ? [-1, 1, -2, 2, -3, 3, -4, 4] : [-1, 1, -2, 2]) { if (cur <= 0) break; if (cols[sd].includes(l) && attempt(() => { l.ny = k * (l.h + 6); })) { better = true; break; } } }   /* shift one a step off its anchor's height (off a needle hub) */
    if (sides.length === 2 && cur > 0) {
      const [s0, s1] = sides, move = (l, from, to) => { cols[from] = cols[from].filter(x => x !== l); l.pick.side = to; cols[to] = byAnchor(to, cols[to].concat([l])); };
      for (const x of cols[s0].slice()) for (const y of cols[s1].slice()) { if (cur <= 0) break; if (cols[s0].includes(x) && cols[s1].includes(y) && attempt(() => { move(x, s0, s1); move(y, s1, s0); })) better = true; }
      for (const sd of [s0, s1]) for (const x of cols[sd].slice()) { if (cur <= 0) break; if (cols[sd].includes(x) && attempt(() => move(x, sd, sd === s0 ? s1 : s0))) better = true; }
    }
    if (!better) break;
  }
  if (keep) { tangle(); C.hard = hard; }
  C.tangle[1] = cur; return cur;
}
/* labels.off_step { "<label words>": ["<layer words>"] }: such a label is left out in the guide steps that add one of these layers, or whose text begins with these words ("=words": is exactly these words; "<words": only on a stage under 340 px; "free": outside the guide; "@<view> words": only in that view); off_step_narrow is the same on phone widths only */
/* labels.own_step { "<label words>": [views] }: such a label is shown in the guide step that adds its structure, and outside the guide in the views named */
function ownStep(C, lab) { const st = C.S.tour >= 0 && C.tour ? C.tour.steps[C.S.tour].st : null; return !!(st && st.words && (same(st.words, lab.text) || String(st.words).split(/,\s*/).some(w => same(w, lab.text)))); }
function labelVisible(C, lab) {
  const off = (lab.offStep || []).concat(C.narrow && lab.offNarrow || []).filter(w => w[0] !== '<' || C.W < 340).map(w => w.replace(/^</, '')).filter(w => w[0] !== '@' || w.startsWith('@' + C.S.view + ' ')).map(w => w.replace(/^@\S+ /, '')); if (off.includes('free') && C.S.tour < 0) return false; if (off.length && C.S.tour >= 0 && C.tour) { const adds = String(C.tour.steps[C.S.tour].adds).toLowerCase(); if (off.some(w => w[0] === '=' ? adds === w.slice(1).toLowerCase() : ownStep(C, { text: w }) || adds.startsWith(w.toLowerCase()))) return false; }
  if (lab.ownViews && !(C.S.tour >= 0 ? ownStep(C, lab) : lab.ownViews.includes(C.S.view))) return false;
  if (lab.kind === 'needle') return lab.needle.obj.visible;
  if (lab.kind === 'contrast') return !!(C.contrast && C.contrast.obj.visible);
  if (lab.kind === 'cath') return !!(C.cath && C.cath.grp.visible);
  if (lab.kind === 'probe') return !!(C.probe && C.probe.visible);
  if (lab.kind === 'deposit') return C.depAmt[lab.dep] > 0.06;
  if (lab.layers.size) { for (const id of lab.layers) { const L = C.layerById.get(id); if (!L || L.state === 'hidden') continue; if (lab.kind === 'rec' ? lab.recs.some(R => R.L === L && R.vis) : (L.recs.some(R => R.vis) || (L.paths || []).some(q => q.mesh.visible))) return true; } return false; }
  return true;
}
/* the visibility test asks the same question of every triangle of every structure: a search tree over each structure (made once, at its first test) answers it
   in a fraction of the time. The answer is the one three.js gives: the drawn parts only (geometry groups), each with the side its material shows. */
const TREES = new WeakMap();
function treeOf(g) {
  let T = TREES.get(g); if (T) return T; const p = g.attributes.position, ix = g.index, n = Math.floor((ix ? ix.count : p.count) / 3), V = new Float64Array(n * 9), c = new Float64Array(n * 3), order = new Uint32Array(n), box = [], kid = [];
  for (let i = 0; i < n; i++) { order[i] = i; for (let k = 0; k < 3; k++) { const v = ix ? ix.getX(i * 3 + k) : i * 3 + k; V[i * 9 + k * 3] = p.getX(v); V[i * 9 + k * 3 + 1] = p.getY(v); V[i * 9 + k * 3 + 2] = p.getZ(v); } for (let a = 0; a < 3; a++) c[i * 3 + a] = V[i * 9 + a] + V[i * 9 + 3 + a] + V[i * 9 + 6 + a]; }
  const make = (lo, hi) => { const id = kid.length / 3, b = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30], m = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30]; kid.push(-1, lo, hi);
    for (let q = lo; q < hi; q++) { const i = order[q]; for (let k = 0; k < 9; k++) { const x = V[i * 9 + k], a = k % 3; if (x < b[a]) b[a] = x; if (x > b[a + 3]) b[a + 3] = x; } for (let a = 0; a < 3; a++) { const x = c[i * 3 + a]; if (x < m[a]) m[a] = x; if (x > m[a + 3]) m[a + 3] = x; } }
    for (const x of b) box.push(x); if (hi - lo <= 6) return id;
    let ax = 0; for (let a = 1; a < 3; a++) if (m[a + 3] - m[a] > m[ax + 3] - m[ax]) ax = a; if (!(m[ax + 3] > m[ax])) return id;
    const at = (m[ax] + m[ax + 3]) / 2; let i = lo, j = hi - 1; while (i <= j) { if (c[order[i] * 3 + ax] < at) i++; else { const s = order[i]; order[i] = order[j]; order[j] = s; j--; } }
    if (i === lo || i === hi) { order.subarray(lo, hi).sort((x, y) => c[x * 3 + ax] - c[y * 3 + ax]); i = (lo + hi) >> 1; }
    make(lo, i); kid[id * 3] = make(i, hi); return id; };   /* the first half follows its parent directly; kid holds the second half */
  if (n) make(0, n); T = { n, V, order, box: Float64Array.from(box), kid: Int32Array.from(kid), side: new Uint8Array(n), groups: null, count: -1, mat: null }; TREES.set(g, T); return T;
}
/* does the ray o + d * s (s in world mm) meet a drawn triangle of this mesh between lo and hi? */
function rayMeets(mesh, o, d, lo, hi) {
  const g = mesh.geometry, T = treeOf(g), mt = mesh.material, many = Array.isArray(mt); if (!T.n || !mt) return false;
  if (T.groups !== g.groups || T.count !== g.groups.length || T.mat !== mt) { T.groups = g.groups; T.count = g.groups.length; T.mat = mt; T.side.fill(0); const set = (s, c, m) => { if (m) T.side.fill(m.side === THREE.BackSide ? 2 : m.side === THREE.DoubleSide ? 3 : 1, Math.max(0, Math.floor(s / 3)), Math.min(T.n, Math.floor((s + c) / 3))); }; if (many) for (const q of g.groups) set(q.start, q.count, mt[q.materialIndex]); else set(0, T.n * 3, mt); }
  const e = mesh.matrixWorld, I = rayMeets.I || (rayMeets.I = new THREE.Matrix4()); I.copy(e).invert(); const w = I.elements,
    ox = w[0] * o.x + w[4] * o.y + w[8] * o.z + w[12], oy = w[1] * o.x + w[5] * o.y + w[9] * o.z + w[13], oz = w[2] * o.x + w[6] * o.y + w[10] * o.z + w[14],
    dx = w[0] * d.x + w[4] * d.y + w[8] * d.z, dy = w[1] * d.x + w[5] * d.y + w[9] * d.z, dz = w[2] * d.x + w[6] * d.y + w[10] * d.z, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz, B = T.box, V = T.V, st = rayMeets.st || (rayMeets.st = new Int32Array(128)); let k = 0; st[k++] = 0;
  while (k) { const id = st[--k], b = id * 6; let a = (B[b] - 1e-4 - ox) * ix, z = (B[b + 3] + 1e-4 - ox) * ix, s = Math.min(a, z), f = Math.max(a, z);
    a = (B[b + 1] - 1e-4 - oy) * iy; z = (B[b + 4] + 1e-4 - oy) * iy; s = Math.max(s, Math.min(a, z)); f = Math.min(f, Math.max(a, z)); a = (B[b + 2] - 1e-4 - oz) * iz; z = (B[b + 5] + 1e-4 - oz) * iz; s = Math.max(s, Math.min(a, z)); f = Math.min(f, Math.max(a, z));
    if (s > f || f < lo || s > hi) continue; const q = T.kid[id * 3]; if (q >= 0) { st[k++] = q; st[k++] = id + 1; continue; }
    for (let j = T.kid[id * 3 + 1]; j < T.kid[id * 3 + 2]; j++) { const i = T.order[j], sd = T.side[i]; if (!sd) continue; const v = i * 9, x0 = V[v], y0 = V[v + 1], z0 = V[v + 2], e1x = V[v + 3] - x0, e1y = V[v + 4] - y0, e1z = V[v + 5] - z0, e2x = V[v + 6] - x0, e2y = V[v + 7] - y0, e2z = V[v + 8] - z0,
        px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det === 0 || (sd === 1 && det < 0) || (sd === 2 && det > 0)) continue;   /* det > 0: the front of the triangle faces the eye */
      const h = 1 / det, tx = ox - x0, ty = oy - y0, tz = oz - z0, u = (tx * px + ty * py + tz * pz) * h; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, r = (dx * qx + dy * qy + dz * qz) * h; if (r < 0 || u + r > 1) continue;
      const far = (e2x * qx + e2y * qy + e2z * qz) * h; if (far >= lo && far <= hi) return true; } }
  return false;
}
function occluded(C, p, layer, from, probe) {   /* from: another camera than the present one; probe: the probe may hide the point too */
  const cam = from || C.camera, wp = p.clone().applyMatrix4(C.block.matrixWorld), dir = wp.clone().sub(cam.position), dist = dir.length(), any = (list, lo, hi) => list.some(m => rayMeets(m, cam.position, dir, lo, hi)); dir.normalize();
  const on = R => R.mesh.visible && R.vis && R.L.state === 'solid' && R.T !== 'deposit' && R.geo.groups.length, objs = C.recs.filter(on).map(R => R.mesh); if (probe && C.probe && C.probe.visible) C.probe.traverse(o => { if (o.isMesh && o.visible) objs.push(o); });
  const hid = any(objs, 1, dist - 1.4); if (hid || !layer) return hid;
  /* a point of a layer (uncut block): a piece cut on the same face lies over it */
  return any(C.recs.filter(R => on(R) && R.list === 'pieces').map(R => R.mesh), dist - 1.4, dist + 0.6);
}
/* full: choose anchor and side for every label; otherwise only follow the anchors with the leader lines */
function drawCompass(C, full) {
  const d = C.dom, W = C.W, H = C.H, cam = C.camera;
  /* compass: six words, true in every rotation */
  if (d.comp) { const ax = C.compass, q = new THREE.Quaternion().copy(C.root.quaternion), cr = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), cu = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), cz = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2), R = C.narrow ? 26 : 34; let s = '';
    const ends = ax.map(a => { const v = a.v.clone().applyQuaternion(q); return { a, x: v.dot(cr), y: -v.dot(cu), z: v.dot(cz) }; }).sort((p, q2) => p.z - q2.z);
    /* every word stays inside the stage: its centre is moved in by what would be cut off at the edge (in the compass's own units) */
    if (full || !C.compBox || C.compBox.narrow !== C.narrow) { const r = d.comp.getBoundingClientRect(), sr = d.stage.getBoundingClientRect(); C.compBox = r.width ? { x: r.left - sr.left, y: r.top - sr.top, k: r.width / 128, narrow: C.narrow } : null; }
    const B = C.compBox, fs = C.narrow ? 9 : 10, tw = word => { const key = fs + ':' + word, m = C.compW || (C.compW = {}); if (m[key] == null) { const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.textContent = word; d.comp.appendChild(t); let w = 0; try { w = t.getComputedTextLength(); } catch (err) { w = 0; } t.remove(); m[key] = Math.max(w, word.length * fs * 0.62); } return m[key]; };
    for (const e of ends) { const far = e.z < -0.25 ? ' class="far"' : '', l = Math.hypot(e.x, e.y), k = l < 0.3 ? 0 : 1; if (!k) continue; let tx = e.x * (R + 6) + e.x / l * 14, ty = e.y * (R + 6) + e.y / l * 7;
      if (B && B.k > 0) { const hw = tw(e.a.word) / 2 + 2, hh = fs * 0.62, x0 = (3 - B.x) / B.k - 64 + hw, x1 = (W - 3 - B.x) / B.k - 64 - hw, y0 = (3 - B.y) / B.k - 64 + hh, y1 = (H - 3 - B.y) / B.k - 64 - hh; if (x0 <= x1) tx = clamp(tx, x0, x1); if (y0 <= y1) ty = clamp(ty, y0, y1); }
      s += `<line${far} x1="0" y1="0" x2="${(e.x * R).toFixed(1)}" y2="${(e.y * R).toFixed(1)}"/><text${far} x="${tx.toFixed(1)}" y="${ty.toFixed(1)}">${esc(e.a.word)}</text>`; }
    d.comp.innerHTML = s + '<circle r="2.2" fill="currentColor"/>'; }
}
function updateOverlay(C, full) {
  const d = C.dom, W = C.W, H = C.H, cam = C.camera; if (!cam || !C.labels || !W) return;
  C.block.updateWorldMatrix(true, false); const M = C.block.matrixWorld, tv = new THREE.Vector3();
  const P = p => { tv.copy(p).applyMatrix4(M).project(cam); return [(tv.x * 0.5 + 0.5) * W, (-tv.y * 0.5 + 0.5) * H]; };
  const camB = C.block.worldToLocal(cam.position.clone()), facing = c => !c.n || c.n.dot(tv.copy(camB).sub(c.p).normalize()) > (full ? 0.2 : 0.1);
  const fr = stageRects(C), on = C.S.labels && !C.hideOverlay; let svg = '';
  /* zoom lines from the small box on the still to the block */
  if (C.stillBoxRect && C.still && !C.hideZoom) {
    const s = C.shape.ext, w = C.man.box.w;
    const b = C.stillBoxRect, a = C.zoomAmt == null ? 1 : C.zoomAmt, B = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]], pts = [];
    for (const u of s.u) for (const v of s.v) for (const z of w) pts.push(P(new THREE.Vector3(u, v, z)));
    const all = pts.concat(B); let t1 = null, t2 = null;   /* the two outer tangents of the small box and the block */
    for (const q of B) for (const t of pts) { let pos = 0, neg = 0; for (const r of all) { const c = o2(q, t, r); if (c > 1) pos++; else if (c < -1) neg++; } if (!neg && !t1) t1 = [q, t]; else if (!pos && !t2) t2 = [q, t]; }
    if (t1 && t2) { const L = (p, q) => [p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a], e1 = L(t1[0], t1[1]), e2 = L(t2[0], t2[1]), f = n => n.toFixed(1), p1 = t1[0], p2 = t2[0];
      svg += `<polygon class="wedge" points="${f(p1[0])},${f(p1[1])} ${f(e1[0])},${f(e1[1])} ${f(e2[0])},${f(e2[1])} ${f(p2[0])},${f(p2[1])}"/><line class="zoom" x1="${f(p1[0])}" y1="${f(p1[1])}" x2="${f(e1[0])}" y2="${f(e1[1])}"/><line class="zoom" x1="${f(p2[0])}" y1="${f(p2[1])}" x2="${f(e2[0])}" y2="${f(e2[1])}"/>`; }
  }
  if (C.clearMarks && full && C.narrow && d.side && d.comp) { const q = d.stage.getBoundingClientRect(); if (C.stillRect && !d.still.hidden) d.side.style.maxWidth = Math.floor(W - C.stillRect.x - C.stillRect.w - 18) + 'px'; const g = d.side.getBoundingClientRect(); d.comp.style.top = (d.side.textContent && g.height ? Math.max(30, Math.round(g.bottom - q.top) - 8) : 30) + 'px'; }
  else if (C.clearMarks && full && !C.narrow) { d.comp.style.top = ''; d.side.style.maxWidth = ''; }
  /* things a leader line must not cross */
  const nd = []; for (const N of C.needles.concat(C.contrast ? [C.contrast] : [])) if (N.obj.visible) nd.push({ N, a: P(N.obj.position), b: P(N.obj.position.clone().addScaledVector(N.dir, (N.shaft || N.len) + 15 + 19)) });
  if (C.keepClear) for (const m of nd) { const N = m.N, at = k => N.obj.position.clone().addScaledVector(N.dir, (N.shaft || N.len) + 15 + k), e = 0.1, q = P(at(10)); m.h = { a: P(at(2)), b: P(at(20)), r: 2 + 3.2 * Math.max(...[[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => { const w = P(at(10).addScaledVector(V3(v), e)); return Math.hypot(w[0] - q[0], w[1] - q[1]) / e; })) }; }   /* the hub has a thickness */
  let prb = null; if (C.probe && C.probe.visible) { const pr = C.man.probe, x = V3(pr.long_axis), y = V3(pr.short_axis), z = V3(pr.normal), c = V3(pr.centre); prb = [1e9, 1e9, -1e9, -1e9]; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const h of [0, 100]) { const q = P(c.clone().addScaledVector(x, a * (pr.length_mm / 2 + 2)).addScaledVector(y, b * (pr.width_mm / 2 + 5)).addScaledVector(z, h)); prb[0] = Math.min(prb[0], q[0]); prb[1] = Math.min(prb[1], q[1]); prb[2] = Math.max(prb[2], q[0]); prb[3] = Math.max(prb[3], q[1]); } }
  const anchorOf = lab => lab.kind === 'contrast' ? [{ p: C.contrast.obj.position.clone().addScaledVector(C.contrast.dir, 1.2), n: null }] : lab.kind === 'needle' ? [{ p: lab.needle.obj.position.clone().addScaledVector(lab.needle.dir, (lab.needle.shaft || lab.needle.len) + 15 + 9), n: null }] : lab.kind === 'probe' ? [40, 26, 15].map((h, i) => ({ p: V3(C.man.probe.centre).addScaledVector(V3(C.man.probe.normal), h), n: null, w: i * 30 })) : lab.cands;
  const colW = C.narrow ? 104 : clamp(fr.x0 - (C.stillRect && !underStill(C) ? C.stillRect.x + C.stillRect.w + 24 : 0) - 22, 110, 215), xl = fr.x0 - 14, xr = fr.x1 + 14, yt = fr.y0 - 9, yb = fr.y1 + 9;
  if (full) {
    const tb = [1e9, 1e9, -1e9, -1e9]; { const s = C.shape.ext, w = C.man.box.w; for (const u of s.u) for (const v of s.v) for (const z of w) { const q = P(new THREE.Vector3(u, v, z)); tb[0] = Math.min(tb[0], q[0]); tb[1] = Math.min(tb[1], q[1]); tb[2] = Math.max(tb[2], q[0]); tb[3] = Math.max(tb[3], q[1]); } }
    const count = { l: 0, r: 0, t: 0, b: 0 }, sides = C.narrow ? ['t', 'b'] : ['l', 'r']; C.shownLabels = [];
    for (const lab of C.labels) {
      lab.pick = null; lab.held = null; const vis = on && labelVisible(C, lab) && (!C.narrow || lab.prio === 1 || (C.S.tour >= 0 && lab.on) || (lab.ownViews && ownStep(C, lab))); if (!vis) continue;
      if (lab.kind === 'needle') { lab.pick = { c: anchorOf(lab)[0], side: 'f' }; continue; }
      let best = null; const opts = [];
      for (const c of anchorOf(lab)) {
        if (c.only && c.only !== C.S.view) continue;   /* labels.anchor_views: a point for one named view */
        if (!facing(c)) continue; const A = P(c.p); if (A[0] < 2 || A[0] > W - 2 || A[1] < 2 || A[1] > H - 2) continue;
        for (const side of sides) {
          const E = side === 'l' ? [xl, A[1]] : side === 'r' ? [xr, A[1]] : side === 't' ? [A[0], yt] : [A[0], yb], I = side === 'l' ? A[0] - tb[0] : side === 'r' ? tb[2] - A[0] : side === 't' ? A[1] - tb[1] : tb[3] - A[1];
          let cost = Math.max(0, I) * 1.6 + Math.hypot(A[0] - E[0], A[1] - E[1]) * 0.25 + (c.w || 0) - Math.min(c.d || 1, 3) * 9 + count[side] * (C.narrow ? 46 : 12) + (C.narrow && side === 't' && count.t >= 3 ? 240 : 0);
          for (const n of nd) { if (segCross(A, E, n.a, n.b)) cost += 520; const ds = distSeg(A, n.a, n.b); if (ds < 10) cost += 220 - ds * 12; }
          if (prb && lab.kind !== 'probe' && segRect(A, E, prb)) cost += 300;
          if (lab.want && sides.some(k => lab.want.includes(k)) && !lab.want.includes(side)) cost += 1e5;   /* the definition names the other side */
          opts.push({ c, side, cost, A });
        }
      }
      /* the cheapest choice whose point can be seen: a hidden point falls through to the next one. The label's own anchor (definition or
         manifest) comes first whenever it can be seen from this view: it wins over the cost, which then only chooses the column */
      opts.sort((p, q) => (q.c.fixed ? 1 : 0) - (p.c.fixed ? 1 : 0) || p.cost - q.cost); const seen = new Map(); let tries = 0; if (C.clearMarks) { lab.dots = []; for (const o of opts) if (!lab.dots.some(q => q.c === o.c)) lab.dots.push(o); }
      for (const o of opts) { if (o.c.ray || !C.shape.side) { if (!seen.has(o.c)) { if (tries++ > 24) break; seen.set(o.c, occluded(C, o.c.p, !C.shape.side && o.c.R && o.c.R.list === 'zones')); } if (seen.get(o.c)) continue; } best = o; break; }
      if (best) { lab.pick = best; count[best.side]++; if (lab.want && lab.want.includes(best.side)) lab.held = best.side; }
    }
    /* sizes, then places */
    if (C.needleMoving) for (const lab of C.labels) if (lab.kind === 'needle') { const t = lab.needle.t < 0.999 ? C.needleMoving : lab.text; if (lab.el.textContent !== t) lab.el.textContent = t; }
    for (const lab of C.labels) { const e = lab.el; e.hidden = !lab.pick; if (!lab.pick) continue; e.style.maxWidth = (lab.pick.side === 'f' ? 190 : colW) + 'px'; e.className = 'cw3d-lab ' + (lab.pick.side === 'f' ? 'r' : lab.pick.side) + (lab.on ? ' on' : ''); }
    for (const lab of C.labels) if (lab.pick) { lab.w = lab.el.offsetWidth; lab.h = lab.el.offsetHeight; }
    /* a column (or, narrow, a row) is laid out in the order given; the first order is by the height (or across) of the anchors */
    const byAnchor = (side, a) => a.sort((p, q) => (side === 't' || side === 'b') ? p.pick.A[0] - q.pick.A[0] : p.pick.A[1] - q.pick.A[1]);
    /* a needle that runs through a column keeps a band of that column clear: a label goes above or below it, on the side of its own point */
    const hb = m => m.h ? Math.max(17, m.h.r + 1) : 17;
    const band = side => { const x0 = side === 'l' ? xl - colW : xr, x1 = side === 'l' ? xl : xr + colW, out = []; for (const m0 of nd) { const L0 = Math.hypot(m0.b[0] - m0.a[0], m0.b[1] - m0.a[1]) || 1, k = 1 + (((C.labels.find(l => l.needle === m0.N) || {}).w || 60) + 28) / L0, m = { a: m0.a, b: [m0.a[0] + (m0.b[0] - m0.a[0]) * k, m0.a[1] + (m0.b[1] - m0.a[1]) * k] }, lo = Math.min(m.a[0], m.b[0]), hi = Math.max(m.a[0], m.b[0]); if (hi < x0 + 2 || lo > x1 - 2 || hi - lo < 1) continue;   /* the needle and, beyond its hub, the place of its own label */
      const yAt = x => m.a[1] + (m.b[1] - m.a[1]) * clamp((x - m.a[0]) / (m.b[0] - m.a[0]), 0, 1), p = yAt(x0), q = yAt(x1); if (Math.abs(p - q) < 40) out.push([Math.min(p, q) - hb(m0), Math.max(p, q) + hb(m0)]); } return out; };
    const stack = (side, lo, hi, a) => { let y = lo, lim = hi; const bd = band(side), hitB = l => bd.find(b => l.y < b[1] && l.y + l.h > b[0]);
      for (const l of a) { l.y = Math.max(y, l.pick.A[1] - l.h / 2 + (l.ny || 0)); const b = hitB(l); if (b) l.y = l.pick.A[1] < (b[0] + b[1]) / 2 ? b[0] - l.h : b[1]; y = l.y + l.h + 5; }   /* above the band: the pass below makes room by moving the labels over it up */
      for (let i = a.length - 1; i >= 0; i--) { const l = a[i]; l.y = Math.max(lo, Math.min(l.y, lim - l.h)); const b = hitB(l); if (b && b[0] - l.h >= lo) l.y = b[0] - l.h; lim = l.y - 5; }
      for (const l of a) l.x = side === 'l' ? xl - l.w : xr; };
    const row = (side, a) => { const rows = a.length > 3 ? 2 : 1; let off = 0;
      const hs = [0, 1].slice(0, rows).map(r => a.filter((l, i) => i % rows === r).reduce((m, l) => Math.max(m, l.h), 0)), tot = hs.reduce((m, h) => m + h, 0) + 5 * (rows - 1);
      const y0 = side === 't' ? Math.max(yt, 4 + tot) : Math.min(yb, H - 4 - tot);   /* the rows stay inside the stage */
      for (let r = 0; r < rows; r++) { const b = a.filter((l, i) => i % rows === r); let x = 4; for (const l of b) { l.x = Math.max(x, l.pick.A[0] - l.w / 2); x = l.x + l.w + 4; } let lim = W - 4; for (let i = b.length - 1; i >= 0; i--) { const l = b[i]; l.x = Math.max(4, Math.min(l.x, lim - l.w)); lim = l.x - 4; }
        for (const l of b) l.y = side === 't' ? y0 - off - l.h : y0 + off; off += hs[r] + 5; }
      if (rows === 2) {   /* the leaders of the outer row pass the inner row: keep a corridor clear for each, where the row has room */
        const inner = a.filter((l, i) => i % 2 === 0), outer = a.filter((l, i) => i % 2 === 1), y0 = Math.min(...inner.map(l => l.y)), y1 = Math.max(...inner.map(l => l.y + l.h)), cor = [];
        for (const o of outer) { const f = fromOf(o), A = o.pick.A, xa = (yy => f[0] + (A[0] - f[0]) * clamp((yy - f[1]) / ((A[1] - f[1]) || 1), 0, 1)); cor.push([Math.min(xa(y0), xa(y1)) - 4, Math.max(xa(y0), xa(y1)) + 4]); }
        let x = 4; const pos = [];
        for (const l of inner) { const want = l.pick.A[0] - l.w / 2; let px = Math.max(x, want);
          for (let g = 0; g < 6; g++) { const c = cor.find(q => px < q[1] && px + l.w > q[0]); if (!c) break; const before = c[0] - l.w; px = before >= x && Math.abs(before - want) <= Math.abs(c[1] - want) ? before : c[1]; }
          pos.push(px); x = px + l.w + 4; }
        if (pos.every((px, i) => px + inner[i].w <= W - 4 && !cor.some(q => px < q[1] && px + inner[i].w > q[0]))) inner.forEach((l, i) => { l.x = pos[i]; });
      } };
    const lay = side => C.narrow ? row(side, cols[side]) : stack(side, side === 'l' ? 8 : 30, H - 8, cols[side]);
    const cols = {}; for (const l of C.labels) l.ny = 0; for (const sd of sides) { cols[sd] = byAnchor(sd, C.labels.filter(l => l.pick && l.pick.side === sd)); lay(sd); }
    const keep = C.keepClear && C.keepClear.map(lab => ({ lab, dot: lab.pick && lab.pick.side !== 'f' ? lab.pick.A : null, polys: (lab.secs || []).filter(q => q.R.vis && q.R.L.state === 'solid').flatMap(q => q.loops.map(g => g.map(P))), up: raised(C, lab, P) }));
    if (!C.clearMarks) untangle(C, sides, cols, lay, byAnchor, nd, prb, keep);   /* strict places are worked out afresh by placeClear */
    if (C.clearMarks) drawCompass(C, full), placeClear(C, { P, nd, prb, keep, sides, xl, xr, yt, yb, colW, facing });
    else if (C.leaveOut && C.hard) {   /* a fault that no order cures: the less important labels are left out of this view, in the order named, until it is cured; then each one that can come back does */
      const F = new Map(C.labels.filter(l => l.pick && l.pick.side !== 'f').map(l => [l, { side: l.pick.side, first: l.pick.side }])), off = new Set();
      const again = () => { for (const [l, f] of F) { l.pick.side = f.side; l.ny = 0; } for (const sd of sides) { cols[sd] = byAnchor(sd, [...F.keys()].filter(l => !off.has(l) && l.pick.side === sd)); lay(sd); } untangle(C, sides, cols, lay, byAnchor, nd, prb, keep); return C.hard; };
      const h0 = C.hard; let h = h0; for (const l of C.leaveOut) { if (!h) break; if (!F.has(l) || l.on) continue; off.add(l); h = again(); }
      if (h < h0) { for (const l of [...off]) { off.delete(l); if (again() > h) off.add(l); } again(); } else { off.clear(); again(); }
      for (const l of off) { l.pick = null; l.el.hidden = true; }
    }
    for (const lab of C.labels) if (lab.pick && lab.pick.side !== 'f') lab.el.className = 'cw3d-lab ' + lab.pick.side + (lab.on ? ' on' : '');
    C.shownLabels = C.labels.filter(l => l.pick).map(l => l.text);
    /* numbers on bone */
    for (const nm of C.numbers) { nm.pick = null; if (!on || !nm.R.vis || nm.R.L.state !== 'solid') { nm.el.hidden = true; continue; } for (const c of nm.cands) { if (!facing(c)) continue; if (c.ray && occluded(C, c.p)) continue; nm.pick = c; break; } nm.el.hidden = !nm.pick; if (nm.pick) { nm.w = nm.el.offsetWidth; nm.h = nm.el.offsetHeight; } }
  }
  /* follow: first the labels in the columns (fixed places, the leaders follow their points), then the needle labels, which travel with
     their hubs and keep clear of everything placed before them */
  const obst = [], segs = [], hubs = [];
  for (const lab of C.labels) {
    const pk = lab.pick, e = lab.el; if (!pk || !on) { if (!e.hidden) e.hidden = true; continue; }
    if (pk.side === 'f') { hubs.push(lab); continue; }
    if (!facing(pk.c) || (C.clearMarks && C.clearMarks.seen && pk.c.part && occluded(C, pk.c.p, false, null, true))) { e.hidden = true; continue; }
    const A = P(pk.c.p), from = fromOf(lab, A);
    e.hidden = false; e.style.transform = `translate(${lab.x.toFixed(1)}px,${lab.y.toFixed(1)}px)`; obst.push({ x: lab.x, y: lab.y, w: lab.w, h: lab.h }); if (C.keepClear) obst.push({ x: A[0] - 5, y: A[1] - 5, w: 10, h: 10 }); segs.push([from, A]);
    if (lab.kind === 'deposit' && +((C.def || {}).labels || {}).deposit_ring > 0) {   /* labels.deposit_ring <px>: a deposit is marked with an open ring, so that a small pool still shows inside it; the line ends on the ring */
      const q = +C.def.labels.deposit_ring, dx = from[0] - A[0], dy = from[1] - A[1], n = Math.hypot(dx, dy) || 1, k = Math.min(q, n);
      svg += `<line class="ld${lab.on ? ' on' : ''}" x1="${from[0].toFixed(1)}" y1="${from[1].toFixed(1)}" x2="${(A[0] + dx / n * k).toFixed(1)}" y2="${(A[1] + dy / n * k).toFixed(1)}"/><circle class="ld${lab.on ? ' on' : ''}" cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="${q}"/>`; continue; }
    svg += `<line class="ld${lab.on ? ' on' : ''}" x1="${from[0].toFixed(1)}" y1="${from[1].toFixed(1)}" x2="${A[0].toFixed(1)}" y2="${A[1].toFixed(1)}"/><circle class="dot${lab.on ? ' on' : ''}" cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="${C.narrow && +((C.def || {}).labels || {}).narrow_dot > 0 ? +C.def.labels.narrow_dot : (C.clearMarks && C.clearMarks.dot) || 2.6}"/>`;
  }
  for (const nm of C.numbers) { if (!nm.pick || !on) { if (!nm.el.hidden) nm.el.hidden = true; continue; } if (!facing(nm.pick)) { nm.el.hidden = true; continue; } const A = P(nm.pick.p); nm.el.hidden = false; nm.el.style.transform = `translate(${(A[0] - nm.w / 2).toFixed(1)}px,${(A[1] - nm.h / 2).toFixed(1)}px)`; obst.push({ x: A[0] - nm.w / 2, y: A[1] - nm.h / 2, w: nm.w, h: nm.h }); }
  if (hubs.length) {
    /* fixed furniture: the still picture, the side word and the compass (client rects: the compass is an SVG element and has no offsetWidth) */
    if (C.stillRect && !d.still.hidden) obst.push({ x: C.stillRect.x - 4, y: C.stillRect.y - 4, w: C.stillRect.w + 8, h: C.stillRect.h + 8 });
    const sr = d.stage.getBoundingClientRect();
    for (const f of [d.side, d.comp]) { if (!f || f.hidden) continue; if (f === d.side && !f.textContent) continue; const r = f.getBoundingClientRect(); if (!r.width) continue; obst.push({ x: r.left - sr.left - 4, y: r.top - sr.top - 4, w: r.width + 8, h: r.height + 8 }); }
    for (const lab of hubs) {   /* the label of a needle travels with its hub */
      const e = lab.el, N = lab.needle || C.contrast; let ht = (N.shaft || N.len) + 15 + 16.6, hub = P(lab.pick.c.p = N.obj.position.clone().addScaledVector(N.dir, ht)); while (ht > 6 && (hub[0] < 8 || hub[0] > W - 8 || hub[1] < 8 || hub[1] > H - 8)) { ht -= 3; hub = P(lab.pick.c.p = N.obj.position.clone().addScaledVector(N.dir, ht)); }   /* the leader ends on the coloured cap (the clear hub can be too faint against pale skin to carry it); a cap outside the picture: the last part of the needle that shows */
      const tip = P(N.obj.position), dx = hub[0] - tip[0], dy = hub[1] - tip[1], l = Math.hypot(dx, dy) || 1;
      const pxmm = Math.max(...[[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(a => { const q = P(lab.pick.c.p.clone().add(new THREE.Vector3(a[0], a[1], a[2]))); return Math.hypot(q[0] - hub[0], q[1] - hub[1]); })), capE = P(N.obj.position.clone().addScaledVector(N.dir, (N.shaft || N.len) + 15 + 19.85));
      const hubD = ht < (N.shaft || N.len) + 31.6 ? 30 : Math.max(30, (capE[0] - hub[0]) * dx / l + (capE[1] - hub[1]) * dy / l + 3.2 * pxmm + 8, 5.6 * pxmm + 8);   /* beyond the cap, and beyond the wings where the needle points at the eye */
      const cx = hub[0] + dx / l * hubD, cy = hub[1] + dy / l * (hubD > 30 ? hubD + lab.h / 2 * Math.abs(dy / l) : 26), right0 = dx >= 0;
      const cX = x => clamp(x, 4, W - lab.w - 4), cY = y => C.narrow ? clamp(y, yt + 4, Math.max(yt + 4, yb - lab.h - 8)) : clamp(y, 4, H - lab.h - 4), at = (right, ox, oy) => [cX((right ? cx : cx - lab.w) + ox), cY(cy - lab.h / 2 + oy)];
      const wx = new THREE.Vector3(1, 0, 0).applyQuaternion(N.obj.quaternion), wc = N.obj.position.clone().addScaledVector(N.dir, (N.shaft || N.len) + 15 + 8.2), wA = P(wc.clone().addScaledVector(wx, 5.25)), wB = P(wc.clone().addScaledVector(wx, -5.25));
      const shE = P(N.obj.position.clone().addScaledVector(N.dir, (N.shaft || N.len) + 15)), whole = ht >= (N.shaft || N.len) + 31.6 - 1e-6, rocking = !!C.clearMarks && !full && C.S.sway && !C.camTween && !C.S.playing && !C.glide;
      const own = (x, y) => { if (C.clearMarks) { const r1 = 0.4 * pxmm + 0.7 + (C.clearMarks.needle || 0), r2 = 3.4 * pxmm + 1, r3 = 2.3 * pxmm + 1, bx = g => [x - g, y - g, x + lab.w + g, y + lab.h + g]; return segRect(tip, shE, bx(r1)) || segRect(shE, capE, bx(r2)) || segRect(wA, wB, bx(r3)); }   /* the same measure as in placeClear */
        const g = 3.2 * pxmm, g2 = 2.3 * pxmm + 2; return segRect(tip, capE, [x - g, y - g, x + lab.w + g, y + lab.h + g]) || segRect(wA, wB, [x - g2, y - g2, x + lab.w + g2, y + lab.h + g2]); };   /* over its own needle: shaft, hub and cap, or the wings of the hub */
      const clash = (x, y) => { let s = 0; const r = [x, y, x + lab.w, y + lab.h], from = [clamp(hub[0], x, x + lab.w), clamp(hub[1], y, y + lab.h)];
        for (const o of obst) { const ox = Math.min(x + lab.w, o.x + o.w) - Math.max(x, o.x), oy = Math.min(y + lab.h, o.y + o.h) - Math.max(y, o.y); if (ox > -5 && oy > -5) s += 5000 + Math.max(ox, 0) * Math.max(oy, 0) * 4; }   /* on another label, or nearer to it than the labels of a column are to each other */
        if (own(x, y)) s += 900;   /* over its own needle */
        for (const g of segs) { if (segCross(from, hub, g[0], g[1])) s += 900; if (segRect(g[0], g[1], r)) s += 700; }
        for (const o of obst) if (Math.hypot(from[0] - hub[0], from[1] - hub[1]) > 3 && segRect(from, hub, [o.x + 1, o.y + 1, o.x + o.w - 1, o.y + o.h - 1])) s += 700;   /* its own leader through another label */
        for (const m of nd) if (m.N !== N && (segRect(m.a, m.b, r) || segCross(from, hub, m.a, m.b))) s += 400;
        if (prb) { const ox = Math.min(x + lab.w, prb[2]) - Math.max(x, prb[0]), oy = Math.min(y + lab.h, prb[3]) - Math.max(y, prb[1]); if (ox > 0 && oy > 0) s += ox * oy * 0.5; }   /* rather not over the probe */
        return s; };
      let x, y, right = lab.fright == null ? right0 : lab.fright;
      if (!full && lab.foff) { x = cX(hub[0] + lab.foff[0]); y = cY(hub[1] + lab.foff[1]); }
      if (full && lab.set) { x = lab.x; y = lab.y; right = lab.fright; lab.set = false; lab.fclash = clash(x, y); }
      else if (full || !lab.foff || !rocking && (clash(x, y) > (lab.fclash || 0) + 300 || own(x, y))) {   /* while the block only rocks the place holds: it was tried at both ends */   /* where it would cover something, the nearest free place, up the screen first (away from the block) */
        let best = null; const step = lab.h + 6;
        search: for (const rt of [right0, !right0]) for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6]) for (const ox of [0, rt ? 36 : -36, rt ? -36 : 36]) {
          const q = at(rt, ox, k * step), pen = Math.abs(k) * step * (k > 0 ? 1.4 : 1) + Math.abs(ox) * 1.3 + (rt !== right0 ? 60 : 0), cl = clash(q[0], q[1]), c = pen + cl;
          if (!best || c < best.c) best = { c, cl, q, rt }; if (best.c === 0) break search; }
        [x, y] = best.q; right = best.rt; lab.foff = [x - hub[0], y - hub[1]]; lab.fright = right; lab.fclash = best.cl;
      }
      if (C.clearMarks && whole) { const o = own(x, y); if (full || o) lab.foffOut = o; if (o || rocking && lab.foffOut) { e.hidden = true; continue; } }   /* never over its hub; once out, out until the next full placing: it does not blink */
      else if (own(x, y) && Math.hypot(clamp(hub[0], x, x + lab.w) - hub[0], clamp(hub[1], y, y + lab.h) - hub[1]) > 3) { e.hidden = true; continue; }   /* no free place clear of its own needle: no label rather than a label over the needle (the label that sits on the needle because the hub is outside the picture has no leader and stays) */
      lab.x = x; lab.y = y; obst.push({ x, y, w: lab.w, h: lab.h });
      e.className = 'cw3d-lab ' + (right ? 'r' : 'l') + (lab.on ? ' on' : '');
      e.hidden = false; e.style.transform = `translate(${lab.x.toFixed(1)}px,${lab.y.toFixed(1)}px)`;
      const from = [clamp(hub[0], lab.x, lab.x + lab.w), clamp(hub[1], lab.y, lab.y + lab.h)]; if (Math.hypot(from[0] - hub[0], from[1] - hub[1]) > 3) { svg += `<line class="ld${lab.on ? ' on' : ''}" x1="${from[0].toFixed(1)}" y1="${from[1].toFixed(1)}" x2="${hub[0].toFixed(1)}" y2="${hub[1].toFixed(1)}"/>`; segs.push([from, hub]); }
    }
  }
  d.lines.innerHTML = svg;
  drawCompass(C, full);
}

/* ====================================================================================================================
   11. FIGURE WORDS: the definition of the block (labels, tour captions, key lines), or plain words from the manifest
   ==================================================================================================================== */
const clean0 = s => noPaths(String(s == null ? '' : s)).replace(/\s*\([^()]*\b[\w.-]+\.(?:json|js|bin|md|blend|wasm)\b[^()]*\)/g, '').replace(/\b[\w./-]+\.(?:json|js|bin|md|blend|wasm)\b/g, 'the model data').replace(/^[\w-]+\.html, the page's own text/, "This page's own text").replace(/\s{2,}/g, ' ').trim();
const clean = s => pub(clean0(s));
const normA = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(the|a|an|of|muscle|muscles)\b/g, ' ').replace(/(es|s)\b/g, '').replace(/\s+/g, ' ').trim();
const hasWords = (hay, t) => t.length >= 3 && (' ' + hay + ' ').includes(' ' + t + ' ');
async function loadDef(C) {
  let d = C.opts.def || C.man.figure || null, top = {};
  if (typeof d === 'string') { try { d = await getJSON(new URL(d, document.baseURI).href); } catch (e) { d = null; } }
  if (d && Array.isArray(d.blocks)) { top = d; d = d.blocks.find(b => b.id === C.man.id) || d.blocks.find(b => String(C.man.id).startsWith(b.id)) || null; } else if (Array.isArray(d)) d = d.find(b => b.id === C.man.id) || d.find(b => String(C.man.id).startsWith(b.id)) || null;
  C.def = d; C.defTop = top; scrub(C.def);
}
function matchLayers(C, token) {
  const t = normA(token), out = new Set(); if (!t) return out; const def = C.def || {};
  for (const L of C.layers) {
    if (same(token, L.name) || same(token, L.full)) out.add(L.id);
    for (const R of L.recs) if (same(token, R.rec.label) || same(token, R.rec.name) || hasWords(normA(R.rec.label), t) || hasWords(normA(R.rec.name), t) || normA(R.rec.kind) === t) out.add(L.id);
    for (const q of L.paths || []) if (hasWords(t, normA(q.kind)) || hasWords(normA(q.p.name), t)) out.add(L.id);
  }
  if (!out.size && def.layers) { const dl = def.layers.find(l => same(token, l.name)); if (dl && dl.data_name) { const ids = String(dl.data_name).split(/[^A-Za-z0-9_]+/); for (const R of C.recs) if (ids.includes(R.id)) out.add(R.L.id); } }
  return out;
}
function captionOf(C) {
  const man = C.man, def = C.def || {}, top = C.defTop || {}, st = man.still || {}, child = def.population ? def.population === 'child' : /child|infant|baby/i.test((st.body && st.body.label) || '');
  let cap = (man.captions && (child ? man.captions.child_page : man.captions.adult_page)) || def.caption || top.caption_child || 'Illustrative. Not to scale. Draft awaiting review.';
  if (man.closed_up && man.closed_up.on && !/closed up/i.test(cap)) cap += ' Layers closed up; not to scale.';
  return cap;
}
function buildTour(C) {
  const man = C.man, def = C.def || {}, N0 = C.needles[0], steps = [], all = C.layers.map(L => L.id); C.tourWarnings = [];
  let src = def.tour;
  if (!src) {   /* plain words from the manifest */
    src = C.layers.filter(L => (man.layer_order || []).includes(L.id)).map(L => ({ adds: L.name, caption: L.full + '.' })); src.push({ adds: 'Probe', caption: 'The probe on the skin.' });
    if (N0) { for (const s of N0.stops) if (s.show === 'label' || !s.real) src.push({ adds: 'Needle, tip in ' + bare(s.label).split('. ')[0], caption: 'Tip in ' + low1(bare(s.label).split('. ')[0]) + '.' }); src.push({ adds: 'Needle at its endpoint', caption: 'The needle at its endpoint.' }); }
    if ((man.deposits || []).length) src.push({ adds: 'Local anaesthetic', caption: man.deposits[0].label + '. Spread shown is illustrative.' });
    src.push({ adds: 'Whole block, free turning', caption: C.caption });
  }
  const stillCap = (def.patient_still && def.patient_still.caption) || (C.still && C.still.label) || '';
  steps.push({ adds: 'The patient and the probe', caption: 'Where the probe rests on the patient. The box marks the block of tissue that is shown enlarged beside it.', small: stillCap, cite: [], st: { intro: true, layers: [], probe: false, nt: -1, g: 0 } });
  let layers = [], probe = false, nt = -1, g = 0, ni = 0;
  for (const t of src) {
    const a = String(t.adds || ''), ex = {}; let m;
    if (norm(a) === 'probe') { probe = true; ex.light = ['probe']; }
    else if ((m = /^needle,?\s+tip in\s+(.+)$/i.exec(a)) && N0) { const s = N0.stops.find(q => same(m[1], q.label) || same(m[1], bare(q.label).split('. ')[0])); nt = s ? (s.from + Math.min(s.to, 1)) / 2 : Math.max(nt, 0.1); ex.stop = s ? s.id : null; if (!s) C.tourWarnings.push('step ' + (steps.length + 1) + ' names a needle stop the needle does not cross: "' + m[1] + '"'); }
    else if (/^needle,?\s+(second|next)\s+stop/i.test(a) && C.needles[ni + 1] && C.needles[ni + 1].n.continues === C.needles[ni].id) { ni++; nt = 1; g = 0; }   /* the same needle taken on to its next stop */
    else if (/^needle at its endpoint/i.test(a)) nt = 1;
    else if (/^contrast needle/i.test(a)) { ex.contrast = true; if (nt < 0) nt = 1; }
    else if (/^local anaesthetic/i.test(a)) { g = /first stage/i.test(a) ? 0.45 : 1; nt = 1; ex.light = ['deposit']; }
    else if (/^the target plane/i.test(a)) ex.plane = true;
    else if (/^catheter/i.test(a) && C.cath) { ex.cath = true; nt = 1; g = 1; }
    else if (/^whole block/i.test(a)) { layers = all.slice(); probe = true; if (N0) nt = 1; g = 1; ex.free = true; }
    else { let ids = matchLayers(C, a); if (!ids.size) for (const tok of a.split(/\s+and\s+|,\s*/)) for (const id of matchLayers(C, tok.replace(/^the\s+/i, ''))) ids.add(id); for (const id of ids) if (!layers.includes(id)) layers.push(id); ex.light = [...ids]; ex.words = a;
      if (!ids.size) C.tourWarnings.push('step ' + (steps.length + 1) + ' names nothing in the block: "' + a + '"'); }
    /* "without": a layer that an earlier step brought in and this step alone leaves out, so that what lies behind it can be seen */
    const out = t.without ? matchLayers(C, String(t.without)) : new Set(); if (t.without && !out.size) C.tourWarnings.push('step ' + (steps.length + 1) + ' leaves out nothing in the block: "' + t.without + '"');
    steps.push({ adds: a, caption: t.caption || '', cite: t.cite || [], st: Object.assign({ layers: layers.filter(id => !out.has(id)), probe, nt, g, ni }, ex) });
  }
  /* a part no step names comes in with the layer it lies in (its cut group), a ligament with the bone, anything else with the deepest layer */
  /* a layer that gathers parts of several depths (the loose sheets of the source) never comes in whole: each part waits for its own depth */
  const mixed = new Set(C.layers.filter(L => new Set(L.recs.map(R => R.rec.cut_group || L.id)).size > 1).map(L => L.id));
  for (const s of steps) if (!s.st.free) s.st.layers = s.st.layers.filter(id => !mixed.has(id));
  const named = new Set(); for (const s of steps) if (!s.st.free) s.st.layers.forEach(id => named.add(id));
  const host = new Map(), bone = C.layers.find(L => L.recs.some(R => R.T === 'bone')), last = [...(man.layer_order || [])].reverse().find(id => named.has(id));
  for (const R of C.recs) if (!named.has(R.L.id)) host.set(R.id, named.has(R.rec.cut_group) ? R.rec.cut_group : (R.rec.kind === 'ligament' && bone && named.has(bone.id)) ? bone.id : (R.T === 'muscle' && [...named].reverse().find(id => C.layerById.get(id).recs.some(q => q.T === 'muscle'))) || last);
  C.tour = { steps, host };
}
/* contrast needle ("not here"): from the same entry to the tip the manifest's needle.contrast record gives (built on the first bone met, on_bone true); a record not on bone is slid back along its ray to the first bone */
function buildContrast(C) {
  const def = C.def || {}, N0 = C.needles[0]; if (!N0) return;
  const cn = (def.needles || []).find(n => n.role === 'contrast'), list = (N0.n.contrast || []).map(c => Object.assign({}, c, { label: c.label || (cn && cn.name) || 'Not here' })); if (!list.length) return;   /* only from the manifest's needle.contrast records (built and tested by build_cutaway.py); nothing block-specific here */
  const ref = V3(list[0].tip); if (C.shape.axis === 'v') ref.y = C.shape.at; else ref.x = C.shape.at;
  let tip = ref.clone();
  if (!list[0].on_bone) {   /* an old reference point in the air: slide it back along the ray from the skin to the first bone met */
    C.block.updateWorldMatrix(true, true); const ray = new THREE.Raycaster(), o = N0.entry.clone().applyMatrix4(C.block.matrixWorld), t = ref.clone().addScaledVector(new THREE.Vector3(0, 0, 1), -1.2).applyMatrix4(C.block.matrixWorld), dir = t.clone().sub(o).normalize();
    ray.set(o, dir); ray.far = o.distanceTo(t) + 12; const bones = C.recs.filter(R => R.T === 'bone').map(R => R.mesh), hit = ray.intersectObjects(bones, false)[0];
    const tipW = hit ? hit.point.clone().addScaledVector(dir, -0.5) : ref.clone().applyMatrix4(C.block.matrixWorld); tip = C.block.worldToLocal(tipW.clone());
  }
  const entry = N0.entry.clone(), d2 = entry.clone().sub(tip).normalize(), len = entry.distanceTo(tip), obj = needleObject(len + 15, { grey: true });
  let x = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), d2); if (x.lengthSq() < 1e-6) x.set(0, 1, 0); x.normalize(); obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(d2, x), d2)); obj.position.copy(tip); obj.userData.U.uIn.value = len; obj.visible = false; C.block.add(obj);
  C.contrast = { obj, dir: d2, len, tip, label: list[0].label || 'Not here' };
  const b = document.createElement('button'); b.type = 'button'; b.className = 'cw3d-lab'; b.textContent = C.contrast.label; b.hidden = true; C.dom.labs.appendChild(b); C.labels.push({ text: C.contrast.label, kind: 'contrast', layers: new Set(), cands: [], prio: 1, el: b, on: false });
}

/* optional catheter (manifest key "catheters"; a manifest without it draws exactly as before): a thin tube along the given points,
   droplets of local anaesthetic at its tip and a fixation mark at the skin. Shown only in its own view (the Catheter button, or a
   guide step whose adds begins "Catheter"); the needle is hidden there and its local anaesthetic is shown fully spread. */
const cathOn = C => !!C.cath && (C.S.tour >= 0 && C.tour ? !!C.tour.steps[C.S.tour].st.cath : !!C.S.cath);
function buildCatheters(C) {
  C.cath = null; const c = (C.man.catheters || []).find(k => k && Array.isArray(k.points) && k.points.length > 1); if (!c) return;
  const grp = new THREE.Group(); grp.visible = false; C.block.add(grp);
  const mat = (col, o) => new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.35, metalness: 0 }, o || {}));
  const pts = c.points.map(V3), r = +c.radius_mm > 0 ? +c.radius_mm : 0.45; grp.add(new THREE.Mesh(tubeGeometry([pts], r, 12), mat(c.colour || '#EEF0F2')));
  if (+c.tip_mm > 0 && c.tip_colour) { const tip = [pts[pts.length - 1]]; let s = 0; for (let i = pts.length - 1; i > 0 && s < +c.tip_mm; i--) { tip.unshift(pts[i - 1]); s += pts[i].distanceTo(pts[i - 1]); } grp.add(new THREE.Mesh(tubeGeometry([tip], r * 1.05, 12), mat(c.tip_colour))); }
  const dr = c.drops || {}, dm = mat(dr.colour || SWATCH.deposit, { transparent: true, opacity: 0.9, roughness: 0.15 });
  for (const q of dr.items || []) { const m = new THREE.Mesh(new THREE.SphereGeometry(+q.r > 0 ? +q.r : 0.3, 14, 10), dm); m.position.copy(V3(q.p)); grp.add(m); }
  const fx = c.fixation || {};
  if (fx.at && fx.normal && +fx.glue_radius_mm > 0) { const t = +fx.glue_thickness_mm > 0 ? +fx.glue_thickness_mm : 0.3, g = new THREE.Mesh(new THREE.CylinderGeometry(+fx.glue_radius_mm, +fx.glue_radius_mm * 1.08, t, 32), mat(fx.glue_colour || '#DCE7EC', { transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false }));
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(fx.normal).normalize()); g.position.copy(V3(fx.at)); g.renderOrder = 7; grp.add(g); }
  const sm = mat(fx.suture_colour || '#27355F', { roughness: 0.5 }), sr = +fx.suture_radius_mm > 0 ? +fx.suture_radius_mm : 0.12;
  for (const line of fx.sutures || []) if (Array.isArray(line) && line.length > 1) grp.add(new THREE.Mesh(tubeGeometry([line.map(V3)], sr, 8), sm));
  for (const k of fx.knots || []) { const m = new THREE.Mesh(new THREE.SphereGeometry(sr * 2.4, 12, 8), sm); m.position.copy(V3(k)); grp.add(m); }
  const lab = (text, ps) => { if (!text || !ps.length) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'cw3d-lab'; b.textContent = text; b.hidden = true; C.dom.labs.appendChild(b); C.labels.push({ text, kind: 'cath', layers: new Set(), cands: [], cpts: ps.map(V3), prio: 1, el: b, on: false }); };
  lab(c.label, c.label_points || []); lab(dr.label, dr.label_points || []); lab(fx.label, fx.label_points || []);
  C.cath = { c, grp, caption: c.caption || c.label || '' };
}

/* ====================================================================================================================
   12. STATE: what is shown
   ==================================================================================================================== */
function tween(C, ref, to, ms, done) {
  C.tweens = C.tweens.filter(t => t.ref !== ref);
  if (!ms || C.reduce) { ref.value = to; if (done) done(); C.dirty = true; return; }
  C.tweens.push({ ref, from: ref.value, to, t0: performance.now(), ms, done }); C.dirty = true;
}
function syncVis(C, ms) {
  const tour = C.S.tour >= 0 ? C.tour.steps[C.S.tour].st : null;
  for (const R of C.recs) {
    const L = R.L, tv = !tour || tour.free || tour.layers.includes(L.id) || tour.layers.includes(C.tour.host.get(R.id)) || R.T === 'deposit';
    const want = !!R.any && L.state !== 'hidden' && tv && !(tour && tour.intro) && (R.T !== 'deposit' || C.depAmt[R.dep] > 0.004), ghost = L.state === 'ghost';
    for (const m of new Set(R.mats)) { const tr = ghost || m.userData.cw === 'DEP'; if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; } }
    if (want !== R.vis || (want && !R.mesh.visible)) { R.vis = want; if (want) R.mesh.visible = true; tween(C, R.uFade, want ? 1 : 0, R.T === 'deposit' ? 0 : ms, () => { if (!R.vis) R.mesh.visible = false; }); }
    else if (!want && !C.tweens.some(t => t.ref === R.uFade)) R.mesh.visible = false;
  }
  for (const L of C.layers) { if (L.u.uGhost) L.u.uGhost.value = L.state === 'ghost' ? 1 : 0; for (const q of L.paths || []) { q.mesh.visible = q.any && L.state !== 'hidden' && (!tour || tour.free || tour.layers.includes(L.id)) && !(tour && tour.intro); q.mat.opacity = L.state === 'ghost' ? 0.28 : 1; q.mat.depthWrite = L.state !== 'ghost'; } }
  const pOn = C.S.probe && !(tour && !tour.probe) && !cathOn(C);
  if (C.probe) { C.probe.visible = pOn; C.G.shared.uProbeOn.value = pOn ? 1 : 0; } if (C.beam) C.beam.visible = pOn && C.S.beam && !!C.shape.side;
  if (C.cath) C.cath.grp.visible = cathOn(C);
  C.needFull = true; C.dirty = true;
}
function setDep(C, k, g) {
  C.depAmt[k] = g; if (k < 3) C.G.shared.uPartAmt.value.setComponent(k, g);
  for (const R of C.depLayer.recs) if (R.dep === k) { R.uGrow.value = g; const on = !!R.any && g > 0.004 && C.depLayer.state !== 'hidden'; if (on !== R.vis) { R.vis = on; R.mesh.visible = on; R.uFade.value = 1; C.needFull = true; } }
}
/* the timeline: every needle in turn goes from the skin to its endpoint, then its local anaesthetic spreads */
const T_NEEDLE = 0.6, T_DEP = 0.64;
/* where a needle starts its travel, as a share of its line. A needle that continues another starts at the stop before (its distance along the line);
   with "restart" (0 to 1) it starts at that share instead: withdrawn to just under the skin and redirected, or, with 0, put in anew. */
const hasRestart = N => Number.isFinite(N.n.restart);
function needleFrom(C, i) {
  const N = C.needles[i], pv = i > 0 && N.n.continues && N.n.continues === C.needles[i - 1].id ? C.needles[i - 1] : null;
  return !pv ? 0 : hasRestart(N) ? clamp(N.n.restart, 0, 1) : Math.min(1, pv.len / N.len);
}
function setTimeline(C, x, keep) {
  const n = C.needles.length; if (!n) return; x = clamp(x, 0, n); C.S.x = x; const tour = C.S.tour >= 0 ? C.tour.steps[C.S.tour].st : null;
  let act = clamp(Math.ceil(x - 1e-9) - 1, 0, n - 1), lit = null, capt = '', small = '';
  C.needles.forEach((N, i) => { const s = clamp(x - i, 0, 1), t = Math.min(1, s / T_NEEDLE), g = ease(clamp((s - T_DEP) / (1 - T_DEP), 0, 1));
    const pv = i > 0 && N.n.continues && N.n.continues === C.needles[i - 1].id ? C.needles[i - 1] : null, t0 = needleFrom(C, i);   /* the same needle taken on: it starts at the stop before, or where its own "restart" says */
    N.on = (i === 0 || x > i) && !(tour && tour.nt < 0); N.obj.visible = N.on; N.place(N, pv ? t0 + (1 - t0) * t : t); if (pv && N.on) pv.obj.visible = false; for (const k of N.deps) setDep(C, k, N.on ? g : 0); N.g = g; });
  const N = C.needles[act], pre = n > 1 ? bare(N.label) + ': ' : '';
  for (const R of C.recs) R.uLit.value = R.planeLit || 0;
  for (const lab of C.labels) lab.on = false;
  if (N.on) {
    if (N.g > 0.004) { const d = C.man.deposits[N.deps[0]]; capt = pre + (d ? clean(d.label) + '. ' : '') + 'Spread is illustrative.'; const lab = C.labels.find(l => l.kind === 'deposit' && l.dep === N.deps[0]); if (lab) lab.on = true; }
    else if (N.t >= 0.999) { const e = N.n.endpoint || {}, d = C.man.deposits[N.deps[0]]; capt = pre + 'Tip at its endpoint' + (e.label ? '. ' + clean(e.label) + '.' : d && d.plane ? ', ' + clean(d.plane) + '.' : '.'); }
    else if (N.t <= 0.001) capt = pre + 'Tip at the skin.';
    else { let s = null; for (const q of N.stops) if (N.t >= q.from - 1e-6) s = q; if (s) { const nm = bare(s.label).split('. ')[0]; capt = pre + 'Tip in ' + low1(nm) + '.'; small = s.real ? '' : 'Drawn layer, illustrative.'; lit = s; } }
  }
  if (lit) { const R = C.recById.get(lit.id); if (R) R.uLit.value = Math.max(R.uLit.value, 0.42); const lab = C.labels.find(l => (l.kind === 'rec' && l.recs.some(r => r.id === lit.id)) || same(l.text, lit.label)); if (lab) lab.on = true; }
  if (C.cath) { const co = cathOn(C); C.cath.grp.visible = co; if (co) { for (const Nn of C.needles) Nn.obj.visible = false; capt = C.cath.caption; small = ''; for (const lab of C.labels) if (lab.kind === 'cath') lab.on = true; } }
  C.S.ncap = capt; if (C.dom.ncap) C.dom.ncap.innerHTML = esc(capt) + (small ? ' <small>' + esc(small) + '</small>' : '');
  if (C.dom.rng && !keep) C.dom.rng.value = String(Math.round(x / n * 1000));
  if (!C.gliding) C.glide = null; indentUpdate(C);
  C.needFull = true; C.dirty = true;
}
function setStyle(C, name, ms) {
  if (!C.man.presets[name] || name === C.preset) return false;
  applyPreset(C, name); C.shape = presetShape(C, name); clipPaths(C); refreshCandidates(C); if (C.placeBeam) C.placeBeam();
  for (const R of C.recs) if (!R.any) { R.vis = false; R.mesh.visible = false; }
  syncVis(C, 0); setTimeline(C, C.S.x); goView(C, C.S.view, ms); syncUI(C); return true;
}
function setLayerState(C, id, state, ms) {
  const L = C.layerById.get(id) || C.layers.find(l => same(id, l.name)) || (id === 'deposit' ? C.depLayer : null); if (!L) return false;
  L.state = state === true ? 'solid' : state === false ? 'hidden' : (['solid', 'ghost', 'hidden'].includes(state) ? state : 'solid');
  syncVis(C, ms == null ? 350 : ms); if (L === C.depLayer) C.depAmt.forEach((g, k) => setDep(C, k, g)); syncUI(C); return true;
}
function goView(C, name, ms) {
  name = VIEW_ALIAS[name] || name; if (!VIEWS.some(v => v[0] === name)) name = 'three';
  const P = poseFor(C, name); C.S.view = name; C.sway0 = performance.now();
  if (!ms || C.reduce || !C.base) { C.camTween = null; applyPose(C, P); }
  else { const cam = C.camera; C.camTween = { t0: performance.now(), ms, a: { off: cam.position.clone().sub(C.controls.target), target: C.controls.target.clone(), ox: C.off.x, oy: C.off.y }, b: P }; C.base = P; C.controls.minDistance = 1; C.controls.maxDistance = 1e5; }
  C.needFull = true; C.dirty = true; syncUI(C);
}
function applyTour(C, i, ms) {
  const T = C.tour, d = C.dom; if (i < 0 || !T) { C.S.tour = -1; C.S.tplay = false; d.tour.hidden = true; if (d.still.classList.contains('hl')) { d.still.classList.remove('hl'); C.stillMove = performance.now() + (C.reduce ? 60 : 700); } C.hideZoom = false; C.zoomAmt = 1; if (C.contrast) C.contrast.obj.visible = false; for (const R of C.recs) R.planeLit = 0; syncVis(C, ms); setTimeline(C, C.needles.length); syncUI(C); return; }
  i = clamp(i, 0, T.steps.length - 1); const prev = C.S.tour, s = T.steps[i], st = s.st; C.S.tour = i; d.tour.hidden = false;
  C.hideZoom = !!st.intro; if (prev >= 0 && T.steps[prev].st.intro && !st.intro) { C.zoomAmt = 0; tween(C, C.zoomRef, 1, 700); if (!C.reduce) { C.block.scale.setScalar(0.9); tween(C, C.riseRef, 1, 650); } }
  if (d.still.classList.contains('hl') !== !!st.intro) { d.still.classList.toggle('hl', !!st.intro); C.stillMove = performance.now() + (C.reduce ? 60 : 700); }
  for (const R of C.recs) R.planeLit = st.plane && R.rec.between ? 0.75 : 0;
  syncVis(C, ms);
  const xT = (st.nt < 0 ? 0 : st.g > 0 ? T_DEP + (1 - T_DEP) * (st.g >= 1 ? 1 : 0.5 * st.g + 0.12) : st.nt * T_NEEDLE) + (st.nt < 0 ? 0 : st.ni || 0);
  if (C.ind && ms && !C.reduce && C.live && prev >= 0 && prev < i && st.nt > 0 && !(st.g > 0) && C.S.x < xT - 1e-4 && (C.S.x <= T_NEEDLE || (st.ni > 0 && hasRestart(C.needles[st.ni]) && C.S.x >= st.ni - 1e-4))) {
    /* with indentation the needle is not put at the step's place at once: it goes there, so each surface on the way is seen to tent and give (in 2.6 s at most) */
    let ms0 = 0; for (let x = C.S.x; x < xT; x += 0.002) ms0 += 0.002 * 7500 / indentRate(C, x);
    setTimeline(C, C.S.x); C.glide = { to: xT, k: Math.max(1.5, ms0 / 2600), t: 0 };
  } else setTimeline(C, xT);
  if (C.contrast) C.contrast.obj.visible = !!st.contrast;
  if (C.cath) for (const lab of C.labels) if (lab.kind === 'cath') lab.on = !!st.cath;
  const lightIds = st.light || [];
  for (const lab of C.labels) { if (lab.kind === 'contrast') lab.on = !!st.contrast; else if (lightIds.length && ((lab.kind === 'probe' && lightIds.includes('probe')) || (lab.kind === 'deposit' && lightIds.includes('deposit')) || (lab.layers.size && [...lab.layers].some(id => lightIds.includes(id)) && (!st.words || st.words.split(/\s+and\s+|,\s*/).some(w => same(w.replace(/^the\s+/i, ''), lab.text) || hasWords(normA(lab.text), normA(w)) || hasWords(normA(w), normA(lab.text))))))) lab.on = true; }
  for (const id of lightIds) { const L = C.layerById.get(id); if (L) for (const R of L.recs) if (R.vis) { R.uLit.value = 0.5; tween(C, R.uLit, R.planeLit || 0, 1500); } }
  d.tn.textContent = 'Step ' + (i + 1) + ' of ' + T.steps.length; const src = (s.cite || []).map(id => clean((C.defTop.source_ids || {})[id] || '')).filter(Boolean).map(t => /^this page's own text/i.test(t) ? "the block page's own text" : t);
  d.tcap.innerHTML = esc(clean(s.caption)) + (s.small ? '<small>' + esc(clean(s.small)) + '</small>' : '') + (src.length ? '<small>Source: ' + esc(src.join('; ')) + '</small>' : '');
  d.tback.disabled = i === 0; d.tnext.disabled = i === T.steps.length - 1;
  if (st.free && C.opts.autoRotate !== false && !C.reduce) { C.S.sway = true; C.sway0 = performance.now(); }
  C.needFull = true; C.dirty = true; syncUI(C);
  C.el.dispatchEvent(new CustomEvent('nora-cutaway-tour', { bubbles: true, detail: { step: i, number: i + 1, of: T.steps.length, adds: s.adds, caption: clean(s.caption) } }));
}
function syncUI(C) {
  const d = C.dom; if (!d.views) return;
  for (const b of d.views.querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', String(b.dataset.v === C.S.view));
  const q = (a, on) => { const b = C.el.querySelector('[data-a="' + a + '"]'); if (b) b.setAttribute('aria-pressed', String(!!on)); };
  q('style', C.preset === 'stepped'); q('probe', C.S.probe); q('beam', C.S.beam); q('labels', C.S.labels); q('tour', C.S.tour >= 0); q('cath', cathOn(C));
  const pb = C.el.querySelector('[data-a="play"]'); if (pb) pb.textContent = C.S.playing ? 'Pause' : (C.S.x >= C.needles.length - 1e-6 ? 'Play again' : 'Play');
  const tp = C.el.querySelector('[data-a="tplay"]'); if (tp) tp.textContent = C.S.tplay ? 'Pause' : 'Play';
  for (const b of d.lay.querySelectorAll('[data-l]')) { const L = C.layerById.get(b.dataset.l); if (!L) continue; b.dataset.s = L.state; b.querySelector('em').textContent = L.state === 'solid' ? '' : L.state === 'ghost' ? 'ghost' : 'off'; b.setAttribute('aria-label', L.name + ': ' + (L.state === 'solid' ? 'shown' : L.state === 'ghost' ? 'ghosted' : 'hidden') + '. Press to change.'); }
}

/* ====================================================================================================================
   13. THE FIGURE: furniture, loop, events, API
   ==================================================================================================================== */
function buildDOM(C) {
  const el = C.el; el.classList.add('cw3d'); if (C.paper) el.classList.add('cw3d-paper');
  el.innerHTML = `<div class="cw3d-cap"><h3 class="cw3d-t">Tissue block</h3><span class="cw3d-tag ill">Illustrative</span><span class="cw3d-tag warn">Draft</span><p class="cw3d-sub"></p></div>
<div class="cw3d-stage" tabindex="0" role="application" aria-label="Tissue block under the probe. Drag, or use the arrow keys, to turn it.">
<canvas class="cw3d-gl"></canvas><svg class="cw3d-lines" aria-hidden="true"></svg>
<figure class="cw3d-still"><canvas></canvas><i></i><figcaption></figcaption></figure>
<div class="cw3d-labs"></div><svg class="cw3d-comp" viewBox="-64 -64 128 128" aria-hidden="true"></svg><p class="cw3d-side"></p><p class="cw3d-load">Loading the tissue block…</p><img class="cw3d-sleep" alt="" hidden></div>
<div class="cw3d-tour" hidden><div class="cw3d-trow"><b class="cw3d-tn"></b><button type="button" class="cw3d-b" data-a="tback">Back</button><button type="button" class="cw3d-b go" data-a="tnext">Next</button><button type="button" class="cw3d-b" data-a="tplay">Play</button><button type="button" class="cw3d-b" data-a="tend">Close the guide</button></div><p class="cw3d-tcap" aria-live="polite"></p></div>
<div class="cw3d-bar cw3d-views"></div><div class="cw3d-bar cw3d-ndl"></div><div class="cw3d-bar cw3d-lay"></div>
<p class="cw3d-capn"></p><p class="cw3d-credit"></p><ul class="cw3d-key"></ul><details class="cw3d-src"><summary>Sources and limits</summary><div></div></details>`;
  const q = s => el.querySelector(s);
  C.dom = { stage: q('.cw3d-stage'), gl: q('.cw3d-gl'), lines: q('.cw3d-lines'), still: q('.cw3d-still'), stillCv: q('.cw3d-still canvas'), stillBox: q('.cw3d-still i'), stillCap: q('.cw3d-still figcaption'), labs: q('.cw3d-labs'), comp: q('.cw3d-comp'), side: q('.cw3d-side'), load: q('.cw3d-load'), sleep: q('.cw3d-sleep'),
    tour: q('.cw3d-tour'), tn: q('.cw3d-tn'), tcap: q('.cw3d-tcap'), tback: q('[data-a="tback"]'), tnext: q('[data-a="tnext"]'), views: q('.cw3d-views'), ndl: q('.cw3d-ndl'), lay: q('.cw3d-lay'), capn: q('.cw3d-capn'), credit: q('.cw3d-credit'), key: q('.cw3d-key'), src: q('.cw3d-src div'), title: q('.cw3d-t'), sub: q('.cw3d-sub') };
}
function buildFurniture(C) {
  const man = C.man, def = C.def || {}, top = C.defTop || {}, d = C.dom, st = man.still || {};
  C.caption = captionOf(C);
  d.title.textContent = clean(man.name || def.block || 'Tissue block'); d.sub.textContent = 'The patient with the probe in place, and the block of tissue under the probe, enlarged. Drag the block to turn it; select it first to zoom.';
  d.capn.innerHTML = '<b>' + esc(C.caption) + '</b>'; d.credit.textContent = clean(top.credit || (man.credits || []).join(' '));
  d.stillCap.textContent = clean((def.patient_still && def.patient_still.caption) || (st.body && st.body.label) || '');
  const F = (def.orientation && def.orientation.faces) || {}, D = (man.frame && man.frame.directions) || {}, word = (k, ax, sg) => { const w = F[k] || (D[ax] && D[ax][sg]) || ''; return cap1(bare(String(w)).split(',')[0].trim()); };
  C.compass = [['u_plus', 'u', 'plus', [1, 0, 0]], ['u_minus', 'u', 'minus', [-1, 0, 0]], ['v_plus', 'v', 'plus', [0, 1, 0]], ['v_minus', 'v', 'minus', [0, -1, 0]], ['w_plus', 'w', 'plus', [0, 0, 1]], ['w_minus', 'w', 'minus', [0, 0, -1]]].map(a => ({ word: word(a[0], a[1], a[2]), v: V3(a[3]) })).filter(a => a.word);
  d.side.textContent = clean((def.orientation && def.orientation.side) || (st.side ? 'From ' + st.side : ''));
  /* bars */
  const both = man.presets.box && man.presets.stepped;
  d.views.innerHTML = '<button type="button" class="cw3d-b go" data-a="tour" aria-pressed="false">Guide me</button><span>View</span>' + VIEWS.filter(v => v[0] !== 'along' || (C.needles.length && !((C.def || {}).labels || {}).hide_along)).map(v => `<button type="button" class="cw3d-b" data-v="${v[0]}" aria-pressed="false">${v[1]}</button>`).join('') + '<button type="button" class="cw3d-b" data-a="reset">Reset</button>'
    + (both ? '<button type="button" class="cw3d-b" data-a="style" aria-pressed="false">Step the layers</button>' : '') + (C.probe ? '<button type="button" class="cw3d-b" data-a="probe" aria-pressed="true">Probe</button><button type="button" class="cw3d-b" data-a="beam" aria-pressed="true">Beam</button>' : '') + '<button type="button" class="cw3d-b" data-a="labels" aria-pressed="true">Labels</button>';
  if (C.needles.length) { d.ndl.innerHTML = `<span>Needle</span><button type="button" class="cw3d-b go" data-a="play">Play</button><input class="cw3d-rng" type="range" min="0" max="1000" step="1" value="1000" aria-label="Needle from the skin to its endpoint, then the local anaesthetic">${C.needles.length > 1 ? '<button type="button" class="cw3d-b" data-a="all">Show all needles</button>' : ''}${C.cath ? '<button type="button" class="cw3d-b" data-a="cath" aria-pressed="false">Catheter</button>' : ''}<p class="cw3d-ncap" aria-live="polite"></p>`; d.rng = d.ndl.querySelector('input'); d.ncap = d.ndl.querySelector('.cw3d-ncap'); } else d.ndl.hidden = true;
  d.lay.innerHTML = '<span>Layers</span>' + C.layers.map(L => `<button type="button" class="cw3d-b cw3d-chip" data-l="${esc(L.id)}" data-s="solid" title="${esc(L.full || L.name)}"><i style="background:${esc(L.swatch)}"></i>${esc(L.name)}<em></em></button>`).join('');
  /* key: what is real and what is drawn */
  let k = '<li class="h">Key to the layers</li>';
  /* the figure's own words for a layer win over the standard words: a key line that begins with the layer's name and a colon
     ("Nerves: source curves of the model ..."), or labels.key_layers / key_layers { "<layer id or name>": "words" } */
  const keyLines = [], used = new Set(), KL = {}; /* a figure's own key notes are review notes: kept in the data, not shown */
  const ownWords = L => { const o = KL[L.id] || KL[L.name] || Object.keys(KL).filter(n => same(n, L.name)).map(n => KL[n])[0]; if (o) return String(o);
    const i = keyLines.findIndex((s, j) => !used.has(j) && s.trim().toLowerCase().startsWith(String(L.name).toLowerCase() + ':')); if (i < 0) return null; used.add(i); return keyLines[i].trim().slice(String(L.name).length + 1).trim(); };
  for (const L of C.layers) { const own = ownWords(L);
    k += `<li><i style="background:${esc(L.swatch)}"${L.real ? '' : ' class="dr"'}></i><span>${esc(L.name)}</span></li>`; }
  if (C.paths.some(q => q.how === 'dashed')) k += '<li><i class="da"></i><span>Dashed line <em>constructed from published anatomy</em></span></li>';
  if (C.depLayer.recs.length) k += `<li><i class="dr" style="background:${SWATCH.deposit}"></i><span>Local anaesthetic <em>spread is illustrative</em></span></li>`;
  k += '<li><i class="dr" style="background:#C9CED6"></i><span>Probe and needle <em>illustrative</em></span></li>';
  if (C.cath) k += `<li><i class="dr" style="background:${esc(C.cath.c.colour || '#EEF0F2')}"></i><span>Catheter <em>illustrative; shown with the Catheter button</em></span></li>`;
  keyLines.forEach((line, j) => { if (!used.has(j)) k += '<li class="n">' + esc(clean(line)) + '</li>'; });
  d.key.innerHTML = k;
  /* sources and limits */
  const ids = []; for (const s of (C.tour ? C.tour.steps : [])) for (const id of s.cite || []) if (!ids.includes(id)) ids.push(id);
  const list = (title, arr) => { const xs = (arr || []).map(x => clean(typeof x === 'string' ? x : (x && (x.text || x.name)) || '')).filter(Boolean); return xs.length ? '<h4>' + esc(title) + '</h4><ul>' + xs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : ''; };
  d.src.innerHTML = list('Sources named in the guide', ids.map(id => (top.source_ids || {})[id]).filter(Boolean)) + list('Anatomy and body', [top.credit || '', ...(man.credits || [])].filter(Boolean))
      + '<p>Illustrative teaching figure. Depths, angles and volumes in it are not measurements. Draft awaiting review.</p>';
}
function measure(C) {
  const el = C.el, st = C.dom.stage; C.narrow = el.clientWidth < 560; C.G.narrow = C.narrow; el.classList.toggle('cw3d-narrow', C.narrow); C.W = Math.max(50, st.clientWidth); C.H = Math.max(50, st.clientHeight);
  if (C.renderer) { C.renderer.setSize(C.W, C.H, false); C.camera.aspect = C.W / C.H; }
}
function render(C, now) {
  const cam = C.camera, ctl = C.controls; let moving = false;
  if (C.tweens.length) { moving = true; C.tweens = C.tweens.filter(t => { const k = clamp((now - t.t0) / t.ms, 0, 1); t.ref.value = t.from + (t.to - t.from) * ease(k); if (k >= 1 && t.done) t.done(); return k < 1; }); }
  if (C.camTween) { const t = C.camTween, k = ease(clamp((now - t.t0) / t.ms, 0, 1)), bo = t.b.pos.clone().sub(t.b.target), dir = t.a.off.clone().normalize().lerp(bo.clone().normalize(), k).normalize(), dist = t.a.off.length() + (bo.length() - t.a.off.length()) * k;
    ctl.target.copy(t.a.target).lerp(t.b.target, k); cam.position.copy(ctl.target).addScaledVector(dir, dist); C.off = { x: t.a.ox + (t.b.ox - t.a.ox) * k, y: t.a.oy + (t.b.oy - t.a.oy) * k }; cam.setViewOffset(C.W, C.H, C.off.x, C.off.y, C.W, C.H); moving = true;
    if (k >= 1) { C.camTween = null; applyPose(C, t.b); C.needFull = true; C.sway0 = now; } }
  else if (C.S.sway && C.base && !C.reduce) { const a = Math.sin((now - C.sway0) / 9000 * Math.PI * 2) * 7 * Math.PI / 180, off = C.base.pos.clone().sub(C.base.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), a); cam.position.copy(C.base.target).add(off); moving = true; }
  if (C.S.playing) { const n = C.needles.length, dt = Math.min(64, now - (C.playT || now)); C.playT = now; let x = C.S.x + dt / 7500 * indentRate(C, C.S.x); if (x >= n) { x = n; C.S.playing = false; syncUI(C); } setTimeline(C, x); moving = true; }
  else if (C.glide) { const g = C.glide, dt = Math.min(64, now - (g.t || now)); g.t = now; const x = Math.min(g.to, C.S.x + dt / 7500 * indentRate(C, C.S.x) * g.k); C.gliding = true; setTimeline(C, x); C.gliding = false; if (x >= g.to) C.glide = null; moving = true; }   /* the needle glides from one tour step to the next */
  if (C.ind && C.ind.anim) { indentUpdate(C, now); moving = true; }   /* a surface that gave as the needle stopped is still springing back */
  const changed = ctl.update();
  C.moving = !!(moving || changed); if (!(moving || changed || C.dirty || C.needFull)) return;   /* a label layout still owed (asked for within 130 ms of the last one) is never dropped */
  const dist = cam.position.distanceTo(ctl.target), R = C.base ? C.base.R : 200; cam.near = Math.max(4, dist - R * 2.2); cam.far = dist + R * 2.6; cam.updateProjectionMatrix();
  C.renderer.render(C.scene, cam); C.dirty = false; C.frames = (C.frames || 0) + 1;
  if (changed || moving) C.lastMove = now;
  const full = C.needFull && !C.camTween && now - (C.lastFull || 0) > 130 && (!C.user || now - (C.lastMove || 0) > 0); if (full) { C.needFull = false; C.lastFull = now; }
  updateOverlay(C, full);
}
const isBig = C => C.dom.still.classList.contains('hl');
function frame(C, now) {
  if (C.dead) return; C.raf = requestAnimationFrame(t => frame(C, t)); if (C.asleep || !C.renderer || !C.live || C.lost) return;
  if (C.settle && !C.moving && now - (C.lastMove || 0) > 260) { C.settle = false; C.needFull = true; C.dirty = true; }
  if (C.stillMove) { const end = performance.now() >= C.stillMove; if (end) C.stillMove = 0; placeStill(C); if (end) C.needFull = true; C.dirty = true;
    if (end && !C.stillMove && C.stillLate && !isBig(C)) { C.stillLate = false; goView(C, C.S.view, 0); } }   /* the page was resized while the picture was enlarged or shrinking: lay the block out round its resting place */
  render(C, now);
}
function bindEvents(C) {
  const el = C.el, d = C.dom, st = d.stage, ctl = C.controls, on = (t, ev, f, o) => { t.addEventListener(ev, f, o); C.off_.push(() => t.removeEventListener(ev, f, o)); }; C.off_ = [];
  const touched = () => { if (C.S.sway) { C.S.sway = false; C.base = Object.assign({}, C.base, { pos: C.camera.position.clone() }); } C.user = true; };
  st.style.touchAction = 'pan-y';
  on(st, 'pointerdown', () => { touched(); if (document.activeElement !== st) st.focus({ preventScroll: true }); });
  on(st, 'focus', () => { ctl.enableZoom = true; st.style.touchAction = 'none'; }); on(st, 'blur', () => { ctl.enableZoom = false; st.style.touchAction = 'pan-y'; });
  const chg = () => { C.dirty = true; C.settle = true; C.lastMove = performance.now(); }; ctl.addEventListener('change', chg); ctl.addEventListener('end', () => { C.settle = true; C.lastMove = performance.now(); }); C.off_.push(() => ctl.removeEventListener('change', chg));
  on(st, 'keydown', e => { const cam = C.camera, k = e.key, a = 12 * Math.PI / 180; let dx = 0, dy = 0, z = 1;
    if (k === 'ArrowLeft') dx = -a; else if (k === 'ArrowRight') dx = a; else if (k === 'ArrowUp') dy = -a; else if (k === 'ArrowDown') dy = a; else if (k === '+' || k === '=') z = 0.88; else if (k === '-' || k === '_') z = 1.14; else if (k === 'Home' || k === '0') { touched(); goView(C, 'three', 500); e.preventDefault(); return; }
    else if (k === 'n' || k === 'N') { e.preventDefault(); C.S.tplay = false; applyTour(C, C.S.tour < 0 ? 0 : C.S.tour + 1, 350); return; }
    else if ((k === 'b' || k === 'B') && C.S.tour > 0) { e.preventDefault(); C.S.tplay = false; applyTour(C, C.S.tour - 1, 350); return; }
    else if (k === ' ') { e.preventDefault(); if (C.S.tour >= 0) { C.S.tplay = !C.S.tplay; C.tplayT = performance.now(); syncUI(C); tourTick(C); } else playTimeline(C, !C.S.playing); return; } else return;
    e.preventDefault(); touched(); C.camTween = null; const off = cam.position.clone().sub(ctl.target), s = new THREE.Spherical().setFromVector3(off); s.theta += dx; s.phi = clamp(s.phi + dy, 0.05, Math.PI - 0.05); s.radius = clamp(s.radius * z, ctl.minDistance, ctl.maxDistance); off.setFromSpherical(s); cam.position.copy(ctl.target).add(off); chg(); });
  on(el, 'click', e => {
    const v = e.target.closest('[data-v]'), a = e.target.closest('[data-a]'), l = e.target.closest('[data-l]');
    if (v) { touched(); goView(C, v.dataset.v, 650); return; }
    if (l) { const L = C.layerById.get(l.dataset.l); if (L) setLayerState(C, L.id, L.state === 'solid' ? 'ghost' : L.state === 'ghost' ? 'hidden' : 'solid'); return; }
    if (!a) return; const act = a.dataset.a, n = C.needles.length;
    if (act === 'reset') { touched(); C.S.cath = false; C.layers.forEach(L => { L.state = 'solid'; }); C.S.probe = true; C.S.beam = true; C.S.playing = false; clearTimeout(C.stepTimer); C.S.stepping = false; syncVis(C, 250); setTimeline(C, n); goView(C, 'three', 600); }
    else if (act === 'style') setStyle(C, C.preset === 'stepped' ? 'box' : 'stepped', 500);
    else if (act === 'probe') { C.S.probe = !C.S.probe; syncVis(C, 0); goView(C, C.S.view, 400); }
    else if (act === 'beam') { C.S.beam = !C.S.beam; syncVis(C, 0); syncUI(C); }
    else if (act === 'labels') { C.S.labels = !C.S.labels; goView(C, C.S.view, 400); }
    else if (act === 'play') playTimeline(C, !C.S.playing);
    else if (act === 'cath') { if (C.S.tour >= 0) applyTour(C, -1, 0); C.S.cath = !C.S.cath; C.S.playing = false; clearTimeout(C.stepTimer); C.S.stepping = false; syncVis(C, 0); setTimeline(C, n); syncUI(C); }
    else if (act === 'all') { C.S.playing = false; clearTimeout(C.stepTimer); C.S.stepping = false; setTimeline(C, n); syncUI(C); }
    else if (act === 'tour') { if (C.S.tour >= 0) applyTour(C, -1, 300); else applyTour(C, 0, 300); }
    else if (act === 'tback') { C.S.tplay = false; applyTour(C, C.S.tour - 1, 350); } else if (act === 'tnext') { C.S.tplay = false; applyTour(C, C.S.tour + 1, 350); }
    else if (act === 'tend') applyTour(C, -1, 300);
    else if (act === 'tplay') { C.S.tplay = !C.S.tplay; C.tplayT = performance.now(); if (C.S.tplay && C.S.tour >= C.tour.steps.length - 1) applyTour(C, 0, 300); syncUI(C); tourTick(C); }
  });
  if (d.rng) on(d.rng, 'input', () => { if (C.S.cath) { C.S.cath = false; syncVis(C, 0); } C.S.playing = false; clearTimeout(C.stepTimer); C.S.stepping = false; setTimeline(C, +d.rng.value / 1000 * C.needles.length, true); syncUI(C); });
  if (typeof ResizeObserver === 'function') { C.ro = new ResizeObserver(() => { if (C.dead || !C.live) return; const w = C.W, h = C.H, nr = C.narrow; measure(C); if (w === C.W && h === C.H && nr === C.narrow) return; relayout(C); clearTimeout(C.sizeTimer); C.sizeTimer = setTimeout(() => { if (!C.dead && C.live && !C.asleep) relayout(C); }, 800); });   /* once more when the patient picture has come to its new size */ C.ro.observe(el); }
  if (typeof IntersectionObserver === 'function') { C.io = new IntersectionObserver(es => { for (const e of es) sleep(C, !e.isIntersecting); }, { rootMargin: '200px' }); C.io.observe(el); }
  on(C.dom.gl, 'webglcontextlost', e => { e.preventDefault(); C.lost = true; });
  on(C.dom.gl, 'webglcontextrestored', () => { C.lost = false; C.renderer.setClearColor(0x000000, 0); if (C.envRT) C.envRT.dispose(); C.envRT = studioEnv(C.renderer, C.paper); C.scene.environment = C.envRT.texture; if (C.still && C.still.scene) C.still.scene.environment = C.envRT.texture; C.dirty = true; C.needFull = true; });
}
function relayout(C) { if (C.still && (C.stillMove || isBig(C))) C.stillLate = true; placeStill(C); if (C.still && !C.still.image && Math.abs((C.still.drawn || 0) - Math.round(stillWidth(C) * Math.min(window.devicePixelRatio || 1, 2))) > 40) { drawStill(C); placeStill(C); } goView(C, C.S.view, 0); C.needFull = true; C.dirty = true; }
function playTimeline(C, on) {
  const n = C.needles.length; if (!n) return; C.S.playing = false; clearTimeout(C.stepTimer); if (on && C.S.cath) { C.S.cath = false; syncVis(C, 0); }
  if (on) { if (C.S.x >= n - 1e-6) setTimeline(C, 0);
    if (C.reduce) {   /* reduced motion: no glide, the needle is shown at each stop in turn */
      const stops = []; C.needles.forEach((N, i) => { const t0 = hasRestart(N) ? needleFrom(C, i) : 0; for (const s of N.stops) { const m = ((s.from + s.to) / 2 - t0) / (1 - t0 || 1); if (!t0 || m > 0) stops.push(i + m * T_NEEDLE); } stops.push(i + T_NEEDLE); stops.push(i + 1); });
      const next = () => { const x = stops.find(s => s > C.S.x + 1e-6); if (x == null || C.dead) { C.S.stepping = false; syncUI(C); return; } setTimeline(C, x); C.stepTimer = setTimeout(next, 1300); }; C.S.stepping = true; next();
    } else { C.S.playing = true; C.playT = performance.now(); } }
  C.dirty = true; syncUI(C);
}
function tourTick(C) { clearTimeout(C.tourTimer); if (!C.S.tplay || C.dead) return; C.tourTimer = setTimeout(() => { if (!C.S.tplay || C.S.tour < 0) return; if (C.S.tour >= C.tour.steps.length - 1) { C.S.tplay = false; syncUI(C); return; } applyTour(C, C.S.tour + 1, 400); tourTick(C); }, 3600); }
/* off screen: stop drawing, keep a picture, and after a few seconds give the WebGL context back */
function sleep(C, off) {
  if (C.dead || !C.renderer || !C.live) return; clearTimeout(C.sleepTimer);
  if (off) { C.asleep = true; C.sleepTimer = setTimeout(() => { if (!C.asleep || C.dead || C.lost) return; try { C.renderer.render(C.scene, C.camera); C.dom.sleep.src = C.dom.gl.toDataURL('image/png'); C.dom.sleep.hidden = false; C.renderer.forceContextLoss(); C.released = true; } catch (e) { /* keep the context */ } }, 4000); }
  else { C.asleep = false; if (C.released) { C.released = false; try { C.renderer.forceContextRestore(); } catch (e) { /* the browser restores it */ } } C.dom.sleep.hidden = true; C.dirty = true; C.needFull = true; }
}
async function start(C) {
  const o = C.opts, d = C.dom; if (!o.block) throw new Error('cutaway3d: opts.block is required');
  const man = C.man = await getJSON(new URL(o.block + '.json', DATA).href), indP = Promise.resolve().then(() => indentFetch(C)).catch(() => null);
  C.buf = await getBuf(new URL(man.bin.file, DATA).href); await loadDef(C); scrub(C.man); C.indData = await indP; if (C.dead) return null;
  measure(C);
  if (!initGL(C)) {   /* no WebGL2: the poster of the default view, with the same words */
    C.needles = []; C.paths = []; C.layers = []; C.skipped = []; C.depLayer = { recs: [] }; C.layerById = new Map(); buildFurniture(C); d.load.hidden = true; d.still.hidden = true; d.views.hidden = d.lay.hidden = d.ndl.hidden = true;
    const im = document.createElement('img'); im.className = 'cw3d-poster'; im.alt = clean(man.name) + ': picture of the default view.'; im.src = new URL(o.block + '.jpg?v=198', POSTERS).href; d.stage.appendChild(im); C.fallback = true; return getState(C);
  }
  measure(C); C.G.shared.uAtlas.value = C.blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); C.blank.needsUpdate = true;
  fitTissue(C); buildBlock(C);
  const dflt = Object.keys(man.presets).find(k => man.presets[k].default) || (man.presets.box ? 'box' : Object.keys(man.presets)[0]), style = man.presets[o.style] ? o.style : dflt;
  C.preset = style; C.shape = presetShape(C, style); buildProps(C); applyPreset(C, style); clipPaths(C);
  if (C.ind) for (const q of C.ind.needles) q.eng = C.needles.find(N => N.id === q.id) || null;
  C.depAmt = (man.deposits || []).map(() => 0);
  C.upBox = upOf(C); C.root.quaternion.setFromUnitVectors(C.upBox.clone().normalize(), new THREE.Vector3(0, 1, 0)); C.root.updateMatrixWorld(true);
  C.caption = captionOf(C); buildLabels(C); buildContrast(C); buildCatheters(C); refreshCandidates(C); buildTour(C); buildFurniture(C);
  C.zoomAmt = 1; C.zoomRef = { get value() { return C.zoomAmt; }, set value(v) { C.zoomAmt = v; } }; C.riseRef = { get value() { return C.block.scale.x; }, set value(v) { C.block.scale.setScalar(v); } };
  C.flash = lab => { for (const R of lab.recs || []) if (R.vis) { R.uLit.value = 0.6; tween(C, R.uLit, R.planeLit || 0, 1300); } C.dirty = true; };
  try { C.still = await loadStill(C); } catch (e) { C.still = null; }
  if (C.dead) return null;
  if (C.still && C.still.image) { const im = document.createElement('img'); im.alt = ''; im.src = C.still.image; d.stillCv.replaceWith(im); d.stillImg = im; await new Promise(r => { im.onload = im.onerror = r; }); }
  measure(C); if (C.still && !C.still.image) drawStill(C); placeStill(C);
  for (const L of C.layers) L.state = 'solid';
  String(o.layers || '').split(',').forEach(s => { const [id, stt] = s.split(':'); if (id && stt) { const L = C.layerById.get(id) || C.layers.find(l => same(id, l.name)); if (L) L.state = stt === 'ghost' ? 'ghost' : stt === 'hidden' || stt === 'off' ? 'hidden' : 'solid'; } });
  C.recs.forEach(R => { R.vis = false; R.mesh.visible = false; }); syncVis(C, 0);
  setTimeline(C, C.needles.length);
  if (o.needle != null && C.needles.length) setTimeline(C, clamp(+o.needle, 0, 1) * T_NEEDLE);
  if (o.deposit != null && C.needles.length) setTimeline(C, T_DEP + (1 - T_DEP) * clamp(+o.deposit, 0, 1));
  bindEvents(C); C.live = true; goView(C, VIEW_ALIAS[o.view] || o.view || 'three', 0); syncUI(C);
  if (o.step != null && +o.step >= 0) applyTour(C, +o.step, 0);
  d.load.hidden = true; C.sway0 = performance.now(); C.needFull = true; C.dirty = true; render(C, performance.now()); C.needFull = true; C.lastFull = 0; C.dirty = true; render(C, performance.now() + 200);
  C.raf = requestAnimationFrame(t => frame(C, t));
  return getState(C);
}
function getState(C) {
  const S = C.S, out = { block: C.opts.block, ready: !!C.live || !!C.fallback, fallback: !!C.fallback, style: C.preset, view: S.view, labels: S.labels, probe: S.probe, beam: S.beam, narrow: C.narrow, needle: {}, deposit: {}, layers: {}, caption: C.caption };
  for (const N of C.needles || []) out.needle[N.id] = { t: +N.t.toFixed(3), shown: N.obj.visible }; (C.man && C.man.deposits || []).forEach((dd, k) => { out.deposit[dd.id] = +((C.depAmt || [])[k] || 0).toFixed(3); });
  for (const L of C.layers || []) out.layers[L.id] = L.state;
  out.tour = { step: S.tour, of: C.tour ? C.tour.steps.length : 0 }; out.needleCaption = S.ncap || ''; out.labelsShown = C.shownLabels || []; out.unplaced = C.unplaced; out.needlesNotShown = (C.skipped || []).map(n => n.id);
  if (C.cath) out.catheter = { shown: !!C.cath.grp.visible };
  out.indentation = indentState(C); out.contextLost = !!C.lost || !!C.released; out.frames = C.frames || 0; out.tourWarnings = C.tourWarnings || []; out.atlas = C.G.atlas ? { w: C.G.atlas.W, h: C.G.atlas.H, pxPerMm: +C.G.atlas.ppm.toFixed(2) } : null;
  return out;
}
export function mountCutaway(el, opts = {}) {
  if (!el) throw new Error('cutaway3d: no element'); injectCSS();
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { el, opts, reduce, paper: opts.stage === 'paper', dead: false, tweens: [], unplaced: [], depAmt: [], dirty: true, labels: null, numbers: [], needles: [], layers: [], paths: [], skipped: [],
    G: { narrow: false, maxTex: 4096, atlas: null, noShown: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4()), shared: { uPartAmt: { value: new THREE.Vector3() }, uProbe: { value: new THREE.Vector4(0, 0, 1, 1) }, uProbeOn: { value: 1 }, uBevel: { value: 1.1 }, uAtlas: { value: null } } },
    S: { labels: opts.labels !== false, probe: opts.probe !== false, beam: opts.beam !== false, view: 'three', tour: -1, x: 0, playing: false, tplay: false, sway: opts.autoRotate !== false && !reduce } };
  buildDOM(C);
  const releaseGL = () => {
    if (!C.renderer) return;
    const kill = sc => sc && sc.traverse(ob => { if (ob.geometry) ob.geometry.dispose(); const ms = ob.material ? (Array.isArray(ob.material) ? ob.material : [ob.material]) : []; for (const m of ms) m.dispose(); });
    kill(C.scene); kill(C.still && C.still.scene); if (C.G.atlas) C.G.atlas.tex.dispose(); if (C.blank) C.blank.dispose(); if (C.envRT) C.envRT.dispose(); if (C.controls) C.controls.dispose();
    C.renderer.dispose(); try { C.renderer.forceContextLoss(); } catch (e) { /* already gone */ } C.renderer = null; C.live = false;
  };
  const ready = start(C).catch(err => {
    if (!C.dead) { cancelAnimationFrame(C.raf); clearTimeout(C.sleepTimer); clearTimeout(C.stepTimer); clearTimeout(C.tourTimer); releaseGL(); C.dom.load.hidden = false; C.dom.load.textContent = 'The tissue block could not be loaded.'; }
    throw err;
  });
  ready.catch(() => { /* the rejection is reported through ready to a caller that looks; a caller that does not must not get an unhandled rejection */ });
  const ok = f => (...a) => (C.live && !C.dead ? f(...a) : false);
  return {
    ready, _lab: opts.labDraft ? C : undefined,
    setView: ok((name, ms) => { goView(C, name, ms == null ? 600 : ms); return true; }),
    setStyle: ok((name, ms) => setStyle(C, name, ms == null ? 0 : ms)),
    setLayer: ok((id, state, ms) => setLayerState(C, id, state, ms)),
    setLabels: ok(on => { C.S.labels = !!on; goView(C, C.S.view, 0); return true; }),
    setNeedle: ok((t, id) => { const i = Math.max(0, C.needles.findIndex(N => N.id === id)); C.S.playing = false; setTimeline(C, i + clamp(+t, 0, 1) * T_NEEDLE); syncUI(C); return true; }),
    setDeposit: ok((g, id) => { const dk = (C.man.deposits || []).findIndex(dd => dd.id === id), i = Math.max(0, C.needles.findIndex(N => N.deps.includes(dk))), k = clamp(+g, 0, 1); C.S.playing = false; setTimeline(C, i + (k <= 0 ? T_NEEDLE : T_DEP + (1 - T_DEP) * k)); syncUI(C); return true; }),
    setProbe: ok(on => { C.S.probe = !!on; syncVis(C, 0); goView(C, C.S.view, 0); return true; }),
    setBeam: ok(on => { C.S.beam = !!on; syncVis(C, 0); syncUI(C); return true; }),
    play: ok(on => { playTimeline(C, on !== false); return true; }),
    setCatheter: ok(on => { if (!C.cath) return false; if (C.S.tour >= 0) applyTour(C, -1, 0); C.S.cath = !!on; C.S.playing = false; syncVis(C, 0); setTimeline(C, C.needles.length); syncUI(C); return true; }),
    setTourStep: ok((i, ms) => { applyTour(C, i == null ? -1 : +i, ms == null ? 0 : ms); return true; }),
    get tourSteps() { return C.tour ? C.tour.steps.map((s, i) => ({ step: i, adds: s.adds, caption: clean(s.caption) })) : []; },
    getState: () => getState(C),
    dispose() {
      if (C.dead) return; C.dead = true; cancelAnimationFrame(C.raf); clearTimeout(C.sleepTimer); clearTimeout(C.stepTimer); clearTimeout(C.tourTimer); (C.off_ || []).forEach(f => f()); if (C.ro) C.ro.disconnect(); if (C.io) C.io.disconnect();
      releaseGL();
      el.innerHTML = ''; el.classList.remove('cw3d', 'cw3d-paper', 'cw3d-narrow');
    },
  };
}
