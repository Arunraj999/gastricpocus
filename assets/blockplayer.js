/* NORA² block player. Drag the needle through the layers, compare ultrasound with anatomy, use the nerve stimulator, inject.
   One engine; each block supplies its own scene in DATA. Original schematic drawings, not to scale. */
(function () {
  "use strict";
  var VER = 104;   /* v101 (v100 re-tagged at publish, 10 Dec 2026): virtual nerve stimulator with named motor responses (stim records) */
  window.NORA_BLOCKPLAYER_VER = VER;
  var MM = 0.0952; /* 105 px = 1 cm */
  /* lower-case a leading ordinary word only, so "C5 root" and "EJV" keep their capitals */
  function lc(x) { return /^[A-Z][a-z]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x; }
  var DATA = {
    interscalene: {
      title: "Interscalene block: posterior in-plane approach at the cricoid (C6) level",
      entry: [640, 60], target: [389, 160],
      fascia: [
        { id: "inv", n: "Investing layer of the deep cervical fascia", d: "M0 61C130 47 262 49 352 65C400 75 470 88 640 100", t: "The first fascial layer. It splits to enclose sternocleidomastoid and roofs the posterior triangle. A blunt needle gives a small click here." },
        { id: "pre", n: "Prevertebral layer of the deep cervical fascia", d: "M150 204C172 152 226 128 296 126C326 124 350 118 372 116C440 98 536 100 596 130C626 146 638 182 640 220", t: "Covers the scalene muscles, the roots between them and the phrenic nerve. The plexus lies deep to this layer; local anaesthetic left superficial to it does not reach the roots." }
      ],
      shapes: [
        { id: "ejv", t: "vein", n: "External jugular vein", l: "EJV", k: "ellipse", cx: 430, cy: 62, rx: 15, ry: 4.5, lx: 470, ly: 60, avoid: 1, x: "Runs in the subcutaneous tissue and commonly crosses the posterior border of sternocleidomastoid at this level. It flattens under the probe: lighten the pressure to find it, and enter away from it." },
        { id: "scm", t: "muscle", n: "Sternocleidomastoid", l: "SCM", k: "path", d: "M0 66C130 52 262 54 352 70C384 76 404 84 412 92C372 106 300 116 204 120C120 122 50 118 0 114Z", lx: 150, ly: 92, rec: "weak", x: "The superficial muscle. It covers the great vessels and tapers to a point over the groove. Accessory nerve (cranial nerve XI); turns the head to the opposite side." },
        { id: "ijv", t: "vein", n: "Internal jugular vein", l: "IJV", k: "ellipse", cx: 118, cy: 174, rx: 46, ry: 22, lx: 118, ly: 178, x: "Thin-walled and compressible under light probe pressure. The plexus lies lateral to it." },
        { id: "ca", t: "artery", n: "Common carotid artery", l: "CA", k: "circle", cx: 92, cy: 254, r: 31, lx: 92, ly: 258, x: "Round, pulsatile and non-compressible. The starting landmark: slide laterally from here to the scalene muscles." },
        { id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: "M212 170C230 138 292 130 322 144C338 158 344 196 346 232C346 262 332 290 300 296C258 300 220 268 208 226C204 204 204 186 212 170Z", lx: 270, ly: 236, rec: "strong", x: "Medial wall of the groove. Supplied by the anterior rami of the cervical nerves; flexes the neck and raises the first rib. The phrenic nerve runs down its front surface." },
        { id: "msm", t: "muscle", n: "Middle scalene", l: "MSM", k: "path", d: "M370 126C420 108 524 110 584 140C624 162 638 212 628 258C616 302 556 324 498 320C452 318 412 306 396 286C396 262 388 236 384 220C382 196 376 170 372 152C368 142 366 132 370 126Z", lx: 530, ly: 236, rec: "strong", x: "Lateral wall of the groove and the muscle an in-plane needle crosses. The dorsal scapular and long thoracic nerves run through it.", c: 8 },
        { id: "c5", t: "nerve", n: "C5 root", l: "C5", k: "circle", cx: 352, cy: 150, r: 14, lx: 352, ly: 154, rec: "strong", target: 1, m: "Deltoid, supraspinatus, infraspinatus and biceps, through the superior trunk", s: "Shoulder abducts", mv: "sabd", sup: ["c5", "hr=C5", "Muscles whose main root is C5, in red: deltoid, supraspinatus, infraspinatus, biceps, brachialis and brachioradialis among them."], x: "The most superficial root, and smaller than C6 or C7. It is the top circle of the stoplight sign and the root to aim beside for shoulder surgery.", c: 26, r3: { cap: "Shoulder abduction", who: "C5 root → deltoid and supraspinatus", re: "deltoid|supraspinatus", move: "sabd", view: { move: 1, zoom: 0.72 }, root: "C5", mus: ["Deltoid", "Supraspinatus", "Infraspinatus", "Biceps brachii", "Brachialis"], palsy: "Weak shoulder abduction and external rotation, and weak elbow flexion." } },
        { id: "c6", t: "nerve", n: "C6 root", l: "C6", k: "duo", a: [360, 190, 15], b: [363, 219, 15], cx: 362, cy: 205, r: 15, lx: 361, ly: 209, rec: "strong", target: 1, m: "Biceps, brachioradialis and the wrist extensors, through the superior trunk", s: "Elbow flexes", mv: "elbowflex", sup: ["c6", "hr=C6", "Muscles whose main root is C6, in red: serratus anterior, the radial wrist extensors, pronator teres, subscapularis and teres major among them."], x: "Usually seen as two dark circles: the upper and lower fascicles of the one root. With C5 they make the three circles of the stoplight sign. The gap between them is inside the root, so never place the needle there.", c: 26, r3: { cap: "Elbow flexion", who: "C6 root → biceps, brachialis and brachioradialis", re: "biceps brachii|\\bbrachialis|brachioradialis", move: "elbowflex", view: { move: 1, zoom: 0.8 }, root: "C6", mus: ["Biceps brachii", "Brachioradialis", "Extensor carpi radialis longus and brevis", "Supinator"], palsy: "Weak elbow flexion and wrist extension." } },
        { id: "c7", hide: 1, t: "nerve", n: "C7 root", l: "C7", k: "circle", cx: 372, cy: 290, r: 16, lx: 372, ly: 294, rec: "weak", m: "Triceps, through the middle trunk", s: "Elbow extends", mv: "elbowext", sup: ["c7", "hr=C7", "Muscles whose main root is C7, in red: triceps, latissimus dorsi, the finger extensors and flexor carpi radialis among them."], x: "Deeper, lying on its own transverse process. It is not one of the three circles of the stoplight sign.", c: 26, r3: { cap: "Elbow extension", who: "C7 root → triceps", re: "triceps brachii", move: "elbowext", view: { move: 1, zoom: 0.8 }, root: "C7", mus: ["Triceps brachii", "Latissimus dorsi"], palsy: "Weak elbow and wrist extension." } },
        { id: "phr", t: "nerve", n: "Phrenic nerve", l: "Phr", k: "circle", cx: 318, cy: 136, r: 4.5, lx: 290, ly: 152, wrong: 1, avoid: 1, m: "The diaphragm on that side", s: "Hiccup-like twitch of the diaphragm: the tip is too anterior, on the anterior scalene", wn: "Withdraw and redirect posteriorly, towards the groove.", x: "On the front of the anterior scalene, under the prevertebral fascia. At the level of the cricoid cartilage it lay a mean of 1.8 mm from C5 and measured 0.76 mm across; it moved about 3 mm further from the plexus for every centimetre down the neck.", c: 27, r3: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] }, mus: ["Diaphragm"], post: { dia: -14 }, palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Breathless patients with poor lung reserve may not tolerate it." } },
        { id: "dsn", t: "nerve", n: "Dorsal scapular nerve", l: "DSN", k: "circle", cx: 452, cy: 188, r: 5, lx: 478, ly: 184, wrong: 1, avoid: 1, bright: 1, m: "Levator scapulae, rhomboid major and rhomboid minor", s: "The scapula lifts and draws towards the spine: a nerve inside the middle scalene, not the plexus", sup: ["dsn", "hl=rhomboid%7Clevator%20scapulae&hv=-0.35,0.3,-0.9&hg=1", "Rhomboid major, rhomboid minor and levator scapulae, in red, seen from behind through trapezius."], x: "A branch of C5 that crosses the middle scalene as a small bright dot. A nerve was visible in or on the muscle in 90% of 50 patients, about 0.7 cm posterior to the plexus; on stimulation 77% were the dorsal scapular nerve.", c: 8, r3: { cap: "Elevation and retraction of the scapula", who: "Dorsal scapular nerve → levator scapulae and the rhomboids", re: "rhomboid|levator scapulae", scap: { t: [10, 5, 20], ry: -9 }, view: { body: "back", zoom: 0.62 }, mus: ["Levator scapulae", "Rhomboid minor", "Rhomboid major"], post: { scap: { t: [-6, 4, -4], ry: 6, rz: 5 } }, palsy: "Weak rhomboids and levator scapulae: the scapula sits lower and further from the spine." } },
        { id: "ltn", t: "nerve", n: "Long thoracic nerve", l: "LTN", k: "circle", cx: 474, cy: 252, r: 5, lx: 500, ly: 256, wrong: 1, avoid: 1, bright: 1, m: "Serratus anterior", s: "The chest wall twitches and the scapula is drawn forwards: a nerve inside the middle scalene, not the plexus", sup: ["ltn", "hl=serratus%20anterior&hv=-0.95,0.12,0.3&hg=1", "Serratus anterior, in red, seen from the side. Injury leaves a winged scapula."], x: "Identified by stimulation in 23% of the nerves seen within the middle scalene.", c: 8, r3: { cap: "Protraction of the scapula", who: "Long thoracic nerve → serratus anterior", re: "serratus anterior", scap: { t: [-12, -16, 4], ry: 12 }, view: { hv: [-0.85, 0.25, -0.55, 3.8] }, mus: ["Serratus anterior"], post: { scap: { t: [2, 8, 0], rz: 14, piv: "g" } }, palsy: "Weak serratus anterior: the medial border of the scapula lifts off the chest wall (medial winging), most obvious when pushing against a wall." } },
        { id: "va", hide: 1, t: "artery", n: "Vertebral artery", l: "VA", k: "circle", cx: 322, cy: 322, r: 12, lx: 322, ly: 326, avoid: 1, x: "At this level it runs inside the transverse foramen of C6, hidden behind the bone. One level down it lies free in front of the C7 transverse process: confirm it with colour Doppler before needling there." },
        { id: "tp", t: "bone", n: "Transverse process of C6: anterior and posterior tubercles", l: "TP C6", k: "path", d: "M284 348Q298 306 322 300Q342 300 354 322Q374 346 396 332Q416 316 438 320Q470 328 500 358V400H284Z", cortex: "M284 348Q298 306 322 300Q342 300 354 322Q374 346 396 332Q416 316 438 320Q470 328 500 358", lx: 392, ly: 376, x: "A bright line with a dark acoustic shadow. C6 has two tubercles with a gutter between them, and the C6 root leaves through that gutter. The anterior tubercle lies under the anterior scalene and the posterior tubercle under the middle scalene. The vertebral artery runs inside this bone, in the foramen of C6. The shadow of the bone hides it, so it is not seen here.", hit: ["Bone contact: transverse process of C6", "Too deep. Withdraw and redirect more superficially."] }
      ],
      groove: "M322 144C338 128 356 120 370 126C366 140 376 180 384 220C386 230 388 238 389 246C378 254 358 254 346 246C346 240 346 236 346 232C344 196 338 158 322 144Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral edge of the probe, in plane."],
        subcut: ["Skin and subcutaneous tissue", "Platysma is a thin sheet in this layer. Find the external jugular vein before you start."],
        tri: ["Posterior triangle, between the two fascial layers", "Fat and loose tissue under the investing layer. Branches of the superficial cervical plexus run at this depth; an injection here does not reach the roots."],
        groove: ["Interscalene groove, among the roots", "Deep to the prevertebral layer, between the scalene muscles. You have passed the inner edge of the middle scalene: the tip is now inside the sheath."],
        deep: ["Deep to the scalene muscles", "Too deep. The transverse process of C6 lies here, with the vertebral artery in its foramen."]
      },
      variants: [
        { n: "Usual arrangement", f: "60%", t: "C5, C6 and C7 run between the anterior and middle scalene. This textbook arrangement was found in only 60% of sides in 51 cadavers." },
        { n: "C5 and C6 through anterior scalene", f: "15%", t: "C5 and C6 join and pierce the belly of the anterior scalene together. The groove looks empty: look for the dark circles inside the anterior scalene, medial to where you expect them.", set: { c5: { cx: 298, cy: 170, lx: 298, ly: 174 }, c6: { a: [308, 206, 15], b: [311, 235, 15], cx: 310, cy: 221, lx: 309, ly: 225 } } },
        { n: "C5 and C6 separately through anterior scalene", f: "6%", t: "C5 and C6 each pierce the belly of the anterior scalene on their own, without joining first. The groove looks empty: look for two separate dark circles inside the anterior scalene.", set: { c5: { cx: 290, cy: 168, lx: 290, ly: 172 }, c6: { a: [302, 222, 14], b: [304, 250, 14], cx: 303, cy: 236, lx: 303, ly: 240 } } },
        { n: "C5 alone through anterior scalene", f: "13%", t: "C5 alone runs through the belly of the anterior scalene. The top circle of the stoplight is missing from the groove: look inside the muscle, medial to C6.", set: { c5: { cx: 300, cy: 176, lx: 300, ly: 180 } } },
        { n: "C5 in front of anterior scalene", f: "3%", t: "C5 lies completely in front of the anterior scalene, where the phrenic nerve usually runs.", set: { c5: { cx: 216, cy: 152, r: 12, lx: 216, ly: 156 } } }
      ], varRef: 28,
      targetNote: "This is the target: at the inner edge of the middle scalene, beside C5.",
      la: { "in": [360, 186, 24, 52], ex: [388, 186, 16, 46] },
      consensus: "Core structures for the block view by international consensus: anterior scalene, middle scalene, C5 root and C6 root. Sternocleidomastoid, the C7 root and the upper trunk carry a weaker recommendation. The C7 root lies one level lower, below this view.",
      refs: { stim: 22, sens: 23, press: 24, cons: 25, where: 10, dog: 31, va: 32, last: 33 }, wrongLab: "Not the plexus.", avoidNote: "Before the needle goes in, find and name these. The two small nerves cross the middle scalene in the needle path.",
      cover: { derm: { C3: "yes", C4: "yes", C5: "yes", C6: "yes", C7: "part" }, bones: { "right scapula": "yes", "right humerus": "yes", "right clavicle": "part" },
        dermL: [["C3–4", "Top of the shoulder and clavicle", "yes"], ["C5", "Outer upper arm", "yes"], ["C6", "Outer forearm and thumb", "yes"], ["C7", "Middle finger", "part"], ["C8", "Little finger and inner hand", "no"], ["T1", "Inner forearm and elbow", "no"], ["T2", "Inner upper arm and axilla", "no"]],
        myo: [["C5", "Elbow flexion", "Biceps, brachialis", "yes"], ["C6", "Wrist extension", "Extensor carpi radialis longus and brevis", "yes"], ["C7", "Elbow extension", "Triceps", "part"], ["C8", "Finger flexion", "Flexor digitorum profundus", "no"], ["T1", "Little finger abduction", "Abductor digiti minimi", "no"]],
        myoNote: "Shoulder abduction by deltoid is also used as a clinical test of C5.",
        osteo: [["Scapula and shoulder joint", "yes", 11], ["Humerus", "yes", 7], ["Clavicle", "part", 10], ["Radius, ulna and hand", "no", 16]],
        cites: { derm: [1, 16], myo: [21, 16] },
        note: "Draft awaiting review." },
      scanTitle: "Sonoanatomy at the C6 (cricoid) level",
      zoneNote: { scm: ["", "Too medial and superficial for this approach. "], asm: ["warn", "You have crossed the groove and passed the roots. Withdraw. "] },
      wrongNote: "Note where this nerve lies and steer the needle away from it, then continue towards the groove.",
      inj: {
        skin: "A skin wheal only. The plexus lies two fascial layers deeper.",
        tri: "The fluid spreads between the investing and prevertebral layers. This reaches branches of the superficial cervical plexus, not the roots.", triZ: ["scm"],
        z: { msm: ["The fluid swells inside the middle scalene. Advance to the inner edge of the muscle, beside C5.", 22, 15], asm: ["The fluid swells inside the anterior scalene, next to the phrenic nerve. Withdraw to the groove.", 20, 15] }, ex: "msm",
        deep: "Too deep. Withdraw towards the groove.",
        good: { ex: "The fluid tracks down the outer side of C5 and C6, outside the sheath.", "in": "The fluid tracks around C5 and C6, inside the sheath." },
        tail: "With 20 mL, hemidiaphragmatic paresis followed in 21% when the injection was 4 mm lateral to the sheath and in 90% when it was between C5 and C6, with similar analgesia."
      },
      steps: [
        { to: 14, say: "The needle enters at the lateral edge of the probe, in plane, and appears in the subcutaneous tissue." },
        { to: "inv+3", fas: "inv", hold: 2600 },
        { to: "pre+2", pre: "Fat of the posterior triangle, then the ", fas: "pre", hold: 3000 },
        { to: "msm+26", say: "Into the middle scalene. The stimulator goes on at 1.0 mA: the dorsal scapular and long thoracic nerves run through this muscle.", on: 1, ma: 1, hold: 2600 },
        { to: "L-2", say: "The tip reaches the inner edge of the muscle, beside C5. The deltoid twitches and the shoulder abducts: C5 is answering.", hold: 2800 },
        { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
        { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
        { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
        { say: "Inject against low pressure and watch the spread.", inject: 1, hold: 3800 },
        { say: "Not every neck is built like this. In 4 of every 10 sides the roots were not all in the groove: open Variations, above the image, to see where else to look.", flash: 1, hold: 5200 },
        { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
      ]
    },
    superiortrunk: {
      title: "Superior trunk block: lateral-to-medial in-plane approach",
      entry: [640, 60], target: [448, 174],
      scanTitle: "Sonoanatomy at the superior trunk", varLabel: "Probe level",
      recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
      fascia: [
        { id: "inv", n: "Investing layer of the deep cervical fascia", d: "M0 61C130 47 262 49 352 65C400 75 470 88 640 100", t: "The first fascial layer. It roofs the posterior triangle; omohyoid lies beneath it." },
        { id: "pre", n: "Prevertebral layer of the deep cervical fascia", d: "M150 208C172 158 226 136 296 134C330 134 360 142 392 146C430 148 470 144 500 147C540 150 590 162 640 188", t: "Covers the scalene muscles, the trunk and the phrenic nerve. The trunk lies just beneath it, so the needle must pass through this layer before the injection can surround the trunk." }
      ],
      shapes: [
        { id: "ejv", t: "vein", n: "External jugular vein", l: "EJV", k: "ellipse", cx: 300, cy: 62, rx: 15, ry: 4.5, lx: 340, ly: 60, avoid: 1, x: "Runs in the subcutaneous tissue across the posterior triangle. It flattens under the probe: lighten the pressure to find it, and enter away from it." },
        { id: "scm", t: "muscle", n: "Sternocleidomastoid", l: "SCM", k: "path", d: "M0 66C110 54 220 54 300 66C330 72 350 80 358 90C330 104 270 114 190 118C110 120 45 118 0 114Z", lx: 140, ly: 92, rec: "weak", x: "The superficial muscle, medial to the block site. Accessory nerve (cranial nerve XI); turns the head to the opposite side." },
        { id: "omo", t: "muscle", n: "Omohyoid, inferior belly", l: "OH", k: "ellipse", cx: 462, cy: 112, rx: 58, ry: 10, lx: 462, ly: 116, rec: "weak", x: "A thin strap muscle that crosses the posterior triangle superficial to the plexus. The suprascapular nerve leaves the trunk and runs laterally beneath it.", c: 1 },
        { id: "ijv", t: "vein", n: "Internal jugular vein", l: "IJV", k: "ellipse", cx: 118, cy: 174, rx: 46, ry: 22, lx: 118, ly: 178, x: "Thin-walled and compressible under light probe pressure. The plexus lies lateral to it." },
        { id: "ca", t: "artery", n: "Common carotid artery", l: "CA", k: "circle", cx: 92, cy: 254, r: 31, lx: 92, ly: 258, x: "Round, pulsatile and non-compressible. Slide laterally from here to the scalene muscles." },
        { id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: "M214 178C232 148 290 140 322 152C340 164 348 200 350 236C350 266 336 292 304 298C262 302 222 270 210 230C206 208 206 194 214 178Z", lx: 272, ly: 240, rec: "strong", x: "Medial to the trunk at this level. The phrenic nerve runs down its front surface, now well away from the plexus." },
        { id: "msm", t: "muscle", n: "Middle scalene", l: "MSM", k: "path", d: "M374 199C394 193 414 197 440 191C470 183 500 177 540 173C580 171 615 185 640 201V304C610 332 540 342 480 336C430 332 394 318 380 298C382 272 374 246 367 228C362 216 364 204 374 199Z", lx: 520, ly: 266, rec: "strong", x: "The trunk lies on its surface. The needle stays superficial to this muscle, away from the dorsal scapular and long thoracic nerves that run through it.", c: 1 },
        { id: "st", t: "nerve", n: "Superior trunk", l: "ST", k: "duo", a: [380, 172, 12.5], b: [404, 172, 12.5], sheath: [392, 172, 30, 17], cx: 392, cy: 172, r: 17, lx: 392, ly: 176, rec: "strong", target: 1, m: "Deltoid, teres minor, supraspinatus, infraspinatus, subscapularis, biceps, brachialis and brachioradialis, through the suprascapular, axillary, subscapular, musculocutaneous and radial nerves", s: "Shoulder abducts and the elbow flexes", mv: "sabd", sup: ["st", "hl=deltoid%7Cteres%20minor%7Csupraspinatus%7Cinfraspinatus%7Csubscapularis%7Cbiceps%20brachii%7Cbrachialis%7Cbrachioradialis&hv=-0.62,0.22,0.75&hg=1", "Muscles that receive C5 and C6 fibres through the superior trunk, in red: deltoid, the rotator cuff, biceps, brachialis and brachioradialis."], x: "C5 and C6 joined into one structure with a bright connective tissue border, lying just under the prevertebral fascia. The target is its lateral border, at the level where the suprascapular nerve lies alongside it, just before it leaves.", c: 1 },
        { id: "c5", hide: 1, t: "nerve", n: "C5 root", l: "C5", k: "circle", cx: 372, cy: 168, r: 12, lx: 372, ly: 172, target: 1, m: "Deltoid, supraspinatus, infraspinatus and biceps", s: "Shoulder abducts", mv: "sabd", x: "Still a separate dark circle. You are above the trunk: slide the probe down the neck until C5 and C6 merge." },
        { id: "c6", hide: 1, t: "nerve", n: "C6 root", l: "C6", k: "duo", a: [398, 170, 12], b: [414, 186, 11], cx: 406, cy: 178, r: 12, lx: 432, ly: 170, target: 1, m: "Biceps, brachioradialis and the wrist extensors", s: "Elbow flexes", mv: "elbowflex", x: "Usually seen as two dark circles, its upper and lower bundles. The gap between them is inside the root: never place the needle there.", c: 1 },
        { id: "ssn", t: "nerve", n: "Suprascapular nerve", l: "SSN", k: "circle", cx: 429, cy: 169, r: 6, lx: 452, ly: 156, m: "Supraspinatus and infraspinatus", s: "Shoulder abducts and turns outwards", sup: ["ssn", "hl=supraspinatus%7Cinfraspinatus&hv=-0.35,0.3,-0.9&hg=1", "Supraspinatus and infraspinatus, in red, seen from behind."], x: "A small dark circle beside the lateral border of the trunk. Slide down and it moves away and runs laterally under omohyoid; slide back up and it comes in to join the trunk. Scan back and forth until you have seen it join: the block level is where it lies alongside the trunk.", c: 1 },
        { id: "mt", t: "nerve", n: "C7 root, becoming the middle trunk", l: "C7", k: "circle", cx: 357, cy: 252, r: 14, lx: 357, ly: 256, m: "Triceps", s: "Elbow extends", mv: "elbowext", sup: ["c7", "hr=C7", "Muscles whose main root is C7, in red: triceps, latissimus dorsi, the finger extensors and flexor carpi radialis among them."], x: "Deeper, still between the scalene muscles. It is not the target of this block." },
        { id: "phr", t: "nerve", n: "Phrenic nerve", l: "Phr", k: "circle", cx: 262, cy: 144, r: 4.5, lx: 240, ly: 166, wrong: 1, avoid: 1, m: "The diaphragm on that side", s: "Hiccup-like twitch of the diaphragm: the tip is far too medial, on the anterior scalene", wn: "Withdraw to the lateral side of the trunk.", x: "On the front of the anterior scalene, under the prevertebral fascia. At the cricoid cartilage it lay a mean of 1.8 mm from C5, and it moved about 3 mm further from the plexus for every centimetre down the neck. That widening gap is the reason for blocking at the trunk.", c: 4 },
        { id: "tca", t: "artery", n: "Transverse cervical artery", l: "TCA", k: "circle", cx: 398, cy: 126, r: 6, lx: 424, ly: 136, avoid: 1, rec: "strong", x: "May cross superficial to the plexus at this level. Lighten the probe pressure and use colour Doppler before the needle goes in.", c: 1 },
        { id: "scn", t: "nerve", sens: 1, n: "Supraclavicular nerves", l: "SCN", k: "duo", a: [371, 95, 4.5], b: [436, 91, 4.5], cx: 371, cy: 95, r: 4.5, lx: 372, ly: 82, rec: "weak", m: "The skin over the clavicle, the top of the shoulder and the upper chest", s: "No twitch: these nerves are sensory", x: "Small dark dots between the investing and prevertebral layers, at or just lateral to the tapering edge of sternocleidomastoid; little or no muscle covers them here. At C7 they form one cluster; once the trunk has formed they divide into branches over the middle scalene. Higher in the neck the same branches still lie beneath sternocleidomastoid. The trunk injection does not reach them: they need a shallow second injection.", c: 38 },
        { id: "dsn", t: "nerve", n: "Dorsal scapular nerve", l: "DSN", k: "circle", cx: 486, cy: 240, r: 5, lx: 512, ly: 238, wrong: 1, avoid: 1, bright: 1, m: "Levator scapulae, rhomboid major and rhomboid minor", s: "The scapula lifts and draws towards the spine: the tip is inside the middle scalene, too deep", sup: ["dsn", "hl=rhomboid%7Clevator%20scapulae&hv=-0.35,0.3,-0.9&hg=1", "Rhomboid major, rhomboid minor and levator scapulae, in red, seen from behind through trapezius."], x: "Runs through the middle scalene. At the interscalene level a nerve was visible in or on the muscle in 90% of 50 patients. This approach stays on the surface of the muscle and does not cross it.", c: 23 },
        { id: "ltn", t: "nerve", n: "Long thoracic nerve", l: "LTN", k: "circle", cx: 526, cy: 290, r: 5, lx: 552, ly: 292, wrong: 1, avoid: 1, bright: 1, m: "Serratus anterior", s: "The chest wall twitches and the scapula is drawn forwards: the tip is inside the middle scalene, too deep", sup: ["ltn", "hl=serratus%20anterior&hv=-0.95,0.12,0.3&hg=1", "Serratus anterior, in red, seen from the side. Injury leaves a winged scapula."], x: "Also runs through the middle scalene. It lies below the needle path of this approach.", c: 23 }
      ],
      groove: "M330 136H612V204H402V302H330Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral edge of the probe, in plane."],
        subcut: ["Skin and subcutaneous tissue", "Platysma is a thin sheet in this layer. Find the external jugular vein before you start."],
        tri: ["Posterior triangle, between the two fascial layers", "Fat and loose tissue under the investing layer, with omohyoid and the supraclavicular nerves. An injection here numbs the skin over the top of the shoulder. It does not reach the trunk."],
        groove: ["Under the prevertebral fascia, on the middle scalene", "The plane between the fascia and the surface of the muscle, beside the trunk. This is the plane the local anaesthetic should open."],
        deep: ["Deep to the scalene muscles", "Too deep. Withdraw to the surface of the middle scalene."]
      },
      zoneNote: { scm: ["", "Too medial and superficial for this approach. "], omo: ["", "Too superficial: this muscle lies above the prevertebral fascia. "], asm: ["warn", "Too medial: you have passed the trunk and are heading for the phrenic nerve. Withdraw. "], msm: ["warn", "Too deep: the tip has entered the muscle beneath the trunk. Withdraw until it lies on the surface. "] },
      wrongNote: "Withdraw until the tip lies on the surface of the middle scalene, then continue towards the lateral border of the trunk.",
      variants: [
        { n: "Superior trunk: block here", t: "C5 and C6 have joined into one structure with a bright border, lying on the middle scalene just under the prevertebral fascia. The suprascapular nerve lies alongside its lateral border, just before it leaves. Scan up and down until you have seen the nerve come in and join the trunk: this is the block level. The supraclavicular nerves show as small dots between the two fascial layers, lateral to sternocleidomastoid; just above this level they gather into one cluster at its edge.", c: 38 },
        { n: "Too high: roots still separate", t: "C5 and the two bundles of C6 are still separate dark circles. This is the interscalene level, where the phrenic nerve lies closest to the plexus. Slide the probe down the neck until the circles merge. Up here the supraclavicular nerves lie closer under sternocleidomastoid; they move out laterally as the probe slides down.", c: 38, set: { st: { hide: 1 }, ssn: { hide: 1 }, c5: { hide: 0 }, c6: { hide: 0 }, phr: { cx: 318, cy: 141, lx: 300, ly: 164 }, scn: { a: [337, 109, 5], b: [350, 104, 5], cx: 344, cy: 106, lx: 336, ly: 128 } } },
        { n: "Too low: suprascapular nerve has left", t: "The small dark circle has moved away from the lateral side of the trunk and runs laterally under omohyoid: the suprascapular nerve. A small volume placed at or below this level may miss it. Slide back up until it lies alongside the trunk again.", set: { ssn: { cx: 462, cy: 158, lx: 488, ly: 154 }, st: { a: [378, 174, 11.5], b: [400, 174, 11.5], sheath: [389, 174, 27, 16], cx: 389, cy: 174 } } }
      ], varRef: 1,
      targetNote: "This is the target: under the prevertebral fascia, on the surface of the middle scalene, beside the lateral border of the trunk.",
      la: { "in": [404, 171, 54, 26] },
      consensus: "No consensus list has been published for the superior trunk block; these are the structures named in the published technique. For the interscalene block view, an international consensus lists the upper trunk among the structures to identify.",
      refs: { stim: 24, sens: 25, press: 26, cons: 27, where: 3 }, avoidNote: "Before the needle goes in, find and name these. The transverse cervical artery may lie over the trunk. The two small nerves stay inside the middle scalene, below the needle path.",
      inj: {
        skin: "A skin wheal only. The trunk lies two fascial layers deeper.",
        refuse: "In a study at the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.",
        tri: "<b>The second injection.</b> The fluid spreads between the investing and prevertebral layers, where the supraclavicular nerves run: it numbs the skin over the clavicle and the top of the shoulder. The original description added 5 mL superficial to the middle scalene for that purpose; a selective block used 3 mL beside the nerves. It does not reach the trunk, which needs its own injection beneath the prevertebral layer.", triOk: 1, triZ: ["scm", "omo"],
        triM: "The fluid swells inside the muscle. Withdraw until the tip lies between the two fascial layers for the supraclavicular nerves, or advance beneath the prevertebral layer for the trunk.",
        z: { msm: ["The fluid swells inside the middle scalene, deep to the trunk. Withdraw until the tip lies on the surface of the muscle.", 22, 15], asm: ["The fluid swells inside the anterior scalene, next to the phrenic nerve. Withdraw to the lateral side of the trunk.", 20, 15] },
        deep: "Too deep. Withdraw to the surface of the middle scalene.",
        medial: [364, "The fluid is on the medial side of the trunk, the side nearer the phrenic nerve. The published technique places the tip at the lateral border."],
        good: { "in": "The fluid lifts the prevertebral fascia off the middle scalene and tracks round the trunk." },
        tail: "With 15 mL of ropivacaine 0.5%, complete hemidiaphragmatic paresis followed in 5.3% after superior trunk block against 72.5% after interscalene block, and partial paresis in 71.1% against 25%."
      },
      steps: [
        { to: 14, say: "The needle enters at the lateral edge of the probe, in plane, and appears in the subcutaneous tissue." },
        { to: "inv+3", fas: "inv", hold: 2600 },
        { to: "pre+3", pre: "Fat of the posterior triangle, beneath omohyoid, then the ", fas: "pre", hold: 3200 },
        { to: "pre+14", say: "Under the fascia, on the surface of the middle scalene. The needle has not crossed the muscle, so the dorsal scapular and long thoracic nerves are not in its path. The stimulator goes on at 1.0 mA.", on: 1, ma: 1, hold: 3200 },
        { to: "L-2", say: "The tip nears the lateral border of the trunk. Deltoid and biceps twitch: the shoulder abducts and the elbow flexes.", hold: 2800 },
        { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
        { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
        { say: "Down to 0.2 mA. No twitch: the tip is not inside the trunk.", ma: 0.2, hold: 2800 },
        { say: "Inject against low pressure. The fluid lifts the fascia and surrounds the trunk.", inject: 1, hold: 3800 },
        { to: 12, say: "The skin over the top of the shoulder is still not covered: the supraclavicular nerves run in a different plane. Withdraw the needle to the subcutaneous tissue.", hold: 2200 },
        { xy: [404, 95], say: "Re-advance flat, between the two fascial layers, towards the edge of sternocleidomastoid. The supraclavicular nerves lie here as small dots, dividing into branches at this level. Higher in the neck they are still under the muscle.", hold: 3200 },
        { say: "Inject 3 mL, the volume used in the study of this selective block. The fluid opens the plane between the two fascial layers and reaches the nerves to the skin over the clavicle and the top of the shoulder.", inject: 1, vol: 3, hold: 4200 },
        { say: "Finding the right level is the skill in this block. Open Probe level, above the image, to see the view when the probe is too high or too low.", flash: 1, hold: 5200 },
        { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
      ]
    },
    suprascapular: {
      title: "Suprascapular nerve block: posterior approach in the supraspinous fossa",
      entry: [640, 60], target: [359, 335], mm: 0.125, ori: ["Lateral", "Medial"],
      scanTitle: "Sonoanatomy in the supraspinous fossa",
      recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
      fascia: [
        { id: "inv", n: "Fascia over trapezius", d: "M0 70C200 64 440 64 640 72", t: "The first layer under the subcutaneous tissue. Trapezius lies directly beneath it." },
        { id: "pre", n: "Fascia of supraspinatus", d: "M0 298C150 316 280 324 380 322C470 318 560 306 640 294", t: "The deep fascia of supraspinatus, just above the bone. The nerve and artery run beneath it. On early scans this bright line was taken for the transverse scapular ligament." }
      ],
      shapes: [
        { id: "tra", t: "muscle", n: "Trapezius", l: "TRAP", k: "path", d: "M0 70C200 64 440 64 640 72V120C440 112 200 114 0 124Z", lx: 150, ly: 102, rec: "strong", x: "The thin superficial muscle. Accessory nerve (cranial nerve XI); it lifts and steadies the scapula." },
        { id: "ssp", t: "muscle", n: "Supraspinatus", l: "SSP", k: "path", d: "M0 130C200 120 440 118 640 126V294C560 306 470 318 380 322C280 324 150 316 0 298Z", lx: 170, ly: 222, rec: "strong", x: "Fills the supraspinous fossa. Supplied by the suprascapular nerve; it starts abduction of the shoulder. The needle passes through it to reach the floor of the fossa." },
        { id: "floor", t: "bone", n: "Floor of the supraspinous fossa", l: "SCAPULA", k: "path", d: "M0 318C150 338 290 348 380 346C470 342 560 328 640 314V400H0Z", cortex: "M0 318C150 338 290 348 380 346C470 342 560 328 640 314", lx: 470, ly: 376, rec: "strong", x: "A bright concave line with a dark shadow beneath: the scapula, between the suprascapular notch and the spinoglenoid notch. This line, and not the notch itself, is what the scan shows.", c: 3 },
        { id: "ssn", t: "nerve", n: "Suprascapular nerve", l: "SSN", k: "circle", cx: 330, cy: 334, r: 9, lx: 330, ly: 310, rec: "strong", target: 1, bright: 1, m: "Supraspinatus and infraspinatus", s: "Shoulder abducts and turns outwards", sup: ["ssn", "hl=supraspinatus%7Cinfraspinatus&hv=-0.35,0.3,-0.9&hg=1", "Supraspinatus and infraspinatus, in red, seen from behind."], x: "A small bright oval on the floor of the fossa, beneath the fascia of supraspinatus and beside its artery. It is often hard to make out at this depth: in volunteers it was identified with certainty in 36% of scans here.", c: 1 },
        { id: "ssa", t: "artery", n: "Suprascapular artery", l: "SSA", k: "circle", cx: 304, cy: 335, r: 7, lx: 284, ly: 312, avoid: 1, rec: "strong", x: "Runs beneath the fascia beside the nerve. Colour Doppler finds it more easily than the nerve and marks the place to inject.", c: 3 }
      ],
      groove: "M0 296H640V352H0Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. Insert it at the medial end of the probe, in plane."],
        subcut: ["Skin and subcutaneous tissue", "The first layer. Trapezius lies beneath."],
        tri: ["Between the muscle layers", "The thin plane between trapezius and supraspinatus. An injection here does not reach the nerve."],
        groove: ["Beneath the fascia of supraspinatus, on the floor of the fossa", "The space between the fascia and the bone, where the nerve and artery run. This is where the local anaesthetic should go."],
        deep: ["Bone", "The needle cannot pass the scapula."]
      },
      zoneNote: { floor: ["warn", "Bone: the tip is on the floor of the fossa. Withdraw a millimetre and inject beneath the fascia. "] },
      wrongNote: "Redirect towards the floor of the fossa.",
      targetNote: "This is the target: through the fascia of supraspinatus, on the floor of the fossa, beside the nerve and away from the artery.",
      la: { "in": [338, 335, 84, 12] },
      consensus: "No consensus list has been published for this block. These are the structures named in the published ultrasound technique.",
      refs: { stim: 24, sens: 25, press: 26, cons: 3, where: 12 }, avoidNote: "Find the artery with colour Doppler before the needle goes in. The pleura is not in this picture, but it lies in front of the scapula: a needle that slips forwards off the bone at the notch is heading for the chest.",
      inj: {
        skin: "A skin wheal only. The nerve lies beneath two muscles, on the bone.",
        tri: "The fluid spreads between trapezius and supraspinatus. It does not reach the nerve.", triZ: [],
        z: { tra: ["The fluid swells inside trapezius. The nerve lies beneath the next muscle, on the bone.", 26, 9], ssp: ["The fluid swells inside supraspinatus, above its deep fascia. Advance until the tip is through the fascia and resting on the floor of the fossa.", 24, 13], floor: ["The tip is against bone and the injection is tight. Withdraw a millimetre.", 9, 5] },
        deep: "The needle cannot pass the bone.",
        good: { "in": "The fluid spreads along the floor of the fossa beneath the fascia, lifts the muscle off the bone and surrounds the nerve." },
        tail: "In cadavers, 10 mL placed by this approach stained the nerve in 11 of 14 shoulders and did not reach the phrenic nerve in any.",
        refuse: "In a study at the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi."
      },
      steps: [
        { to: 14, say: "The needle enters at the medial end of the probe, in plane, and appears in the subcutaneous tissue." },
        { to: "tra+16", say: "Through trapezius, the thin superficial muscle.", hold: 2400 },
        { to: "ssp+70", say: "Into supraspinatus. The nerve is at the bottom of this muscle, about 3.5 cm from the skin, so the needle path is steep and the tip is harder to follow.", hold: 3200 },
        { to: "pre+3", pre: "Through the ", fas: "pre", hold: 3400 },
        { to: "L-2", say: "The tip rests on the floor of the fossa beneath the fascia. With the stimulator at 1.0 mA the shoulder abducts and turns outwards.", on: 1, ma: 1, hold: 3000 },
        { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
        { to: "L+7", say: "Advance a millimetre along the bone. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
        { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
        { say: "Inject against low pressure. The fluid spreads along the bone under the fascia.", inject: 1, hold: 3800 },
        { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
      ]
    }
  };
  /* anterior (subomohyoid) approach to the suprascapular nerve: the superior trunk scene at the level where the nerve has left the trunk */
  DATA.suprascapularant = (function () {
    var s = JSON.parse(JSON.stringify(DATA.superiortrunk)), by = {}; s.shapes.forEach(function (q) { by[q.id] = q; });
    s.title = "Suprascapular nerve block: anterior approach under omohyoid"; s.scanTitle = "Sonoanatomy under omohyoid"; s.target = [484, 166];
    s.altLabel = "Approach"; s.alts = [["suprascapular", "Posterior: supraspinous fossa"], ["suprascapularant", "Anterior: under omohyoid"]]; delete s.variants; delete s.varLabel; delete s.varRef;
    s.shapes = s.shapes.filter(function (q) { return q.id !== "c5" && q.id !== "c6"; });
    by.ssn.hide = 0; by.ssn.target = 1; by.ssn.rec = "strong"; by.ssn.c = 1; by.ssn.x = "A small dark circle under omohyoid, lateral to the brachial plexus. In volunteers it lay at a median depth of 8 mm and was identified in 81% of scans, against 36% in the supraspinous fossa.";
    by.st.target = 0; by.st.wrong = 1; by.st.rec = "weak"; by.st.a = [378, 174, 11.5]; by.st.b = [400, 174, 11.5]; by.st.sheath = [389, 174, 27, 16]; by.st.cx = 389; by.st.cy = 174; by.st.c = 16;
    by.st.wn = "Too medial: this is the brachial plexus. Withdraw to the lateral side of the suprascapular nerve."; by.st.x = "The suprascapular nerve has just left its lateral side. Local anaesthetic placed here can track back to the trunk: in cadavers 5 mL stained it in 9 of 10 injections.";
    by.omo.rec = "strong"; by.omo.c = 1; by.omo.x = "The landmark for this approach. The suprascapular nerve runs laterally beneath this thin strap muscle."; by.tca.c = 0; by.msm.c = 0; by.msm.x = "The nerve runs over its surface. The needle stays superficial to this muscle."; by.mt.x = "Deeper, between the scalene muscles. It is not the target."; by.dsn.c = 0; by.dsn.x = "Runs through the middle scalene, below the needle path of this approach."; by.ltn.c = 0;
    by.phr.c = 18; by.phr.x = "On the front of the anterior scalene, under the same fascia. With this approach and an axillary nerve block, 10 mL on each nerve, the diaphragm was paralysed in 40% of patients."; by.phr.wn = "Withdraw to the lateral side of the suprascapular nerve.";
    s.shapes.forEach(function (q) { if (["ssn", "st", "omo", "phr"].indexOf(q.id) < 0) q.c = 0; });
    s.zones.groove = ["Under omohyoid, beside the suprascapular nerve", "Between the fascia and the surface of the middle scalene, lateral to the brachial plexus. This is where the local anaesthetic should go."];
    s.zoneNote.asm = ["warn", "Far too medial: you have passed the brachial plexus. Withdraw. "]; s.zoneNote.msm = ["warn", "Too deep: the tip has entered the muscle beneath the nerve. Withdraw until it lies on the surface. "];
    s.zones.tri = ["Posterior triangle, between the two fascial layers", "Fat and loose tissue under the investing layer, with omohyoid and the supraclavicular nerves. An injection here does not reach the nerve."];
    s.inj.z.asm = ["The fluid swells inside the anterior scalene, next to the phrenic nerve. Withdraw to the lateral side of the suprascapular nerve.", 20, 15];
    s.wrongNote = "Withdraw to the lateral side of the suprascapular nerve.";
    s.targetNote = "This is the target: under omohyoid and the fascia, beside the lateral border of the suprascapular nerve.";
    s.la = { "in": [470, 166, 34, 17] };
    s.consensus = "No consensus list has been published for this block. These are the structures named in the published descriptions of the anterior approach.";
    s.refs = { stim: 24, sens: 25, press: 26, cons: 1, where: 16 };
    s.avoidNote = "Before the needle goes in, find and name these. The brachial plexus lies just medial to the nerve, and the phrenic nerve beyond it.";
    s.inj.skin = "A skin wheal only. The nerve lies under omohyoid, two fascial layers deeper.";
    s.inj.tri = "The fluid spreads above the fascia, around omohyoid. It does not reach the nerve.";
    s.inj.z.msm = ["The fluid swells inside the middle scalene, deep to the nerve. Withdraw until the tip lies on the surface of the muscle.", 22, 15];
    s.inj.medial = [440, "The fluid is between the nerve and the brachial plexus. From here it reaches the trunk, and the phrenic nerve beyond it, more easily."];
    s.inj.good = { "in": "The fluid spreads under omohyoid and surrounds the nerve." };
    s.inj.tail = "In cadavers, 5 mL placed here stained the suprascapular nerve in 9 of 10 injections, the superior trunk in 9 of 10 and the phrenic nerve in 2 of 10.";
    s.steps = [
      { to: 14, say: "The needle enters at the lateral edge of the probe, in plane, and appears in the subcutaneous tissue." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+3", pre: "Beneath omohyoid, then the ", fas: "pre", hold: 3200 },
      { to: "L-2", say: "The tip nears the lateral side of the nerve, under omohyoid. With the stimulator at 1.0 mA the shoulder abducts and turns outwards.", on: 1, ma: 1, hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject a small volume against low pressure. The fluid surrounds the nerve under omohyoid.", inject: 1, hold: 3800 },
      { say: "The brachial plexus is a few millimetres away, and the phrenic nerve beyond it. That is the price of the easier view. Open Approach, above the image, to compare the posterior route.", hold: 5600 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ];
    return s;
  })();
  DATA.raptir = {
      title: "Retroclavicular approach to the infraclavicular block (RAPTIR)",
      entry: [556, 292], target: [367, 322], mm: 0.125, up: 64, ori: ["Caudad", "Cephalad"],
      scanTitle: "Sonoanatomy below the clavicle",
      recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
      fascia: [
        { id: "inv", n: "Pectoral fascia", res: 12, d: "M0 80C200 74 420 74 556 86", t: "The first layer under the subcutaneous tissue, covering pectoralis major." },
        { id: "pre", n: "Fascia beneath pectoralis minor", res: 16, d: "M0 218C200 216 400 212 556 196", t: "The layer under pectoralis minor. The artery, the vein and the three cords lie beneath it." }
      ],
      shapes: [
        { id: "clav", t: "bone", n: "Clavicle and its acoustic shadow", l: "CLAV", k: "path", d: "M556 100C568 76 612 66 640 72V400H556Z", cortex: "M556 100C568 76 612 66 640 72", lx: 600, ly: 96, rec: "strong", x: "A bright curved line with nothing visible beneath it. The needle enters the skin behind this bone and crosses the shadow unseen. In six cadaver dissections the suprascapular nerve touched the needle there in four, and lay within 2 cm in the other two.", c: 11 },
        { id: "pmaj", t: "muscle", n: "Pectoralis major", l: "PMaj", k: "path", d: "M0 84C200 78 420 78 556 90V150C420 142 200 144 0 152Z", lx: 150, ly: 120, rec: "strong", x: "The superficial muscle of the chest wall. Medial and lateral pectoral nerves." },
        { id: "pmin", t: "muscle", n: "Pectoralis minor", l: "PMin", k: "path", d: "M0 160C200 152 400 154 520 172C480 206 300 214 0 214Z", lx: 170, ly: 188, rec: "strong", x: "Deep to pectoralis major. The artery, vein and cords lie beneath it." },
        { id: "aa", t: "artery", n: "Axillary artery", l: "AA", k: "circle", cx: 330, cy: 290, r: 24, lx: 330, ly: 294, avoid: 1, rec: "strong", x: "Round and pulsatile, about 3 cm deep: a mean of 3.1 cm in the first clinical study. The three cords are arranged around it, and the needle is aimed at its back wall.", c: 1 },
        { id: "av", t: "vein", n: "Axillary vein", l: "AV", k: "ellipse", cx: 232, cy: 300, rx: 32, ry: 23, lx: 232, ly: 304, avoid: 1, rec: "strong", x: "Caudad and medial to the artery, and compressible. It is on the far side of the artery from the needle." },
        { id: "lc", t: "nerve", n: "Lateral cord", l: "LC", k: "circle", cx: 372, cy: 262, r: 9, lx: 396, ly: 252, rec: "strong", target: 1, bright: 1, m: "Biceps and brachialis through the musculocutaneous nerve, and the lateral root of the median nerve", s: "Elbow flexes", x: "Usually on the cephalad side of the artery. The arrangement of the cords around the artery varies between patients." },
        { id: "pc", t: "nerve", n: "Posterior cord", l: "PC", k: "circle", cx: 338, cy: 326, r: 9, lx: 318, ly: 350, rec: "strong", target: 1, bright: 1, m: "Triceps and the wrist and finger extensors through the radial nerve, and deltoid through the axillary nerve", s: "Wrist and fingers extend", x: "Usually behind the artery. This approach brings the needle straight to it." },
        { id: "mc", t: "nerve", n: "Medial cord", l: "MC", k: "circle", cx: 285, cy: 296, r: 8, lx: 285, ly: 332, rec: "strong", target: 1, bright: 1, m: "Finger flexors and the small muscles of the hand through the ulnar nerve and the medial root of the median nerve", s: "Fingers flex", x: "Usually between the artery and the vein, the cord furthest from the needle." },
        { id: "chest", t: "bone", n: "Chest wall: rib and pleura", l: "PLEURA", k: "path", d: "M0 368C100 362 200 368 280 392V400H0Z", cortex: "M0 368C100 362 200 368 280 392", lx: 120, ly: 392, avoid: 1, wrong: 1, x: "Deep and caudad to the vessels. A needle aimed too deep or carried too far is heading here.", wn: "Withdraw to the back of the artery.", hit: ["Chest wall", "Stop and withdraw. The tip is at the chest wall, next to the pleura."] }
      ],
      groove: "M0 198H556V360H0Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet."],
        subcut: ["Skin and subcutaneous tissue", "The first layer. Pectoralis major lies beneath."],
        tri: ["Between the pectoral muscles", "The plane between pectoralis major and pectoralis minor. An injection here does not reach the cords."],
        groove: ["Beneath pectoralis minor, around the axillary artery", "Fat around the artery, the vein and the three cords. The local anaesthetic should go behind the artery."],
        deep: ["Deep to the vessels", "Too deep: the chest wall and pleura lie this way. Withdraw."]
      },
      zoneNote: { pmaj: ["", "Too superficial. Withdraw and aim behind the artery. "], pmin: ["", "Too superficial. Withdraw and aim behind the artery. "], chest: ["warn", "Stop: the tip is at the chest wall. Withdraw. "] },
      wrongNote: "Redirect to the back of the artery.",
      targetNote: "This is the target: behind the axillary artery, beside the posterior cord.",
      la: { "in": [340, 324, 52, 15] },
      consensus: "No consensus list has been published for this block. These are the structures named in the published technique.",
      refs: { stim: 24, sens: 25, press: 26, cons: 8, where: 1 }, avoidNote: "Find the artery and the vein before the needle moves, and look for the pleura. The first part of the needle path, behind the clavicle, cannot be seen at all.",
      inj: {
        skin: "A skin wheal only.",
        refuse: "In a study at the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.",
        tri: "The fluid spreads between the pectoral muscles. It does not reach the cords.", triZ: [],
        z: { pmaj: ["The fluid swells inside pectoralis major. The cords are two layers deeper.", 26, 10], pmin: ["The fluid swells inside pectoralis minor. The cords lie beneath this muscle.", 24, 9] },
        deep: "Too deep. Withdraw to the back of the artery.",
        medial: [304, "The fluid is on the caudad side of the artery, beside the vein. The published technique places it behind the artery."],
        good: { "in": "The fluid spreads behind the artery and lifts it forwards, reaching the three cords." },
        tail: "In the first clinical study of this approach, surgery was completed under the block in 96% of 50 patients. The volume shown is illustrative."
      },
      steps: [
        { to: 5, say: "The needle went in behind the clavicle and has crossed its shadow out of sight. It comes into view here, almost parallel to the probe.", hold: 4600 },
        { to: 96, say: "Clear of the shadow the whole shaft is bright, because the beam meets it almost at a right angle. Advance towards the back of the artery.", hold: 3400 },
        { to: "L-2", say: "The tip is behind the artery, near the posterior cord. With the stimulator at 1.0 mA the wrist and fingers extend.", on: 1, ma: 1, hold: 3000 },
        { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
        { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
        { say: "Down to 0.2 mA. No twitch: the tip is not inside the cord.", ma: 0.2, hold: 2800 },
        { say: "Inject against low pressure. The fluid spreads behind the artery and lifts it forwards.", inject: 1, hold: 3800 },
        { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
      ]
  };
  DATA.costoclavicular = {
      title: "Costoclavicular approach to the infraclavicular block",
      entry: [636, 58], target: [298, 245], mm: 0.11, up: 30, ori: ["Medial", "Lateral"],
      scanTitle: "Sonoanatomy of the costoclavicular space",
      recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
      fascia: [
        { id: "inv", n: "Pectoral fascia", res: 12, d: "M0 62C200 58 420 60 640 64", t: "The first layer under the subcutaneous tissue, over pectoralis major and, laterally, deltoid." },
        { id: "pre", n: "Clavipectoral fascia", res: 18, d: "M0 204C150 202 300 198 420 188C500 182 580 180 640 182", t: "The layer beneath subclavius and pectoralis minor. The artery, the vein and the three cords lie under it, in the costoclavicular space." }
      ],
      shapes: [
        { id: "pmaj", t: "muscle", n: "Pectoralis major", l: "PMaj", k: "path", d: "M0 66C200 62 400 64 528 68V136C400 138 200 138 0 142Z", lx: 210, ly: 104, rec: "strong", x: "The superficial muscle of the chest wall. The costoclavicular space lies two layers beneath it.", c: 1 },
        { id: "delt", t: "muscle", n: "Deltoid", l: "DELT", k: "path", d: "M540 68C580 66 620 66 640 67V130C610 132 570 134 540 130Z", lx: 594, ly: 100, x: "Lateral to the deltopectoral groove. With a lateral-to-medial needle it was crossed in six of eight cadaver needle paths.", c: 6 },
        { id: "cv", t: "vein", n: "Cephalic vein", l: "CV", k: "ellipse", cx: 534, cy: 92, rx: 8, ry: 5, lx: 516, ly: 82, avoid: 1, x: "In the deltopectoral groove, close to the needle entry. It was consistently near the needle path in cadavers, though not punctured.", c: 6 },
        { id: "scl", t: "muscle", n: "Subclavius", l: "SCL", k: "path", d: "M0 150C120 144 260 144 380 156C340 182 200 196 0 198Z", lx: 150, ly: 176, rec: "strong", x: "Beneath the clavicle, forming the roof of the costoclavicular space. The cords lie deep to it.", c: 1 },
        { id: "pmin", t: "muscle", n: "Pectoralis minor", l: "PMin", k: "path", d: "M472 150C530 144 600 144 640 146V178C590 176 520 178 472 180Z", lx: 566, ly: 166, x: "At the lateral edge of the view. The needle crossed it in three of eight cadaver paths.", c: 6 },
        { id: "taa", t: "artery", n: "Thoracoacromial artery", l: "TAA", k: "circle", cx: 436, cy: 196, r: 5, lx: 436, ly: 218, avoid: 1, x: "Pierces the clavipectoral fascia near the needle path. Look for it with colour Doppler before the needle passes.", c: 6 },
        { id: "av", t: "vein", n: "Axillary vein", l: "AV", k: "ellipse", cx: 96, cy: 252, rx: 46, ry: 28, lx: 96, ly: 256, avoid: 1, rec: "strong", x: "The most medial structure in the space, and compressible. Keep the needle lateral to the artery." },
        { id: "aa", t: "artery", n: "Axillary artery", l: "AA", k: "circle", cx: 208, cy: 250, r: 32, lx: 208, ly: 254, avoid: 1, rec: "strong", x: "Round and pulsatile. The three cords are clustered on its lateral side.", c: 1 },
        { id: "lc", t: "nerve", n: "Lateral cord", l: "LC", k: "circle", cx: 284, cy: 226, r: 14, lx: 262, ly: 210, rec: "strong", target: 1, bright: 1, m: "Biceps and brachialis through the musculocutaneous nerve, and the lateral root of the median nerve", s: "Elbow flexes", x: "The most superficial cord, in front of the other two. The first one the needle meets.", c: 2 },
        { id: "mc", t: "nerve", n: "Medial cord", l: "MC", k: "circle", cx: 288, cy: 262, r: 14, lx: 268, ly: 290, rec: "strong", target: 1, bright: 1, m: "Finger flexors and the small muscles of the hand through the ulnar nerve and the medial root of the median nerve", s: "Fingers flex", x: "Directly behind the lateral cord and medial to the posterior cord.", c: 2 },
        { id: "pc", t: "nerve", n: "Posterior cord", l: "PC", k: "circle", cx: 322, cy: 248, r: 14, lx: 352, ly: 272, rec: "strong", target: 1, bright: 1, m: "Triceps and the wrist and finger extensors through the radial nerve, and deltoid through the axillary nerve", s: "Wrist and fingers extend", x: "The most lateral cord, beside the medial cord and behind and lateral to the lateral cord.", c: 2 },
        { id: "sa", t: "muscle", n: "Serratus anterior", l: "SA", k: "path", d: "M0 306C160 300 320 302 460 312C540 318 600 324 640 328V350C600 346 540 342 460 336C320 328 160 326 0 330Z", lx: 300, ly: 322, x: "On the chest wall, forming the floor of the costoclavicular space." },
        { id: "chest", t: "bone", n: "Chest wall: rib and pleura", l: "PLEURA", k: "path", d: "M0 346C160 342 320 346 460 358C540 364 600 370 640 374V400H0Z", cortex: "M0 346C160 342 320 346 460 358C540 364 600 370 640 374", lx: 150, ly: 380, avoid: 1, wrong: 1, x: "Beneath serratus anterior. A needle carried too deep or too far is heading for the pleura.", wn: "Withdraw to the cords, lateral to the artery.", hit: ["Chest wall", "Stop and withdraw. The tip is at the chest wall, next to the pleura."] }
      ],
      groove: "M150 208H450V302H150Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
        subcut: ["Skin and subcutaneous tissue", "The first layer. Pectoralis major and, laterally, deltoid lie beneath."],
        tri: ["Between pectoralis major and the clavipectoral fascia", "Above the costoclavicular space. An injection here does not reach the cords."],
        groove: ["The costoclavicular space", "Beneath subclavius and the clavipectoral fascia, above serratus anterior: the artery, the vein and the three cords."],
        deep: ["Deep to the space", "Too deep: serratus anterior and the chest wall lie this way. Withdraw."]
      },
      zoneNote: { pmaj: ["", "Too superficial. Withdraw and aim for the cords beneath the clavipectoral fascia. "], delt: ["", "Still superficial. "], scl: ["", "Inside subclavius. The cords lie just deep to it. "], pmin: ["", "Inside pectoralis minor. "], sa: ["warn", "Too deep: the chest wall is beneath. "], chest: ["warn", "Stop: the tip is at the chest wall. Withdraw. "] },
      wrongNote: "Redirect to the middle of the three cords, lateral to the artery.",
      targetNote: "This is the target: the middle of the cluster, between the three cords.",
      la: { "in": [300, 244, 54, 32] },
      consensus: "No consensus list has been published for this block. These are the structures named in the published technique.",
      refs: { stim: 26, sens: 27, press: 28, cons: 1, where: 1 }, avoidNote: "Find the artery and the vein before the needle moves, run colour Doppler over the needle path for the thoracoacromial artery and the cephalic vein, and keep the pleura in view beneath serratus anterior.",
      inj: {
        skin: "A skin wheal only.",
        refuse: "In a study at the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.",
        tri: "The fluid spreads above the clavipectoral fascia. It does not reach the cords.", triZ: [],
        z: { pmaj: ["The fluid swells inside pectoralis major. The cords are two layers deeper.", 26, 10], delt: ["The fluid swells inside deltoid.", 20, 8], scl: ["The fluid swells inside subclavius. The cords lie just beneath.", 24, 8], pmin: ["The fluid swells inside pectoralis minor.", 20, 7], sa: ["The fluid is in serratus anterior, on the chest wall. Withdraw.", 22, 7] },
        deep: "Too deep. Withdraw to the cords, lateral to the artery.",
        medial: [262, "The fluid is beside the artery, medial to the cords. Withdraw slightly and redirect lateral to the artery."],
        far: [42, "The fluid is in the costoclavicular space but away from the cords. Redirect to the middle of the cluster."],
        good: { "in": "The fluid spreads among the three cords, lateral to the artery, and separates them." },
        tail: "In the first clinical description, 20 mL of ropivacaine 0.5% placed here was successful in 29 of 30 patients."
      },
      steps: [
        { to: 14, say: "The needle enters at the lateral end of the probe, in plane, and appears beneath the skin." },
        { to: "inv+3", fas: "inv", hold: 2400 },
        { to: 150, say: "It crosses deltoid and pectoralis major. Keep the whole shaft in view, and watch for the thoracoacromial artery near the clavipectoral fascia.", hold: 3600 },
        { to: "pre+3", pre: "Through the ", fas: "pre", hold: 3200 },
        { to: "L-3", say: "The tip reaches the cords, lateral to the artery. With the stimulator at 1.0 mA, a twitch in the arm or hand confirms the plexus.", on: 1, ma: 1, hold: 3200 },
        { say: "Turn the current down to 0.5 mA. If the twitch persists at 0.2 mA, the tip may be inside a cord: withdraw.", ma: 0.5, hold: 3000 },
        { say: "Inject against low pressure, in the middle of the three cords. The fluid separates them.", inject: 1, hold: 3800 },
        { say: "A septum often divides the lateral cord from the other two. Many give a second injection deep to it, beside the medial and posterior cords.", hold: 4600 },
        { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
      ]
  };
  DATA.supraclavicular = {
      title: "Supraclavicular brachial plexus block",
      entry: [640, 60], target: [302, 270], ori: ["Medial", "Lateral"],
      scanTitle: "Sonoanatomy in the supraclavicular fossa", varLabel: "Variations",
      recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
      fascia: [
        { id: "inv", n: "Investing layer of the deep cervical fascia", d: "M0 72C200 66 440 66 640 74", t: "The first layer under the subcutaneous tissue." },
        { id: "pre", n: "Prevertebral layer of the deep cervical fascia", d: "M0 128C160 120 330 110 470 114C540 116 600 124 640 132", t: "The layer over the scalene muscles and the plexus. Beneath it the needle is in the same compartment as the trunks." }
      ],
      shapes: [
        { id: "omo", t: "muscle", n: "Omohyoid, inferior belly", l: "OH", k: "path", d: "M250 92C300 82 400 82 450 94C400 104 300 104 250 92Z", lx: 350, ly: 97, rec: "weak", x: "A thin strap muscle crossing above the plexus. Ansa cervicalis (C1 to C3)." },
        { id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: "M70 150C110 136 170 140 196 170C210 200 204 250 180 272C140 286 90 270 76 236C62 204 56 170 70 150Z", lx: 130, ly: 214, rec: "weak", x: "Medial to the artery, attaching to the first rib. The phrenic nerve runs on its surface. If the needle is here it has crossed the artery." },
        { id: "msm", t: "muscle", n: "Middle scalene", l: "MSM", k: "path", d: "M420 150C480 140 560 146 640 160V300C580 300 520 290 470 268C440 240 420 190 420 150Z", lx: 545, ly: 222, rec: "strong", x: "Lateral and deep to the plexus. A needle coming from the lateral side often crosses its edge." },
        { id: "sa", t: "artery", n: "Subclavian artery", l: "SA", k: "circle", cx: 262, cy: 232, r: 34, lx: 262, ly: 236, avoid: 1, rec: "strong", x: "Round and pulsatile, resting on the first rib. It is the landmark for the whole block: the plexus lies on its lateral side." },
        { id: "rib", t: "bone", n: "First rib", l: "1st RIB", k: "path", d: "M150 300C230 276 380 270 500 296V400H150Z", cortex: "M150 300C230 276 380 270 500 296", lx: 330, ly: 332, rec: "strong", x: "A bright line with a clean dark shadow beneath it. The artery and the plexus sit on it, and it stands between the needle and the lung.", hit: ["On the first rib", "The tip is on bone. Withdraw a millimetre: the corner pocket is just above the rib, beside the artery."] },
        { id: "pleura", t: "bone", n: "Pleura", l: "PLEURA", k: "path", d: "M0 286C60 290 110 296 150 304V400H0ZM500 300C550 306 600 318 640 332V400H500Z", cortex: "M0 286C60 290 110 296 150 304M500 300C550 306 600 318 640 332", lx: 66, ly: 332, avoid: 1, rec: "strong", x: "A bright line on either side of the rib that slides with breathing, with lung beneath it. This is the structure the block is built around avoiding.", hit: ["Pleura", "Stop and withdraw. The tip has reached the pleura. A pneumothorax can declare itself hours or days later."], c: 31 },
        { id: "ut", t: "nerve", n: "Upper trunk and its divisions", l: "UT", k: "duo", a: [383, 129, 9], b: [401, 127, 9], sheath: [392, 128, 23, 12], cx: 392, cy: 128, lx: 434, ly: 128, rec: "strong", target: 1, m: "Deltoid, biceps and the shoulder muscles (C5, C6)", s: "Shoulder abducts and elbow flexes", x: "The most superficial and lateral part of the cluster. In this fossa the trunks are dividing, and the plexus looks like a bunch of grapes." },
        { id: "mt", t: "nerve", n: "Middle trunk", l: "MT", k: "duo", a: [358, 154, 10], b: [378, 150, 10], sheath: [368, 152, 24, 14], cx: 368, cy: 152, lx: 412, ly: 156, rec: "strong", target: 1, m: "Triceps and the wrist extensors (C7)", s: "Elbow and wrist extend", x: "The middle of the cluster." },
        { id: "lt", t: "nerve", n: "Lower trunk", l: "LT", k: "duo", a: [333, 188, 10.5], b: [354, 180, 10.5], sheath: [344, 184, 25, 16], cx: 344, cy: 184, lx: 390, ly: 192, rec: "strong", target: 1, m: "Finger flexors and the small muscles of the hand (C8, T1)", s: "Fingers flex", x: "The deepest part of the cluster, nearest the artery and the rib. It carries the ulnar side of the hand and is the part most often missed.", c: 14 },
        { id: "phr", t: "nerve", n: "Phrenic nerve", l: "", k: "circle", cx: 150, cy: 146, r: 4, lx: 150, ly: 132, avoid: 1, wrong: 1, rec: "weak", m: "Diaphragm", s: "Hiccup-like twitch of the diaphragm: the tip is far too medial", wn: "Withdraw to the lateral side of the artery.", x: "On the front of the anterior scalene, well medial to the needle path. It is still reached by the local anaesthetic in many patients.", c: 21 },
        { id: "dsa", t: "artery", n: "Artery crossing the plexus", l: "", k: "circle", cx: 386, cy: 171, r: 6, lx: 414, ly: 176, avoid: 1, hide: 1, rec: "weak", x: "A branch of the subclavian artery, the dorsal scapular or the transverse cervical artery, running through the plexus. Colour Doppler shows it.", c: 34 }
      ],
      groove: "M196 112H470V284H196Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
        subcut: ["Skin and subcutaneous tissue", "The first layer."],
        tri: ["Posterior triangle, between the two fascial layers", "Fat and loose tissue under the investing layer, with omohyoid. An injection here does not reach the plexus."],
        groove: ["Beside the plexus, lateral to the artery", "Beneath the prevertebral layer, in the compartment that holds the trunks. The corner pocket is its deepest point, where the artery meets the first rib."],
        deep: ["Outside the plexus compartment", "Withdraw and redirect towards the lateral side of the artery."]
      },
      zoneNote: { omo: ["", "Too superficial: this muscle lies above the plexus. "], asm: ["warn", "Too medial: you have crossed the artery. Withdraw. "] },
      wrongNote: "Withdraw to the lateral side of the artery.",
      targetNote: "This is the corner pocket: the angle between the subclavian artery and the first rib, beneath the lower trunk.",
      la: { "in": [322, 262, 40, 12] },
      consensus: "No consensus list has been published for this block. These are the structures named in the published technique.",
      refs: { stim: 24, sens: 25, press: 26, cons: 3, where: 3, "var": 34 }, varRef: 34, avoidNote: "Find and name these before the needle goes in. The pleura lies on both sides of the first rib, a few millimetres from the target.",
      variants: [
        { n: "Usual anatomy", t: "The trunks and their divisions lie in a cluster on the lateral side of the subclavian artery, above the first rib." },
        { n: "Artery through the plexus", t: "A branch of the subclavian artery can run through or over the plexus. It has been reported to wall off part of the plexus from the local anaesthetic and cause a partial block, and it is a vessel to avoid. Scan with colour Doppler before the block.", set: { dsa: { hide: 0 } } }
      ],
      inj: {
        skin: "A skin wheal only. The plexus lies beneath two layers of fascia.",
        refuse: "At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.",
        tri: "The fluid spreads above the prevertebral layer, around omohyoid. It does not reach the plexus.", triZ: ["omo"],
        z: { msm: ["The fluid swells inside the middle scalene, lateral to the plexus. Advance out of the muscle towards the artery.", 24, 14], asm: ["The fluid swells inside the anterior scalene, on the wrong side of the artery and next to the phrenic nerve. Withdraw.", 20, 15] },
        deep: "The fluid is outside the compartment that holds the plexus. Withdraw and redirect.",
        medial: [290, "The fluid is over the artery, on its medial side. The plexus lies lateral to the artery."],
        far: [62, "The fluid is beside the plexus but away from the corner pocket. Spread to the lower trunk, deepest in the cluster, is not assured."],
        good: { "in": "The fluid fills the corner pocket and lifts the plexus up and away from the rib." },
        tail: "In 510 consecutive blocks, surgical anaesthesia followed a single attempt in 94.6%, with no symptomatic pneumothorax."
      },
      steps: [
        { to: 14, say: "The needle enters at the lateral end of the probe, in plane, and appears in the subcutaneous tissue." },
        { to: "inv+3", fas: "inv", hold: 2600 },
        { to: "pre+3", pre: "Through the ", fas: "pre", hold: 3000 },
        { to: 310, say: "The needle passes beneath the plexus, aiming for the angle between the artery and the first rib. With the stimulator at 1.0 mA the fingers flex: the lower trunk is just above the needle.", on: 1, ma: 1, hold: 3600 },
        { say: "Turn the current down. At 0.5 mA the twitch fades: the tip is not against the trunk.", ma: 0.5, hold: 2600 },
        { to: "L", say: "Advance to the corner pocket, where the artery meets the first rib. Keep the tip in view the whole way: the pleura lies on either side of the rib.", hold: 3800 },
        { say: "Down to 0.2 mA. No twitch.", ma: 0.2, hold: 2400 },
        { say: "Inject against low pressure. The fluid lifts the plexus up and away from the rib.", inject: 1, hold: 3800 },
        { say: "Many operators then place a second injection higher, among the trunks. Open Variations, above the image, to see a vessel that can cross the plexus.", flash: 1, hold: 5400 },
        { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
      ]
  };
  /* shoulder pericapsular (SPENG) block, superficial plane: longitudinal view between the coracoid and the humeral head */
  DATA.speng = {
      title: "Shoulder pericapsular (SPENG) block: plane between deltoid and the subscapularis tendon",
      entry: [640, 60], target: [400, 154], mm: 0.1, ori: ["Medial", "Lateral"],
      scanTitle: "Sonoanatomy between the coracoid and the humeral head",
      recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
      noStim: 1, no3d: 1,
      stimNote: "There is no nerve to find, so stimulation has no defined end point. None of the full-text clinical reports read for this page used a nerve stimulator.",
      dopNote: "Scan the whole needle path in colour before the needle goes in. No vessel is drawn in this model, and none is named as a hazard in the published descriptions, so look for one on the real scan.",
      fascia: [
        { id: "inv", n: "Fascia over deltoid", d: "M0 74C200 70 440 70 640 76", t: "The first layer under the subcutaneous tissue. Deltoid lies directly beneath it." },
        { id: "pre", n: "Deep layer of the deltoid fascia", d: "M0 122C40 116 84 118 116 134C160 140 240 136 300 142C400 150 520 152 640 160", t: "The layer on the deep surface of deltoid. The target plane lies just beneath it, on the superficial layer of the subscapularis fascia." }
      ],
      shapes: [
        { id: "del", t: "muscle", n: "Deltoid", l: "DELT", k: "path", d: "M-8 74H0C200 70 440 70 640 76H648V160H640C520 152 400 150 300 142C240 136 160 140 116 134C84 118 40 116 0 122H-8Z", lx: 210, ly: 98, rec: "strong", x: "The superficial muscle across the whole view, supplied by the axillary nerve. The needle passes through it to reach the plane on its deep surface.", c: 1 },
        { id: "ssc", t: "muscle", n: "Subscapularis, myotendinous junction", l: "SSC", k: "path", d: "M112 154C180 146 240 150 300 152L301 241L287 249L260 268L237 289L217 313L201 339L189 368L181 398L180 408H112Z", lx: 214, ly: 214, rec: "strong", x: "Medially the muscle turns into tendon. The myotendinous junction has a mixed, dotted echo pattern. The superficial plane lies in front of it.", c: 2 },
        { id: "sst", t: "muscle", n: "Subscapularis tendon", l: "SSC TENDON", k: "path", d: "M300 152C400 160 520 162 640 170H648V218H640L621 212L604 209L585 206L564 204L542 202L517 201L491 201L463 202L434 204L419 205L383 211L349 221L317 233L301 241Z", lx: 520, ly: 190, rec: "strong", x: "A band over the round humeral head. It is tough: in one report the needle felt as if it had touched bone and would not pass. Place the tip on its surface, not in it.", c: 1 },
        { id: "cor", t: "bone", n: "Coracoid process", l: "CORACOID", k: "path", d: "M-8 150H0C24 136 62 130 94 138C112 144 120 160 120 178V408H-8Z", cortex: "M0 150C24 136 62 130 94 138C112 144 120 160 120 178", lx: 56, ly: 214, rec: "strong", x: "A bright curved line with a dark shadow beneath, at the medial end of the view.", c: 2, hit: ["Bone contact: coracoid process", "Too medial. Withdraw and redirect laterally, over the subscapularis tendon."] },
        { id: "hh", t: "bone", n: "Humeral head", l: "HUMERAL HEAD", k: "path", d: "M188 408L190 400C206 300 300 228 420 214C520 204 600 214 640 226H648V408Z", cortex: "M190 400C206 300 300 228 420 214C520 204 600 214 640 226", lx: 470, ly: 300, rec: "strong", x: "A round bright line with a dark shadow beneath. The subscapularis tendon lies over it.", c: 1, hit: ["Bone contact: humeral head", "The tip has passed through subscapularis to the bone. Withdraw to the plane between deltoid and the tendon."] }
      ],
      groove: "M0 100H640V196H0Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. In this model it enters at the lateral end of the probe, in plane."],
        subcut: ["Skin and subcutaneous tissue", "The first layer. Deltoid lies beneath."],
        tri: ["Within the deltoid layer", "Advance through the deep layer of the deltoid fascia."],
        groove: ["Between deltoid and the subscapularis tendon", "The superficial plane, between the deep layer of the deltoid fascia and the superficial layer of the subscapularis fascia. This is where the local anaesthetic should go."],
        deep: ["Beneath subscapularis, on the joint capsule", "The deep plane of the SHAC version. This model shows the superficial injection: withdraw through subscapularis to the plane under deltoid."]
      },
      zoneNote: { del: ["", "Advance to the deep surface of deltoid. "], ssc: ["warn", "The tip is inside subscapularis, beneath the superficial plane. Withdraw to its surface. "], sst: ["warn", "The tip is inside the tendon. Do not force it: withdraw a millimetre to its surface. "] },
      wrongNote: "Withdraw to the plane between deltoid and the subscapularis tendon.",
      targetNote: "This is the target: between deltoid and the subscapularis tendon, over the humeral head.",
      la: { "in": [400, 154, 80, 8] },
      consensus: "No consensus list has been published for this block, and an international consensus on block names did not name it. These are the structures named in the published technique.",
      refs: { cons: 11, where: 4 }, avoidNote: "No vessel or nerve in this view is named as a hazard in the published descriptions. Run colour Doppler over the planned path before needling, and do not force the needle into the subscapularis tendon.",
      inj: {
        skin: "A skin wheal only. The plane lies beneath deltoid.",
        tri: "The fluid stays within the deltoid layer. Advance through the deep layer of its fascia.", triZ: [],
        z: { del: ["The fluid swells inside deltoid. Advance until the tip is through its deep fascia, on the subscapularis tendon.", 24, 12], ssc: ["The fluid swells inside subscapularis. Withdraw to the plane on its surface.", 20, 12], sst: ["The tendon resists and the injection is tight. Withdraw a millimetre to its surface.", 9, 5] },
        deep: "The fluid spreads beneath subscapularis, over the joint capsule. This is the deep injection of the SHAC version, given after the superficial one. In cadavers, injectate placed here sometimes entered the joint.",
        medial: [116, "The fluid is over the coracoid, medial to subscapularis. Redirect laterally, over the subscapularis tendon."],
        good: { "in": "The fluid opens the plane between deltoid and the subscapularis tendon and spreads along it, lifting deltoid off the tendon." },
        tail: "In a trial of 50 patients, 15 mL of bupivacaine 0.25% placed here was followed by no phrenic nerve palsy, against 24% after interscalene block; palsy was judged clinically."
      },
      steps: [
        { to: 14, say: "In this model the needle enters at the lateral end of the probe, in plane, and appears in the subcutaneous tissue." },
        { to: "inv+3", fas: "inv", hold: 2600 },
        { to: "pre-8", say: "Through deltoid. Keep the whole shaft and the tip in view.", hold: 2600 },
        { to: "pre+3", pre: "Through the ", fas: "pre", hold: 3400 },
        { to: "L", say: "The tip lies between deltoid and the subscapularis tendon. The tendon is tough: if the needle meets it, it feels like bone. Do not force it.", hold: 3400 },
        { say: "Inject against low pressure. The plane opens between deltoid and the tendon. One trial used 15 mL here.", inject: 1, vol: 15, hold: 4200 },
        { say: "The SHAC version adds a second, smaller injection beneath subscapularis, beside the humeral head. Most trials used the superficial plane alone.", hold: 5200 },
        { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
      ]
  };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
  function shapeSvg(s, st) {
    st = st ? ' style="' + st + '"' : "";
    if (s.sheath) return '<ellipse class="shape" cx="' + s.sheath[0] + '" cy="' + s.sheath[1] + '" rx="' + s.sheath[2] + '" ry="' + s.sheath[3] + '"/>';
    if (s.k === "circle") return '<circle class="shape"' + st + ' cx="' + s.cx + '" cy="' + s.cy + '" r="' + s.r + '"/>' + (s.r < 10 ? '<circle class="hit" cx="' + s.cx + '" cy="' + s.cy + '" r="15"/>' : "");
    if (s.k === "duo") return '<circle class="shape"' + st + ' cx="' + s.a[0] + '" cy="' + s.a[1] + '" r="' + s.a[2] + '"/><circle class="shape"' + st + ' cx="' + s.b[0] + '" cy="' + s.b[1] + '" r="' + s.b[2] + '"/>';
    if (s.k === "ellipse") return '<ellipse class="shape"' + st + ' cx="' + s.cx + '" cy="' + s.cy + '" rx="' + s.rx + '" ry="' + s.ry + '"/>';
    return '<path class="shape"' + st + ' d="' + s.d + '"/>' + (s.cortex ? '<path class="cortex" d="' + s.cortex + '"/>' : "");
  }
  function pathOf(s) { if (s.k === "path") return new Path2D(s.d); var p = new Path2D(); if (s.sheath) { p.ellipse(s.sheath[0], s.sheath[1], s.sheath[2], s.sheath[3], 0, 0, 6.2832); return p; } if (s.k === "circle") p.arc(s.cx, s.cy, s.r, 0, 6.2832); else if (s.k === "duo") { p.arc(s.a[0], s.a[1], s.a[2], 0, 6.2832); p.moveTo(s.b[0] + s.b[2], s.b[1]); p.arc(s.b[0], s.b[1], s.b[2], 0, 6.2832); } else p.ellipse(s.cx, s.cy, s.rx, s.ry, 0, 0, 6.2832); return p; }
  function paintAN(B, bb) {
    if (B.look === "acoustic" && window.NORA_USA) return window.NORA_USA.paintAN(B, bb);   /* opt-in acoustic look (assets/usacoustic.js); every other block is untouched */
    var W = 640, H = 400, K = 2, c = document.createElement("canvas"); c.width = W * K; c.height = H * K; var g = c.getContext("2d"); g.scale(K, K);
    var seed = 5, R = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, of = function (t) { return B.shapes.filter(function (s) { return s.t === t; }); }, i, x, y, r, n;
    var blob = function (x, y, r, fill, line) { g.beginPath(); g.ellipse(x, y, r, r * (0.62 + R() * 0.38), R() * 3.1, 0, 6.2832); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 0.6; g.stroke(); } };
    g.fillStyle = "#DDB564"; g.fillRect(0, 0, W, H);                                   /* fat and loose tissue: lobules */
    for (i = 0; i < 1500; i++) blob(R() * W, 46 + R() * (H - 46), 3.5 + R() * 8, "hsl(" + (38 + R() * 9).toFixed(0) + "," + (60 + R() * 20).toFixed(0) + "%," + (60 + R() * 16).toFixed(0) + "%)", "rgba(140,96,36,.28)");
    g.fillStyle = "#C08A68"; g.fillRect(0, 46, W, 8); g.fillStyle = "#EBC0A2"; g.fillRect(0, 46, W, 3);  /* skin */
    of("muscle").forEach(function (s) { var p = pathOf(s), b = bb(s);
      if (s.organ) { g.save(); g.clip(p); g.fillStyle = s.organ[0]; g.fillRect(b.x, b.y, b.width, b.height);   /* an organ (bowel, kidney): its own colour, no muscle fascicles */
        [[26, 0.14], [12, 0.2]].forEach(function (q) { g.strokeStyle = "rgba(40,10,10," + q[1] + ")"; g.lineWidth = q[0]; g.stroke(p); });
        var og = g.createLinearGradient(b.x, b.y, b.x + b.width * 0.55, b.y + b.height); og.addColorStop(0, "rgba(255,235,225,.28)"); og.addColorStop(0.6, "rgba(255,255,255,0)"); g.fillStyle = og; g.fillRect(b.x, b.y, b.width, b.height);
        g.restore(); g.strokeStyle = s.organ[1]; g.lineWidth = 2.5; g.stroke(p); return; }
      g.save(); g.clip(p); g.fillStyle = "#6E1814"; g.fillRect(b.x, b.y, b.width, b.height); n = b.width * b.height / 24;
      for (i = 0; i < n; i++) blob(b.x + R() * b.width, b.y + R() * b.height, 2.4 + R() * 3.4, "hsl(" + (2 + R() * 8).toFixed(0) + "," + (56 + R() * 18).toFixed(0) + "%," + (31 + R() * 15).toFixed(0) + "%)");   /* fascicles */
      for (i = 0; i < n / 16; i++) { x = b.x + R() * b.width; y = b.y + R() * b.height; g.strokeStyle = "rgba(250,222,205,.3)"; g.lineWidth = 0.7 + R(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (R() - 0.5) * 44, y + (R() - 0.5) * 44, x + (R() - 0.5) * 76, y + (R() - 0.5) * 76); g.stroke(); }  /* perimysium */
      [[34, 0.16], [22, 0.2], [11, 0.26]].forEach(function (q) { g.strokeStyle = "rgba(38,4,4," + q[1] + ")"; g.lineWidth = q[0]; g.stroke(p); });   /* rounded belly */
      var lg = g.createLinearGradient(b.x, b.y, b.x + b.width * 0.55, b.y + b.height); lg.addColorStop(0, "rgba(255,205,185,.3)"); lg.addColorStop(0.55, "rgba(255,255,255,0)"); g.fillStyle = lg; g.fillRect(b.x, b.y, b.width, b.height);
      g.restore(); g.strokeStyle = "rgba(60,20,10,.45)"; g.lineWidth = 4; g.stroke(p); g.strokeStyle = "rgba(252,240,226,.95)"; g.lineWidth = 2; g.stroke(p); });
    B.fascia.forEach(function (f) { var p = new Path2D(f.d); g.strokeStyle = "rgba(80,45,15,.35)"; g.lineWidth = 6.5; g.stroke(p); g.strokeStyle = "#F7F0DF"; g.lineWidth = 3.4; g.stroke(p); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1; g.stroke(p); });
    of("artery").concat(of("vein")).forEach(function (s) { var a = s.t === "artery", rx = s.rx || s.r, ry = s.ry || s.r, w = a ? Math.max(3, rx * 0.26) : 1.8, lg;
      if (!isFinite(s.cx) || !isFinite(s.cy) || !rx) { var pv = pathOf(s); g.fillStyle = a ? "#8E1D18" : "#26307A"; g.fill(pv); g.strokeStyle = a ? "#6E1410" : "#1B2760"; g.lineWidth = 1.4; g.stroke(pv); return; }   /* a vessel drawn as a path: flat fill, no round shading */
      g.beginPath(); g.ellipse(s.cx, s.cy, rx, ry, 0, 0, 6.2832); g.fillStyle = a ? "#D2705F" : "#5A6CC0"; g.fill(); g.strokeStyle = a ? "#6E1410" : "#1B2760"; g.lineWidth = 1.4; g.stroke();
      lg = g.createRadialGradient(s.cx - rx * 0.25, s.cy - ry * 0.3, 1, s.cx, s.cy, Math.max(rx, ry)); lg.addColorStop(0, a ? "#B31616" : "#33409A"); lg.addColorStop(1, a ? "#4E0505" : "#10153E");
      g.beginPath(); g.ellipse(s.cx, s.cy, Math.max(1, rx - w), Math.max(1, ry - w), 0, 0, 6.2832); g.fillStyle = lg; g.fill();
      g.beginPath(); g.ellipse(s.cx - rx * 0.28, s.cy - ry * 0.34, Math.max(1, rx * 0.26), Math.max(0.6, ry * 0.14), -0.5, 0, 6.2832); g.fillStyle = "rgba(255,255,255,.3)"; g.fill(); });
    of("nerve").forEach(function (s) { if (s.sheath) { var q0 = s.sheath; g.beginPath(); g.ellipse(q0[0], q0[1], q0[2], q0[3], 0, 0, 6.2832); g.fillStyle = "#F6ECC4"; g.fill(); g.strokeStyle = "rgba(90,70,20,.5)"; g.lineWidth = 4.5; g.stroke(); g.strokeStyle = "#FBF4DC"; g.lineWidth = 2.2; g.stroke(); }
      (s.k === "duo" ? [s.a, s.b] : [[s.cx, s.cy, s.r]]).forEach(function (q) { var cx = q[0], cy = q[1], rr = q[2], m = rr < 8 ? 1 : Math.round(rr * rr / 11), j;
      g.beginPath(); g.arc(cx, cy, rr, 0, 6.2832); g.fillStyle = "#F4E7B2"; g.fill(); g.strokeStyle = "#A8872B"; g.lineWidth = 1.5; g.stroke();
      for (j = 0; j < m; j++) { var a2 = R() * 6.2832, d = m === 1 ? 0 : Math.sqrt(R()) * rr * 0.66, fr = m === 1 ? rr * 0.55 : rr * (0.18 + R() * 0.12); g.beginPath(); g.arc(cx + Math.cos(a2) * d, cy + Math.sin(a2) * d, fr, 0, 6.2832); g.fillStyle = "#E3C24F"; g.fill(); g.strokeStyle = "rgba(150,115,25,.7)"; g.lineWidth = 0.7; g.stroke(); }
      g.beginPath(); g.arc(cx - rr * 0.3, cy - rr * 0.35, rr * 0.3, 0, 6.2832); g.fillStyle = "rgba(255,255,255,.28)"; g.fill(); }); });
    of("bone").forEach(function (s) { var p = pathOf(s), b = bb(s); g.save(); g.clip(p); g.fillStyle = "#E9DDBB"; g.fillRect(b.x, b.y, b.width, b.height); for (i = 0; i < b.width * b.height / 40; i++) blob(b.x + R() * b.width, b.y + R() * b.height, 1.2 + R() * 2.2, "rgba(170,140,90,.5)"); g.restore(); if (s.cortex) { p = new Path2D(s.cortex); g.strokeStyle = "rgba(90,70,30,.45)"; g.lineWidth = 9; g.stroke(p); g.strokeStyle = "#FFFBEC"; g.lineWidth = 6; g.stroke(p); } });
    g.setTransform(1, 0, 0, 1, 0, 0); var vg = g.createRadialGradient(W * K / 2, H * K * 0.55, H * K * 0.3, W * K / 2, H * K * 0.55, W * K * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(40,20,5,.3)"); g.fillStyle = vg; g.fillRect(0, 0, W * K, H * K);
    return c.toDataURL("image/jpeg", 0.88);
  }
  function paintUS(B, bb) {
    if (B.look === "acoustic" && window.NORA_USA) return window.NORA_USA.paintUS(B, bb);
    var W = 640, H = 400, K = 2, c = document.createElement("canvas"); c.width = W * K; c.height = H * K; var g = c.getContext("2d"); g.scale(K, K);
    var seed = 11, R = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    var P = function (s) { if (s.k === "path") return new Path2D(s.d); var p = new Path2D(); if (s.fas) { s.fas.forEach(function (q) { p.moveTo(q[0] + q[2], q[1]); p.arc(q[0], q[1], q[2], 0, 6.2832); }); return p; } if (s.k === "circle") p.arc(s.cx, s.cy, s.r, 0, 6.2832); else if (s.k === "duo") { p.arc(s.a[0], s.a[1], s.a[2], 0, 6.2832); p.moveTo(s.b[0] + s.b[2], s.b[1]); p.arc(s.b[0], s.b[1], s.b[2], 0, 6.2832); } else p.ellipse(s.cx, s.cy, s.rx, s.ry, 0, 0, 6.2832); return p; };
    var of = function (t) { return B.shapes.filter(function (s) { return s.t === t; }); }, i, x, y, l;
    var bg = g.createLinearGradient(0, 46, 0, H); bg.addColorStop(0, "#8d9096"); bg.addColorStop(1, "#4a4c51"); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.lineCap = "round";
    for (i = 0; i < 520; i++) { x = R() * W; y = 46 + R() * (H - 46); l = 5 + R() * 28; g.strokeStyle = "rgba(245,247,250," + (0.05 + R() * 0.2).toFixed(2) + ")"; g.lineWidth = 0.6 + R() * 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (R() - 0.5) * 6, x + l, y + (R() - 0.5) * 5); g.stroke(); }
    of("muscle").forEach(function (s) { var p = P(s), b = bb(s), n = Math.round(b.width * b.height / 22);
      if (s.organ) { g.save(); g.clip(p); g.fillStyle = "#4a4c52"; g.fillRect(0, 0, W, H);   /* an organ: fine, even speckle, no muscle striation */
        for (i = 0; i < n; i++) { x = b.x + R() * b.width; y = b.y + R() * b.height; g.fillStyle = "rgba(225,228,234," + (0.1 + R() * 0.3).toFixed(2) + ")"; g.fillRect(x, y, 0.8 + R() * 1.4, 0.8 + R() * 1.2); }
        g.restore(); g.strokeStyle = "rgba(240,242,246,.75)"; g.lineWidth = 1.6; g.stroke(p); return; }
      g.save(); g.clip(p); g.fillStyle = "#33353a"; g.fillRect(0, 0, W, H);
      for (i = 0; i < n; i++) { x = b.x + R() * b.width; y = b.y + R() * b.height; l = 1.5 + R() * 6; var a = (R() - 0.5) * 1.2; g.strokeStyle = "rgba(238,240,244," + (0.18 + R() * 0.5).toFixed(2) + ")"; g.lineWidth = 0.6 + R() * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      g.restore(); g.strokeStyle = "rgba(246,247,250,.85)"; g.lineWidth = 1.7; g.stroke(p); });
    of("artery").concat(of("vein")).forEach(function (s) { if (!isFinite(s.cx) || !isFinite(s.cy) || !(s.rx || s.r)) { var pv = P(s); g.fillStyle = "#030405"; g.fill(pv); g.strokeStyle = s.t === "artery" ? "rgba(252,252,254,.95)" : "rgba(214,218,226,.75)"; g.lineWidth = s.t === "artery" ? 2.8 : 1.3; g.stroke(pv); return; }
      var p = P(s), rx = s.rx || s.r, ry = s.ry || s.r, e = g.createLinearGradient(0, s.cy + ry, 0, s.cy + ry + 70); e.addColorStop(0, "rgba(255,255,255,.2)"); e.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = e; g.fillRect(s.cx - rx * 0.85, s.cy + ry, rx * 1.7, 70);
      g.fillStyle = "#030405"; g.fill(p); g.strokeStyle = s.t === "artery" ? "rgba(252,252,254,.95)" : "rgba(214,218,226,.75)"; g.lineWidth = s.t === "artery" ? 2.8 : 1.3; g.stroke(p); });
    B.fascia.forEach(function (f) { var p = new Path2D(f.d); g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 5; g.stroke(p); g.strokeStyle = "rgba(252,252,254,.92)"; g.lineWidth = 1.9; g.stroke(p); });
    of("nerve").forEach(function (s) { var p = P(s); if (s.sheath) { var q0 = s.sheath; g.beginPath(); g.ellipse(q0[0], q0[1], q0[2], q0[3], 0, 0, 6.2832); g.fillStyle = "rgba(196,199,206,.96)"; g.fill(); g.strokeStyle = "rgba(252,252,254,.98)"; g.lineWidth = 2.6; g.stroke(); g.fillStyle = "#50535b"; g.fill(p); g.strokeStyle = "rgba(248,249,252,.7)"; g.lineWidth = 1; g.stroke(p); return; }
      if (s.bright) { g.fillStyle = "rgba(236,238,243,.97)"; g.fill(p);   /* cords and peripheral nerves: honeycomb, dark fascicles in bright epineurium */
        if (s.r < 7) { g.beginPath(); g.arc(s.cx, s.cy, s.r * 0.42, 0, 6.2832); g.fillStyle = "#2a2c31"; g.fill(); }
        else { var sp = s.r * 0.42, hx, hy, row = 0; for (hy = -s.r; hy <= s.r; hy += sp * 0.87, row++) for (hx = -s.r + (row % 2) * sp / 2; hx <= s.r; hx += sp) { var jx = hx + (R() - 0.5) * sp * 0.35, jy = hy + (R() - 0.5) * sp * 0.35; if (Math.hypot(jx, jy) > s.r * 0.7) continue;
          g.beginPath(); g.ellipse(s.cx + jx, s.cy + jy, sp * (0.36 + R() * 0.08), sp * (0.31 + R() * 0.08), R() * 3, 0, 6.2832); g.fillStyle = "#33363c"; g.fill(); } }
        g.strokeStyle = "rgba(250,250,252,.9)"; g.lineWidth = 1.4; g.stroke(p); return; }
      g.fillStyle = "#3b3e45"; g.fill(p);   /* roots and trunks: hypoechoic, but grey, never as black as a vessel lumen */
      (s.k === "duo" ? [s.a, s.b] : s.k === "circle" ? [[s.cx, s.cy, s.r]] : []).forEach(function (q) { if (q[2] < 6) return; for (var j = 0; j < Math.round(q[2] * 0.8); j++) { var a2 = R() * 6.2832, d2 = Math.sqrt(R()) * q[2] * 0.7; g.beginPath(); g.arc(q[0] + Math.cos(a2) * d2, q[1] + Math.sin(a2) * d2, 0.7 + R() * 1.1, 0, 6.2832); g.fillStyle = "rgba(150,154,162,.45)"; g.fill(); } });
      g.strokeStyle = "rgba(248,249,252,.95)"; g.lineWidth = s.r < 8 ? 1.5 : 2.1; g.stroke(p); });
    of("bone").forEach(function (s) { g.fillStyle = "#000"; g.fill(P(s)); if (s.cortex) { var p = new Path2D(s.cortex); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 12; g.stroke(p); g.strokeStyle = "#fff"; g.lineWidth = 6; g.stroke(p); } });
    var n2 = document.createElement("canvas"); n2.width = W; n2.height = H; var nd = n2.getContext("2d"), im = nd.createImageData(W, H);
    for (i = 0; i < im.data.length; i += 4) { var v = 105 + Math.floor(R() * 150); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } nd.putImageData(im, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.drawImage(n2, 0, 0, W * K, H * K); g.globalCompositeOperation = "source-over";
    var at = g.createLinearGradient(0, 46 * K, 0, H * K); at.addColorStop(0, "rgba(0,0,0,0)"); at.addColorStop(1, "rgba(0,0,0,.34)"); g.fillStyle = at; g.fillRect(0, 0, W * K, H * K);
    return c.toDataURL("image/jpeg", 0.86);
  }
  /* v100 nerve stimulator records. A nerve shape may carry stim: { threshold_mA, pulse_ms, slope, limit_mm, responses: [{ movement, muscles,
     nerve, roots, acceptable, action, note, move, sketch }], sources: [...] }; a block may carry stim: { none, compartment, muscles_affected,
     note, other: [...], start_mA, sources }. Without records the v99 behaviour is unchanged. */
  var REDUCE = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function stimRec(s) { return s && s.stim && s.stim.responses && s.stim.responses.length ? s.stim : null; }
  function respLine(r) { return esc(r.movement || "") + (r.muscles ? " (" + esc(r.muscles) + ")" : "") + (r.nerve || r.roots ? ": " + esc([r.nerve, r.roots].filter(Boolean).join(", ")) : ""); }
  function respMark(r) { return r.acceptable === false ? '<span class="bp-mark no">Not acceptable: ' + esc(r.action || "withdraw") + "</span>" : '<span class="bp-mark ok">Acceptable</span>'; }
  function srcList(list, cite) { if (!list || !list.length) return "";
    return '<p class="bp-src"><small>Sources: ' + list.map(function (q) { if (typeof q === "number") return (cite(q) || "").trim(); var m = typeof q === "string" && /^ref:(\d+)$/.exec(q); if (m) return (cite(+m[1]) || "").trim();
      if (typeof q === "string") return esc(q); var t = esc(q.short || q.cite || ""); return q.url ? '<a href="' + esc(q.url) + '" target="_blank" rel="noopener"' + (q.cite ? ' title="' + esc(q.cite) + '"' : "") + ">" + t + "</a>" : (q.cite && q.short ? '<span title="' + esc(q.cite) + '">' + t + "</span>" : t); }).filter(Boolean).join(" · ") + "</small></p>"; }
  /* a short labelled joint-angle sketch for a motor response the 3D atlas cannot play: two line segments and the moving part, twitching at 2 Hz.
     Schematic lines only (no anatomy is drawn). ids: elbowflex, elbowext, sabd, sflex, wristext, wristflex, fingerflex, fingerext, thopp, scapelev, scapret, scappro, shrug, dia, generic. */
  var SKETCH = {
    elbowflex: { f: ["M30 18L70 60", "M28 14l4 6"], m: "M70 60L132 60", r: [70, 60, 0, -70], tip: [132, 60] },
    elbowext: { f: ["M30 18L70 60", "M28 14l4 6"], m: "M70 60L132 60", r: [70, 60, -70, -4], tip: [132, 60] },
    sabd: { f: ["M80 8L80 86", "M62 26L98 26", "M80 26L80 40"], m: "M80 26L86 80", r: [80, 26, 0, -78], tip: [86, 80] },
    sflex: { f: ["M60 8L60 86", "M44 26L76 26"], m: "M60 26L62 80", r: [60, 26, 0, 78], tip: [62, 80] },
    wristext: { f: ["M18 52L98 52", "M18 46L18 58"], m: "M98 52L142 52", r: [98, 52, 0, -52], tip: [142, 52] },
    wristflex: { f: ["M18 52L98 52", "M18 46L18 58"], m: "M98 52L142 52", r: [98, 52, 0, 52], tip: [142, 52] },
    fingerflex: { f: ["M24 52L88 52", "M24 46L24 58"], m: "M88 52L128 52", r: [88, 52, 0, 82], tip: [128, 52] },
    fingerext: { f: ["M24 52L88 52", "M24 46L24 58"], m: "M88 52L128 52", r: [88, 52, 64, 0], tip: [128, 52] },
    thopp: { f: ["M60 24L60 86", "M60 24L96 24", "M96 24L96 86"], m: "M60 62L28 34", r: [60, 62, 0, 70], tip: [28, 34] },
    scapelev: { f: ["M80 6L80 86", "M62 30L98 30"], m: "M100 30L130 32L108 76Z", t: [0, -9] },
    scapret: { f: ["M80 6L80 86", "M62 30L98 30"], m: "M104 30L134 32L112 76Z", t: [-9, 0] },
    scappro: { f: ["M80 6L80 86", "M62 30L98 30"], m: "M96 30L126 32L104 76Z", t: [11, 0] },
    shrug: { f: ["M80 6L80 86"], m: "M80 30L130 42L136 86", t: [0, -9] },
    dia: { f: ["M24 20L24 84", "M136 20L136 84", "M24 84L136 84"], m: "M26 60Q80 18 134 60", t: [0, 10] },
    generic: { f: ["M30 46L110 46"], m: "M110 46L136 46M126 36L136 46L126 56", t: [8, 0] }
  };
  function sketchSvg(id, label) { var k = SKETCH[id] || SKETCH.generic, tr, an, cap0 = String(label || "").split(/[:(]/)[0].trim() || "Motor response";
    if (k.r) { var R0 = k.r; tr = "rotate(" + R0[3] + " " + R0[0] + " " + R0[1] + ")"; an = '<animateTransform attributeName="transform" type="rotate" values="' + R0[2] + " " + R0[0] + " " + R0[1] + ";" + R0[3] + " " + R0[0] + " " + R0[1] + ";" + R0[2] + " " + R0[0] + " " + R0[1] + '" keyTimes="0;0.14;1" dur="0.5s" repeatCount="indefinite"/>'; }
    else { tr = "translate(" + k.t[0] + " " + k.t[1] + ")"; an = '<animateTransform attributeName="transform" type="translate" values="0 0;' + k.t[0] + " " + k.t[1] + ';0 0" keyTimes="0;0.14;1" dur="0.5s" repeatCount="indefinite"/>'; }
    return '<svg class="bp-sk" viewBox="0 0 160 100" role="img" aria-label="' + esc(label || "Motor response") + ', schematic"><g class="fx">' + k.f.map(function (d) { return '<path d="' + d + '"/>'; }).join("") +
      '</g><g class="mv"' + (REDUCE ? ' transform="' + tr + '"' : "") + '><path d="' + k.m + '"/>' + (k.tip ? '<circle cx="' + k.tip[0] + '" cy="' + k.tip[1] + '" r="3.2"/>' : "") + (REDUCE ? "" : an) + '</g><text x="80" y="97" text-anchor="middle"' + (cap0.length > 24 ? ' textLength="152" lengthAdjust="spacingAndGlyphs"' : "") + ">" + esc(cap0) + "</text></svg>"; }
  /* the stimulator symbol: a needle with a pulse, drawn as a CSS mask in the button's text colour (not an inline <svg>, so the stage
     svg stays the first svg in the player for code that looks it up with querySelector("svg")) */
  var STIM_ICON = '<i class="bp-stimico" aria-hidden="true"></i>';
  var STIM_MASK = "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2 15l9-9" stroke="#000" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M9 4l3-1 1 3-2 2z" fill="#000"/><path d="M11 17h2l1.5-5 2 7 1.5-4h1" stroke="#000" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>') + "\")";
  function stimCss() { if (document.getElementById("bp-stim-css")) return; var s = document.createElement("style"); s.id = "bp-stim-css";
    s.textContent = ".bp-stimico{display:inline-block;width:15px;height:15px;vertical-align:-3px;margin-right:5px;background:currentColor;-webkit-mask:" + STIM_MASK + " center/contain no-repeat;mask:" + STIM_MASK + " center/contain no-repeat}.bp-stimbtn[aria-disabled=true]{opacity:.55;cursor:not-allowed}" +
      ".bp-stimcur{display:inline-flex;align-items:center;gap:6px;font:600 12px/1 var(--sans,inherit);color:var(--mute);min-height:32px}.bp-stimcur input{width:96px;accent-color:#F4B63F;margin:0}.bp-stimcur output{font:800 13px/1 \"DM Mono\",var(--mono,monospace);color:#F4B63F;min-width:54px;text-align:right}" +
      ".bp:not(.stim-on) .bp-stimcur{opacity:.5}.bp.scan .bp-stimbtn,.bp.scan .bp-stimcur{display:none}" +
      ".bp-mark{display:inline-block;border-radius:999px;padding:2px 9px;font-weight:800;font-size:12px;line-height:1.3;vertical-align:middle}.bp-mark.ok{background:rgba(60,203,127,.2);color:#2FB36B}.bp-mark.no{background:rgba(255,90,90,.2);color:#E2554F}.bp-sv .bp-mark.ok{color:#5EDC98}.bp-sv .bp-mark.no{color:#FF8A8A}" +
      ".bp-rsp{border-left:3px solid #FFC61A;padding-left:9px;margin:6px 0}.bp-rsp b{font-size:15px}.bp-rsp .bp-mark{margin-left:6px}" +
      ".bp-sk{width:100%;max-width:230px;height:auto;display:block;margin:6px 0 2px}.bp-sk .fx path{fill:none;stroke:#9FB0D0;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.bp-sk .mv path{fill:none;stroke:#FFC61A;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}.bp-sk .mv circle{fill:#FFC61A}.bp-sk text{font:600 10px/1 var(--sans,inherit);fill:currentColor;opacity:.85}" +
      ".bp-oth{margin:6px 0 0;font-size:12.5px}.bp-oth summary{cursor:pointer;font-weight:700}.bp-oth ul{margin:4px 0 0;padding-left:18px}.bp-src{margin-top:4px}.bp-src small{overflow-wrap:anywhere}" +
      "@media (prefers-reduced-motion:reduce){.bp.twitch .bp-twitch{animation:none}}";
    document.head.appendChild(s); }
  /* blocks with their own 3D probe pose in use in assets/bp3d.js. Any other block shows no "3D probe view" button.
     Keep this list in step with POSE and HELD in bp3d.js. */
  var P3D = [];
  function mount(el) {
    var B0 = DATA[el.getAttribute("data-block")]; if (!B0) return; var HAS3D = P3D.indexOf(el.getAttribute("data-block")) > -1; var MM = B0.mm || 0.0952, PC = 10 / MM; var B = JSON.parse(JSON.stringify(B0)); if (el.getAttribute("data-alts")) { B.alts = el.getAttribute("data-alts").split(",").map(function (q) { return q.split(":"); }); B.altLabel = el.getAttribute("data-alt-label") || B.altLabel; } var VI = +(el.getAttribute("data-var") || 0), VV = B.variants && B.variants[VI];
    var USA = B.look === "acoustic" && window.NORA_USA ? window.NORA_USA : null, USAH = null;   /* opt-in acoustic look: painter, labels, guided build-up */
    if (VV && VV.set) B.shapes.forEach(function (s) { var o = VV.set[s.id], k; if (o) for (k in o) s[k] = o[k]; });
    B.shapes = B.shapes.filter(function (s) { return !s.hide; });
    B.shapes.forEach(function (s) { if (s.sheath) s.fas = s.k === "duo" ? [s.a, s.b] : [[s.cx, s.cy, s.r]]; });
    /* v100 stim records: a block-level stim may also carry entries keyed by shape id (a registry that patches an existing block); move them onto the shapes */
    if (B.stim && typeof B.stim === "object") Object.keys(B.stim).forEach(function (k) { var q = B.stim[k]; if (q && typeof q === "object" && !Array.isArray(q) && (q.responses || q.threshold_mA != null)) { B.shapes.forEach(function (s) { if (s.id === k) s.stim = q; }); delete B.stim[k]; } });
    var HAS_STIM = B.shapes.some(function (s) { return s.t === "nerve" && stimRec(s); }), NONE = !!(B.stim && B.stim.none), START_MA = B.stim && B.stim.start_mA != null ? +B.stim.start_mA : 0.5, PULSE = B.stim && B.stim.pulse_ms != null ? +B.stim.pulse_ms : 0.1;
    var I = B.inj, RL = B.recLab || { strong: ["Core structure", "core"], weak: ["Also recommended", "also recommended"] }, ORI = B.ori || ["Anteromedial", "Posterolateral"];
    var DIR = B.entry[0] < 8 ? -1 : 1;   /* -1: the needle enters at the left edge of the image */
    var LX = { on: false, move: function () {}, off: function () {} };
    var u = "bp" + Math.random().toString(36).slice(2, 7), cite = function (n) { return n ? ' <a class="cite" href="#ref-' + n + '">' + n + "</a>" : ""; };
    var layer = function (an) {
      return '<g class="lay">' + B.shapes.map(function (s) { return '<g class="st t-' + s.t + (s.avoid ? " av" : "") + (s.target || s.blk ? " tgt" : "") + '" data-id="' + s.id + '" tabindex="0" role="button" aria-label="' + esc(s.n) + '">' + shapeSvg(s, an ? (s.t === "muscle" ? "fill:url(#" + u + "mp)" : s.t === "nerve" ? "fill:url(#" + u + "f)" : "") : "") + "</g>"; }).join("") +
        B.fascia.map(function (f) { return '<path class="fas" data-f="' + f.id + '" d="' + f.d + '"/><path class="fas-hit" data-f="' + f.id + '" d="' + f.d + '"/>'; }).join("") + "</g>";
    };
    var svg = '<svg viewBox="0 0 640 400" class="bp-svg" role="img" aria-label="Schematic cross-section at the block site. Drag to move the needle tip.">' +
      '<defs><filter id="' + u + 'n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85 0.5" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.9 0.9 0.9 0 -0.95"/></filter>' +
      '<pattern id="' + u + 'mp" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#A8362D"/><circle cx="4" cy="4" r="3" fill="#8F251F"/><circle cx="0" cy="0" r="1.6" fill="#8F251F"/><circle cx="8" cy="8" r="1.6" fill="#8F251F"/></pattern>' +
      '<linearGradient id="' + u + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2E36"/><stop offset="1" stop-color="#101116"/></linearGradient>' +
      '<linearGradient id="' + u + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D892"/><stop offset=".16" stop-color="#E9C77C"/><stop offset="1" stop-color="#C99C5E"/></linearGradient>' +
      '<pattern id="' + u + 'f" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#F1DC83"/><circle cx="2.5" cy="2.5" r="1.7" fill="#D9B94C"/><circle cx="7" cy="6.5" r="1.7" fill="#D9B94C"/></pattern>' +
      '<clipPath id="' + u + 'w"><rect class="bp-clip" x="640" y="0" width="640" height="400"/></clipPath><clipPath id="' + u + 'v"><rect class="bp-clipu" x="0" y="0" width="640" height="400"/></clipPath>' +
      '<linearGradient id="' + u + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E6772"/><stop offset=".3" stop-color="#F2F5F8"/><stop offset=".62" stop-color="#A9B1BB"/><stop offset="1" stop-color="#3F454D"/></linearGradient>' +
      '<pattern id="' + u + 'e" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="3" fill="#77808b"/><path d="M0 1.5L2 0L4 1.5L2 3Z" fill="#EEF1F5"/></pattern>' +
      '<clipPath id="' + u + 'L"><circle class="bp-lensc" cx="-300" cy="-300" r="82"/></clipPath>' +
      '<radialGradient id="' + u + 'ar" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#B31616"/><stop offset="1" stop-color="#4E0505"/></radialGradient>' +
      '<radialGradient id="' + u + 'dr"><stop offset="0" stop-color="#FFE45C"/><stop offset=".38" stop-color="#FF5A1F"/><stop offset=".78" stop-color="#D31A10"/><stop offset="1" stop-color="#7E0A06"/></radialGradient>' +
      '<radialGradient id="' + u + 'db"><stop offset="0" stop-color="#7DEBFF"/><stop offset=".4" stop-color="#2F86FF"/><stop offset=".8" stop-color="#1B3FD6"/><stop offset="1" stop-color="#0C1A7A"/></radialGradient>' +
      '<linearGradient id="' + u + 'cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45C"/><stop offset=".25" stop-color="#E8240F"/><stop offset=".48" stop-color="#2A0503"/><stop offset=".52" stop-color="#03072A"/><stop offset=".75" stop-color="#1B3FD6"/><stop offset="1" stop-color="#7DEBFF"/></linearGradient>' +
      '<filter id="' + u + 'gU" x="-6%" y="-6%" width="112%" height="112%"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="g"/><feMorphology in="g" operator="erode" radius="1.2" result="e"/><feComposite in="g" in2="e" operator="out" result="r"/><feFlood flood-color="#E9EEF5" flood-opacity=".85"/><feComposite in2="r" operator="in" result="rc"/><feMerge><feMergeNode in="g"/><feMergeNode in="rc"/></feMerge></filter>' +
      '<filter id="' + u + 'gA" x="-6%" y="-6%" width="112%" height="112%"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="g"/><feMorphology in="g" operator="erode" radius="1.4" result="e"/><feComposite in="g" in2="e" operator="out" result="r"/><feFlood flood-color="#C6FFF7"/><feComposite in2="r" operator="in" result="rc"/><feMerge><feMergeNode in="g"/><feMergeNode in="rc"/></feMerge></filter>' +
      '<filter id="' + u + 'en" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="' + u + 'cd" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.42 0.6" numOctaves="1" seed="3" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.15" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>' +
      '<g class="bp-us"><rect width="640" height="400" fill="#101116"/><image class="bp-usimg" x="0" y="0" width="640" height="400" preserveAspectRatio="none"/><g class="bp-live-us"></g><g class="bp-lau"><use href="#' + u + 'lc" transform="translate(0 10)" filter="url(#' + u + 'en)" fill="#fff" opacity=".2"/><g filter="url(#' + u + 'gU)" fill="#030405"><g id="' + u + 'lc"></g></g></g><g class="bp-dop" style="display:none"></g>' + layer(0) + "</g>" +
      '<g class="bp-an" clip-path="url(#' + u + 'w)"><rect width="640" height="400" fill="#DDB564"/><image class="bp-animg" x="0" y="0" width="640" height="400" preserveAspectRatio="none"/><g class="bp-live-an"></g><g class="bp-laa" opacity=".82"><g filter="url(#' + u + 'gA)" fill="#1FC8B4"><g class="laac"></g></g></g>' + layer(0) + "</g>" +
      '<rect y="0" width="640" height="46" class="bp-head"/><path d="M0 46H640" class="bp-skin"/>' +
      '<path class="bp-div" d="M640 0V400"/>' +
      '<g class="bp-la"><ellipse class="la" cx="0" cy="0" rx="0" ry="0"/></g>' +
      '<g class="bp-tentg"><path class="bp-tent" d=""/><text class="bp-pop" x="-50" y="-50">pop</text></g>' +
      '<g class="bp-lensr" style="display:none"><circle r="82"/><text y="-88" text-anchor="middle">Anatomy</text></g>' + '<g class="bp-lbl">' + (USA ? USA.labels(B) : B.shapes.map(function (s) { return '<text x="' + s.lx + '" y="' + s.ly + '" text-anchor="middle">' + s.l + "</text>"; }).join("")) + "</g>" +
      '<g class="bp-ndl"><g class="ndl-us" clip-path="url(#' + u + 'v)"><g class="nx"><path class="rv r3" d="M70 15H830"/><path class="rv r2" d="M40 10H830"/><path class="rv r1" d="M22 5H830"/><path class="ln" d="M2 0H830"/><path class="eg" d="M15 0H31M37 0H53"/><path d="M0 .8L9.5 -2.4V2.4Z" fill="#fff"/></g></g>' +
      '<g class="ndl-an" clip-path="url(#' + u + 'w)"><g class="nx"><rect x="10.5" y="-3" width="820" height="6" fill="url(#' + u + 's)"/><rect x="15" y="-3" width="16" height="6" fill="url(#' + u + 'e)"/><rect x="37" y="-3" width="16" height="6" fill="url(#' + u + 'e)"/>' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<path d="M' + (k * PC) + ' -3v6" stroke="#20242a" stroke-width="1.6"/><path d="M' + (k * PC - PC / 2) + ' -3v3" stroke="#20242a" stroke-width=".9"/>'; }).join("") +
      '<path d="M10.5 -1.9H830" stroke="rgba(255,255,255,.6)" stroke-width=".8"/><path d="M0 .8L10.5 -3V3Z" fill="#DCE2E8" stroke="#59616b" stroke-width=".6"/><ellipse cx="6.8" cy="-.4" rx="2.9" ry="1" transform="rotate(-20 6.8 -.4)" fill="#30363d"/></g></g>' +
      '<g class="nx"><circle class="pulse" r="0"/></g></g>' +
      '<text class="ori" x="8" y="20">' + ORI[0] + '</text><text class="ori" x="632" y="20" text-anchor="end">' + ORI[1] + '</text><circle cx="12" cy="34" r="5" fill="#FFC61A"/>' +
      [1, 2, 3, 4].filter(function (c) { return 46 + c * PC < 392; }).map(function (c) { return '<path d="M630 ' + (46 + c * PC) + 'h10" stroke="#fff" stroke-width="1.5"/><text class="ori" x="626" y="' + (50 + c * PC) + '" text-anchor="end">' + c + " cm</text>"; }).join("") +
      '<text class="bp-twitch" x="320" y="30" text-anchor="middle"></text></svg>';
    el.classList.add("bp");
    /* pleura still typed as bone would paint the lung as bone: no painted-anatomy view for that block until it has its own tissue type */
    var NOAN = B.shapes.some(function (s) { return s.t === "bone" && /pleura/i.test(s.n || ""); });
    el.innerHTML = '<div class="bp-bar" role="toolbar" aria-label="View"><span>View</span><button data-v="0" aria-pressed="true">Ultrasound</button><button data-v="50" aria-pressed="false">Half and half</button><button data-v="100" aria-pressed="false">Anatomy</button><input type="range" min="0" max="100" value="0" class="bp-wipe" aria-label="Wipe between ultrasound and anatomy"><button data-a="labels" aria-pressed="true">Labels</button><button data-a="tint" aria-pressed="false">Colour the structures</button><button data-a="avoid" aria-pressed="false">Structures to avoid</button><button data-a="test" aria-pressed="false">Test me</button><button data-a="play" class="bp-play">Play the block</button><button data-a="reset">Reset</button></div>' +
      '<div class="bp-bar bp-bar2" role="toolbar" aria-label="Live tools"><span>Live</span><button data-x="motion" aria-pressed="true">Motion</button><button data-x="doppler" aria-pressed="false">Colour Doppler</button>' +
      (B.shapes.some(function (s) { return s.t === "vein" && s.k === "ellipse"; }) ? '<label class="bp-prs">Probe pressure <input type="range" min="0" max="100" value="10" class="bp-press" aria-label="Probe pressure"></label>' : "") +
      '<button data-x="stim" class="bp-stimbtn" aria-pressed="false"' + (B.noStim || NONE ? ' aria-disabled="true" title="No motor response is sought for this block"' : ' title="Virtual nerve stimulator: switch on, then set the current"') + '>' + STIM_ICON + 'Stimulator</button>' +
      '<label class="bp-stimcur"><input type="range" class="bp-ma2" min="0.1" max="2" step="0.1" value="1" aria-label="Stimulating current in milliamps"' + (B.noStim || NONE ? ' disabled' : '') + '><output class="bp-ma2o" aria-live="off">1.0 mA</output></label>' +
      '<button data-x="lens" aria-pressed="false">Anatomy lens</button>' + (B.no3d || B.child || !HAS3D ? '' : '<button data-x="3d" aria-pressed="false">3D probe view</button>') + '<button data-x="sound" aria-pressed="true">Sound</button></div>' +
      (B.alts ? '<div class="bp-var bp-alt"><span>' + esc(B.altLabel || "Approach") + '</span>' + B.alts.map(function (q) { return '<button data-alt="' + q[0] + '" aria-pressed="' + (q[0] === el.getAttribute("data-block")) + '">' + esc(q[1]) + "</button>"; }).join("") + "</div>" : "") +
      (B.variants ? '<div class="bp-var"><span>' + esc(B.varLabel || "Variations") + '</span>' + B.variants.map(function (v, i) { return '<button data-var="' + i + '" aria-pressed="' + (i === VI) + '">' + esc(v.n) + (v.f ? " <b>" + v.f + "</b>" : "") + "</button>"; }).join("") + '<p class="bp-varn">' + esc(VV.t) + cite(B.varRef) + (VV.c ? cite(VV.c) : "") + "</p></div>" : "") +
      '<div class="bp-main"><div class="bp-stage">' + svg + '<p class="bp-hint">Drag anywhere on the image to steer the needle tip. Arrow keys also work: ' + (DIR > 0 ? 'left and right' : 'right and left') + ' advance and withdraw, up and down change the angle. Each fascia resists the tip, tents, then gives with a pop.</p></div>' +
      '<div class="bp-side"><div class="bp-card bp-where" aria-live="polite"></div>' +
      '<div class="bp-card bp-stim"><h4>Nerve stimulator <label class="bp-sw"' + (B.noStim || NONE ? ' style="display:none"' : '') + '><input type="checkbox" class="bp-on"> on</label></h4><div class="bp-cur"' + (B.noStim || NONE ? ' style="display:none"' : '') + '><button data-c="-0.1" aria-label="Reduce current">−</button><output>1.0 mA</output><button data-c="0.1" aria-label="Increase current">+</button><input type="range" min="0.1" max="2" step="0.1" value="1" class="bp-ma" aria-label="Stimulating current in milliamps"><small>2 Hz · ' + PULSE + ' ms</small></div><div class="bp-resp" aria-live="polite"></div></div>' +
      '<div class="bp-card bp-inj"><h4>Injection <span class="bp-vol">0 mL</span></h4><button data-a="inject">Test dose ' + (B.injScale || 1) + ' mL</button><button class="bp-hold" type="button" aria-label="Hold to inject; Enter adds ' + 5 * (B.injScale || 1) + ' mL">Hold to inject</button><button data-a="clear">Clear</button><div class="bp-psi"></div><div class="bp-injr" aria-live="polite"></div></div>' +
      '<div class="bp-card bp-chk"><h4>Find before you needle</h4><ul>' + B.shapes.filter(function (s) { return s.rec; }).map(function (s) { return '<li data-id="' + s.id + '"><span></span>' + esc(s.n) + (s.rec === "strong" ? " <b>" + RL.strong[1] + "</b>" : " <i>" + RL.weak[1] + "</i>") + "</li>"; }).join("") + "</ul><small>" + esc(B.consensus) + cite(B.refs.cons) + "</small></div></div></div>" +
      '<p class="bp-cap">Original schematic, not to scale.' + (B.noStim || NONE ? "</p>" : ' The twitch thresholds are a teaching model: the current needed rises with the square of the distance from the nerve. Real thresholds vary between patients and are higher in diabetes.' + cite(B.refs.stim) + "</p>");
    var $ = function (q) { return el.querySelector(q); }, $$ = function (q) { return [].slice.call(el.querySelectorAll(q)); };
    var sv = $("svg.bp-svg"), byId = {}; B.shapes.forEach(function (s) { byId[s.id] = s; });
    var scan = el.getAttribute("data-mode") === "scan"; el.classList.toggle("scan", scan);
    try { var bbf = function (s) { return sv.querySelector('.bp-us [data-id="' + s.id + '"]').getBBox(); }; $(".bp-usimg").setAttribute("href", paintUS(B, bbf)); $(".bp-animg").setAttribute("href", paintAN(B, bbf)); } catch (e) {}
    /* fascia as y(x) look-ups, and path regions for hit tests */
    var fy = {}, fyA = {}; B.fascia.forEach(function (f) {
      var p = sv.querySelector('.bp-us .fas[data-f="' + f.id + '"]'), L = p.getTotalLength(), a = [];
      for (var i = 0; i <= 160; i++) { var q = p.getPointAtLength(L * i / 160); a.push([q.x, q.y]); }
      a.sort(function (m, n) { return m[0] - n[0]; });
      fyA[f.id] = a;
      fy[f.id] = function (x) { if (x < a[0][0] || x > a[a.length - 1][0]) return 999; for (var j = 1; j < a.length; j++) if (a[j][0] >= x) { var t = (x - a[j - 1][0]) / ((a[j][0] - a[j - 1][0]) || 1); return a[j - 1][1] + (a[j][1] - a[j - 1][1]) * t; } return 999; };
    });
    var NS = "http://www.w3.org/2000/svg", gp = document.createElementNS(NS, "path"); gp.setAttribute("d", B.groove); gp.setAttribute("fill", "none"); gp.setAttribute("stroke", "none"); gp.style.pointerEvents = "none"; sv.appendChild(gp);
    var pt = sv.createSVGPoint(), inPath = function (node, x, y) { if (!isFinite(x) || !isFinite(y)) return false; try { pt.x = x; pt.y = y; return node.isPointInFill(pt); } catch (e) { return false; } };
    var pathNode = {}; B.shapes.forEach(function (s) { if (s.k === "path") pathNode[s.id] = sv.querySelector('.bp-us [data-id="' + s.id + '"] .shape'); });
    function inShape(s, x, y) {
      if (s.sheath) { var a0 = (x - s.sheath[0]) / s.sheath[2], b0 = (y - s.sheath[1]) / s.sheath[3]; return a0 * a0 + b0 * b0 <= 1; }
      if (s.k === "circle") return Math.hypot(x - s.cx, y - s.cy) <= s.r;
      if (s.k === "duo") return Math.hypot(x - s.a[0], y - s.a[1]) <= s.a[2] || Math.hypot(x - s.b[0], y - s.b[1]) <= s.b[2];
      if (s.k === "ellipse") { var a = (x - s.cx) / s.rx, b = (y - s.cy) / s.ry; return a * a + b * b <= 1; }
      var bx = pathBox[s.id]; if (!bx) { try { bx = pathNode[s.id].getBBox(); } catch (e) { bx = null; } bx = pathBox[s.id] = bx || { x: -1e9, y: -1e9, width: 2e9, height: 2e9 }; }
      if (x < bx.x || x > bx.x + bx.width || y < bx.y || y > bx.y + bx.height) return false;
      return inPath(pathNode[s.id], x, y);
    }
    var pathBox = {};
    var ORDER = ["nerve", "artery", "vein", "bone", "muscle"];
    function where(x, y) {
      if (y < 46) return "air";
      for (var o = 0; o < ORDER.length; o++) for (var i = 0; i < B.shapes.length; i++) { var s = B.shapes[i]; if (s.t === ORDER[o] && inShape(s, x, y)) return s.id; }
      if (y < fy.inv(x)) return "subcut";
      if (y < fy.pre(x)) return "tri";
      if (inPath(gp, x, y)) return "groove";
      return y - fy.pre(x) < 14 ? "tri" : "deep"; /* the thin plane just under the fascia, before the muscle */
    }
    var name = function (z) { return byId[z] ? byId[z].n : B.zones[z][0]; };
    /* state */
    var S = { tip: [B.entry[0] - 6 * DIR, B.entry[1] + 3], on: false, ma: HAS_STIM && !NONE ? START_MA : 1, la: null, seen: {}, play: 0 };   /* a block with response records shows its start current (0.5 mA) before the stimulator is switched on, as the card says */
    var SV = null, svT = 0, svU = function () { if (!SV) return; clearTimeout(svT); svT = setTimeout(SV.update, 30); };
    var FR = { f: null, t0: 0, holes: {}, k: 0, pop: -1e9, popN: "" }, SND = { on: true };
    var nx = $$(".bp-ndl .nx"), pulse = $(".bp-ndl .pulse"), tw = $(".bp-twitch"), laE = $(".bp-la .la");
    function track() { /* layers crossed from the skin to the tip */
      var e = B.entry, t = S.tip, n = Math.max(2, Math.round(Math.hypot(t[0] - e[0], t[1] - e[1]) / 2)), out = [], last = null, pi = null, pp = null;
      for (var i = 0; i <= n; i++) {
        var x = e[0] + (t[0] - e[0]) * i / n, y = e[1] + (t[1] - e[1]) * i / n, z = where(x, y), ai = y >= fy.inv(x), ap = y >= fy.pre(x) && fy.pre(x) < 900;
        if (pi !== null && ai && !pi) out.push({ f: "inv" }); if (pp !== null && ap && !pp) out.push({ f: "pre" });
        pi = ai; pp = ap; if (z !== last) { out.push({ z: z }); last = z; }
      }
      return out;
    }
    function gap(s, x, y) { /* px from a point to the surface of a nerve; 0 or less = inside */
      if (s.sheath) { var q = s.sheath, rho = Math.sqrt(Math.pow((x - q[0]) / q[2], 2) + Math.pow((y - q[1]) / q[3], 2)) || 1e-6; return Math.hypot(x - q[0], y - q[1]) * (1 - 1 / rho); }
      if (s.k === "duo") return Math.min(Math.hypot(x - s.a[0], y - s.a[1]) - s.a[2], Math.hypot(x - s.b[0], y - s.b[1]) - s.b[2]);
      return Math.hypot(x - s.cx, y - s.cy) - s.r; }
    /* lowest current that makes this nerve answer with the tip where it is. Teaching model: the current rises with the square of the distance.
       v99 (no record): 0.3 mA at contact, 0.04 mA per mm², which reaches the 2 mA top of the range at 6.5 mm. A stim record may set its own
       threshold_mA, slope and limit_mm; at or beyond the limit there is no response at any current. Inside the nerve: 0.2 mA (the warning current). */
    function thr(s) { if (s.sens) return Infinity; var d = gap(s, S.tip[0], S.tip[1]), R = stimRec(s); if (d <= 0) return 0.2; var mm = d * MM; if (!R) return 0.3 + 0.04 * mm * mm;
      var t0 = R.threshold_mA != null ? +R.threshold_mA : 0.3, k = R.slope != null ? +R.slope : 0.04, lim = R.limit_mm != null ? +R.limit_mm : Math.sqrt(Math.max(0, (2 - t0) / k));
      return mm >= lim ? Infinity : t0 + k * mm * mm; }
    function startMa() { if (HAS_STIM && !S.maSet) S.ma = START_MA; }
    function can3d(s, rp) { return !!(SV && SV.live && SV.live() && ((rp && rp.move) || (s.r3 && (s.r3.move || s.r3.scap || s.r3.dia)))); }
    function coachFor(rp, s) {
      if (S.ma <= 0.2 + 1e-9) return '<p class="bp-coach bad"><b>Response at a very low current: the tip may be inside the nerve. Withdraw. Do not inject.</b> A twitch at 0.2 mA or less was never seen with the needle outside the nerve.' + cite(B.refs.stim) + "</p>";
      if (rp.acceptable === false) { var a = rp.action || s.wn || B.wrongNote || "Withdraw and redirect."; return '<p class="bp-coach warn"><b>Not acceptable.</b> ' + esc(a.charAt(0).toUpperCase() + a.slice(1)).replace(/\.?$/, ".") + "</p>"; }
      if (S.ma <= 0.5 + 1e-9) return '<p class="bp-coach good"><b>Acceptable response at ' + S.ma.toFixed(1) + ' mA: the tip is close.</b> Turn the current down to 0.2 mA: the twitch must disappear. If it stays, the tip may be inside the nerve. A twitch between 0.2 and 0.5 mA did not rule out an intraneural tip, so confirm the tip position on ultrasound and inject only against low pressure.' + cite(B.refs.stim) + cite(B.refs.press) + "</p>";
      return '<p class="bp-coach"><b>Acceptable response.</b> Reduce the current in steps and advance only when the twitch fades, until it is still present at 0.5 mA or less.</p>'; }
    function otherList() { var O = B.stim && B.stim.other; if (!O || !O.length) return "";
      return '<details class="bp-oth"><summary>Other responses to reject</summary><ul>' + O.map(function (r) { return "<li>" + respLine(r) + " " + respMark(r) + (r.note ? " <small>" + esc(r.note) + "</small>" : "") + "</li>"; }).join("") + "</ul>" + srcList(B.stim.sources, cite) + "</details>"; }
    function stimSync() { $(".bp-cur output").textContent = S.ma.toFixed(1) + " mA"; $(".bp-ma").value = S.ma; $(".bp-on").checked = S.on; var m2 = $(".bp-ma2"), o2 = $(".bp-ma2o"), sb = $(".bp-stimbtn"); if (m2) m2.value = S.ma; if (o2) o2.textContent = S.ma.toFixed(1) + " mA"; if (sb) sb.setAttribute("aria-pressed", String(!!S.on)); }
    function draw() {
      if (scan) return;
      var e = B.entry, t = S.tip, dx = t[0] - e[0], dy = t[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      var tf = "translate(" + t[0].toFixed(1) + " " + t[1].toFixed(1) + ") rotate(" + (Math.atan2(-dy, -dx) * 180 / Math.PI).toFixed(2) + ")" + (DIR < 0 ? " scale(1 -1)" : ""); nx.forEach(function (n) { n.setAttribute("transform", tf); });
      var tr = track(), z = tr.length ? tr[tr.length - 1].z || where(t[0], t[1]) : "air"; z = where(t[0], t[1]);
      var s = byId[z], depth = Math.max(0, (t[1] - 46) * MM / 10), head, body, warn = "";
      if (s) {
        head = s.n; body = s.x + cite(s.c);
        if (s.t === "nerve") { warn = "bad"; head = "Tip inside the " + lc(s.n); body = "Stop. Withdraw until the tip lies outside the nerve. Do not inject."; }
        else if (s.t === "artery" || s.t === "vein") { warn = "bad"; head = "Tip inside the " + lc(s.n); body = "Stop and withdraw. Do not inject. " + s.x; }
        else if (s.t === "bone") { warn = "bad"; head = s.hit ? s.hit[0] : "Bone contact: " + s.n.toLowerCase(); body = s.hit ? s.hit[1] : "Too deep. Withdraw and redirect more superficially."; }
        else if (B.zoneNote && B.zoneNote[z]) { if (B.zoneNote[z][0]) warn = B.zoneNote[z][0]; body = B.zoneNote[z][1] + body; }
      } else { head = B.zones[z][0]; body = B.zones[z][1]; if (z === "deep") warn = "warn"; }
      if (FR.f) { head = FR.f.n; body = "The tip is pressing on this layer. It tents first, then gives with a pop. Keep pushing gently."; warn = ""; }
      var dT = Math.hypot(t[0] - B.target[0], t[1] - B.target[1]) * MM;
      if (!warn && dT < 1.6) { warn = "good"; body += " <b>" + B.targetNote + "</b>"; }
      $(".bp-where").className = "bp-card bp-where " + warn;
      $(".bp-where").innerHTML = "<h4>Needle tip · " + depth.toFixed(1) + " cm deep</h4>" + feel(z, s) + "<p class=\"bp-z\">" + esc(head) + "</p><p>" + body + "</p><ol class=\"bp-trk\">" +
        tr.map(function (k) { if (k.f) { var f = B.fascia.filter(function (q) { return q.id === k.f; })[0]; return '<li class="f" title="' + esc(f.t) + '">' + esc(f.n) + "</li>"; } return "<li>" + esc(name(k.z)) + "</li>"; }).join("") + "</ol>";
      $$(".fas").forEach(function (p) { p.classList.toggle("hit", tr.some(function (k) { return k.f === p.getAttribute("data-f"); })); });
      stim(z); svU();
    }
    function feel(z, s) { var k, t, c = "";
      if (FR.f) { k = Math.max(0.12, FR.k); t = "Rising resistance: the " + FR.f.n.split(" (")[0].toLowerCase() + " tents ahead of the tip"; c = "up"; }
      else if (performance.now() - FR.pop < 1600) { k = 0.05; t = "Pop: loss of resistance as the tip passes the " + FR.popN.split(" (")[0].toLowerCase(); c = "pop"; }
      else if (s && s.feel) { k = s.feel[1] != null ? s.feel[1] : 0.5; t = s.feel[0]; c = s.feel[2] || ""; }
      else if (s && s.t === "bone") { k = 1; t = "Hard stop: bone"; c = "hard"; }
      else if (s && s.t === "muscle") { k = 0.45; t = "Firm, even resistance: muscle"; }
      else if (s && s.t === "nerve") { k = 0.6; t = "Rubbery resistance: the tip is in the nerve"; c = "hard"; }
      else if (s && (s.t === "artery" || s.t === "vein")) { k = 0.15; t = "Give, then little resistance: vessel wall"; c = "hard"; }
      else if (z === "air") return "";
      else { k = 0.2; t = "Little resistance: fat and loose tissue"; }
      return '<div class="bp-feel ' + c + '" title="What the operator feels through the needle"><span>Feel</span><i><b style="width:' + Math.round(k * 100) + '%"></b></i><em>' + esc(t) + "</em></div>"; }
    function stim(z) {
      var r = $(".bp-resp"); stimSync();
      el.classList.toggle("stim-on", S.on); tw.textContent = ""; el.classList.remove("twitch");
      if (NONE) { S.on = false; el.classList.remove("stim-on"); stimSync(); var N = B.stim;   /* a plane block or the eye: nothing to twitch */
        r.innerHTML = "<p><b>No motor response is sought for this block.</b></p>" + (N.compartment ? "<p><b>The needle enters:</b> " + esc(N.compartment) + ".</p>" : "") +
          (N.muscles_affected && N.muscles_affected.length ? "<p><b>Muscles the block affects:</b> " + esc([].concat(N.muscles_affected).join(", ")) + ".</p>" : "") + (N.note ? "<p><small>" + esc(N.note) + "</small></p>" : "") + srcList(N.sources, cite); return; }
      if (B.noStim) { S.on = false; el.classList.remove("stim-on"); stimSync(); r.innerHTML = "<p>" + esc(B.stimNote || "") + "</p>"; return; }
      if (!S.on) { r.innerHTML = "<p>Switch the stimulator on" + (HAS_STIM ? " with the symbol above the image or the switch here, start at " + START_MA.toFixed(1) + " mA at " + PULSE + " ms" : ", start at 1.0 mA") + " and watch for a twitch as the tip nears a motor nerve.</p>" + (HAS_STIM ? otherList() : ""); return; }
      var ns = B.shapes.filter(function (s) { return s.t === "nerve"; }).map(function (s) { return { s: s, t: thr(s) }; }).filter(function (q) { return S.ma + 1e-9 >= q.t; }).sort(function (a, b) { return a.t - b.t; });
      var h = "";
      var close = B.shapes.filter(function (s) { return s.target && thr(s) <= 0.5 + 1e-9; }).length;
      if (!ns.length && close && S.ma <= 0.2 + 1e-9) h = "<p class=\"bp-coach good\"><b>No twitch at 0.2 mA, with a twitch still present at 0.5 mA.</b> This is the pattern to look for before injecting: the tip is close to the nerve and the stimulator gives no sign that it is inside it.</p>";
      else if (!ns.length && close) h = "<p class=\"bp-none\"><b>No twitch at " + S.ma.toFixed(1) + " mA.</b> The tip is close: the twitch returns at 0.5 mA.</p>";
      else if (!ns.length && HAS_STIM) { var reach = B.shapes.some(function (s) { return s.t === "nerve" && isFinite(thr(s)); });
        h = "<p class=\"bp-none\"><b>No twitch at " + S.ma.toFixed(1) + " mA.</b> " + (reach ? "Increase the current or advance." : "No motor nerve is within reach of the stimulator here: advance towards the target.") + "</p>"; }
      else if (!ns.length) h = "<p class=\"bp-none\"><b>No twitch at " + S.ma.toFixed(1) + " mA.</b> " + (S.ma < 0.95 ? "Raise the current to 1.0 mA to search, or advance a millimetre at a time." : "The tip is not yet close to a motor nerve. Advance.") + "</p>";
      else {
        var q = ns[0], s = q.s, inside = gap(s, S.tip[0], S.tip[1]) <= 0, R = stimRec(s), rp = R && R.responses[0];
        el.classList.add("twitch"); tw.textContent = rp ? rp.movement : s.s.split(":")[0];
        if (rp) {   /* v100: the record names the response and marks it */
          h = '<div class="bp-rsp"><b>Twitch: ' + esc(rp.movement) + "</b> " + respMark(rp) + "<br>" + respLine(rp) + (rp.note ? "<br><small>" + esc(rp.note) + "</small>" : "") + "</div>" + coachFor(rp, s);
          if (!can3d(s, rp)) h += sketchSvg(rp.sketch || rp.move || (s.r3 && s.r3.move) || "generic", rp.movement);
          if (R.responses.length > 1) h += "<p><small>Also from this nerve: " + R.responses.slice(1).map(respLine).join("; ") + ".</small></p>";
          if (ns.length > 1) h += "<p><small>Also answering: " + ns.slice(1).map(function (k) { return esc(k.s.n); }).join(", ") + ".</small></p>";
          h += srcList(R.sources, cite);
        } else {
          h = "<p class=\"bp-tw\"><b>Twitch:</b> " + esc(s.s) + ".<br><small>" + esc(s.n) + " · " + esc(s.m) + "</small>" + (s.mv ? ' <a class="bp-3d" href="anatomy-3d.html?mode=myo&amp;move=' + s.mv + '" target="_blank" rel="noopener">See this movement in 3D</a>' : "") + "</p>";
          if (s.wrong) h += "<p class=\"bp-coach warn\">" + esc(B.wrongLab || "Not the target nerve.") + " " + (s.wn || B.wrongNote) + "</p>";
          else if (S.ma <= 0.2 + 1e-9) h += "<p class=\"bp-coach bad\"><b>Stop. Do not inject.</b> A twitch at 0.2 mA or less was never seen with the needle outside the nerve, so treat this tip as inside it. Withdraw until the twitch is lost at 0.2 mA." + cite(B.refs.stim) + "</p>";
          else if (S.ma <= 0.5 + 1e-9) h += "<p class=\"bp-coach good\"><b>Close to the nerve.</b> Now turn the current down to 0.2 mA. The twitch should disappear; if it stays, the tip may be inside the nerve. A twitch between 0.2 and 0.5 mA did not rule out an intraneural tip, so confirm the tip position on ultrasound and inject only against low pressure." + cite(B.refs.stim) + cite(B.refs.press) + "</p>";
          else h += "<p class=\"bp-coach\">Right muscle group. Reduce the current in steps and advance only when the twitch fades, until it is still present at 0.5 mA or less." + (inside ? "" : "") + "</p>";
          if (ns.length > 1) h += "<p><small>Also answering: " + ns.slice(1).map(function (k) { return esc(k.s.n); }).join(", ") + ".</small></p>";
        }
      }
      if (HAS_STIM) h += otherList();
      h += "<p class=\"bp-ev\"><small>No twitch does not mean no contact: a motor response at 0.5 mA or less was present in 74.5% of needle-to-nerve contacts seen on ultrasound." + cite(B.refs.sens) + "</small></p>";
      r.innerHTML = h;
    }
    function inject(vol, ms) {
      var t = S.tip, z = where(t[0], t[1]), s = byId[z], o = $(".bp-injr"), good = 0, msg, shape = null, triOk = 0, keep = 0;
      var near = B.shapes.filter(function (k) { return k.t === "nerve" && gap(k, t[0], t[1]) <= 2; })[0];
      if (near) S.injTry = { t: performance.now(), id: near.id };
      if (near) msg = "<b>Injection refused.</b> The tip is against or inside the " + lc(near.n) + ". " + (I.refuse || "With the needle touching a root, opening injection pressure reached 15 psi or more in 35 of 36 injections; 1 mm away it stayed below 15 psi.") + cite(B.refs.press);
      else if (s && (s.t === "artery" || s.t === "vein")) msg = "<b>Intravascular.</b> Aspirate, withdraw and reposition. Do not inject.";
      else if (s && s.t === "bone") msg = s.hit ? "<b>Do not inject.</b> " + s.hit[1] : "<b>No flow.</b> The tip is on bone.";
      else if (z === "subcut" || z === "air") { msg = I.skin; shape = [t[0], t[1] + 4, 20, 7]; }
      else if (z === "tri" || (I.triZ || []).indexOf(z) > -1) { msg = z !== "tri" && I.triM ? I.triM : I.tri; shape = [t[0] - 8, t[1] + 2, 46, 11]; triOk = I.triOk && z === "tri" ? 1 : 0; keep = triOk && el.classList.contains("blocked"); }
      else if (I.z[z] && !(z === I.ex && Math.hypot(t[0] - B.target[0], t[1] - B.target[1]) * MM <= 2.2)) { msg = I.z[z][0]; shape = [t[0], t[1], I.z[z][1], I.z[z][2]]; }
      else if (z === "deep") { msg = I.deep; shape = [t[0], t[1], 16, 10]; }
      else if (I.medial && t[0] < I.medial[0]) { msg = I.medial[1]; shape = [t[0], t[1], 20, 13]; }
      else if (I.far && Math.hypot(t[0] - B.target[0], t[1] - B.target[1]) > I.far[0]) { msg = I.far[1]; shape = [t[0], t[1], 22, 12]; }
      else { good = 1; var ex = z === I.ex; shape = ex ? B.la.ex : B.la["in"];
        msg = "<b>Good spread.</b> " + (ex ? I.good.ex : I.good["in"]) + " " + I.tail + cite(B.refs.where) + ' <a href="#coverage">See what the block covers</a>.'; }
      var inN = near && gap(near, t[0], t[1]) <= 0, psi = near ? (inN ? 32 : 19) : s && s.t === "bone" ? 30 : s && (s.t === "artery" || s.t === "vein") ? 2 : s && s.t === "muscle" ? 7 : 4;
      $(".bp-psi").innerHTML = gauge(psi, near ? (inN ? "tip inside the nerve: do not inject" : "needle against the nerve: stop and withdraw slightly") : s && s.t === "bone" ? "no flow with the tip on bone" : s && (s.t === "artery" || s.t === "vein") ? "low pressure does not exclude an intravascular tip" : "the needle tip is not against a nerve");
      o.className = "bp-injr " + (good || triOk ? "good" : shape ? "warn" : "bad"); o.innerHTML = "<p>" + msg + "</p>";
      if (shape) { LA.at(t, z); if (vol) LA.ramp(vol, ms || 700); el.classList.toggle("blocked", !!good || !!keep); }
      if (SV && (good || keep) && SV.replay) SV.replay(); else svU(); return !!shape;
    }
    function gauge(v, t) { var a = function (p) { var q = Math.PI * (1 - Math.min(40, p) / 40); return [60 + 46 * Math.cos(q), 56 - 46 * Math.sin(q)]; }, p15 = a(15), p40 = a(40), n = a(v), bad = v >= 15;
      return '<svg class="bp-gauge" viewBox="0 0 120 64" role="img" aria-label="Opening injection pressure about ' + v + ' psi"><path d="M14 56A46 46 0 0 1 ' + p15[0].toFixed(1) + " " + p15[1].toFixed(1) + '" class="ok"/><path d="M' + p15[0].toFixed(1) + " " + p15[1].toFixed(1) + "A46 46 0 0 1 " + p40[0].toFixed(1) + " " + p40[1].toFixed(1) + '" class="hi"/>' +
        '<text x="10" y="63">0</text><text x="' + (p15[0] - 4).toFixed(1) + '" y="' + (p15[1] - 5).toFixed(1) + '">15</text><text x="104" y="63">40</text><line x1="60" y1="56" x2="' + n[0].toFixed(1) + '" y2="' + n[1].toFixed(1) + '" class="nd' + (bad ? " bad" : "") + '"/><circle cx="60" cy="56" r="4"/></svg>' +
        '<p class="bp-psit' + (bad ? " bad" : "") + '"><b>' + (v >= 30 ? "High" : v >= 15 ? "15 psi or more" : v <= 2 ? "Low" : "Below 15 psi") + "</b> · " + esc(t) + '<br><small>Opening injection pressure, teaching model.' + cite(B.refs.press) + "</small></p>"; }
    function clearMsg() { $(".bp-injr").innerHTML = ""; var g = $(".bp-psi"); if (g) g.innerHTML = ""; }
    function clearLa() { LA.clear(); laE.style.opacity = 0; el.classList.remove("blocked"); clearMsg(); S.injTry = null; svU(); }
    /* the injectate: it fills the tissue plane the tip is in, nearest first, flows round nerves and vessels,
       and parts the neighbouring muscle a little as the plane opens. Earlier injections stay where they were put. */
    var LA = (function () {
      var C = 3, NX = Math.ceil(640 / 3), Y0 = 46, NY = Math.ceil((400 - Y0) / C), N = NX * NY, lab = null, sites = [], total = 0, gU = $("#" + u + "lc"), gA = $(".laac"), out = $(".bp-vol"), NS = "http://www.w3.org/2000/svg";
      function labels() { if (lab) return lab; lab = new Array(N); for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) lab[j * NX + i] = where(i * C + C / 2, Y0 + j * C + C / 2); return lab; }
      function cell(t) { var i = Math.max(0, Math.min(NX - 1, Math.floor(t[0] / C))), j = Math.max(0, Math.min(NY - 1, Math.floor((t[1] - Y0) / C))); return j * NX + i; }
      function each(c, fn) { var i = c % NX, j = (c - i) / NX, di, dj; for (dj = -1; dj <= 1; dj++) for (di = -1; di <= 1; di++) { if (!di && !dj) continue; var a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NX || b >= NY) continue; fn(b * NX + a, di && dj ? 1.414 : 1, !di); } }
      /* fascia lines are the walls: the fluid flows through fat and loose tissue until a fascia, a muscle, a nerve, a vessel or bone stops it */
      var bar = null;
      function walls() { if (bar) return bar; bar = new Uint8Array(N); B.fascia.forEach(function (f) { var p = sv.querySelector('.bp-us .fas[data-f="' + f.id + '"]'); if (!p) return; var Lp = p.getTotalLength();
        for (var d = 0; d <= Lp; d += 1) { var q = p.getPointAtLength(d); if (q.y < Y0) continue; bar[cell([q.x, q.y])] = 1; } }); return bar; }
      function order(t, z0) { var L = labels(), W2 = walls(), mus = function (k) { var q = byId[L[k]]; return q && q.t === "muscle"; }, free = function (k) { return !byId[L[k]] && L[k] !== "air" && !W2[k]; };
        var st = cell(t), inM = mus(st) && L[st] === z0;
        /* how far each muscle cell is from the open tissue (chamfer distance), so the plane bulges smoothly as it opens */
        var md = new Float32Array(N).fill(99), k, i2, j2;
        if (!inM) { for (k = 0; k < N; k++) if (free(k)) md[k] = 0;
          var relax = function (c, a, b, w) { if (a < 0 || b < 0 || a >= NX || b >= NY) return; var o = b * NX + a; if (md[o] + w < md[c]) md[c] = md[o] + w; };
          for (j2 = 0; j2 < NY; j2++) for (i2 = 0; i2 < NX; i2++) { k = j2 * NX + i2; if (!mus(k)) continue; relax(k, i2 - 1, j2, 1); relax(k, i2, j2 - 1, 1); relax(k, i2 - 1, j2 - 1, 1.414); relax(k, i2 + 1, j2 - 1, 1.414); }
          for (j2 = NY - 1; j2 >= 0; j2--) for (i2 = NX - 1; i2 >= 0; i2--) { k = j2 * NX + i2; if (!mus(k)) continue; relax(k, i2 + 1, j2, 1); relax(k, i2, j2 + 1, 1); relax(k, i2 + 1, j2 + 1, 1.414); relax(k, i2 - 1, j2 + 1, 1.414); } }
        var dist = new Float32Array(N).fill(1e9), done = new Uint8Array(N), hp = [], res = [];
        var push = function (d, c) { hp.push([d, c]); var i = hp.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (hp[p][0] <= hp[i][0]) break; var x = hp[p]; hp[p] = hp[i]; hp[i] = x; i = p; } };
        var pop = function () { var top = hp[0], last = hp.pop(); if (hp.length) { hp[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < hp.length && hp[l][0] < hp[m][0]) m = l; if (r < hp.length && hp[r][0] < hp[m][0]) m = r; if (m === i) break; var x = hp[m]; hp[m] = hp[i]; hp[i] = x; i = m; } } return top; };
        dist[st] = 0; push(0, st);
        while (hp.length && res.length < 4800) { var tp = pop(), d = tp[0], c = tp[1]; if (done[c]) continue; done[c] = 1; res.push(c);
          var ci = c % NX, cj = (c - ci) / NX;
          each(c, function (m, w, vert) { var mi = m % NX, mj = (m - mi) / NX;
            if (mi !== ci && mj !== cj && W2[cj * NX + mi] && W2[mj * NX + ci]) return;   /* no slipping diagonally through a fascia */
            var f = inM ? (L[m] === z0 ? (vert ? 1.7 : 1) : 0) : free(m) ? 1 : (mus(m) && md[m] <= 4) ? 2.5 + md[m] * md[m] * 0.9 : 0;
            if (!f) return; var nd = d + w * f; if (nd < dist[m]) { dist[m] = nd; push(nd, m); } }); }
        return res; }
      function cellsFor(v) { return Math.round(14 * Math.pow(v, 0.8) / (C * MM * C * MM)); }   /* area on the section, mm2, for v mL */
      function dot(g, c) { var e = document.createElementNS(NS, "circle"), i = c % NX, j = (c - i) / NX; e.setAttribute("cx", i * C + C / 2); e.setAttribute("cy", Y0 + j * C + C / 2); e.setAttribute("r", C * 0.8); g.appendChild(e); }
      if (!document.getElementById("bp-la-css")) { var stl = document.createElement("style"); stl.id = "bp-la-css"; stl.textContent = ".bp.has-la .bp-us .fas:not(.hit){stroke:rgba(232,236,244,.85);stroke-width:1.5px}"; document.head.appendChild(stl); }   /* fluid on one side of a fascia does not hide it: the layer stays a bright line between two pools */
      function render() { el.classList.toggle("has-la", total > 0); sites.forEach(function (s) { var n = Math.min(s.o.length, cellsFor(s.v)); for (var k = s.n; k < n; k++) { dot(gU, s.o[k]); dot(gA, s.o[k]); } s.n = Math.max(s.n, n); }); out.textContent = (Math.round(total * 10) / 10) + " mL"; svU(); }
      var api = {
        at: function (t, z) { var c = sites[sites.length - 1]; if (!c || c.z !== z || Math.hypot(t[0] - c.t[0], t[1] - c.t[1]) > 3) sites.push({ t: [t[0], t[1]], z: z, o: order(t, z), v: 0, n: 0 }); },
        add: function (v) { var c = sites[sites.length - 1]; if (!c || v <= 0) return; v = Math.min(v, 40 - total); if (v <= 0) return; c.v += v; total += v; render(); },
        ramp: function (v, ms) { var t0 = performance.now(), doneV = 0; (function g(now) { var k = Math.max(0, Math.min(1, (now - t0) / ms)), want = v * (1 - Math.pow(1 - k, 2)); if (want > doneV) { api.add(want - doneV); doneV = want; } if (k < 1) requestAnimationFrame(g); })(t0); },
        clear: function () { sites = []; total = 0; gU.innerHTML = ""; gA.innerHTML = ""; out.textContent = "0 mL"; el.classList.remove("has-la"); },
        inval: function () { lab = null; bar = null; },
        cells: function () { var o = []; sites.forEach(function (s) { for (var k = 0; k < s.n; k++) { var c = s.o[k], i = c % NX; o.push([i * C + C / 2, Y0 + (c - i) / NX * C + C / 2]); } }); return o; },
        vol: function () { return total; }
      };
      return api;
    })();
    /* hold to inject, about 2 mL a second; Enter or Space adds 5 mL */
    (function () { var hb = $(".bp-hold"), iv = 0, last = 0;
      function end() { if (iv) clearInterval(iv); iv = 0; hb.classList.remove("on"); }
      hb.addEventListener("pointerdown", function (ev) { ev.preventDefault(); stop(); end(); if (!inject(0)) return; hb.classList.add("on"); last = performance.now();
        iv = setInterval(function () { var now = performance.now(); LA.add(2 * (B.injScale || 1) * (now - last) / 1000); last = now; if (LA.vol() >= 40) end(); }, 50); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (k) { hb.addEventListener(k, end); });
      hb.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); stop(); inject(5 * (B.injScale || 1), 1600); } }); })();
    /* the feel of the needle: each fascia resists, tents under the tip and then gives with a pop */
    var TOUGH = { inv: 16, pre: 22 }, tentE = $(".bp-tent"), popE = $(".bp-pop"), AC = null;
    function tough(f, x) { var b = f.res != null ? f.res : (TOUGH[f.id] || 14), h = FR.holes[f.id]; return h != null && Math.abs(h - x) < 10 ? b * 0.3 : b; }
    function tent(f, x, d) { if (!f || d <= 0.3) { tentE.setAttribute("d", ""); return; } var a = fyA[f.id], w = 15, str = ""; a.forEach(function (q) { if (Math.abs(q[0] - x) > w * 3) return; var y2 = q[1] + d * Math.exp(-Math.pow((q[0] - x) / w, 2)); str += (str ? "L" : "M") + q[0].toFixed(1) + " " + y2.toFixed(1); }); tentE.setAttribute("d", str); }
    function click() { if (!SND.on) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime, n = AC.createBufferSource(), bf = AC.createBuffer(1, Math.round(AC.sampleRate * 0.03), AC.sampleRate), d = bf.getChannelData(0), i;
      for (i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); n.buffer = bf; var bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800; var g = AC.createGain(); g.gain.value = 0.32; n.connect(bp); bp.connect(g); g.connect(AC.destination); n.start(t);
      var o = AC.createOscillator(), og = AC.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.07); og.gain.setValueAtTime(0.22, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.connect(og); og.connect(AC.destination); o.start(t); o.stop(t + 0.1); } catch (e) {} }
    function popFx(f, x, y) { FR.pop = performance.now(); FR.popN = f.n; FR.k = 0; click(); try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) {} FR.holes[f.id] = x; popE.setAttribute("x", (DIR > 0 ? x + 9 : Math.max(36, x - 9)).toFixed(1)); if (DIR < 0) popE.setAttribute("text-anchor", "end"); popE.setAttribute("y", (y - 7).toFixed(1)); popE.classList.remove("on"); void popE.getBBox(); popE.classList.add("on"); }
    function steer(x, y) { var t = S.tip, e = B.entry, i, f, a0, a1; S.want = [x, y];
      if (FR.f) { f = FR.f; var yf = fy[f.id](x), d = y - yf;
        if (yf > 900 || d <= 0) { FR.f = null; tent(null); setTip(x, y); return; }          /* withdrawn, or slid off the end of the layer */
        var D = Math.min(7, d * 0.42); FR.k = Math.min(1, d / tough(f, x)); tent(f, x, D);
        if (d > tough(f, x) && performance.now() - FR.t0 > 140) { FR.f = null; tent(null); var L = Math.hypot(x - e[0], y - e[1]) || 1; popFx(f, x, yf); setTip(x + (x - e[0]) / L * 2, yf + 4 + (y - yf) * 0.3); return; }
        setTip(x, yf + D); return; }
      for (i = 0; i < B.fascia.length; i++) { f = B.fascia[i]; a0 = fy[f.id](t[0]); a1 = fy[f.id](x); if (a0 > 900 || a1 > 900) continue;
        if (t[1] < a0 - 0.5 && y > a1) { FR.f = f; FR.t0 = performance.now(); var d2 = y - a1, D2 = Math.min(7, d2 * 0.42); FR.k = Math.min(1, d2 / tough(f, x)); if (d2 > tough(f, x) * 2.2) { FR.f = null; popFx(f, x, a1); setTip(x, y); return; } tent(f, x, D2); setTip(x, a1 + D2); return; } }
      setTip(x, y); }
    /* the guided run: no pushing needed, but each layer still gives with a pop */
    function passFx(t0, t1) { for (var i = 0; i < B.fascia.length; i++) { var f = B.fascia[i], a0 = fy[f.id](t0[0]), a1 = fy[f.id](t1[0]); if (a0 > 900 || a1 > 900) continue; if (t0[1] < a0 && t1[1] >= a1) { tent(f, t1[0], 5); setTimeout(function () { tent(null); }, 160); popFx(f, t1[0], a1); } } }
    function setTip(x, y) { var e = B.entry; x = DIR > 0 ? Math.max(8, Math.min(e[0] - 4, x)) : Math.min(632, Math.max(e[0] + 4, x)); y = Math.max(e[1] + 1 - (B.up || 0), Math.min(392, y)); S.tip = [x, y]; draw(); }
    if (NOAN) ['[data-v="50"]', '[data-v="100"]', ".bp-wipe", '[data-x="lens"]'].forEach(function (q) { var e = $(q); if (e) { e.hidden = true; e.style.display = "none"; } });
    function setView(v) { if (NOAN) v = 0; v = Math.max(0, Math.min(100, +v)); var x = 640 * (1 - v / 100); $(".bp-clip").setAttribute("x", x); $(".bp-clipu").setAttribute("width", x); $(".bp-div").setAttribute("d", "M" + x + " 0V400"); $(".bp-div").style.opacity = v > 0 && v < 100 ? 1 : 0; $(".bp-wipe").value = v; $$("[data-v]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-v") === v)); }); el.classList.toggle("an-full", v >= 100); }
    function pick(id) { var s = byId[id]; if (!s) return; S.seen[id] = 1; var li = $('.bp-chk li[data-id="' + id + '"]'); if (li) li.classList.add("ok");
      $(".bp-where").className = "bp-card bp-where"; $(".bp-where").innerHTML = "<h4>" + esc(s.n) + (s.rec ? ' <span class="chip ' + (s.rec === "strong" ? "sy" : "obs") + '">' + RL[s.rec === "strong" ? "strong" : "weak"][0] + "</span>" : "") + "</h4><p>" + s.x + cite(s.c) + "</p>" + (s.m ? "<p><b>Supplies:</b> " + esc(s.m) + ".<br><b>On stimulation:</b> " + esc(s.s) + "." + (s.mv ? ' <a class="bp-3d" href="anatomy-3d.html?mode=myo&amp;move=' + s.mv + '" target="_blank" rel="noopener">See this movement in 3D</a>' : "") + "</p>" : "") +
        (s.sup ? '<figure class="bp-sup"><a href="anatomy-3d.html?' + s.sup[1].replace(/&/g, "&amp;") + '&amp;ht=' + encodeURIComponent(s.n) + '" target="_blank" rel="noopener"><img loading="lazy" src="media/figures/supply-' + s.sup[0] + '.jpg" alt="' + esc(s.sup[2]) + '"></a><figcaption>' + esc(s.sup[2]) + ' <a class="bp-3d" href="anatomy-3d.html?' + s.sup[1].replace(/&/g, "&amp;") + '&amp;ht=' + encodeURIComponent(s.n) + '" target="_blank" rel="noopener">Turn it in 3D</a></figcaption></figure>' : "") +
        (s.avoid ? '<p class="bp-coach warn"><b>Structure to avoid.</b> Find it before the needle goes in.</p>' : "");
      $$(".st").forEach(function (g) { g.classList.toggle("sel", g.getAttribute("data-id") === id); }); }
    /* pointer: a short tap selects a structure, a drag steers the needle */
    var drag = null, toSvg = function (ev) { var m = sv.getScreenCTM().inverse(); pt.x = ev.clientX; pt.y = ev.clientY; var p = pt.matrixTransform(m); return [p.x, p.y]; };
    sv.addEventListener("pointerdown", function (ev) { stop(); drag = { p: toSvg(ev), moved: false, id: (ev.target.closest && ev.target.closest(".st") || { getAttribute: function () { return null; } }).getAttribute("data-id"), f: ev.target.getAttribute && ev.target.getAttribute("data-f") }; try { sv.setPointerCapture(ev.pointerId); } catch (e) {} });
    sv.addEventListener("pointermove", function (ev) { if (LX.on) LX.move(toSvg(ev)); if (!drag || scan || LX.on) return; var p = toSvg(ev); if (!drag.moved && Math.hypot(p[0] - drag.p[0], p[1] - drag.p[1]) < 6) return; drag.moved = true; clearMsg(); steer(p[0], p[1]); ev.preventDefault(); });
    var up = function () { if (!drag) return; var d = drag; drag = null; if (!d.moved) { if (TQ.on) { if (d.id) answer(d.id); return; } if (d.id) pick(d.id); else if (d.f) { var f = B.fascia.filter(function (q) { return q.id === d.f; })[0]; $(".bp-where").className = "bp-card bp-where"; $(".bp-where").innerHTML = "<h4>" + esc(f.n) + "</h4><p>" + esc(f.t) + "</p>"; } } };
    sv.addEventListener("pointerup", up); sv.addEventListener("pointercancel", up);
    sv.addEventListener("keydown", function (ev) { var k = ev.key, e = B.entry, t = FR.f && S.want ? S.want : S.tip, /* while a fascia tents, keep pushing along the line the learner is steering, not the clamped tip */ dx = t[0] - e[0], dy = t[1] - e[1], L = Math.hypot(dx, dy), a = Math.atan2(dy, -dx * DIR);
      if (ev.target.closest && ev.target.closest(".st") && (k === "Enter" || k === " ")) { pick(ev.target.closest(".st").getAttribute("data-id")); ev.preventDefault(); return; }
      if (scan) return; if (k === "ArrowLeft") L += 4 * DIR; else if (k === "ArrowRight") L -= 4 * DIR; else if (k === "ArrowDown") a += 0.03; else if (k === "ArrowUp") a -= 0.03; else return;
      ev.preventDefault(); stop(); clearMsg(); L = Math.max(6, L); steer(e[0] - DIR * Math.cos(a) * L, e[1] + Math.sin(a) * L); });
    sv.setAttribute("tabindex", "0");
    el.addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-pick")) { pick(b.getAttribute("data-pick")); return; }
      if (b.hasAttribute("data-alt")) { S.play = 0; var to = b.getAttribute("data-alt"), ids = B.alts.map(function (q) { return q[0]; });
        [].forEach.call(document.querySelectorAll(".block-player"), function (pl) { if (ids.indexOf(pl.getAttribute("data-block")) < 0) return; var nn = pl.cloneNode(false); nn.className = "block-player"; nn.setAttribute("data-block", to); nn.removeAttribute("data-var"); pl.parentNode.replaceChild(nn, pl); mount(nn); }); return; }
      if (b.hasAttribute("data-var")) { S.play = 0; var nn = el.cloneNode(false); nn.className = "block-player"; nn.setAttribute("data-var", b.getAttribute("data-var")); el.parentNode.replaceChild(nn, el); mount(nn); return; }
      if (b.hasAttribute("data-v")) { LX.off(); setView(b.getAttribute("data-v")); }
      else if (b.hasAttribute("data-c")) { stop(); S.on = true; S.maSet = 1; S.ma = Math.max(0.1, Math.min(2, Math.round((S.ma + +b.getAttribute("data-c")) * 10) / 10)); draw(); }
      else { var a = b.getAttribute("data-a"); if (a === "labels") { var on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); el.classList.toggle("no-lbl", !on); } else if (a === "tint") { var tn = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(tn)); el.classList.toggle("tint", tn); }
        else if (a === "avoid") { var av = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(av)); el.classList.toggle("avoid", av); if (scan || av) home(); else draw(); }
        else if (a === "test") { TQ.on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(TQ.on)); el.classList.toggle("testing", TQ.on); if (TQ.on) { TQ.ok = TQ.n = 0; TQ.q = null; ask(); } else home(); }
        else if (a === "inject") { stop(); inject(B.injScale || 1, 800); } else if (a === "clear") clearLa(); else if (a === "reset") { stop(); reset(); } else if (a === "play") { if (USAH && USAH.toggle) USAH.toggle(); else if (S.play) stop(); else play(); } } });
    $(".bp-wipe").addEventListener("input", function () { LX.off(); setView(this.value); });
    $(".bp-ma").addEventListener("input", function () { stop(); S.on = true; S.maSet = 1; S.ma = +this.value; draw(); });
    $(".bp-on").addEventListener("change", function () { stop(); S.on = this.checked; if (S.on) startMa(); draw(); });
    $(".bp-ma2").addEventListener("input", function () { if (this.disabled) return; stop(); S.on = true; S.maSet = 1; S.ma = +this.value; draw(); });
    function home() { var av = B.shapes.filter(function (s) { return s.avoid; });
      $(".bp-where").className = "bp-card bp-where"; $(".bp-where").innerHTML = el.classList.contains("avoid") ? "<h4>Structures to avoid</h4><p>" + esc(B.avoidNote) + '</p><ul class="bp-av">' + av.map(function (s) { return '<li><button data-pick="' + s.id + '">' + esc(s.n) + "</button> " + esc(s.x.split(". ")[0]) + ".</li>"; }).join("") + "</ul>" : "<h4>" + esc(B.scanTitle || "Sonoanatomy") + "</h4><p>Tap any structure on the image. Its colour shows what it is: muscle, artery, vein, nerve or bone. Tap a nerve to see what it supplies.</p>"; }
    var TQ = { on: false, q: null, ok: 0, n: 0 };
    function ask(fb) { var pool = B.shapes.filter(function (s) { return s.id !== TQ.q; }), s = pool[Math.floor(Math.random() * pool.length)]; TQ.q = s.id; $$(".st").forEach(function (g) { g.classList.remove("sel"); });
      $(".bp-where").className = "bp-card bp-where"; $(".bp-where").innerHTML = (fb || "") + "<h4>Test me · " + TQ.ok + " of " + TQ.n + '</h4><p class="bp-z">Find: ' + esc(s.n) + ".</p><p><small>Labels are hidden while the test runs.</small></p>"; }
    function answer(id) { TQ.n++; var good = id === TQ.q, s = byId[TQ.q]; if (good) TQ.ok++; ask('<p class="bp-coach ' + (good ? "good" : "bad") + '">' + (good ? "<b>Correct.</b> " : "<b>Not quite.</b> You tapped: " + esc(byId[id] ? byId[id].n : "background") + ". ") + esc(s.n) + ": " + esc(s.x.split(". ")[0]) + ".</p>"); }
    function reset() { if (scan) { home(); return; } S.on = false; S.ma = HAS_STIM && !NONE ? START_MA : 1; S.maSet = 0; FR.f = null; FR.holes = {}; tent(null); clearLa(); setTip(B.entry[0] - 6 * DIR, B.entry[1] + 3); $$(".st").forEach(function (g) { g.classList.remove("sel"); }); }
    /* guided run: the same controls, moved for the learner, with a caption at each step */
    var cap = document.createElement("div"); cap.className = "bp-capn"; $(".bp-stage").appendChild(cap);
    function stop() { if (!S.play) return; S.play = 0; cap.classList.remove("on"); $(".bp-play").textContent = "Play the block"; }
    function play() {
      reset(); S.play = 1; $(".bp-play").textContent = "Stop"; var e = B.entry, T = B.target, L = Math.hypot(T[0] - e[0], T[1] - e[1]), ux = (T[0] - e[0]) / L, uy = (T[1] - e[1]) / L, at = function (s) { var nt = [e[0] + ux * s, e[1] + uy * s]; passFx(S.tip, nt); setTip(nt[0], nt[1]); };
      var cuts = {}; (function () { var pi = false, pp = false, pz = null; for (var s = 4; s <= L; s += 1) { var x = e[0] + ux * s, y = e[1] + uy * s, ai = y >= fy.inv(x), ap = y >= fy.pre(x) && fy.pre(x) < 900, z = where(x, y); if (ai && !pi && cuts.inv == null) cuts.inv = s; if (ap && !pp && cuts.pre == null) cuts.pre = s; if (z !== pz && cuts[z] == null) cuts[z] = s; pi = ai; pp = ap; pz = z; } })();
      var F = function (k) { return B.fascia.filter(function (q) { return q.id === k; })[0]; };
      var pos2 = function (v) { if (v == null || typeof v === "number") return v; var m = /^([A-Za-z0-9]+)([+-]\d+)?$/.exec(v), base = m[1] === "L" ? L : (cuts[m[1]] == null ? L * 0.5 : cuts[m[1]]); return base + (m[2] ? +m[2] : 0); };
      var steps = B.steps.map(function (q) { var f = q.fas ? F(q.fas) : null; return { to: pos2(q.to), xy: q.xy, hold: q.hold, say: f ? (q.pre ? q.pre + f.n.toLowerCase() : f.n) + ". " + f.t : q.say,
        fn: (q.on != null || q.ma || q.inject || q.flash) ? function () { if (q.on != null) S.on = !!q.on; if (q.ma) S.ma = q.ma; if (q.inject) { S.on = false; draw(); inject(q.vol || 10, 3200); } if (q.flash) { var vb = $(".bp-var"); if (vb) vb.classList.add("flash"); } } : null }; });
      var i = 0, pos = 0;
      (function next() { if (!S.play) return; if (i >= steps.length) { stop(); return; } var st = steps[i++]; cap.textContent = st.say; cap.classList.add("on"); if (st.fn) { st.fn(); draw(); }
        if (st.xy) { var p0 = [S.tip[0], S.tip[1]], dx = st.xy[0] - p0[0], dy = st.xy[1] - p0[1], tx = performance.now(), dux = Math.hypot(dx, dy) * 26 + 1;
          (function mx(now) { if (!S.play) return; var k = Math.max(0, Math.min(1, (now - tx) / dux)), nt = [p0[0] + dx * k, p0[1] + dy * k]; passFx(S.tip, nt); setTip(nt[0], nt[1]); if (k < 1) requestAnimationFrame(mx); else setTimeout(next, st.hold || 1500); })(tx); return; }
        var from = pos, to = st.to == null ? pos : st.to, t0 = performance.now(), dur = Math.abs(to - from) * 26 + 1;
        (function mv(now) { if (!S.play) return; var k = Math.max(0, Math.min(1, (now - t0) / dur)); pos = from + (to - from) * k; if (to !== from) at(pos); if (k < 1) requestAnimationFrame(mv); else setTimeout(next, st.hold || 1500); })(t0); })();
    }
    setView(0); reset();
    /* live tools: motion, colour Doppler, probe pressure, anatomy lens and the 3D probe view */
    (function () {
      var NS = "http://www.w3.org/2000/svg", lu = $(".bp-live-us"), la = $(".bp-live-an"), dop = $(".bp-dop"), t0 = performance.now(), running = false;
      var mk = function (p, tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); p.appendChild(e); return e; };
      var round = function (s) { return s.k === "circle" || s.k === "ellipse"; }, rx0 = function (s) { return s.rx || s.r; }, ry0 = function (s) { return s.ry || s.r; };
      var art = B.shapes.filter(function (s) { return s.t === "artery" && round(s); }), vei = B.shapes.filter(function (s) { return s.t === "vein" && round(s); });
      var ple = B.shapes.filter(function (s) { return s.t === "bone" && s.cortex && /pleura|chest/i.test(s.id + " " + s.n); });
      var R0 = {}; art.concat(vei).forEach(function (s) { R0[s.id] = [rx0(s), ry0(s)]; });
      var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, M = { on: !reduce }, DP = { on: false };
      var btn = function (k, on) { var b = $('[data-x="' + k + '"]'); if (b) b.setAttribute("aria-pressed", String(on)); };
      var card = function (h) { $(".bp-where").className = "bp-card bp-where"; $(".bp-where").innerHTML = h; };
      /* the artery pulses: a fast systolic upstroke, then exponential run-off */
      var AO = art.map(function (s) { var rx = R0[s.id][0], ry = R0[s.id][1], w = Math.max(3, rx * 0.26), gu = mk(lu, "g", {}), ga = mk(la, "g", {});
        mk(gu, "ellipse", { cx: s.cx, cy: s.cy, rx: rx, ry: ry, fill: "#040507", stroke: "rgba(250,251,253,.95)", "stroke-width": 2.8 });
        mk(ga, "ellipse", { cx: s.cx, cy: s.cy, rx: rx, ry: ry, fill: "#D2705F", stroke: "#6E1410", "stroke-width": 1.4 });
        mk(ga, "ellipse", { cx: s.cx, cy: s.cy, rx: Math.max(1, rx - w), ry: Math.max(1, ry - w), fill: "url(#" + u + "ar)" });
        return { s: s, g: [gu, ga] }; });
      /* the pleura slides with breathing: a shimmer that travels to and fro along the bright line */
      var PO = ple.map(function (s) { return [mk(lu, "path", { d: s.cortex, fill: "none", stroke: "rgba(255,255,255,.8)", "stroke-width": 2.4, "stroke-dasharray": "1.4 6.5", "stroke-linecap": "round" }),
        mk(la, "path", { d: s.cortex, fill: "none", stroke: "rgba(255,236,228,.85)", "stroke-width": 2, "stroke-dasharray": "1.4 6.5", "stroke-linecap": "round" })]; });
      /* colour Doppler: a steered colour box, a velocity scale and colour inside each vessel */
      var DO = art.concat(vei).map(function (s) { return { s: s, e: mk(dop, "ellipse", { cx: s.cx, cy: s.cy, rx: R0[s.id][0] * 0.92, ry: R0[s.id][1] * 0.92, fill: "url(#" + u + (s.t === "artery" ? "dr" : "db") + ")", filter: "url(#" + u + "cd)" }) }; });
      if (DO.length) { var xs = [], ys = []; art.concat(vei).forEach(function (s) { xs.push(s.cx - R0[s.id][0], s.cx + R0[s.id][0]); ys.push(s.cy - R0[s.id][1], s.cy + R0[s.id][1]); });
        var y0 = Math.max(52, Math.min.apply(0, ys) - 14), y1 = Math.min(394, Math.max.apply(0, ys) + 14), off = (y1 - y0) * 0.27, x0 = Math.max(6, Math.min.apply(0, xs) - 16), x1 = Math.min(612 - off, Math.max.apply(0, xs) + 16);
        dop.insertBefore(mk(dop, "path", { d: "M" + (x0 + off) + " " + y0 + "H" + (x1 + off) + "L" + x1 + " " + y1 + "H" + x0 + "Z", fill: "none", stroke: "rgba(235,240,248,.75)", "stroke-width": 1.1, "stroke-dasharray": "5 3" }), dop.firstChild);
        mk(dop, "rect", { x: 8, y: 58, width: 7, height: 84, fill: "url(#" + u + "cb)", stroke: "rgba(255,255,255,.5)", "stroke-width": 0.6 });
        [["+24", 64], ["0", 104], ["\u221224", 145]].forEach(function (q) { var t = mk(dop, "text", { x: 19, y: q[1], "class": "ori" }); t.textContent = q[0]; });
        mk(dop, "text", { x: 8, y: 156, "class": "ori" }).textContent = "cm/s"; }
      function beat(ph) { return ph < 0.14 ? Math.sin(ph / 0.14 * Math.PI / 2) : Math.exp(-(ph - 0.14) * 6.5); }
      function frame(now) { if (!el.isConnected) { running = false; return; }
        var t = (now - t0) / 1000, p = M.on ? beat((t % 0.83) / 0.83) : 0.3, br = M.on ? Math.sin(t * 2 * Math.PI / 4.6) : 0;
        AO.forEach(function (o) { var k = 1 + 0.055 * p, tr = "translate(" + o.s.cx + " " + o.s.cy + ") scale(" + k.toFixed(4) + ") translate(" + (-o.s.cx) + " " + (-o.s.cy) + ")"; o.g[0].setAttribute("transform", tr); o.g[1].setAttribute("transform", tr); });
        PO.forEach(function (q) { q[0].style.strokeDashoffset = q[1].style.strokeDashoffset = (br * 5.5).toFixed(2); });
        if (DP.on) DO.forEach(function (o) { var s = o.s, a = s.t === "artery", k = a ? 1 + 0.055 * p : 1, f = ry0(s) / R0[s.id][1];
          o.e.setAttribute("rx", (rx0(s) * 0.92 * k).toFixed(2)); o.e.setAttribute("ry", (ry0(s) * 0.92 * k).toFixed(2)); o.e.style.opacity = a ? (0.38 + 0.62 * p).toFixed(3) : f < 0.3 ? 0 : (0.62 + 0.18 * br).toFixed(3); });
        if (M.on || DP.on) requestAnimationFrame(frame); else running = false; }
      function go() { if (!running) { running = true; requestAnimationFrame(frame); } }
      btn("motion", M.on); go();
      /* probe pressure: veins flatten, the artery does not */
      var pr = $(".bp-press"), rp = 0, firstP = true;
      function repaint() { clearTimeout(rp); rp = setTimeout(function () { try { $(".bp-usimg").setAttribute("href", paintUS(B, bbf)); $(".bp-animg").setAttribute("href", paintAN(B, bbf)); } catch (e) {} if (V3) V3.update(); }, 45); }
      if (pr) pr.addEventListener("input", function () { var v = +pr.value / 100;
        vei.forEach(function (s) { if (s.k !== "ellipse") return; var pc = s.cy < 90 ? 0.35 : 0.85, f = Math.max(0.1, Math.min(1, 1 - Math.pow(Math.max(0, v - 0.1) / (pc - 0.1), 1.5)));
          s.ry = +(R0[s.id][1] * f).toFixed(2); $$('.st[data-id="' + s.id + '"] ellipse.shape').forEach(function (e) { e.setAttribute("ry", s.ry); }); });
        repaint(); go(); LA.inval();
        if (firstP) { firstP = false; card("<h4>Probe pressure</h4><p>Veins flatten as you press; the artery keeps its shape and keeps pulsing. Press too hard and a vein in the needle path disappears from view, so ease off and look again before the needle goes in.</p>"); } });
      /* anatomy lens */
      var lc = $(".bp-lensc"), lr = $(".bp-lensr"), an = $(".bp-an"), nan = $(".ndl-an");
      LX.move = function (q) { lc.setAttribute("cx", q[0]); lc.setAttribute("cy", q[1]); lr.setAttribute("transform", "translate(" + q[0] + " " + q[1] + ")"); };
      LX.off = function () { if (!LX.on) return; LX.on = false; an.setAttribute("clip-path", "url(#" + u + "w)"); nan.setAttribute("clip-path", "url(#" + u + "w)"); lr.style.display = "none"; el.classList.remove("lensing"); btn("lens", false); };
      function lensOn() { setView(0); LX.on = true; an.setAttribute("clip-path", "url(#" + u + "L)"); nan.setAttribute("clip-path", "url(#" + u + "L)"); lr.style.display = ""; LX.move(B.target || [320, 220]); el.classList.add("lensing"); btn("lens", true);
        card("<h4>Anatomy lens</h4><p>Move the lens over the scan to see the anatomy underneath. On a touch screen, drag it. The arrow keys still steer the needle.</p>"); }
      /* 3D probe view */
      var V3 = null, c3 = null;
      function show3d(on) { btn("3d", on);
        if (!on) { if (V3) V3.destroy(); V3 = null; if (c3) c3.remove(); c3 = null; return; }
        c3 = document.createElement("div"); c3.className = "bp-card bp-3d"; c3.innerHTML = '<h4>Probe and scan plane</h4><div class="bp-3dv"><p class="bp-3dl">Loading the 3D view…</p></div><p><small>The probe on the patient and the plane it scans, with this image on it. Drag to turn. The yellow dot is the probe marker, on the side shown at the left of the image.</small></p>';
        $(".bp-side").insertBefore(c3, $(".bp-side").firstChild);
        import(new URL("assets/bp3d.js?v=2", document.baseURI).href).then(function (m) { var box = c3 && c3.querySelector(".bp-3dv"); if (!box) return; box.innerHTML = "";
          return m.mount(box, { block: el.getAttribute("data-block"), img: function () { return $(".bp-usimg").getAttribute("href"); }, ori: ORI, target: B.target, mm: MM }).then(function (v) { V3 = v; }); })
          ["catch"](function () { var box = c3 && c3.querySelector(".bp-3dv"); if (box) box.innerHTML = '<p class="bp-3dl">The 3D view could not load on this device.</p>'; }); }
      $(".bp-bar2").addEventListener("click", function (ev) { var b = ev.target.closest("button[data-x]"); if (!b) return; var k = b.getAttribute("data-x"), on = b.getAttribute("aria-pressed") !== "true";
        if (k === "motion") { M.on = on; btn("motion", on); go(); }
        else if (k === "doppler") { DP.on = on; btn("doppler", on); dop.style.display = on ? "" : "none"; go(); if (on && B.dopNote) card("<h4>Colour Doppler</h4><p>" + esc(B.dopNote) + "</p>"); else if (on) card("<h4>Colour Doppler</h4><p>Scan the whole needle path in colour before the needle goes in: a vessel that looks like a nerve, or one hidden by probe pressure, shows up here. Red and blue give the direction of flow relative to the beam, not whether a vessel is an artery or a vein. In this view the artery and vein run in opposite directions, so they show opposite colours.</p>"); }
        else if (k === "lens") { if (on) lensOn(); else LX.off(); }
        else if (k === "stim") { if (b.getAttribute("aria-disabled") === "true") { var c0 = $(".bp-stim"); if (c0 && c0.scrollIntoView) c0.scrollIntoView({ block: "nearest" }); return; } stop(); S.on = on; if (on) startMa(); draw(); }
        else if (k === "3d") show3d(on);
        else if (k === "sound") { SND.on = on; btn("sound", on); } });
    })();
    /* NORA-014 second screen: 3D anatomy beside the scan. It follows the needle: the muscles a nerve near the tip supplies,
       the movement a stimulated nerve produces (named), the muscles that local anaesthetic around a nerve will weaken,
       what injury to a nerve would weaken, and, once the block is complete, the dermatomes, myotomes and osteotomes covered. */
    SV = (function () {
      if (scan || (USA && B.noSv) || (!B.shapes.some(function (s) { return s.r3; }) && !B.cover)) return null;
      var SVC = B.sv || {}, REG = SVC.region || "Right shoulder and arm", EXC = SVC.not || "rhomboid|levator scapulae|serratus anterior|scalen";
      var OI = {
        "Deltoid": "Lateral third of the clavicle, acromion and spine of the scapula → deltoid tuberosity of the humerus",
        "Supraspinatus": "Supraspinous fossa of the scapula → greater tubercle of the humerus (superior facet)",
        "Infraspinatus": "Infraspinous fossa of the scapula → greater tubercle of the humerus (middle facet)",
        "Biceps brachii": "Short head from the coracoid process, long head from the supraglenoid tubercle → radial tuberosity and bicipital aponeurosis",
        "Brachialis": "Distal half of the anterior humerus → coronoid process and tuberosity of the ulna",
        "Brachioradialis": "Lateral supracondylar ridge of the humerus → base of the radial styloid process",
        "Extensor carpi radialis longus and brevis": "Lateral supracondylar ridge and lateral epicondyle of the humerus → bases of the second and third metacarpals",
        "Supinator": "Lateral epicondyle of the humerus and supinator crest of the ulna → proximal third of the radius",
        "Triceps brachii": "Long head from the infraglenoid tubercle, lateral and medial heads from the posterior humerus → olecranon of the ulna",
        "Latissimus dorsi": "Spinous processes T7–L5, thoracolumbar fascia, iliac crest and lower ribs → floor of the intertubercular groove of the humerus",
        "Diaphragm": "Xiphoid process, lower six costal cartilages and the upper lumbar vertebrae (crura) → central tendon",
        "Levator scapulae": "Transverse processes of C1–C4 → superior angle and upper medial border of the scapula",
        "Rhomboid minor": "Spinous processes of C7 and T1 → medial border of the scapula at the root of the spine",
        "Rhomboid major": "Spinous processes of T2–T5 → medial border of the scapula below the spine",
        "Serratus anterior": "Outer surfaces of the first eight ribs → costal surface of the medial border of the scapula",
        "Teres minor": "Upper lateral border of the scapula → greater tubercle of the humerus (inferior facet)",
        "Teres major": "Inferior angle of the scapula → medial lip of the intertubercular groove of the humerus",
        "Subscapularis": "Subscapular fossa of the scapula → lesser tubercle of the humerus",
        "Pectoralis major": "Medial clavicle, sternum and upper costal cartilages → lateral lip of the intertubercular groove of the humerus",
        "Pectoralis minor": "Third to fifth ribs → coracoid process of the scapula",
        "Coracobrachialis": "Coracoid process → middle of the medial shaft of the humerus",
        "Anconeus": "Lateral epicondyle of the humerus → lateral olecranon and upper posterior ulna",
        "Pronator teres": "Medial epicondyle (common flexor origin) and coronoid process of the ulna → middle of the lateral surface of the radius",
        "Flexor carpi radialis": "Medial epicondyle (common flexor origin) → base of the second metacarpal",
        "Palmaris longus": "Medial epicondyle (common flexor origin) → palmar aponeurosis",
        "Flexor carpi ulnaris": "Medial epicondyle, olecranon and posterior border of the ulna → pisiform, hook of hamate and base of the fifth metacarpal",
        "Flexor digitorum superficialis": "Medial epicondyle, coronoid process and anterior radius → middle phalanges of the four fingers",
        "Flexor digitorum profundus": "Anterior and medial ulna and interosseous membrane → distal phalanges of the four fingers",
        "Flexor pollicis longus": "Anterior radius and interosseous membrane → distal phalanx of the thumb",
        "Pronator quadratus": "Distal anterior ulna → distal anterior radius",
        "Extensor digitorum": "Lateral epicondyle (common extensor origin) → extensor expansions of the four fingers",
        "Extensor carpi ulnaris": "Lateral epicondyle and posterior border of the ulna → base of the fifth metacarpal",
        "Abductor pollicis longus": "Posterior radius, ulna and interosseous membrane → base of the first metacarpal",
        "Extensor pollicis longus": "Posterior ulna and interosseous membrane → distal phalanx of the thumb",
        "Extensor pollicis brevis": "Posterior radius and interosseous membrane → proximal phalanx of the thumb",
        "Extensor indicis": "Posterior ulna and interosseous membrane → extensor expansion of the index finger",
        "Abductor pollicis brevis": "Flexor retinaculum, scaphoid and trapezium → lateral base of the proximal phalanx of the thumb",
        "Opponens pollicis": "Flexor retinaculum and trapezium → lateral border of the first metacarpal",
        "Flexor pollicis brevis": "Flexor retinaculum and trapezium → base of the proximal phalanx of the thumb",
        "Adductor pollicis": "Capitate and second and third metacarpals → medial base of the proximal phalanx of the thumb",
        "Dorsal interossei": "Adjacent sides of the metacarpals → bases of the proximal phalanges and extensor expansions",
        "Palmar interossei": "Palmar surfaces of the second, fourth and fifth metacarpals → bases of the proximal phalanges and extensor expansions",
        "Abductor digiti minimi": "Pisiform → medial base of the proximal phalanx of the little finger",
        "Lumbricals": "Tendons of flexor digitorum profundus → lateral bands of the extensor expansions",
        "Trapezius": "Occipital bone, nuchal ligament and spinous processes C7–T12 → lateral clavicle, acromion and spine of the scapula",
        "Sternocleidomastoid": "Manubrium and medial clavicle → mastoid process and superior nuchal line"
      }; Object.keys(SVC.oi || {}).forEach(function (k) { OI[k] = SVC.oi[k]; });
      var box = document.createElement("div"); box.className = "bp-sv";
      /* B.svFig = { svg, cap }: a block-specific original illustration replaces the whole-body 3D model. B.child: never show the adult 3D model. */
      var FIG = B.svFig || null, KID = !!B.child, CR3 = "3D anatomy: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan. Right side shown; a teaching model, not to scale for any one patient.";
      box.innerHTML = '<div class="bp-svcap"><span class="bp-svst">' + (FIG || KID ? "Anatomy" : "3D anatomy") + '</span><b class="bp-svt">' + esc(REG) + '</b><span class="bp-svs"></span></div>' +
        '<div class="bp-svv' + (FIG ? " bp-svfv" : "") + '">' + (FIG ? '<div class="bp-svfig">' + FIG.svg + "</div>" : KID ? '<p class="bp-svl">A drawing of this block\'s anatomy in a child is being prepared. The adult 3D model is not shown on children\'s pages.</p>' : '<p class="bp-svl">The 3D anatomy loads when the player is on screen…</p>') + '</div><div class="bp-svb" aria-live="polite"></div>' +
        '<p class="bp-svcr">' + (FIG ? esc(FIG.cap || "Original illustration, not to scale.") + (KID ? "" : ' <button type="button" class="bp-sv3d">Show the adult 3D model</button>') : KID ? "No 3D model is shown: the only model available is an adult's." : CR3) + "</p>";
      var main = $(".bp-main"); main.classList.add("bp-duo"); main.insertBefore(box, $(".bp-side"));
      var vv = box.querySelector(".bp-svv"), st = box.querySelector(".bp-svst"), ti = box.querySelector(".bp-svt"), su = box.querySelector(".bp-svs"), body = box.querySelector(".bp-svb");
      var fr = null, W = null, last = "", run = 0, covTab = "seq", stage = -1, lastKey = "";
      function load() { if (fr) return; fr = document.createElement("iframe"); fr.title = "3D anatomy of the " + REG.toLowerCase() + ", linked to the needle"; fr.loading = "lazy"; fr.setAttribute("tabindex", "-1");
        fr.src = "anatomy-3d.html?embed=1&mode=myo&spin=0"; vv.appendChild(fr); box.querySelector(".bp-svl").textContent = "Loading 3D anatomy…";
        var tries = 0; (function poll() { try { var w = fr.contentWindow; if (w && w.__a3ready && w.A3show) { W = w; W.A3onStage = onStage; box.querySelector(".bp-svl").style.display = "none"; last = ""; api.update(); return; } } catch (e) {} if (++tries < 600) setTimeout(poll, 200); else box.querySelector(".bp-svl").textContent = "The 3D anatomy could not load on this device."; })(); }
      var figEl = box.querySelector(".bp-svfig svg"), b3 = box.querySelector(".bp-sv3d");
      /* Views: an svFig may hold several <g data-view="id" data-vl="Label"> groups (e.g. sacrum seen from behind, obliquely, from the side; spine neutral and flexed).
         One shows at a time; buttons pick a view, and dragging across the drawing (or the arrow keys on a button) turns it to the next or previous view. */
      if (figEl) (function () { var VW = [].slice.call(figEl.querySelectorAll("[data-view]")); if (VW.length < 2) return;
        var cur = 0, bar = document.createElement("div"); bar.className = "bp-svvw"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Turn the drawing");
        bar.innerHTML = VW.map(function (g, i) { return '<button type="button" data-i="' + i + '">' + esc(g.getAttribute("data-vl") || g.getAttribute("data-view")) + "</button>"; }).join("") + '<span class="bp-svvh">Drag to turn</span>';
        function show(i) { cur = Math.max(0, Math.min(VW.length - 1, i)); VW.forEach(function (g, j) { g.style.display = j === cur ? "" : "none"; }); [].forEach.call(bar.querySelectorAll("button"), function (b, j) { b.setAttribute("aria-pressed", j === cur ? "true" : "false"); }); }
        bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) show(+b.getAttribute("data-i")); });
        bar.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); show(cur + (e.key === "ArrowRight" ? 1 : -1)); var b = bar.querySelectorAll("button")[cur]; if (b) b.focus(); } });
        var fg = box.querySelector(".bp-svfig"), x0 = null; fg.classList.add("bp-svturn");
        fg.addEventListener("pointerdown", function (e) { x0 = e.clientX; try { fg.setPointerCapture(e.pointerId); } catch (er) {} });
        fg.addEventListener("pointermove", function (e) { if (x0 === null) return; var d = e.clientX - x0, step = Math.max(36, fg.clientWidth / (VW.length + 2)); if (Math.abs(d) >= step) { show(cur + (d < 0 ? 1 : -1)); x0 = e.clientX; } });
        ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { fg.addEventListener(t, function () { x0 = null; }); });
        box.querySelector(".bp-svv").appendChild(bar); show(0); })();
      if (b3) b3.addEventListener("click", function () { var f = box.querySelector(".bp-svfig"); if (f) f.remove(); figEl = null; FIG = null; box.querySelector(".bp-svv").classList.remove("bp-svfv"); box.querySelector(".bp-svv").insertAdjacentHTML("afterbegin", '<p class="bp-svl">Loading 3D anatomy…</p>'); box.querySelector(".bp-svcr").textContent = CR3; st.textContent = "3D anatomy"; load(); });
      if (FIG || KID) covTab = "derm";
      else if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (q) { return q.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: "200px" }); io.observe(el); } else load();
      var nerves = B.shapes.filter(function (s) { return s.r3; });
      function grp(s, k) { var r = s.r3; return r.root ? { root: r.root, k: k, not: EXC } : { re: r.re, k: k }; }
      function musH(t, m, nm) { return m && m.length ? "<h5>" + t + "</h5>" + li(m) : "<p><small>" + esc(nm || "No muscle: a sensory nerve.") + "</small></p>"; }
      function li(names) { return '<ul class="bp-svm">' + names.map(function (n) { return "<li><b>" + esc(n) + "</b>" + (OI[n] ? "<small>" + esc(OI[n]) + "</small>" : "") + "</li>"; }).join("") + "</ul>"; }
      function lad(ma, th) { var X = function (v) { return 10 + Math.min(2, v) / 2 * 300; };
        return '<svg class="bp-lad" viewBox="0 0 320 58" role="img" aria-label="Current ladder: ' + ma.toFixed(1) + ' mA now; twitch appears from ' + th.toFixed(2) + ' mA">' +
          '<rect x="10" y="18" width="300" height="12" rx="6" fill="#2A3346"/><rect x="' + X(0) + '" y="18" width="' + (X(0.2) - X(0)) + '" height="12" rx="6" fill="#C53B3B"/><rect x="' + X(0.2) + '" y="18" width="' + (X(0.5) - X(0.2)) + '" height="12" fill="#2F9E62"/>' +
          [0, 0.2, 0.5, 1, 1.5, 2].map(function (v) { return '<text x="' + X(v) + '" y="44" text-anchor="middle">' + v + "</text>"; }).join("") + '<text x="314" y="56" text-anchor="end">mA</text>' +
          '<path d="M' + X(th) + ' 13V35" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 2"/><text x="' + Math.min(250, X(th) + 4) + '" y="11">twitch from ' + th.toFixed(2) + '</text>' +
          '<path d="M' + X(ma) + ' 31l-5 8h10z" fill="#FFD34D"/></svg>'; }
      function cap(chip, cls, t, s) { st.textContent = chip; st.className = "bp-svst " + (cls || ""); ti.textContent = t; su.innerHTML = s || ""; }
      function nearLa(s) { var c = LA.cells(); for (var i = 0; i < c.length; i++) if (gap(s, c[i][0], c[i][1]) <= 4) return true; return false; }
      function state() { var t = S.tip, now = performance.now();
        var inside = nerves.filter(function (s) { return gap(s, t[0], t[1]) <= 0; })[0], ref = S.injTry && now - S.injTry.t < 8000 ? byId[S.injTry.id] : null;
        if (inside || ref) return { k: "injury", s: inside || ref, inj: !!ref && !inside };
        var zs = byId[where(t[0], t[1])]; if (zs && (zs.t === "artery" || zs.t === "vein")) return { k: "vessel", s: zs };
        if (zs && zs.avoid && zs.t !== "nerve" && (zs.hit || (B.zoneNote && B.zoneNote[zs.id] && B.zoneNote[zs.id][0] === "bad"))) return { k: "hazard", s: zs };
        var zz = where(t[0], t[1]); if (!zs && B.zoneNote && B.zoneNote[zz] && B.zoneNote[zz][0] === "bad") return { k: "hazard", s: { id: zz, n: (B.zones[zz] || [zz])[0] } };
        if (S.on) { var ns = nerves.map(function (s) { return { s: s, t: thr(s) }; }).filter(function (q) { return S.ma + 1e-9 >= q.t; }).sort(function (a, b) { return a.t - b.t; });
          if (ns.length) return { k: "stim", s: ns[0].s, th: ns[0].t }; }
        var vol = LA.vol(); if (vol > 0) { var reach = nerves.filter(nearLa), good = el.classList.contains("blocked");
          if (good && vol >= (B.coverVol || 5) - 0.02) return { k: "cover", reach: reach, vol: vol }; if (reach.length) return { k: "block", reach: reach, vol: vol, good: good }; }
        var nr = nerves.map(function (s) { return { s: s, d: gap(s, t[0], t[1]) * MM }; }).filter(function (q) { return q.d <= 2; }).sort(function (a, b) { return a.d - b.d; })[0];
        if (nr) return { k: "near", s: nr.s, d: nr.d };
        return { k: "idle" }; }
      function onStage(i) { stage = i; if (last.indexOf("cover") !== 0) return; var C = B.cover || {}, sk = C.nerves ? "Skin · cutaneous nerves" : "Skin · dermatomes";
        var T = [[sk, C.nerves ? "The skin coloured by the cutaneous nerve that supplies it: covered (full colour), partly covered (pale) or spared (skin colour)." : "The skin coloured by dermatome: covered (full colour), partly covered (pale) or spared (skin colour)."], [sk, "Peeling the skin away from the block site…"], ["Muscle · myotomes", C.groups && !C.groups.length ? "No muscle is blocked: this block reaches skin nerves only. The muscles are shown as ghosts." : "Muscles that will be weak, tinted. The other muscles fade to ghosts."], ["Muscle · myotomes", "Lifting the muscles away, superficial layers first…"], ["Bone · osteotomes", Object.keys(C.bones || {}).some(function (k) { return C.bones[k] === "yes" || C.bones[k] === "part"; }) ? "Bone covered by the block in amber; partly covered in pale yellow." : "No bone is covered by this block. The bones are shown for orientation."]][i] || ["", ""];
        var SG = C.stages && (C.stages[i] || ((i === 1 || i === 3) && C.stages[i - 1] ? [C.stages[i - 1][0], null] : null)); if (SG) T = [SG[0] || T[0], SG[1] || T[1]]; cap("Block complete", "good", T[0], T[1]); }
      function covC(st0) { var C = B.cover, X = C && C.plus, o = C; if (!X || !st0 || !st0.reach) return C;
        Object.keys(X).forEach(function (id) { if (!st0.reach.some(function (q) { return q.id === id; })) return; var p = X[id], n = {}, k; for (k in o) n[k] = o[k];
          if (p.derm) { n.derm = {}; for (k in o.derm) n.derm[k] = o.derm[k]; for (k in p.derm) n.derm[k] = p.derm[k]; }
          if (p.dermL) n.dermL = (o.dermL || []).map(function (r, i) { return p.dermL[i] || r; });
          if (p.level) n.level = p.level; o = n; });
        return o; }
      function cover(spec, st0) { var C = covC(st0); if (!C) return spec;
        var gs = C.groups; if (!gs) { var y = [], p = []; Object.keys(C.derm || {}).forEach(function (r) { if (/^(C[5-8]|T1)$/.test(r)) (C.derm[r] === "yes" ? y : C.derm[r] === "part" ? p : []).push(r); }); gs = []; if (y.length) gs.push({ root: y, k: 5, not: EXC }); if (p.length) gs.push({ root: p, k: 6, not: EXC }); }
        spec.kind = "cover"; spec.ghost = false; spec.view = C.view || { body: "limb" }; spec.groups = gs;
        spec.cover = { seq: true, derm: C.derm, nerves: C.nerves, bones: C.bones, peel: C.peel, bilat: C.bilat, cut: C.cut, hold: { derm: 1.2, myo: 7.4, osteo: 13 }[covTab] }; spec.run = run; return spec; }
      function covBody(st0) { var C = covC(st0), CI = C.cites || {}, sk = C.skinTitle || (C.nerves ? "Cutaneous nerves" : "Dermatomes"), tabs = [["seq", "Replay"], ["derm", C.nerves ? "Skin" : "Dermatomes"], ["myo", "Myotomes"], ["osteo", "Osteotomes"], ["ops", "Operations"]]; if (FIG || KID) tabs = tabs.slice(1);
        var chip = function (v) { return v === "yes" ? '<span class="chip sy">Covered</span>' : v === "part" ? '<span class="chip sp">Variable</span>' : '<span class="chip sn">Usually spared</span>'; };
        var h = '<div class="bp-svtabs" role="tablist">' + tabs.map(function (q) { return '<button data-sv="' + q[0] + '" aria-pressed="' + (covTab === q[0]) + '">' + q[1] + "</button>"; }).join("") + "</div>";
        if (C.level) h += '<p class="bp-coach"><b>' + esc(C.level[0]) + "</b> " + esc(C.level[1]) + (C.level[2] ? cite(C.level[2]) : "") + "</p>";
        if (covTab === "derm" || covTab === "seq") h += "<h5>" + esc(sk) + (CI.derm || []).map(cite).join("") + '</h5><ul class="bp-svl2">' + (C.dermL || []).map(function (r) { return "<li><span class=\"rt\">" + r[0] + "</span>" + esc(r[1]) + chip(r[2]) + "</li>"; }).join("") + "</ul>";
        if (covTab === "myo") h += "<h5>" + esc(C.myoTitle || "Myotomes: key motor functions") + (CI.myo || []).map(cite).join("") + '</h5><ul class="bp-svl2">' + (C.myo || []).map(function (r) { return "<li><span class=\"rt\">" + r[0] + "</span>" + esc(r[1]) + " <small>" + esc(r[2]) + "</small>" + chip(r[3]) + "</li>"; }).join("") + "</ul>" + (C.myoNote ? "<p><small>" + esc(C.myoNote) + "</small></p>" : "");
        if (covTab === "osteo") h += "<h5>" + esc(C.osteoTitle || "Osteotomes") + (CI.osteo || []).map(cite).join("") + '</h5><ul class="bp-svl2">' + (C.osteo || []).map(function (r) { return "<li>" + esc(r[0]) + cite(r[2]) + chip(r[1]) + "</li>"; }).join("") + "</ul>";
        if (covTab === "ops") { var rows = [].slice.call(document.querySelectorAll("#op-table tbody tr")); h += "<h5>Operations</h5>" + (rows.length ? '<ul class="bp-svops">' + rows.map(function (r) { var c = r.cells; return "<li>" + c[0].innerHTML + " " + c[2].innerHTML + " " + c[3].innerHTML + "</li>"; }).join("") + "</ul>" : "<p>See the table of operations on this page.</p>"); }
        if (st0.reach && st0.reach.some(function (s) { return s.id === "phr"; })) h += '<p class="bp-coach warn"><b>Phrenic nerve reached.</b> Expect hemidiaphragmatic paresis on this side.' + cite(B.refs.where) + "</p>";
        return h + (C.note ? '<p class="bp-svdraft"><small>' + esc(C.note) + "</small></p>" : ""); }
      var api = { update: function () {
        var s0 = state(), spec = { kind: "idle", ghost: false }, html = "", n = s0.s, r = n && n.r3;
        if (figEl) { var on = {}; if (n) on[n.id] = 1; (s0.reach || []).forEach(function (q) { on[q.id] = 1; });   /* the drawing follows the needle: data-st on the svg, class "hl" on parts whose data-k matches */
          figEl.setAttribute("data-st", s0.k); [].forEach.call(figEl.querySelectorAll("[data-k]"), function (g) { g.classList.toggle("hl", g.getAttribute("data-k").split(" ").some(function (k) { return on[k]; })); }); }
        if (s0.k === "stim") { var amp = Math.max(0.28, Math.min(0.55, 0.28 + 0.22 * (S.ma - s0.th) / Math.max(s0.th, 0.15))), R = stimRec(n), rp = R && R.responses[0], mv = (rp && rp.move) || r.move;
          spec = { kind: "stim", groups: [{ re: r.re, k: 1 }], move: mv, scap: r.scap, dia: r.dia, twitch: !!(r.scap || r.dia), amp: amp, view: r.view };
          if (rp) {   /* v100: the record names the response; the atlas plays it when it can move the muscle, otherwise a drawn sketch does */
            cap("Stimulator · " + S.ma.toFixed(1) + " mA", S.ma <= 0.2 + 1e-9 ? "bad" : rp.acceptable === false ? "warn" : "good", rp.movement, respLine(rp) + " " + respMark(rp));
            html = lad(S.ma, s0.th) + coachFor(rp, n) + "<h5>Contracting now</h5>" + li(r.mus) + (W && (mv || r.scap || r.dia) ? "" : sketchSvg(rp.sketch || mv || "generic", rp.movement)) +
              (rp.note ? "<p><small>" + esc(rp.note) + "</small></p>" : "") + (R.responses.length > 1 ? "<p><small>Also from this nerve: " + R.responses.slice(1).map(respLine).join("; ") + ".</small></p>" : "") + srcList(R.sources, cite); }
          else {
          cap("Stimulator · " + S.ma.toFixed(1) + " mA", n.wrong ? "warn" : "", r.cap, esc(r.who) + (n.wrong ? " · <b>" + esc((B.wrongLab || "Not the target nerve.").replace(/\.$/, "").toLowerCase()) + "</b>" : ""));
          var v = S.ma <= 0.2 + 1e-9 ? '<p class="bp-coach bad"><b>Not safe to inject.</b> A twitch at 0.2 mA or less: treat the tip as inside the nerve. Withdraw until the twitch is lost at 0.2 mA.' + cite(B.refs.stim) + "</p>"
            : n.wrong ? '<p class="bp-coach warn"><b>Wrong nerve.</b> ' + esc(n.wn || B.wrongNote) + "</p>"
            : S.ma <= 0.5 + 1e-9 ? '<p class="bp-coach good"><b>Close.</b> Turn the current down to 0.2 mA: the twitch must disappear (here it starts at ' + s0.th.toFixed(2) + ' mA). If it is still there at 0.2 mA, it is not safe to inject.' + cite(B.refs.stim) + "</p>"
            : '<p class="bp-coach">Reduce the current in steps and advance only when the twitch fades. The lowest current that still gives a twitch here is ' + s0.th.toFixed(2) + " mA.</p>";
          html = lad(S.ma, s0.th) + v + "<h5>Contracting now</h5>" + li(r.mus); } }
        else if (s0.k === "near") { spec = { kind: "near", groups: [grp(n, n.target ? 5 : 4)], view: r.view && !r.view.move ? r.view : null };
          cap("Needle near · " + s0.d.toFixed(1) + " mm", n.avoid ? "warn" : "", n.n, "Supplies " + esc(lc(n.m)) + ".");
          html = (n.avoid ? '<p class="bp-coach warn"><b>Structure to avoid.</b> If it is injured or injected: ' + esc(r.palsy) + "</p>" : "") + musH("Muscles it supplies", r.mus, r.noMus) + (r.root ? "<p><small>The 3D view tints every muscle whose main root is " + r.root + ".</small></p>" : ""); }
        else if (s0.k === "block") { var gs = s0.reach.map(function (q) { return grp(q, 2); }), names = s0.reach.map(function (q) { return q.n.replace(" root", ""); });
          var v1 = s0.reach[0].r3.view; spec = { kind: "block", groups: gs, dia: s0.reach.some(function (q) { return q.id === "phr"; }) ? -10 : 0, view: s0.reach.length === 1 && v1 && !v1.move ? v1 : SVC.blockView || null };
          var anyMus = s0.reach.some(function (q) { return q.r3.mus && q.r3.mus.length; });
          cap("Local anaesthetic", "blue", "Spreading around " + names.join(", "), (B.cover && B.cover.spreadNote) || (anyMus ? "These muscles will be weak while the block lasts." : "This skin will be numb while the block lasts."));
          html = s0.reach.map(function (q) { return q.r3.mus && q.r3.mus.length ? "<h5>" + esc(q.n) + "</h5>" + li(q.r3.mus) : "<h5>" + esc(q.n) + "</h5><p><small>" + esc(q.r3.noMus || "No muscle: a sensory nerve.") + "</small></p>"; }).join(""); }
        else if (s0.k === "injury") { spec = { kind: "injury", groups: [grp(n, 3)], scap: r.post && r.post.scap, dia: r.post && r.post.dia, view: r.view && !r.view.move ? r.view : null };
          cap("Danger", "bad", s0.inj ? "Injection against the " + lc(n.n) : "Needle tip inside the " + lc(n.n), "If this nerve is injured or injected: " + esc(r.palsy));
          html = '<p class="bp-coach bad"><b>Stop. Do not inject.</b> Withdraw until the tip lies outside the nerve. ' + esc(B.pressNote || "In patients, with the needle touching a brachial plexus root, opening injection pressure reached 15 psi or more") + cite(B.refs.press) + "." + (B.refs.dog ? " In dogs, perineural injections stayed at 4 psi or less, while most intraneural injections began at 25 to 45 psi and left lasting weakness and fascicular damage." + cite(B.refs.dog) : "") + "</p>" + musH("Muscles that would be weak", r.mus, r.noMus); }
        else if (s0.k === "vessel") { var va = n.id === "va";
          cap("Danger", "bad", "Needle tip inside the " + lc(n.n), va ? "An injection here goes straight to the brain." : "Intravascular injection: risk of local anaesthetic systemic toxicity.");
          html = va ? '<p class="bp-coach bad"><b>Vertebral artery.</b> Local anaesthetic injected here reaches the brain directly. In two case reports during stellate ganglion block, bupivacaine 2.5 mg in one, and bupivacaine 1.25 mg with lidocaine 5 mg in the other, entered the vertebral artery and caused a grand mal seizure.' + cite(B.refs.va) + " Withdraw. Aspiration and low injection pressure do not exclude an intravascular tip.</p>" : '<p class="bp-coach bad"><b>Intravascular.</b> Withdraw and reposition. Inject in small aliquots, aspirating between each, and watch for symptoms of toxicity.' + cite(B.refs.last) + ' <a href="last.html">Local anaesthetic toxicity</a></p>'; }
        else if (s0.k === "hazard") { spec.view = SVC.view || null; cap("Danger", "bad", n.hit ? n.hit[0] : "Needle tip in the " + lc(n.n), esc(n.n));
          html = '<p class="bp-coach bad"><b>Stop. Do not inject.</b> ' + esc(n.hit ? n.hit[1] : B.zoneNote[n.id][1].replace(/^Stop\.\s*/, "")) + "</p>"; }
        else if (s0.k === "cover") { spec = cover({}, s0); if (stage < 0) cap("Block complete", "good", B.cover && B.cover.nerves ? "Skin · cutaneous nerves" : "Skin · dermatomes", B.cover && B.cover.nerves ? "The skin coloured by the cutaneous nerve that supplies it." : "The skin coloured by dermatome."); html = covBody(s0); }
        else { spec.view = SVC.view || null; cap("3D anatomy", "", REG, B.noStim ? "Move the needle or inject: what the block reaches appears here." : "Move the needle near a nerve, switch on the stimulator or inject: the muscles involved appear here.");
          html = (SVC.level ? '<p class="bp-coach"><b>' + esc(SVC.level[0]) + "</b> " + esc(SVC.level[1]) + (SVC.level[2] ? cite(SVC.level[2]) : "") + "</p>" : "") + "<p>The 3D view follows the needle. Near a nerve it shows the muscles it supplies; with the stimulator on, the movement it produces; as local anaesthetic spreads, the muscles that will be weak; and when the block is complete, the skin, muscle and bone it covers.</p>"; }
        var key = s0.k + "|" + (n ? n.id : "") + "|" + (s0.reach ? s0.reach.map(function (q) { return q.id; }).join(",") : "") + "|" + (s0.k === "stim" ? S.ma.toFixed(1) + (W ? "w" : "") : "") + "|" + covTab;
        if (key !== lastKey) { lastKey = key; body.innerHTML = html; }
        var sk = JSON.stringify(spec); if (s0.k !== "cover") stage = -1;
        if (W && sk !== last) { last = sk.indexOf('"kind":"cover"') > -1 ? "cover" + sk : sk; try { W.A3show(spec); } catch (e) {} }
      }, replay: function () { run++; stage = -1; last = ""; api.update(); }, live: function () { return !!W; } };
      body.addEventListener("click", function (ev) { var b = ev.target.closest("button[data-sv]"); if (!b) return; covTab = b.getAttribute("data-sv"); if (covTab === "seq") api.replay(); lastKey = ""; api.update(); });
      return api;
    })();
    (function () { var l = "en"; try { l = JSON.parse(localStorage.getItem("nora2.lang")) || "en"; } catch (e) {} var i = ["fr", "es", "de", "it", "tr", "sv", "ta"].indexOf(l); return;
      var k = "This interactive figure and the notes beneath it are in English for now. Translation is in progress.", d = window.NORA_TEXT && window.NORA_TEXT[k], n = document.createElement("p"); n.className = "langnote"; n.style.cssText = "border-radius:12px;text-align:left;padding:10px 14px;margin:0 0 12px"; n.textContent = d && d[i] ? d[i] : k; el.insertBefore(n, el.firstChild); })();
    if (USA && USA.attach) USAH = USA.attach({ el: el, B: B, S: S, scan: scan, uid: u, setTip: setTip, reset: reset, inject: inject, clearLa: clearLa, passFx: passFx, where: where, fy: fy, stop: stop });
    /* v100 read-only state and a setter for lab pages and headless checks (not used by site pages) */
    el.__bpState = function () { var t = S.tip, ns = B.shapes.filter(function (s) { return s.t === "nerve"; }).map(function (s) { var th = thr(s); return { id: s.id, n: s.n, mm: +(gap(s, t[0], t[1]) * MM).toFixed(2), thr: isFinite(th) ? +th.toFixed(3) : null, stim: !!stimRec(s) }; }).sort(function (a, b) { return a.mm - b.mm; });
      var sb = $(".bp-stimbtn"), cp = el.querySelector(".bp-svcap"), rs = $(".bp-resp");
      return { ver: VER, block: el.getAttribute("data-block"), hasStim: HAS_STIM, none: NONE, startMa: START_MA, on: !!S.on, ma: S.ma, tip: [+t[0].toFixed(1), +t[1].toFixed(1)], zone: where(t[0], t[1]), nearest: ns.slice(0, 4), twitch: el.classList.contains("twitch"), twitchLabel: tw.textContent,
        button: sb ? { pressed: sb.getAttribute("aria-pressed"), disabled: sb.getAttribute("aria-disabled") } : null, resp: rs ? rs.textContent.replace(/\s+/g, " ").trim() : "", respMain: rs && rs.querySelector(".bp-rsp") ? rs.querySelector(".bp-rsp").textContent.replace(/\s+/g, " ").trim() : "", sketchInCard: !!(rs && rs.querySelector(".bp-sk")),
        side: SV ? { live: SV.live(), cap: cp ? cp.textContent.replace(/\s+/g, " ").trim() : "", body: (el.querySelector(".bp-svb") || { textContent: "" }).textContent.replace(/\s+/g, " ").trim().slice(0, 400), sketch: !!el.querySelector(".bp-svb .bp-sk") } : null }; };
    el.__bpSet = function (o) { o = o || {}; stop(); if (o.on != null) { S.on = !!o.on; if (S.on) startMa(); } if (o.ma != null) { S.ma = Math.max(0.1, Math.min(2, Math.round(+o.ma * 10) / 10)); S.maSet = 1; } if (o.tip) setTip(+o.tip[0], +o.tip[1]); else draw(); if (SV) SV.update(); return el.__bpState(); };
    var Q = new URLSearchParams(location.search); if (Q.get("bp") === "play") { if (USAH && USAH.toggle) USAH.toggle(); else play(); } if (Q.get("bpv")) setView(Q.get("bpv")); if (Q.get("bpt")) { var a = Q.get("bpt").split(",").map(Number); setTip(a[0], a[1]); if (a[2]) { S.on = true; S.ma = a[2]; draw(); } if (a[3]) inject(); }
  }
  function reg() { var X = window.NORA_BP || {}; Object.keys(X).forEach(function (id) { var p = X[id], b = DATA[id]; if (p._done) return; p._done = 1;
      if (!b) { DATA[id] = p; return; }
      Object.keys(p).forEach(function (k) { if (k === "_done") return; if (k === "r3" || k === "set") Object.keys(p[k]).forEach(function (sid) { b.shapes.forEach(function (q) { if (q.id === sid) { if (k === "r3") q.r3 = p[k][sid]; else Object.assign(q, p[k][sid]); } }); });
        else if (k === "stim" && p.stim && typeof p.stim === "object") { b.stim = b.stim || {}; Object.keys(p.stim).forEach(function (sid) { var hit = false; b.shapes.forEach(function (q) { if (q.id === sid) { q.stim = p.stim[sid]; hit = true; } }); if (!hit) b.stim[sid] = p.stim[sid]; }); }   /* v100: stim entries keyed by shape id go on the shapes; the rest is the block's own record */
        else b[k] = p[k]; }); }); }
  function boot() { stimCss(); reg(); [].forEach.call(document.querySelectorAll(".block-player[data-block]"), mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
