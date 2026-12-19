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
                               contrast 'flatTop' (one needle, pale red, on the flat top and marked "not the endpoint"; the curved
                               corner stays marked in gold as the endpoint, with no needle on it)
     s.setDirection('caudal-to-cranial' | 'cranial-to-caudal')   long axis only; the short-axis needle is lateral to medial
     s.play() / s.play(false)  in block mode outside the tour: the needle sequence, one phase at a time; otherwise the guided tour
     s.needlePhases()          the phase names
   One thing moves at a time: the cut closes before the probe turns, the probe finishes turning before the cut opens, the needle
   waits for the open cut, and the camera goes to a cut view only once that cut is open (to the tip only once the needle is near).
   With prefers-reduced-motion (or still) every change is a step, with no tween.
   Event on el (bubbling): 'nora-esp-step' { phase } whenever the needle phase changes. s.info also reports block, plane, cut,
   needle, dir. Illustrative (and tagged so on screen): plane, probe, footprint, needle, fluid and its spread, the grain of the cut
   muscle, the subcutaneous fat (a drawn fill between the skin and the first muscle: the model has no fat mesh). The muscle depth
   that the thin source meshes leave empty between the fat and the bone is constructed from published anatomy (see CONSTRUCTED
   below: each muscle extended from its own outline, tagged on screen, sources in the panel). What lies deep to the bone line and
   is not in the model (paravertebral space and the back of the intercostal space, the ligaments between the processes and the
   ribs, the vertebral canal and its contents, the intercostal nerve and vessels) is also constructed from published anatomy (DEEP
   below, sources DEEP_SRC); the section window stops short of what is not built (the root of the neck; the airway and heart in front of the oesophagus, where the short section fades out). The
   needle indents the tissue it pushes (NEEDLE INDENTATION below, illustrative). Dashed nerve marks are drawn by NORA². No depth,
   angle, volume or count of levels is shown.

   VERSION 2 (10 Dec 2026): the muscle depth between the fat and the bone constructed from published anatomy (Dr Mohanraj's
   addendum of 10 Dec 2026), with its key and sources; the hatch only where nothing is built; subcutaneous fat only between the
   skin and the first muscle; the Needle bar's flat-top phase shows one needle; leader-line labels keep clear of "Drag to turn".
   11 Dec 2026, same version: the tissue deep to the bone line constructed from published anatomy (no hatched space left in either
   window; the windows cropped to what is built); the needle's indentation (skin dimple, fat compressed, each muscle's fascia tenting
   and springing back), a reusable piece for every block scene.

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

export const ESP3D_VERSION = 2;
/* sources of the muscle depth constructed on the cut faces (version 2; read on 10 Dec 2026). The numbers are the papers' own. */
const CON_SRC = [
  ['Nairn 2017', 'https://yorkspace.library.yorku.ca/server/api/core/bitstreams/07b728cd-d325-4cc7-8318-638c876536af/content', 'Nairn BC. From structure to function: a characterization of the upper-thoracic erector spinae. PhD dissertation, York University, Toronto, 2017. Ultrasound and MRI at T4, 2.0 to 2.5 cm from the midline, parasagittal: skin and fat, trapezius, rhomboid major, erector spinae, transverse process; erector spinae 8.9 mm on ultrasound, 8.8 mm on MRI; prone, trapezius 4, rhomboid 5, erector spinae 8 mm.'],
  ['Bak 2021', 'https://doi.org/10.1016/j.cnp.2021.01.003', 'Bak SS, Johnsen B, Fuglsang-Frederiksen A, et al. Neuromuscular ultrasound of the scapular stabilisers in healthy subjects. Clin Neurophysiol Pract 2021;6:72-80. Middle trapezius 7.1 mm, lower trapezius 5.7 mm, rhomboid major 7.9 mm, serratus anterior 7 to 8.5 mm.'],
  ['Pai 2021', 'https://doi.org/10.1002/jsp2.1139', 'Pai SA, Zhang H, Street J, et al. Preliminary investigation of spinal level and postural effects on thoracic muscle morphology with upright open MRI. JOR Spine 2021;4:e1139. Supine, at T5, each side: erector spinae 678 mm2, transversospinalis 236 mm2, trapezius 800 mm2.'],
  ['Folli 2020', 'https://doi.org/10.3390/jcm9061958', 'Folli A, Schneebeli A, Ballerini S, et al. Enhancing trigger point dry needling safety by ultrasound skin-to-rib measurement. J Clin Med 2020;9:1958. Skin to rib midway between the scapula and the spine, 16.3 mm in lean adults: the muscle over the ribs lateral to the processes is thin.'],
  ['TeachMeAnatomy', 'https://teachmeanatomy.info/back/muscles/intrinsic/', 'Jones O. The intrinsic back muscles, and The superficial back muscles. TeachMeAnatomy. Columns medial to lateral: spinalis, longissimus, iliocostalis; transversospinalis deep to them; trapezius over the rhomboids; rhomboid major from the spines of T2 to T5 to the medial border of the scapula.'],
  ['Aquino', 'https://bio.libretexts.org/Bookshelves/Human_Biology/Human_Anatomy_Lab/09%3A_The_Appendicular_Muscles/9.01%3A_Muscles_of_the_Rotator_Cuff', 'Aquino Y. Muscles of the rotator cuff. Human Anatomy Lab, LibreTexts (CC BY-SA). Infraspinatus behind the scapula below its spine; subscapularis from the subscapular fossa on its front.'],
  ['Serratus anterior', 'https://en.wikipedia.org/wiki/Serratus_anterior_muscle', 'Serratus anterior muscle. Wikipedia (citing Platzer, Color Atlas of Human Anatomy). On the ribs, deep to subscapularis, to the costal surface of the medial border of the scapula.'],
];
/* sources of the tissue constructed deep to the bone line (11 Dec 2026; read that day, numbers the papers' own) */
const DEEP_SRC = [
  ['Ardon 2020', 'https://doi.org/10.4097/kja.20065', 'Ardon AE, Lee J, Franco CD, et al. Paravertebral block: anatomy and relevant safety issues. Korean J Anesthesiol 2020;73:394-400. The space: superior costotransverse ligament behind, pleura in front, vertebra and foramina medially, ribs above and below; fat with the spinal nerve, intercostal vessels and sympathetic fibres; sometimes divided by the endothoracic fascia. Fig 2: the neurovascular bundle immediately below the transverse process, with the superior costotransverse ligament and the pleura; Fig 3: the intercostal arteries and veins along the lower border of the ribs.'],
  ['Bonvicini 2021', 'https://doi.org/10.1007/s00540-020-02881-w', 'Bonvicini D, Boscolo-Berto R, De Cassai A, et al. Anatomical basis of erector spinae plane block: a dissection and histotopographic pilot study. J Anesth 2021;35:102-11. At T5: levatores costarum and intertransversarii deepest; the superior costotransverse ligament in two layers with gaps; the internal intercostal membrane deep to the external intercostal; the dorsal ramus and its vessels through the costotransverse foramen.'],
  ['Cho 2021', 'https://doi.org/10.1136/rapm-2021-102588', 'Cho TH, Kim SH, O J, et al. Anatomy of the thoracic paravertebral space: 3D micro-CT findings and their clinical implications for nerve blockade. Reg Anesth Pain Med 2021;46:699-703. Eleven cadavers: the space is very narrow, the posterior intercostal vessels lie close to the pleura, the ligament forms only part of the back wall.'],
  ['Costotransverse ligament', 'https://www.elsevier.com/resources/anatomy/connective-tissue/connective-tissue-of-thorax/costotransverse-ligament-right/20522', 'Costotransverse ligament. Elsevier Complete Anatomy. Between the back of the neck of each rib and the transverse process of its vertebra.'],
  ['TeachMeAnatomy', 'https://teachmeanatomy.info/thorax/muscles/thoracic-cage/', 'Jones O. The muscles of the thoracic cage. TeachMeAnatomy. External, internal and innermost intercostals; the intercostal nerve and vessels between the internal and innermost layers.'],
  ['Hogan 1996', 'https://rapm.bmj.com/content/21/5/395', 'Hogan QH. Epidural anatomy examined by cryomicrotome section: influence of age, vertebral level, and disease. Reg Anesth 1996;21:395-406. Cryomicrotome sections: less epidural content at thoracic than at lumbar levels, the ligamentum flavum more often discontinuous, and the posterior compartments often incompletely segmented in adults. The shape of the posterior epidural fat drawn here is a drawing, not from this paper.'],
  ['Frostell 2016', 'https://doi.org/10.3389/fneur.2016.00238', 'Frostell A, Hakim R, Thelin EP, et al. A review of the segmental diameter of the healthy human spinal cord. Front Neurol 2016;7:238. Mean diameters at the T8 cord segment: transverse 8.3 mm, anteroposterior 6.3 mm, with ranges given as plus or minus 2 SD (SD about 1 mm). The T8 segment is not the T8 vertebra: the T5 vertebra lies over about the T6 to T7 segments.'],
  ['Gray\'s Anatomy', 'https://shop.elsevier.com/books/grays-anatomy/standring/978-0-7020-7705-0', 'Standring S, ed. Gray\'s Anatomy: the anatomical basis of clinical practice. 42nd ed. Elsevier, 2020. Chest wall: in the costal groove the posterior intercostal vein, artery and nerve lie in that order from above.'],
  ['Park 2016', 'https://doi.org/10.1177/0300060516652751', 'Park JW, Bae SK, Huh J. Distance from dura mater to spinal cord at the thoracic vertebral level. J Int Med Res 2016;44:950-6. Dura to cord behind it, T5/6: 4.2 mm, the longest of the thoracic levels.'],
  /* round 3: the intercostal artery beside the spine (anatomy MA2) and the posterior mediastinum (anatomy CR1); each read at source:
     the PMC full text where marked, else the PubMed abstract */
  ['Helm 2013', 'https://doi.org/10.1378/chest.12-1285', 'Helm EJ, Rahman NM, Talakoub O, et al. Course and variation of the intercostal artery by CT scan. Chest 2013;143:634-9. The artery is exposed within the intercostal space in the first 6 cm lateral to the spine; at 3 cm 17% were shielded by the rib above (abstract).'],
  ['Dewhurst 2012', 'https://doi.org/10.4261/1305-3825.DIR.4366-11.1', 'Dewhurst C, O\'Neill S, O\'Regan K, Maher M. Demonstration of the course of the posterior intercostal artery on CT angiography. Diagn Interv Radiol 2012;18:221-4. In the posterior paravertebral area the artery lies about halfway between the two ribs (abstract).'],
  ['Occhipinti 2015', 'https://doi.org/10.5152/dir.2014.14467', 'Occhipinti M, Heidinger BH, Franquet E, et al. Imaging the posterior mediastinum. Diagn Interv Radiol 2015;21:293-306. Bounded behind by the anterior longitudinal ligament and at the sides by the pleura; holds the descending aorta, oesophagus, azygos and hemiazygos veins, thoracic duct, lymph nodes, fat and nerves (full text).'],
  ['Wolak 2008', 'https://doi.org/10.1016/j.jcmg.2007.11.005', 'Wolak A, Gransar H, Thomson LE, et al. Aortic size assessment by noncontrast cardiac computed tomography: normal limits by age, gender, and body surface area. JACC Cardiovasc Imaging 2008;1:200-9. Descending aorta about 24 mm at the pulmonary artery bifurcation (abstract).'],
  ['Liu 2015', 'https://doi.org/10.1161/HYPERTENSIONAHA.114.05080', 'Liu CY, Chen D, Bluemke DA, et al. Evolution of aortic wall thickness and stiffness with atherosclerosis: MESA. Hypertension 2015;65:1015-9. Mid-thoracic descending aortic wall 2.36 mm (SD 0.44) at baseline, MRI at the level of the right pulmonary artery (full text, Table 1).'],
  ['Huitema 2007', 'https://doi.org/10.1097/BRS.0b013e3180592c4a', 'Huitema GC, Cornips EM, Castelijns MH, et al. The position of the aorta relative to the spine: is it mobile or not? Spine 2007;32:1259-64. Supine, left lateral to the vertebral body at T4 to T8; prone, more anteromedial (abstract).'],
  ['Sucato 2003', 'https://pubmed.ncbi.nlm.nih.gov/12925625/', 'Sucato DJ, Duchene C. The position of the aorta relative to the spine: a comparison of patients with and without idiopathic scoliosis. J Bone Joint Surg Am 2003;85:1461-9. MRI, normal spines: aortic wall about 2.5 mm from the vertebral body (abstract).'],
  ['Piciucchi 2014', 'https://doi.org/10.1007/s13244-014-0351-3', 'Piciucchi S, Barone D, Sanna S, et al. The azygos vein pathway: an overview from anatomical variations to pathological changes. Insights Imaging 2014;5:619-28. On the right anterolateral surface of the thoracic vertebrae; arches over the right main bronchus at T5 to T6; normally about 0.9 cm on the chest radiograph (full text). The vein drawn here is sized from the atlas (5.8 mm), not from this value.'],
  ['Hirano 2025', 'https://doi.org/10.1007/s00276-025-03582-3', 'Hirano N, Muro S, Tsuchiya J, Akita K. Visualization and prediction of the pleura and thoracic duct: elucidation of changes due to respiration using arterial landmarks and CT images. Surg Radiol Anat 2025;47:75. Thoracic duct between aorta and azygos from T10 to T7, moving left behind the oesophagus about T5; azygos arch at T5 (full text).'],
  ['Jiang 2012', 'https://doi.org/10.1097/BRS.0b013e3182285fb9', 'Jiang J, Mao S, Zhao Q, et al. Different proximal thoracic curve patterns have different relative positions of esophagus to spine in adolescent idiopathic scoliosis: a computed tomography study. Spine 2012;37:193-9. CT, T2 to T5: in the normal group the oesophagus lies about in front of the vertebral body (abstract).'],
  ['Xia 2009', 'https://doi.org/10.1016/j.ejrad.2008.09.002', 'Xia F, Mao J, Ding J, Yang H. Observation of normal appearance and wall thickness of esophagus on CT images. Eur J Radiol 2009;72:406-11. Contracted thoracic oesophageal wall 4.67 mm (abstract).'],
  ['Schmalfuss 2000', 'https://doi.org/10.1148/radiology.214.1.r00dc42237', 'Schmalfuss IM, Mancuso AA, Tart RP. Postcricoid region and cervical esophagus: normal appearance at CT and MR imaging. Radiology 2000;214:237-46. Cervical oesophagus abnormal above 16 mm anteroposterior and 24 mm across (abstract; used only as an upper limit for the drawn size).'],
];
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
const OUTSIDE_HEX = '#2E3445';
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
const TAGS = { illustrative: ['ill', 'illustrative'], schematic: ['sch', 'schematic'], unresolved: ['unr', 'uncertain'], draft: ['warn', 'draft for sign-off'], check: ['chk', 'needs clinical check'], made: ['chk', 'drawn by NORA²'], sourced: ['', 'sourced'], expert: ['ill', 'expert opinion'], mapped: ['chk', 'name mapped by position'], pending: ['unr', 'block mode: pending'] };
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
  /* round 2 (function check m9): the closer upper view, where "Rhomboid major" fits on the muscle as trapezius's name does */
  rhomboids: { view: 'upper', state: { layer: 2, only: ['rhomboid_major_r'], tint: [{ id: 'rhomboid_major_r', colour: C.gold, k: 0.36 }], teach: ['rhomboid_major_r'] } },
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
.esp3d-lines,.esp3d-comp{position:absolute;pointer-events:none;overflow:visible}.esp3d-lines{inset:0;width:100%;height:100%;filter:drop-shadow(0 0 .8px rgba(8,14,30,.95)) drop-shadow(0 0 .6px rgba(8,14,30,.8))} /* round 4 (quality minor 1): a dark halo, so a pale leader shows on pale fat */
.esp3d-comp{left:6px;bottom:6px;width:74px;height:74px}.esp3d-comp text{font:700 10px/1 "DM Mono",ui-monospace,monospace;fill:#C9D3E6;text-anchor:middle;dominant-baseline:central}
.esp3d-labs{position:absolute;inset:0;pointer-events:none}
.esp3d-lab{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;font:700 12.5px/1.15 ${FONT};color:#fff;background:rgba(8,14,30,.88);border:0;border-left:3px solid #F6B92B;border-radius:6px;padding:5px 8px;white-space:nowrap;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.esp3d-lab small{display:block;font:600 9.5px/1.2 "DM Mono",ui-monospace,monospace;color:#C9D3E6;text-transform:uppercase;letter-spacing:.04em;margin-top:2px}
.esp3d-lab.sel{outline:2px solid #fff;outline-offset:1px}
.esp3d-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;color:#AEB9D0;font-size:13px;text-align:center;padding:20px;pointer-events:none}
.esp3d-prog{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);margin:0;font:600 11px/1.2 "DM Mono",ui-monospace,monospace;color:#DCE4F5;background:rgba(8,14,30,.82);padding:5px 9px;border-radius:999px;pointer-events:none}
.esp3d-prog[hidden]{display:none}
.esp3d-hint{position:absolute;right:8px;bottom:6px;margin:0;font-size:11px;color:#AEB9D0;pointer-events:none;text-align:right;background:rgba(8,14,30,.62);padding:3px 8px;border-radius:6px}
.esp3d-badge{position:absolute;top:8px;right:8px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none;max-width:62%}.esp3d.blockmode .esp3d-badge{max-width:72%;gap:3px}
.esp3d-badge span{font:600 10.5px/1.25 "DM Mono",ui-monospace,monospace;background:rgba(8,14,30,.8);color:#DCE4F5;padding:4px 7px;border-radius:6px;text-align:right}
.esp3d-key{position:absolute;top:8px;left:8px;display:flex;flex-direction:column;gap:4px;pointer-events:none;font-size:12px;color:#E9EEF8;background:rgba(8,14,30,.78);padding:7px 9px;border-radius:8px;max-width:56%}
.esp3d-key[hidden]{display:none}.esp3d-key b{font:700 10px/1 "DM Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;color:#8A96B0}
.esp3d-key span{display:flex;align-items:center;gap:7px;line-height:1.2}.esp3d-key i,.esp3d-leg i,.esp3d-info i.dot,.esp3d-list i{display:inline-block;width:11px;height:11px;border-radius:50%;flex:0 0 auto}
.esp3d-key em{font-style:normal;color:#AEB9D0}
.esp3d-key span.note{display:block;max-width:250px;white-space:normal;font-size:11.5px;color:#C9D3E6;margin-top:2px}
.esp3d .esp3d-hatch,.esp3d-leg i.esp3d-hatch{display:inline-block;width:15px;height:10px;border-radius:2px;flex:0 0 auto;vertical-align:-1px;margin-right:6px;background:repeating-linear-gradient(135deg,#BCC1CA 0 2.2px,#8A92A0 2.2px 3.4px)!important}
.esp3d-leg i.esp3d-hatch{margin-right:0}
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
.esp3d-cutkey{margin:2px 0 8px}.esp3d-cutkey summary{cursor:pointer;font-size:12.5px;color:#C9D3E6}.esp3d-cutkey .esp3d-leg{padding:8px 0 0}
.esp3d-leg i.dash{border-radius:0;height:0;width:16px;border-top:2px dashed currentColor;background:none!important}
.esp3d-src{margin:10px 12px 12px;font-size:12px;color:#AEB9D0}.esp3d-src summary{cursor:pointer;color:#DCE4F5;font-weight:700}.esp3d-src ul{margin:6px 0;padding-left:18px}.esp3d-src li{margin:3px 0}.esp3d-src h4{margin:10px 0 2px;font-size:12px;color:#fff}.esp3d-src a{color:#9CC3FF}.esp3d-src details{margin:6px 0}
.esp3d:not(.wide) .esp3d-info{order:-1}
.esp3d.narrow .esp3d-stage{height:min(54vh,440px)}.esp3d.narrow .esp3d-lab{font-size:11px;padding:4px 6px;white-space:normal;max-width:118px}.esp3d.narrow .esp3d-lab small{font-size:8.5px}.esp3d.narrow .esp3d-hint,.esp3d.used .esp3d-hint{display:none}.esp3d.narrow .esp3d-comp{width:58px;height:58px}
.esp3d.narrow .esp3d-badge span{font-size:9.5px}.esp3d-badge span.bn,.esp3d.narrow .esp3d-badge span.bw{display:none}.esp3d.narrow .esp3d-badge span.bn{display:block}.esp3d.narrow .esp3d-key{font-size:11px;padding:5px 7px}.esp3d.narrow .esp3d-key span.note{max-width:150px;font-size:10.5px}.esp3d.narrow .esp3d-capline{font-size:14px}
.esp3d.narrow button.esp3d-b,.esp3d.narrow .esp3d-layers button,.esp3d.narrow .esp3d-list button{min-height:44px}.esp3d.narrow .esp3d-count{flex:0 0 auto;min-width:0;margin:0 6px 0 0;order:1}.esp3d.narrow .esp3d-dots{margin-left:auto;flex:0 1 auto;flex-wrap:nowrap;order:2}.esp3d.narrow .esp3d-dots button{width:11px;height:30px}.esp3d.narrow .esp3d-dots button::after{width:7px;height:7px;margin:-3.5px}.esp3d.narrow .esp3d-dots button[aria-current=step]::after{width:9px;height:9px;margin:-4.5px}.esp3d.narrow .esp3d-range input{height:44px}
.esp3d-mode{display:inline-flex;border:1px solid rgba(255,255,255,.3);border-radius:999px;overflow:hidden;flex:0 0 auto}
.esp3d-mode button{background:none;border:0;color:#DCE4F5;font:700 12.5px/1 ${FONT};padding:0 14px;min-height:32px;cursor:pointer}
.esp3d-mode button[aria-pressed=true]{background:#F6B92B;color:#1A1200}
.esp3d-mode button:focus-visible{outline-offset:-3px}
.esp3d-ori{position:absolute;left:0;top:0;font:700 10.5px/1 "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:#CFE4FF;text-shadow:0 0 4px #0B1020,0 0 2px #0B1020,0 1px 2px #0B1020;pointer-events:none;white-space:nowrap}
.esp3d-phase{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:max-content;max-width:min(72%,620px);margin:0;padding:8px 12px 9px;border-radius:10px;background:rgba(8,14,30,.92);border:1px solid rgba(255,255,255,.18);font-size:14px;line-height:1.35;color:#fff;text-align:left;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.4)}
.esp3d-phase[hidden],.esp3d-card[hidden],.esp3d-sec[hidden]{display:none}
.esp3d-phase b{display:block;font:700 10px/1.2 "DM Mono",ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#FFD27A;margin-bottom:3px}
.esp3d-phase .esp3d-more{pointer-events:auto;margin-left:6px;padding:1px 8px;border-radius:9px;border:1px solid rgba(255,210,122,.55);background:rgba(255,210,122,.1);color:#FFD27A;font:600 10.5px/1.3 system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;vertical-align:baseline}
.esp3d-phase .esp3d-p1{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.esp3d-phase .esp3d-p1 em{display:inline;font-size:inherit;margin:0}
.esp3d.narrow .esp3d-phase b{font-size:9px;letter-spacing:.02em}.esp3d.narrow .esp3d-phase .esp3d-more{float:right;margin:-2px 0 0 6px;padding:0 8px;font-size:10px}
.esp3d-phase small{display:block;font-size:11.5px;color:#AEB9D0;margin-top:4px;pointer-events:auto}.esp3d-phase small a{color:#9CC3FF}.esp3d-phase em{display:block;font-style:normal;font-size:12.5px;color:#FFB8AE;margin-top:3px}
.esp3d-card{position:absolute;left:84px;top:10px;width:min(330px,64%);padding:10px 12px;border-radius:10px;background:rgba(8,14,30,.95);border:1px solid rgba(255,255,255,.2);border-left:4px solid #58D6C4;font-size:14px;line-height:1.4;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.4)}
.esp3d-card b{display:block;font:700 10px/1.2 "DM Mono",ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#8FE3D6;margin-bottom:4px}.esp3d-card p{margin:0 0 6px}.esp3d-card small{display:block;font-size:11.5px;line-height:1.35;color:#AEB9D0;margin-top:3px}.esp3d-card a{color:#9CC3FF}
.esp3d.blockmode .esp3d-sec[data-sec=peel],.esp3d.blockmode .esp3d-sec[data-sec=focus]{display:none}
.esp3d-sec[data-sec=block] .esp3d-bar{margin-bottom:7px}
.esp3d-loupe{position:absolute;left:0;top:0;width:208px;height:208px;border-radius:12px;border:2px solid rgba(246,185,43,.9);box-shadow:0 0 0 3px rgba(8,14,30,.72),0 8px 22px rgba(0,0,0,.45);pointer-events:none}.esp3d-loupe[hidden]{display:none}
.esp3d-loupe span{position:absolute;left:4px;right:4px;bottom:4px;text-align:center;white-space:normal;font:600 10px/1.2 "DM Mono",ui-monospace,monospace;background:rgba(8,14,30,.8);color:#F6D27A;padding:3px 6px;border-radius:6px}
.esp3d.narrow .esp3d-loupe{width:132px;height:132px}.esp3d.narrow .esp3d-loupe span{font-size:8.5px;padding:2px 4px;left:3px;right:3px;bottom:3px;white-space:nowrap;overflow:hidden}
.esp3d-left>.esp3d-sec[data-sec=block]{padding:10px 12px 4px;border-top:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.025)}
.esp3d.narrow .esp3d-left>.esp3d-sec[data-sec=block]{padding:8px 8px 2px}.esp3d.narrow .esp3d-sec[data-sec=block]>h3{display:none}
.esp3d.narrow .esp3d-sec[data-sec=block] .esp3d-bar{flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;padding-bottom:3px;margin-bottom:5px}.esp3d.narrow .esp3d-sec[data-sec=block] .esp3d-bar>*{flex:0 0 auto}
.esp3d.blockmode .esp3d-hint{display:none}
.esp3d.narrow .esp3d-phase{left:70px;right:6px;bottom:6px;transform:none;width:auto;max-width:none;font-size:12.5px;line-height:1.3;padding:6px 9px 7px}.esp3d.narrow .esp3d-phase small{font-size:10.5px}.esp3d.narrow .esp3d-card{top:auto;bottom:6px;left:70px;right:6px;width:auto;font-size:12.5px;line-height:1.32;padding:8px 10px}.esp3d.narrow .esp3d-card small{font-size:10.5px}.esp3d.narrow .esp3d-ori{font-size:9px}.esp3d.narrow .esp3d-tour{display:flex;flex-direction:column}.esp3d.narrow .esp3d-tour .esp3d-capline{order:-1;margin:0 0 8px;min-height:0}.esp3d.narrow .esp3d-mode button{min-height:44px}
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
  const U = m.userData.u = { uBase: { value: 0.1 }, uRim: { value: 0.5 }, uEnt: { value: new V3() }, uEntK: { value: 0 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vEsP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEsP=position;');
    /* round 2 (function check M2): round the needle's entry point the ghost skin turns solid, so the dimple it makes can be seen */
    sh.fragmentShader = 'uniform float uBase;uniform float uRim;uniform vec3 uEnt;uniform float uEntK;varying vec3 vEsP;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat esF=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor.a*=(uBase+uRim*pow(esF,2.2))*smoothstep(872.0,958.0,vEsP.z)*smoothstep(-156.0,-104.0,vEsP.y);gl_FragColor.a=max(gl_FragColor.a,uEntK*(1.0-smoothstep(5.0,15.0,distance(vEsP,uEnt))));');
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
/* a nerve cut across, drawn as tissue on a section sheet laid with kind 8 (round 2): fascicles, each in its pale perineurium, in a cream
   epineurium; no outline. made: a nerve placed by NORA² (constructed), shown by a broken pale ring round it. Radius in plane mm. */
const NFAS = [[0, 0, 0.3], [0.5, 0.18, 0.27], [0.2, 0.55, 0.24], [-0.3, 0.46, 0.27], [-0.55, 0.02, 0.25], [-0.3, -0.48, 0.28], [0.25, -0.5, 0.23], [0.62, -0.22, 0.18]];
function nerveX(S, c, r, made, own, ringCol) {
  const el = (x, y, rx, ry, m) => { const o = []; for (let j = 0; j < m; j++) { const t = j / m * Math.PI * 2; o.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]); } return o; };
  addPoly(S, el(c[0], c[1], r, r * 0.93, 40), null, rgb('#EFE3BE'), 2.5, own);
  for (const [x, y, f] of NFAS) { const q = [c[0] + x * r, c[1] + y * r * 0.93]; addPoly(S, el(q[0], q[1], f * r + 0.05, f * r + 0.05, 20), null, rgb('#F8F0D6'), 2.5, own); addPoly(S, el(q[0], q[1], f * r, f * r * 0.94, 20), null, rgb('#DDB24A'), 2.5, own); }
  if (made) for (let k = 0; k < 8; k++) { const t0 = k * Math.PI / 4, seg = []; for (let j = 0; j <= 4; j++) { const t = t0 + 0.5 * j / 4; seg.push([c[0] + Math.cos(t) * (r + 0.32), c[1] + Math.sin(t) * (r + 0.32) * 0.93]); } addBand(S, seg, false, -0.09, 0.09, ringCol || rgb('#F3E2A0'), 2.5, 2.5, own); }
}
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
/* the cut faces. uKind: 0 subcutaneous fat (a drawn fill: the model has no fat mesh), 1 muscle, 2 bone (par 1 = cartilage or disc),
   3 lung, 4 skin (par 0 at the surface .. 1 deep), 5 local anaesthetic (par 0..1 across the layer), 6 flat colour (par = opacity),
   7 no mesh in the source model and nothing constructed: a neutral grey with a fine diagonal hatch, about the same spacing on screen at any zoom (the
   hatch is fixed to the section, so it turns with it; since version 2 every gap in the window is constructed, so it stays only as a guard
   beneath everything), 8 dense connective tissue constructed from published anatomy (ligament, membrane, fascia, dura: colour from the vertex,
   fine fibres at the angle par x 180 degrees; par 2 or more: smooth tissue, cord and CSF). Colours are display values; nothing is lit. */
const SEC_VS = 'attribute vec2 cuv;attribute vec3 tint;attribute float par;varying vec2 vC;varying vec3 vT;varying float vP;void main(){vC=cuv;vT=tint;vP=par;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const SEC_FS = `uniform float uKind,uA,uWarn;uniform vec4 uWin,uFade,uMask;varying vec2 vC;varying vec3 vT;varying float vP;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}
vec3 voro(vec2 p){vec2 i=floor(p),f=fract(p);float d1=9.0,d2=9.0,id=0.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 r=g+h22(i+g)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h21(i+g+3.7);}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2)-sqrt(d1),id);}
float det(float cell,float px){return clamp(cell/px/2.4-0.3,0.0,1.0);}
float hline(float d,float s,float px){float q=abs(fract(d/s+0.5)-0.5)*s;return 1.0-smoothstep(0.35*px,1.25*px,q);}
void main(){float px=max(length(fwidth(vC)),1e-4);vec3 col=vT;float a=1.0;
if(uKind<0.5){vec3 v=voro(vC/3.1+vec2(7.3,1.9));float k=det(2.4,px);
 col=mix(vec3(0.925,0.80,0.50),vec3(0.965,0.865,0.60),mix(0.5,v.z,k));col=mix(col,vec3(0.99,0.95,0.83),(1.0-smoothstep(0.03,0.13,v.y))*0.85*k);col*=vT;}
else if(uKind<1.5){vec2 q=vC*vec2(mix(1.0,0.2,vP),1.0)/0.9+vT.xy*37.0;vec3 v=voro(q);float k=det(0.9,px);
 col=vT*(0.9+0.2*mix(0.5,v.z,k));col=mix(col,vT*0.5+vec3(0.47,0.34,0.31),(1.0-smoothstep(0.03,0.13,v.y))*0.5*k);col*=0.93+0.12*vn(vC*0.3+vT.xy*9.0);}
else if(uKind<2.5){if(vP>0.5){col=mix(vec3(0.80,0.785,0.835),vec3(0.885,0.875,0.905),vn(vC*1.3));col*=0.97+0.05*vn(vC*vec2(0.35,2.4));}
 else{vec3 v=voro(vC/1.05+3.1);float k=det(1.05,px);vec3 mar=mix(vec3(0.561,0.204,0.188),vec3(0.659,0.275,0.243),v.z);float tr=1.0-smoothstep(0.06,0.21,v.y);col=mix(mar,vec3(0.886,0.839,0.776),mix(0.34,tr,k));}}
else if(uKind<3.5){vec3 v=voro(vC/0.85+1.7);float k=det(0.85,px);col=mix(vec3(0.68,0.34,0.41),vec3(0.78,0.45,0.51),mix(0.5,v.z,k));col=mix(col,vec3(0.54,0.24,0.31),(1.0-smoothstep(0.0,0.32,v.x))*0.4*k);col*=0.9+0.16*vn(vC*0.16);col=mix(col,vec3(0.90,0.32,0.30),uWarn*0.3);}
else if(uKind<4.5){col=mix(vec3(0.79,0.58,0.47),vec3(0.95,0.81,0.72),smoothstep(0.1,0.28,vP));col*=0.96+0.06*vn(vC*2.0);}
else if(uKind<5.5){float e=pow(abs(vP*2.0-1.0),3.0);col=mix(vec3(0.345,0.839,0.769),vec3(0.78,0.98,0.94),e*0.6+0.12*vn(vC*1.7));a=0.92;}
else if(uKind<6.5){col=mix(vT,vec3(1.0,0.42,0.37),uWarn);a=vP;}
else if(uKind<7.5){float d=(vC.x-vC.y)*0.7071,lv=log2(px*10.0),l0=floor(lv),f=lv-l0,s0=exp2(l0),h=max(hline(d,s0*2.0,px),(1.0-f)*hline(d,s0,px));
 col=mix(vec3(0.737,0.757,0.792),vec3(0.569,0.596,0.647),h*0.75);}
else{if(vP<1.5){float an=vP*3.14159;vec2 dr=vec2(cos(an),sin(an));float s=dot(vC,dr),t=dot(vC,vec2(-dr.y,dr.x));float k=clamp(0.5/px-0.4,0.0,1.0);
 float w=t*2.3+0.7*vn(vec2(s*0.12,t*0.7))+0.3*vn(vec2(s*0.5,t*2.5));
 col=vT*(0.94+0.09*vn(vec2(s*0.22,t*4.0)));col=mix(col,vT*0.84,(1.0-smoothstep(0.08,0.4,abs(fract(w)-0.5)))*(0.1+0.1*vn(vec2(s*0.3,t*1.3)))*k);col=mix(col,vT*1.04,(1.0-smoothstep(0.0,0.2,abs(fract(w+0.5)-0.5)))*0.08*k);}
 else{col=vT*(0.95+0.08*vn(vC*1.4))+0.025*(vn(vC*5.0)-0.5);}}
if(uFade.x>0.0)a*=smoothstep(uWin.x,uWin.x+uFade.x,vC.x);if(uFade.y>0.0)a*=smoothstep(uWin.y,uWin.y+uFade.y,vC.y);if(uFade.z>0.0)a*=1.0-smoothstep(uWin.z-uFade.z,uWin.z,vC.x);
if(uMask.w>0.0)a*=1.0-smoothstep(uMask.x,uMask.x+uMask.w,vC.x)*(1.0-smoothstep(uMask.y-uMask.w,uMask.y,vC.x))*(1.0-smoothstep(uMask.z-uMask.w,uMask.z,vC.y));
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
/* ---------- NEEDLE INDENTATION, a reusable piece (Dr Mohanraj, 11 Dec 2026: "use it as a dictum for all blocks") ----------
   As a needle advances, tissue deforms before it is pierced: the skin dimples round the tip, the fat ahead of it is compressed, and the
   fascia of each muscle tents ahead of the tip; when the tip passes through, the layer springs most of the way back (the "pop"),
   leaving a shallow dimple round the shaft that fades as the tip moves on. That tissue deforms before puncture and relaxes after it is
   from the needle-insertion literature (Okamura 2004; van Gerwen 2012: IND_SRC); the sizes are drawing values, tagged illustrative.
   - indentLayers(list): the layers a straight path meets, [{ s, give, keep, floor }]: s, mm from the skin along the path where the
     undeformed layer is met; give, how far it is pushed before it gives; keep, the share of that left as a dimple just after the pop;
     floor, a dimple that stays while the needle is in (the skin);
   - indentState(layers, s, stop, back): the field for a tip s mm along the path that stops on bone at stop (back: coming out, nothing
     is pushed): { act and c, the tent being pushed now and where its layer lay; press, the tissue just ahead of a tip moving through a layer; res, the dimples left
     at the layers already pierced; tenting };
   - indentAt(F, al, r): how far (mm, along the needle) a point moves that lies, undeformed, al mm along the path and r mm from its
     axis: the same field for every layer (skin, fat, muscle, fascia) and in 3D, so the layers stay in contact; bone is not moved, and
     nothing is pushed in the last 2 mm before the bone.
   A block scene uses it by moving each vertex near the path by indentAt along the needle direction, and by slowing the advance by
   IND.slow while a layer is tenting so that the tent and the pop can be seen. */
const IND = { sigma: 3.2, ahead: 6, behind: 2, res: 2.6, press: 0.55, fade: 6, slow: 0.12, reach: 12 }; /* round 2 (function check M2): slow 0.3 to 0.12; with the advance at 40 ms a mm a 3 mm tent holds 1.0 s and the 4 mm skin dimple 1.3 s */
const IND_SRC = [['Okamura 2004', 'https://doi.org/10.1109/tbme.2004.831542', 'Okamura AM, Simone C, O\'Leary MD. Force modeling for needle insertion into soft tissue. IEEE Trans Biomed Eng 2004;51:1707-16. Needle force as stiffness before puncture of the capsule, then cutting and friction.'],
  ['van Gerwen 2012', 'https://doi.org/10.1016/j.medengphy.2012.04.007', 'van Gerwen DJ, Dankelman J, van den Dobbelsteen JJ. Needle-tissue interaction forces: a survey of experimental data. Med Eng Phys 2012;34:665-80. Tissue deforms before each puncture and relaxes after it.']];
function indentLayers(list) { const o = []; for (const L of list.filter(x => x && isFinite(x.s)).sort((a, b) => a.s - b.s)) if (!o.length || L.s - o[o.length - 1].s > o[o.length - 1].give + 0.5) o.push(L); return o; }
function indentState(layers, s, stop, back) {
  const F = { act: 0, c: 0, press: 0, res: [], tip: s, stop, tenting: false }; if (back || !(s > 0) || !layers) return F;
  /* a tent starts from the press the tissue was already under (round 2): no spring-back in the frame the tip meets the layer */
  for (const L of layers) { if (s < L.s) break; const g = s - L.s; if (g < L.give) { F.act = g + IND.press * smooth(0.3, 2.5, stop - s) * (1 - g / L.give); F.c = L.s; F.tenting = true; } else F.res.push({ s0: L.s, amp: L.keep * L.give * Math.exp(-(g - L.give) / IND.fade) + (L.floor || 0) }); if (F.tenting) break; }
  if (!F.tenting) F.press = IND.press * smooth(0.3, 2.5, stop - s); return F;
}
function indentAt(F, al, r) {
  if (!F) return 0; const free = smooth(0, 2, F.stop - al); if (free <= 0) return 0; const sg = 2 * IND.sigma * IND.sigma, rr = 2 * IND.res * IND.res, bb = 2 * IND.behind * IND.behind, w = x => x >= 0 ? Math.exp(-x / IND.ahead) : Math.exp(-x * x / bb);
  /* the tent: the layer met at c is carried along with the tip, its apex on the tip; the press: the tissue just ahead of a moving tip */
  let d = ((F.act ? F.act * w(al - F.c) : 0) + (F.press ? F.press * w(al - F.tip) : 0)) * Math.exp(-r * r / sg);
  for (const q of F.res) { const y = al - q.s0; d += q.amp * Math.exp(-(r * r + y * y) / rr); } return d * free;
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
<div class="esp3d-stage" tabindex="0" role="application" aria-roledescription="3D model" aria-label="3D anatomy model of the back. Drag or use the arrow keys to turn it; plus and minus zoom; Page Up and Page Down peel one layer; Escape clears the selection."><p class="esp3d-load">Loading 3D anatomy…</p><svg class="esp3d-lines" aria-hidden="true"></svg><div class="esp3d-labs"></div><div class="esp3d-key" hidden></div><div class="esp3d-badge" aria-hidden="true"></div><svg class="esp3d-comp" viewBox="-37 -37 74 74" aria-hidden="true"></svg><div class="esp3d-loupe" hidden aria-hidden="true"><span></span></div><p class="esp3d-prog" hidden></p><p class="esp3d-hint">Drag to turn · scroll or pinch to zoom · select a structure for its name</p></div>
<div class="esp3d-tour" role="group" aria-label="Guided tour"><div class="esp3d-tour-row"><span class="esp3d-count">Guided tour</span><button type="button" class="esp3d-b" data-tour="back" aria-label="Previous step">Back</button><button type="button" class="esp3d-b" data-tour="play" aria-pressed="false">Play</button><button type="button" class="esp3d-b" data-tour="next" aria-label="Next step">Next</button><button type="button" class="esp3d-b" data-tour="exit" hidden>Explore freely</button><div class="esp3d-dots" role="group" aria-label="Tour steps"></div></div><p class="esp3d-capline" aria-live="polite"></p></div>
<div class="esp3d-bar esp3d-views" role="toolbar" aria-label="Views"></div>
</div><div class="esp3d-side">
<div class="esp3d-sec" data-sec="peel"><h3 id="esp3d-peel-h">Peel layer by layer</h3><ol class="esp3d-layers" role="group" aria-labelledby="esp3d-peel-h"></ol><label class="esp3d-range"><span>Depth</span><input type="range" min="0" max="6" step="1" value="1" aria-label="Peel depth, skin to bone"></label><div class="esp3d-bar esp3d-sides" role="group" aria-label="Which side is peeled" style="margin-top:8px"></div></div>
<div class="esp3d-sec" data-sec="focus"><h3>Teaching focus</h3><div class="esp3d-bar esp3d-focus" role="toolbar" aria-label="Teaching focus"></div></div>
<div class="esp3d-sec" data-sec="show"><h3>Show</h3><div class="esp3d-bar esp3d-togs" role="toolbar" aria-label="Show or hide"></div></div>
<div class="esp3d-info" aria-live="polite"></div>
</div></div>
<details class="esp3d-structs" open><summary>Structures (keyboard list: Tab to the list, arrow keys to move, Enter to select)</summary><div class="esp3d-list" role="group" aria-label="Structures in this scene"></div></details>
<div class="esp3d-leg"></div><details class="esp3d-src"><summary>Sources and illustrative items</summary><div></div></details>`;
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
  /* round 3 (quality M2, function mn-3): leaders and anchor dots are masked out where the tip inset stands */
  let LMASK = null; const lmask = () => { if (LMASK) return LMASK; const NS = 'http://www.w3.org/2000/svg', id = 'esp3dLm' + Math.random().toString(36).slice(2, 9), defs = document.createElementNS(NS, 'defs'), m = document.createElementNS(NS, 'mask'), all = document.createElementNS(NS, 'rect'), hole = document.createElementNS(NS, 'rect');
    m.id = id; for (const [k, v] of [['maskUnits', 'userSpaceOnUse'], ['x', '-100'], ['y', '-100'], ['width', '20000'], ['height', '20000']]) m.setAttribute(k, v); for (const [k, v] of [['x', '-100'], ['y', '-100'], ['width', '20000'], ['height', '20000'], ['fill', '#fff']]) all.setAttribute(k, v);
    hole.setAttribute('fill', '#000'); hole.setAttribute('rx', '12'); hole.setAttribute('width', '0'); hole.setAttribute('height', '0'); m.append(all, hole); defs.append(m); linesSvg.prepend(defs); return LMASK = { id, hole }; };
  function refreshCalls() {
    const want = [];
    if (st.mode === 'group' && st.names) for (const L of G.labels || []) want.push({ id: 'g:' + L.id, text: L.text, at: L.anchor, hint: L.label_pos_hint, colour: L.id === 'erector_spinae' ? '#9DB8FF' : '#F0C9B4', dashed: true, owner: L.id === 'erector_spinae' ? 'layer:4:r' : 'multifidus_l', pick: L.id === 'erector_spinae' ? 'group:erector' : 'multifidus_l' });
    if (st.mode === 'group' && st.names && G.t5_marker) want.push({ id: 'g:t5', text: G.t5_marker.text, sub: 'drawn aid', at: G.t5_marker.tick[G.t5_marker.tick.length - 1], hint: G.t5_marker.label_pos_hint, colour: '#5EEAD4', owner: 'layer:4:r', pick: 't5' });
    for (const c of st.callouts || []) want.push(c); for (const c of blockCalls()) want.push(c);
    const sel = st.select && byId[st.select]; if (sel && sel.selAt) want.push({ id: 'sel', text: shortName(sel), at: sel.selAt, colour: '#FFFFFF', sel: true, owner: sel.id });
    const moved = (a, b) => !a || !b || (Array.isArray(a) ? a.some((v, i) => Math.abs(v - b[i]) > 1e-3) : a !== b); /* a label whose anchor moved is built again */
    for (let i = calls.length - 1; i >= 0; i--) { const c = calls[i], w = want.find(x => x.id === c.id); if (!w || w.text !== c.def.text || (w.sub || '') !== (c.def.sub || '') || moved(w.at, c.def.at)) { c.el.remove(); c.line.remove(); c.dot.remove(); calls.splice(i, 1); } }
    /* round 4 (function MA-1): a label kept from the last state takes this state's definition (whether it is the subject, its other anchor
       points); it kept the old one before, so a muscle first named as context was never treated as the subject */
    for (const c of calls) { const w = want.find(x => x.id === c.id); if (w && w !== c.def) { if (JSON.stringify(w.alt || []) !== JSON.stringify(c.def.alt || [])) c.alts = (w.alt || []).map(point).filter(Boolean); c.def = w; } }
    for (const d of want) { if (calls.some(c => c.id === d.id)) continue; const p = point(d.at); if (!p) continue;
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'esp3d-lab' + (d.sel ? ' sel' : ''); b.style.borderLeftColor = d.colour || C.gold; b.innerHTML = esc(d.text) + (d.sub ? `<small>${esc(d.sub)}</small>` : ''); b.style.display = 'none';
      b.addEventListener('click', e => { e.stopPropagation(); if (d.pick) select(d.pick, d.pickAt ? p.clone() : null, !d.pickAt); }); labLayer.appendChild(b);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line'), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      line.setAttribute('stroke', d.colour || 'rgba(233,238,248,.7)'); line.setAttribute('stroke-width', '1.4'); if (d.dashed) line.setAttribute('stroke-dasharray', '5 4'); dot.setAttribute('r', '3'); dot.setAttribute('fill', d.colour || C.gold); line.setAttribute('mask', `url(#${lmask().id})`); dot.setAttribute('mask', `url(#${lmask().id})`); dot.setAttribute('stroke', '#0B1020'); linesSvg.append(line, dot);
      calls.push({ id: d.id, def: d, el: b, line, dot, p, alts: (d.alt || []).map(point).filter(Boolean), hint: d.hint ? new V3(...d.hint) : null, owners: d.owner ? find(d.owner) : null, occ: true, w: 0, h: 0 }); }
    layoutDirty = true;
  }
  function placeCalls() {
    const w = stage.clientWidth, h = stage.clientHeight, boxes = [], sr = stage.getBoundingClientRect();
    /* labels keep clear of the fixed boxes on the stage, the "Drag to turn" hint included (it has no size once it is hidden) */
    /* round 3 (function mn-10): the key and the evidence card drop below the badge wherever they would cover its draft and source tags */
    { const bd = $('.esp3d-badge'), bt = bd && !bd.hidden ? bd.getBoundingClientRect() : null;
      for (const [q, nat] of [['.esp3d-key', 8], ['.esp3d-card', 10]]) { const e = $(q); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; const cs = getComputedStyle(e);
        if (cs.top === 'auto' || (e.style.top === '' && Math.abs(r.top - sr.top - nat) > 2)) continue; /* anchored at the bottom (the phone card) */
        const hit = bt && bt.width && r.left < bt.right && r.right > bt.left && sr.top + nat < bt.bottom && sr.top + nat + r.height > bt.top, want = hit ? Math.round(bt.bottom - sr.top + 6) + 'px' : '';
        if (e.style.top !== want) e.style.top = want; } }
    B.boxes = boxes; for (const q of ['.esp3d-key', '.esp3d-badge', '.esp3d-comp', '.esp3d-phase', '.esp3d-card', '.esp3d-hint', '.esp3d-loupe']) { const e = $(q); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (r.width) boxes.push([r.left - sr.left, r.top - sr.top, r.width, r.height]); }
    { const lo = $('.esp3d-loupe'), H = lmask().hole, r = lo && !lo.hidden ? lo.getBoundingClientRect() : null; H.setAttribute('x', r ? (r.left - sr.left - 3).toFixed(1) : '0'); H.setAttribute('y', r ? (r.top - sr.top - 3).toFixed(1) : '0'); H.setAttribute('width', r ? (r.width + 6).toFixed(1) : '0'); H.setAttribute('height', r ? (r.height + 6).toFixed(1) : '0'); }
    const vis = [], geo = [];
    for (const c of calls) {
      const hide = w0 => { c.el.style.display = c.line.style.display = c.dot.style.display = 'none'; c._a = null; c._why = w0 || 'off'; }; c._why = '';
      if ((c.owners && !c.owners.some(o => o.mesh && o.mesh.visible && o.cur.a > 0.5)) || (c.def.cutOnly && A.cut.v < 0.97)) { hide(); continue; }
      let a = project(c.p); const off = a[2] > 1 || a[0] < -20 || a[0] > w + 20 || a[1] < -20 || a[1] > h + 20 || (c.occ === false && !c.def.sel); if (off && !(c.def.cutOnly && c.alts && c.alts.length)) { hide(); continue; }
      /* round 4 (function mn-2, quality minor 1): a label on the cut never points off the stage or under a fixed box; it takes another point
         inside the same structure, or is left out */
      if (c.def.cutOnly) { const bad = q => q[2] > 1 || q[0] < 3 || q[0] > w - 3 || q[1] < 3 || q[1] > h - 3 || boxes.some(b => q[0] > b[0] - 3 && q[0] < b[0] + b[2] + 3 && q[1] > b[1] - 3 && q[1] < b[1] + b[3] + 3);
        if (off || bad(a)) { const alt = (c.alts || []).map(q => project(q)).find(q => !bad(q)); if (alt) a = alt; else { hide(off ? 'off' : 'under a box'); continue; } } }
      c.el.style.display = ''; if (!c.w) { c.w = c.el.offsetWidth; c.h = c.el.offsetHeight; } c._a = a; vis.push(c); }
    B.nFixed = boxes.length; const bp = st.block ? placeCut(vis.filter(c => c.def.cutOnly), w, h, boxes) : null;
    if (bp && bp.dropped && bp.dropped.size) for (let i = vis.length - 1; i >= 0; i--) { const c = vis[i]; if (!bp.dropped.has(c)) continue; c._why = 'dropped'; c.el.style.display = c.line.style.display = c.dot.style.display = 'none'; c._a = null; vis.splice(i, 1); }
    if (bp) for (const [c, xy] of bp) boxes.push([xy[0], xy[1], c.w, c.h]); /* round 3: the labels on the cut are placed first, so the others keep clear of them */
    for (const c of vis) {
      const a = c._a; let x, y, sd; const d = c.def;
      if (bp && bp.has(c)) { [x, y] = bp.get(c); }
      else if (c.hint) { const q = project(c.hint); sd = q[0] >= a[0] ? 1 : -1; x = sd > 0 ? q[0] : q[0] - c.w; y = q[1] - c.h / 2; }
      else if (d.dx != null) { sd = d.dx >= 0 ? 1 : -1; const k = clamp(w / 900, 0.45, 1); x = a[0] + d.dx * k - (sd < 0 ? c.w : 0); y = a[1] + (d.dy || 0) * k - c.h / 2; }
      else { sd = a[0] >= w / 2 ? 1 : -1; x = sd > 0 ? a[0] + 26 : a[0] - 26 - c.w; y = a[1] - c.h / 2 - 22; }
      if (!(bp && bp.has(c))) { x = clamp(x, 4, w - c.w - 4); y = clamp(y, 4, h - c.h - 4);
      const hitB = (x1, y1) => boxes.some(b => x1 < b[0] + b[2] + 4 && x1 + c.w + 4 > b[0] && y1 < b[1] + b[3] + 3 && y1 + c.h + 3 > b[1]), y0 = y, step = (y1, k) => clamp(y1 + (k % 2 ? -1 : 1) * (k + 1) * (c.h + 4), 4, h - c.h - 4);
      for (let k = 0; k < 14 && hitB(x, y); k++) y = step(y, k);
      if (hitB(x, y)) { /* no free row on its own side (a narrow, crowded stage): try the two edges of the stage, else keep the place that overlaps least */
        const ov = (x1, y1) => boxes.reduce((t, b) => t + Math.max(0, Math.min(x1 + c.w + 4, b[0] + b[2] + 4) - Math.max(x1, b[0])) * Math.max(0, Math.min(y1 + c.h + 3, b[1] + b[3] + 3) - Math.max(y1, b[1])), 0);
        let best = [x, y, ov(x, y)]; search: for (const xs of [4, w - c.w - 4]) { let yy = y0; for (let k = 0; k <= 14; k++) { const o = hitB(xs, yy) ? ov(xs, yy) : 0; if (o < best[2]) best = [xs, yy, o]; if (!o) break search; yy = step(yy, k); } }
        x = best[0]; y = best[1]; } }
      if (!(bp && bp.has(c))) boxes.push([x, y, c.w, c.h]); c.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const lx = clamp(a[0], x, x + c.w), ly = clamp(a[1], y, y + c.h), ex = Math.abs(a[0] - (x + c.w / 2)) > c.w / 2 ? (a[0] < x ? x : x + c.w) : lx, ey = Math.abs(a[0] - (x + c.w / 2)) > c.w / 2 ? y + c.h / 2 : ly;
      c.line.setAttribute('x1', a[0].toFixed(1)); c.line.setAttribute('y1', a[1].toFixed(1)); c.line.setAttribute('x2', ex.toFixed(1)); c.line.setAttribute('y2', ey.toFixed(1)); c.dot.setAttribute('cx', a[0].toFixed(1)); c.dot.setAttribute('cy', a[1].toFixed(1)); c.line.style.display = c.dot.style.display = '';
      geo.push({ id: c.def.id, cut: !!c.def.cutOnly, box: [x, y, c.w, c.h], a: [a[0], a[1]], e: [ex, ey] });
    }
    B.callGeo = geo;
  }
  /* ROUND 2 (quality check M3): the labels on the cut are placed by cost, not by fixed offsets. A coarse map of the stage (8 px cells)
     marks the cut face, the lung within it (cheaper: a label may stand over plain lung) and what must never be covered: every label's
     anchor, the needle and its tip, the curved corner. Each label, most important first, takes the candidate place of lowest cost: what it
     covers on that map; overlap with the fixed boxes and the labels already placed; a leader that crosses another leader, the needle or a
     label; the leader's length; and the distance from its designed place (the v1 places, kept wherever they are clear). A second pass
     lets each label move again with the others fixed. A label keeps its last place while that costs about the same, so labels do not hop
     as the camera moves. */
  const LM = { cv: null, cx: null };
  const segX = (p, q, r, s2) => { const d = (q[0] - p[0]) * (s2[1] - r[1]) - (q[1] - p[1]) * (s2[0] - r[0]); if (Math.abs(d) < 1e-9) return false; const t = ((r[0] - p[0]) * (s2[1] - r[1]) - (r[1] - p[1]) * (s2[0] - r[0])) / d, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d; return t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98; };
  const segBox = (p, q, b) => { if (Math.max(p[0], q[0]) < b[0] || Math.min(p[0], q[0]) > b[0] + b[2] || Math.max(p[1], q[1]) < b[1] || Math.min(p[1], q[1]) > b[1] + b[3]) return false; const ins = z => z[0] > b[0] && z[0] < b[0] + b[2] && z[1] > b[1] && z[1] < b[1] + b[3]; if (ins(p) || ins(q)) return true; const c4 = [[b[0], b[1]], [b[0] + b[2], b[1]], [b[0] + b[2], b[1] + b[3]], [b[0], b[1] + b[3]]]; for (let i = 0; i < 4; i++) if (segX(p, q, c4[i], c4[(i + 1) % 4])) return true; return false; };
  const segD = (p, q, z) => { const dx = q[0] - p[0], dy = q[1] - p[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((z[0] - p[0]) * dx + (z[1] - p[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] + t * dx - z[0], p[1] + t * dy - z[1]); }; /* distance from a point to a leader */
  const leadEnd = (a, x, y, cw, ch) => Math.abs(a[0] - (x + cw / 2)) > cw / 2 ? [a[0] < x ? x : x + cw, y + ch / 2] : [clamp(a[0], x, x + cw), clamp(a[1], y, y + ch)];
  function cutKeyPoints() { const P = curPlane(), path = curPath(P), o = {}; if (!B.P[B.cutPlane] || A.adv.v <= -13.9) return o; const fl = !!path.flat && A.flat.v > 0.01, q = fl ? path.flat : path, s2 = fl ? q.L : clamp(A.adv.v, 0, path.L);
    o.entry = project(P.to3(q.entry[0] - q.dir[0] * 14, q.entry[1] - q.dir[1] * 14, 0, _lp), []); o.tip = project(P.to3(q.entry[0] + q.dir[0] * s2, q.entry[1] + q.dir[1] * s2, 0, _lp), []); if (path.corner) o.corner = project(P.to3(path.corner[0], path.corner[1], 0, _lp), []); return o; }
  function costMap(w, h, list, K) {
    const cs = 8, cw = Math.ceil(w / cs) + 1, ch = Math.ceil(h / cs) + 1; if (!LM.cv) { LM.cv = document.createElement('canvas'); LM.cx = LM.cv.getContext('2d', { willReadFrequently: true }); }
    const cv = LM.cv, x = LM.cx; if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch); x.setTransform(1 / cs, 0, 0, 1 / cs, 0, 0); x.globalCompositeOperation = 'lighter';
    const P = B.P[B.cutPlane], W4 = P.win4, pr = (u, v) => project(P.to3(u, v, 0, _lp), []), poly = (pts, col) => { if (pts.length < 3) return; x.fillStyle = col; x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); };
    const face = []; for (let u = W4.x; u <= W4.z + 0.01; u += 3) face.push(pr(u, Math.min(W4.w, P.skin.top(u)))); face.push(pr(W4.z, W4.y), pr(W4.x, W4.y)); poly(face, 'rgb(255,0,0)');
    let run = []; const flush = () => { if (run.length > 1) poly(run.concat([pr(run.u1, W4.y), pr(run.u0, W4.y)]), 'rgb(0,255,0)'); run = []; };
    for (let u = W4.x; u <= W4.z + 0.01; u += 3) { const lt = P.lungAt(u); if (lt == null) { flush(); continue; } if (!run.length) run.u0 = u; run.u1 = u; run.push(pr(u, Math.min(lt, W4.w))); } flush();
    x.fillStyle = 'rgb(0,0,255)'; x.strokeStyle = 'rgb(0,0,255)'; x.lineCap = 'round';
    for (const c of list) { x.beginPath(); x.arc(c._a[0], c._a[1], 11, 0, 7); x.fill(); }
    for (const k of ['tip', 'corner']) if (K[k]) { x.beginPath(); x.arc(K[k][0], K[k][1], 16, 0, 7); x.fill(); }
    if (K.entry && K.tip) { x.lineWidth = 14; x.beginPath(); x.moveTo(K.entry[0], K.entry[1]); x.lineTo(K.tip[0], K.tip[1]); x.stroke(); }
    const d = x.getImageData(0, 0, cw, ch).data, S = new Float64Array((cw + 1) * (ch + 1));
    for (let j = 0; j < ch; j++) { let row = 0; for (let i = 0; i < cw; i++) { const k = (j * cw + i) * 4; row += d[k] / 255 * (1 - 0.8 * d[k + 1] / 255) + d[k + 2] / 255 * 30; S[(j + 1) * (cw + 1) + i + 1] = S[j * (cw + 1) + i + 1] + row; } }
    return (bx, by, bw, bh) => { const i0 = clamp(Math.floor(bx / cs), 0, cw), i1 = clamp(Math.ceil((bx + bw) / cs), 0, cw), j0 = clamp(Math.floor(by / cs), 0, ch), j1 = clamp(Math.ceil((by + bh) / cs), 0, ch), W = cw + 1; return S[j1 * W + i1] - S[j0 * W + i1] - S[j1 * W + i0] + S[j0 * W + i0]; };
  }
  /* the automated checks (round 2), read by docs/nora2-ai/checks/check_esp3d.mjs through window.__esp3d.checks():
     per plane, the layer order of constructed muscle and the source defects (listed, never changed), and the thickness of trapezius,
     rhomboid and erector spinae where each needle meets bone and over the middle of the T5 transverse process (erector spinae must be at
     least as thick as rhomboid); for the labels now on the stage, leaders that cross and labels that cover another label's anchor, the
     needle tip or the curved corner. */
  function checkReport() {
    const o = { version: ESP3D_VERSION, planes: {}, labels: null };
    for (const pn in B.P) { const P = B.P[pn], C = P.checks; if (!C) continue; const at = [['T5 transverse process, middle', 0]].concat(Object.values(P.paths).map(q => ['needle contact, ' + q.id, +q.tip[0].toFixed(2)]));
      const groups = at.map(([where, u]) => { const g = C.groups(u); return { where, u, trapezius: +g.trapezius.toFixed(2), rhomboid: +g.rhomboid.toFixed(2), erector: +g.erector.toFixed(2), other: +g.other.toFixed(2), src: g.src }; });
      /* round 3: the thickness of rhomboid and erector spinae in every column (anatomy MA1, reported, not a pass mark); the intercostal
         vessels deeper than the nerve in every space (MA3); the posterior mediastinum (CR1) */
      const every = []; for (let u = P.win4.x; u <= P.win4.z + 1e-6; u += 0.5) { const g = C.groups(u); if (g.rhomboid > 0.05 || g.erector > 0.05) every.push([+u.toFixed(1), +g.rhomboid.toFixed(2), +g.erector.toFixed(2)]); }
      const rhT = every.filter(q => q[1] > q[2] + 0.05), nvb = (P.nvb || []).map(it => ({ k: it.k, atlas: it.atlas, n: it.n.map(v => +v.toFixed(2)), a: it.a ? it.a.map(v => +v.toFixed(2)) : null, v: it.v ? it.v.map(v => +v.toFixed(2)) : null, side: !!it.side, deeper: it.side ? [it.a, it.v].every(c => !c || c[1] <= it.n[1] + 0.1 || (it.relOf && it.relOf(c) <= it.rel + 0.05)) : (!it.a || it.a[1] < it.n[1] - 0.2) && (!it.v || it.v[1] < it.n[1] - 0.2) }));
      const med = P.med ? { aorta: P.med.ao, aortaMoved: P.med.aoMoved, aortaNudge: P.med.aoNudge, aortaUnfit: P.med.aoUnfit, azygos: P.med.az, atlas: P.med.atlas, oesophagus: P.med.oe, duct: P.med.td, pvsForward: P.med.pvsForward, retro: P.med.retro, retroU: P.med.retroU, clash: P.med.clash, front: +(P.med.front0 || 0).toFixed(2) } : null;
      o.planes[pn] = { columns: { total: every.length, rhomboidThicker: rhT.length, examples: rhT.filter((q, i) => i % Math.max(1, Math.floor(rhT.length / 6)) === 0).slice(0, 6) }, nvb, nvbSup: P.nvbSup || [], mediastinum: med, layerViolations: C.layerOrder.length, layerList: C.layerOrder.slice(0, 12), constructedUnderDeeperSource: C.layerOrder.filter(q => q.where === 'under').length, sourceDefects: C.sourceOrder.length, sourcePairs: Object.values(C.sourceOrder.reduce((m, q) => { const k = q.upper + '|' + q.lower + '|' + q.kind, r = m[k] || (m[k] = { upper: q.upper, lower: q.lower, kind: q.kind, u0: q.u, u1: q.u, columns: 0 }); r.u0 = Math.min(r.u0, q.u); r.u1 = Math.max(r.u1, q.u); r.columns++; return m; }, {})), groups, esAtLeastRhomboid: groups.every(g => g.erector + 0.05 >= g.rhomboid) }; }
    const G = (B.callGeo || []).filter(g => g.cut), K = B.keyPts || {}, crossings = [], covered = [], inBox = (p, b) => p && p[0] > b[0] + 1 && p[0] < b[0] + b[2] - 1 && p[1] > b[1] + 1 && p[1] < b[1] + b[3] - 1;
    for (let i = 0; i < G.length; i++) { for (let j = i + 1; j < G.length; j++) if (segX(G[i].a, G[i].e, G[j].a, G[j].e)) crossings.push([G[i].id, G[j].id]);
      for (const g of G) if (g !== G[i] && inBox(g.a, G[i].box)) covered.push([G[i].id, 'anchor of ' + g.id]);
      for (const g of G) if (g !== G[i] && Math.hypot(g.a[0] - G[i].a[0], g.a[1] - G[i].a[1]) > 12 && segD(G[i].a, G[i].e, g.a) < 6) covered.push([G[i].id + ' leader', 'anchor of ' + g.id]); for (const k of ['tip', 'corner']) if (inBox(K[k], G[i].box)) covered.push([G[i].id, k]); }
    /* round 3: labels over labels or fixed boxes, leaders through labels, and labels that differ from a fresh build of the same state
       (function MJ-1, quality C1 and M1) */
    const GA = B.callGeo || [], FX = (B.boxes || []).slice(0, B.nFixed || 0), overlaps = [], through = [], stale = [], ovA = (p, q) => Math.max(0, Math.min(p[0] + p[2], q[0] + q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[1] + p[3], q[1] + q[3]) - Math.max(p[1], q[1]));
    for (let i = 0; i < GA.length; i++) { for (let j = i + 1; j < GA.length; j++) { const o2 = ovA(GA[i].box, GA[j].box); if (o2 > 4) overlaps.push([GA[i].id, GA[j].id, Math.round(o2)]); }
      for (const f of FX) { const o2 = ovA(GA[i].box, f); if (o2 > 4) overlaps.push([GA[i].id, 'fixed box ' + f.map(v => Math.round(v)).join(','), Math.round(o2)]); }
      for (let j = 0; j < GA.length; j++) if (j !== i && segBox(GA[i].a, GA[i].e, [GA[j].box[0] + 2, GA[j].box[1] + 2, GA[j].box[2] - 4, GA[j].box[3] - 4])) through.push([GA[i].id, GA[j].id]); }
    if (st.block && B.ready && !B.lag) { const fresh = blockCalls(), shownIds = new Set(); for (const c of calls) { if (!/^(cut|blk):/.test(c.id)) continue; shownIds.add(c.id); if (c.el.style.display === 'none') continue; const f = fresh.find(x => x.id === c.id); if (!f) { stale.push([c.id, 'not in a fresh build']); continue; } const pa = project(c.p), pf = project(point(f.at)); const dd = Math.hypot(pa[0] - pf[0], pa[1] - pf[1]); if (dd > 2) stale.push([c.id, 'anchor ' + Math.round(dd) + ' px from a fresh build']); if (f.text !== c.def.text) stale.push([c.id, 'text differs']); }
      for (const f of fresh) if (!shownIds.has(f.id)) stale.push([f.id, 'missing']); }
    /* the corner label against the tip only where the needle rests at the corner (contact and after); on the flat top the tip is meant to be
       elsewhere, so there the anchor is measured against the projected corner of the path now drawn */
    const cg = GA.find(g => /^blk:corner/.test(g.id)), pth = B.ready ? curPath(curPlane()) : null, atC = pth && A.flat.v < 0.01 && A.adv.v >= pth.L - 0.6,
      cornerTip = cg && K.tip && atC ? Math.round(Math.hypot(cg.a[0] - K.tip[0], cg.a[1] - K.tip[1])) : null, cornerPt = cg && K.corner ? Math.round(Math.hypot(cg.a[0] - K.corner[0], cg.a[1] - K.corner[1])) : null;
    /* round 4 (function MA-1): the step's subject must be on screen; (function MA-2, quality MAJOR-1): the inset never over the strip, card,
       badge, key or compass, and the tip and the tissue 3 mm ahead inside it; (anatomy MA3): no note calls a built structure "not built" */
    const subject = { want: [], missing: [] }; if (st.block && B.ready && !B.lag && st.cut && A.cut.v > 0.97) for (const f of blockCalls()) if (f.subj) { subject.want.push(f.text); const c = calls.find(x => x.id === f.id); if (!c || c.el.style.display === 'none') subject.missing.push(f.text + (c ? ' (' + c._why + ')' : ' (no call)')); }
    const loupe = { on: !!LP.on, blocked: !!LP.blocked, overlap: [], tipIn: null }; { const lo = $('.esp3d-loupe'); if (lo && !lo.hidden && LP.on) { const sr = stage.getBoundingClientRect(), r = lo.getBoundingClientRect(), bx = [r.left - sr.left, r.top - sr.top, r.width, r.height]; loupe.box = bx.map(v => Math.round(v));
      for (const q of ['.esp3d-badge', '.esp3d-card', '.esp3d-phase', '.esp3d-comp', '.esp3d-key']) { const e = $(q); if (!e || e.hidden) continue; const r2 = e.getBoundingClientRect(); if (!r2.width) continue; const o2 = ovA(bx, [r2.left - sr.left, r2.top - sr.top, r2.width, r2.height]); if (o2 > 0) loupe.overlap.push([q.slice(7), Math.round(o2)]); }
      const sz = r.width, half = sz / 2, ppmI = LOUPE_PPM; loupe.tipIn = half - 3 * ppmI > 4; /* the tip is drawn at the centre of the inset: 3 mm ahead of it lies within the frame when the half-width exceeds 3 mm at 12 px per mm */ } }
    const notBuilt = st.block && I ? blockInfoHTML().replace(/<[^>]+>/g, ' ').split(/(?<=[.;])\s+/).filter(x => /not built|left in the background colour/i.test(x) && /mediastin|aorta|azygos|oesophag|thoracic duct|vertebral canal|paravertebral|intercostal/i.test(x)) : [];
    /* round 5 (anatomy MA1): no structure drawn on this cut, or named by a label on it, in a "Not drawn:" list */
    if (st.block && I && st.cut && B.ready) { const P0 = curPlane(), DRAWN = (P0 && P0.long ? ['paravertebral fat', 'superior costotransverse ligament', 'endothoracic fascia', 'intercostal nerve', 'posterior intercostal artery', 'posterior intercostal vein', 'internal intercostal membrane']
        : ['dura', 'CSF', 'cord', 'aorta', 'azygos vein', 'oesophagus', 'thoracic duct', 'mediastinal fat', 'paravertebral fat', 'ligamentum flavum', 'epidural fat', 'interspinous ligament']).concat(calls.filter(c => c.el.style.display !== 'none').map(c => c.def.text.replace(/\s*\(.*\)$/, '').replace(/:.*$/, '')));
      const rx = n => new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
      for (const sn of blockInfoHTML().replace(/<[^>]+>/g, ' ').split(/(?<=\.)\s+/)) { const m = sn.split(/not drawn(?: on this cut)?:/i); if (m.length < 2) continue;
        const items = m.slice(1).join(' ').split(/[,;]|\band\b/).map(x => x.replace(/\b(in front of|crossing|where|beside|behind|from)\b.*$/i, '').trim()).filter(Boolean);
        for (const n of DRAWN) if (n && n.length > 2 && items.some(x => rx(n).test(x))) notBuilt.push(`"${n}" is drawn but listed as not drawn: ${sn.slice(0, 160)}`); } }
    const strip = (() => { const e = $('.esp3d-phase'); if (!e || e.hidden) return null; let lines = 0; for (const ch of e.children) { if (ch.tagName === 'BUTTON') continue; const lh = parseFloat(getComputedStyle(ch).lineHeight) || 16; lines += Math.max(1, Math.round(ch.offsetHeight / lh)); } return { narrow: stage.clientWidth < 560, collapsed: !B.phaseMore, lines, h: e.offsetHeight }; })();
    /* round 5 (anatomy CR1): where each structure label on the cut points, and the card a click there should open, for the click test */
    const anchors = GA.filter(g => g.cut && /^(cut:|blk:er)/.test(g.id)).map(g => { const c = calls.find(x => x.id === g.id); if (!c) return null; const pk = c.def.pick, it = pk ? (byId[pk] || byId[pk + '_r'] || find(pk)[0]) : null;
      return { id: g.id, key: c.def.key || 'er', text: c.def.text, want: it ? it.id : null, wantName: it ? ((it.info && it.info.name) || it.name) : null, a: g.a.map(v => +v.toFixed(1)) }; }).filter(Boolean);
    o.labels = { shown: G.length, crossings, covered, overlaps, through, stale, cornerTip, cornerPt, subject, loupe, notBuilt, strip, anchors, state: { plane: st.plane, shown: B.shown, path: B.ready ? curPath(curPlane()).id : null, cut: !!st.cut, needle: st.needle, view: B.view, tour: tour.active ? tour.index : -1, w: stage.clientWidth } }; return o;
  }
  function placeCut(list, w, h, fixed) {
    const out = new Map(); if (!list.length || !B.P[B.cutPlane]) return out; const K = cutKeyPoints(); B.keyPts = K; const cost = costMap(w, h, list, K), k0 = clamp(w / 900, 0.45, 1);
    /* round 4 (function MA-1): the corner and pleura warning first, then the step's subject (never left out), then the T5 process, the flat
       top, the fluid and the nerves; the context labels (fat, skin after its step, scapula, rib, canal, T4 and T6) last */
    const rank = c => { const d = c.def; return /^blk:(corner|warn)/.test(d.id) ? 0 : d.subj ? 1 : /tp5/.test(d.id) ? 1.5 : /^blk:flat/.test(d.id) ? 2 : /^blk:(la|vr|dr|er)/.test(d.id) ? 3 : ['fat', 'skin', 'scapula', 'rib', 'canal', 'tp4', 'tp6'].includes(d.key) ? 7 : 5; },
      must = c => rank(c) <= 1, order = list.slice().sort((p, q) => rank(p) - rank(q));
    /* round 4 (function mn-1): the last place is kept only while the view turns within one state, so the same state gives the same labels
       whatever the route to it */
    { const sk = [st.plane, st.dir, st.needle, !!st.cut, !!st.nerves, st.card || '', tour.active ? tour.index : -1].join('|'); if (B.bpKey !== sk) { B.bpKey = sk; for (const c of list) c._bp = null; } }
    const pos = new Map(), ov = (b, x, y, cw, ch) => Math.max(0, Math.min(x + cw + 4, b[0] + b[2] + 4) - Math.max(x - 4, b[0])) * Math.max(0, Math.min(y + ch + 3, b[1] + b[3] + 3) - Math.max(y - 3, b[1]));
    const score = (c, x, y) => { const a = c._a, cw = c.w, ch = c.h, d = c.def, e = leadEnd(a, x, y, cw, ch), L = Math.hypot(e[0] - a[0], e[1] - a[1]); let t = cost(x, y, cw, ch);
      for (const b of fixed) { const o = ov(b, x, y, cw, ch); if (o > 0) t += 2500 + o * 0.6; } const me = [x, y, cw, ch], /* round 3: never over a fixed box (badge, key, compass, strip, card, inset) */ inMe = q => q && q[0] > x - 3 && q[0] < x + cw + 3 && q[1] > y - 3 && q[1] < y + ch + 3;
      for (const o of list) if (o !== c && inMe(o._a)) t += 2500; if (inMe(K.tip) || inMe(K.corner)) t += 2500; /* never over another label's anchor, the tip or the corner */
      if (inMe(a)) t += 2500; /* round 4 (quality minor 1): nor over its own anchor (the T5 box over the T5 process on a phone) */
      for (const o of list) if (o !== c && Math.hypot(o._a[0] - a[0], o._a[1] - a[1]) > 12 && segD(a, e, o._a) < 9) t += 400; /* nor a leader through another label's anchor */
      for (const [o, p] of pos) { if (o === c) continue; const ol = ov(p.box, x, y, cw, ch); if (ol > 0) t += 2500 + ol * 0.6; /* round 3 (quality M1): never a label over a label */ if (segX(a, e, o._a, p.e)) t += 2500; if (segBox(o._a, p.e, me)) t += 1500; if (segBox(a, e, p.box)) t += 1500; /* nor a leader through a label (quality minor 6) */ }
      if (K.entry && K.tip && segX(a, e, K.entry, K.tip)) t += 400; t += 0.05 * Math.max(0, L - 80);
      const dx0 = d.dx == null ? 60 : d.dx * k0, dy0 = (d.dy || 0) * k0, x0 = a[0] + dx0 - (dx0 < 0 ? cw : 0), y0 = a[1] + dy0 - ch / 2; t += 0.3 * Math.hypot(x - x0, y - y0) + ((x + cw / 2 < a[0]) !== (dx0 < 0) ? 150 : 0);
      if (c._bp && Math.abs(x - a[0] - c._bp[0]) < 6 && Math.abs(y - a[1] - c._bp[1]) < 6) t -= 25; return t; };
    const cands = c => { const a = c._a, cw = c.w, ch = c.h, d = c.def, o = [], add = (x, y) => o.push([clamp(x, 4, w - cw - 4), clamp(y, 4, h - ch - 4)]);
      const dx0 = d.dx == null ? 60 : d.dx * k0; add(a[0] + dx0 - (dx0 < 0 ? cw : 0), a[1] + (d.dy || 0) * k0 - ch / 2); if (c._bp) add(a[0] + c._bp[0], a[1] + c._bp[1]);
      for (const sg of [1, -1]) for (const gx of [18, 45, 80, 125, 180, 245, 320, 410]) for (let gy = -200; gy <= 200; gy += 20) add(sg > 0 ? a[0] + gx : a[0] - gx - cw, a[1] + gy - ch / 2);
      for (let gy = -240; gy <= 240; gy += 24) { add(4, a[1] + gy - ch / 2); add(w - cw - 4, a[1] + gy - ch / 2); } return o; };
    const put = c => { let best = null, bs = 1e18; for (const [x, y] of cands(c)) { const sc = score(c, x, y); if (sc < bs) { bs = sc; best = [x, y]; } } pos.set(c, { box: [best[0], best[1], c.w, c.h], e: leadEnd(c._a, best[0], best[1], c.w, c.h), s: bs }); };
    for (const c of order) put(c); for (let pass = 0; pass < 3; pass++) { let moved = false; for (const c of order) { const old = pos.get(c).box; pos.delete(c); put(c); const nb = pos.get(c).box; if (Math.abs(nb[0] - old[0]) + Math.abs(nb[1] - old[1]) > 1) moved = true; } if (!moved) break; }
    /* round 3 (quality M1 and minor 6, function re-check): the hard rules. Where the stage is too crowded for every label to keep clear of
       the fixed boxes, the other labels, the anchors, the tip, the corner and the other leaders, the least important label in the clash is
       left out and the rest are placed again; a label is never drawn over another */
    const ovR = (p, q) => Math.max(0, Math.min(p[0] + p[2], q[0] + q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[1] + p[3], q[1] + q[3]) - Math.max(p[1], q[1])),
      inB = (z, b) => z && z[0] > b[0] - 1 && z[0] < b[0] + b[2] + 1 && z[1] > b[1] - 1 && z[1] < b[1] + b[3] + 1, sh = b => [b[0] + 1, b[1] + 1, b[2] - 2, b[3] - 2];
    const clash = () => { const L2 = order.filter(c => pos.has(c));
      for (const c of L2) { const p = pos.get(c); for (const f of fixed) if (ovR(p.box, f) > 1) return [c]; if (inB(K.tip, p.box) || inB(K.corner, p.box)) return [c]; }
      for (let i = 0; i < L2.length; i++) for (let j = i + 1; j < L2.length; j++) { const c = L2[i], o = L2[j], p = pos.get(c), q = pos.get(o);
        if (ovR(p.box, q.box) > 1 || segX(c._a, p.e, o._a, q.e) || segBox(c._a, p.e, sh(q.box)) || segBox(o._a, q.e, sh(p.box)) || inB(c._a, q.box) || inB(o._a, p.box)
          || (Math.hypot(c._a[0] - o._a[0], c._a[1] - o._a[1]) > 12 && (segD(c._a, p.e, o._a) < 7 || segD(o._a, q.e, c._a) < 7))) return [c, o]; }
      return null; };
    /* in a clash the lowest-ranked label is left out; a must-keep is never left out: when one cannot find a clear place, the lowest-ranked of
       the others gives way instead, so that it has more room */
    const victim = bad => { const cand = bad.filter(c => !must(c)); if (cand.length) return cand.reduce((x, y) => rank(y) >= rank(x) ? y : x);
      const others = order.filter(c => pos.has(c) && !must(c)); if (!others.length) return null; const a0 = bad[0]._a;
      return others.reduce((x, y) => rank(y) > rank(x) || (rank(y) === rank(x) && Math.hypot(y._a[0] - a0[0], y._a[1] - a0[1]) < Math.hypot(x._a[0] - a0[0], x._a[1] - a0[1])) ? y : x); };
    const dropped = new Set(); for (let k = 0; k < 14; k++) { const bad = clash(); if (!bad) break; const v = victim(bad); if (!v) break; pos.delete(v); dropped.add(v); for (const c of order) if (!dropped.has(c)) { pos.delete(c); put(c); } }
    for (const [c, p] of pos) { out.set(c, [p.box[0], p.box[1]]); c._bp = [p.box[0] - c._a[0], p.box[1] - c._a[1]]; } out.dropped = dropped; return out;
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
  function cardLift() { return !!(st.block && st.card && stage.clientWidth < 560); }
  function viewPose(id) {
    const v = VIEWS.find(x => x.id === id) || VIEWS[0], b = boxFor(v), dir = m2w(v.dir).normalize(), t = m2w([(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2]);
    if (v.id === 'group' && G.camera.target) t.copy(m2w(G.camera.target));
    const up0 = new V3(0, 1, 0), right = new V3().crossVectors(up0, dir).normalize(), up = new V3().crossVectors(dir, right), tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), th = tv * camera.aspect; let d = 0;
    for (const x of [b[0][0], b[1][0]]) for (const y of [b[0][1], b[1][1]]) for (const z of [b[0][2], b[1][2]]) { const o = m2w([x, y, z]).sub(t); d = Math.max(d, Math.abs(o.dot(right)) / th + o.dot(dir), Math.abs(o.dot(up)) / tv + o.dot(dir)); }
    /* round 5 (quality MAJOR-B): on a phone the tour card covers the lower part of the stage, so while it shows the block view is raised
       (by about an eighth of the stage height) to keep the needle tip and both rami above it */
    if (v.block && cardLift()) t.addScaledVector(up, -0.25 * d * 1.07 * tv);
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
  function layoutClass() { const w = el.clientWidth; el.classList.toggle('wide', w >= 940); el.classList.toggle('narrow', w < 600); placeBlockSec(); }
  /* round 2 (function check M1): unless the side panel stands beside the stage, the block controls (plane, cut, direction, the Needle bar,
     Step back, Play, Step on) sit directly under the stage, so a press never scrolls the picture away; the notes come after them */
  function placeLeg() { const lg = $('.esp3d-leg'), ck = $('.esp3d-cutkey'), src = $('.esp3d-src'); if (!lg) return; if (st.block && ck) { if (lg.parentNode !== ck) ck.appendChild(lg); } else if (src && lg.nextElementSibling !== src) src.before(lg); }
  function placeBlockSec() { const s = $('.esp3d-sec[data-sec=block]'); if (!s) return; if (el.classList.contains('wide')) { if (s.parentNode !== side) side.insertBefore(s, side.firstChild); return; }
    const before = tour.active ? $('.esp3d-tour') || stage : stage; if (s.previousElementSibling !== before) before.after(s); } /* in the tour, Back, Play and Next stay right under the stage */
  /* and if the stage is still mostly out of sight when one is pressed, it is brought back into view (the engine draws nothing off-screen) */
  /* the site's own fixed or sticky bars (header at the top, tab bar at the bottom on a phone) */
  const fixedAt = y => { for (let e of document.elementsFromPoint((window.innerWidth || 400) / 2, y)) for (; e && e !== document.body && e !== document.documentElement; e = e.parentElement) { if (el.contains(e)) break; const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return e.getBoundingClientRect(); } return null; };
  /* round 3 (function mn-6): measured again once the step's caption and card have laid out, so the dots row ends above the tab bar */
  /* round 3 (function mn-6): the site's tab bar floats a few pixels above the foot of the screen, so it is looked for up to 64 px up */
  const showStage2 = () => { showStage(); clearTimeout(B.ssT); B.ssT = setTimeout(showStage, 650); };
  function showStage() { const r = stage.getBoundingClientRect(), vh = window.innerHeight || 800;
    /* round 2 (function m1): on a phone in the tour, the stage sits under the site header and the tour buttons above the tab bar */
    if (el.classList.contains('narrow') && tour.active) { const hb = fixedAt(2) || fixedAt(24), nb = [2, 16, 32, 48, 64].map(k => fixedAt(vh - k)).find(Boolean), top = hb && hb.bottom < vh * 0.4 ? hb.bottom : 0, bot = nb && nb.top > vh * 0.6 ? nb.top : vh, rb = Math.max(r.bottom, ...['.esp3d-tour-row', '.esp3d-dots', '.esp3d-count'].map(q => { const e = $(q); return e && !e.hidden ? e.getBoundingClientRect().bottom : 0; }));
      /* round 3 (mn-6): when stage, caption and row do not all fit, up to 8% of the stage may pass under the header so the row stays clear */
      const al = 0.08 * r.height, lo = r.top - top - 4; let dy = r.top < top - al - 1 || r.top > bot - 120 || (r.top < top - 1 && rb - lo <= bot - 4) ? lo : 0; if (rb - dy > bot - 4) dy = Math.min(rb - bot + 8, lo + al); if (Math.abs(dy) > 2) window.scrollBy({ top: dy, behavior: 'smooth' }); return; }
    if (r.top < -0.3 * r.height || r.bottom > vh + 0.3 * r.height) stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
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
    renderer.render(scene, camera); outlinePass(); if (B.ready) loupePass(); frameCount++;
    /* round 5 (anatomy MA1 = quality MAJOR-A): the Block note is built again once the new plane's section is ready, so it never describes
       the plane just left */
    if (st.block && !st.select) { const ik = [st.plane, B.cutPlane, !!B.lag, !!B.ready, !!st.cut, A.cut.v > 0.97, st.needle, !!st.nerves, st.dir].join('|'); if (ik !== B.infoKey) { B.infoKey = ik; showInfo(null); } } else B.infoKey = '';
    if (idDirty) { if (idTimer) { clearTimeout(idTimer); timers.delete(idTimer); } idTimer = later(() => { idTimer = 0; if (tw || camAnim) { idDirty = true; invalidate(); return; } idPass(); invalidate(); }, 110); }
    if (busy || dirty) invalidate(); else if (!idDirty && !idTimer && !pending) { const ws = waiters.splice(0); for (const w of ws) w(); }
  }
  function settled() { return new Promise(res => { waiters.push(res); invalidate(); }); }
  /* compile the see-through variant of the fibre shader once, so the first peel does not stutter */
  function prewarm() {
    const it = items.find(x => x.kind === 'muscle' && x.mesh); if (!it) return; const m = it.mat.clone(); m.onBeforeCompile = it.mat.onBeforeCompile; m.customProgramCacheKey = it.mat.customProgramCacheKey; m.defines = it.mat.defines; m.transparent = true; m.opacity = 0.5;
    const d = new THREE.Mesh(it.mesh.geometry, m); d.scale.setScalar(1e-4); d.frustumCulled = false; scene.add(d); try { renderer.compile(scene, camera); } catch (e) { /* not fatal */ } scene.remove(d); prewarm.keep = m; /* not disposed (round 2, m7): disposing at once deleted programs whose status was still to be read (12 GL_INVALID_VALUE warnings) */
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
    const cand = items.filter(it => it.mesh && it.mesh.visible && it.cur.a > 0.5 && (it.kind !== 'skin' || (st.mode === 'layers' && st.layer === 0 && st.skin === 'auto'))).map(it => it.mesh), all = ray.intersectObjects(cand.concat(sec), false);
    /* round 5 (anatomy CR1): the section sheets lie inside the band the cut removes (they sit up to 0.8 mm behind the plane), so they are
       never dropped as removed. A sheet hit counts only where the sheet is drawn (not faded out); a base fill that is no structure (the
       grey beyond the window, the guard fill) opens no card, and stops the click falling through to the meshes behind the section. */
    const meshH = all.filter(h => !h.object.userData.own && !blockRemoved(h.point)), secH = all.filter(h => h.object.userData.own && !h.object.userData.base && secAlpha(h) > 0.5), baseH = all.filter(h => h.object.userData.base);
    const nearer = (x, y) => x && (!y || x.distance <= y.distance + 0.5);
    if (nearer(secH[0], meshH[0])) { const h = secH[0], id = h.object.userData.own[h.faceIndex]; select(id === 'skin' ? 'skin_r' : id, root.worldToLocal(h.point.clone())); return; }
    if (nearer(baseH[0], meshH[0])) { select(null); return; }
    const hits = meshH; if (!hits.length) { select(null); return; }
    const solid = hits.find(h => h.object.userData.item && h.object.userData.item.cur.g < 0.5), best = solid || hits.find(h => h.object.userData.item), it = best && best.object.userData.item; if (!it) { select(null); return; }
    select(it.id, root.worldToLocal(best.point.clone()));
  }

  /* ---------- information panel ---------- */
  const srcOf = k => (I.sources || []).find(s => s.key === k);
  const citeHTML = keys => { const a = (keys || []).filter(Boolean); if (!a.length) return ''; let pm = false; const h = a.map(k => { const s = srcOf(k); if (s && s.doi) { pm = true; return `<a href="https://doi.org/${esc(s.doi)}" rel="noopener" target="_blank" title="${esc(s.text)}">${esc(k)}</a>`; } return `<span title="${esc(s ? s.text : '')}">${esc(k)}</span>`; }).join('; '); return `<p class="esp3d-cite">Sources: ${h}.${pm ? ' According to PubMed for the journal papers; DOI links open the paper.' : ''}</p>`; };
  function showInfo(sel) {
    if (sel && sel.group === 'erector') { const L = I.layers || {}; info.innerHTML = `<p class="esp3d-kind">Muscle group · layer 4</p><h3><i class="dot" style="background:${COLS.longissimus.strong}"></i>Erector spinae muscle group ${tagHTML(['check'])}</h3><p>${esc(L['4'] || '')}</p><p>${esc(I.captions.columns)}</p><p class="esp3d-cite">The lower part is drawn as muscle down to the sacrum and iliac crest. Fibre lines are illustrative.</p>${citeHTML(['Kot 2019', 'Gray\'s Anatomy'])}`; return; }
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
    const notes = []; if (it.kind === 'muscle') notes.push('Fibre lines are illustrative: they follow the relief of the muscle, not measured fascicles.'); if (rv) notes.push(rv.note); if (i.ta_note) notes.push(i.ta_note); if (!it.info && s.what_it_is) notes.push(s.what_it_is); if (it.atlas) notes.push('Context only, from the site atlas (BodyParts3D, simplified).'); if (it.kind === 'pleura') notes.push('This is the lung surface, not the parietal pleura.');
    try { const Pc = st.block && st.cut && B.ready ? curPlane() : null; if (Pc && Pc.con && (Pc.con.area[it.id] || 0) > 1) notes.push('On this cut face part of its depth is constructed from published anatomy: the same colour beyond the thin pale line. The rule and sources are in the block notes (select an empty part of the stage to show them).'); } catch (e) { /* block mode not built yet */ }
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
      + `<h4>Constructed from published anatomy</h4><ul>${U.filter(u => u.grade === 'constructed from published anatomy').map(u => `<li><b>${esc(u.name)}</b></li>`).join('')}</ul>`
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
    /* where erector spinae is the outer layer on show (or the group, or the columns), the key says that its meshes are thin as sourced */
    const esOut = !st.block && (st.mode !== 'layers' || st.layer === 4 || cols.length), thin = esOut ? '' : '';
    const key = $('.esp3d-key'); key.hidden = !cols.length && !thin; key.innerHTML = cols.length ? '<b>' + (st.mode === 'group' ? 'Erector spinae, patient\'s right' : 'Erector spinae: three columns') + '</b>' + cols.map(c => `<span><i style="background:${strong(c) ? COLS[c].strong : COLS[c].soft}"></i>${COLS[c].label} <em>${COLS[c].where}</em></span>`).join('') + (st.mode === 'group' ? `<span><i style="background:#A9534A"></i>Multifidus <em>left side, deeper</em></span>` : '') + thin : thin ? '<b>Erector spinae</b>' + thin : '';
    const leg = [['Bone', C.bone], ['Disc and costal cartilage', C.disc], ['Muscle, fibre lines illustrative', '#B4574C']]; if (lay && st.layer < 6) leg.push(['Skin (ghost)', C.skin]); if (st.lung) leg.push(['Lung surface', C.lung]); if (st.ligaments) leg.push(['Ligament sheets', C.lig]);
    placeLeg(); $('.esp3d-leg').innerHTML = leg.map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('') + (st.mode === 'group' ? '<span style="color:#9DB8FF"><i class="dash"></i>Drawn aids: arc, level mark, leader lines</span>' : '');
    syncBlockUI();
  }
  const setSide = s => setState({ mode: 'layers', side: s === 'both' ? 'both' : 'right' }, { user: true });
  const setLabels = on => setState({ names: !!on }, { user: true });
  const setColumns = on => setState({ columns: !!on }, { user: true });

  /* ---------- guided tour ---------- */
  function buildTourUI() {
    const d = $('.esp3d-dots'); d.innerHTML = tour.steps.map((s, i) => `<button type="button" data-step="${i}" class="${s.pending ? 'pend' : ''}" aria-label="Step ${i + 1} of ${tour.steps.length}: ${esc(s.caption)}${s.pending ? ' (block mode, pending)' : ''}"></button>`).join('');
    d.querySelectorAll('button').forEach(b => b.onclick = () => { setTourStep(+b.dataset.step); showStage2(); }); /* round 3 (function mn-6): the dots keep the stage and row in view too */
    $('[data-tour=back]').onclick = () => { setTourStep(Math.max(0, tour.index - 1)); showStage2(); }; $('[data-tour=next]').onclick = () => { setTourStep(tour.index < 0 ? 0 : Math.min(tour.steps.length - 1, tour.index + 1)); showStage2(); };
    $('[data-tour=play]').onclick = () => { play(!tour.playing); showStage2(); }; $('[data-tour=exit]').onclick = () => { leaveTour(); applyTargets(false); syncUI(); showInfo(st.select ? byId[st.select] : null); }; syncTour();
  }
  function syncTour() {
    placeBlockSec();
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
    /* round 2 (function check m4, m5): each beat waits until the camera and every movement have settled, then a reading pause; Play moves
       on only when the caption and any card have had about 280 ms a word since the step began */
    if (!all) { let k = 0; const t0 = performance.now(), words = () => ((s.caption || '') + ' ' + (st.card ? ($('.esp3d-card') || {}).textContent || '' : '') + ' ' + (B.phaseEl && !B.phaseEl.hidden ? B.phaseEl.textContent : '')).split(/\s+/).filter(Boolean).length;
      const quiet = () => !camAnim && !tw && !B.lag && Object.keys(A).every(q => A[q].v === A[q].to);
      const after = (fn, ms) => { const go = () => { if (tour.index !== i || !tour.active) return; if (!quiet()) { tour.timer = later(go, 120); return; } tour.timer = later(fn, ms); }; tour.timer = later(go, 80); };
      const stripW = () => B.phaseEl && !B.phaseEl.hidden ? B.phaseEl.textContent.split(/\s+/).filter(Boolean).length : 0, beatMs = (base2, extra = 0) => { const w = stripW(); return w ? Math.max(2800, (w + extra) * 280 + 900) : base2; }; /* round 3 (function mn-8): a beat with the needle strip lasts max(2.8 s, 280 ms a word + 0.9 s) */
      const nextBeat = () => { if (tour.index !== i || !tour.active) return; k++; if (k <= beats.length) { Object.assign(st, state(k)); tour.beat = k; applyTargets(false); syncUI(); after(nextBeat, beatMs(Math.max(1100, (def.beatMs || 900) * 0.6))); } else if (tour.playing) after(() => { const j = i + 1; if (j >= tour.steps.length || tour.steps[j].pending) { play(false); return; } setTourStep(j); }, Math.max(def.hold || 3200, words() * 280 - (performance.now() - t0))); };
      after(nextBeat, beats.length ? beatMs(Math.max(1100, (def.firstMs || 1000) * 0.6), (s.caption || '').split(/\s+/).filter(Boolean).length) : 0); }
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
     meshes (cuts.json), each drawn with its real cut outline, which is thin in the source meshes; the muscle depth around those
     outlines, between the fat and the bone, is constructed from published anatomy (see CONSTRUCTED below) and keyed so on screen.
     Subcutaneous fat is a drawn fill between the skin and the first muscle (layer 1) under it; what the model leaves empty deep to
     the bone is constructed from published anatomy too (DEEP, below), so no hatched space is left in either window.
     The long-axis cut is a window in the back (the height of the section in cuts.json); the short-axis cut takes away
     everything above the plane. Both are done with clipping planes shared by every anatomy material (CLIP).
     ==================================================================================================================== */
  const noAnim = !DUR, A = {}, B = { ready: false, loading: null, P: {}, grp: null, view: null, prev: null, cutPlane: 'long', dirty: true, playing: false, timer: 0, phase: 'idle', pathId: '', clipOn: false, fillOn: false, reopen: false, labs: {}, open: 0, laSig: '', words: [], keepView: false };
  for (const [k, ms] of [['plane', 420], ['axis', 950], ['probe', 520], ['cut', 2000], ['adv', 40], ['flat', 520], ['inj', 1500], ['spr', 2600], ['nerve', 500], ['warn', 500]]) A[k] = { v: 0, to: 0, ms };
  A.adv.v = A.adv.to = -14;
  const _X = new V3(), _Y = new V3(), _Z = new V3(), _T = new V3(), _O = new V3(), _lp = new V3(), _m4 = new THREE.Matrix4(), ZERO = { value: 0 }, FILL = {};
  const MRED = { 1: '#A53E37', 2: '#96332F', 3: '#A2423B', 4: '#8B2B2B', 5: '#983638' };
  /* the plane the block is drawn in. Round 2 (function check M3): when the plane or the needle's direction changes, the old one stays on
     screen until the reset is done, in order: fluid and nerves out, then the needle, then the cut closes; only then the camera, then the
     probe turns, then the new cut opens and the new needle goes in. B.shown lags st.plane (and B.dirShown st.dir) until then. */
  const wantPlane = () => st.plane === 'short' ? 'short' : st.plane === 'long' ? 'long' : B.shown || 'long', wantDir = () => st.dir === 'cranial-to-caudal' ? 'cranial-to-caudal' : 'caudal-to-cranial';
  const wantKey = () => wantPlane() === 'long' ? 'long:' + wantDir() : 'short', shownKey = () => B.shown === 'long' ? 'long:' + B.dirShown : B.shown, curPlane = () => B.P[B.shown || wantPlane()];
  const curPath = P => P.long ? P.paths[(B.dirShown || wantDir()) === 'cranial-to-caudal' ? 'cranial_to_caudal' : 'caudal_to_cranial'] : P.paths.lateral_to_medial;
  const ph0 = () => st.block && PHASE[st.needle] ? st.needle : 'idle', resetDone = (cut = true) => A.inj.v < 0.002 && A.spr.v < 0.002 && A.nerve.v < 0.002 && A.warn.v < 0.002 && A.flat.v < 0.002 && A.adv.v <= -13.9 && (!cut || A.cut.v === 0);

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
    /* the section window (plane mm). Version 2 (11 Dec 2026): cropped to what is constructed, so no hatch is left inside it. Long axis:
       T2/T3 to T9 (cranial to that the cut runs into the root of the neck and the lung apex), down to 38 mm in front of the transverse
       processes (the pleura and a margin of lung); short axis: from beyond the medial border of the scapula to the left of the spine, the
       same depth (the mediastinum in front of the vertebral body is left out). Beyond it: the stage colour (long) or a plain slate (short).
       Round 2 (11 Dec 2026, quality check M1): the window no longer crops across the lung. Both cuts run as deep as the source data
       (80 mm in front of the origin), the lung whole, fading to the stage colour only over the last 12 mm where the data end. Long axis:
       cranially it stops at T3, at the root of the neck. Short axis: from beyond the right scapula to beyond the left lung; only the
       mediastinum in front of the vertebral body and between the lungs is left out (P.mask4), fading to the stage colour; no slate.
       Round 3 (anatomy CR1, quality M3): the posterior mediastinum is drawn, constructed from published anatomy (see the deep pass), and
       P.mask4 now fades the whole width of the short cut from 60 to 70 mm in front of the origin, just in front of the oesophagus.
       Round 4 (quality minor 2): only between the lungs (u 3 to 74 with a 10 mm ramp); the lungs run on to the end of the data. */
    const win = long ? [-130, -80, 56, 90] : [-112, -80, 150, 90];
    const P = { id: pn, long, D, O, U, V: Vv, N, to3, uA: { value: 0 }, uWarn: { value: 0 }, uWarnA: { value: 0 }, uNerve: { value: 0 }, uFlat: { value: 0 }, uLines: { value: 0 }, win4: new THREE.Vector4(...win), fade4: new THREE.Vector4(...(long ? [0, 12, 9, 0] : [18, 12, 10, 0])), /* round 3 (quality minor 4): the long cut fades over its last 9 mm cranially */ mask4: new THREE.Vector4(...(long ? [0, 0, 0, 0] : [3, 74, -60, 10])), /* round 4 (quality minor 2): the fade only between the lungs (their medial edges at u 13 to 15 and 61 to 68 from 40 to 80 mm deep), so each lung runs on to where its data end instead of a dark field */
      sec: new THREE.Group(), lines: new THREE.Group(), st: {}, paths: {}, pick: [], lifts: [], nerveAt: {} };
    const W = D.window || {}, wu = W.u || [-1e9, 1e9], wv = W.v || [-1e9, 1e9], nr = (a, b) => Math.abs(a - b) < 0.03;
    const onWin = (a, b) => (nr(a[0], wu[0]) && nr(b[0], wu[0])) || (nr(a[0], wu[1]) && nr(b[0], wu[1])) || (nr(a[1], wv[0]) && nr(b[1], wv[0])) || (nr(a[1], wv[1]) && nr(b[1], wv[1]));
    const ST = D.structures.map(s => ({ s, polys: (s.polygons || []).filter(p => !(p.flags || []).includes('sliver')).map(p => ({ P: ringOf(p.outer), holes: p.holes || [], area: Math.abs(p.area) })) }));
    for (const x of ST) P.st[x.s.id] = x; const rings = f => ST.filter(x => f(x.s)).flatMap(x => x.polys.map(p => p.P)), sgn = R => Math.sign(areaOf(R)) || 1;
    const musc = rings(s => s.kind === 'muscle'), top = (R, u, dflt) => { const sp = spansAt(R, u); return sp.length ? Math.max(...sp.map(q => q[1])) : dflt; };
    P.muscTop = u => top(musc, u, -1e3);
    /* the endpoint corners of the needle paths: no pale outline or fascial line is drawn within 3 mm of one (round 2) */
    const perim = R => R.reduce((t, q, j) => t + Math.hypot(R[(j + 1) % R.length][0] - q[0], R[(j + 1) % R.length][1] - q[1]), 0), CORN = (D.needle_paths || []).map(np => (((D.t5_process || {}).corners || []).find(c => c.id === np.endpoint_landmark) || { p: np.contact }).p).filter(Boolean);
    const nearCorner = q => CORN.some(c => Math.hypot(q[0] - c[0], q[1] - c[1]) < 3);
    const mat = (kind, extra) => new THREE.ShaderMaterial({ uniforms: Object.assign({ uKind: { value: kind }, uA: P.uA, uWarn: ZERO, uWin: { value: P.win4 }, uFade: { value: P.fade4 }, uMask: { value: P.mask4 } }, extra || {}), vertexShader: SEC_VS, fragmentShader: SEC_FS, transparent: true, side: THREE.DoubleSide });
    let order = 0; const lay = (S, kind, extra, pickable) => { const k = order++; if (!S.idx.length) return null; const m = sheetMesh(S, to3, -0.8 + 0.04 * k, mat(kind, extra)); m.renderOrder = 10 + k; if (pickable) P.pick.push(m); else m.raycast = () => {}; P.sec.add(m); return m; };
    /* short axis: the rest of the body outline at this height as a plain fill, so that nothing beside the drawn part looks hollow */
    /* behind the drawn part: the colour of the stage, so that where the section stops the eye does not fall into the hollow model */
    const BG = rgb('#0B1020'), OUTSIDE = rgb(OUTSIDE_HEX), noFade = { uWin: { value: new THREE.Vector4(-1e4, -1e4, 1e4, 1e4) }, uFade: { value: new THREE.Vector4(0, 0, 0, 0) }, uMask: { value: new THREE.Vector4(0, 0, 0, 0) } };
    /* the outline is resampled every 0.5 mm so that, where the needle dimples the skin, these fills dent with it (NEEDLE INDENTATION) */
    const dens = R => { const o = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5)); for (let j = 0; j < k; j++) o.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]); } return o; };
    if (D.body_outline_full) { const S0 = mkSheet(); for (const p of D.body_outline_full.polygons || []) { const R = dens(ringOf(p.outer)); addPoly(S0, R, p.holes, OUTSIDE, 1, null); } const m0 = lay(S0, 6, noFade, true); if (m0) m0.userData.base = true; } /* beyond the section window (round 2: no slate inside the window, which now runs to the end of the data; round 4, quality minor 2: beyond it a muted plain grey, named in the key "outside the section: not drawn", so zoomed out the body does not read as hollow) */
    else { const S0 = mkSheet(); addPoly(S0, ringOf([[win[0], -215], [win[2], -215], [win[2], win[1] + 18], [win[0], win[1] + 18]]), [], BG, 1, null); const m0 = lay(S0, 6, { uWin: { value: new THREE.Vector4(win[0], -215, win[2], 90) }, uFade: { value: new THREE.Vector4(0, 70, 0, 0) }, uMask: { value: new THREE.Vector4(0, 0, 0, 0) } }, true); if (m0) m0.userData.base = true; } /* round 5: no longer tagged 'skin', so a click there opens no card */
    /* first the whole body outline in the plane as the "no mesh, not constructed" hatch (kind 7): every structure, and the muscle
       constructed from published anatomy, is drawn over it, so the hatch could show only where neither lies; since the deep tissue is
       constructed (11 Dec 2026) it is covered everywhere in the window and stays only as a guard. A click on it selects nothing. */
    const sk = P.st.skin, skR = sk.polys.map(p => p.P), nm = mkSheet(), fat = mkSheet(), skn = mkSheet();
    for (const p of sk.polys) addBand(skn, p.P, true, 0, 2.2 * sgn(p.P), [1, 1, 1], 0, 1, 'skin', false, onWin);
    { let prev = null; for (let u = win[0]; u <= win[2] + 1e-6; u += 0.5) { const cur = spansAt(skR, u).map(q => [Math.max(q[0], win[1] - 1), q[1] - 2.5]).filter(q => q[1] > q[0]).map(q => { const b0 = nm.uv.length / 2; nm.uv.push(u, q[0], u, q[1]); for (let k = 0; k < 2; k++) { nm.col.push(1, 1, 1); nm.par.push(0); nm.lift.push(0); } return b0; });
        if (prev && prev.length === cur.length) for (let j = 0; j < cur.length; j++) { const a = prev[j], b = cur[j]; nm.idx.push(a, a + 1, b, a + 1, b + 1, b); nm.own.push(null, null); } prev = cur; } }
    { const f = P.fade4; lay(nm, 7, { uWin: { value: new THREE.Vector4(win[0] + f.x, win[1] + f.y, win[2] - f.z, 90) }, uFade: { value: new THREE.Vector4(0.3, 0.3, 0.3, 0) } }, true); } /* the guard stops short of the skin and of the fading edge of the window */
    /* subcutaneous fat (kind 0): a drawn fill from under the skin down to the first muscle of layer 1 (trapezius, latissimus dorsi).
       The model has no fat mesh, so this too is a fill, and its label says so. Where the first structure under the skin is not a
       layer-1 muscle (beyond the lateral edge of trapezius, where the next mesh is the scapula) the fill keeps the depth it has at the
       nearest places where it does reach one: it never runs down to a deep structure (the rest of that depth is muscle, constructed). */
    { const others = ST.filter(x => x.s.id !== 'skin'), FD = 0.5, u0 = win[0], n = Math.round((win[2] - win[0]) / FD) + 1, sTop = new Float32Array(n), fl = new Float32Array(n), ok = new Uint8Array(n), has = new Uint8Array(n);
      for (let i = 0; i < n; i++) { const u = u0 + i * FD; sTop[i] = top(skR, u, -1e3); if (sTop[i] < -900) continue; has[i] = 1; let bv = -1e3, bl = 0;
        for (const x of others) for (const p of x.polys) for (const q of spansAt([p.P], u)) if (q[1] > bv) { bv = q[1]; bl = x.s.kind === 'muscle' ? x.s.layer : -1; }
        if (bl === 1 && bv < sTop[i] - 0.4) { ok[i] = 1; fl[i] = bv; } }
      const th = i => sTop[i] - fl[i];
      for (let i = 0; i < n; i++) { if (!has[i] || ok[i]) continue; let k = i, j = i; while (k >= 0 && !ok[k]) k--; while (j < n && !ok[j]) j++;
        const t = k >= 0 && j < n ? lerp(th(k), th(j), (i - k) / (j - k)) : k >= 0 ? th(k) : j < n ? th(j) : 8; fl[i] = sTop[i] - t; }
      for (let i = 0; i < n; i++) { const u = u0 + i * FD, hi = sTop[i] - 0.25, lo = Math.min(fl[i] - 0.6, hi - 0.5); fat.uv.push(u, lo, u, hi); for (let k = 0; k < 2; k++) { fat.col.push(1, 1, 1); fat.par.push(0); fat.lift.push(0); }
        if (i && has[i] && has[i - 1]) { const a = (i - 1) * 2; fat.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); fat.own.push(null, null); } } /* round 5 (anatomy CR1): the subcutaneous fat is not the skin; a click on it opens no card */
      P.fatFloor = u => { const x = clamp((u - u0) / FD, 0, n - 1), j = Math.min(n - 2, Math.floor(x)); return lerp(fl[j], fl[j + 1], x - j); }; P.fg = { u0, FD, n, has, fl }; }
    lay(fat, 0, null, true);
    /* muscle colour and grain: deep red, a shade apart from its neighbours; the grain runs along the cut where the fibres do (illustrative) */
    const mcol = s => { const h = (s.id.length * 37 + s.id.charCodeAt(0) * 11 + s.id.charCodeAt(Math.max(0, s.id.length - 3)) * 7) % 100 / 100; return rgb(MRED[s.layer] || '#9A3734').map(v => v * (0.93 + 0.14 * h)); };
    const man = ly => long ? (ly === 4 ? 1 : ly === 5 ? 0.6 : 0.45) : (ly <= 3 ? 0.75 : 0);
    /* CONSTRUCTED FROM PUBLISHED ANATOMY (version 2; Dr Mohanraj's addendum of 10 Dec 2026 to the anatomy protocol). The source
       muscle meshes are thin, so between the subcutaneous fat and the bone they leave gaps that in life are muscle. Each gap is given,
       column by column (every 0.5 mm along the cut), to the muscles around it (sources and numbers: CON_SRC, and the build report
       docs/nora2-ai/adult/esp-engine-fix-2026-12-10.md):
       - no source outline is moved or covered: a muscle is extended from its own outline into the gap beside it;
       - each point of a gap goes to the muscle whose source outline is nearest, the distance divided by the muscle's weight: its
         thickness measured at the ESP site where one is published (Nairn 2017: trapezius 4, rhomboids 5, erector spinae 8 mm,
         prone, at T4, 2.0 to 2.5 cm from the midline), else its own mean thickness in this cut; so a gap is shared in those
         proportions and a boundary bends smoothly where an outline ends;
       - the candidates for a gap are the muscles above and below it and any other whose outline lies within 12 mm along the cut
         and overlaps the gap in depth; layer order is kept (a muscle does not claim across another's outline);
       - a muscle's share thins to nothing over the last 6 mm of its outline (the parts of trapezius, the two rhomboids, the
         erector spinae columns of one side and the two splenii counted as one), and for 6 mm beyond its end the line of its tip
         stays a fading boundary, so the muscles above and below close over the tip without a step;
       - the deepest muscle in a column reaches the bone line: the back of the vertebrae bridged from process to process (the deep
         face of erector spinae runs from one transverse process to the next), raised by a rib only where the rib lies behind it,
         never closer than 0.6 mm to the lung surface; beyond the vertebrae, the ribs;
       - over the scapula, infraspinatus fills the infraspinous fossa up to trapezius or the fat (not where rhomboid major meets the
         medial border); under it, where the model has ribs or lung to bound it, subscapularis and serratus anterior, as one region.
       What lies deep to the bone line, and beneath the scapula lateral to the last rib of the model, is built after this (DEEP,
       below). Each muscle keeps its own colour and grain beyond its outline, and
       the source outline stays as a fainter pale line, so the edge of the source mesh can still be seen. A pale fascial line is drawn
       where two muscles meet inside a gap. */
    const CS = mkSheet(), FS = mkSheet(), ICOST = /intercostal/; P.con = { iv: [], area: {}, nm: {} };
    { const { u0, FD, n, has, fl } = P.fg, all = ST.filter(x => x.s.id !== 'skin' && x.polys.length), t4 = !long && P.st.t4 && P.st.t4.polys[0];
      let mid = 32; if (t4) { let a = 1e9, b = -1e9; for (const q of t4.P) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); } mid = (a + b) / 2; }
      const sideOf = u => long || u < mid ? 'r' : 'l', tauOf = s => s.kind !== 'muscle' ? 0 : /^trapezius/.test(s.id) ? 4 : /^rhomboid/.test(s.id) ? 5 : s.layer === 4 ? 8 : 0;
      /* each muscle's outline edges, and its weight: the published thickness in mm (Nairn 2017: trapezius 4, rhomboids 5, erector
         spinae 8), else its own mean thickness in this cut (area over length, 1.5 to 6 mm) */
      const EDG = {}, WT = {}; for (const x of all) { if (x.s.kind !== 'muscle') continue; const E2 = []; let a = 0, u1 = 1e9, u2 = -1e9; for (const p of x.polys) { a += p.area; for (let j = 0, L = p.P.length; j < L; j++) { const P1 = p.P[j], P2 = p.P[(j + 1) % L]; E2.push(P1[0], P1[1], P2[0], P2[1]); u1 = Math.min(u1, P1[0]); u2 = Math.max(u2, P1[0]); } }
        EDG[x.s.id] = E2; WT[x.s.id] = tauOf(x.s) || clamp(a / Math.max(1, u2 - u1), 1.5, 6); }
      /* a muscle's constructed share thins to nothing over the last 6 mm of its outline along the cut (the parts of trapezius, the two
         rhomboids, the erector spinae columns of one side and the two splenii counted as one), and for 6 mm beyond its end the line of
         its tip stays a boundary that fades: the muscles above and below close over the tip instead of a step where it stops */
      const grp = s2 => s2.layer === 4 ? 'es_' + s2.side : s2.id.replace(/^(trapezius|rhomboid|splenius)_[a-z]+_/, '$1_'), GX = {}, TIP = [];
      for (const x of all) if (x.s.kind === 'muscle') { const g = GX[grp(x.s)] || (GX[grp(x.s)] = [1e9, -1e9, [], x.s.layer]); for (const p of x.polys) for (const q of p.P) { g[0] = Math.min(g[0], q[0]); g[1] = Math.max(g[1], q[0]); g[2].push(q); } }
      for (const k in GX) { const g = GX[k]; for (const [e, dir] of [[g[0], -1], [g[1], 1]]) { const pts = g[2].filter(q => Math.abs(q[0] - e) < 0.75); if (pts.length) TIP.push({ u: e, dir, ly: g[3], v: pts.reduce((t, q) => t + q[1], 0) / pts.length }); } delete g[2]; }
      const bt = new Float32Array(n).fill(NaN), lt = new Float32Array(n).fill(-1e9), col = new Array(n);
      const vt = new Float32Array(n).fill(NaN), rt = new Float32Array(n).fill(NaN), bridge = a => { let last = -1; for (let i = 0; i < n; i++) if (!isNaN(a[i])) { for (let j = last + 1; last >= 0 && j < i; j++) a[j] = lerp(a[last], a[i], (j - last) / (i - last)); last = i; } }; /* bridged between bones; not carried past the last one */
      for (let i = 0; i < n; i++) { if (!has[i]) continue; const u = u0 + i * FD, sp = []; for (const x of all) for (const p of x.polys) for (const q of spansAt([p.P], u)) if (q[1] - q[0] > 0.04) sp.push({ lo: q[0], hi: q[1], s: x.s }); col[i] = sp; /* a span of no thickness (a polygon grazing the column) is not an outline */
        for (const q of sp) { const k = q.s.kind; if (k === 'vertebra') vt[i] = isNaN(vt[i]) ? q.hi : Math.max(vt[i], q.hi); else if (k === 'rib') rt[i] = isNaN(rt[i]) ? q.hi : Math.max(rt[i], q.hi); else if (k === 'pleura') lt[i] = Math.max(lt[i], q.hi); } }
      /* the bone line: the back of the vertebrae bridged from process to process (the deep face of erector spinae runs from one
         transverse process to the next), raised by a rib only where the rib lies behind that line; beyond the vertebrae, the ribs */
      if (!long) for (let i = 0; i < n; i++) if (Math.abs(u0 + i * FD - mid) <= 10.5 && vt[i] < -10) vt[i] = NaN; /* over the canal the muscle stops at the laminae (bridged), not on the vertebral body */
      bridge(vt); for (let i = 0; i < n; i++) bt[i] = isNaN(vt[i]) ? rt[i] : isNaN(rt[i]) ? vt[i] : Math.max(vt[i], rt[i]); bridge(bt);
      const COLV = { infraspinatus: rgb('#9C3933'), subscap: rgb('#A3443C') }, NAME = { infraspinatus: 'Infraspinatus', subscap: 'Subscapularis and serratus anterior' };
      const esDeep = new Float32Array(n).fill(NaN), iv = P.con.iv, fas = [];
      for (let i = 0; i < n; i++) {
        if (!has[i] || !col[i]) continue; const u = u0 + i * FD, top = fl[i], side = sideOf(u); let sb = isNaN(bt[i]) ? NaN : Math.max(bt[i], lt[i] + 0.6);
        const sc = col[i].filter(q => q.s.kind === 'scapula').sort((a, b) => b.hi - a.hi)[0];
        if (isNaN(sb)) { if (!sc) continue; sb = sc.lo; } if (!(top - sb > 0.3)) continue; const noFloor = isNaN(bt[i]);
        const el = col[i].filter(q => (q.s.kind === 'muscle' || q.s.kind === 'scapula') && q.hi > sb + 0.05 && q.lo < top - 0.05).map(q => ({ hi: Math.min(q.hi, top), lo: Math.max(q.lo, sb), s: q.s })).sort((a, b) => b.hi - a.hi);
        const E = []; for (const q of el) { const p = E[E.length - 1]; if (p && p.s.id === q.s.id) { p.sp.push([q.lo, q.hi]); p.lo = Math.min(p.lo, q.lo); continue; }
          if (p && !p.bone && q.s.kind === 'muscle' && q.hi > p.lo + 0.05) { p.lo = Math.min(p.lo, q.lo); continue; } /* a source outline overlapping the one above (the meshes intersect): one block, the gap taken from below both */ E.push({ s: q.s, id: q.s.id, hi: q.hi, lo: q.lo, sp: [[q.lo, q.hi]], bone: q.s.kind === 'scapula' }); }
        const virt = k => ({ s: null, id: 'con_' + k + '_' + side, k, sp: [], fill: true, virt: true }), F = [];
        for (const e of E) { if (e.bone) { const pv = F[F.length - 1]; if (!pv || !/^rhomboid/.test(pv.id)) F.push(Object.assign(virt('infraspinatus'), { hi: e.hi, lo: e.hi })); F.push(e); if (!noFloor) F.push(Object.assign(virt('subscap'), { hi: e.lo, lo: e.lo })); continue; } F.push(e); }
        const m = F.length; if (!m) continue;
        /* the muscles whose outline lies within 12 mm along the cut: their edges, for the distances below, and their depth near this
           column, so that one that begins or ends close by can take its share of a gap it reaches into (no step where it starts) */
        /* the published proportions in this column: trapezius, the rhomboids and erector spinae of this side, where this column lies
           within their extent, share the muscle depth (fat to bone, less any other muscle's own outline) as 4 : 5 : 8 (Nairn 2017);
           each grows into the gaps in proportion to what its own outline still lacks of that share (nothing, where the model already
           draws it thicker); the gaps are taken from the surface down, so what a muscle has already gained above counts */
        const PW = {}, got = {}, src = {}; let other = 0; { const sd = side, keys = ['trapezius_' + sd, 'rhomboid_' + sd, 'es_' + sd], TAU = [4, 5, 8];
          for (const q of col[i]) { if (q.s.kind !== 'muscle') continue; const t = Math.max(0, Math.min(q.hi, top) - Math.max(q.lo, sb)); const k = grp(q.s); if (keys.includes(k)) src[k] = (src[k] || 0) + t; else other += t; }
          /* round 2 (anatomy check M1): trapezius keeps its source thickness (the model already draws it thicker than published); the rest
             of the depth is shared 5 : 8 between the rhomboids and erector spinae (Nairn 2017), each growing by what it still lacks of its
             share, the gaps taken from the surface down */
          const pres = keys.map((k, j) => [k, TAU[j]]).filter(([k]) => GX[k] && u > GX[k][0] && u < GX[k][1]), tk = keys[0], hasT = pres.some(x => x[0] === tk);
          const rest = pres.filter(x => x[0] !== tk), tt = rest.reduce((t, x) => t + x[1], 0), D = Math.max(0, top - sb - other - (hasT ? src[tk] || 0 : 0));
          if (hasT) PW[tk] = [0.04, 0.04]; for (const [k, ta] of rest) PW[k] = [Math.max(0.04, ta / tt * D - (src[k] || 0)), 0.03 * ta / tt * D]; }
        const near = {}; for (const x of all) { if (x.s.kind !== 'muscle') continue; const E2 = EDG[x.s.id]; let ed = null, v0 = Infinity, v1 = -Infinity;
          for (let j = 0; j < E2.length; j += 4) { const x1 = E2[j], x2 = E2[j + 2]; if (Math.min(x1, x2) > u + 12 || Math.max(x1, x2) < u - 12) continue; (ed || (ed = [])).push(j); if (Math.abs(x1 - u) < 5) { v0 = Math.min(v0, E2[j + 1]); v1 = Math.max(v1, E2[j + 1]); } }
          if (ed) near[x.s.id] = { s: x.s, ed, v0, v1 }; }
        const inside = (id, v) => col[i].some(q => q.s.id === id && v <= q.hi && v >= q.lo);
        const dist = (id, v) => { if (inside(id, v)) return [0, v]; const nb = near[id]; if (!nb) return [Infinity, v]; const E2 = EDG[id]; let d = Infinity, qv = v;
          for (const j of nb.ed) { const ax = E2[j], ay = E2[j + 1], dx = E2[j + 2] - ax, dy = E2[j + 3] - ay, l2 = dx * dx + dy * dy, t = l2 ? clamp(((u - ax) * dx + (v - ay) * dy) / l2, 0, 1) : 0, y = ay + dy * t, dd = Math.hypot(u - ax - dx * t, v - y); if (dd < d) { d = dd; qv = y; } } return [d, qv]; };
        const out = (e, lo, hi) => { if (hi - lo < 0.08) return; const s2 = e.s, ly = s2 ? s2.layer : 3, es = !!s2 && ly === 4 && s2.side === 'r', key = e.id;
          iv.push({ i, u, lo, hi, key, c: s2 ? mcol(s2) : COLV[e.k], an: s2 ? man(ly) : long ? 0.45 : 0.75, lift: es, own: s2 ? s2.id : null }); P.con.area[key] = (P.con.area[key] || 0) + (hi - lo) * FD; P.con.nm[key] = s2 ? (s2.name || s2.id) : NAME[e.k]; if (s2) got[grp(s2)] = (got[grp(s2)] || 0) + hi - lo;
          if (es && lo > -14 && lo < 32) esDeep[i] = isNaN(esDeep[i]) ? lo : Math.min(esDeep[i], lo); };
        /* a gap between two muscles (or between the fat and the first, or the last and the bone line): each point goes to the nearest
           source outline, the distance divided by the muscle's weight (its published thickness, else its own mean source thickness),
           so a gap is shared in those proportions and every boundary bends smoothly round the end of an outline */
        /* layer order (round 2, anatomy check C1, C2, m7): a gap takes only muscle of a layer from that of the deepest source outline
           above it to that of the most superficial one below it (1 trapezius, latissimus; 2 rhomboids; 3 serratus posterior superior,
           splenius; 4 erector spinae; 5 semispinalis, multifidus, rotatores, levatores costarum, intercostals), so erector spinae never
           lies under semispinalis or an intercostal, nor spinalis over splenius. The intercostals are thin sheets and never grow here: the
           gap under one is left to the deep pass (the internal intercostal membrane, then the fat of the space) */
        const split = (A, Bq, lo, hi) => { if (A && ICOST.test(A.id)) return; let Lmin = 0, Lmax = 9;
          for (const q of col[i]) { if (q.s.kind !== 'muscle') continue; if (q.lo >= hi - 0.05) Lmin = Math.max(Lmin, q.s.layer); else if (q.hi <= lo + 0.05) Lmax = Math.min(Lmax, q.s.layer); }
          const okL = s2 => s2.layer >= Lmin && s2.layer <= Lmax && !ICOST.test(s2.id), cand = []; if (A && okL(A.s)) cand.push(A.s); if (Bq && okL(Bq.s)) cand.push(Bq.s);
          for (const id in near) { if ((A && A.id === id) || (Bq && Bq.id === id)) continue; const nb = near[id]; if (nb.v1 > lo && nb.v0 < hi && okL(nb.s)) cand.push(nb.s); }
          if (!cand.length) return; if (cand.length === 1) { out({ s: cand[0], id: cand[0].id }, lo, hi); return; }
          const wt = new Map(); for (const c2 of cand) { const g = GX[grp(c2)], dd = Math.min(u - g[0], g[1] - u), adj = (A && A.s === c2) || (Bq && Bq.s === c2); if (dd <= 0 && !adj) continue; const k2 = grp(c2), pw = PW[k2]; wt.set(c2, (pw ? Math.min(pw[0], Math.max(pw[0] - (got[k2] || 0), pw[1])) : WT[c2.id]) * Math.max(0.01, smooth(0, 6, dd))); } /* once a muscle has gained depth above, its weight falls, but not below a third of its share, so the line of a tip still holds it */
          const bar = []; for (const t of TIP) { const x = (u - t.u) * t.dir; const off = Math.max(0, lo - t.v, t.v - hi); if (x > 0 && x < 6 && off < 4) bar.push({ v: clamp(t.v, lo, hi), ly: t.ly, f: (1 - smooth(0, 6, x)) * (1 - smooth(0, 4, off)) }); } /* tips within 6 mm beyond their end, and within 4 mm of this gap */
          const own = v => { let best = null, bs = Infinity; for (const [c2, w] of wt) { const [d] = dist(c2.id, v); let pen = 0; for (const t of bar) if ((c2.layer > t.ly && v > t.v) || (c2.layer < t.ly && v < t.v)) pen += 12 * t.f; /* a deeper muscle is held below the line of the tip, a more superficial one above it */ const e2 = (d + pen) / w; if (e2 < bs) { bs = e2; best = c2; } } return best || cand[0]; };
          const N = Math.max(2, Math.ceil((hi - lo) / 0.25)); let prev = own(hi - 1e-3), start = hi, vp = hi;
          for (let j = 1; j <= N; j++) { const v = j === N ? lo + 1e-3 : hi - (hi - lo) * j / N, o = own(v);
            if (o !== prev) { let a2 = v, c2 = vp; for (let t = 0; t < 6; t++) { const mv = (a2 + c2) / 2; if (own(mv) === prev) c2 = mv; else a2 = mv; } const bnd = (a2 + c2) / 2;
              out({ s: prev, id: prev.id }, bnd, start); fas.push({ i, u, v: bnd, key: prev.id + '|' + o.id }); start = bnd; prev = o; }
            vp = v; }
          out({ s: prev, id: prev.id }, lo, start); };
        for (let k = 0; k <= m; k++) { const A = k ? F[k - 1] : null, Bq = k < m ? F[k] : null, hi = A ? A.lo : top, lo = Bq ? Bq.hi : sb; if (hi - lo < 0.08) continue;
          if (Bq && Bq.fill) { out(Bq, lo, hi); if (A && !A.bone) fas.push({ i, u, v: hi, key: A.id + '|' + Bq.id }); continue; } /* infraspinatus: from trapezius (or the fat) down to the scapula */
          if (A && A.fill) { out(A, lo, hi); if (Bq && !Bq.bone) fas.push({ i, u, v: lo, key: A.id + '|' + Bq.id }); continue; } /* subscapularis and serratus anterior: from the scapula to the chest wall */
          if (A && A.bone) { if (Bq) out(Bq, lo, hi); continue; } if (Bq && Bq.bone) { if (A) out(A, lo, hi); continue; }
          split(A && !A.virt ? A : null, Bq && !Bq.virt ? Bq : null, lo, hi); }
        for (const e of F) if (!e.virt && !e.bone && e.sp.length > 1) { const sp = e.sp.slice().sort((x, y) => y[1] - x[1]); for (let j = 1; j < sp.length; j++) if (sp[j - 1][0] > sp[j][1] + 0.08) out(e, sp[j][1], sp[j - 1][0]); }
        /* round 2 (anatomy check M1): where erector spinae lies on the bone with no other muscle beneath (the needle line), the rhomboid is not
           drawn thicker than erector spinae (Nairn 2017: 5 against 8 mm). Erector spinae can grow only up to the deep face of the rhomboid's
           source outline, and with trapezius at its source thickness the rhomboid must fill the gap above its own outline; where that makes
           it thicker than erector spinae, the excess at the top of that gap is given to trapezius instead (a few tenths of a millimetre at
           the needle lines; the rest of the conflict is in the source meshes and is recorded in the build report) */
        { const kT = 'trapezius_' + side, kR = 'rhomboid_' + side, kE = 'es_' + side, R = (src[kR] || 0) + (got[kR] || 0), Es = (src[kE] || 0) + (got[kE] || 0);
          const oth = other > 0.05 || Object.keys(got).some(k => k !== kT && k !== kR && k !== kE && got[k] > 0.05), tq = col[i].filter(q => grp(q.s) === kT);
          if (!oth && Es > 0.5 && tq.length && R > Es) { const tl = Math.min(...tq.map(q => q.lo)), ts = tq.find(q => q.lo === tl).s, pc = iv.find(q => q.i === i && /^rhomboid/.test(q.key) && Math.abs(q.hi - tl) < 0.15);
            if (pc) { const x = Math.min(R - Es + 0.1, pc.hi - pc.lo - 0.05); if (x > 0.02) { const nb = pc.hi - x; iv.push({ i, u, lo: nb, hi: pc.hi, key: ts.id, c: mcol(ts), an: man(ts.layer), lift: false, own: ts.id }); pc.hi = nb;
              P.con.area[ts.id] = (P.con.area[ts.id] || 0) + x * FD; P.con.area[pc.key] -= x * FD; P.con.nm[ts.id] = ts.name || ts.id; got[kT] = (got[kT] || 0) + x; got[kR] -= x; fas.push({ i, u, v: nb, key: ts.id + '|' + pc.key }); } } } } }
      P.esDeep = u => { const j = Math.round((u - u0) / FD); return j >= 0 && j < n && !isNaN(esDeep[j]) ? esDeep[j] : null; };
      /* the sheets: each piece joined to the piece of the same muscle in the next column, so the edges follow the outlines */
      const vtx = (S, u, v, c, par, lift) => { S.uv.push(u, v); S.col.push(c[0], c[1], c[2]); S.par.push(par); S.lift.push(lift ? 1 : 0); return S.uv.length / 2 - 1; };
      const quad = (S, a, b2, ua, ub, c, par, lift, own) => { const i0 = vtx(S, ua, a[0], c, par, lift), i1 = vtx(S, ua, a[1], c, par, lift), i2 = vtx(S, ub, b2[0], c, par, lift), i3 = vtx(S, ub, b2[1], c, par, lift); S.idx.push(i0, i2, i1, i1, i2, i3); S.own.push(own, own); };
      const join = (list, S, near, span) => { const by = new Map(); for (const q of list) { const k = q.key + '#' + q.i; if (!by.has(k)) by.set(k, []); by.get(k).push(q); }
        for (const q of list) { const nx = by.get(q.key + '#' + (q.i + 1)) || []; for (const r of nx) if (near(q, r)) { quad(S, span(q), span(r), q.u, r.u, q.c, q.an, q.lift, q.own); q.r = r.l = true; } }
        for (const q of list) { if (!q.r) quad(S, span(q), span(q), q.u, q.u + FD / 2, q.c, q.an, q.lift, q.own); if (!q.l) quad(S, span(q), span(q), q.u - FD / 2, q.u, q.c, q.an, q.lift, q.own); } };
      /* DEEP TO THE BONE LINE, CONSTRUCTED FROM PUBLISHED ANATOMY (version 2, 11 Dec 2026; Dr Mohanraj: no empty or hatched space, each
         constructed structure tagged and cited; sources DEEP_SRC, numbers and rules in docs/nora2-ai/adult/esp-engine-fix-2026-12-10.md).
         Every column is searched for what is still uncovered between the fat and the bottom of the window; each gap is given what lies
         there in life, judged by what bounds it above and below:
         - under the scapula: subscapularis and serratus anterior, now down to the chest wall or the edge of the window;
         - between two muscles: each muscle's own tissue, meeting halfway at a fascial line;
         - between a transverse process and the neck of its rib: the costotransverse ligament;
         - above the lung (the paravertebral space and the back of the intercostal space): fat, with the endothoracic fascia lying a
           little off the lung (whose surface is the parietal and visceral pleura). Long axis: the superior costotransverse ligament, a curved band from the lower border of each
           transverse process to the upper border of the rib below, levatores costarum behind it and the fat of the space in front;
           short axis, beyond the processes: the internal intercostal membrane under the external intercostal;
         - in the vertebral canal (short axis): epidural fat, the dural sac (dura, CSF) and the cord with its grey matter; the
           ligamentum flavum along its source line and the interspinous ligament behind it; fat in the intervertebral foramen;
         - each intercostal space of the long axis: the intercostal nerve in the fat just in front of the ligament (the atlas crossing
           where it passed its checks), the posterior intercostal artery and vein close to the pleura, the vein cranial.
         Thicknesses the sources do not give (ligaments 1.0 to 1.6 mm, membrane 0.6 mm, endothoracic fascia 0.5 mm) are drawing values,
         listed as such in the build report. */
      const DP = { mu: [], bu: [], fat: [], lig: [], disc: [], fasc: [], med: [] }, ivAt = []; for (const q of iv) (ivAt[q.i] || (ivAt[q.i] = [])).push(q);
      const vb = win[1], DC = { fat: [1, 1, 1], sctl: rgb('#E6DFCB'), ctl: rgb('#E3DAC2'), mem: rgb('#DCD3C0'), lf: rgb('#E8D37C'), isl: rgb('#E9E1CC'), fasc: rgb('#EFE9DC'), disc: [1, 1, 1] };
      const dpush = (list, key, i, u, lo, hi, c, par) => { if (hi - lo >= 0.06) list.push({ key, i, u, lo, hi, c, an: par, lift: false, own: null }); };
      const virtS = k => ({ id: 'con_' + k, layer: 3, virt: k }), sOfKey = key => (P.st[key] && P.st[key].s) || (/^con_subscap/.test(key) ? virtS('subscap') : /^con_infraspinatus/.test(key) ? virtS('infraspinatus') : null);
      const outM = (i, u, s2, lo, hi, side) => { if (hi - lo < 0.06 || !s2) return; const key = s2.virt ? 'con_' + s2.virt + '_' + side : s2.id;
        iv.push({ i, u, lo, hi, key, c: s2.virt ? COLV[s2.virt] : mcol(s2), an: s2.virt ? (long ? 0.45 : 0.75) : man(s2.layer), lift: false, own: s2.virt ? null : s2.id });
        P.con.area[key] = (P.con.area[key] || 0) + (hi - lo) * FD; P.con.nm[key] = s2.virt ? NAME[s2.virt] : (s2.name || s2.id); };
      /* the superior costotransverse ligaments of the long axis: from the lower border of the process of T(k) to the upper border of rib k+1 */
      const SCTL = []; if (long) for (let k = 1; k <= 9; k++) { const tp = P.st['t' + k], rb = P.st['rib' + (k + 1) + '_r']; if (!tp || !rb || !tp.polys.length || !rb.polys.length) continue;
        const pts = [].concat(...tp.polys.map(p => p.P)), rps = [].concat(...rb.polys.map(p => p.P)), umin = Math.min(...pts.map(q => q[0])), umax = Math.max(...rps.map(q => q[0]));
        const ea = pts.filter(q => q[0] < umin + 1), eb = rps.filter(q => q[0] > umax - 1), A = [umin, ea.reduce((t, q) => t + q[1], 0) / ea.length], Bp = [umax, eb.reduce((t, q) => t + q[1], 0) / eb.length];
        if (A[0] - Bp[0] > 2 && A[0] - Bp[0] < 30) SCTL.push({ k, A, B: Bp, ang: ((Math.atan2(A[1] - Bp[1], A[0] - Bp[0]) / Math.PI) + 1) % 1 }); }
      /* round 2 (quality check M2): the ligament is drawn as a band that bows slightly forward and tapers to each attachment (1.0 mm at the
         bone, 1.6 mm at its middle; drawing values), its fibres along it, not as a straight strut */
      const sctlAt = u => { for (const L of SCTL) if (u > L.B[0] && u < L.A[0]) { const s2 = (u - L.B[0]) / (L.A[0] - L.B[0]), sn = Math.sin(Math.PI * s2); return { v: lerp(L.B[1], L.A[1], s2) - 0.5 * sn, h: 0.5 + 0.3 * sn, L }; } return null; };
      P.sctlMid = k => { const L = SCTL.find(x => x.k === k); if (!L) return null; const u = (L.A[0] + L.B[0]) / 2, q = sctlAt(u); return [u, q ? q.v : (L.A[1] + L.B[1]) / 2]; };
      /* round 5 (anatomy CR2): the source internal intercostal membrane (Z-Anatomy mem_int_intercostal_r, a line on the long cut, drawn
         0.4 mm wide) is kept. With the superior costotransverse ligament it is the back wall of the paravertebral space, and the intercostal
         nerve and vessels lie in front of it (Karmakar 2001; Ardon 2020; Bonvicini 2021). memDeep(u, r) is the deep edge of its line over
         u - r to u + r (Infinity where there is none) */
      const MEML = (long && P.st.mem_int_intercostal_r && P.st.mem_int_intercostal_r.s.lines) || [];
      const memV = u => { for (const l of MEML) for (let j = 0; j + 1 < l.length; j++) { const a = l[j], b2 = l[j + 1]; if ((u - a[0]) * (u - b2[0]) <= 0 && a[0] !== b2[0]) return lerp(a[1], b2[1], (u - a[0]) / (b2[0] - a[0])); } return null; };
      const memDeep = (u, r = 0) => { let m = Infinity; for (const du of [-r, -r / 2, 0, r / 2, r]) { const x = memV(u + du); if (x != null) m = Math.min(m, x - 0.2); } return m; };
      /* the ligamentum flavum: its source line (short axis) */
      const lf = !long && P.st.lig_flavum && P.st.lig_flavum.s.lines && P.st.lig_flavum.s.lines[0], vf = u => { if (!lf) return NaN; for (let j = 0; j + 1 < lf.length; j++) { const a = lf[j], b2 = lf[j + 1]; if ((u - a[0]) * (u - b2[0]) <= 0 && a[0] !== b2[0]) return lerp(a[1], b2[1], (u - a[0]) / (b2[0] - a[0])); } return NaN; };
      const canal = [], kindOf = s2 => !s2 ? 'X' : s2.virt ? 'M' : s2.kind === 'muscle' ? 'M' : s2.kind === 'vertebra' || s2.kind === 'rib' ? 'B' : s2.kind === 'disc' || s2.kind === 'cartilage' ? 'D' : s2.kind === 'scapula' ? 'S' : s2.kind === 'pleura' ? 'L' : 'O';
      /* above the lung: fat, the endothoracic fascia just off the lung, and at the top the membrane (short axis, under an intercostal) */
      const overLung = (i, u, a, b2, Aq) => { dpush(DP.fat, 'pvs', i, u, a, b2, DC.fat, 0); if (b2 - a > 1.4) dpush(DP.fasc, 'fasc', i, u, a + 0.72, Math.min(b2, a + 1.22), DC.fasc, 0.02);
        if (Aq && Aq.kind === 'M' && Aq.s && (long ? /^ext_intercostal/.test(Aq.s.id) : !/^int_intercostal/.test(Aq.s.id)) && b2 - a > 2.2 && !(long && (memV(u) != null || memV(u - 2) != null || memV(u + 2) != null))) dpush(DP.lig, 'mem', i, u, b2 - 0.6, b2, DC.mem, 0.02); }; /* round 5 (anatomy CR2): not where the source membrane is drawn, so there are never two */
      /* ROUND 3 (anatomy CR1, quality M3): THE POSTERIOR MEDIASTINUM (short axis), CONSTRUCTED FROM PUBLISHED ANATOMY. Round 2 left the
         space in front of the vertebral body in the stage colour and let the paravertebral fat run on past the body. Now the paravertebral
         fat stops at a line from the anterolateral corner of the vertebral body to the edge of the lung on each side (where the pleura
         passes from the lung onto the body); in front of that line and between the lungs lies the posterior mediastinum, bounded behind by
         the anterior longitudinal ligament and at the sides by the pleura, holding the descending aorta, oesophagus, azygos vein, thoracic
         duct and fat (Occhipinti 2015). Each is placed by search against the source outlines of bone and lung, at its published size:
           descending aorta (round 4, anatomy MA1): the true section of the Z-Anatomy aorta by this plane (below), 23.0 by 21.3 mm, inside
             24 +/- 3 mm (Wolak 2008, CT, at the pulmonary artery bifurcation), wall 2.4 mm (Liu 2015, MRI, mid-thoracic descending aorta),
             left lateral to the vertebral body as at T4 to T8 supine (Huitema 2007; more anteromedial prone). The atlas aorta overlaps the
             source T4/T5 disc by 1.8 mm, so it is moved the least distance that leaves 0.5 mm between its wall and the disc and keeps it
             out of the lung (3.8 mm forward). Sucato 2003 found 2.5 mm from the aortic wall to the cortex in normal spines, measured at
             mid-body; this cut passes through the disc, which bulges further out. Behind the aorta: a thin fascial line, then the
             paravertebral fat;
           azygos vein (round 4, anatomy MA2): at this level it is arching forward over the right main bronchus (Hirano 2025: the arch at
             T5; Piciucchi 2014: T5 to T6), so the cut runs along the start of the arch: the true section of the Z-Anatomy azygos (radius
             2.91 mm, 5.8 mm across) by this plane, an oval 5.8 mm wide and 20 mm long running forward along the right of the oesophagus
             into the fade;
           oesophagus: in front of the vertebral body (Jiang 2012, CT, T2 to T5), contracted wall 4.6 mm (Xia 2009, CT, thoracic); outer size
             14.8 by 10 mm, a drawing value inside the upper limits Schmalfuss 2000 gives for the cervical oesophagus (24 by 16 mm);
           thoracic duct: behind the oesophagus, passing to the left at about T5 (Hirano 2025); 2 mm, a drawing value (Hirano cites about
             1.8 mm at its end);
           the rest: mediastinal fat, drawn a paler tint than the paravertebral fat.
         Not drawn: the accessory hemiazygos vein, the intercostal vessels crossing the body, the sympathetic trunk, the vagus nerves and the
         lymph nodes. In front of the oesophagus the whole section fades out (P.mask4): the airway and the heart lie there, not drawn. */
      const MED = (() => { if (long) return null; const fr = new Map(), lr = [], ll = [];
        for (let i = 0; i < n; i++) { const u = u0 + i * FD; for (const q of col[i] || []) { const k = q.s.kind; if (k === 'disc') fr.set(i, Math.min(fr.has(i) ? fr.get(i) : 1e9, q.lo)); if (k === 'pleura') (q.s.id === 'lung_r' ? lr : ll).push([u, q.lo, q.hi]); } }
        const ks = [...fr.keys()].sort((x, y) => x - y); if (ks.length < 6 || !lr.length || !ll.length) return null;
        /* the corners 1 mm in from the lateral tips of the disc, where it has its full depth; the lung edge as the highest point of the lung
           within 1 mm of its most medial column */
        const k0 = ks[Math.min(2, ks.length - 1)], k1 = ks[Math.max(0, ks.length - 3)], CR = [u0 + k0 * FD, fr.get(k0)], CL = [u0 + k1 * FD, fr.get(k1)];
        const rm = Math.max(...lr.filter(q => q[0] < CR[0]).map(q => q[0])), lm = Math.min(...ll.filter(q => q[0] > CL[0]).map(q => q[0])); if (!isFinite(rm) || !isFinite(lm)) return null;
        const P0 = [rm, Math.max(...lr.filter(q => q[0] >= rm - 1 && q[0] <= rm).map(q => q[2]))], P1 = [lm, Math.max(...ll.filter(q => q[0] <= lm + 1 && q[0] >= lm).map(q => q[2]))];
        const front = u => { const i = Math.round((u - u0) / FD); return fr.has(i) ? fr.get(i) : NaN; }, l2 = (A, B2, u) => A[1] + (B2[1] - A[1]) * (u - A[0]) / (B2[0] - A[0]);
        /* the line between paravertebral space and mediastinum, in each column; null outside the mediastinum */
        const bnd0 = u => u >= P0[0] && u < CR[0] ? l2(P0, CR, u) : u > CL[0] && u <= P1[0] ? l2(CL, P1, u) : u >= CR[0] && u <= CL[0] ? front(u) : null;
        /* round 4 (anatomy MA1, MA2): the aorta and the azygos vein are the true sections of the Z-Anatomy centrelines with their radii
           (media/model3d/tr/paths_back_r.json, 'Thoracic aorta' r 10.63 mm and 'Azygos vein' r 2.91 mm, source curves, CC BY-SA 4.0) by this
           plane (z = 1301.72; u = x + 32.57, v = y + 21.21), rasterised at 0.1 mm and replaced by the ellipse of the same area and second
           moments (385 and 92 mm2). The aorta runs obliquely, so its section is a little longer front to back; the azygos is arching forward,
           so the cut runs along it. docs/nora2-ai/checks/check_esp3d.mjs recomputes both crossings from the atlas file. */
        const ATL = { ao: { c: [50.70, -43.37], a: 11.50, b: 10.66, t: 86.1 }, az: { c: [20.99, -60.39], a: 10.20, b: 2.91, t: -84.3 } };
        const rell = (c, a, b, tD, m = 64) => { const t = tD * Math.PI / 180, ct = Math.cos(t), sn = Math.sin(t), o = []; for (let k = 0; k < m; k++) { const f = 2 * Math.PI * k / m, x = a * Math.cos(f), y = b * Math.sin(f); o.push([c[0] + x * ct - y * sn, c[1] + x * sn + y * ct]); } return o; };
        const inEll = (q, E, g = 0) => { const t = E.t * Math.PI / 180, dx = q[0] - E.c[0], dy = q[1] - E.c[1], x = dx * Math.cos(t) + dy * Math.sin(t), y = -dx * Math.sin(t) + dy * Math.cos(t); return (x / (E.a + g)) ** 2 + (y / (E.b + g)) ** 2 <= 1; };
        const topOf = (E, u) => { const t = E.t * Math.PI / 180, ct = Math.cos(t), sn = Math.sin(t), dx = u - E.c[0], A2 = sn * sn / (E.a * E.a) + ct * ct / (E.b * E.b), B2 = 2 * dx * sn * ct * (1 / (E.a * E.a) - 1 / (E.b * E.b)), C2 = dx * dx * (ct * ct / (E.a * E.a) + sn * sn / (E.b * E.b)) - 1, D2 = B2 * B2 - 4 * A2 * C2; return D2 < 0 ? NaN : E.c[1] + (-B2 + Math.sqrt(D2)) / (2 * A2); };
        const sg = (q, a, b3) => { const dx = b3[0] - a[0], dy = b3[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(a[0] + t * dx - q[0], a[1] + t * dy - q[1]); };
        const inRg = (q, R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b3 = R[j]; if ((a[1] > q[1]) !== (b3[1] > q[1]) && q[0] < (b3[0] - a[0]) * (q[1] - a[1]) / (b3[1] - a[1]) + a[0]) c = !c; } return c; };
        const dPg = (q, polys) => { let d = 1e9; for (const R of polys) { if (inRg(q, R)) return -1; for (let i = 0; i < R.length; i++) d = Math.min(d, sg(q, R[i], R[(i + 1) % R.length])); } return d; };
        const polysOf = kinds => [].concat(...ST.filter(x => kinds.includes(x.s.kind)).map(x => x.polys.map(q => q.P))), near = (L, c, R) => L.filter(Rg => Rg.some(q => Math.abs(q[0] - c[0]) < R && Math.abs(q[1] - c[1]) < R));
        const boneN = near(polysOf(['vertebra', 'disc', 'rib']), ATL.ao.c, 32), lungN = near(polysOf(['pleura']), ATL.ao.c, 32), offs = [];
        for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) { const m = Math.hypot(i, j) * 0.2; if (m <= 6.01) offs.push([i * 0.2, j * 0.2, m]); } offs.sort((p2, q2) => p2[2] - q2[2]);
        let AO = null; for (const [dx, dy, m] of offs) { const E = Object.assign({}, ATL.ao, { c: [ATL.ao.c[0] + dx, ATL.ao.c[1] + dy] }); if (rell(E.c, E.a, E.b, E.t, 72).every(q => dPg(q, boneN) >= 0.5 && dPg(q, lungN) >= 0)) { AO = Object.assign(E, { nudge: [+dx.toFixed(2), +dy.toFixed(2)], m: +m.toFixed(2) }); break; } }
        if (!AO) AO = Object.assign({}, ATL.ao, { nudge: [0, 0], m: 0, unfit: true }); const AZ = Object.assign({}, ATL.az);
        /* behind the aorta the line keeps 0.6 mm off its wall: the paravertebral fat lies there, not mediastinal fat (anatomy MA1) */
        const f0 = front(mid), aoBack = u => { const tp = topOf(AO, u); return isNaN(tp) || tp + 0.6 < f0 ? NaN : tp + 0.6; };
        const bnd = u => { const b0 = bnd0(u); if (b0 == null || u <= CL[0]) return b0; const tb = aoBack(u); return isNaN(tb) ? b0 : Math.min(b0, tb); };
        const split = (u, kA) => { if (u >= CR[0] && u <= CL[0]) return kA === 'B' || kA === 'D' ? Infinity : null; if ((u >= P0[0] - 6 && u < P0[0]) || (u > P1[0] && u <= P1[0] + 18)) { if (kA !== 'L') return null; const tb = u > P1[0] ? aoBack(u) : NaN; return isNaN(tb) ? Infinity : tb; } return bnd(u); }; /* round 4: medial to the left lung too, the fat behind the aorta is paravertebral */
        const front0 = front(mid); return { CR, CL, P0, P1, front, front0, bnd, split, ATL, AO, AZ, rell, inEll, topOf }; })();
      if (MED) DC.mfat = [1.02, 1.07, 1.28];
      for (let i = 0; i < n; i++) {
        if (!has[i]) continue; const u = u0 + i * FD, side = sideOf(u), sTop = top(skR, u, -1e3), fatLo = Math.min(fl[i] - 0.6, sTop - 0.75);
        const cov = []; for (const q of col[i] || []) { cov.push({ lo: q.lo, hi: q.hi, s: q.s, kind: kindOf(q.s) });
          /* beneath everything, each source outline filled column by column in its own colour: where the triangulation of a source polygon
             leaves a sliver open, the structure shows instead of the hatch */
          const k2 = q.s.kind; if (q.hi > vb) { if (k2 === 'muscle') DP.mu.push({ key: q.s.id, i, u, lo: q.lo, hi: q.hi, c: mcol(q.s), an: man(q.s.layer), lift: false, own: q.s.id });
            else if (k2 === 'vertebra' || k2 === 'rib' || k2 === 'scapula' || k2 === 'disc' || k2 === 'cartilage') DP.bu.push({ key: q.s.id, i, u, lo: q.lo, hi: q.hi, c: [1, 1, 1], an: k2 === 'disc' || k2 === 'cartilage' ? 1 : 0, lift: false, own: q.s.id }); } } for (const q of ivAt[i] || []) { const s2 = sOfKey(q.key); cov.push({ lo: q.lo, hi: q.hi, s: s2, kind: 'M', con: true }); }
        cov.sort((x, y) => x.lo - y.lo);
        for (const [s0, s1] of spansAt(skR, u)) { const r0 = Math.max(s0, vb), r1 = Math.min(s1, fatLo); if (r1 - r0 < 0.06) continue;
          const gaps = []; let cur = r0; for (const c2 of cov) { if (c2.hi <= cur) continue; if (c2.lo >= r1) break; if (c2.lo > cur + 0.06) gaps.push([cur, Math.min(c2.lo, r1)]); cur = Math.max(cur, c2.hi); if (cur >= r1) break; } if (cur < r1 - 0.06) gaps.push([cur, r1]);
          for (const [a, b2] of gaps) {
            let Aq = null, Bq = null; for (const c2 of cov) { if (Math.abs(c2.lo - b2) < 0.2 && (!Aq || Math.abs(c2.lo - b2) < Math.abs(Aq.lo - b2))) Aq = c2; if (Math.abs(c2.hi - a) < 0.2 && (!Bq || Math.abs(c2.hi - a) < Math.abs(Bq.hi - a))) Bq = c2; }
            const kA = b2 >= fatLo - 0.05 ? 'F' : Aq ? Aq.kind : 'O', kB = a <= r0 + 0.05 ? 'X' : Bq ? Bq.kind : 'O';
            /* the vertebral canal, the ligamentum flavum and the interspinous ligament (short axis) */
            if (!long && Math.abs(u - mid) <= 10.5 && (kB === 'B' || kB === 'D') && b2 > -15) { const f = vf(u); let c2 = b2;
              if (!isNaN(f) && b2 > f - 1) { c2 = Math.max(a, f - 1); dpush(DP.lig, 'lf', i, u, c2, Math.min(b2, f + 1), DC.lf, 2.5); if (b2 > f + 1) dpush(DP.lig, 'isl', i, u, f + 1, b2, DC.isl, 2.5); } /* both run up and down the spine, so this cut crosses their fibres: smooth, no streaks */
              if (c2 - a > 0.06) { dpush(DP.fat, 'epi', i, u, a, c2, DC.fat, 0); canal.push([u, a, c2]); } continue; }
            /* under the scapula: subscapularis and serratus anterior */
            if (kA === 'S' || (Aq && Aq.s && Aq.s.virt === 'subscap')) { outM(i, u, virtS('subscap'), a, b2, side); continue; }
            /* a superior costotransverse ligament crossing this gap (long axis): levatores costarum behind it, the space in front */
            const L = long ? sctlAt(u) : null;
            if (L && L.v + L.h > a + 1.3 && L.v - L.h < b2) { const l0 = Math.max(a + 1.3, L.v - L.h), l1 = Math.min(b2, L.v + L.h); dpush(DP.fat, 'pvs', i, u, l0, l1, DC.fat, 0); (L.L.cols || (L.L.cols = [])).push([u, l0, l1]); /* fat beneath; the band itself is drawn whole below */
              if (b2 > l1 + 0.06) { if (kA === 'M' && P.st.levatores_costarum_r) { const l2 = Math.min(b2, l1 + 0.6); dpush(DP.fat, 'pvs', i, u, l1, l2, DC.fat, 0); outM(i, u, P.st.levatores_costarum_r.s, l2, b2, side); } else dpush(DP.fat, 'pvs', i, u, l1, b2, DC.fat, 0); } /* round 3 (anatomy minor 4): 0.6 mm of fat behind the ligament, the space behind it connecting with the paravertebral space (Cho 2021) */
              if (l0 > a + 0.06) { if (kB === 'L') overLung(i, u, a, l0, null); else dpush(DP.fat, 'pvs', i, u, a, l0, DC.fat, 0); } continue; }
            if (kB === 'L') { const r = MED && u >= MED.P0[0] - 6 && u <= MED.P1[0] + 18 ? (kA === 'L' && b2 < MED.front0 ? Infinity : MED.bnd(u)) : null; /* round 3: the line to the mediastinum holds over the lung edge too */
              if (r != null && r > a + 0.06) { const t2 = Math.min(b2, r); dpush(DP.fat, 'mfat', i, u, a - 0.05, t2, DC.mfat, 0);
                /* round 4 (anatomy minor 3): the fascial line between the mediastinal and paravertebral fat on the right too, where it runs
                   steeply from the disc corner to the lung edge; in each column it spans the line's course across the column, so it is unbroken */
                if (b2 > t2 + 0.06 && isFinite(r)) { const e2 = [MED.bnd(u - FD / 2), MED.bnd(u + FD / 2)].filter(x => x != null && isFinite(x)).concat(t2), lo = Math.max(a, Math.min(...e2) - 0.22), hi = Math.min(b2, Math.max(...e2) + 0.22); dpush(DP.fasc, 'mpl', i, u, lo, hi, DC.fasc, 0.02); }
                if (b2 > t2 + 0.06) overLung(i, u, t2, b2, Aq); continue; }
              overLung(i, u, a, b2, Aq); continue; }
            if ((kA === 'B' && kB === 'B') && Aq.s.kind !== Bq.s.kind) { dpush(DP.lig, 'ctl', i, u, a, b2, DC.ctl, long ? 0.5 : 0.02); continue; } /* the costotransverse ligament: rib neck to process */
            if ((kA === 'B' || kA === 'D') && (kB === 'B' || kB === 'D') && (kA === 'D' || kB === 'D') && b2 - a < 4) { dpush(DP.disc, 'disc', i, u, a - 0.1, b2 + 0.1, DC.disc, 1); continue; }
            if (kA === 'M' && kB === 'M' && Aq.s && Bq.s && Aq.s !== Bq.s) { if (!Aq.s.virt && !Bq.s.virt && Aq.s.layer > Bq.s.layer) { dpush(DP.lig, 'ct', i, u, a, b2, DC.fasc, 0.02); continue; } /* source outlines out of layer order (round 2): neither muscle is carried across; a fascial plane between them */
              const m2 = (a + b2) / 2; outM(i, u, Aq.s, m2, b2, side); outM(i, u, Bq.s, a, m2, side); fas.push({ i, u, v: m2, key: Aq.s.id + '|' + Bq.s.id }); continue; }
            if (kA === 'M' && Aq.s && kB !== 'L') { if (long && kB === 'B' && P.st.levatores_costarum_r && Aq.s.layer >= 4 && !ICOST.test(Aq.s.id || '')) outM(i, u, P.st.levatores_costarum_r.s, a, b2, side); else outM(i, u, Aq.s, a, b2, side); continue; }
            if (kB === 'M' && Bq.s && (kA === 'F' || kA === 'B')) { outM(i, u, Bq.s, a, b2, side); continue; }
            if (MED && kB === 'X') { const r = MED.split(u, kA); if (r != null && r > a + 0.06) { const t2 = Math.min(b2, r); dpush(DP.fat, 'mfat', i, u, a - 0.05, t2, DC.mfat, 0); /* the posterior mediastinum (round 3) */
              if (b2 > t2 + 0.06) { const e2 = [MED.split(u - FD / 2, kA), MED.split(u + FD / 2, kA)].filter(x => x != null && isFinite(x) && x > a && x < b2).concat(t2); dpush(DP.fasc, 'mpl', i, u, Math.max(a, Math.min(...e2) - 0.22), Math.min(b2, Math.max(...e2) + 0.22), DC.fasc, 0.02); dpush(DP.fat, 'pvs', i, u, t2 + 0.22, b2, DC.fat, 0); } continue; } } /* behind the line: the paravertebral space, ending at the pleura */
            dpush(DP.fat, 'pvs', i, u, a, b2, DC.fat, 0); /* the rest: fat of the space (beside the vertebral body, in the foramen, behind the rib) */
          } } }
      /* round 3 (anatomy minor 1): constructed on constructed, in rank. In each column a constructed piece never lies under a touching
         constructed piece of a deeper layer (e.g. longissimus under levatores on the bone next to the endpoint); where one does, it is
         drawn as that deeper muscle, so the deepest muscle lies on the bone */
      { const byI = new Map(); for (const q of iv) { const a = byI.get(q.i); if (a) a.push(q); else byI.set(q.i, [q]); }
        for (const L of byI.values()) { L.sort((x, y) => x.lo - y.lo); for (let j = L.length - 2; j >= 0; j--) { const lo = L[j], up = L[j + 1]; if (up.lo - lo.hi > 0.3) continue; const sl = sOfKey(lo.key), su = sOfKey(up.key);
          if (!sl || !su || sl.virt || su.virt || !(sl.layer < su.layer)) continue; P.con.area[lo.key] = (P.con.area[lo.key] || 0) - (lo.hi - lo.lo) * FD; P.con.area[up.key] = (P.con.area[up.key] || 0) + (lo.hi - lo.lo) * FD;
          lo.key = up.key; lo.c = up.c; lo.an = up.an; lo.own = up.own; } } }
      /* the dural sac and the cord (short axis), fitted in the canal found above */
      const SAC = {}; if (canal.length > 6) { const cc = canal.reduce((b3, q) => Math.abs(q[0] - mid) < Math.abs(b3[0] - mid) ? q : b3), lo = cc[1] + 1.0, hi = cc[2] - 2.6, cv = (lo + hi) / 2;
        const at = canal.filter(q => q[1] <= cv && q[2] >= cv).map(q => q[0]), ul = Math.min(...at), ur = Math.max(...at), hu = (ur - ul) / 2 - 1.3, hv = (hi - lo) / 2;
        if (hu > 5 && hv > 4.5) { const cu = (ul + ur) / 2, cw = Math.min(4.15, hu - 1.2), ch = Math.min(3.15, hv - 1.4), cy = Math.max(lo + 0.35 + 0.6 + ch, hi - 0.35 - 4.2 - ch);
          Object.assign(SAC, { cu, cv, hu, hv, cw, ch, cy }); } }
      P.canalAt = () => SAC.cu != null ? [SAC.cu, SAC.cv] : null;
      /* the intercostal nerve, artery and vein in each space of the long axis */
      const NVB = []; if (long) { const fatAt = (u, v) => { const j = Math.round((u - u0) / FD); return DP.fat.some(q => q.i === j && q.key === 'pvs' && v >= q.lo && v <= q.hi); }, fits = (u, v, r, mm = 0.25) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([du, dv]) => fatAt(u + du, v + dv)) && v + r + mm <= memDeep(u, r); /* round 5: in the fat and in front of the membrane */
        const fl2 = u => { const j = Math.round((u - u0) / FD); const f = DP.fasc.find(q => q.i === j); return f ? f.hi : NaN; };
        for (const L of SCTL) { const at = (D.nerve_crossings || []).filter(c => c.id === 'vr_t' + L.k + '_r' && c.draw).pop(); let nu, nvv, atlas = false;
          if (at && at.p[0] < L.A[0] + 2 && at.p[0] > L.B[0] - 2) { [nu, nvv] = at.p; atlas = true; } else { nu = L.A[0] - 2; const f = fl2(nu); nvv = isNaN(f) ? NaN : (lerp(L.B[1], L.A[1], (nu - L.B[0]) / (L.A[0] - L.B[0])) - 0.8 + f) / 2;
            /* round 5 (anatomy CR2): where the source membrane lies deeper than the ligament, the nerve goes in front of the membrane, just
               under it; if it does not fit there it is moved along the space (never behind the membrane) */
            if (!isNaN(nvv) && isFinite(memDeep(nu, 1.2))) { let got = null; for (const du of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6]) { const u2 = nu + du, f2 = fl2(u2), md = memDeep(u2, 1.2); if (isNaN(f2)) continue;
                const v2 = Math.min(isFinite(md) ? md - 0.12 - 1.15 : Infinity, (lerp(L.B[1], L.A[1], (u2 - L.B[0]) / (L.A[0] - L.B[0])) - 0.8 + f2) / 2); if (v2 - 1.15 - 0.05 >= f2 && fits(u2, v2, 1.15, 0.1)) { got = [u2, v2]; break; } }
              if (got) [nu, nvv] = got; else nvv = NaN; } }
          if (isNaN(nvv) || nu < win[0] + 2 || nu > win[2] - 2) continue; if (!atlas && !fits(nu, nvv, isFinite(memDeep(nu, 1.2)) ? 1.15 : 1.2, 0.1)) continue; const it = { k: L.k, n: [nu, nvv], atlas };
          /* the artery at the nerve or just caudal to it, the vein cranial to the artery; each in the fat close to the fascia (Cho 2021) */
          /* the pair is placed together: each artery position in turn, the vein then sought cranial to it; the first pair that fits in the fat
             is kept, else the first artery alone (where the bone above leaves no room for both, the vein is left out rather than forced) */
          const place = (r, us, a) => { for (const u2 of us) { const f = fl2(u2); if (isNaN(f)) continue; for (let dv = 0; dv <= 5; dv += 0.5) { const v2 = f + r + 0.45 + dv;
            if (v2 < nvv - 0.25 && fits(u2, v2, r + 0.15) && Math.hypot(u2 - nu, v2 - nvv) > r + 1.5 && (!a || Math.hypot(u2 - a[0], v2 - a[1]) > r + a[2] + 0.25)) return [u2, v2, r]; } } return null; }; /* round 3 (anatomy MA3): never behind the nerve */
          let first = null; for (const du of [-0.5, 0.3, -1.4, 1.0, -2.2, -3.0, -3.8]) { const a = place(0.9, [nu + du]); if (!a) continue; first = first || a;
            const v = place(1.1, [1.6, 2.2, 1.2, 2.9, 0.9, 3.6].map(d => a[0] + d), a); if (v) { it.a = a; it.v = v; break; } }
          /* round 3: where the space in front of the nerve is shallow (T7-T8 once the vessels may no longer lie behind the nerve), a smaller
             vein further cranially before none (drawing value 1.8 mm; stated in the build report) */
          if (!it.a) for (const du of [-0.5, 0.3, -1.4, 1.0, -2.2, -3.0, -3.8]) { const a = place(0.9, [nu + du]); if (!a) continue; const v = place(0.9, [1.6, 2.2, 2.9, 3.6, 4.3, 5.0].map(d => a[0] + d), a); if (v) { it.a = a; it.v = v; break; } }
          /* round 5 (anatomy CR2): where the space in front of the membrane is too shallow for the vessels to lie deeper than the nerve
             (T9 to T10, about 2.8 mm), they lie beside it at its depth, cranial to it (vein, artery, nerve from above, as in the costal
             groove; Gray's), never superficial to its centre */
          /* where the space slopes, "not superficial to the nerve" is judged across the local depth of the space: a vessel's place between
             the fascia (0) and the membrane (1) is never above the nerve's */
          const relD = (u2, v2) => { const f = fl2(u2), md = memDeep(u2, 0); return isFinite(md) && !isNaN(f) && md - f > 0.5 ? (v2 - f) / (md - f) : NaN; }, nRel = relD(nu, nvv); it.rel = nRel;
          const notAbove = (u2, v2) => { const q = relD(u2, v2); return isNaN(q) || isNaN(nRel) ? v2 <= nvv + 0.1 : q <= nRel + 0.05; };
          const placeS = (r, us, a) => { for (const u2 of us) { const f = fl2(u2); if (isNaN(f)) continue; for (let dv = 0; dv <= 3; dv += 0.25) { const v2 = f + r + 0.3 + dv;
              if (notAbove(u2, v2) && fits(u2, v2, r + 0.1, 0.12) && Math.hypot(u2 - nu, v2 - nvv) > r + 1.15 + 0.3 && (!a || Math.hypot(u2 - a[0], v2 - a[1]) > r + a[2] + 0.25)) return [u2, v2, r]; } } return null; };
          const veinS = a => { const us = [2.2, 2.6, 3.0, 3.6, 4.2].map(d => a[0] + d).concat([2.6, 3.0, 3.4, 4.0, 4.6].map(d => nu + d)); return placeS(1.1, us, a) || placeS(0.9, us, a) || placeS(0.7, us, a); }; /* 1.4 mm at the least, a drawing value, where the space is about 2.3 mm deep */
          if (!it.a && !first) { for (const du of [-2.4, 2.4, -2.8, 2.8, -3.2, 3.2, -3.8, 3.8, -4.4, 4.4]) { const a = placeS(0.9, [nu + du]); if (!a) continue; first = first || a; const v = veinS(a); if (v) { it.a = a; it.v = v; it.side = true; break; } }
            if (!it.a && first) { it.a = first; it.side = true; } }
          if (!it.a && first) it.a = first;
          if (it.a && !it.v) { const v = veinS(it.a); if (v) { it.v = v; it.side = true; } } /* a vein beside the nerve rather than none */
          NVB.push(it); } }
      /* round 5 (anatomy CR2): self-check: no nerve or vessel superficial to the source membrane or to the ligament (its centre never, its
         edge by no more than 0.25 mm) */
      for (const it of NVB) it.relOf = c => { const f = (() => { const j = Math.round((c[0] - u0) / FD); const q = DP.fasc.find(x => x.i === j); return q ? q.hi : NaN; })(), md = memDeep(c[0], 0); return isFinite(md) && !isNaN(f) && md - f > 0.5 ? (c[1] - f) / (md - f) : NaN; };
      P.nvbSup = []; for (const it of NVB) for (const [nm, c] of [['nerve', [it.n[0], it.n[1], 1.15]], ['artery', it.a], ['vein', it.v]]) { if (!c) continue; const md = memDeep(c[0], 0), q = sctlAt(c[0]);
        if (isFinite(md) && (c[1] > md || c[1] + c[2] > md + 0.25)) P.nvbSup.push(`T${it.k}-T${it.k + 1} ${nm} at u ${c[0].toFixed(1)}: centre v ${c[1].toFixed(2)}, membrane deep edge ${md.toFixed(2)}`);
        if (q && (c[1] > q.v - q.h || c[1] + c[2] > q.v - q.h + 0.25)) P.nvbSup.push(`T${it.k}-T${it.k + 1} ${nm} at u ${c[0].toFixed(1)}: centre v ${c[1].toFixed(2)}, ligament deep edge ${(q.v - q.h).toFixed(2)}`); }
      P.nvb = NVB;
      /* the sheets, in order: fat, ligaments, disc, canal, fascia and pleura, vessels and nerve; all beneath the muscles and bones drawn after */
      for (const k of ['lig', 'fasc']) DP[k] = DP[k].filter(q => q.hi - q.lo >= 1.5 || !['ct', 'fasc', 'mem', 'mpl'].includes(q.key) || DP[k].some(r => r !== q && r.key === q.key && Math.abs(r.i - q.i) === 1 && r.lo < q.hi + 0.3 && q.lo < r.hi + 0.3)); /* round 3 (quality minor 3): no lone thin specks */
      const uM = mkSheet(), uB = mkSheet(), dS = mkSheet(), lS = mkSheet(), xS = mkSheet(), fS = mkSheet(), nearJ = (q, r) => q.key === r.key && r.lo < q.hi + 0.3 && q.lo < r.hi + 0.3, spJ = q => [q.lo, q.hi];
      join(DP.mu, uM, nearJ, spJ); join(iv.map(q => Object.assign({}, q, { lift: false, r: false, l: false })), uM, (q, r) => r.lo < q.hi + 0.3 && q.lo < r.hi + 0.3, q => [q.lo, q.hi]); join(DP.bu, uB, nearJ, spJ); /* the constructed muscle too: what the fluid lifts leaves its own colour behind it, never a hole */ join(DP.fat, dS, nearJ, spJ); join(DP.lig, lS, nearJ, spJ); join(DP.disc, xS, nearJ, spJ); join(DP.fasc, fS, nearJ, spJ); const mS = mkSheet(); join(DP.med, mS, nearJ, spJ);
      for (const L of SCTL) { const cs = (L.cols || []).sort((x, y) => x[0] - y[0]); if (cs.length < 3) continue; const ring = cs.map(q => [q[0], q[2]]).concat(cs.slice().reverse().map(q => [q[0], q[1]]));
        addPoly(lS, ring, null, DC.sctl, L.ang, null); L.area = cs.reduce((t, q) => t + (q[2] - q[1]) * FD, 0); }
      P.deep = { area: {}, DP, SCTL }; for (const k in DP) if (k !== 'mu' && k !== 'bu' && k !== 'med') for (const q of DP[k]) P.deep.area[q.key] = (P.deep.area[q.key] || 0) + (q.hi - q.lo) * FD; P.deep.area.sctl = SCTL.reduce((t, L) => t + (L.area || 0), 0);
      const ell = (cx, cy, rx, ry, m = 56) => { const o = []; for (let j = 0; j < m; j++) { const t = j / m * Math.PI * 2; o.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); } return o; };
      const cS = mkSheet(); if (SAC.cu != null) { const { cu, cv, hu, hv, cw, ch, cy } = SAC, R0 = ell(cu, cv, hu, hv), R1 = ell(cu, cv, hu - 0.35, hv - 0.35), CD = ell(cu, cy, cw, ch);
        /* round 3 (quality minor 2): each layer an annulus round the next, so no layer is drawn over another (the streaks in the CSF were
           two polygons fighting at one depth); grey matter a grey-pink, not red */
        addPoly(cS, R0, [R1], rgb('#E2DDD2'), 2.5, null); addPoly(cS, R1, [CD], rgb('#B4CFE3'), 2.5, null);
        /* grey matter (round 2: an H, not a blot): thin dorsal horns reaching back towards the surface, the small lateral horn of the
           thoracic cord, slender ventral horns, joined across the middle by the grey commissure round the central canal (shape illustrative) */
        const GH = [[0.0, 0.1], [0.1, 0.12], [0.17, 0.3], [0.24, 0.56], [0.31, 0.8], [0.37, 0.84], [0.36, 0.7], [0.3, 0.46], [0.26, 0.22], [0.31, 0.1], [0.42, 0.04], [0.43, -0.03], [0.33, -0.08], [0.36, -0.22], [0.4, -0.42], [0.37, -0.6], [0.28, -0.66], [0.19, -0.56], [0.15, -0.34], [0.1, -0.14], [0.0, -0.12]];
        const gp = GH.map(([x, y]) => [cu + x * cw, cy + y * ch]).concat(GH.slice(1, -1).reverse().map(([x, y]) => [cu - x * cw, cy + y * ch])), cc = ell(cu, cy, 0.18, 0.18, 12);
        addPoly(cS, CD, [gp], rgb('#F1ECE2'), 2.5, null); addPoly(cS, gp, [cc], rgb('#C4B1AE'), 2.5, null); addPoly(cS, cc, null, rgb('#B4CFE3'), 2.5, null); }
      /* the intercostal bundle drawn as tissue (round 2, quality check M2; no outlines, no flat discs): sizes are the stated diameters
         (nerve 2.3, artery 1.8, vein about 2.2 mm), drawing values listed in the build report. Nerve: fascicles, each in its pale
         perineurium, in a cream epineurium. Artery: a thick muscular wall round a small lumen. Vein: a thin wall round a wide lumen,
         an oval as it lies flattened in the fat. A nerve drawn by NORA² rather than taken from the atlas has a broken pale ring. */
      const vS = mkSheet(), circ2 = (c, r, m = 32) => ell(c[0], c[1], r, r, m), SM = 2.5;
      for (const it of NVB) { if (it.v) { const [x, y, r] = it.v; addPoly(vS, ell(x, y, r * 1.14, r * 0.78, 40), [ell(x, y, r * 1.14 - 0.1, r * 0.78 - 0.1, 40)], rgb('#8F93C4'), SM, null); addPoly(vS, ell(x, y, r * 1.14 - 0.1, r * 0.78 - 0.1, 40), null, rgb('#3E4285'), SM, null); }
        if (it.a) { const [x, y, r] = it.a, A4 = [[r, '#E6C3B7'], [r - 0.08, '#BD5E57'], [r * 0.62, '#EFD3CB'], [r * 0.62 - 0.06, '#8A1D24']]; A4.forEach(([rr, hx], j) => addPoly(vS, circ2(it.a, rr), A4[j + 1] ? [circ2(it.a, A4[j + 1][0])] : null, rgb(hx), SM, null)); }
        nerveX(vS, it.n, 1.15, !it.atlas, null); }
      /* the posterior mediastinum (round 3): placed against the source outlines of bone and lung, sizes and sources in the note above */
      P.med = null; if (MED) {
        const dSg = (q, a, b3) => { const dx = b3[0] - a[0], dy = b3[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(a[0] + t * dx - q[0], a[1] + t * dy - q[1]); };
        const inR = (q, R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b3 = R[j]; if ((a[1] > q[1]) !== (b3[1] > q[1]) && q[0] < (b3[0] - a[0]) * (q[1] - a[1]) / (b3[1] - a[1]) + a[0]) c = !c; } return c; };
        const dP = (q, polys) => { let d = 1e9; for (const R of polys) { if (inR(q, R)) return -1; for (let i = 0; i < R.length; i++) d = Math.min(d, dSg(q, R[i], R[(i + 1) % R.length])); } return d; };
        const bone = [].concat(...ST.filter(x => ['vertebra', 'disc', 'rib'].includes(x.s.kind)).map(x => x.polys.map(q => q.P))), lung = [].concat(...ST.filter(x => x.s.kind === 'pleura').map(x => x.polys.map(q => q.P)));
        const best = (u0b, u1b, r, gB, gL, ok) => { let o = null; for (let u = u0b; u <= u1b + 1e-6; u += 0.5) for (let v = MED.CR[1] + 4; v >= vb + r; v -= 0.5) { if (o && v <= o[1]) break; const q = [u, v];
          if (ok && !ok(q)) continue; if (dP(q, bone) >= r + gB && dP(q, lung) >= r + gL) { o = [u, v]; break; } } return o; };
        const ao = MED.AO, az = MED.AZ; /* round 4: the atlas sections (above), not a search */
        const ell2 = (c, rx, ry, m = 48) => ell(c[0], c[1], rx, ry, m);
        let oe = null; for (const rx of [7.4]) { for (let k = 0; k <= 16 && !oe; k++) { const du = (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 0.5, c = [mid + du, (MED.front0 || MED.CR[1] - 10) - 3.4 - 5];
          const ring = ell2(c, rx, 5, 40); if (ring.every(q => dP(q, bone) >= 0.5 && dP(q, lung) >= 0.5 && !MED.inEll(q, ao, 0.4) && !MED.inEll(q, az, 0.5))) oe = [c[0], c[1], rx, 5]; } if (oe) break; }
        let td = null; if (oe) for (const du of [2.5, 2, 3, 1.5, 3.5, 1, 0.5, 0]) { const u = oe[0] + du, f = MED.front(u); if (isNaN(f)) continue; const ot = oe[1] + 5 * Math.sqrt(Math.max(0, 1 - ((u - oe[0]) / oe[2]) ** 2)), q = [u, (f + ot) / 2];
          if (f - ot > 2.6 && dP(q, bone) >= 1.15 && !MED.inEll(q, ao, 1.2) && !MED.inEll(q, az, 1.2)) { td = q; break; } }
        /* each layer an annulus round the next (no polygon drawn over another on the same sheet, so no flicker between them) */
        const nest = (c, layers, m) => layers.forEach(([rx, ry, hex], j) => { const nx = layers[j + 1]; addPoly(vS, ell2(c, rx, ry, m), nx ? [ell2(c, nx[0], nx[1], m)] : null, rgb(hex), SM, null); });
        const nestE = (E, layers, m) => layers.forEach(([d, hex], j) => { const nx = layers[j + 1]; addPoly(vS, MED.rell(E.c, E.a - d, E.b - d, E.t, m), nx ? [MED.rell(E.c, E.a - nx[0], E.b - nx[0], E.t, m)] : null, rgb(hex), SM, null); });
        nestE(ao, [[0, '#E6D0C2'], [0.45, '#CB8B80'], [2.25, '#EBD6CC'], [2.4, '#7C1B22']], 80); /* adventitia, media, intima, blood: wall 2.4 mm (Liu 2015) */
        nestE(az, [[0, '#A2A9C4'], [0.45, '#7B84AE'], [0.6, '#2F3B7A']], 64); /* round 4 (quality minor 3): a blue-grey wall with a thin inner layer round the lumen (wall thickness illustrative) */
        if (oe) nest([oe[0], oe[1]], [[oe[2], 5, '#B5716B'], [oe[2] - 2.2, 2.9, '#E2B5AD'], [oe[2] - 4.4, 0.4, '#5C2A2F']], 56); /* muscle coat, mucosa and submucosa, the collapsed lumen */
        if (td) nest(td, [[1.0, 1.0, '#A8987A'], [0.78, 0.78, '#D9CDB4'], [0.62, 0.62, '#F6F0E0']], 28); /* round 4 (quality minor 3): a visible wall ring round pale lymph (illustrative) */
        const r2 = v => +v.toFixed(2), eArr = E => [r2(E.c[0]), r2(E.c[1]), r2(E.a), r2(E.b), r2(E.t)];
        /* round 4 (anatomy MA1): the thickness of mediastinal fat behind the aorta, column by column, where the aorta is more than 3 mm deep */
        let retro = 0, retroU = null; for (let u = ao.c[0] - ao.b; u <= ao.c[0] + ao.b; u += FD) { const tp = MED.topOf(ao, u); if (isNaN(tp)) continue; const bt = 2 * ao.c[1] - tp; if (tp - bt < 3) continue;
          let th = 0; for (const q of DP.fat) if (q.key === 'mfat' && Math.abs(q.u - u) < FD / 2 && q.hi > tp) th += q.hi - Math.max(q.lo, tp); if (th > retro) { retro = th; retroU = u; } }
        P.med = { ao: eArr(ao), aoNudge: ao.nudge, aoMoved: ao.m, aoUnfit: !!ao.unfit, az: eArr(az), atlas: MED.ATL, oe, td: td && [td[0], td[1], 1.0], CR: MED.CR, CL: MED.CL, P0: MED.P0, P1: MED.P1, front0: MED.front0,
          /* the check (round 3): no paravertebral fat in front of the anterior surface of the vertebral body or across the line into the mediastinum */
          pvsForward: DP.fat.filter(q => q.key === 'pvs' && q.u >= MED.P0[0] - 10 && q.u <= MED.P1[0] + 10 && (q.lo < MED.front0 - 0.1 || (() => { const b3 = MED.bnd(q.u); return b3 != null && q.lo < b3 - 0.4; })())).map(q => [+q.u.toFixed(1), +q.lo.toFixed(1)]),
          retro: r2(retro), retroU: retroU == null ? null : r2(retroU),
          /* nothing of the mediastinum inside bone or lung (each outline tested round its rim) */
          clash: [['aorta', ao], ['azygos', az]].filter(([, E]) => MED.rell(E.c, E.a, E.b, E.t, 96).some(q => dP(q, bone) < 0 || dP(q, lung) < 0)).map(q => q[0]).concat(td && (dP(td, bone) < 1 || dP(td, lung) < 1) ? ['duct'] : []) };
      }
      lay(uM, 1, null, true); { const m = lay(uB, 2, null, true); if (m) m.userData.rigid = true; }
      lay(mS, 6, null, false); P.deepM = [lay(dS, 0, null, true), lay(lS, 8, null, true), lay(xS, 2, null, true), lay(cS, 8, null, true), lay(fS, 8, null, true), lay(vS, 8, null, true)]; for (const k of [2, 3]) if (P.deepM[k]) P.deepM[k].userData.rigid = true;
      /* the widest piece of a deep structure in a range of u, for a label */
      P.deepAt = (key, ur) => { let best = null, bw = 0; for (const k of ['fat', 'lig', 'disc', 'fasc']) for (const q of DP[k]) if (q.key === key && q.u >= ur[0] && q.u <= ur[1] && q.hi - q.lo > bw) { bw = q.hi - q.lo; best = [q.u, (q.lo + q.hi) / 2]; } return best; };
      join(iv, CS, (q, r) => r.lo < q.hi + 0.3 && q.lo < r.hi + 0.3, q => [q.lo, q.hi]);
      /* what the cut shows at a point: the source outline if one lies there, else the constructed muscle (the needle's layers use it) */
      { const byI = new Map(); for (const q of iv) { const a = byI.get(q.i); if (a) a.push(q); else byI.set(q.i, [q]); }
        P.drawnAt = (u, v) => { const i = Math.round((u - u0) / FD); if (i < 0 || i >= n) return null; for (const q of col[i] || []) if (v >= q.lo && v <= q.hi) return q.s.id;
          for (const q of byI.get(i) || []) if (v >= q.lo && v <= q.hi) return q.key; return null; }; }
      const FC = [0.97, 0.86, 0.80]; for (const f of fas) { f.c = FC; f.an = 0.95; f.lift = false; f.own = null; }
      /* round 3 (quality minor 3): a fascial plane one column wide, with no neighbour of its own on either side, drew as a pale speck or a
         square stub in the muscle; such lone pieces are left out */
      const nb = (L, q, ok) => L.some(r => r !== q && r.key === q.key && Math.abs(r.i - q.i) === 1 && ok(q, r)), fasK = fas.filter(f => nb(fas, f, (q, r) => Math.abs(q.v - r.v) < 1.2));
      join(fasK.filter(f => !nearCorner([f.u, f.v])), FS, (q, r) => Math.abs(q.v - r.v) < 1.2, q => [q.v - 0.21, q.v + 0.21]);
      /* a point well inside a constructed piece, for a label: the widest piece of a muscle in a range of u */
      /* AUTOMATED CHECKS (round 2; read by docs/nora2-ai/checks/check_esp3d.mjs through window.__esp3d.checks()):
         - layer order: no constructed piece of muscle of layer n under a source outline of a deeper layer, nor over one of a more
           superficial layer, in its column; the source outlines' own order is listed apart (the source is never changed);
         - proportions: muscle thickness by group (trapezius, rhomboids, erector spinae, other) in a column, source and constructed */
      { const lay2 = [], src2 = [], badS = new Set(); /* source outlines out of order or intersecting one of another layer: a defect of the source meshes, listed apart */
        for (let i = 0; i < n; i++) { const m2 = (col[i] || []).filter(q => q.s.kind === 'muscle').sort((a, b) => b.hi - a.hi);
          for (let j = 0; j < m2.length; j++) for (let k = j + 1; k < m2.length; k++) { const A2 = m2[j], B2 = m2[k]; if (A2.s.layer === B2.s.layer) continue; const ov = B2.hi > A2.lo + 0.05, inv = !ov && B2.s.layer < A2.s.layer;
            if (ov || inv) { badS.add(A2); badS.add(B2); src2.push({ u: +(u0 + i * FD).toFixed(2), upper: A2.s.id, lower: B2.s.id, kind: ov ? 'intersect' : 'order' }); } } }
        for (const q of iv) { const s2 = sOfKey(q.key); if (!s2 || s2.virt) continue; const L2 = s2.layer;
          for (const r of col[q.i] || []) { if (r.s.kind !== 'muscle' || r.s.id === s2.id || badS.has(r)) continue; const ab = r.lo >= q.hi - 0.05, be = r.hi <= q.lo + 0.05;
            if ((ab && r.s.layer > L2) || (be && r.s.layer < L2)) { lay2.push({ u: +q.u.toFixed(2), con: q.key, layer: L2, lo: +q.lo.toFixed(2), hi: +q.hi.toFixed(2), src: r.s.id, srcLayer: r.s.layer, where: ab ? 'under' : 'over' }); break; } } }
        /* round 3 (anatomy minor 1): constructed against constructed too, every column */
        { const byI = new Map(); for (const q of iv) { const s2 = sOfKey(q.key); if (!s2 || s2.virt) continue; const a = byI.get(q.i); if (a) a.push([q, s2]); else byI.set(q.i, [[q, s2]]); }
          for (const L of byI.values()) for (const [q, s2] of L) for (const [r, t2] of L) if (r !== q && r.lo >= q.hi - 0.05 && t2.layer > s2.layer) { lay2.push({ u: +q.u.toFixed(2), con: q.key, layer: s2.layer, lo: +q.lo.toFixed(2), hi: +q.hi.toFixed(2), src: '+' + r.key, srcLayer: t2.layer, where: 'under constructed' }); break; } }
        const gOf = id => /^trapezius/.test(id) ? 'trapezius' : /^rhomboid/.test(id) ? 'rhomboid' : /^(spinalis|longissimus|iliocostalis)/.test(id) ? 'erector' : 'other';
        P.checks = { layerOrder: lay2, sourceOrder: src2, column: u => { const i = Math.round((u - u0) / FD); return (col[i] || []).map(q => [q.s.id, +q.lo.toFixed(2), +q.hi.toFixed(2)]).concat(iv.filter(q => q.i === i).map(q => ['+' + q.key, +q.lo.toFixed(2), +q.hi.toFixed(2)])).sort((a, b) => b[2] - a[2]); }, groups: u => { const i = Math.round((u - u0) / FD), o = { trapezius: 0, rhomboid: 0, erector: 0, other: 0, src: { trapezius: 0, rhomboid: 0, erector: 0, other: 0 } }; if (i < 0 || i >= n) return o;
          for (const q of col[i] || []) if (q.s.kind === 'muscle') { const g = gOf(q.s.id), t = q.hi - q.lo; o[g] += t; o.src[g] += t; }
          for (const q of iv) if (q.i === i) { const g = /^con_/.test(q.key) ? 'other' : gOf(q.key); o[g] += q.hi - q.lo; } return o; } }; }
      P.conPoint = (re, ur) => { let best = null, bw = 0; for (const q of iv) if (re.test(q.key) && q.u >= ur[0] && q.u <= ur[1] && q.hi - q.lo > bw) { bw = q.hi - q.lo; best = [q.u, (q.lo + q.hi) / 2]; } return best; }; }
    P.conM = lay(CS, 1, null, true); lay(FS, 6);
    const mus = mkSheet(), peri = mkSheet(), lung = mkSheet(), pl = mkSheet(), plw = mkSheet(), lig = mkSheet(), bone = mkSheet(), rimS = mkSheet();
    for (const x of ST) {
      const s = x.s, k = s.kind;
      if (k === 'muscle') { /* the true cut of the source mesh (colour and grain: mcol, man above) */
        const c = mcol(s), lift = s.layer === 4 && s.side === 'r', an = man(s.layer);
        for (const p of x.polys) { addPoly(mus, p.P, p.holes, c, an, s.id, lift); const per = perim(p.P);
          if (per >= 6 && 2 * p.area / per >= 0.5) addBand(peri, p.P, true, 0, Math.min(0.3, Math.sqrt(p.area) * 0.08) * sgn(p.P), [0.93, 0.77, 0.70], 0.4, 0.4, s.id, lift, (a, b) => onWin(a, b) || nearCorner(a) || nearCorner(b)); } /* the edge of the source mesh: fainter than the fascia drawn between two muscles; round 2 (quality check minor 1): no outline on fragments under 6 mm round or thinner than 0.5 mm (they read as scratches), and none within 3 mm of the endpoint corner */
      } else if (k === 'pleura') for (const p of x.polys) { const sg = sgn(p.P); addPoly(lung, p.P, p.holes, [1, 1, 1], 0, s.id); addBand(pl, p.P, true, -0.12 * sg, 0.8 * sg, [1, 0.955, 0.93], 1, 1, s.id, false, onWin); addBand(plw, p.P, true, -1.5 * sg, 0.9 * sg, rgb(WARN_COL), 0.85, 0.85, s.id, false, onWin); }
      else if (s.lines) { for (const l of s.lines) if (l.length > 1) addBand(lig, l, false, -0.2, 0.2, [0.93, 0.90, 0.83], 0.95, 0.95, s.id); }
      else if (k !== 'skin') { const soft = k === 'disc' || k === 'cartilage';
        for (const p of x.polys) { const sg = sgn(p.P); addPoly(bone, p.P, p.holes, [1, 1, 1], soft ? 1 : 0, s.id); if (!soft) addBand(rimS, p.P, true, 0, Math.min(0.95, Math.sqrt(p.area) * 0.17) * sg, rgb('#F3F1EC'), 1, 1, s.id, false, onWin); addBand(rimS, p.P, true, -0.06 * sg, 0.14 * sg, rgb('#B9B4A8'), 1, 1, s.id, false, onWin); } }
    }
    P.mus = lay(mus, 1, null, true); P.peri = lay(peri, 6); for (const m of [lay(lung, 3, { uWarn: P.uWarn }, true), lay(pl, 6, { uWarn: P.uWarn }), lay(plw, 6, { uA: P.uWarnA })]) if (m) m.userData.rigid = true; lay(lig, 6);
    /* local anaesthetic: a layer between the deep face of erector spinae and what lies beneath it; rebuilt as it grows (updateLA) */
    const er = rings(s => s.kind === 'muscle' && s.layer === 4 && s.side === 'r'), under = rings(s => s.polygons && s.kind !== 'skin' && s.kind !== 'pleura' && !(s.kind === 'muscle' && s.layer <= 4));
    const L = P.la = { u0: -85, du: 0.5, n: 341, d: new Float32Array(341), ok: new Uint8Array(341), floor: new Float32Array(341), off: -0.8 + 0.04 * order, T: () => 0 };
    for (let i = 0; i < L.n; i++) { const c = spansAt(er, L.u0 + i * L.du).map(q => q[0]).filter(v => v > -14 && v < 32), e = P.esDeep(L.u0 + i * L.du); if (e != null) c.push(e); if (c.length) { L.d[i] = Math.min(...c); L.ok[i] = 1; } } /* the deep face of erector spinae, constructed depth included */
    { let last = -1; for (let i = 0; i < L.n; i++) { if (L.ok[i]) { if (last < 0) for (let j = 0; j < i; j++) L.d[j] = L.d[i]; last = i; } else if (last >= 0) L.d[i] = L.d[last]; }
      const d0 = Float32Array.from(L.d); for (let i = 0; i < L.n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 3); j <= Math.min(L.n - 1, i + 3); j++) { s += d0[j]; c++; } L.d[i] = s / c; }
      for (let i = 0; i < L.n; i++) { const t = spansAt(under, L.u0 + i * L.du).map(q => q[1]).filter(v => v <= L.d[i] + 0.5); L.floor[i] = Math.min(L.d[i], t.length ? Math.max(...t) : -1e3); }
      const g = new THREE.BufferGeometry(), idx = [], par = new Float32Array(L.n * 2); for (let i = 0; i < L.n; i++) { par[i * 2 + 1] = 1; if (i < L.n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L.n * 6), 3)); g.setAttribute('cuv', new THREE.BufferAttribute(new Float32Array(L.n * 4), 2)); g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(L.n * 6), 3)); g.setAttribute('par', new THREE.BufferAttribute(par, 1)); g.setIndex(idx);
      L.mesh = new THREE.Mesh(g, mat(5)); L.mesh.renderOrder = 10 + order; L.mesh.frustumCulled = false; L.mesh.visible = false; L.mesh.raycast = () => {}; P.sec.add(L.mesh); order++; }
    const rig = m => { if (m) m.userData.rigid = true; return m; }; rig(lay(bone, 2, null, true)); rig(lay(rimS, 6)); lay(skn, 4, null, true); /* round 5: the skin band on the cut opens the skin card */
    /* nerves where they meet this plane: a dot for an atlas path that passed its checks; broken marks for anything drawn by NORA² */
    const nv = mkSheet(), NC = rgb(NERVE_COL), circ = (c, r, a0 = 0, a1 = Math.PI * 2, n = 22) => { const o = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; o.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); } return o; };
    for (const c of D.nerve_crossings || []) { if (!c.draw) continue; P.nerveAt[c.id] = c.p;
      nerveX(nv, c.p, 1.15, /construct/i.test(c.origin || ''), c.id, NC); }
    for (const q of D.nerve_projections || []) { const a = q.points[0], b = q.points[q.points.length - 1], Ld = Math.hypot(b[0] - a[0], b[1] - a[1]), at = s => [a[0] + (b[0] - a[0]) * s / Ld, a[1] + (b[1] - a[1]) * s / Ld]; P.nerveAt[q.id] = at(Ld / 2); (P.nerveAlt || (P.nerveAlt = {}))[q.id] = [0.2, 0.35, 0.65, 0.8, 0.1, 0.9].map(f => at(Ld * f)); /* round 5: other points on the same drawn ramus for its label */
      for (let s = 0; s < Ld; s += 2.7) addBand(nv, [at(s), at(Math.min(Ld, s + 1.7))], false, -0.42, 0.42, NC, 2.5, 2.5, q.id); }
    lay(nv, 8, { uA: P.uNerve });
    /* the endpoint, marked on the outline of the T5 process: gold along the curved corner, red along the flat top */
    const t5 = P.st.t5 && (P.st.t5.polys.find(p => inPoly(p.P, 0, 0)) || P.st.t5.polys[0]);
    const arc = (pt, half, col, uni) => { if (!t5) return; const R = t5.P, n = R.length, sg = sgn(R); let i0 = 0, bd = 1e9; R.forEach((p, i) => { const d = Math.hypot(p[0] - pt[0], p[1] - pt[1]); if (d < bd) { bd = d; i0 = i; } });
      const walk = dir => { const o = []; let acc = 0, i = i0; while (acc < half && o.length < n / 2) { const j = (i + dir + n) % n; acc += Math.hypot(R[j][0] - R[i][0], R[j][1] - R[i][1]); o.push(R[j]); i = j; } return o; };
      const S = mkSheet(); addBand(S, walk(-1).reverse().concat([R[i0]], walk(1)), false, -0.2 * sg, -0.8 * sg, rgb(col), 1, 1, 't5'); const am = lay(S, 6, { uA: uni }); if (am) am.userData.rigid = true; };
    for (const np of D.needle_paths || []) {
      const mk = q => { const e = q.entry, t = q.tip, Ln = Math.hypot(t[0] - e[0], t[1] - e[1]); return { id: q.id, entry: e, tip: t, contact: q.contact, hub: q.hub_direction, L: Ln, dir: [(t[0] - e[0]) / Ln, (t[1] - e[1]) / Ln] }; };
      const p = mk(np), cr = np.crosses_from_skin || [], mid = re => { const c = cr.filter(x => re.test(x.id)); return c.length ? (Math.min(...c.map(x => x.enters_mm)) + Math.max(...c.map(x => x.leaves_mm))) / 2 : null; };
      p.flat = np.flat_top_contrast ? mk(np.flat_top_contrast) : null; p.corner = (((D.t5_process || {}).corners || []).find(c => c.id === np.endpoint_landmark) || { p: np.contact }).p;
      p.at = { idle: -14, skin: 5, trapezius: mid(/^trapezius/), rhomboid: mid(/^rhomboid/), erector: mid(/^(longissimus|iliocostalis|spinalis)/), contact: p.L, inject: p.L, spread: p.L, flatTop: p.L };
      let prev = 3.5; for (const k of ['trapezius', 'rhomboid', 'erector']) { if (p.at[k] == null) p.at[k] = (prev + p.L) / 2; prev = p.at[k]; }
      /* the layers this needle pushes before it pierces them (indentation, illustrative): the skin, then the fascia of trapezius, rhomboid
         and erector spinae where the path first enters each; the deep face of erector spinae lies on the bone and is not pierced */
      /* where the path first meets each muscle as drawn (its outline or the depth constructed for it), else the source crossing */
      const ent = re => { if (P.drawnAt) for (let s = 0; s < p.L; s += 0.1) { const id = P.drawnAt(p.entry[0] + p.dir[0] * s, p.entry[1] + p.dir[1] * s); if (id && re.test(id)) return +s.toFixed(1); }
        const c = cr.filter(x => re.test(x.id)); return c.length ? Math.min(...c.map(x => x.enters_mm)) : NaN; };
      p.layers = indentLayers([{ s: 0, give: 4, keep: 0.3, floor: 0.3 }, { s: ent(/^trapezius/), give: 3, keep: 0.3 }, { s: ent(/^rhomboid/), give: 3, keep: 0.3 }, { s: ent(/^(longissimus|iliocostalis|spinalis)/), give: 3, keep: 0.3 }].filter(L => L.s < p.L - 2.5));
      p.uArc = { value: 0 }; arc(p.corner, 2.6, C.gold, p.uArc); P.paths[np.id] = p;
    }
    P.flatTop = ((D.t5_process || {}).flat_top || { p: [0, 5] }).p; arc(P.flatTop, 2.0, WARN_COL, P.uFlat);
    for (const m of [P.mus, P.peri, P.conM]) if (m) { const S = m.userData.S, ids = []; for (let i = 0; i < S.lift.length; i++) if (S.lift[i]) ids.push(i); P.lifts.push({ m, ids }); }
    /* before the cut opens: where the plane meets bone and skin, as bright lines in the colour of the plane (seen through the body) */
    const ln = mkSheet(), pc = rgb(PLANE_COL[pn]).map(v => v * 0.45 + 0.55), lim = long ? [win[0] + 8, win[2] - 8] : [-118, 66];
    for (const x of ST) if (['vertebra', 'rib', 'scapula'].includes(x.s.kind)) for (const p of x.polys) if (p.P.every(q => q[0] > lim[0] && q[0] < lim[1] && q[1] > win[1] + 4)) addBand(ln, p.P, true, -0.3, 0.3, pc, 0.95, 0.95, x.s.id, false, onWin);
    for (const R of skR) addBand(ln, R, true, -0.35, 0.35, pc, 0.8, 0.8, 'skin', false, (a, b) => onWin(a, b) || Math.min(a[0], b[0]) < lim[0] || Math.max(a[0], b[0]) > lim[1] || Math.min(a[1], b[1]) < -40);
    const lmat = mat(6, { uA: P.uLines, uFade: { value: new THREE.Vector4(0, 0, 0, 0) } }); lmat.depthTest = false; lmat.depthWrite = false; const lm = sheetMesh(ln, to3, 0, lmat); lm.renderOrder = 6; lm.raycast = () => {}; P.lines.add(lm);
    /* the skin under the probe: a straight line fitted over the width of the footprint */
    { const xs = [], ys = []; for (let u = -24; u <= 24; u += 2) { const v = top(skR, u, null); if (v != null) { xs.push(u); ys.push(v); } } const n = xs.length || 1, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n; let sxx = 0, sxy = 0; xs.forEach((x, i) => { sxx += (x - mx) * (x - mx); sxy += (x - mx) * (ys[i] - my); });
      const slope = sxx ? sxy / sxx : 0; P.skin = { slope, v0: xs.length ? my - slope * mx : 45, top: u => top(skR, u, 45) }; }
    { const LR = rings(s => s.kind === 'pleura' && s.side !== 'l'); P.lungTop = u => top(LR, u, -20); P.lungAt = u => top(LR, u, null); } P.rings = id => (P.st[id] ? P.st[id].polys.map(p => p.P) : []);
    P.defo = P.sec.children.filter(m => m.userData.S && !m.userData.rigid); /* what the needle may indent: every cut face but bone, lung and the marks on bone */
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
    else { /* round 2 (function check m8): the pale flat-top needle gets a dark edge too, so it stands off red muscle */
      const dark = new THREE.MeshBasicMaterial({ color: 0x2a0d12, side: THREE.BackSide, transparent: true, opacity: 0.85, depthWrite: false });
      for (const m of [tip, shaft]) { const h = new THREE.Mesh(m.geometry, dark); h.scale.set(1, 1.6, 1.6); m.add(h); } }
    grp.traverse(o => { o.raycast = () => {}; if (ghost) o.renderOrder = 46; }); grp.visible = false; B.grp.add(grp); return { grp, tip, shaft, hub };
  }
  /* the needle lies in the plane along its path; adv = how far the point has travelled from the skin (mm); rr = drawn radius */
  function placeNeedle(nd, P, q, adv, rr, off) {
    const NL = 80, tu = q.entry[0] + q.dir[0] * adv, tv = q.entry[1] + q.dir[1] * adv;
    _X.copy(P.U).multiplyScalar(q.hub[0]).addScaledVector(P.V, q.hub[1]).normalize(); _Z.copy(P.N); _Y.crossVectors(_Z, _X);
    P.to3(tu, tv, off, nd.grp.position).addScaledVector(_Y, -rr); nd.grp.quaternion.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
    nd.tip.scale.setScalar(rr); nd.shaft.position.x = 9 * rr; nd.shaft.scale.set(NL - 9 * rr, rr, rr); nd.hub.position.x = NL; nd.hub.scale.setScalar(clamp(rr / 0.55, 1, 2.2));
  }
  /* THE TIP, MAGNIFIED (round 2, function check M2; his dictum: missing indentation is a major fault). While the needle goes from the skin
     to erector spinae, a square inset shows the tip at 12 px per mm (the main view is 1.4 to 3 px per mm), seen from the same side as
     the main camera and following the tip, so each tent, pop and dimple can be seen. The needle is drawn at 0.9 mm across in the inset
     (in the main view it is widened to stay visible). The inset sits in the corner of the stage farthest from the tip that is clear of the
     badge, card, caption and compass; labels keep clear of it. */
  const loupeCam = new THREE.PerspectiveCamera(16, 1, 1, 4000), LP = { x: 0, y: 0, on: false }, _lt = new V3(), _ld = new V3(), _vp = new THREE.Vector4(), LOUPE_PPM = 12;
  /* round 3 (function mn-4): driven by the tip depth as well as the phase, so a single press of Contact, Inject or Spread from Needle out
     shows the inset while the tip goes from the skin into erector spinae */
  function loupeWant() { const ph = st.needle; if (!st.block || !B.ready || B.lag || A.adv.v <= -12 || A.flat.v > 0.01 || A.axis.v !== A.axis.to || (st.cut && A.cut.v <= 0.95 && A.cut.v >= 0.02)) return false;
    if (['skin', 'trapezius', 'rhomboid', 'erector'].includes(ph)) return true; const path = curPath(curPlane()), e = path.at && path.at.erector; return e != null && A.adv.to > A.adv.v + 0.05 && A.adv.v < e + 1; }
  /* round 4 (function MA-2, quality MAJOR-1, mn-3; his dictum): the inset is placed again whenever the phase, the caption strip, the card or
     the key changes size, and never over any of them, nor over the tip, the tissue 3 mm ahead of it, the curved corner or the T5 target.
     Where no place is clear at full size it shrinks, to 110 px at least, trying the band above the strip too; if still none is clear it
     stays hidden for that moment rather than cover the strip. */
  function loupePlace() { const lo = $('.esp3d-loupe'), w = stage.clientWidth, h = stage.clientHeight, P = curPlane(), path = curPath(P), s2 = clamp(A.adv.v, 0, path.L), base = el.classList.contains('narrow') ? 132 : 208;
    const pt = s => project(P.to3(path.entry[0] + path.dir[0] * s, path.entry[1] + path.dir[1] * s, 0, _lt), []), tp = pt(s2), sr = stage.getBoundingClientRect(), occ = [];
    for (const q of ['.esp3d-badge', '.esp3d-card', '.esp3d-phase', '.esp3d-comp', '.esp3d-key']) { const e = $(q); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (r.width) { const b = [r.left - sr.left, r.top - sr.top, r.width, r.height]; b.strip = q === '.esp3d-phase'; occ.push(b); } }
    const t5 = (cutLabelDefs(P, path).find(d => d.key === 'tp5') || {}).uv, keep = [tp, pt(Math.min(path.L, s2 + 3)), path.corner && project(P.to3(path.corner[0], path.corner[1], 0, _lt), []), t5 && project(P.to3(t5[0], t5[1], 0, _lt), [])].filter(Boolean);
    const strip = occ.find(b => b.strip), sizes = [base, Math.round(base * 0.85), Math.round(base * 0.72), 110].filter((v, i, L) => v >= 110 && L.indexOf(v) === i);
    for (const sz of sizes) { const m = 10, cand = []; for (const fx of [0, 0.25, 0.5, 0.75, 1]) { for (const fy of [0, 0.2, 0.4, 0.6, 0.8, 1]) cand.push([m + fx * (w - sz - 2 * m), m + fy * (h - sz - 2 * m), fx !== 0.5 && (fy === 0 || fy === 1) ? 60 : 0]); if (strip) cand.push([m + fx * (w - sz - 2 * m), strip[1] - sz - 8, 30]); }
      let best = null, bs = -1e9; for (const [x, y, cb] of cand) { if (x < 2 || y < 2 || x + sz > w - 2 || y + sz > h - 2) continue;
        if (occ.some(b => x < b[0] + b[2] + 6 && x + sz + 6 > b[0] && y < b[1] + b[3] + 6 && y + sz + 6 > b[1])) continue; if (keep.some(q => q[0] > x - 24 && q[0] < x + sz + 24 && q[1] > y - 24 && q[1] < y + sz + 24)) continue;
        const sc = Math.min(Math.hypot(x + sz / 2 - tp[0], y + sz / 2 - tp[1]), 400) + cb; if (sc > bs) { bs = sc; best = [x, y]; } }
      if (best) { LP.x = best[0]; LP.y = best[1]; LP.sz = sz; LP.blocked = false; const px = sz + 'px'; if (lo.style.width !== px) { lo.style.width = lo.style.height = px; } lo.style.transform = `translate(${LP.x.toFixed(0)}px,${LP.y.toFixed(0)}px)`; lo.hidden = false; return; } }
    LP.blocked = true; lo.hidden = true; }
  function loupePass() {
    const lo = $('.esp3d-loupe'), on = loupeWant(); if (on !== LP.on) { LP.on = on; lo.hidden = !on; LP.sig = ''; layoutDirty = true; invalidate(); } if (!on) return;
    { const sz2 = q => { const e = $(q); return e && !e.hidden ? Math.round(e.offsetWidth) + 'x' + Math.round(e.offsetHeight) : '-'; }, sig = [st.needle, st.plane, st.dir, stage.clientWidth, stage.clientHeight, sz2('.esp3d-phase'), sz2('.esp3d-card'), sz2('.esp3d-key'), sz2('.esp3d-badge')].join('|');
      if (sig !== LP.sig) { LP.sig = sig; loupePlace(); layoutDirty = true; invalidate(); } } if (LP.blocked) return;
    const P = curPlane(), path = curPath(P), s2 = clamp(A.adv.v, 0, path.L), sz = lo.offsetWidth || 208, h = stage.clientHeight;
    P.to3(path.entry[0] + path.dir[0] * s2, path.entry[1] + path.dir[1] * s2, 0, _lt); const mag = LOUPE_PPM / Math.max(0.1, ppm(_lt)); root.localToWorld(_lt); camera.getWorldDirection(_ld);
    const d = (sz / LOUPE_PPM) / 2 / Math.tan(THREE.MathUtils.degToRad(loupeCam.fov / 2)); loupeCam.position.copy(_lt).addScaledVector(_ld, -d); loupeCam.quaternion.copy(camera.quaternion); loupeCam.near = Math.max(0.5, d * 0.25); loupeCam.far = d + 3000; loupeCam.updateProjectionMatrix(); loupeCam.updateMatrixWorld();
    const mg = mag < 9.5 ? mag.toFixed(1) : Math.round(mag), t = (LP.sz || sz) < 170 ? `Tip ×${mg} · illustrative` : `Needle tip ×${mg} · indentation illustrative`, sp = lo.firstChild; /* round 4 (function mn-5): one short line on a small inset */ if (sp.textContent !== t) sp.textContent = t;
    const show = B.nd.grp.visible; if (show && B.ndArg) placeNeedle(B.nd, P, path, A.adv.v, 0.45, B.ndArg[1]);
    renderer.getViewport(_vp); renderer.setScissorTest(true); renderer.setViewport(LP.x, h - LP.y - sz, sz, sz); renderer.setScissor(LP.x, h - LP.y - sz, sz, sz); renderer.render(scene, loupeCam); renderer.setScissorTest(false); renderer.setViewport(_vp);
    if (show && B.ndArg) placeNeedle(B.nd, P, path, A.adv.v, B.ndArg[0], B.ndArg[1]); }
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
    const now = instant || noAnim, set = (k, to) => { A[k].to = to; if (now) A[k].v = to; }, on = !!st.block;
    if (!B.shown || now || !on || shownKey() === wantKey() || resetDone()) { B.shown = wantPlane(); B.dirShown = wantDir(); }
    B.lag = shownKey() !== wantKey();
    if (B.lag) { /* the reset before a new plane or direction (see curPlane); blockFrame calls blockApply again when it is done.
         Round 3 (function c-2): when only the direction changes the plane is the same, so the cut stays open and only the needle is withdrawn */
      B.lagCut = (B.shown || wantPlane()) !== wantPlane(); for (const k of ['inj', 'spr', 'nerve', 'warn', 'flat']) set(k, 0); if (B.lagCut) set('cut', 0); set('adv', -14); B.reopen = false; B.pend = null; B.view = null;
      if (ph0() !== B.phase) { B.phase = ph0(); emit('nora-esp-step', { phase: B.phase }); } B.dirty = true; invalidate(); return; }
    const P = curPlane(), ph = on ? (PHASE[st.needle] ? st.needle : 'idle') : 'idle', path = curPath(P), wantCut = on && !!st.cut && !!st.plane;
    set('plane', on && st.plane ? 1 : 0); set('axis', st.plane === 'short' ? 1 : 0); set('probe', on && st.probe ? 1 : 0);
    if (ph === 'flatTop') for (const k of ['inj', 'spr']) A[k].v = A[k].to = 0; /* the flat-top contrast never shows the spread of the step before */
    if (wantCut && B.cutPlane !== P.id && A.cut.v > 0 && !now) { A.cut.to = 0; B.reopen = true; } else { if (wantCut || A.cut.v === 0) B.cutPlane = P.id; B.reopen = false; set('cut', wantCut ? 1 : 0); }
    set('adv', path.at[ph]); if (B.pathId !== path.id) { if (B.pathId && A.adv.v > -13.9) A.adv.v = A.adv.to; B.pathId = path.id; }
    set('flat', ph === 'flatTop' ? 1 : 0); set('inj', ph === 'inject' || ph === 'spread' ? 1 : 0); set('spr', ph === 'spread' ? 1 : 0); set('nerve', on && st.nerves ? 1 : 0); set('warn', on && st.warn ? 1 : 0);
    if (!on) { /* leaving block mode: nothing of the block lingers over the anatomy picture */
      for (const k of ['adv', 'inj', 'spr', 'flat', 'warn', 'nerve', 'cut', 'axis']) A[k].v = A[k].to; B.reopen = false; B.pend = null;
      if (B.view && VIEWS.some(v => v.id === curView && v.block)) setView(st.mode === 'layers' ? 'posterior' : 'group', !!instant); }
    if (ph !== B.phase) { B.phase = ph; emit('nora-esp-step', { phase: ph }); }
    const bv = on ? (st.bview || blockView()) : null;
    if (B.keepView) { B.keepView = false; B.pend = null; }
    else if (bv !== B.view || B.pend || (bv && B.lift !== cardLift())) { B.pend = null; B.lift = cardLift();
      if (bv && (now || viewReady(bv))) setView(bv, !!instant);
      else if (bv) { /* the camera waits for the picture it is going to: an open cut, or a needle that has nearly arrived */
        B.pend = bv; const cutOk = B.cutPlane === P.id && A.cut.v >= 0.6, wide = cutOk ? (P.long ? 'cutLong' : 'cutShort') : 'scan';
        if (curView !== wide && (cutOk ? !(OPENV[curView] === P.id) : (OPENV[curView] || !VIEWS.some(v => v.id === curView && v.block)) && curView)) setView(wide); } }
    B.view = bv;
    B.dirty = true; invalidate();
  }
  const OPENV = { cutLong: 'long', mid: 'long', deep: 'long', tip: 'long', cutShort: 'short', tipShort: 'short', pleuraShort: 'short' };
  function viewReady(bv) { const P = curPlane(); if (B.lag) return false; if (OPENV[bv] && !(B.cutPlane === P.id && A.cut.to === 1 && A.cut.v >= 0.999)) return false; return !((bv === 'tip' || bv === 'tipShort') && A.adv.to - A.adv.v > 14); }
  function setClip(P, k) {
    if (!P || k <= 0) { for (const c of CLIP) { c.normal.set(0, 1, 0); c.constant = 1e7; } B.clipOn = false; return; }
    const n = m2w([P.N.x, P.N.y, P.N.z]), o = m2w([P.O.x, P.O.y, P.O.z]);
    CLIP[0].normal.copy(n).negate(); CLIP[0].constant = n.dot(o) + lerp(P.long ? 240 : 480, -2.4, ease(k));
    CLIP[1].normal.set(0, 1, 0); CLIP[1].constant = P.long ? -(P.O.z + P.win4.z) : -1e7; CLIP[2].normal.set(0, -1, 0); CLIP[2].constant = P.long ? P.O.z + P.win4.x : -1e7; /* the long cut stops where its window does */ B.clipOn = true;
  }
  const blockRemoved = p => B.clipOn && CLIP.every(c => c.distanceToPoint(p) < 0);
  /* how opaque a section sheet is where a ray met it: the same window, fade and mask terms as the section shader (SEC_FS) */
  const secAlpha = h => { const P = B.P[B.cutPlane], U2 = h.object.material && h.object.material.uniforms; if (!P || !U2 || !U2.uWin) return 1; const q = root.worldToLocal(h.point.clone()).sub(P.O), u = q.dot(P.U), v = q.dot(P.V);
    const W = U2.uWin.value, F = U2.uFade.value, K = U2.uMask.value, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; let a = U2.uA ? U2.uA.value : 1;
    if (F.x > 0) a *= ss(W.x, W.x + F.x, u); if (F.y > 0) a *= ss(W.y, W.y + F.y, v); if (F.z > 0) a *= 1 - ss(W.z - F.z, W.z, u); if (K.w > 0) a *= 1 - ss(K.x, K.x + K.w, u) * (1 - ss(K.y - K.w, K.y, u)) * (1 - ss(K.z - K.w, K.z, v)); return a; };
  /* a cut mesh is hollow: its inner faces are painted in the plain colour of the tissue, so the walls of the window look solid */
  function addFills() {
    for (const it of items) { if (it.fill || !it.mesh || it.kind === 'ligament' || it.kind === 'skinsrc') continue; const k = it.kind === 'muscle' ? 'muscle' : it.kind === 'skin' ? 'skin' : it.kind === 'pleura' ? 'lung' : it.kind === 'disc' || it.kind === 'cartilage' || it.kind === 'symphysis' ? 'cart' : 'bone';
      if (!FILL[k]) FILL[k] = clipM(new THREE.MeshBasicMaterial({ color: { muscle: '#8E2F2C', skin: '#E6D2A2', lung: '#B25A66', cart: '#9FC4E4', bone: '#B4685C' }[k], side: THREE.BackSide }));
      it.fill = new THREE.Mesh(it.mesh.geometry, FILL[k]); it.fill.raycast = () => {}; it.fill.visible = B.clipOn; it.mesh.add(it.fill); }
  }
  /* the needle's indentation (indentState above) applied to the cut faces near the path and to the skin and muscles of the model in 3D:
     each vertex within IND.reach mm of the path moves along the needle by indentAt; the lifted erector spinae is moved in updateLA */
  function indentPrep(P, q) {
    const nm = items.reduce((c, it) => c + (it.mesh ? 1 : 0), 0); if (q.ind && q.ind.nm === nm) return q.ind; if (q.ind) indentMove(P, q, q.ind, null); /* a mesh has loaded since: put back, then gather again */
    const R2 = IND.reach, e = q.entry, d = q.dir, s1 = q.L + 6, sec = [], lifted = new Map(); for (const { m, ids } of P.lifts) lifted.set(m, new Set(ids));
    for (const m of P.defo) { const S = m.userData.S, ls = lifted.get(m), ix = []; for (let i = 0, nn = S.uv.length / 2; i < nn; i++) { if (ls && ls.has(i)) continue; const du = S.uv[i * 2] - e[0], dv = S.uv[i * 2 + 1] - e[1], al = du * d[0] + dv * d[1]; if (al > -R2 && al < s1 && Math.abs(du * d[1] - dv * d[0]) < R2) ix.push(i); } if (ix.length) sec.push({ m, ix }); }
    const E3 = P.to3(e[0], e[1], 0, new V3()), D3 = new V3().copy(P.U).multiplyScalar(d[0]).addScaledVector(P.V, d[1]).normalize(), m3 = [], t = new V3();
    const E1 = P.to3(e[0] + d[0] * s1, e[1] + d[1] * s1, 0, new V3()), seg = new THREE.Line3(E3, E1), cl = new V3();
    for (const it of items) { if (!it.mesh || (it.kind !== 'skin' && it.kind !== 'muscle')) continue; const g = it.mesh.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere; seg.closestPointToPoint(bs.center, true, cl); if (cl.distanceTo(bs.center) > bs.radius + R2) continue;
      const a = g.attributes.position.array, ix = [];
      for (let i = 0, nn = a.length / 3; i < nn; i++) { t.set(a[i * 3] - E3.x, a[i * 3 + 1] - E3.y, a[i * 3 + 2] - E3.z); const al = t.dot(D3); if (al > -R2 && al < s1 && t.lengthSq() - al * al < R2 * R2) ix.push(i); }
      if (ix.length) { const base = new Float32Array(ix.length * 3); ix.forEach((i, k) => { base[k * 3] = a[i * 3]; base[k * 3 + 1] = a[i * 3 + 1]; base[k * 3 + 2] = a[i * 3 + 2]; }); m3.push({ g: it.mesh.geometry, ix, base }); } }
    return q.ind = { sec, m3, E3, D3, nm };
  }
  const _it = new V3();
  function indentApply(P, q, F) { indentMove(P, q, indentPrep(P, q), F); }
  function indentMove(P, q, I, F) {
    const e = q.entry, d = q.dir, p = _lp, t = _it;
    for (const { m, ix } of I.sec) { const S = m.userData.S, pa = m.geometry.attributes.position.array, off = m.userData.off;
      for (const i of ix) { const u = S.uv[i * 2], v = S.uv[i * 2 + 1], du = u - e[0], dv = v - e[1], k = indentAt(F, du * d[0] + dv * d[1], Math.abs(du * d[1] - dv * d[0])); P.to3(u + d[0] * k, v + d[1] * k, off, p); pa[i * 3] = p.x; pa[i * 3 + 1] = p.y; pa[i * 3 + 2] = p.z; }
      m.geometry.attributes.position.needsUpdate = true; }
    for (const { g, ix, base } of I.m3) { const a = g.attributes.position.array;
      for (let k = 0; k < ix.length; k++) { const i = ix[k]; t.set(base[k * 3] - I.E3.x, base[k * 3 + 1] - I.E3.y, base[k * 3 + 2] - I.E3.z); const al = t.dot(I.D3), w = indentAt(F, al, Math.sqrt(Math.max(0, t.lengthSq() - al * al)));
        a[i * 3] = base[k * 3] + I.D3.x * w; a[i * 3 + 1] = base[k * 3 + 1] + I.D3.y * w; a[i * 3 + 2] = base[k * 3 + 2] + I.D3.z * w; }
      g.attributes.position.needsUpdate = true; }
  }
  function updateLA(P, q, F) {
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
      for (const i of ids) { const u = S.uv[i * 2], v = S.uv[i * 2 + 1]; let dv = 0; if (any) { const x = (u - L.u0) / L.du, j = clamp(Math.floor(x), 0, L.n - 2), d = lerp(L.d[j], L.d[j + 1], clamp(x - j, 0, 1)); if (x >= 0 && x <= L.n - 1 && v >= d - 0.8) dv = T(u) * clamp(1 - (v - d) / 9, 0, 1); }
        let k = 0; if (F && q) { const du = u - q.entry[0], dw = v - q.entry[1]; k = indentAt(F, du * q.dir[0] + dw * q.dir[1], Math.abs(du * q.dir[1] - dw * q.dir[0])); } /* and the needle's indentation */
        P.to3(u + (q ? q.dir[0] : 0) * k, v + dv + (q ? q.dir[1] : 0) * k, off, p); pa[i * 3] = p.x; pa[i * 3 + 1] = p.y; pa[i * 3 + 2] = p.z; }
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
    const path = curPath(Pn), fl = !!path.flat && A.flat.v > 0.01, F = st.block && A.adv.v > -13.9 && !fl ? indentState(path.layers, A.adv.v, path.L, A.adv.to < A.adv.v - 0.01) : null;
    /* the ghost skin turns solid round the entry point while the needle is at or in it (its dimple is then seen in 3D) */
    { const kE = st.block && !fl ? clamp((A.adv.v + 8) / 6, 0, 1) * 0.94 : 0; for (const sd of ['r', 'l']) { const it = byId['skin_' + sd], U = it && it.mat && it.mat.userData.u; if (!U || !U.uEnt) continue; U.uEntK.value = kE;
        if (kE > 0) { Pn.to3(path.entry[0], path.entry[1], 0, U.uEnt.value); U.uEnt.value.sub(it.mesh.position); } } }
    const isig = F ? [F.act, F.press].concat(F.res.map(r => r.amp)).map(x => x.toFixed(2)).join(',') + '@' + F.tip.toFixed(1) : '0', sig = Pn.id + path.id + A.inj.v.toFixed(3) + A.spr.v.toFixed(3) + isig;
    if (sig !== B.laSig) { B.laSig = sig; for (const pn in B.P) updateLA(B.P[pn], B.P[pn] === Pn ? path : null, B.P[pn] === Pn ? F : null); }
    /* the needle's indentation: put back what the last path moved, then move what this one pushes */
    const ik = Pn.id + path.id + isig; if (ik !== B.inSig) { if (B.inPrev && (B.inPrev[0] !== Pn || B.inPrev[1] !== path)) indentApply(B.inPrev[0], B.inPrev[1], null); if (F || B.inPrev) indentApply(Pn, path, F); B.inPrev = F ? [Pn, path] : null; B.inSig = ik; }
    const tipPh = !!st.block && (st.needle === 'contact' || st.needle === 'flatTop' || st.needle === 'inject');
    for (const pn in B.P) { const Q = B.P[pn]; for (const id in Q.paths) Q.paths[id].uArc.value = Q === Pn && Q.paths[id] === path && tipPh ? open : 0; Q.uFlat.value = Q === Pn && tipPh && st.needle !== 'inject' ? open * lerp(0.55, 1, A.flat.v) : 0; }
    B.nerveG.visible = A.nerve.v > 0.01; layoutDirty = true;
  }
  /* [word, u, v on the edge of the plane sheet, u, v on the edge of the opened cut] */
  const WORDS = { long: [['Cranial', 117, -30, 46, -60], ['Caudal', -147, -30, -93, -30], ['Posterior', -104, 66, -93, 62], ['Anterior', -104, -91, -20, -66]], short: [['Lateral', -142, -28, -118, 8], ['Midline', 32, 63, 32, 62], ['Posterior', -96, 65, -96, 60], ['Anterior', -60, -91, -52, -70]] };
  /* every frame: the needle keeps a width that can be seen at any zoom, and the words stay on the edges of the plane */
  function blockOverlay() {
    if (!B.ready) return; if (!B.grp.visible) { for (const w of B.words) w.style.display = 'none'; return; }
    /* one needle at a time: in the flat-top contrast the silver needle is put away and the pale red one lies on the flat top alone
       (it slides in its last 18 mm when it comes from the corner; from outside it keeps pace with the advance) */
    const Pn = curPlane(), path = curPath(Pn), open = B.open, adv = A.adv.v, show = adv > -13.9, fl = !!path.flat && A.flat.v > 0.01; B.nd.grp.visible = show && !fl; B.nf.grp.visible = show && fl;
    if (show) { Pn.to3(path.tip[0], path.tip[1], 0, _lp); const rr = clamp(2.5 / ppm(_lp), 0.45, 1.5), off = lerp(0, rr - 0.12, open);
      if (!fl) { placeNeedle(B.nd, Pn, path, adv, rr, off); B.ndArg = [rr, off]; } else placeNeedle(B.nf, Pn, path.flat, lerp(-14, path.flat.L, clamp((adv + 14) / (path.L + 14), 0, 1)) - (1 - ease(A.flat.v)) * 18, rr, off + 0.03); }
    const k = Math.max(A.plane.v, open), sh = A.axis.v > 0.5, P = sh ? B.P.short : B.P.long, w = stage.clientWidth, h = stage.clientHeight, turning2 = A.axis.v > 0.02 && A.axis.v < 0.98;
    WORDS[sh ? 'short' : 'long'].forEach((d, i) => { const e = B.words[i], q = project(P.to3(lerp(d[1], d[3], open), lerp(d[2], d[4], open), 0, _lp), _q), ok = k > 0.5 && !turning2 && q[2] < 1 && q[0] > 30 && q[0] < w - 30 && q[1] > 12 && q[1] < h - 12 && !(B.boxes || []).some(b => q[0] > b[0] - 44 && q[0] < b[0] + b[2] + 44 && q[1] > b[1] - 10 && q[1] < b[1] + b[3] + 10);
      if (!ok) { e.style.display = 'none'; return; } if (e.textContent !== d[0]) e.textContent = d[0]; e.style.display = ''; e.style.color = sh ? '#FFD9B8' : '#CFE4FF'; e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; });
  }
  function blockFrame({ dt }) {
    if (!B.ready) return; let moving = false;
    /* one thing at a time (round 2, function check M3 and m5). Going out: fluid and nerves first, then the needle, then the cut closes.
       Coming in: the camera settles first, then the probe turns, then the cut opens (the camera then frames it), then the needle goes in,
       then the fluid. The needle also slows while a layer tents, so the tent and the pop can be seen. */
    const drain = ['inj', 'spr', 'nerve', 'warn'].some(k => A[k].to < A[k].v), back = A.adv.to < A.adv.v, cam = !!camAnim, fast = B.lag ? 3 : 1;
    for (const k in A) { const a = A[k]; if (a.v === a.to) continue; moving = true; const up = a.to > a.v;
      if (up && cam && k !== 'plane' && k !== 'flat') continue; /* round 3 (function c-3): the flat-top needle does not wait for the camera, so the solid needle never lingers at the corner under the flat-top caption */ if ((k === 'inj' || k === 'spr') && up && A.adv.v !== A.adv.to) continue;
      if (k === 'adv' && !up && drain) continue; if ((k === 'nerve' || k === 'warn') && up && (A.axis.v !== A.axis.to || A.cut.v !== A.cut.to)) continue; if (k === 'flat' && up && (drain || back)) continue; if (k === 'cut' && !up && (drain || back || A.flat.v > 0)) continue;
      if ((k === 'axis' || k === 'probe') && (cam || drain || back || (A.cut.v > 0 && (B.reopen || B.cutPlane !== curPlane().id)))) continue; if (k === 'cut' && up && A.axis.v !== A.axis.to) continue; if (k === 'adv' && up && A.cut.to === 1 && A.cut.v < 0.999) continue;
      const d = a.to - a.v, q0 = k === 'adv' && d > 0 ? curPath(curPlane()) : null, s = dt / a.ms * (q0 && indentState(q0.layers, a.v, q0.L).tenting ? IND.slow : 1) * (up ? 1 : k === 'adv' ? 2.5 * fast : fast); a.v = Math.abs(d) <= s ? a.to : a.v + Math.sign(d) * s; }
    if (B.lag && resetDone(B.lagCut)) { B.lag = false; B.shown = wantPlane(); B.dirShown = wantDir(); blockApply(false); refreshCalls(); syncAids(); moving = true; }
    if (B.reopen && A.cut.v === 0) { B.reopen = false; B.cutPlane = curPlane().id; A.cut.to = st.block && st.cut && st.plane ? 1 : 0; moving = true; }
    if (moving || B.dirty || B.wasMoving) { blockUpdate(); B.dirty = false; if (!moving) { idDirty = true; layoutDirty = true; } }
    if (B.pend && viewReady(B.pend)) { setView(B.pend); B.pend = null; }
    B.wasMoving = moving; blockOverlay(); if (moving) invalidate();
  }
  frameFns.add(blockFrame);

  /* ---------- block mode: labels on the cut ---------- */
  function cutLabelDefs(P, path) {
    const key = P.id + path.id; if (B.labs[key]) return B.labs[key];
    /* round 5 (anatomy CR1): every anchor inside the drawn part of the window (not its fading edges): beyond it the model is not cut,
       so a label there pointed into the intact body and a click there opened whatever mesh lay at the surface */
    const W4 = P.win4, F4 = P.fade4, uLo = W4.x + F4.x + 1, uHi = W4.z - F4.z - 1, cw = ur => ur ? [Math.max(ur[0], uLo), Math.min(ur[1], uHi)] : [uLo, uHi];
    const R = P.rings, ip = (ids, ur) => { const r2 = cw(ur); return r2[1] > r2[0] ? innerPoint([].concat(...[].concat(ids).map(R)), r2) : null; }, cen = (id, f) => { const rs = R(id), r = (f && rs.find(f)) || rs[0]; if (!r) return null; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return [(x0 + x1) / 2, (y0 + y1) / 2]; };
    const out = [], add = (k, grp, uv, text, sub, colour, dx, dy, pick, dflt = true) => { if (uv) out.push({ key: k, grp, uv, text, sub, colour, dx, dy, pick, dflt }); }, bone = '#ECEAE4';
    /* the tag on a label: given when the muscle has constructed depth on this cut (more than 15 mm2 of it) */
    const cs = ids => [].concat(ids).some(id => (P.con.area[id] || 0) > 15) ? 'depth constructed from published anatomy' : '', ES_R = Object.keys(P.st).filter(id => /^(longissimus|iliocostalis|spinalis)_.*_r$/.test(id));
    if (P.long) {
      const up = path.id !== 'cranial_to_caudal', ur = up ? [24, 46] : [-72, -34], sx = up ? 40 : -68, /* round 5: the caudal path's skin, fat and muscle anchors were beyond the window (u 56) */ sv = P.skin.top(sx), fu = sx - 6, ft = P.skin.top(fu) - 2.2;
      add('skin', 'skin', [sx, sv - 1], 'Skin', '', '#F0C9B4', -130, -70, 'skin_r');
      add('fat', 'skin', [fu, (ft + Math.min(P.fatFloor(fu), ft - 1)) / 2], 'Subcutaneous fat', 'constructed from published anatomy', '#EAD9A6', -150, -50);
      add('trapezius', 'trapezius', ip(['trapezius_asc_r', 'trapezius_trans_r'], ur), 'Trapezius', cs(['trapezius_asc_r', 'trapezius_trans_r']), '#E58E84', -190, -20, 'trapezius_asc_r');
      add('rhomboid', 'rhomboid', ip('rhomboid_major_r', ur), 'Rhomboid major', cs('rhomboid_major_r'), '#E58E84', -200, 8, 'rhomboid_major_r');
      add('erector', 'erector', ip(up ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r', up ? [26, 52] : [-70, -38]), 'Erector spinae (longissimus)', cs(ES_R), '#F2A39A', -210, 36, up ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r');
      /* round 4 (function MA-1, quality cosmetic 5): splenius cervicis is named where the needle crosses it, on the cranial path */
      if (!up) add('splenius', 'splenius', ip('splenius_cervicis_r', [8, 70]) || ip('splenius_cervicis_r', [-40, 8]), 'Splenius cervicis', cs('splenius_cervicis_r'), '#E58E84', -210, -46, 'splenius_cervicis_r', false);
      add('deep', 'deep', P.deepAt('pvs', up ? [8, 24] : [-20, -8]), 'Paravertebral space', 'fat, nerve, vessels · constructed from published anatomy', '#EAD9A6', 150, 74, null);
      for (const n of [4, 5, 6]) add('tp' + n, 'tp', cen('t' + n), `T${n} transverse process`, n === 5 ? 'the target in this scene' : '', n === 5 ? C.gold : bone, 150, n === 5 ? 4 : n === 4 ? -16 : 46, 't' + n);
      add('rib', 'rib', cen('rib6_r'), 'Rib 6', 'cut across', bone, 150, 6, 'rib6_r');
      add('levatores', 'levatores', cen('levatores_costarum_r', r => r[0][0] > 17 && r[0][0] < 26) || cen('levatores_costarum_r', r => r[0][0] > -8 && r[0][0] < 50), 'Levatores costarum', 'between the processes · depth constructed from published anatomy', '#F2A39A', 150, -40, 'levatores_costarum_r', false);
      add('pleura', 'pleura', [-52, P.lungTop(-52) - 0.3], 'Pleura', 'parietal and visceral drawn as one line on the lung surface', '#FFE3DC', 150, 16, 'lung_r');
      add('lung', 'lung', [-68, P.lungTop(-68) - 18], 'Lung', '', '#E79AA6', 120, 30, 'lung_r', false);
      add('sctl', 'sctl', P.sctlMid(4) || [13, -3.5], 'Superior costotransverse ligament', 'constructed from published anatomy', '#E6DFCB', 150, 6, null, false);
      { const lt = P.lungTop(-12); if (lt > -900) { add('pvs', 'pvs', [-12, lt + 3.2], 'Paravertebral space', 'between ligament and pleura · constructed from published anatomy', '#EAD9A6', 150, -22, null, false); add('pleuraDeep', 'pleuraDeep', [-12, lt - 0.3], 'Pleura', 'parietal and visceral drawn as one line on the lung surface', '#FFE3DC', 130, 26, 'lung_r', false); } }
    } else {
      add('skin', 'skin', [-84, P.skin.top(-84) - 1], 'Skin', '', '#F0C9B4', -90, -50, 'skin_r');
      { const ft = P.skin.top(-96) - 2.2; add('fat', 'skin', [-96, (ft + Math.min(P.fatFloor(-96), ft - 1)) / 2], 'Subcutaneous fat', 'constructed from published anatomy', '#EAD9A6', -120, -16); }
      add('trapezius', 'trapezius', ip('trapezius_asc_r', [-84, -62]), 'Trapezius', cs('trapezius_asc_r'), '#E58E84', -190, 20, 'trapezius_asc_r');
      add('rhomboid', 'rhomboid', ip('rhomboid_major_r', [-30, -10]) || ip('rhomboid_major_r'), 'Rhomboid major', /* round 4: where the needle crosses it (u -21.6 to -17); the old range missed the muscle, so the short axis never named it */ cs('rhomboid_major_r'), '#E58E84', -200, 50, 'rhomboid_major_r');
      add('erector', 'erector', ip('longissimus_thoracis_r'), 'Erector spinae (longissimus)', cs(ES_R), '#F2A39A', -250, 76, 'longissimus_thoracis_r');
      add('infra', 'infra', P.conPoint(/^con_infraspinatus_r/, [-100, -40]), 'Infraspinatus', 'constructed from published anatomy', '#E58E84', -170, -36, null);
      add('subscap', 'subscap', P.conPoint(/^con_subscap_r/, [-77, -40]), 'Subscapularis and serratus anterior', 'constructed from published anatomy', '#E58E84', -170, 80, null, false);
      add('tp5', 'tp', ip('t5', [-3, 9]), 'T5 transverse process', 'the target in this scene', C.gold, 120, 150, 't5');
      add('spinous', 'bone', cen('t4'), 'T4 spinous process', 'its tip lies at this level', bone, 130, -30, 't4');
      { const g = spansAt(R('t5'), 28).sort((a, b) => a[0] - b[0]); let best = null; for (let i = 0; i + 1 < g.length; i++) if (!best || g[i + 1][0] - g[i][1] > best[1] - best[0]) best = [g[i][1], g[i + 1][0]]; if (best && best[1] - best[0] > 4) add('canal', 'bone', [32.5, (best[0] + best[1]) / 2], 'Vertebral canal', 'cord, CSF, dura, epidural fat · constructed from published anatomy', '#C9D3E6', 170, 40); }
      add('rib', 'rib', ip('rib5_r', [-34, -14]), 'Rib 5', '', bone, -170, 110, 'rib5_r');
      add('scapula', 'bone', ip('scapula_r', [-110, -70]), 'Scapula', '', bone, -90, 60, 'scapula_r');
      add('pleura', 'pleura', [-40, P.lungTop(-40) - 0.3], 'Pleura', 'parietal and visceral drawn as one line on the lung surface', '#FFE3DC', -150, 130, 'lung_r');
    }
    /* round 4 (function mn-2): other points inside the same muscle, nearest first, for when the first anchor lies off the stage or under a
       fixed box (badge, key, compass, caption strip, card, tip inset) */
    const MID = { trapezius: P.long ? ['trapezius_asc_r', 'trapezius_trans_r'] : ['trapezius_asc_r'], rhomboid: ['rhomboid_major_r'], erector: P.long ? [path.id !== 'cranial_to_caudal' ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r', 'longissimus_cervicis_r', 'longissimus_thoracis_r'] : ['longissimus_thoracis_r'], splenius: ['splenius_cervicis_r'] };
    /* the paravertebral space: other points in its fat, for when the first lies under the badge (quality minor 1) */
    if (P.deepAt) for (const d of out) if (d.key === 'pvs') { const alt = []; for (let k = -46; k <= 26; k += 6) { const q = P.deepAt('pvs', [k, k + 6]); if (q && Math.hypot(q[0] - d.uv[0], q[1] - d.uv[1]) > 3) alt.push(q); } d.alt = alt.sort((a, b) => Math.hypot(a[0] - d.uv[0], a[1] - d.uv[1]) - Math.hypot(b[0] - d.uv[0], b[1] - d.uv[1])); }
    for (const d of out) if (d.key === 'skin' && d.text === 'Skin') { const alt = []; for (let k = Math.ceil(uLo + 2); k <= uHi - 2; k += 8) { const t = P.skin.top(k); if (t > -900 && t < W4.w) alt.push([k, t - 1]); } d.alt = alt.sort((a, b) => Math.abs(a[0] - d.uv[0]) - Math.abs(b[0] - d.uv[0])); }
    for (const d of out) { const ids = MID[d.key]; if (!ids) continue; const alt = []; for (let k = -110; k <= 90; k += 20) { const q = ip(ids, [k, k + 22]); if (q && Math.hypot(q[0] - d.uv[0], q[1] - d.uv[1]) > 4) alt.push(q); } d.alt = alt.sort((a, b) => Math.hypot(a[0] - d.uv[0], a[1] - d.uv[1]) - Math.hypot(b[0] - d.uv[0], b[1] - d.uv[1])); }
    return B.labs[key] = out;
  }
  function blockCalls() {
    /* round 3 (function MJ-1, quality C1): no block label while the figure is being reset for a new plane or direction; every id carries
       the drawn plane and needle path, and refreshCalls() runs again when the reset ends, so no label of the old plane or path survives */
    if (!st.block || !B.ready || B.lag) return []; const out = [], P = curPlane(), path = curPath(P), ph = st.needle, at = (uv, off = 0.5) => { const p = P.to3(uv[0], uv[1], off); return [p.x, p.y, p.z]; }, L = P.long;
    if (st.cut && st.plane) {
      const tipPh = ph === 'contact' || ph === 'flatTop' || ph === 'inject', nar = stage.clientWidth < 560, defs = cutLabelDefs(P, path); let want = st.cutLabels == null ? defs.filter(d => d.dflt) : defs.filter(d => st.cutLabels.includes(d.key) || st.cutLabels.includes(d.grp));
      if (nar && tipPh) want = want.filter(d => d.key === 'tp5'); /* a phone has room for the endpoint and little else */
      else if (tipPh) want = want.filter(d => !['skin', 'fat', 'trapezius', 'rhomboid', 'infra', 'subscap', 'scapula', 'rib', 'levatores', 'lung'].includes(d.key)); /* round 2: with the tip at the bone the superficial names give way (function c3: tour step 18 had 14 labels) */
      const quiet = nar && !!st.card; if (quiet) want = []; if (nar && (want.length > 4 || st.nerves)) want = want.filter(d => d.key !== 'tp4' && d.key !== 'tp6' && d.key !== 'fat' && d.key !== 'deep' && d.key !== 'infra'); /* round 2: with the nerves named a phone keeps T5 only (tour step 15 at 390: eight labels, two overlapping) */
      /* round 4 (function MA-1): the step's subject is always named and placed first: the skin, trapezius, rhomboid major, erector spinae
         (with splenius cervicis on the cranial path) as the needle reaches each, and erector spinae at spread; at contact and inject the
         "Erector spinae (longissimus)" label below, and at inject and spread "Local anaesthetic" */
      const SUBJ = quiet ? [] : ({ skin: ['skin'], trapezius: ['trapezius'], rhomboid: ['rhomboid'], erector: L && path.id === 'cranial_to_caudal' ? ['erector', 'splenius'] : ['erector'], spread: ['erector'] })[ph] || [];
      for (const k of SUBJ) if (!want.some(d => d.key === k)) { const d = defs.find(x => x.key === k); if (d) want.push(d); }
      for (const d of want) out.push({ id: 'cut:' + P.id + path.id + d.key + (nar ? 'n' : ''), key: d.key, subj: SUBJ.includes(d.key), alt: (d.alt || []).map(uv => at(uv)), text: d.text, sub: nar ? '' : d.sub, at: at(d.uv), colour: d.colour, dx: nar && tipPh ? 110 : d.dx, dy: nar && tipPh ? -230 : d.dy, pick: d.pick, pickAt: true, cutOnly: true });
      if (ph === 'contact' || ph === 'flatTop' || ph === 'inject') {
        out.push({ id: 'blk:corner' + path.id + (nar ? 'n' : ''), text: ph === 'flatTop' ? 'Curved corner: the endpoint' : nar ? 'Curved corner: tip here' : 'Curved corner: the tip stops here', sub: nar ? '' : ph === 'flatTop' ? 'where the tip should stop · Dr Mohanraj, expert opinion' : 'just off bone · Dr Mohanraj, expert opinion', at: at(path.corner), colour: C.gold, dx: nar ? 60 : L ? 70 : -230, dy: nar ? (L && path.hub[0] > 0 ? -90 : 90) : L ? (path.hub[0] < 0 ? 110 : -120) : 120, cutOnly: true });
        { const gi = out.findIndex(c => c.id.endsWith('erector')); if (gi >= 0) out.splice(gi, 1); } if (!path.erAt) path.erAt = innerPoint(P.rings(L ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r'), [path.tip[0] - 14, path.tip[0] + (L ? 14 : 2)]); if (path.erAt) out.push({ id: 'blk:er' + path.id + (nar ? 'n' : ''), subj: ph !== 'flatTop', text: 'Erector spinae (longissimus)', sub: nar ? '' : 'lies on the transverse process', at: at(path.erAt), colour: '#F2A39A', dx: L ? -230 : -250, dy: L ? (path.hub[0] < 0 ? -150 : 150) : 40, pick: L ? 'longissimus_cervicis_r' : 'longissimus_thoracis_r', pickAt: true, cutOnly: true });
        if (ph !== 'inject' && !st.warn) out.push({ id: 'blk:flat' + P.id + ph + (nar ? 'n' : ''), subj: ph === 'flatTop', text: ph === 'flatTop' ? 'Flat top: not the endpoint' : 'Flat top', sub: nar ? (ph === 'flatTop' ? '' : 'not the endpoint') : ph === 'flatTop' ? 'the tip can slide here · Dr Mohanraj, expert opinion' : 'not the endpoint', at: at(P.flatTop), colour: WARN_COL, dx: L ? -230 : 200, dy: L ? -50 : -30, cutOnly: true });
      }
      if ((ph === 'inject' || ph === 'spread') && !quiet) { const u = path.tip[0] + (L ? (path.hub[0] < 0 ? -4 : 4) : -4), i = clamp(Math.round((u - P.la.u0) / P.la.du), 0, P.la.n - 1); out.push({ id: 'blk:la' + P.id + ph, subj: true, text: 'Local anaesthetic', sub: ph === 'spread' ? 'spread: illustrative' : 'lifts the muscle · illustrative', at: at([u, P.la.d[i] + 0.9]), colour: LA_COL, dx: L ? -230 : -250, dy: L ? 30 : 110, cutOnly: true }); }
      if (st.nerves) { const ev = st.card === 'evidence', vr = P.nerveAt.vr_t5_r || P.nerveAt.vr_t4_r, dr = P.nerveAt.dr_t5_r_trunk;
        /* round 5 (quality MAJOR-B): on the evidence step both ramus labels are that step's subject, kept whatever else must give way, and the
           dorsal ramus label may move to other points along the drawn ramus when the evidence card covers its first one */
        if (vr) out.push({ id: 'blk:vr' + P.id + ev + (st.card || ''), subj: ev || undefined, text: ev ? 'Ventral ramus: reached?' : 'Ventral ramus (intercostal nerve)', sub: ev ? 'studies disagree' : 'from the atlas', at: at(vr), colour: NERVE_COL, dx: nar ? 70 : 170, dy: nar ? -120 : L ? 70 : -40, cutOnly: true });
        if (dr) out.push({ id: 'blk:dr' + P.id + ev, subj: ev || undefined, text: ev ? 'Dorsal ramus: reached consistently' : 'Dorsal (posterior) ramus', sub: nar && ev ? '' : 'drawn by NORA² · lies medial to this cut', /* on a phone at the evidence step the strip already says the nerves are drawn by NORA² */ at: at(dr), alt: ((P.nerveAlt || {}).dr_t5_r_trunk || []).map(q => at(q)), colour: NERVE_COL, dx: nar ? -130 : 180, dy: nar ? 70 : L ? 118 : 0, cutOnly: true }); }
      if (st.warn) out.push({ id: 'blk:warn' + P.id, text: 'Pleura: keep the tip in view', sub: 'do not slide past the corner', at: at([L ? -12 : -20, P.lungTop(L ? -12 : -20) - 0.3]), colour: WARN_COL, dx: L ? 150 : 70, dy: L ? -50 : 110, cutOnly: true });
    } else {
      if (st.plane) out.push({ id: 'blk:plane' + P.id, text: L ? 'Scan plane: long axis' : 'Scan plane: short axis', sub: L ? 'parasagittal, over the transverse processes · illustrative' : 'across the spine at T5 · illustrative', at: at(L ? [84, -40] : [-100, -36], 0), colour: PLANE_COL[P.id], dx: L ? 90 : 110, dy: L ? -40 : -30 });
      if (st.nerves && B.nerve3) { if (B.nerve3.vr) out.push({ id: 'blk:vr3', text: 'Ventral rami (intercostal nerves)', sub: 'T2 to T5 from the atlas', at: B.nerve3.vr.toArray(), colour: NERVE_COL, dx: 150, dy: 40 }); if (B.nerve3.dr) out.push({ id: 'blk:dr3', text: 'Dorsal rami, trunks only', sub: 'dashed: drawn by NORA²', at: B.nerve3.dr.toArray(), colour: NERVE_COL, dx: -170, dy: 70 }); }
    }
    if (st.probe && !st.cut) { const p = B.P.long.O.clone().addScaledVector(B.P.long.V, B.P.long.skin.v0 + 46); out.push({ id: 'blk:probe' + P.id, text: 'Linear probe', sub: 'footprint and scan field: illustrative', at: [p.x, p.y, p.z], colour: '#E9EDF3', dx: st.cut ? -70 : -150, dy: st.cut ? -80 : -50 }); }
    /* on a phone the needle's own label gives way when the tip is at the bone: the endpoint labels need the room (the badge says "Needle: illustrative") */
    const narTip = st.cut && (stage.clientWidth < 560 || ph === 'contact' || ph === 'flatTop' || ph === 'inject'); /* round 3 (function mn-5): at the tip the endpoint labels need the room at every width */ /* round 2: on a phone the badge's "Illustrative: probe, plane, needle" stands for it with the cut open (lab tour step 11 at 390: the label was pushed against the badge) */
    if (ph !== 'idle' && PHASE[ph] && !(st.card && stage.clientWidth < 560) && !narTip) { const fq = ph === 'flatTop' && path.flat ? path.flat : null, q = fq || path;
      out.push({ id: 'blk:needle' + path.id + (st.cut ? 1 : 0) + (fq ? 'f' : ''), text: fq ? 'Needle on the flat top' : 'Needle, in plane', sub: fq ? 'teaching contrast, not the endpoint · illustrative' : 'illustrative', at: at([q.entry[0] + q.hub[0] * 14, q.entry[1] + q.hub[1] * 14], 1), colour: fq ? '#F1B3AA' : NEEDLE_COL, dx: L ? -120 : 150, dy: L ? (path.hub[0] < 0 ? 60 : -60) : 60, cutOnly: !!st.cut }); } /* round 3: with the cut open it is placed with the cut labels */
    const tag = '@' + P.id + '.' + path.id; for (const c of out) c.id += tag; return out;
  }

  /* ---------- block mode: captions, card, panel ---------- */
  const citeLinks = str => String(str || '').split(';').map(x => x.trim()).filter(Boolean).map(k => { const q = srcOf(k); return q && q.doi ? `<a href="https://doi.org/${esc(q.doi)}" rel="noopener" target="_blank" title="${esc(q.text)}">${esc(k)}</a>` : esc(k); }).join('; ');
  const hasDoi = str => String(str || '').split(';').some(k => { const q = srcOf(k.trim()); return q && q.doi; });
  function syncPhase() {
    const e = B.phaseEl; if (!e || !I) return; const ph = st.block ? st.needle : 'idle', sh = st.plane === 'short'; let html = '';
    /* in the guided tour the step caption speaks; the strip stays only where the needle moves on within one step */
    const ts = tour.active && tour.steps[tour.index], quiet = !!st.card || (ts && ts.id !== 'needle' && (ts.id !== 'short_axis' || stage.clientWidth < 600)); /* round 3 (function mn-1): on a phone the short-axis step keeps the lung and pleura clear */
    if (st.block && ph !== 'idle' && PHASE[ph] && !quiet) {
      const key = PHASE[ph][1], flat = ph === 'flatTop', cap = (flat ? I.captions.flat_top : (I.steps || {})[key]) + (!sh && ph === 'erector' && st.dir === 'cranial-to-caudal' && I.steps.splenius_from_cranial ? ' ' + I.steps.splenius_from_cranial : ''), meta = flat ? { grade: 'expert opinion of Dr Mohanraj', cite: 'Dr Mohanraj, expert opinion' } : ((I.steps_meta || {})[key] || {}), g = GRADE[meta.grade];
      const ttl = `${flat ? 'Teaching contrast' : `Needle · step ${PHASES.indexOf(ph)} of ${PHASES.length - 1}`} · ${sh ? 'short axis' : 'long axis'}`, full = String(cap || ''), one = (full.match(/^.*?[.!?](?=\s|$)/) || [full])[0];
      /* round 4 (quality MAJOR-2, function MA-2): on a phone the strip shows a one-line title (the step and the grade; "illustrative" stands
         in the stage badge above), the first sentence and the pleura caution in two lines, with the rest behind "More" */
      if (B.phaseKey !== ph + st.plane + st.dir) B.phaseMore = false; /* each new phase opens collapsed */
      if (stage.clientWidth < 560 && !B.phaseMore) { const pl = sh ? '<em>Pleura lies just deep: keep the tip in view.</em>' : '', body = sh && one.length > 36 ? pl + ' ' + esc(one) : esc(one) + (pl ? ' ' + pl : '');
        html = `<b>${full.length > one.length + 2 || meta.cite ? '<button type="button" class="esp3d-more" aria-expanded="false">More</button>' : ''}${flat ? 'Contrast' : `Step ${PHASES.indexOf(ph)}/${PHASES.length - 1}`}${g && g !== 'sourced' ? ' · ' + esc(TAGS[g] ? TAGS[g][1] : g) : ''}</b><span class="esp3d-p1">${body}</span>`; }
      else html = `<b>${stage.clientWidth < 560 ? '<button type="button" class="esp3d-more" aria-expanded="true">Less</button>' : ''}${ttl}</b>${esc(full)}${sh ? `<em>${esc(I.captions.pleura)}</em>` : ''}<small>${tagHTML(['illustrative'].concat(g && g !== 'sourced' ? [g] : []))} ${meta.cite ? (hasDoi(meta.cite) ? 'According to PubMed: ' : 'Source: ') + citeLinks(meta.cite) + '.' : ''}</small>`;
      B.phaseKey = ph + st.plane + st.dir;
    }
    if (!html) { B.phaseMore = false; B.phaseKey = ''; } if (html !== B.phaseHTML) { B.phaseHTML = html; e.innerHTML = html; e.hidden = !html; }
  }
  function syncCard() {
    const e = B.cardEl; if (!e || !I) return; const id = st.block ? st.card : null, s = id && (I.tour || []).find(x => x.id === id); let html = '';
    if (s) { const kids = id === 'evidence_children', keys = String(s.cite || '').split(';').map(x => x.trim()).filter(Boolean), one = keys.length === 1 && srcOf(keys[0]);
      html = `<b>${kids ? 'Evidence in children' : 'Evidence: what the block reaches'}</b><p>${esc(s.caption)}</p><small>According to PubMed: ${citeLinks(s.cite)}.${one ? ' ' + esc(one.text) : ''}</small><small>Evidence grade: ${esc(s.grade || '')}. ${kids ? esc('Class for children: ' + (I.evidence_class_for_children || '')) : esc(I.captions.no_coverage_map || '')}</small>`; }
    if (html !== B.cardHTML) { B.cardHTML = html; e.innerHTML = html; e.hidden = !html; }
  }
  function blockInfoHTML() {
    const sh = st.plane === 'short', c = I.captions, ph = st.needle, notes = [c.probe, 'The cut face is an anatomical section drawn from the 3D model. It is not an ultrasound image.', 'Constructed from published anatomy (Dr Mohanraj, 10 Dec 2026): the depth between the muscle outlines is built from published anatomy. Each outline shows as a thin pale line; the same muscle beyond it is constructed. Trapezius keeps the thickness of its outline. The rest of the depth from the fat to the bone is shared between the rhomboids and erector spinae. At the middle of the T5 transverse process and at the needle contacts, rhomboid and erector spinae are each about 12 mm (Nairn 2017 measured about 5 and 8 mm at the ESP site). Elsewhere on the cut the rhomboid is often the thicker of the two. Cranially, along the cranial-to-caudal path, rhomboid and splenius are thicker than erector spinae. Constructed muscle fills a gap only with muscle of the layer of the outline above it or deeper (under an intercostal, only the internal intercostal muscle or membrane). No muscle outline is cut; the deepest muscle lies on the bone; over the scapula infraspinatus, under it subscapularis and serratus anterior (one region, no published split).', 'Deep to the bone, constructed from published anatomy (11 Dec 2026): the tissue in front of the transverse processes and ribs is built from anatomy texts and cadaveric, micro-CT and MRI studies. The paravertebral space is fat, bounded behind by the superior costotransverse ligament (long axis: a band from each transverse process to the upper border of the rib below, levatores costarum behind it, with a thin layer of fat between) and in front by the parietal pleura, with the endothoracic fascia within the space a little off the lung (Ardon 2020); the line on the lung surface is the parietal and visceral pleura drawn as one. Levatores costarum come out 7 to 11.5 mm thick here, filling the room between the outlines; no published thickness was found, so this is a drawing value. In each space of the long axis the intercostal nerve lies in the fat just in front of the ligament (the atlas path, or constructed from published anatomy) and the posterior intercostal vein and artery lie deeper, near the pleura, the vein cranial to the artery (Cho 2021; Ardon 2020, Figs 2 and 3; Bonvicini 2021). In narrow spaces (here T7 to T8, about 4 mm from ligament to pleura) there is little room in front of the nerve, and the vessels are drawn barely deeper than it, close to its side. Next to the spine the artery is not shielded by the rib: it lies exposed in the space within about 6 cm of the midline, often about midway between the ribs (Helm 2013; Dewhurst 2012). The order vein, artery, nerve from above down belongs to the costal groove further out (Gray\'s Anatomy). The nerve is drawn as fascicles in its sheath, the artery with a muscular wall round its lumen (wall thickness illustrative), the vein as a thin-walled oval, each to the diameter stated in its note. Between each process and the neck of its rib, the costotransverse ligament. Short axis: the internal intercostal membrane under the external intercostal beyond the processes, and in the vertebral canal epidural fat, the dura, CSF and the cord with its H-shaped grey matter (8.3 by 6.3 mm, the mean at the T8 cord segment: Frostell 2016; the T5 vertebra lies over about the T6 to T7 segments; about 4 mm of CSF behind it: Park 2016), the ligamentum flavum on its source line and the interspinous ligament; under the scapula, subscapularis and serratus anterior. Thicknesses the sources do not give (ligaments 1.0 to 1.6 mm, membrane, fascia) are drawing values, and so is the depth of the paravertebral fat, which follows the source rib and lung meshes (about 2 to 16 mm on this cut; Cho 2021 calls the space very narrow). The lung, from the model, runs to the deep edge of the view and fades there. In front of the vertebral body (short axis) the posterior mediastinum is constructed from published anatomy (aorta, azygos vein, oesophagus, thoracic duct, fat); in front of the oesophagus the section fades out. The long-axis section ends about 56 mm cranial to the T5 process, where the 3D shoulder continues the picture.', 'Yellow lobules: subcutaneous fat, constructed from published anatomy between the skin and the first muscle only.'];
    const P0 = st.cut && B.ready ? curPlane() : null, cn = P0 && P0.con ? [...new Set(Object.keys(P0.con.area).filter(k => P0.con.area[k] > 5).map(k => P0.con.nm[k]))] : [];
    if (cn.length) notes.push('Constructed on this cut (all or part of the depth shown): ' + cn.join(', ') + '.');
    if (P0 && P0.deep) { const DN = { pvs: 'paravertebral fat', sctl: 'superior costotransverse ligament', ctl: 'costotransverse ligament', mem: 'internal intercostal membrane', fasc: 'endothoracic fascia', lf: 'ligamentum flavum (its thickness)', isl: 'interspinous ligament', epi: 'epidural fat', disc: 'margin of the disc', mfat: 'the posterior mediastinum: descending aorta, azygos vein, oesophagus, thoracic duct and mediastinal fat (Occhipinti 2015; Wolak 2008; Liu 2015; Huitema 2007; Sucato 2003; Piciucchi 2014; Hirano 2025; Jiang 2012; Xia 2009; Schmalfuss 2000; sizes and positions in the build report). The aorta and the azygos vein are the sections of the Z-Anatomy atlas vessels by this plane; the aorta lies against the left anterolateral side of the vertebral body, moved 3.8 mm forward from the atlas so that it clears the disc (0.6 mm from the disc in this drawing; about 2.5 mm from the body at mid-body on MRI, Sucato 2003), with paravertebral fat behind it. At this level the azygos vein begins to arch forward over the right main bronchus (Hirano 2025; Piciucchi 2014), so the cut runs along the start of the arch; the front of the arch lies where the section fades out, in front of the oesophagus' }, dn = Object.keys(DN).filter(k => (P0.deep.area[k] || 0) > 3).map(k => DN[k]);
      if (P0.canalAt && P0.canalAt()) dn.push('dura, CSF and the cord with its grey matter'); if (P0.nvb && P0.nvb.length) dn.push('the intercostal nerve (in part), and the posterior intercostal artery and vein, all in front of the internal intercostal membrane and the superior costotransverse ligament' + (P0.nvb.some(it => it.side) ? ' (where the space in front of the membrane is under 3 mm deep, at T9 to T10, the vein and artery lie beside the nerve, cranial to it, as in the costal groove)' : ''));
      if (dn.length) notes.push('Constructed deep to the bone on this cut: ' + dn.join('; ') + '.');
      /* round 5 (anatomy MA1): what is not drawn is its own note, after the list of what is */
    }
    if (ph !== 'idle') notes.push(c.needle, 'Indentation (illustrative): as the needle advances the skin dimples round the tip, the fat ahead of it is compressed and the fascia of each muscle tents before it gives way; the tissue then springs most of the way back, leaving a shallow dimple round the shaft. Tissue deforms before puncture and relaxes after it (Okamura 2004; van Gerwen 2012); the sizes are drawing values.'); if (ph === 'inject' || ph === 'spread') notes.push(c.spread, c.no_coverage_map);
    if (st.nerves) notes.push(c.nerves, 'The ventral ramus of T7 is the atlas path except one short dashed stretch, drawn by NORA².', c.ventral_unresolved);
    if (st.cut && !sh) notes.push(c.sctl || c.sctl_absent);
    return `<p class="esp3d-kind">Block · ${!st.plane ? 'probe on the skin' : sh ? 'short axis' : 'long axis'}${st.cut ? ' · cut open' : ''}</p><p>${esc(!st.plane ? c.level : sh ? c.short_axis : c.long_axis)}</p>${sh ? `<p>${esc(c.pleura)}</p>` : `<p>${esc(c.corner)}</p>`}${notes.map(n => `<p class="esp3d-cite">${esc(n)}</p>`).join('')}${st.cut ? `<p class="esp3d-cite">Sources for the constructed tissue: ${CON_SRC.concat(DEEP_SRC, ph !== 'idle' ? IND_SRC : []).map(([k, u, t]) => `<a href="${esc(u)}" rel="noopener" target="_blank" title="${esc(t)}">${esc(k)}</a>`).join('; ')}.</p>` : ''}<p class="esp3d-cite">${esc(c.no_numbers)} Select a cut face for the name and notes of that structure.</p>`;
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
    { const ck = document.createElement('details'); ck.className = 'esp3d-cutkey'; ck.innerHTML = '<summary>Key to the cut</summary>'; s.appendChild(ck); } /* round 2 (quality minor 5): the key, collapsed, right under the block controls */
    side.insertBefore(s, side.firstChild); placeBlockSec(); s.addEventListener('click', e => { if (e.target.closest('button')) showStage(); });
    s.querySelectorAll('[data-plane]').forEach(b => b.onclick = () => setPlane(b.dataset.plane)); s.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { if (b.dataset.dir !== 'lateral') setDirection(b.dataset.dir); }); s.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => setNeedle(b.dataset.ph));
    const q = k => s.querySelector(`[data-bt=${k}]`), stepBy = d => { const i = PHASES.indexOf(st.needle); setNeedle(PHASES[clamp((i < 0 ? PHASES.indexOf('contact') : i) + d, 0, PHASES.length - 1)]); };
    q('cut').onclick = () => setCut(!st.cut); q('probe').onclick = () => { blockPlay(false); setState({ probe: !st.probe }, { user: true }); }; q('nerves').onclick = () => { blockPlay(false); setState({ nerves: !st.nerves }, { user: true }); };
    q('prev').onclick = () => stepBy(-1); q('next').onclick = () => stepBy(1); q('play').onclick = () => blockPlay(!B.playing);
    B.phaseEl = document.createElement('p'); B.phaseEl.className = 'esp3d-phase'; B.phaseEl.setAttribute('aria-live', 'polite'); B.phaseEl.hidden = true;
    B.phaseEl.addEventListener('click', ev => { const mb = ev.target.closest && ev.target.closest('.esp3d-more'); if (!mb) return; ev.stopPropagation(); B.phaseMore = !B.phaseMore; B.phaseHTML = null; syncPhase(); layoutDirty = true; invalidate(); }); B.cardEl = document.createElement('div'); B.cardEl.className = 'esp3d-card'; B.cardEl.setAttribute('role', 'note'); B.cardEl.hidden = true; stage.append(B.phaseEl, B.cardEl);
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
    /* [wide, narrow]. Round 2 (quality check M3): every tag kept, merged into three lines with the cut open (two with it closed), so the
       badge no longer stands over the cut; the probe and plane keep their "illustrative" tag */
    const fluid = st.needle === 'inject' || st.needle === 'spread', ndl = st.needle !== 'idle', ill = 'probe, plane' + (ndl ? ', needle, indentation' : '') + (fluid ? ', fluid' : ''), illN = 'probe, plane' + (ndl ? ', needle, indentation' : '') + (fluid ? ', fluid' : ''); /* round 3 (quality M2): the phone tags the indentation too */
    const rows = st.cut ? [['Adult · draft for clinical sign-off · anatomical section, not an ultrasound image', 'Adult · draft · section, not ultrasound'], ['Beyond the pale outline and deep to the bone: constructed from published anatomy', 'Fat, past the outline, deep tissue: constructed from published anatomy'] /* round 4 (quality minor 7): the phone row names the fat, which is never labelled there */, ['Illustrative: ' + ill + (st.nerves ? ' · dashed nerves: drawn by NORA²' : ''), 'Illustrative: ' + illN + (st.nerves ? ' · nerves: drawn by NORA²' : '')]]
      : [['Adult anatomy · draft for clinical sign-off', 'Adult · draft for sign-off'], ['Illustrative: ' + ill + (st.nerves ? ' · dashed nerves: drawn by NORA²' : ''), 'Illustrative: ' + illN + (st.nerves ? ' · nerves: drawn by NORA²' : '')]];
    $('.esp3d-badge').innerHTML = rows.map(([a, b]) => `<span class="bw">${a}</span><span class="bn">${b}</span>`).join('');
    const leg = st.cut ? [['Skin', '#F2CFB8'], ['Subcutaneous fat: constructed from published anatomy', '#EFDC99'], ['Muscle: constructed from published anatomy beyond the pale line', '#96332F'], ['Deep fat (paravertebral, epidural): constructed from published anatomy', '#E9D58E'], ['Ligament, membrane, fascia: constructed from published anatomy', '#E4DCC6'], ...(sh ? [['Cord, CSF and dura: constructed from published anatomy', '#A9C7DE'], ['Posterior mediastinum: descending aorta (red), azygos vein (blue; at this level it begins to arch forward over the right main bronchus), oesophagus (pink), thoracic duct (cream), in paler mediastinal fat: constructed from published anatomy', ['#CB8B80', '#3E4285', '#B5716B', '#E2D8C0']]] : [['Intercostal nerve (gold), artery (red), vein (blue): constructed from published anatomy; the nerve partly from the atlas', ['#DDB24A', '#BD5E57', '#3E4285']]]), ['Bone: pale rim, red marrow', '#F3F1EC'], ['Intervertebral disc (from the model)', '#D8D5E0'], ['Lung', '#B8626E'], ['Pleural line', '#FFF4EE'], ...(sh ? [['The body beyond the section window (plain grey)', OUTSIDE_HEX]] : [])] : [['Bone', C.bone], ['Skin (ghost)', C.skin], ['Scan plane', PLANE_COL[sh ? 'short' : 'long']]];
    if (st.needle === 'inject' || st.needle === 'spread') leg.push(['Local anaesthetic (illustrative)', LA_COL]); if (st.nerves) leg.push(['Nerve', NERVE_COL]);
    placeLeg(); $('.esp3d-leg').innerHTML = leg.map(([l, c]) => `<span>${c === 'hatch' ? '<i class="esp3d-hatch"></i>' : [].concat(c).map(k => `<i style="background:${k}"></i>`).join('')}${l}</span>`).join('') + (st.nerves ? `<span style="color:${NERVE_COL}"><i class="dash"></i>drawn by NORA²</span>` : '');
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
    checks: () => checkReport(),
    debugNames: () => ribbons.filter(R => R.it.mesh.visible && nameWanted(R.it, R)).map(R => ({ id: R.it.id, kind: R.kind + (R.stack ? '2' : ''), K: R.S.length, seen: R.vis.reduce((a, b) => a + (b ? 1 : 0), 0), clear: R.vis.reduce((a, b) => a + (b >= 100 ? 1 : 0), 0), fit: R._f ? +R._f.capPx.toFixed(1) : 0, on: R.on, capMax: R.capMax })),
    get info() { return { version: ESP3D_VERSION, block: !!st.block, plane: st.plane, cut: !!st.cut, needle: st.needle, dir: st.dir, blockReady: B.ready, blockView: B.view, anim: Object.fromEntries(Object.entries(A).map(([k, a]) => [k, +a.v.toFixed(2)])), mode: st.mode, layer: st.layer, side: st.side, view: curView, tour: tour.index, frames: frameCount, loaded: items.filter(it => it.mesh).length, names: ribbons.filter(R => R.mesh.visible).map(R => R.it.id + ':' + R.kind), marks: marks.filter(m => m.sprite.visible).map(m => m.id), callouts: calls.filter(c => c.el.style.display !== 'none').map(c => c.def.text) }; },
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
