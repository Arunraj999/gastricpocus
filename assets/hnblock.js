/* NORA² head and neck: the block layer.
   One call, mountBlock(host, { block }), reads media/model3d/hn/blocks/<block>.json (format: docs/nora2-ai/hn/blocks/BLOCK-FORMAT.md) and mounts
   the skull viewer (assets/hnskull.js) or the layered head (assets/hnhead.js) with that block's own views. This file adds what the viewers lack:
     - vessels as tubes from the stored centre lines and radii (paths_hn_r.json), only those a block lists;
     - structures constructed from published anatomy for one block (its own built file: nerves, vessels, small pieces of bone), each tagged as constructed;
     - soft parts on the skull viewer (skin, named muscles of the fibre pack), faded per view;
     - a needle of generic design (bevelled steel cannula, clear hub, no maker) on a path given by two site-frame points; it can meet bone,
       be drawn back and be passed in again on a second line from the same skin point;
     - the tissue response: each listed surface tents ahead of the tip and releases as the tip passes (same rules and sizes as the
       erector spinae and paravertebral figures: assets/esp3d.js, assets/blockscene3d.js; Okamura 2004, van Gerwen 2012). Drawing values, illustrative;
     - the local anaesthetic: a clear fluid body that grows from the deposit point, runs along the named nerve and stops at bone and at the
       named soft parts (it is cast against them ray by ray, so it cannot pass through them), or a thin sheet laid on a bone surface under the
       soft tissue. Illustrative: shape and size are drawing values, no volume is implied;
     - the staged tour (Play, Back, Next, captions), cross-sections (cut ends of nerves and vessels), and name tags that hide when their point is covered.
   THE ENGINE KNOWS NO BLOCK: every block-specific thing is data. Frame: site millimetres (+x patient's left, -y anterior, +z superior). */
import * as THREE from './vendor/three.module.min.js';
import { mountSkull, tubeGeo, smoothLine, dirScene, C0 } from './hnskull.js?v=3';

const HN = new URL('../media/model3d/hn/', import.meta.url);
const getJ = n => fetch(new URL(n, HN)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); });
const getB = n => fetch(new URL(n, HN)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth01 = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const LA_COL = '#58D6C4', ART_COL = '#D43D2F', VEIN_COL = '#3A66D0';   /* the site's colours for local anaesthetic (erector spinae figure), arteries and veins */
const SITE = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)).setPosition(-C0[0], -C0[2], C0[1]);   /* site mm -> scene */
const SWING = 10, ZAX = new THREE.Vector3(0, 0, 1);
const VCUT = { value: new THREE.Vector4(0, 1, 0, 1e9) };   /* the first flat cut of the view also cuts the vessels, as the viewer does for the nerves */
const PRE = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
const HASH = `float hb1(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float hbn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(hb1(i),hb1(i+vec3(1,0,0)),f.x), mix(hb1(i+vec3(0,1,0)),hb1(i+vec3(1,1,0)),f.x), f.y), mix(mix(hb1(i+vec3(0,0,1)),hb1(i+vec3(1,0,1)),f.x), mix(hb1(i+vec3(0,1,1)),hb1(i+vec3(1,1,1)),f.x), f.y), f.z); }`;

/* ---------- needle indentation: the rules of the erector spinae figure (a copy; that file is not imported) ---------- */
const IND = { sigma: 3.2, ahead: 6, behind: 2, res: 2.6, press: 0.55, fade: 6, slow: 0.3, reach: 12 };
export const IND_SRC = [['Okamura 2004', 'https://doi.org/10.1109/tbme.2004.831542'], ['van Gerwen 2012', 'https://doi.org/10.1016/j.medengphy.2012.04.007']];
function indentLayers(list) { const o = []; for (const L of (list || []).filter(x => x && isFinite(x.s) && x.give > 0).sort((a, b) => a.s - b.s)) if (!o.length || L.s - o[o.length - 1].s > o[o.length - 1].give + 0.5) o.push(L); return o; }
function indentState(layers, s, stop, back) {
  const F = { act: 0, c: 0, press: 0, res: [], tip: s, stop, tenting: false }; if (back || !(s > 0) || !layers) return F;
  for (const L of layers) { if (s < L.s) break; const g = s - L.s; if (g < L.give) { F.act = g; F.c = L.s; F.tenting = true; } else F.res.push({ s0: L.s, amp: (L.keep == null ? 0.3 : L.keep) * L.give * Math.exp(-(g - L.give) / IND.fade) + (L.floor || 0) }); if (F.tenting) break; }
  if (!F.tenting) F.press = IND.press * smooth01(0.3, 2.5, stop - s); return F;
}
function indentAt(F, al, r) {
  if (!F) return 0; const free = smooth01(0, 2, F.stop - al); if (free <= 0) return 0; const sg = 2 * IND.sigma * IND.sigma, rr = 2 * IND.res * IND.res, bb = 2 * IND.behind * IND.behind, w = x => x >= 0 ? Math.exp(-x / IND.ahead) : Math.exp(-x * x / bb);
  let d = ((F.act ? F.act * w(al - F.c) : 0) + (F.press ? F.press * w(al - F.tip) : 0)) * Math.exp(-r * r / sg);
  for (const q of F.res) { const y = al - q.s0; d += q.amp * Math.exp(-(r * r + y * y) / rr); } return d * free;
}
/* moves the vertices of the listed meshes that lie near the needle line; base positions are kept, so the tissue always comes back */
function makeDeformer() {
  let prep = [], t = new THREE.Vector3();
  const write = F => { for (const { g, ix, base, e, d } of prep) { const a = g.attributes.position.array;
    for (let k = 0; k < ix.length; k++) { const i = ix[k]; t.set(base[k * 3] - e.x, base[k * 3 + 1] - e.y, base[k * 3 + 2] - e.z); const al = t.dot(d), w = F ? indentAt(F, al, Math.sqrt(Math.max(0, t.lengthSq() - al * al))) : 0;
      a[i * 3] = base[k * 3] + d.x * w; a[i * 3 + 1] = base[k * 3 + 1] + d.y * w; a[i * 3 + 2] = base[k * 3 + 2] + d.z * w; }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } };
  return {
    set(meshes, E, D, len) { write(null); prep = []; const R = IND.reach, s1 = len + 6;
      for (const mesh of meshes) { const g = mesh.geometry; if (!g || !g.attributes.position || prep.some(p => p.g === g)) continue; mesh.updateWorldMatrix(true, false);
        const inv = mesh.matrixWorld.clone().invert(), e = E.clone().applyMatrix4(inv), d = D.clone().transformDirection(inv), a = g.attributes.position.array, ix = [];
        for (let i = 0, n = a.length / 3; i < n; i++) { t.set(a[i * 3] - e.x, a[i * 3 + 1] - e.y, a[i * 3 + 2] - e.z); const al = t.dot(d); if (al > -R && al < s1 && t.lengthSq() - al * al < R * R) ix.push(i); }
        if (ix.length) { const base = new Float32Array(ix.length * 3); ix.forEach((i, k) => { base[k * 3] = a[i * 3]; base[k * 3 + 1] = a[i * 3 + 1]; base[k * 3 + 2] = a[i * 3 + 2]; }); prep.push({ g, ix, base, e, d }); } } },
    apply: write, clear() { write(null); prep = []; }, get count() { return prep.reduce((n, p) => n + p.ix.length, 0); } };
}

/* The skin of the head is too coarse (about 4 mm between points) to show a dent a few millimetres wide. Round each needle entry the triangles are split
   (each into four, 'levels' times). The new points lie on the old surface, so the shape is unchanged; parents[k] = the two points that new point n0 + k lies between. */
function refineNear(pos0, idx0, centres, radius, levels, nor0) {
  const pos = Array.from(pos0), nor = nor0 ? Array.from(nor0) : null, parents = [], n0 = pos0.length / 3; let idx = Array.from(idx0), maxMove = 0;
  const dist = (x, y, z) => { let b = 1e9; for (const c of centres) { const d = Math.hypot(x - c.x, y - c.y, z - c.z); if (d < b) b = d; } return b; };
  for (let lv = 0; lv < levels; lv++) { const n = pos.length / 3, near = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (dist(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]) < radius) near[i] = 1;
    const mid = new Map(), out = [], m = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let v = mid.get(k); if (v == null) { v = pos.length / 3; let x = (pos[a * 3] + pos[b * 3]) / 2, y = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2, z = (pos[a * 3 + 2] + pos[b * 3 + 2]) / 2;
        if (nor) { /* with normals (the skin): the new point is drawn towards the tangent planes of its two parents (Phong tessellation), so the patch is a smooth
             surface and not flat facets; less so towards the edge of the patch, where the unsplit neighbours keep the straight edge */
          let nx = nor[a * 3] + nor[b * 3], ny = nor[a * 3 + 1] + nor[b * 3 + 1], nz = nor[a * 3 + 2] + nor[b * 3 + 2]; const nl = Math.hypot(nx, ny, nz) || 1, f = 0.375 * (1 - smooth01(0.5 * radius, 0.92 * radius, dist(x, y, z))); let ox = 0, oy = 0, oz = 0;
          for (const q of [a, b]) { const d = (x - pos[q * 3]) * nor[q * 3] + (y - pos[q * 3 + 1]) * nor[q * 3 + 1] + (z - pos[q * 3 + 2]) * nor[q * 3 + 2]; ox -= d * nor[q * 3]; oy -= d * nor[q * 3 + 1]; oz -= d * nor[q * 3 + 2]; }
          x += ox * f; y += oy * f; z += oz * f; maxMove = Math.max(maxMove, Math.hypot(ox, oy, oz) * f); nor.push(nx / nl, ny / nl, nz / nl); }
        pos.push(x, y, z); parents.push([a, b]); mid.set(k, v); } return v; };
    for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; if (near[a] && near[b] && near[c]) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); out.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca); } else out.push(a, b, c); }
    idx = out; }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx), parents, n0, maxMove };
}
/* the same for a muscle of the fibre pack, where a needle crosses it: flat splitting (the shape does not change), every other attribute carried over */
function refineGeo(g, centres, radius) {
  const P = g.attributes.position.array, I = g.index.array; let sum = 0, cnt = 0;
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2]; if (!centres.some(c => Math.hypot(ax - c.x, ay - c.y, az - c.z) < radius)) continue; sum += Math.hypot(ax - P[b * 3], ay - P[b * 3 + 1], az - P[b * 3 + 2]); cnt++; }
  const edge = cnt ? sum / cnt : 0, levels = edge > 5 ? 2 : edge > 2.4 ? 1 : 0; if (!levels) return g;
  const fine = refineNear(P, I, centres, radius, levels, null), out = new THREE.BufferGeometry(), nNew = fine.pos.length / 3;
  for (const name in g.attributes) { if (name === 'position' || name === 'normal') continue; const A = g.attributes[name], k = A.itemSize, arr = new A.array.constructor(nNew * k); arr.set(A.array);
    fine.parents.forEach(([a, b], q) => { const i = (fine.n0 + q) * k; for (let c = 0; c < k; c++) arr[i + c] = (arr[a * k + c] + arr[b * k + c]) / 2; }); out.setAttribute(name, new THREE.BufferAttribute(arr, k, A.normalized)); }
  out.setAttribute('position', new THREE.BufferAttribute(fine.pos, 3)); out.setIndex(new THREE.BufferAttribute(fine.idx, 1)); out.computeVertexNormals(); out.computeBoundingBox(); out.computeBoundingSphere(); out.userData = g.userData; return out;
}

/* ---------- the needle: a bevelled steel cannula with depth marks and a clear hub; generic, no maker. Tip at the origin, shaft along +z ---------- */
function needleObject(len = 80, r = 0.42, marks = true) {
  const NS = 20, bev = 3.2, ri = r * 0.6, P = [], I = [], zb = th => (1 + Math.sin(th)) * 0.5 * bev;
  const ring = (rad, zf) => { const k = P.length / 3; for (let s = 0; s < NS; s++) { const th = s / NS * Math.PI * 2; P.push(Math.cos(th) * rad, Math.sin(th) * rad, zf(th)); } return k; };
  const band = (a, b, flip) => { for (let s = 0; s < NS; s++) { const a0 = a + s, a1 = a + (s + 1) % NS, b0 = b + s, b1 = b + (s + 1) % NS; if (flip) I.push(a0, b0, a1, a1, b0, b1); else I.push(a0, a1, b0, a1, b1, b0); } };
  const o0 = ring(r, zb), o1 = ring(r, () => bev + 0.5), o2 = ring(r, () => len); band(o0, o1); band(o1, o2);
  const f0 = ring(r, zb), f1 = ring(ri, zb); band(f0, f1, true);                                    /* the ground face of the bevel */
  const l0 = ring(ri, zb), l1 = ring(ri, () => bev + 5); band(l0, l1, true);                        /* the lumen */
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setIndex(I); sg.computeVertexNormals();
  const U = { uIn: { value: 0 } };
  const steel = new THREE.MeshStandardMaterial({ color: 0xd4d9e0, roughness: 0.22, metalness: 0.92, envMapIntensity: 1.5, side: THREE.DoubleSide });
  steel.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNp;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  { float z = vNp.z, mk = ${marks ? '1.' : '0.'} * step(9., z) * (1. - smoothstep(.32, .46, abs(fract(z / 10. + .5) - .5) * 10.)); float inside = 1. - smoothstep(${(ri * 1.05).toFixed(3)}, ${(ri * 1.25).toFixed(3)}, length(vNp.xy));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05,.055,.06), max(mk * .85, inside * .92)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  { float z = vNp.z; roughnessFactor = mix(roughnessFactor, .7, ' + (marks ? '1.' : '0.') + ' * step(9., z) * (1. - smoothstep(.32, .46, abs(fract(z / 10. + .5) - .5) * 10.))); }'); };
  steel.customProgramCacheKey = () => 'hb-needle' + (marks ? 1 : 0);
  const g = new THREE.Group(), shaft = new THREE.Mesh(sg, steel); shaft.castShadow = true; g.add(shaft);
  /* the part inside tissue still shows, pale, so the needle can be followed under the skin and the muscle */
  const ghost = new THREE.ShaderMaterial({ uniforms: { uIn: U.uIn }, transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth,
    vertexShader: 'varying float vZ; varying vec3 vN; void main(){ vZ = position.z; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); mv.xyz *= 1. - .35 / max(length(mv.xyz), 1.); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uIn; varying float vZ; varying vec3 vN; void main(){ if (vZ > uIn + .3) discard; float e = .6 + .4 * abs(normalize(vN).z); gl_FragColor = vec4(vec3(.93,.95,.98) * e, .5); }' });
  const gm = new THREE.Mesh(sg, ghost); gm.renderOrder = 45; g.add(gm);
  /* hub: bonded ferrule, tapered barrel with four grip ribs, luer collar */
  const poly = new THREE.MeshPhysicalMaterial({ color: 0xaebccb, roughness: 0.52, metalness: 0, transparent: true, opacity: 0.8, clearcoat: 0.22, clearcoatRoughness: 0.45, depthWrite: true, envMapIntensity: 0.45 });
  const lathe = pts => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([rr, z]) => new THREE.Vector2(rr, z)), 28), poly); m.rotation.x = Math.PI / 2; return m; };
  const hub = new THREE.Group(); hub.position.z = len - 1.5;
  hub.add(lathe([[r + 0.05, 0], [r + 0.6, 0.3], [r + 0.6, 3.2], [1.5, 4.0], [1.7, 10.5], [2.3, 11.0], [2.3, 12.2], [1.8, 12.7], [1.95, 18.0], [2.75, 18.4], [2.75, 19.6], [1.55, 19.6], [1.3, 4.6], [0.02, 3.9]]));
  for (const a of [0, Math.PI / 2]) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.1, 5.2), poly); rib.position.z = 7.4; rib.rotation.z = a; hub.add(rib); }
  hub.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(hub);
  g.userData = { U, len, tris: I.length / 3 * 2 + 28 * 13 * 2 + 24 }; return g;
}

/* ---------- vessels: wet tissue, not plastic. Arteries round and thick-walled, veins a little flattened and darker ---------- */
function vesselMaterial(kind) {
  const vein = kind === 'vein', m = new THREE.MeshPhysicalMaterial({ color: vein ? VEIN_COL : ART_COL, roughness: vein ? 0.42 : 0.36, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color(vein ? 0x7f9be8 : 0xff9a86), envMapIntensity: 0.55 });
  m.userData.u = { uHi: { value: 0 }, uDim: { value: 0 } };
  m.onBeforeCompile = sh => { sh.uniforms.uVCut = VCUT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vVp; varying vec2 vVu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvVp = position; vVu = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vVp; varying vec2 vVu; uniform vec4 uVCut;\n' + HASH)
      .replace('#include <color_fragment>', `#include <color_fragment>
  if (dot(vVp, uVCut.xyz) > uVCut.w) discard;
  { float n1 = hbn(vVp * .9), n2 = hbn(vec3(vVu.x * 9., vVu.y * .35, 3.)), n3 = hbn(vVp * 4.1); vec3 c = diffuseColor.rgb;
    c *= .80 + .26 * n1; c = mix(c, c * vec3(${vein ? '.62,.68,.92' : '.72,.50,.50'}), smoothstep(.45, .8, n2) * .55); c *= .95 + .08 * n3; diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + .22 * (hbn(vVp * 1.7 + 5.) - .5), .15, 1.);'); };
  m.customProgramCacheKey = () => 'hb-vessel-' + kind;
  return m;
}

/* ---------- soft parts on the skull viewer ---------- */
function softSkinMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x8a5f48, roughness: 0.56, metalness: 0, sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x9a6a50), clearcoat: 0.04, clearcoatRoughness: 0.5, transparent: true });
  const u = { uOp: { value: 1 }, uRim: { value: 0 }, uMap: { value: 0 }, uSkinWrap: { value: new THREE.Vector3(0.46, 0.2, 0.11) } }; m.userData.fade = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec4 tcol; varying vec4 vTc; varying vec3 vSp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTc = tcol; vSp = position;');
    /* living skin, as on the layered head (assets/hnhead.js): light bleeds past the shadow edge, further in red; and the tone is not one flat colour */
    const lit = THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
      '{ float ndl = dot( geometryNormal, directLight.direction ); vec3 scat = clamp( ( vec3( ndl ) + uSkinWrap ) / ( ( 1. + uSkinWrap ) * ( 1. + uSkinWrap ) ), 0., 1. ); reflectedLight.directDiffuse += scat * directLight.color * BRDF_Lambert( material.diffuseColor ); }');
    sh.fragmentShader = 'uniform float uOp, uRim, uMap; uniform vec3 uSkinWrap; varying vec4 vTc; varying vec3 vSp;\n' + HASH + '\n' + sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', lit).replace('#include <color_fragment>', `#include <color_fragment>
  { float m1 = hbn(vSp * .16), m2 = hbn(vSp * .9 + 7.), m3 = hbn(vSp * 5.5); vec3 c = diffuseColor.rgb * (.9 + .13 * m1 + .05 * m2); c = mix(c, c * vec3(1.1, .9, .86), smoothstep(.52, .85, m2) * .3); c *= .97 + .05 * m3; diffuseColor.rgb = c;
    float fr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.4); diffuseColor.a *= mix(fr * uRim, 1.0, uOp);
    float ta = clamp(vTc.a, 0., 1.) * uMap; diffuseColor.rgb = mix(diffuseColor.rgb, vTc.rgb * vTc.rgb * 1.05, ta * .82); diffuseColor.a = max(diffuseColor.a, ta * .88); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + .16 * (hbn(vSp * 7.) - .5) + .06 * (hbn(vSp * 1.1) - .5), .2, 1.);'); };
  m.customProgramCacheKey = () => 'hb-skin2';
  return m;
}
/* a soft part fades as one: depth first, then colour, so only its nearest surface blends over what lies beneath */
function softPart(id, order) {
  const S = { id, order, items: [], op: 0, to: 0, rim: 0,
    add(mesh) { mesh.material.transparent = true; const pre = new THREE.Mesh(mesh.geometry, PRE); pre.visible = false; pre.renderOrder = order; mesh.add(pre); S.items.push({ mesh, pre }); return mesh; },
    set(a, rim = 0) { S.op = a; S.rim = rim; const solid = a >= 0.995, on = a > 0.004 || rim > 0.004;
      for (const { mesh, pre } of S.items) { const m = mesh.material, u = m.userData.fade; mesh.visible = on; pre.visible = on && !solid; m.depthWrite = solid; m.depthFunc = solid ? THREE.LessDepth : THREE.LessEqualDepth;
        if (u) { u.uOp.value = solid ? 1 : a; u.uRim.value = rim; } else m.opacity = solid ? 1 : a; mesh.renderOrder = solid ? 0 : order + 1; mesh.castShadow = a > 0.9; } } };
  return S;
}

/* ---------- the local anaesthetic ---------- */
function icosphere(detail) {
  const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => new THREE.Vector3(...v).normalize());
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let d = 0; d < detail; d++) { const mid = new Map(), m = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; if (!mid.has(k)) { mid.set(k, V.length); V.push(V[a].clone().add(V[b]).normalize()); } return mid.get(k); }, G = [];
    for (const [a, b, c] of F) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); G.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); } F = G; }
  const nbr = V.map(() => new Set()); for (const [a, b, c] of F) { nbr[a].add(b).add(c); nbr[b].add(a).add(c); nbr[c].add(a).add(b); }
  return { V, index: F.flat(), nbr: nbr.map(s => [...s]) };
}
/* A fluid body round one point. Free shape: a soft union of a pool at the deposit point and a sleeve along each named nerve, which lengthens as the
   pool grows. Every surface point lies on a ray from the deposit point and is stopped short of the first bone (or named soft part) on that ray. */
function laBody(geo, colour) {
  const uA = { value: 1 }, col = new THREE.Color(colour);
  const mk = side => { const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, depthWrite: false, side, envMapIntensity: 1.6, emissive: col, emissiveIntensity: side === THREE.BackSide ? 0.1 : 0.16, specularIntensity: 1 });
    m.onBeforeCompile = sh => { sh.uniforms.uA = uA; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uA;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n  { float fr = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.8); diffuseColor.a = uA * ${side === THREE.BackSide ? 'mix(.16, .36, fr)' : 'mix(.26, .86, fr)'}; }`); };
    m.customProgramCacheKey = () => 'hb-la-' + side; return m; };
  const grp = new THREE.Group(), back = new THREE.Mesh(geo, mk(THREE.BackSide)), front = new THREE.Mesh(geo, mk(THREE.FrontSide)); back.renderOrder = 10; front.renderOrder = 11; grp.add(back, front); grp.visible = false; return grp;
}
function makeFluid(ctx, cfg, softTris, colour, small) {
  const c0 = ctx.toScene(cfg.at), ico = icosphere(small ? 3 : 4), n = ico.V.length, K = 6, r0 = cfg.r || 6, blobs = [{ c: c0, r: r0, d: 0 }];
  for (const rd of cfg.round || []) { const g = ctx.nerves[rd.nerve], L = g && g.userData.lines && g.userData.lines[rd.line || 0]; if (!L) continue;
    const pts = L.map(p => ctx.toScene(p)); let k0 = 0, best = 1e9; pts.forEach((p, i) => { const d = p.distanceTo(c0); if (d < best) { best = d; k0 = i; } });
    for (const dirn of [1, -1]) { let acc = 0; for (let i = k0; i >= 0 && i < pts.length; i += dirn) { if (i !== k0) acc += pts[i].distanceTo(pts[i - dirn]); if (acc > (rd.reach || 8)) break; if (dirn === -1 && i === k0) continue; blobs.push({ c: pts[i], r: (rd.r || 3) * (1 - 0.35 * acc / (rd.reach || 8)), d: (best + acc) / ((rd.reach || 8) + best) }); } } }
  const rmax = r0 * 1.15 + Math.max(0, ...blobs.map(b => b.c.distanceTo(c0) + b.r)), step = 0.3, R = new Float32Array(n * (K + 1)), p = new THREE.Vector3();
  const field = (q, g) => { let s = 0; const sc = Math.pow(g, 0.45); for (const b of blobs) { const rr = b.r * sc * (b.d ? smooth01(b.d * 0.75, b.d * 0.75 + 0.25, g) : 1); if (rr <= 0.01) continue; const f = rr * rr / (q.distanceToSquared(b.c) + 1e-3); s += f * f * f; } return s; };
  for (let j = 1; j <= K; j++) { const g = j / K; for (let i = 0; i < n; i++) { const v = ico.V[i]; let t = step; while (t < rmax && field(p.copy(c0).addScaledVector(v, t), g) >= 1) t += step;
    const wob = 1 + 0.07 * Math.sin(v.x * 3.1 + v.y * 1.7 + 0.6) * Math.sin(v.z * 2.6 + v.x * 1.3) + 0.04 * Math.sin(v.y * 5.3 + v.z * 4.1); R[j * n + i] = Math.max(0.05, (t - step * 0.5) * wob); } }
  /* what stops it: the true (uncut) surfaces of the listed bones, and the listed soft parts */
  const tris = [], reach = rmax + 1, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const take = (geo, mat) => { const P = geo.attributes.position.array, ix = geo.index.array; for (let k = 0; k < ix.length; k += 3) { a.fromArray(P, ix[k] * 3); b.fromArray(P, ix[k + 1] * 3); c.fromArray(P, ix[k + 2] * 3); if (mat) { a.applyMatrix4(mat); b.applyMatrix4(mat); c.applyMatrix4(mat); }
    const e = Math.max(a.distanceTo(b), b.distanceTo(c)); if (Math.min(a.distanceTo(c0), b.distanceTo(c0), c.distanceTo(c0)) > reach + e) continue; tris.push(a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, c.x - a.x, c.y - a.y, c.z - a.z); } };
  for (const id of cfg.against || []) if (ctx.parts[id]) take(ctx.parts[id].geometry, null);
  for (const m of softTris) { m.updateWorldMatrix(true, false); take(m.geometry, m.matrixWorld); }
  const dB = new Float32Array(n).fill(1e9), gap = cfg.gap == null ? 0.25 : cfg.gap;
  for (let i = 0; i < n; i++) { const v = ico.V[i]; let tb = 1e9; for (let k = 0; k < tris.length; k += 9) { const e1x = tris[k + 3], e1y = tris[k + 4], e1z = tris[k + 5], e2x = tris[k + 6], e2y = tris[k + 7], e2z = tris[k + 8];
      const px = v.y * e2z - v.z * e2y, py = v.z * e2x - v.x * e2z, pz = v.x * e2y - v.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const inv = 1 / det, tx = c0.x - tris[k], ty = c0.y - tris[k + 1], tz = c0.z - tris[k + 2];
      const u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w = (v.x * qx + v.y * qy + v.z * qz) * inv; if (w < 0 || u + w > 1) continue;
      const tt = (e2x * qx + e2y * qy + e2z * qz) * inv; if (tt > 1e-4 && tt < tb) tb = tt; } dB[i] = tb - gap; }
  const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(ico.index); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const grp = laBody(geo, colour);
  const r = new Float32Array(n), r2 = new Float32Array(n); let last = -1;
  const set = g => { g = clamp(g); if (Math.abs(g - last) < 1e-4) return; last = g; grp.visible = g > 0.004; if (!grp.visible) return;
    const f = g * K, j = Math.min(K - 1, Math.floor(f)), k = f - j;
    for (let i = 0; i < n; i++) r[i] = Math.max(0.03, Math.min(R[j * n + i] * (1 - k) + R[(j + 1) * n + i] * k, dB[i]));
    for (let it = 0; it < 2; it++) { for (let i = 0; i < n; i++) { let s = 0; const nb = ico.nbr[i]; for (const q of nb) s += r[q]; r2[i] = Math.min(dB[i], 0.5 * r[i] + 0.5 * s / nb.length); } r.set(r2); }
    for (let i = 0; i < n; i++) { const v = ico.V[i], q = Math.max(0.03, r[i]); pos[i * 3] = c0.x + v.x * q; pos[i * 3 + 1] = c0.y + v.y * q; pos[i * 3 + 2] = c0.z + v.z * q; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  return { group: grp, set, centre: c0, tris: ico.index.length / 3, stoppedBy: tris.length / 9, touching: () => { let k = 0; for (let i = 0; i < n; i++) if (r[i] >= dB[i] - 1e-3) k++; return k / n; }, maxRadius: () => Math.max(...r), dims: () => { geo.computeBoundingBox(); const s = geo.boundingBox.getSize(new THREE.Vector3()); return [s.x, s.y, s.z].map(x => +x.toFixed(1)); } };
}
/* A thin layer of fluid laid on a bone surface under the soft tissue (for a block on the outer surface of a bone). Each point of the layer is dropped
   onto the true bone surface along the given normal, so the layer follows the bone; its upper face is kept below the soft part above it. */
function makeSheet(ctx, cfg, softMeshes, colour, small) {
  const S = cfg.sheet, c0 = ctx.toScene(cfg.at), n = dirScene(S.n).normalize(), a0 = dirScene(S.along || [0, 0, 1]), u = a0.addScaledVector(n, -a0.dot(n)).normalize(), w = new THREE.Vector3().crossVectors(n, u);
  const [ra, rb] = S.r || [7, 5], thick = S.thick || 2.2, gap = cfg.gap == null ? 0.15 : cfg.gap, NR = small ? 8 : 12, NS = small ? 24 : 40, K = 5, nv = 1 + NR * NS, reach = Math.max(ra, rb) + 9;
  const boneT = [], softT = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const take = (out, geo, mat) => { const P = geo.attributes.position.array, ix = geo.index.array; for (let k = 0; k < ix.length; k += 3) { a.fromArray(P, ix[k] * 3); b.fromArray(P, ix[k + 1] * 3); c.fromArray(P, ix[k + 2] * 3); if (mat) { a.applyMatrix4(mat); b.applyMatrix4(mat); c.applyMatrix4(mat); }
    const e = Math.max(a.distanceTo(b), b.distanceTo(c)); if (Math.min(a.distanceTo(c0), b.distanceTo(c0), c.distanceTo(c0)) > reach + e) continue; out.push(a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, c.x - a.x, c.y - a.y, c.z - a.z); } };
  for (const id of cfg.against || []) if (ctx.parts[id]) take(boneT, ctx.parts[id].geometry, null);
  for (const m of softMeshes) { m.updateWorldMatrix(true, false); take(softT, m.geometry, m.matrixWorld); }
  const hit = (T, o, v, far) => { let tb = far; for (let k = 0; k < T.length; k += 9) { const e1x = T[k + 3], e1y = T[k + 4], e1z = T[k + 5], e2x = T[k + 6], e2y = T[k + 7], e2z = T[k + 8];
      const px = v.y * e2z - v.z * e2y, py = v.z * e2x - v.x * e2z, pz = v.x * e2y - v.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const inv = 1 / det, tx = o.x - T[k], ty = o.y - T[k + 1], tz = o.z - T[k + 2];
      const uu = (tx * px + ty * py + tz * pz) * inv; if (uu < 0 || uu > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, ww = (v.x * qx + v.y * qy + v.z * qz) * inv; if (ww < 0 || uu + ww > 1) continue;
      const tt = (e2x * qx + e2y * qy + e2z * qz) * inv; if (tt > 1e-4 && tt < tb) tb = tt; } return tb; };
  const stages = [], o = new THREE.Vector3(), q = new THREE.Vector3(), dn = n.clone().negate(); let onBone = 0, maxTop = 0;
  for (let j = 0; j <= K; j++) { const g = j / K, sc = Math.sqrt(g), th = thick * (0.3 + 0.7 * g), P = new Float32Array(nv * 6);
    if (!j) { for (let k = 0; k < nv * 2; k++) { P[k * 3] = c0.x + n.x * gap; P[k * 3 + 1] = c0.y + n.y * gap; P[k * 3 + 2] = c0.z + n.z * gap; } stages.push(P); continue; }
    let hPrev = new Float32Array(NS), h0 = 0; if (j === K) { onBone = 0; maxTop = 0; }
    for (let i = 0; i <= NR; i++) { const rho = i / NR, hNow = new Float32Array(NS);
      for (let s = 0; s < (i ? NS : 1); s++) { const ang = s / NS * Math.PI * 2, wob = 1 + 0.1 * Math.sin(3 * ang + 0.7) + 0.06 * Math.sin(5 * ang + 2.1), k = i ? 1 + (i - 1) * NS + s : 0;
        q.copy(c0).addScaledVector(u, ra * sc * rho * Math.cos(ang) * wob).addScaledVector(w, rb * sc * rho * Math.sin(ang) * wob);
        o.copy(q).addScaledVector(n, 7); const t = hit(boneT, o, dn, 16), miss = t >= 16, h = miss ? (i ? hPrev[s] : 0) - 0.3 : 7 - t; if (!i) h0 = h; hNow[s] = h;
        o.copy(q).addScaledVector(n, h + gap); const prof = Math.pow(Math.max(0, 1 - rho * rho), 0.55), cap = softT.length ? hit(softT, o, n, 12) - 0.35 : 12, top = miss ? 0.04 : Math.max(0.04, Math.min(th * prof + 0.1, cap));
        if (j === K) { if (!miss) onBone++; maxTop = Math.max(maxTop, top); }
        P[k * 3] = o.x + n.x * top; P[k * 3 + 1] = o.y + n.y * top; P[k * 3 + 2] = o.z + n.z * top; P[(nv + k) * 3] = o.x; P[(nv + k) * 3 + 1] = o.y; P[(nv + k) * 3 + 2] = o.z; }
      if (!i) hPrev.fill(h0); else hPrev = hNow; }
    stages.push(P); }
  const idx = [], ring = (i, s) => 1 + (i - 1) * NS + (s % NS);
  for (let s = 0; s < NS; s++) { idx.push(0, ring(1, s), ring(1, s + 1), nv, nv + ring(1, s + 1), nv + ring(1, s)); }
  for (let i = 1; i < NR; i++) for (let s = 0; s < NS; s++) { const p0 = ring(i, s), p1 = ring(i, s + 1), q0 = ring(i + 1, s), q1 = ring(i + 1, s + 1); idx.push(p0, q0, p1, p1, q0, q1, nv + p0, nv + p1, nv + q0, nv + p1, nv + q1, nv + q0); }
  for (let s = 0; s < NS; s++) { const p0 = ring(NR, s), p1 = ring(NR, s + 1); idx.push(p0, nv + p0, p1, p1, nv + p0, nv + p1); }
  const pos = new Float32Array(nv * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 6), 3));
  const grp = laBody(geo, colour); let last = -1;
  const set = g => { g = clamp(g); if (Math.abs(g - last) < 1e-4) return; last = g; grp.visible = g > 0.004; if (!grp.visible) return; const f = g * K, j = Math.min(K - 1, Math.floor(f)), k = f - j, A = stages[j], B2 = stages[j + 1];
    for (let i = 0; i < pos.length; i++) pos[i] = A[i] * (1 - k) + B2[i] * k; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  return { group: grp, set, centre: c0, tris: idx.length / 3, stoppedBy: (boneT.length + softT.length) / 9, touching: () => onBone / nv, maxRadius: () => Math.max(ra, rb),
    dims: () => { const P = stages[K]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let k = 0; k < nv; k++) { q.set(P[k * 3] - c0.x, P[k * 3 + 1] - c0.y, P[k * 3 + 2] - c0.z); const x = q.dot(u), y = q.dot(w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [+(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1), +maxTop.toFixed(1)]; } };
}

/* ---------- the block ---------- */
export async function mountBlock(host, opts = {}) {
  const def = typeof opts.block === 'string' ? await getJ('blocks/' + opts.block + '.json' + (opts.bust ? '?' + opts.bust : '')) : opts.block;
  if (!def || !Array.isArray(def.views) || !def.views.length) throw new Error('hnblock: no views in the block definition');
  const built = def.built ? await getJ(def.built + (opts.bust ? '?' + opts.bust : '')).catch(() => null) : null;   /* this block's own constructed structures */
  const small = typeof matchMedia === 'function' && matchMedia('(max-width: 640px)').matches, laCol = def.laColour || LA_COL;
  host.classList.add('hb');
  const B = { def, view: null, ti: -1, playing: false, timer: 0, soft: {}, vessels: {}, bones: {}, faces: {}, needles: {}, fluids: {}, stamp: 0, sub: '', api: null, ctx: null, territories: null, skin: null, deform: makeDeformer(), cut: { k: 1, to: 1, fin: null } };
  const stepsOf = v => v.tour || [];
  const restOf = v => { const s = stepsOf(v); return s.find(x => x.id === (v.rest || 'la')) || s.filter(x => x.id !== 'numbed').pop() || s[s.length - 1] || { id: 'rest' }; };
  const stepNow = v => (B.ti >= 0 && stepsOf(v)[B.ti]) || restOf(v);
  const whenOk = (l, step) => !l.when || (Array.isArray(l.when) ? l.when : [l.when]).includes(step.id);

  /* the state the viewer is given: the view, changed by the tour step in hand */
  function stateFor(v0) {
    const v = def.views.find(x => x.id === v0.id) || v0, step = stepNow(v), st = { ...v, ...(step.set || {}) };
    if (step.open === false) for (const k of ['planes', 'boxes', 'trough', 'hide', 'ghost', 'ghostAll']) delete st[k];
    st.caps = v.caps !== false;
    const N = v.needle, tp = N ? (N.redirect && step.needle === 'in' ? N.redirect.tip : N.tip) : null, tipS = N ? tp.slice(0, 3) : null, hubS = N ? [0, 1, 2].map(i => N.entry[i] - (tp[i] - N.entry[i]) / Math.hypot(...[0, 1, 2].map(k => tp[k] - N.entry[k])) * (N.labelOut || 14)) : null;
    st.labels = step.labels === false ? [] : (v.labels || []).filter(l => !(small && l.wide)).filter(l => step.labels === 'own' ? typeof l !== 'string' && l.when && whenOk(l, step) : typeof l === 'string' || whenOk(l, step)).map(l => typeof l === 'string' ? l : l.open ? l.open : { ...l, at: l.at === 'needle' ? hubS : l.at === 'tip' ? tipS : l.at === 'la' ? (v.la && v.la.at) : l.at }).filter(l => typeof l === 'string' || Array.isArray(l.at));
    const ves = step.vessels || v.vessels || []; if (st.nerves !== 'all') st.nerves = [...(st.nerves || []), ...ves];
    st.cam = step.cam || v.cam;
    st._hb = { view: v, step, vessels: ves, soft: { ...(v.soft || {}), ...(step.soft || {}) }, needle: step.needle || 'out', la: step.la || 0, numbed: !!step.numbed, section: !!step.section };
    return st;
  }

  const extend = async ctx => { B.ctx = ctx; const { root } = ctx;
    /* vessels: registered beside the nerves, so the viewer's own name-tag rule (on: name) and its hide and show work for them */
    const want = def.vessels || []; if (want.length) { const paths = await ctx.getJ('paths_hn_r.json'), vg = new THREE.Group(); vg.name = 'vessels'; root.add(vg);
      for (const w of want) { const e = w.built ? ((built && built.vessels) || []).find(x => x.n === w.n) : (paths.vessels || []).find(x => x.n === w.n); if (!e) { console.warn('hnblock: vessel not found:', w.n); continue; }
        const kind = w.kind || e.kind || (e.k === 'vein' ? 'vein' : 'artery'), mat = vesselMaterial(kind), g = new THREE.Group(), lines = e.l.filter((L, i) => !w.lines || w.lines.includes(i)); g.name = w.n;
        lines.forEach((L, li) => { if (L.length < 2) return; const { P, R } = smoothLine(L, 0, 0.8, ctx.toScene), rs = R.map(x => Math.max(w.rMin || 0.35, x * (w.rScale || 1))); const m = new THREE.Mesh(tubeGeo(P, rs, Math.max(...rs) > 1 ? 14 : 9, kind === 'vein' ? 0.74 : 0.96, li * 1.7 + w.n.length), mat); m.castShadow = true; m.receiveShadow = true; g.add(m); });
        g.userData = { origin: !w.built && e.origin === 'source' ? 'source' : 'constructed', flags: e.flags, sources: e.sources, group: 'vessel', lines, mat, kind, vessel: true }; vg.add(g); ctx.nerves[w.n] = g; B.vessels[w.n] = g; } }
    /* small pieces of bone constructed for this block (each carries its sources): drawn in the viewer's own bone material and registered as a part, so hide, fade and the flat cuts treat them like bone */
    for (const w of def.bones || []) { const e = w.built && built ? (built.bones || []).find(x => x.id === w.id) : null; if (!e) { console.warn('hnblock: bone not found:', w.id); continue; }
      const pos = new Float32Array(e.pos.length); for (let i = 0; i < pos.length; i += 3) { pos[i] = e.pos[i] - C0[0]; pos[i + 1] = e.pos[i + 2] - C0[2]; pos[i + 2] = -(e.pos[i + 1] - C0[1]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(e.idx); g.computeVertexNormals(); g.computeBoundingSphere(); g.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(pos.length / 3).fill(1), 1));
      const u = { ...ctx.U, uFade: { value: 1 }, uTooth: { value: 0 }, uForOn: { value: 0 }, uCutM: { value: new Array(ctx.NPL).fill(0) }, uBoxM: { value: new Array(ctx.NBX).fill(0) }, uTrOn: { value: 0 }, uCap: { value: new THREE.Vector4(0, 1, 0, 0) } };
      const mesh = new THREE.Mesh(g, ctx.boneMaterial('bone', u)); mesh.name = e.id; mesh.userData = { name: e.name, kind: 'bone', u, origin: 'constructed', sources: e.sources }; mesh.customDepthMaterial = ctx.depthMaterial(u); mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); ctx.parts[e.id] = mesh; B.bones[e.id] = { mesh, follows: w.follows || null }; }
    /* true cut faces for cross-sections (built for this block): flat geometry in the plane of the cut, cortical rim over spongy bone; shown only in the steps that name them */
    for (const w of def.faces || []) { const e = w.built && built ? (built.faces || []).find(x => x.id === w.id) : null; if (!e) { console.warn('hnblock: cut face not found:', w.id); continue; }
      const pos = new Float32Array(e.pos.length); for (let i = 0; i < pos.length; i += 3) { pos[i] = e.pos[i] - C0[0]; pos[i + 1] = e.pos[i + 2] - C0[2]; pos[i + 2] = -(e.pos[i + 1] - C0[1]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(e.col), 3)); g.setIndex(e.idx); g.computeVertexNormals(); g.computeBoundingSphere();
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, side: THREE.DoubleSide });
      mat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFp = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp;\n' + HASH).replace('#include <color_fragment>', `#include <color_fragment>
  { float sp = 1. - smoothstep(.74, .86, vColor.r), n1 = hbn(vFp * 1.7), n2 = hbn(vFp * 3.9 + 3.), tr = smoothstep(.44, .58, n1 * .6 + n2 * .4); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(.50,.30,.24), vec3(1.12,1.08,1.), tr), sp); diffuseColor.rgb *= .95 + .1 * hbn(vFp * .6); }`); };
      mat.customProgramCacheKey = () => 'hb-face'; const mesh = new THREE.Mesh(g, mat); mesh.name = e.id; mesh.visible = false; mesh.receiveShadow = true; root.add(mesh); B.faces[e.id] = mesh; }
    /* where the needles cross each soft part (site mm): the meshes are made finer there, so a dent a few millimetres wide can show */
    const crossPts = {}; for (const v of def.views) if (v.needle) { const N = v.needle; for (const [tip, list] of [[N.tip, N.crosses], ...(N.redirect ? [[N.redirect.tip, N.redirect.crosses]] : [])]) { const d = [0, 1, 2].map(i => tip[i] - N.entry[i]), Ln = Math.hypot(...d); for (const c of list || []) (crossPts[c.surface] = crossPts[c.surface] || []).push({ x: N.entry[0] + d[0] / Ln * c.s, y: N.entry[1] + d[1] / Ln * c.s, z: N.entry[2] + d[2] / Ln * c.s }); } }
    /* soft parts. On the layered head they are the head's own layers; on the skull viewer they are loaded here */
    const deformable = [];
    if (ctx.layers) { for (const k of ['skin', 'muscle']) for (const it of ctx.layers[k].items) deformable.push(it.mesh); }
    else if ((def.soft || []).length) { const softG = new THREE.Group(); softG.name = 'soft'; root.add(softG); const mR = new THREE.Group(); mR.matrixAutoUpdate = false; mR.matrix.copy(SITE); mR.matrixWorldNeedsUpdate = true; softG.add(mR);
      let mf = null, man = null;
      /* faded layers are drawn from deep to superficial: the muscles in the order listed, the skin last. Anything see-through that lies deeper (the local anaesthetic) is drawn before them */
      for (const [k, s] of (def.soft || []).entries()) { const S = softPart(s.id, s.kind === 'skin' ? 36 : 20 + k * 2); S.label = s.label || s.id; S.kind = s.kind; B.soft[s.id] = S;
        try {
          if (s.kind === 'skin') { const [J, buf] = await Promise.all([ctx.getJ('skin.json'), ctx.getB('skin.bin')]), m = J.meshes.find(x => x.id === (small ? 'skin_hn_low' : 'skin_hn')) || J.meshes[0];
            const src = ctx.morph ? ctx.morph.array(new Float32Array(buf.slice(m.pos_offset, m.pos_offset + m.vert_count * 12))) : new Float32Array(buf, m.pos_offset, m.vert_count * 3), pos = new Float32Array(src.length);
            for (let i = 0; i < src.length; i += 3) { pos[i] = src[i] - C0[0]; pos[i + 1] = src[i + 2] - C0[2]; pos[i + 2] = -(src[i + 1] - C0[1]); }
            const idx0 = m.idx_type === 'u32' ? new Uint32Array(buf, m.idx_offset, m.tri_count * 3) : new Uint16Array(buf, m.idx_offset, m.tri_count * 3), g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g0.setIndex(new THREE.BufferAttribute(idx0, 1)); g0.computeVertexNormals();
            const entries = def.views.filter(v => v.needle).map(v => ctx.toScene(v.needle.entry)), fine = refineNear(pos, idx0, entries, 15, small ? 1 : 2, g0.attributes.normal.array); g0.dispose(); B.skinMove = fine.maxMove;
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(fine.pos, 3)); g.setIndex(new THREE.BufferAttribute(fine.idx, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.fine = fine;
            g.setAttribute('tcol', new THREE.BufferAttribute(new Float32Array(fine.pos.length / 3 * 4), 4)); const mesh = new THREE.Mesh(g, softSkinMaterial()); mesh.name = 'skin'; mesh.receiveShadow = true; softG.add(mesh); S.add(mesh); B.skin = { mesh, rec: m }; deformable.push(mesh); }
          else if (s.kind === 'muscle') { mf = mf || await import('./musclefibre.js'); man = man || await ctx.getJ('fibre/manifest.json');
            for (const key of s.fibre || []) { const e = man.muscles[key]; if (!e) { console.warn('hnblock: muscle not in the fibre pack:', key); continue; } const g0 = await mf.muscleFibreGeometry(e); if (!g0) continue;
              const g = g0.clone(); g.setAttribute('position', new THREE.BufferAttribute(ctx.morph ? ctx.morph.array(new Float32Array(g0.attributes.position.array)) : new Float32Array(g0.attributes.position.array), 3)); g.computeVertexNormals(); g.computeBoundingSphere();
              const gg = crossPts[s.id] ? refineGeo(g, crossPts[s.id], 11) : g, mesh = new THREE.Mesh(gg, mf.muscleFibreMaterial(e, { quality: 'auto' })); mesh.name = key; mesh.receiveShadow = true; mR.add(mesh); S.add(mesh); deformable.push(mesh); } }
        } catch (err) { console.warn('hnblock: soft part not loaded:', s.id, err); }
        S.set(0); } }
    B.deformable = deformable;
    /* the skin areas of the named nerves (for "what is numbed") */
    if (B.skin && def.views.some(v => v.numbed && (v.numbed.territories || []).length)) { try { const SJ = await ctx.getJ('sensory_hn.json'), SB = await ctx.getB('sensory_hn.bin'), rec = (SJ.meshes || []).find(x => x.id === B.skin.rec.id && x.vert_count === B.skin.rec.vert_count); if (rec) B.territories = { SJ, SB, rec }; } catch (e) { /* no sensory pack: the step still lists the areas in words */ } }
    /* per view: needle and local anaesthetic */
    const toolG = new THREE.Group(); toolG.name = 'block tools'; root.add(toolG);
    for (const v of def.views) {
      if (v.needle) { const N = v.needle, E = ctx.toScene(N.entry), T = ctx.toScene(N.tip), D = T.clone().sub(E), len = D.length(); D.normalize();
        const obj = needleObject(N.length || 80, N.r || 0.42, N.marks !== false); obj.quaternion.setFromUnitVectors(ZAX, D.clone().negate()); obj.visible = false; toolG.add(obj);
        const nd = { id: v.id, obj, E, D, len, end: len, lead: N.lead == null ? 16 : N.lead, layers: indentLayers(N.crosses), crosses: (N.crosses || []).slice().sort((a, b) => a.s - b.s), stop: N.stop == null ? len : N.stop, s: null, to: null, speed: N.speed || 15 };
        /* a second pass from the same skin point: the needle is drawn back to 'withdraw' mm, turned, and passed in again. Layers already pierced stay pierced */
        if (N.redirect) { const R2 = N.redirect, D2 = ctx.toScene(R2.tip).sub(E), len2 = D2.length(); D2.normalize(); const w = Math.min(len - 1, R2.withdraw == null ? len * 0.4 : R2.withdraw), c2 = (R2.crosses || []).filter(c => c.s > w).sort((a, b) => a.s - b.s);
          Object.assign(nd, { D2, len2, w, uB: len + (len - w), uC: len + (len - w) + SWING, end: len + (len - w) + SWING + (len2 - w), layers2: indentLayers([...(N.crosses || []).filter(c => c.s < w - 0.5), ...c2]), crosses2: c2 }); }
        B.needles[v.id] = nd; }
      if (v.la) { const softTris = (v.la.againstSoft || []).flatMap(id => B.soft[id] ? B.soft[id].items.map(i => i.mesh) : []); const f = (v.la.sheet ? makeSheet : makeFluid)(ctx, v.la, softTris, v.la.colour || laCol, small); toolG.add(f.group); B.fluids[v.id] = { ...f, g: 0, to: 0 }; }
    }
    return {
      state: stateFor,
      leave() { pause(); B.ti = -1; B.sub = ''; },
      apply(st) { const h = st._hb; if (!h) return; const changed = B.view !== h.view; B.view = h.view; const snap = changed || ctx.still || B.instant; B.instant = false; B.stamp++;
        for (const n in B.vessels) B.vessels[n].visible = h.vessels.includes(n);
        for (const id in B.bones) { const b = B.bones[id], q = b.follows && ctx.parts[b.follows]; if (!q) continue; const m = b.mesh, f = q.userData.u.uFade.value; m.visible = q.visible; m.userData.u.uFade.value = f; m.material.transparent = f < 1; m.material.depthWrite = f >= 1; m.renderOrder = f < 1 ? 5 : 0; m.castShadow = f >= 1; }
        sectionDiscs(h.section ? st : null); for (const id in B.faces) B.faces[id].visible = (h.step.faces || []).includes(id);
        { const pl = (st.planes || [])[0]; if (pl) { const n = dirScene(pl.n); VCUT.value.set(n.x, n.y, n.z, n.dot(ctx.toScene(pl.at)) + 0.4); } else VCUT.value.set(0, 1, 0, 1e9); }
        for (const id in B.soft) { const S = B.soft[id]; S.to = h.soft[id] || 0; if (snap) { S.op = S.to; S.set(S.op, S.kind === 'skin' ? rimFor(S.op) : 0); } }
        paint(h.numbed ? h.view.numbed : null);
        for (const id in B.needles) { const nd = B.needles[id]; if (id !== h.view.id) { nd.obj.visible = false; nd.s = null; nd.to = null; continue; } nd.to = h.needle === 'in' ? nd.end : h.needle === 'first' ? nd.len : h.needle === 'skin' ? 0 : typeof h.needle === 'number' ? h.needle : null; if (snap) { nd.s = nd.to; } else if (nd.to != null && nd.s == null) nd.s = -nd.lead; }
        for (const id in B.fluids) { const f = B.fluids[id]; f.to = id === h.view.id ? h.la : 0; if (snap || id !== h.view.id) { f.g = f.to; f.set(f.g); } }
        /* the opening: boxes and trough grow from nothing when a step opens the bone */
        const open = h.step.open !== false; if (snap) { B.cut.k = B.cut.to = open ? 1 : 0; } else if ((open ? 1 : 0) !== B.cut.to) { B.cut.to = open ? 1 : 0; B.cut.k = 0; }
        if (changed) B.camKey = JSON.stringify(st.cam);
        B.cut.fin = open ? { box: ctx.U.uBoxA.value.map((a, i) => [a.clone(), ctx.U.uBoxB.value[i].clone()]), tr: ctx.U.uTr.value.map(t => t.w), pl: ctx.U.uCut.value.map(c => c.w) } : null; cutPose();
        retarget(h, snap); syncBar(); kick(); },
      panel(st) { const h = st._hb; if (!h) return ''; const v = h.view, key = [];
        if (v.la) key.push(`<li><i style="background:${esc(v.la.colour || laCol)}"></i>Local anaesthetic (illustrative: no volume is implied)</li>`);
        const kinds = new Set(h.vessels.map(n => B.vessels[n] && B.vessels[n].userData.kind)); if (kinds.has('artery')) key.push(`<li><i style="background:${ART_COL}"></i>Artery</li>`); if (kinds.has('vein')) key.push(`<li><i style="background:${VEIN_COL}"></i>Vein</li>`);
        key.push('<li><i style="background:#ffb20b"></i>Nerve</li>');
        const nb = h.numbed && v.numbed ? `<div class="hb-numb"><h4>What goes numb</h4><ul>${(v.numbed.territories || []).map(id => { const t = terr(id); return `<li><i style="background:${esc((t && t.colour) || '#8fa3b5')}"></i>Skin: ${esc(t ? t.name : id)}</li>`; }).join('')}${(v.numbed.also || []).map(t => `<li><i class="hb-dot0"></i>${esc(t)}</li>`).join('')}</ul>${v.numbed.note ? `<p>${esc(v.numbed.note)}</p>` : ''}</div>` : '';
        return nb + `<ul class="hb-key" aria-label="Key">${key.join('')}</ul>${def.note ? `<p class="hb-note">${esc(def.note)}</p>` : ''}`; },
      seen: (p, l, a) => seen(p, l, a), click: () => false, block: B };
  };

  /* ----- name tags: a tag is hidden while its point is covered by a solid soft part or by solid bone (bone that a cut has taken away does not count).
     Worked out when the camera has come to rest, not on every frame. ----- */
  const occ = { val: new Map(), fresh: new Set(), cam: '', t: 0, timer: 0, ray: new THREE.Raycaster() }, oDir = new THREE.Vector3();
  function cutAway(pt, u) { const U = B.ctx.U;
    for (let i = 0; i < u.uCutM.value.length; i++) if (u.uCutM.value[i] > 0.5) { const c = U.uCut.value[i]; if (pt.x * c.x + pt.y * c.y + pt.z * c.z > c.w) return true; }
    for (let i = 0; i < u.uBoxM.value.length; i++) if (u.uBoxM.value[i] > 0.5) { const a = U.uBoxA.value[i], b = U.uBoxB.value[i]; if (pt.x > a.x && pt.y > a.y && pt.z > a.z && pt.x < b.x && pt.y < b.y && pt.z < b.z) return true; }
    if (u.uTrOn.value > 0.5) { const T = U.uTr.value, n = U.uTrN.value, D = U.uTrDir.value; for (let i = 0; i < n - 1; i++) { const a = T[i], b = T[i + 1], abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z, t = clamp(((pt.x - a.x) * abx + (pt.y - a.y) * aby + (pt.z - a.z) * abz) / (abx * abx + aby * aby + abz * abz || 1));
        const dx = pt.x - a.x - abx * t, dy = pt.y - a.y - aby * t, dz = pt.z - a.z - abz * t, rr = a.w + (b.w - a.w) * t, lat = dx * D.x + dy * D.y + dz * D.z, dl = Math.hypot(dx - lat * D.x, dy - lat * D.y, dz - lat * D.z); if (dl < rr && lat > -0.4 * rr && lat < 16) return true; } }
    return false; }
  function covered(p) { const ctx = B.ctx, cam = ctx.camera.position, dist = oDir.copy(p).sub(cam).length(); if (dist < 2) return false; occ.ray.set(cam, oDir.multiplyScalar(1 / dist)); occ.ray.near = 0; occ.ray.far = dist - 1.4;
    for (const id in B.soft) { const S = B.soft[id]; if (S.op < 0.6) continue; for (const it of S.items) if (occ.ray.intersectObject(it.mesh, false).length) return true; }
    for (const id in ctx.parts) { const m = ctx.parts[id], u = m.userData.u; if (!m.visible || !u || u.uFade.value < 0.9) continue; for (const hh of occ.ray.intersectObject(m, false)) if (!cutAway(hh.point, u)) return true; }
    return false; }
  function seen(p, l, a) { if (!B.view || (l && (l.kind === 'tool' || l.kind === 'la' || (l.kind === 'open' && a && !a.n)))) return true;
    const cam = B.ctx.camera.position, ck = cam.x.toFixed(1) + ',' + cam.y.toFixed(1) + ',' + cam.z.toFixed(1) + '|' + B.stamp, key = p.x.toFixed(1) + ',' + p.y.toFixed(1) + ',' + p.z.toFixed(1), now = performance.now();
    if (ck !== occ.cam) { occ.cam = ck; occ.t = now; occ.fresh.clear(); clearTimeout(occ.timer); if (!B.ctx.still) occ.timer = setTimeout(() => B.ctx.draw(), 200); }
    if (occ.fresh.has(key)) return occ.val.get(key);
    if (!B.ctx.still && (now - occ.t < 160 || B.busy)) return occ.val.has(key) ? occ.val.get(key) : true;
    const v = !covered(p); occ.val.set(key, v); occ.fresh.add(key); return v; }

  /* ----- cross-sections: where the first flat cut of the step passes through a nerve or a vessel, its cut end is drawn (fascicles; wall and lumen) ----- */
  let discG = null; const discMats = {};
  const discMat = kind => discMats[kind] || (discMats[kind] = (() => { const m = new THREE.MeshStandardMaterial({ color: kind === 'nerve' ? 0xf0cf7a : kind === 'vein' ? 0x3A66D0 : 0xD43D2F, roughness: 0.6, metalness: 0, side: THREE.DoubleSide }); m.defines = { USE_UV: '' };
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', kind === 'nerve'
      ? '#include <color_fragment>\n  { vec2 q = (vUv - .5) * 2.; float r = length(q); vec2 c = fract(q * 2.3 + .5) - .5; float fas = 1. - smoothstep(.26, .34, length(c)); diffuseColor.rgb = mix(vec3(.74,.55,.24), vec3(1.,.86,.46), fas * (1. - smoothstep(.72, .86, r))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.70,.50,.20), smoothstep(.84, .95, r)); }'
      : '#include <color_fragment>\n  { float r = length(vUv - .5) * 2.; diffuseColor.rgb = mix(vec3(.14,.02,.03), diffuseColor.rgb, smoothstep(' + (kind === 'vein' ? '.78, .86' : '.56, .64') + ', r)); }'); };
    m.customProgramCacheKey = () => 'hb-disc-' + kind; return m; })());
  function sectionDiscs(st) { const ctx = B.ctx; if (discG) { discG.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); ctx.root.remove(discG); discG = null; }
    const pl = st && (st.planes || [])[0]; if (!pl) return; discG = new THREE.Group(); discG.name = 'cut ends'; ctx.root.add(discG);
    const n = dirScene(pl.n).normalize(), w = n.dot(ctx.toScene(pl.at)) + 0.4, quat = new THREE.Quaternion().setFromUnitVectors(ZAX, n);
    for (const name in ctx.nerves) { const g = ctx.nerves[name]; if (!g.visible || !g.userData.lines) continue; const kind = g.userData.vessel ? g.userData.kind : 'nerve';
      for (const Ln of g.userData.lines) for (let i = 0; i < Ln.length - 1; i++) { const a = ctx.toScene(Ln[i]), b = ctx.toScene(Ln[i + 1]), da = a.dot(n) - w, db = b.dot(n) - w; if (da * db > 0 || da === db) continue;
        const c = a.lerp(b, da / (da - db)); let r = 0, best = 9; for (const me of g.children) { const P = me.geometry && me.geometry.attributes.position, Rr = me.geometry && me.geometry.attributes.rad; if (!P || !Rr) continue; for (let k = 0; k < P.count; k += 2) { const d = (P.getX(k) - c.x) ** 2 + (P.getY(k) - c.y) ** 2 + (P.getZ(k) - c.z) ** 2; if (d < best) { best = d; r = Rr.getX(k); } } }
        if (!r) continue; const d = new THREE.Mesh(new THREE.CircleGeometry(r * 1.03, 24), discMat(kind)); d.position.copy(c).addScaledVector(n, 0.04); d.quaternion.copy(quat); d.renderOrder = 2; discG.add(d); } } }

  /* ----- skin territories ----- */
  const terr = id => B.territories && B.territories.SJ.territories.find(t => t.id === id);
  let painted = '';
  function paint(numbed) { if (!B.skin) return; const u = B.skin.mesh.material.userData.fade, ids = numbed && B.territories ? (numbed.territories || []) : [], key = ids.join(','); u.uMap.value = ids.length ? 1 : 0; if (key === painted) return; painted = key;
    const tc = B.skin.mesh.geometry.attributes.tcol.array; tc.fill(0); if (ids.length) { const { SB, rec } = B.territories, n = rec.vert_count, A = new Uint8Array(SB, rec.a.offset, n), Bb = new Uint8Array(SB, rec.b.offset, n), W = new Uint8Array(SB, rec.w.offset, n), col = {};
      for (const id of ids) { const t = terr(id); if (t) { const c = new THREE.Color(t.colour || '#66ccff'); col[t.index] = [c.r, c.g, c.b]; } }
      /* a = the nerve that supplies the point, b = its neighbour where two areas overlap, w = the share of a */
      for (let i = 0; i < n; i++) { const ca = col[A[i]], cb = col[Bb[i]]; if (!ca && !cb) continue; const w = Bb[i] ? W[i] / 255 : 1, c1 = ca || cb, c2 = cb || ca, k = ca && cb ? w : 1;
        tc[i * 4] = c1[0] * k + c2[0] * (1 - k); tc[i * 4 + 1] = c1[1] * k + c2[1] * (1 - k); tc[i * 4 + 2] = c1[2] * k + c2[2] * (1 - k); tc[i * 4 + 3] = ca && cb ? 1 : ca ? w : 1 - w; }
      const fine = B.skin.mesh.geometry.userData.fine; if (fine) fine.parents.forEach(([a, b], k) => { const i = (fine.n0 + k) * 4; for (let c = 0; c < 4; c++) tc[i + c] = 0.5 * (tc[a * 4 + c] + tc[b * 4 + c]); }); }
    B.skin.mesh.geometry.attributes.tcol.needsUpdate = true; }
  const rimFor = op => 0.5 * smooth01(0, 0.12, op) * (1 - smooth01(0.6, 1, op)) + (op > 0.004 ? 0.12 : 0);

  /* ----- the opening of the bone, drawn in over a short time ----- */
  function cutPose() { const c = B.cut, U = B.ctx.U; if (!c.fin) return; const k = ease(clamp(c.k));
    c.fin.box.forEach(([a, b], i) => { U.uBoxA.value[i].copy(a); U.uBoxB.value[i].copy(b); if (k < 1) { const mid = a.clone().add(b).multiplyScalar(0.5); U.uBoxA.value[i].lerpVectors(mid, a, k); U.uBoxB.value[i].lerpVectors(mid, b, k); } });
    c.fin.tr.forEach((w, i) => { U.uTr.value[i].w = w * k; }); c.fin.pl.forEach((w, i) => { U.uCut.value[i].w = w + (1 - k) * 120; }); }

  /* ----- needle, tissue and fluid in time ----- */
  let raf = 0, tPrev = 0, deformKey = ''; const dA = new THREE.Vector3(), dB = new THREE.Vector3();
  /* where the needle is for the scalar u: 0..len first pass; then drawn back to w; then turned (SWING units); then the second pass */
  function poseOf(nd, u) { if (!nd.D2 || u <= nd.len) return { s: u, D: nd.D, pass: 0, phase: 'in' };
    if (u <= nd.uB) return { s: nd.len - (u - nd.len), D: nd.D, pass: 0, phase: 'back' };
    if (u <= nd.uC) return { s: nd.w, D: dA.copy(nd.D).lerp(nd.D2, ease((u - nd.uB) / SWING)).normalize(), pass: 0, phase: 'turn' };
    return { s: nd.w + (u - nd.uC), D: nd.D2, pass: 1, phase: 'in' }; }
  function retarget(h, snap) { const nd = B.needles[h.view.id]; if (nd && snap) poseNeedle(nd, true); if (!nd && deformKey) { B.deform.clear(); B.deform.owner = null; deformKey = ''; } }
  function poseNeedle(nd, force) { const vis = nd.s != null; nd.obj.visible = vis; if (!vis) { if (deformKey && deformKey !== 'off') { B.deform.apply(null); deformKey = 'off'; } return; }
    const P = poseOf(nd, nd.s); nd.obj.position.copy(nd.E).addScaledVector(P.D, P.s); nd.obj.quaternion.setFromUnitVectors(ZAX, dB.copy(P.D).negate()); nd.obj.userData.U.uIn.value = Math.max(0, P.s);
    if (B.deformable.length) { if (P.phase !== 'in') { if (deformKey !== 'off') { B.deform.apply(null); deformKey = 'off'; } return; }
      const own = nd.id + ':' + P.pass; if (B.deform.owner !== own) { B.deform.set(B.deformable, nd.E, P.D, P.pass ? nd.len2 : nd.len); B.deform.owner = own; deformKey = ''; }
      const back = nd.to == null || nd.to < nd.s - 0.01, key = nd.s.toFixed(2) + (back ? 'b' : ''); if (key !== deformKey || force) { deformKey = key; B.deform.apply(indentState(P.pass ? nd.layers2 : nd.layers, P.s, P.pass ? nd.len2 : nd.stop, back)); } } }
  function frame(now) { raf = 0; const dt = Math.min(64, now - (tPrev || now)) / 1000; tPrev = now; let busy = false, shadows = false; const ctx = B.ctx, v = B.view; if (!v) return;
    for (const id in B.soft) { const S = B.soft[id]; if (Math.abs(S.op - S.to) > 0.002) { S.op += Math.sign(S.to - S.op) * Math.min(Math.abs(S.to - S.op), dt / 0.6); S.set(S.op, S.kind === 'skin' ? rimFor(S.op) : 0); busy = true; shadows = true; } }
    if (B.cut.k < B.cut.to) { B.cut.k = Math.min(B.cut.to, B.cut.k + dt / 1.1); cutPose(); busy = true; shadows = true; }
    const nd = B.needles[v.id];
    if (nd && (nd.to !== nd.s)) { if (nd.to == null) { nd.s -= (nd.s > nd.len ? 170 : 60) * dt; if (nd.s <= -nd.lead) nd.s = null; }
      else { const fwd = nd.to > nd.s, P = poseOf(nd, nd.s), F = fwd && P.phase === 'in' ? indentState(P.pass ? nd.layers2 : nd.layers, P.s, P.pass ? nd.len2 : nd.stop, false) : null;
        const sp = !fwd ? 60 : P.phase === 'back' ? 24 : P.phase === 'turn' ? 8 : nd.speed * (F && F.tenting ? IND.slow : 1) * (nd.s < 0 ? 1.6 : 1); nd.s += Math.sign(nd.to - nd.s) * Math.min(Math.abs(nd.to - nd.s), sp * dt); }
      poseNeedle(nd); busy = true; shadows = true;
      if (nd.s != null) { const P = poseOf(nd, nd.s), N = v.needle; let name = '';
        if (P.phase === 'back') name = N.redirect.capBack || 'The needle is drawn back.'; else if (P.phase === 'turn') name = N.redirect.capTurn || 'The needle is turned.';
        else { for (const c of (P.pass ? nd.crosses2 : nd.crosses)) if (P.s >= c.s - 0.2 && c.cap) name = c.cap; if (!P.pass && nd.s >= nd.len - 0.05 && N.atTarget) name = N.atTarget; if (P.pass && nd.s >= nd.end - 0.05 && N.redirect.atTarget) name = N.redirect.atTarget; }
        if (name !== B.sub) { B.sub = name; syncBar(); } } }
    const f = B.fluids[v.id];
    if (f && Math.abs(f.g - f.to) > 1e-4 && !(nd && nd.to !== nd.s && f.to > f.g)) { f.g += Math.sign(f.to - f.g) * Math.min(Math.abs(f.to - f.g), dt / (f.to > f.g ? 2.8 : 0.5)); f.set(f.g); busy = true; }
    else if (f && Math.abs(f.g - f.to) > 1e-4) busy = true;
    if (shadows) ctx.redraw(); else ctx.draw();
    if (B.busy && !busy) { B.stamp++; ctx.draw(); }
    B.busy = busy; if (busy) kick(); else if (B.playing) schedule(); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  /* ----- the tour ----- */
  let bar = null;
  const hold = s => s.hold || def.hold || 3800;
  function schedule() { clearTimeout(B.timer); if (!B.playing) return; const v = B.view, S = stepsOf(v); B.timer = setTimeout(() => { if (!B.playing) return; if (B.busy) return schedule(); if (B.ti >= S.length - 1) { B.playing = false; syncBar(); return; } go(B.ti + 1); }, hold(S[B.ti] || {})); }
  function go(i, instant) { const v = B.view, S = stepsOf(v); if (!S.length) return; B.ti = Math.max(0, Math.min(S.length - 1, i)); B.sub = ''; B.instant = !!instant; B.ctx.rerender();
    const cam = S[B.ti].cam || v.cam, key = JSON.stringify(cam); if (instant) B.ctx.fly(cam, 0); else if (key !== B.camKey) B.ctx.fly(cam, 1200); B.camKey = key; }
  function free() { pause(); B.ti = -1; B.sub = ''; B.ctx.rerender(); }
  function play() { const S = stepsOf(B.view); if (!S.length) return; B.playing = true; if (B.ti < 0 || B.ti >= S.length - 1) go(0); else schedule(); syncBar(); }
  function pause() { B.playing = false; clearTimeout(B.timer); syncBar(); }
  function syncBar() { if (!bar || !B.view) return; const S = stepsOf(B.view), on = B.ti >= 0 && !!S[B.ti], step = on ? S[B.ti] : null;
    bar.hidden = !S.length; bar.querySelector('.hb-count').textContent = on ? `Step ${B.ti + 1} of ${S.length}` : 'Guided tour';
    const bp = bar.querySelector('[data-hb="play"]'); bp.textContent = B.playing ? 'Pause' : 'Play'; bp.setAttribute('aria-pressed', B.playing ? 'true' : 'false'); bp.hidden = !!B.ctx.still;
    bar.querySelector('[data-hb="back"]').disabled = !on || B.ti === 0; bar.querySelector('[data-hb="next"]').disabled = on && B.ti >= S.length - 1; bar.querySelector('[data-hb="free"]').hidden = !on;
    const dots = bar.querySelector('.hb-dots'), want = S.map((s, i) => `<button type="button" data-hb="dot" data-i="${i}" aria-label="Step ${i + 1} of ${S.length}: ${esc(s.caption || s.id)}"${i === B.ti ? ' aria-current="step"' : ''}></button>`).join(''); if (dots.dataset.k !== B.view.id + '|' + B.ti) { dots.innerHTML = want; dots.dataset.k = B.view.id + '|' + B.ti; }
    const cap = on ? (step.caption || '') : (B.view.tourIntro || def.tourIntro || 'Press Play to build the block step by step, or drag the model to turn it.'), txt = cap + (B.sub ? ' ' + B.sub : ''), el = bar.querySelector('.hb-cap'); if (el.textContent !== txt) el.textContent = txt; }

  const more = [...((def.viewerOpts || {}).moreNerves || []), ...((opts.viewerOpts || {}).moreNerves || []), ...(built && (built.nerves || []).length ? [def.built] : [])];
  const common = { ...(def.viewerOpts || {}), ...(opts.viewerOpts || {}), moreNerves: more, presets: def.views, extend, debug: opts.debug, label: def.label || ('Rotatable model: ' + (def.title || 'nerve block')), loading: 'Loading the block…', credit: def.credit };
  const api = def.viewer === 'head' ? await (await import('./hnhead.js')).mountHead(host, common) : await mountSkull(host, common);
  if (!api) return null; B.api = api;
  bar = document.createElement('div'); bar.className = 'hb-tour'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Guided tour');
  bar.innerHTML = '<div class="hb-row"><span class="hb-count"></span><button type="button" data-hb="back" aria-label="Previous step">Back</button><button type="button" data-hb="play" aria-pressed="false">Play</button><button type="button" data-hb="next" aria-label="Next step">Next</button><button type="button" data-hb="free">Explore freely</button><span class="hb-dots" role="group" aria-label="Tour steps"></span></div><p class="hb-cap" aria-live="polite"></p>';
  host.querySelector('.hs-stage').insertAdjacentElement('afterend', bar);
  if (def.draft) { const d = document.createElement('p'); d.className = 'hb-draft'; d.textContent = def.draft; bar.insertAdjacentElement('afterend', d); }
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.hb; if (k === 'play') { if (B.playing) pause(); else play(); } else if (k === 'back') { pause(); go(B.ti - 1); } else if (k === 'next') { pause(); go(B.ti < 0 ? 0 : B.ti + 1); } else if (k === 'free') free(); else if (k === 'dot') { pause(); go(+b.dataset.i); } });
  syncBar();
  const stats = () => { const i = api.renderer.info; let tris = 0; api.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry) { let p = o.parent, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); return { calls: i.render.calls, drawnTriangles: i.render.triangles, sceneTriangles: Math.round(tris), geometries: i.memory.geometries, textures: i.memory.textures, programs: i.programs ? i.programs.length : 0 }; };
  api.block = { def, B, go: (view, step, instant) => { const vi = typeof view === 'number' ? view : def.views.findIndex(v => v.id === view); if (vi >= 0 && (!B.view || def.views[vi].id !== B.view.id)) { pause(); B.ti = -1; B.sub = ''; api.show(vi, 0, true); } const S = stepsOf(B.view); if (step == null || step === 'rest') { free(); if (instant) B.ctx.fly(stateFor(B.view).cam, 0); return; } go(typeof step === 'number' ? step : S.findIndex(s => s.id === step), instant); },
    /* for checks and still pictures: hold the needle of the view in hand at s mm past the skin (null: back to the step's own position) */
    needleAt(s) { const nd = B.needles[B.view.id]; if (!nd) return null; if (s == null) { B.ctx.rerender(); return null; } nd.s = nd.to = s; poseNeedle(nd, true); B.ctx.redraw(); return { s, moved: B.deform.count, state: indentState(nd.layers, s, nd.stop, false) }; },
    dims: () => Object.fromEntries(Object.entries(B.fluids).map(([k, f]) => [k, { size: f.dims ? f.dims() : null, touching: +f.touching().toFixed(2), tris: f.tris }])), poseOf: u => { const nd = B.needles[B.view.id]; return nd ? poseOf(nd, u) : null; },
    play, pause, free, stats, skinMove: () => B.skinMove == null ? null : +B.skinMove.toFixed(2), busy: () => !!B.busy || !!raf, steps: () => def.views.map(v => ({ view: v.id, steps: stepsOf(v).map(s => s.id) })) };
  return api;
}

const css = document.createElement('style'); css.textContent = `
.hb .hs-lab.hs-vessel b{color:#ffb9ad}.hb .hs-lab.hs-vein b{color:#b5c9ff}.hb .hs-lab.hs-tool b{color:#eef3f8}.hb .hs-lab.hs-la b{color:#8fe8da}.hb .hs-lab.hs-part b{color:#ffd6cb}.hb .hs-lab.hs-bone b{color:#f3ead8}
.hb-tour{color:#dbe4ee;font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;background:#0b1118;border:1px solid #1d2a38;border-radius:12px;padding:10px 12px}
.hb-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.hb-count{font-weight:700;color:#9fb2c6;font-size:13px;min-width:86px}
.hb-row button{appearance:none;border:1px solid #2b3a4c;background:#101822;color:#dbe4ee;border-radius:999px;padding:7px 14px;font:600 14px/1.2 inherit;font-family:inherit;cursor:pointer}
.hb-row button[data-hb="play"]{background:#e8f6ff;color:#06131d;border-color:#e8f6ff;min-width:74px}.hb-row button:disabled{opacity:.4;cursor:default}.hb-row button:focus-visible{outline:2px solid #66e0ff;outline-offset:2px}
.hb-dots{display:inline-flex;gap:6px;margin-left:auto}.hb-dots button{width:12px;height:12px;min-height:0;padding:0;border-radius:50%;background:#22303f;border-color:#3a4c61}.hb-dots button[aria-current="step"]{background:#66e0ff;border-color:#66e0ff}
.hb-cap{margin:8px 0 0;color:#e7eef6;font-size:15.5px;min-height:2.9em}
.hb-key{list-style:none;display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 8px;padding:0;color:#b9c8d6;font-size:13px}.hb-key i,.hb-numb i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.hb-numb{border-left:3px solid #66e0ff;padding:2px 0 2px 12px;margin:10px 0}.hb-numb h4{margin:0 0 4px;font:700 15px/1.3 inherit;font-family:inherit;color:#fff}.hb-numb ul{list-style:none;margin:0;padding:0;color:#dbe4ee;font-size:14px}.hb-numb li{margin:2px 0}.hb-numb p{margin:6px 0 0;color:#a9c3d1;font-size:13px}.hb-dot0{background:#5d6b7a}
.hb-note{margin:6px 0;color:#8fa3b5;font-size:12.5px;line-height:1.4}
.hb-draft{margin:6px 2px 0;color:#ffcf7a;font:600 12.5px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
@media (pointer:coarse),(max-width:700px){.hb-row button{min-height:44px}.hb-dots button{min-height:0;width:14px;height:14px}.hb-dots{margin-left:0;width:100%;justify-content:center;padding-top:2px}}
@media (min-width:980px){.hb .hs-stage{grid-column:1;grid-row:1}.hb .hb-tour{grid-column:1;grid-row:2}.hb .hb-draft{grid-column:1;grid-row:3}.hb .hs-side{grid-column:2;grid-row:1 / span 3}}`;
document.head.appendChild(css);
