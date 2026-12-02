/* NORA² gastric ultrasound: patient positioning in 3D.
   One anatomical body mesh, posed for adult, third-trimester pregnancy and child, rolled from supine (or semi-recumbent)
   to the right lateral decubitus position. The stomach is drawn inside the body; its fluid level stays horizontal in the
   room while the body turns, so the viewer sees the contents move from the fundus and body to the antrum.
   Original model and animation by NORA² (Dr Arun Mohanraj FRCA EDRA). Body surface derived from BodyParts3D,
   © The Database Center for Life Science, CC Attribution-Share Alike 2.1 Japan. */
import * as THREE from './vendor/three.module.min.js';

const MODEL = 'media/model3d/gpatient.bin?v=1';
const HIP = 900;                                   // body z (mm) of the hip joint axis

/* stomach centreline in body coordinates (mm): x + = patient's left, y − = anterior, z + = cranial; r = radius */
const STOMACH = [
  [62, -78, 1268, 34], [84, -110, 1205, 43], [80, -146, 1138, 40], [50, -170, 1100, 32],
  [12, -180, 1104, 26], [-18, -172, 1114, 15], [-30, -165, 1118, 10], [-46, -152, 1116, 13], [-60, -128, 1088, 13], [-62, -116, 1034, 12]
];
const OESO = [[22, -70, 1320, 9], [34, -90, 1262, 12], [55, -108, 1222, 22]];
const ANTRUM_RANGE = [3, 5];                       // indices of the centreline points that make up the antrum

function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(e0, e1, x) { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

function tube(pts, seg, rad) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const rC = new THREE.CatmullRomCurve3(pts.map((p, i) => new THREE.Vector3(i, p[3], 0)));
  const N = seg, fr = curve.computeFrenetFrames(N, false), pos = [], idx = [], ring = [], rr = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = curve.getPointAt(t), r = rC.getPoint(t).y * (i === 0 || i === N ? 0.92 : 1);
    ring.push(c); rr.push(r);
    for (let j = 0; j < rad; j++) {
      const a = j / rad * Math.PI * 2, n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a)));
      pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad; idx.push(a, c, b, b, c, d); }
  const s0 = pos.length / 3; pos.push(ring[0].x, ring[0].y, ring[0].z); for (let j = 0; j < rad; j++) idx.push(s0, j, (j + 1) % rad);
  const s1 = pos.length / 3; pos.push(ring[N].x, ring[N].y, ring[N].z); for (let j = 0; j < rad; j++) idx.push(s1, N * rad + (j + 1) % rad, N * rad + j);
  return { pos: new Float32Array(pos), idx, ring, rr, fr };
}

export async function mountPatient(el, opt) {
  opt = opt || {};
  const T = s => (window.NORA_T ? window.NORA_T(s) : s);
  const W0 = el.clientWidth || 800;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.localClippingEnabled = true; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 16 / 9, 50, 20000);
  scene.add(new THREE.HemisphereLight('#f4f7ff', '#1b2a4a', 1.5));
  const key = new THREE.DirectionalLight('#fff4e8', 2.1); key.position.set(-900, 1600, 1500); scene.add(key);
  const rim = new THREE.DirectionalLight('#7fb0ff', 1.0); rim.position.set(1200, 500, -1400); scene.add(rim);

  /* ---------- body mesh ---------- */
  const buf = await (await fetch((window.NORA_BASE||'')+MODEL)).arrayBuffer();
  const hdr = new Uint32Array(buf, 0, 2), nV = hdr[0], nF = hdr[1];
  const q = new Int16Array(buf, 8, nV * 3), F = new Uint16Array(buf, 8 + nV * 6 + (nV * 6) % 4 * 0, nF * 3);
  const B0 = new Float32Array(nV * 3); for (let i = 0; i < nV * 3; i++) B0[i] = q[i] * 0.5;
  // neighbours for smoothing the face
  const nb = Array.from({ length: nV }, () => []);
  for (let f = 0; f < nF; f++) { const a = F[f * 3], b = F[f * 3 + 1], c = F[f * 3 + 2]; nb[a].push(b, c); nb[b].push(a, c); nb[c].push(a, b); }
  // arms: everything joined to the hand below the armpit
  const ARM = new Float32Array(nV);
  [-1, 1].forEach(sd => {
    let st = -1, bz = 1e9; for (let i = 0; i < nV; i++) { const x = B0[i * 3], z = B0[i * 3 + 2]; if (x * sd > 230 && z > 700 && z < bz) { bz = z; st = i; } }
    if (st < 0) return; const q = [st]; ARM[st] = sd;
    while (q.length) { const i = q.pop(); for (const j of nb[i]) { if (ARM[j] || B0[j * 3 + 2] > 1200) continue; if (Math.abs(B0[j * 3]) < (B0[j * 3 + 2] > 1050 ? 190 : 200)) continue; ARM[j] = sd; q.push(j); } }
  });
  for (let i = 0; i < nV; i++) { const x = B0[i * 3], z = B0[i * 3 + 2]; if (!ARM[i] && z >= 1150 && z < 1400 && Math.abs(x) > 160) ARM[i] = Math.sign(x) * smooth(165, 205, Math.abs(x)) * smooth(1400, 1300, z); }
  function smoothRegion(P, test, it, k) {
    for (let n = 0; n < it; n++) { const Q = P.slice(); for (let i = 0; i < nV; i++) { if (!test(i)) continue; let sx = 0, sy = 0, sz = 0, m = nb[i].length; if (!m) continue; for (const j of nb[i]) { sx += P[j * 3]; sy += P[j * 3 + 1]; sz += P[j * 3 + 2]; } Q[i * 3] = lerp(P[i * 3], sx / m, k); Q[i * 3 + 1] = lerp(P[i * 3 + 1], sy / m, k); Q[i * 3 + 2] = lerp(P[i * 3 + 2], sz / m, k); } P.set(Q); }
  }
  // the clothing: a gown from the shoulders to mid-thigh, short sleeves, lifted to show the epigastrium
  const isArm = (x, z) => (z < 1330) && (Math.abs(x) > (z > 1000 ? 178 : 200));
  function gownMask(x, y, z) {
    if (isArm(x, z)) return z > 1215 ? 1 : 0;
    if (z < 690 || z > 1405) return 0;
    if (y < -120 && z > 1030 && z < 1215 && Math.abs(x) < 150) return 0;     // exposed window: epigastrium and upper abdomen
    return 1;
  }
  // variants: adult, pregnancy, child
  function build(kind) {
    const P = B0.slice();
    // tidy the pelvis under the gown so that no outline shows
    for (let i = 0; i < nV; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z > 600 && z < 880 && Math.abs(x) < 85) { const tg = -146 - Math.max(0, z - 790) * 0.38; if (y < tg) P[i * 3 + 1] = tg; } }
    smoothRegion(P, i => { const z = B0[i * 3 + 2], y = B0[i * 3 + 1]; return z > 600 && z < 900 && Math.abs(B0[i * 3]) < 110 && y < -120; }, 10, 0.6);
    if (kind !== 'adult') smoothRegion(P, i => B0[i * 3 + 2] > 1450 && B0[i * 3 + 1] < -110, kind === 'child' ? 6 : 14, 0.55);   // gentler, generic face
    if (kind === 'preg') {
      for (let i = 0; i < nV; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y > -60 || ARM[i]) continue;
        const g = Math.exp(-Math.pow((z - 985) / 125, 2) - Math.pow(x / 135, 2)); P[i * 3 + 1] = y - 125 * g * smooth(-60, -170, y);
        const br = Math.exp(-Math.pow((z - 1250) / 55, 2) - Math.pow((Math.abs(x) - 85) / 55, 2)); P[i * 3 + 1] -= 42 * br * smooth(-120, -200, y); }
      for (let i = 0; i < nV; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z > 1470 && (y > -80 || z > 1585)) { const dx = x, dy = y + 100, dz = z - 1530, d = Math.hypot(dx, dy, dz) || 1, g = 16 * smooth(1470, 1520, z); P[i * 3] += dx / d * g; P[i * 3 + 1] += dy / d * g; P[i * 3 + 2] += dz / d * g; } }
    }
    if (kind === 'child') {
      for (let i = 0; i < nV; i++) { let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
        if (z > 1420) { const s = 1.45; x *= s; y = -100 + (y + 100) * s; z = 1420 + (z - 1420) * s; }
        if (z < HIP) z = HIP - (HIP - z) * 0.84;
        P[i * 3] = x * 0.62; P[i * 3 + 1] = y * 0.62; P[i * 3 + 2] = z * 0.62; }
    }
    return P;
  }
  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(new Float32Array(nV * 3), 3); geo.setAttribute('position', posAttr); geo.setIndex(new THREE.BufferAttribute(F, 1));
  const col = new Float32Array(nV * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const WU = { uWin: { value: 1 }, uWC: { value: new THREE.Vector3(30, -150, 1150) }, uSc: { value: 1 } };
  const skinMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, transparent: true, opacity: 1 });
  skinMat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG;varying float vG;varying vec3 vB;attribute vec3 aB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG;vB=aB;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;varying vec3 vB;uniform float uWin;uniform vec3 uWC;uniform float uSc;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );\nif(vG>.5){vec2 u=vec2(vB.x+vB.y*.4,vB.z)/18.;vec2 f=abs(fract(u)-.5);float dmd=step(.42,max(f.x,f.y));diffuseColor.rgb*=1.-.07*dmd;}\nfloat wd=length((vB-uWC)*vec3(1.,1.15,.9));diffuseColor.a=mix(1.,mix(.12,1.,smoothstep(115.,215.,wd)),uWin);');
    Object.assign(s.uniforms, WU);
  };
  const body = new THREE.Mesh(geo, skinMat);
  const aG = new Float32Array(nV), aB = new Float32Array(nV * 3); geo.setAttribute('aG', new THREE.BufferAttribute(aG, 1)); geo.setAttribute('aB', new THREE.BufferAttribute(aB, 3));
  scene.add(body);

  /* ---------- stomach, fluid, probe, scan plane, trolley ---------- */
  const st = tube(STOMACH, 90, 28), oe = tube(OESO, 20, 16);
  function mkGeo(t) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(t.pos.length), 3)); g.setIndex(t.idx); return g; }
  const sGeo = mkGeo(st), oGeo = mkGeo(oe), fGeo = mkGeo(st);
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f0a48f', roughness: .5, transparent: true, opacity: .5, depthWrite: false, depthTest: false, side: THREE.FrontSide });
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const fluidMat = new THREE.MeshStandardMaterial({ color: '#2fb6e8', roughness: .25, metalness: .05, transparent: true, opacity: .92, depthTest: false, side: THREE.DoubleSide, clippingPlanes: [plane] });
  const sMesh = new THREE.Mesh(sGeo, wallMat), oMesh = new THREE.Mesh(oGeo, wallMat), fMesh = new THREE.Mesh(fGeo, fluidMat);
  const antMat = new THREE.MeshBasicMaterial({ color: '#F6B92B', transparent: true, opacity: .9, depthTest: false });
  const antRing = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#F6B92B', depthTest: false, transparent: true }));
  const uterus = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({ color: '#d98aa0', roughness: .6, transparent: true, opacity: .55, depthTest: false, depthWrite: false }));
  uterus.renderOrder = 10; scene.add(uterus);
  scene.add(sMesh, oMesh, fMesh, antRing);
  sMesh.renderOrder = 12; oMesh.renderOrder = 12; fMesh.renderOrder = 11; antRing.renderOrder = 15;
  // sample points inside the stomach for the fluid level (equal volume per point)
  const SP = []; { let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < st.ring.length; i++) { const c = st.ring[i], r = st.rr[i], n = Math.round(6 + r * r * 0.02);
      for (let k = 0; k < n; k++) { const a = rnd() * 6.283, rr = r * Math.sqrt(rnd()), nn = st.fr.normals[i], bb = st.fr.binormals[i];
        SP.push([c.x + (nn.x * Math.cos(a) + bb.x * Math.sin(a)) * rr, c.y + (nn.y * Math.cos(a) + bb.y * Math.sin(a)) * rr, c.z + (nn.z * Math.cos(a) + bb.z * Math.sin(a)) * rr, i]); } } }
  const NRING = st.ring.length, aLo = Math.round(NRING * 0.40), aHi = Math.round(NRING * 0.62);   // antral rings
  // probe: curved array, cable, and the scan sector
  const probe = new THREE.Group();
  const pm = new THREE.MeshStandardMaterial({ color: '#dfe6f2', roughness: .35 }), pd = new THREE.MeshStandardMaterial({ color: '#1d2a44', roughness: .5 });
  const handle = new THREE.Mesh(new THREE.BoxGeometry(34, 120, 22, 2, 4, 2), pm); handle.position.y = 85; probe.add(handle);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 26, 32, 1, false, -0.7, 1.4), pm); head.rotation.x = Math.PI / 2; head.position.y = 52; probe.add(head);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(40.5, 40.5, 26.5, 32, 1, true, -0.7, 1.4), pd); face.rotation.copy(head.rotation); face.position.copy(head.position); probe.add(face);
  const mark = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 8), new THREE.MeshBasicMaterial({ color: '#3ee6c8' })); mark.position.set(0, 40, 13); probe.add(mark);
  const cab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 140, 0), new THREE.Vector3(0, 220, 30), new THREE.Vector3(0, 300, 160), new THREE.Vector3(0, 330, 420)]), 30, 6, 8), pd); probe.add(cab);
  const fanG = new THREE.BufferGeometry(); { const v = [0, 70, 0]; for (let i = 0; i <= 24; i++) { const a = -0.62 + 1.24 * i / 24; v.push(0, 70 - 195 * Math.cos(a) + 0, 0); } }
  const fanShape = new THREE.Shape(); fanShape.moveTo(-40 * Math.sin(0.62), 0); fanShape.absarc(0, 40, 190, -Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62, false); fanShape.lineTo(40 * Math.sin(0.62), 0); fanShape.absarc(0, 40, 40, -Math.PI / 2 + 0.62, -Math.PI / 2 - 0.62, true);
  const fan = new THREE.Mesh(new THREE.ShapeGeometry(fanShape, 24), new THREE.MeshBasicMaterial({ color: '#3ee6c8', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }));
  fan.rotation.y = Math.PI / 2; fan.position.y = 52 - 40; probe.add(fan); fan.renderOrder = 3;
  const gel = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshStandardMaterial({ color: '#bfeeff', roughness: .1, transparent: true, opacity: .75 })); gel.scale.set(34, 7, 26); gel.position.y = 0; probe.add(gel);
  scene.add(probe);
  // trolley in two sections (the back rest tilts for the semi-recumbent position)
  const matMat = new THREE.MeshStandardMaterial({ color: '#22345c', roughness: .85 }), frameMat = new THREE.MeshStandardMaterial({ color: '#9aa7bf', roughness: .4, metalness: .6 });
  const legRest = new THREE.Mesh(new THREE.BoxGeometry(1100, 90, 700), matMat), backRest = new THREE.Mesh(new THREE.BoxGeometry(1000, 90, 700), matMat);
  const backPivot = new THREE.Group(); backPivot.add(backRest); backRest.position.set(-500, 0, 0);
  const pillow = new THREE.Mesh(new THREE.CapsuleGeometry(70, 260, 6, 16), new THREE.MeshStandardMaterial({ color: '#eef2fa', roughness: .9 })); pillow.rotation.x = Math.PI / 2; pillow.scale.set(1, 1, .55);
  backPivot.add(pillow);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2300, 30, 640), frameMat); frame.position.y = -380;
  [-1000, 1000].forEach(x => [-280, 280].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 330, 12), frameMat); l.position.set(x, -215, z); scene.add(l); }));
  scene.add(legRest, backPivot, frame);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(52, 24, 16), new THREE.MeshStandardMaterial({ color: '#2a1a14', roughness: .8 })); scene.add(bun);

  /* ---------- pose ---------- */
  let kind = opt.kind || 'adult', P = build(kind), roll = 0, rollT = 0, tilt = 0, tiltT = 0, fill = opt.fill || 0.32, xray = true;
  const sc = () => (kind === 'child' ? 0.62 : 1);
  const tmp = new THREE.Vector3();
  // body (mm) -> room: head to the left (-X), front up (+Y), patient's right towards the viewer (+Z); then roll and tilt
  function toWorld(x, y, z, armF, out, vi) {
    const B = [x, y, z];
    const s = sc(), hip = HIP * s;
    // right arm comes forward as the patient turns onto the right side; the left arm rests on the flank
    if (armF > 0) {
      const wa = vi === undefined ? 0 : Math.abs(ARM[vi]);
      if (wa > 0) {
        const zs = 1330 * s, ys = -95 * s, xs = (x < 0 ? -182 : 182) * s, f = armF * wa;
        { const b = (x < 0 ? 0 : 0.2 * f), dx = x - xs, dz = z - zs; x = xs + dx * Math.cos(b) + dz * Math.sin(b); z = zs - dx * Math.sin(b) + dz * Math.cos(b); }
        if (false) { const e = 1.2 * f * smooth(1080 * s, 980 * s, z), ye = -85 * s, ze = 1050 * s, dy = y - ye, dz = z - ze; y = ye + dy * Math.cos(e) + dz * Math.sin(e); z = ze - dy * Math.sin(e) + dz * Math.cos(e); }
        const a = f * (x < 0 ? 0 : 0.12), dy = y - ys, dz = z - zs;
        y = ys + dy * Math.cos(a) + dz * Math.sin(a); z = zs - dy * Math.sin(a) + dz * Math.cos(a);
        
      } else if (z < hip && !(vi !== undefined && ARM[vi])) {
        if (z < 480 * s) { const ak = -0.6 * armF, yk = -70 * s, zk = 480 * s, dy = y - yk, dz = z - zk; y = yk + dy * Math.cos(ak) + dz * Math.sin(ak); z = zk - dy * Math.sin(ak) + dz * Math.cos(ak); }
        const ah = 0.42 * armF * smooth(hip, hip - 60 * s, z), yh = -90 * s, dy = y - yh, dz = z - hip;
        y = yh + dy * Math.cos(ah) + dz * Math.sin(ah); z = hip - dy * Math.sin(ah) + dz * Math.cos(ah);
        if (x > 0) { const w = smooth(hip, hip - 120 * s, B[2]); x -= armF * 100 * s * w; y -= armF * 25 * s * w; }
      }
    }
    let X = -(z - hip), Y = -y, Z = -x;
    const c = Math.cos(roll), sn = Math.sin(roll), Y2 = Y * c - Z * sn, Z2 = Y * sn + Z * c; Y = Y2; Z = Z2;
    if (tilt > 0 && X < 0) { const w = smooth(0, -140 * s, X), a = tilt * w, cx = Math.cos(a), sx = Math.sin(a); const X2 = X * cx + Y * sx, Y3 = -X * sx + Y * cx; X = X2; Y = Y3; }
    out.set(X, Y, Z); return out;
  }
  const off = new THREE.Vector3();
  function pose() {
    const armF = Math.min(1, roll / (Math.PI / 2));
    let minY = 1e9;
    for (let i = 0; i < nV; i++) { toWorld(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], armF, tmp, i); posAttr.array[i * 3] = tmp.x; posAttr.array[i * 3 + 1] = tmp.y; posAttr.array[i * 3 + 2] = tmp.z;
      if (!ARM[i] && tmp.y < minY) minY = tmp.y; }
    // rest on the mattress, centred on it
    const lift = -minY + 45; off.set(-150, lift, 0);
    for (let i = 0; i < nV; i++) { posAttr.array[i * 3] += off.x; posAttr.array[i * 3 + 1] += off.y; }
    posAttr.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    // stomach (shifted cephalad by the gravid uterus)
    const sh = kind === 'preg' ? 45 : 0, s = sc();
    [[st, sGeo], [st, fGeo], [oe, oGeo]].forEach(([t, g], k) => { const a = g.attributes.position.array, sr = k === 1 ? 0.94 : 1;
      for (let i = 0; i < t.pos.length / 3; i++) { let x = t.pos[i * 3], y = t.pos[i * 3 + 1], z = t.pos[i * 3 + 2];
        if (k === 1) { const ri = Math.min(t.ring.length - 1, Math.floor(i / 28)), cc = t.ring[ri] || t.ring[t.ring.length - 1]; x = cc.x + (x - cc.x) * sr; y = cc.y + (y - cc.y) * sr; z = cc.z + (z - cc.z) * sr; }
        toWorld(x * s, y * s, (z + sh) * s, 0, tmp); a[i * 3] = tmp.x + off.x; a[i * 3 + 1] = tmp.y + off.y; a[i * 3 + 2] = tmp.z; }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); });
    // fluid level: the height below which the chosen fraction of the stomach volume lies
    const hs = new Float32Array(SP.length), ant = [];
    for (let i = 0; i < SP.length; i++) { const p = SP[i]; toWorld(p[0] * s, p[1] * s, (p[2] + sh) * s, 0, tmp); hs[i] = tmp.y + off.y; if (p[3] >= aLo && p[3] <= aHi) ant.push(hs[i]); }
    const sorted = Float32Array.from(hs).sort(), lvl = sorted[Math.max(0, Math.min(sorted.length - 1, Math.floor(fill * sorted.length)))];
    plane.constant = lvl; state.level = lvl; state.antral = ant.filter(h => h <= lvl).length / ant.length;
    // antral outline where the probe plane cuts it
    const ri = Math.round((aLo + aHi) / 2), cc = st.ring[ri], rr = st.rr[ri], pts = [];
    for (let j = 0; j < 32; j++) { const a = j / 32 * 6.283, n = st.fr.normals[ri], b = st.fr.binormals[ri]; toWorld((cc.x + (n.x * Math.cos(a) + b.x * Math.sin(a)) * rr * 1.02) * s, (cc.y + (n.y * Math.cos(a) + b.y * Math.sin(a)) * rr * 1.02) * s, (cc.z + sh + (n.z * Math.cos(a) + b.z * Math.sin(a)) * rr * 1.02) * s, 0, tmp); pts.push(tmp.clone().add(off)); }
    antRing.geometry.setFromPoints(pts);
    // probe on the epigastrium, sagittal, marker to the head
    const pz = (kind === 'preg' ? 1160 : 1150), px = 8;
    let sy = 1e9; for (let i = 0; i < nV; i++) { const x = P[i * 3], z = P[i * 3 + 2]; if (Math.abs(x - px * s) < 14 * s && Math.abs(z - pz * s) < 14 * s && P[i * 3 + 1] < sy) sy = P[i * 3 + 1]; }
    const o = toWorld(px * s, sy, pz * s, 0, new THREE.Vector3()).add(off), up = toWorld(px * s, sy - 100, pz * s, 0, new THREE.Vector3()).add(off).sub(o).normalize(), hd = toWorld(px * s, sy, pz * s + 100, 0, new THREE.Vector3()).add(off).sub(o).normalize();
    const zA = new THREE.Vector3().crossVectors(up, hd).normalize(), xA = new THREE.Vector3().crossVectors(up, zA).normalize();
    const m = new THREE.Matrix4().makeBasis(xA.multiplyScalar(-1), up, zA.multiplyScalar(-1)); probe.quaternion.setFromRotationMatrix(m); probe.position.copy(o).addScaledVector(up, -12 * (kind === 'child' ? 0.75 : 1));
    probe.scale.setScalar(kind === 'child' ? 0.75 : 1);
    // trolley
    backPivot.position.set(off.x, 0, 0); backPivot.rotation.z = -tilt;
    uterus.visible = kind === 'preg' && xray; if (uterus.visible) { const c0 = toWorld(0, -185, 985, 0, new THREE.Vector3()).add(off), cz = toWorld(0, -185, 1135, 0, new THREE.Vector3()).add(off).sub(c0).normalize(), cy = toWorld(0, -285, 985, 0, new THREE.Vector3()).add(off).sub(c0).normalize(), cx = new THREE.Vector3().crossVectors(cy, cz); uterus.position.copy(c0); uterus.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(cx, cy, cz)); uterus.scale.set(125, 105, 165); }
    bun.visible = kind === 'preg'; if (bun.visible) { toWorld(0, 15, 1600, 0, tmp); bun.position.copy(tmp).add(off); }
    legRest.position.set(off.x + 550, 0, 0); pillow.position.set(-(1545 - HIP) * s - 10, 72, 0);
  }
  function colours() {
    const skin = new THREE.Color(kind === 'child' ? '#efc2a0' : kind === 'preg' ? '#c98b62' : '#e2ac86'), gown = new THREE.Color('#d3e6f4'), hair = new THREE.Color(kind === 'preg' ? '#2a1a14' : kind === 'child' ? '#6b4423' : '#3a2a20');
    for (let i = 0; i < nV; i++) { const x = B0[i * 3], y = B0[i * 3 + 1], z = B0[i * 3 + 2], g = ARM[i] ? (z > 1215 ? 1 : 0) : gownMask(x, y, z);
      const isHair = (z > 1585) || (z > 1500 && y > -75) || (kind === 'preg' && ((z > 1440 && y > -70) || (z > 1560 && y > -150)));
      const c = g ? gown : isHair ? hair : skin; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; aG[i] = g; aB[i * 3] = x; aB[i * 3 + 1] = y; aB[i * 3 + 2] = z; }
    geo.attributes.color.needsUpdate = true; geo.attributes.aG.needsUpdate = true; geo.attributes.aB.needsUpdate = true;
  }
  const state = { level: 0, antral: 0 };
  colours(); pose();

  /* ---------- camera, render loop ---------- */
  let camA = 0.32, camE = 0.30;
  function size() { const w = el.clientWidth || W0, h = Math.round(w * 9 / 16); renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = 'auto'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function placeCam() { const s = kind === 'child' ? 0.7 : 1, R = (kind === 'preg' ? 2000 : 1750) * s, tx = (kind === 'preg' ? -420 : -330) * s, ty = (kind === 'preg' ? 420 : 200) * s; cam.position.set(tx + R * Math.sin(camA) * Math.cos(camE), ty + R * Math.sin(camE), R * Math.cos(camA) * Math.cos(camE)); cam.lookAt(tx, ty - 60, 0); }
  size(); placeCam(); window.addEventListener('resize', size);
  // drag to orbit a little
  let drag = null; renderer.domElement.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, camA, camE]; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener('pointermove', e => { if (!drag) return; camA = Math.max(-0.9, Math.min(0.9, drag[2] - (e.clientX - drag[0]) * 0.006)); camE = Math.max(0.05, Math.min(1.2, drag[3] + (e.clientY - drag[1]) * 0.005)); placeCam(); dirty = true; });
  renderer.domElement.addEventListener('pointerup', () => { drag = null; });
  let dirty = true, cb = null;
  function loop() {
    requestAnimationFrame(loop);
    const dr = rollT - roll, dt = tiltT - tilt;
    if (Math.abs(dr) > 1e-3 || Math.abs(dt) > 1e-3) { roll += Math.sign(dr) * Math.min(Math.abs(dr), 0.022); tilt += Math.sign(dt) * Math.min(Math.abs(dt), 0.015); pose(); dirty = true; if (cb) cb(api.info()); }
    if (dirty) { renderer.render(scene, cam); dirty = false; }
  }
  loop();
  const api = {
    kind(k) { if (k && k !== kind) { kind = k; P = build(k); colours(); tiltT = k === 'preg' ? Math.PI / 4 : 0; tilt = tiltT; pose(); placeCam(); dirty = true; if (cb) cb(api.info()); } return kind; },
    position(p) { rollT = p === 'rld' ? Math.PI / 2 : 0; },
    angle(a) { rollT = roll = a; pose(); dirty = true; if (cb) cb(api.info()); },
    fill(f) { fill = f; pose(); dirty = true; if (cb) cb(api.info()); },
    xray(v) { xray = v; WU.uWin.value = v ? 1 : 0; sMesh.visible = oMesh.visible = fMesh.visible = antRing.visible = v; pose(); dirty = true; },
    info() { return { roll: roll, antral: state.antral, kind: kind }; },
    onChange(f) { cb = f; },
    snap() { renderer.render(scene, cam); return renderer.domElement.toDataURL('image/png'); }
  };
  api.xray(opt.xray !== false);
  if (opt.kind === 'preg') { tiltT = tilt = Math.PI / 4; pose(); }
  return api;
}
