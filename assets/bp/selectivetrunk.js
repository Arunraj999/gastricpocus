/* NORA² selective trunk block (SeTB): three full blocks, one per trunk, linked by the Trunk switcher.
   setb_upper (superior trunk, C5–C6), setb_middle (middle trunk, C7), setb_lower (inferior trunk, C8–T1).
   Reference numbers are those on selective-trunk.html. Original schematic, not an ultrasound image and not to scale.
   Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). The 3D second screen for this block follows the sources cited and has not yet been reviewed. Each view shows one trunk only: no study has measured a single trunk injection on its own, so the skin, muscle and bone shown for one trunk follow the roots that form it (standard anatomy). The studies measured the complete block of all three trunks. The model colours whole bones and whole dermatomes: a pale one means part of it is covered, or it is covered in some patients only.";
  var ALTS = [["setb_upper", "Superior trunk (C5–C6)"], ["setb_middle", "Middle trunk (C7)"], ["setb_lower", "Inferior trunk (C8–T1)"]];
  /* muscle groups (BodyParts3D names, right side; anchored where a lower-limb muscle shares the name) */
  var ST_RE = "deltoid|supraspinatus|infraspinatus|teres minor|subscapularis|biceps brachii|\\bbrachialis|brachioradialis",
    MT_RE = "triceps brachii|anconeus|extensor carpi radialis|^extensor digitorum$|extensor digiti minimi|extensor indicis",
    IT_RE = "flexor carpi ulnaris|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis|pronator quadratus|abductor pollicis brevis|opponens pollicis|adductor pollicis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand";

  var base = {
    entry: [640, 60], ori: ["Medial", "Lateral"], no3d: 1,
    scanTitle: "Sonoanatomy of the three trunks above the first rib", varLabel: "Dorsal scapular artery",
    recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
    alts: ALTS, altLabel: "Trunk",
    fascia: [
      { id: "inv", n: "Investing layer of the deep cervical fascia", d: "M0 70C200 64 440 64 640 72", t: "The first layer under the subcutaneous tissue. Omohyoid lies beneath it." },
      { id: "pre", n: "Prevertebral layer of the deep cervical fascia", d: "M0 128C150 120 300 108 430 106C520 105 590 110 640 118", t: "The layer over the scalene muscles and the trunks. Beneath it the needle is in the compartment that holds all three trunks." }
    ],
    shapes: [
      { id: "omo", t: "muscle", n: "Omohyoid, inferior belly", l: "OH", k: "path", d: "M250 88C320 78 440 78 520 86C440 98 320 100 250 88Z", lx: 384, ly: 93, rec: "weak", x: "A thin strap muscle above the prevertebral fascia, superficial to the trunks." },
      { id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: "M40 164C80 148 150 150 178 178C192 208 188 250 166 272C128 288 72 274 54 242C38 212 30 182 40 164Z", lx: 110, ly: 216, rec: "weak", x: "Medial to the subclavian artery. The phrenic nerve runs on its surface. If the needle is here it has crossed the artery." },
      { id: "msm", t: "muscle", n: "Middle scalene", l: "MSM", k: "path", d: "M480 176C522 160 590 160 640 170V318C590 308 530 300 494 290C468 264 460 214 480 176Z", lx: 566, ly: 246, rec: "strong", x: "Lateral and deep to the trunks. The dorsal scapular and long thoracic nerves run through it, and one technique report found them often lying along the needle path.", c: 6 },
      { id: "sa", t: "artery", n: "Subclavian artery", l: "SA", k: "circle", cx: 232, cy: 236, r: 36, lx: 232, ly: 240, avoid: 1, rec: "strong", x: "Round and pulsatile, resting on the first rib. The trunks lie on its lateral side, the inferior trunk closest to it." },
      { id: "rib", t: "bone", n: "First rib", l: "1st RIB", k: "path", d: "M150 292C230 272 370 268 470 290V400H150Z", cortex: "M150 292C230 272 370 268 470 290", lx: 312, ly: 330, rec: "strong", x: "A bright line with a clean dark shadow beneath it. The artery and the inferior trunk rest on it, and it stands between the needle and the lung.", hit: ["On the first rib", "The tip is on bone. Withdraw a millimetre: the inferior trunk lies just above the rib."] },
      { id: "pleura", t: "bone", n: "Pleura", l: "PLEURA", k: "path", d: "M0 282C60 286 110 292 150 298V400H0ZM470 296C530 302 590 314 640 328V400H470Z", cortex: "M0 282C60 286 110 292 150 298M470 296C530 302 590 314 640 328", lx: 66, ly: 330, avoid: 1, rec: "strong", x: "A bright line beside the rib that slides with breathing, with lung beneath it. Keep the whole needle in view.", hit: ["Pleura", "Stop and withdraw. The tip has reached the pleura."], c: 6 },
      { id: "st", t: "nerve", n: "Superior trunk", l: "ST", k: "duo", a: [410, 144, 11.5], b: [434, 144, 11.5], sheath: [422, 144, 25, 14], cx: 422, cy: 144, lx: 422, ly: 148, rec: "strong", m: "Deltoid, the rotator cuff, biceps and brachialis (C5, C6)", s: "Shoulder abducts and the elbow flexes", mv: "sabd",
        x: "Formed by C5 and C6: the most superficial and lateral trunk. In the cohort study it received 7 of the 25 mL.", c: 3 },
      { id: "mt", t: "nerve", n: "Middle trunk", l: "MT", k: "duo", a: [362, 190, 12], b: [386, 190, 12], sheath: [374, 190, 25, 15], cx: 374, cy: 190, lx: 374, ly: 194, rec: "strong", m: "Triceps and the wrist and finger extensors (C7)", s: "Elbow and wrist extend", mv: "elbowext",
        x: "C7 continued as a trunk of its own, between the superior and inferior trunks. In the cohort study it received 8 mL.", c: 3 },
      { id: "it", t: "nerve", n: "Inferior trunk", l: "IT", k: "duo", a: [304, 240, 12.5], b: [330, 238, 12.5], sheath: [317, 239, 27, 16], cx: 317, cy: 239, lx: 317, ly: 243, rec: "strong", m: "The long finger flexors and the small muscles of the hand (C8, T1)", s: "Fingers flex", mv: "fingerflex",
        x: "Formed by C8 and T1: the deepest trunk, beside the subclavian artery and above the first rib. In the cohort study it received the largest share, 10 mL.", c: 3 },
      { id: "phr", t: "nerve", n: "Phrenic nerve", l: "Phr", k: "circle", cx: 112, cy: 146, r: 4, lx: 112, ly: 134, avoid: 1, wrong: 1, rec: "weak", m: "The diaphragm on that side", s: "Hiccup-like twitch of the diaphragm: the tip is far too medial", wn: "Withdraw to the lateral side of the artery.",
        x: "On the front of the anterior scalene, well medial to the needle. In cadavers, dye from a simulated block with 25 mL still stained it in 57% of injections.", c: 4 },
      { id: "dsn", t: "nerve", n: "Dorsal scapular nerve", l: "DSN", k: "circle", cx: 548, cy: 214, r: 5, lx: 574, ly: 212, wrong: 1, avoid: 1, bright: 1, rec: "weak", m: "Levator scapulae, rhomboid major and rhomboid minor", s: "The scapula lifts and draws towards the spine: the tip is in the middle scalene", wn: "Withdraw out of the middle scalene, towards the trunk you are aiming for.",
        x: "Runs through the middle scalene. One technique report found it often lay along the needle path.", c: 6 },
      { id: "ltn", t: "nerve", n: "Long thoracic nerve", l: "LTN", k: "circle", cx: 586, cy: 268, r: 5, lx: 612, ly: 270, wrong: 1, avoid: 1, bright: 1, rec: "weak", m: "Serratus anterior", s: "The chest wall twitches and the scapula is drawn forwards: the tip is in the middle scalene", wn: "Withdraw out of the middle scalene, towards the trunk you are aiming for.",
        x: "Runs along or within the middle scalene, often close to the dorsal scapular nerve.", c: 6 },
      { id: "dsa", t: "artery", n: "Dorsal scapular artery", l: "DSA", k: "circle", cx: 352, cy: 216, r: 6, lx: 330, ly: 212, avoid: 1, rec: "strong",
        x: "A branch of the subclavian artery. One technique report warned that it can run between the inferior and middle trunks, or between the middle and superior trunks, and can be punctured when the inferior trunk is targeted in the supraclavicular fossa. Colour Doppler shows it.", c: 6 }
    ],
    groove: "M196 104H560V300H196Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "The first layer."],
      tri: ["Posterior triangle, between the two fascial layers", "Fat and loose tissue under the investing layer, with omohyoid. An injection here does not reach the trunks."],
      groove: ["Beside the trunks, beneath the prevertebral fascia", "The compartment that holds the three trunks, lateral to the subclavian artery and above the first rib. Each trunk is approached and injected on its own."],
      deep: ["Outside the compartment that holds the trunks", "Withdraw and redirect towards the trunk you are aiming for."]
    },
    zoneNote: { omo: ["", "Too superficial: this muscle lies above the prevertebral fascia. "], asm: ["warn", "Too medial: you have crossed the artery, towards the phrenic nerve. Withdraw. "], msm: ["warn", "The tip is in the middle scalene, where the dorsal scapular and long thoracic nerves run. Withdraw towards the trunks. "] },
    wrongLab: "Not a trunk.", wrongNote: "Withdraw and redirect towards the trunk you are aiming for.",
    consensus: "No consensus list has been published for this block. These are the structures named in the published descriptions of the trunks at this level.",
    avoidNote: "Find and name these before the needle goes in. The pleura lies beside the first rib, the phrenic nerve is on the anterior scalene, and a branch of the subclavian artery can run between the trunks.",
    refs: { stim: 12, sens: 13, press: 14, cons: 6, where: 3, "var": 6, dog: 15, last: 16 }, varRef: 6,
    variants: [
      { n: "Between the middle and inferior trunks", t: "One reported course of the dorsal scapular artery, a branch of the subclavian artery: between the middle and inferior trunks, close to the path to the inferior trunk. Its course varies. Scan with colour Doppler before each pass." },
      { n: "Between the superior and middle trunks", t: "Another reported course: between the middle and superior trunks, close to the path to the middle trunk. Scan with colour Doppler before each pass.", set: { dsa: { cx: 402, cy: 166, lx: 380, ly: 160 } } }
    ],
    inj: {
      skin: "A skin wheal only. The trunks lie beneath two layers of fascia.",
      refuse: "At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.",
      tri: "The fluid spreads above the prevertebral fascia, around omohyoid. It does not reach the trunks.", triZ: ["omo"],
      z: { msm: ["The fluid swells inside the middle scalene, where the dorsal scapular and long thoracic nerves run. Withdraw towards the trunk.", 24, 14], asm: ["The fluid swells inside the anterior scalene, next to the phrenic nerve and on the wrong side of the artery. Withdraw.", 20, 15] },
      deep: "The fluid is outside the compartment that holds the trunks. Withdraw and redirect.",
      medial: [272, "The fluid is over the subclavian artery or medial to it. The trunks lie lateral to the artery."]
    },
    sv: { region: "Right arm", view: { body: "limb" } },
    r3: {
      st: { cap: "Shoulder abduction and elbow flexion", who: "Superior trunk (C5–C6) → deltoid, the rotator cuff, biceps and brachialis", re: ST_RE, move: "sabd", view: { move: 1, zoom: 0.72 },
        mus: ["Deltoid", "Supraspinatus", "Infraspinatus", "Teres minor", "Subscapularis", "Biceps brachii", "Brachialis", "Brachioradialis"],
        palsy: "Weak shoulder abduction and rotation, and weak elbow flexion; numb outer upper arm and forearm." },
      mt: { cap: "Elbow and wrist extension", who: "Middle trunk (C7) → triceps and the wrist and finger extensors", re: MT_RE, move: "elbowext", view: { move: 1, zoom: 0.8 },
        mus: ["Triceps brachii", "Anconeus", "Extensor carpi radialis longus and brevis", "Extensor digitorum"],
        palsy: "Weak elbow, wrist and finger extension; numb middle finger." },
      it: { cap: "Finger flexion", who: "Inferior trunk (C8–T1) → the long finger flexors and the small muscles of the hand", re: IT_RE, move: "fingerflex", view: { move: 1, zoom: 0.8 },
        mus: ["Flexor digitorum profundus", "Flexor digitorum superficialis", "Flexor pollicis longus", "Flexor carpi ulnaris", "Adductor pollicis", "Dorsal interossei", "Abductor digiti minimi"],
        palsy: "Weak grip and weak small muscles of the hand; numb little finger and inner forearm." },
      phr: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] }, mus: ["Diaphragm"], post: { dia: -14 },
        palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Breathless patients with poor lung reserve may not tolerate it." },
      dsn: { cap: "Elevation and retraction of the scapula", who: "Dorsal scapular nerve → levator scapulae and the rhomboids", re: "rhomboid|levator scapulae", scap: { t: [10, 5, 20], ry: -9 }, view: { body: "back", zoom: 0.62 },
        mus: ["Levator scapulae", "Rhomboid minor", "Rhomboid major"], post: { scap: { t: [-6, 4, -4], ry: 6, rz: 5 } },
        palsy: "Weak rhomboids and levator scapulae: the scapula sits lower and further from the spine." },
      ltn: { cap: "Protraction of the scapula", who: "Long thoracic nerve → serratus anterior", re: "serratus anterior", scap: { t: [-12, -16, 4], ry: 12 }, view: { hv: [-0.85, 0.25, -0.55, 3.8] },
        mus: ["Serratus anterior"], post: { scap: { t: [2, 8, 0], rz: 14, piv: "g" } },
        palsy: "Weak serratus anterior: the medial border of the scapula lifts off the chest wall (medial winging), most obvious when pushing against a wall." }
    }
  };

  var SPINE = ["C3–4", "Top of the shoulder and clavicle: supraclavicular nerves of the cervical plexus, not part of any trunk"],
    T2 = ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus"];
  var KEY = { c5: ["C5", "Elbow flexion", "Biceps, brachialis"], c6: ["C6", "Wrist extension", "Extensor carpi radialis longus and brevis (C6 and C7)"], c7: ["C7", "Elbow extension", "Triceps"],
    c8: ["C8", "Finger flexion", "Flexor digitorum profundus"], t1: ["T1", "Little finger abduction", "Abductor digiti minimi"] };
  var k = function (key, v) { return KEY[key].concat([v]); };
  /* bones of the hand on the ulnar side, for the inferior trunk */
  var ulnHand = { "right ulna": "part", "right triquetral": "part", "right pisiform": "part", "right hamate": "part", "right fourth metacarpal bone": "part", "right fifth metacarpal bone": "part" };
  ["ring finger", "little finger"].forEach(function (f) { ["proximal", "middle", "distal"].forEach(function (p) { ulnHand[p + " phalanx of right " + f] = "part"; }); });

  var T = {
    setb_upper: { nerve: "st", trunk: "superior trunk", title: "Selective trunk block: superior trunk (C5–C6)", target: [471, 140], vol: 7,
      la: { "in": [446, 142, 40, 22] },
      targetNote: "This is the target for the superior trunk: beside its lateral border, beneath the prevertebral fascia.",
      good: "The fluid surrounds the superior trunk.",
      tail: "In the cohort study this trunk received 7 mL, the middle trunk 8 mL and the inferior trunk 10 mL: 25 mL in all.",
      twitch: "The tip nears the lateral border of the superior trunk. Deltoid and biceps twitch: the shoulder abducts and the elbow flexes.",
      next: "That is one trunk of three. Switch to the middle trunk with Trunk, above the image.",
      derm: { C3: "no", C4: "no", C5: "yes", C6: "yes", C7: "no", C8: "no", T1: "no", T2: "no" },
      dermL: [SPINE.concat("no"), ["C5", "Outer upper arm", "yes"], ["C6", "Outer forearm and thumb", "yes"], ["C7", "Middle finger: middle trunk", "no"], ["C8", "Little finger and inner hand: inferior trunk", "no"], ["T1", "Inner forearm: inferior trunk", "no"], T2.concat("no")],
      myo: [["C5", "Shoulder abduction", "Deltoid, through the axillary nerve", "yes"], ["C5–6", "Shoulder external rotation", "Infraspinatus, through the suprascapular nerve", "yes"], k("c5", "yes"), k("c6", "part"), k("c7", "no"), k("c8", "no"), k("t1", "no")],
      myoNote: "The 3D view tints muscles whose main root is C5 or C6. The suprascapular nerve leaves this trunk near this level: in cadavers it was stained after every simulated block of all three trunks, and in patients its muscles were fully blocked in a median of 5 minutes.",
      osteo: [["Scapula and shoulder joint: suprascapular and axillary nerves", "yes", null], ["Humerus, proximal and shaft", "yes", null], ["Radius, ulna and hand", "no", null]],
      bones: { "right scapula": "yes", "right humerus": "yes" },
      cites: { derm: [3, 4], myo: [3, 4], osteo: [3] } },
    setb_middle: { nerve: "mt", trunk: "middle trunk", title: "Selective trunk block: middle trunk (C7)", target: [423, 194], vol: 8,
      la: { "in": [398, 194, 42, 22] },
      targetNote: "This is the target for the middle trunk: beside its lateral side, beneath the superior trunk.",
      good: "The fluid surrounds the middle trunk.",
      tail: "In the cohort study this trunk received 8 mL, after 7 mL to the superior trunk and with 10 mL to the inferior trunk: 25 mL in all.",
      twitch: "The tip nears the lateral side of the middle trunk. Triceps and the wrist extensors twitch: the elbow and wrist extend.",
      pass: " On the way the needle passes beneath the superior trunk, so the shoulder may twitch first. Keep going.",
      next: "That is the second trunk. Switch to the inferior trunk with Trunk, above the image.",
      derm: { C3: "no", C4: "no", C5: "no", C6: "no", C7: "yes", C8: "no", T1: "no", T2: "no" },
      dermL: [SPINE.concat("no"), ["C5", "Outer upper arm: superior trunk", "no"], ["C6", "Outer forearm and thumb: superior trunk", "no"], ["C7", "Middle finger", "yes"], ["C8", "Little finger and inner hand: inferior trunk", "no"], ["T1", "Inner forearm: inferior trunk", "no"], T2.concat("no")],
      myo: [k("c5", "no"), k("c6", "part"), k("c7", "yes"), ["C7", "Finger extension", "Extensor digitorum (C7 and C8)", "part"], k("c8", "no"), k("t1", "no")],
      myoNote: "The 3D view tints muscles whose main root is C7. Most muscles share roots, so a muscle supplied mainly by C7 keeps some strength from its other roots.",
      osteo: [["Humerus", "part", null], ["Radius and ulna", "part", null], ["Scapula and shoulder joint", "no", null]],
      bones: { "right humerus": "part", "right radius": "part", "right ulna": "part" },
      cites: { derm: [3, 4], myo: [3], osteo: [3] } },
    setb_lower: { nerve: "it", trunk: "inferior trunk", title: "Selective trunk block: inferior trunk (C8–T1)", target: [368, 243], vol: 10,
      la: { "in": [342, 244, 44, 22] },
      targetNote: "This is the target for the inferior trunk: beside its lateral side, above the first rib and lateral to the subclavian artery.",
      good: "The fluid surrounds the inferior trunk, above the first rib.",
      tail: "In the cohort study this trunk received the largest share, 10 mL, with 7 mL to the superior and 8 mL to the middle trunk: 25 mL in all.",
      twitch: "The tip nears the lateral side of the inferior trunk. The long finger flexors twitch: the fingers flex.",
      pass: " On the way the needle passes beneath the superior and middle trunks, so the first twitch may come from one of them. Keep going.",
      next: "That completes the three trunks. All three together are needed for a whole-limb block: open What the block covers, below.",
      derm: { C3: "no", C4: "no", C5: "no", C6: "no", C7: "no", C8: "yes", T1: "yes", T2: "no" },
      dermL: [SPINE.concat("no"), ["C5", "Outer upper arm: superior trunk", "no"], ["C6", "Outer forearm and thumb: superior trunk", "no"], ["C7", "Middle finger: middle trunk", "no"], ["C8", "Little finger and inner hand", "yes"], ["T1", "Inner forearm", "yes"], T2.concat("no")],
      myo: [k("c5", "no"), k("c6", "no"), k("c7", "no"), k("c8", "yes"), k("t1", "yes"), ["C8–T1", "Thumb adduction", "Adductor pollicis", "yes"]],
      myoNote: "The 3D view tints muscles whose main root is C8 or T1: the long finger flexors and the small muscles of the hand.",
      osteo: [["Ulna and the ulnar side of the hand", "part", null], ["Scapula and shoulder joint", "no", null]],
      bones: ulnHand,
      cites: { derm: [3, 4], myo: [3], osteo: [3] } }
  };

  var X = window.NORA_BP = window.NORA_BP || {};
  Object.keys(T).forEach(function (id) {
    var o = T[id], b = JSON.parse(JSON.stringify(base));
    b.title = o.title; b.target = o.target; b.la = o.la; b.targetNote = o.targetNote;
    b.shapes.forEach(function (s) { if (s.id === o.nerve) s.target = 1; s.r3 = base.r3[s.id]; });
    delete b.r3;
    b.inj.far = [34, "The fluid is among the trunks but away from the " + o.trunk + ". It may reach a neighbouring trunk instead. If that was the trunk you meant, switch with Trunk, above the image."];
    b.inj.good = { "in": o.good }; b.inj.tail = o.tail;
    b.sv.level = ["One trunk of three", "Each trunk is found and injected on its own. This view is the " + o.trunk + "; switch with Trunk, above the image.", 3];
    b.cover = { derm: o.derm, dermL: o.dermL, myo: o.myo, myoTitle: "Myotomes: the " + o.trunk + " alone", myoNote: o.myoNote, osteo: o.osteo, bones: o.bones,
      view: { body: "limb" }, peel: { c: [-150, -60, 1250], r: 760 },
      level: ["One trunk of three", "This shows the " + o.trunk + " alone. Injected together, the three trunks gave surgical anaesthesia of the whole limb, from the shoulder to the hand, except the inner upper arm and axilla (T2).", 3],
      cites: o.cites, note: NOTE };
    b.steps = [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, and appears in the subcutaneous tissue." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+3", pre: "Fat of the posterior triangle, then the ", fas: "pre", hold: 3000 },
      { to: "pre+16", say: "Beneath the fascia, in the compartment that holds the trunks. The stimulator goes on at 1.0 mA." + (o.pass || ""), on: 1, ma: 1, hold: 2800 },
      { to: "L-2", say: o.twitch, hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the trunk.", ma: 0.2, hold: 2800 },
      { say: "Inject " + o.vol + " mL against low pressure, aspirating as you go, and watch the fluid surround the trunk.", inject: 1, vol: o.vol, hold: 3800 },
      { say: o.next + " The cohort study gave 7, 8 and 10 mL to the superior, middle and inferior trunks.", flash: 1, hold: 5600 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ];
    X[id] = b;
  });
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registries setb_upper, setb_middle and setb_lower share one
   scene (st, mt, it, phr, dsn, ltn); each gets its own stim object keyed by shape id, with the block-level fields beside them, and the trunk
   being blocked is the one marked acceptable; mount() moves the per-nerve records onto the shapes (stim-format.md section 4).
   Reference numbers (ref:N) are those on selective-trunk.html: 1 Karmakar 2020, 6 Shabani 2025, 12 Bigeleisen 2009, 13 Perlas 2006.
   The page says none of the selective trunk block sources describes the twitch sought at each trunk and the single-entry paper does not mention
   a stimulator (ref 6): the responses below are the standard motor supply of each trunk, with the general statements of Neal 2009 and the
   supraclavicular stimulator trial of Franco 2004, given in full. Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.setb_upper) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var FRANCO = { short: "Franco 2004", cite: "Franco CD, Domashevich V, Voronov G, Rafizad AB, Jelev TJ. The supraclavicular block with a nerve stimulator: to decrease or not to decrease, that is the question. Anesth Analg 2004; 98: 1167-71.", url: "https://doi.org/10.1213/01.ANE.0000105868.84160.09" };
  var SILV = { short: "Silverstein 2000", cite: "Silverstein WB, Saiyed MU, Brown AR. Interscalene block with a nerve stimulator: a deltoid motor response is a satisfactory endpoint for successful block. Reg Anesth Pain Med 2000; 25: 356-9.", url: "https://doi.org/10.1053/rapm.2000.7597" };
  var HANSON = { short: "Hanson and Auyong 2013", cite: "Hanson NA, Auyong DB. Systematic ultrasound identification of the dorsal scapular and long thoracic nerves during interscalene block. Reg Anesth Pain Med 2013; 38: 54-7.", url: "https://doi.org/10.1097/AAP.0b013e31826f0a63" };
  var NB = { short: "nerveblocks.co.uk (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: interscalene block (nerveblocks.co.uk redirects to this page; dated 2009). Start at 1 mA, 2 Hz; accept a threshold of 0.3 to 0.5 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/interscalene%20block.htm" };
  var NYS = { short: "NYSORA (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique (serratus anterior for the long thoracic nerve). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No source gives a current for this block; the trunk thresholds were measured during supraclavicular block (ref 12).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  var NOTE = "No source read describes the twitch sought at each trunk for this block, and the single-entry technique paper does not mention a stimulator (ref 6). The responses are the standard motor supply of each trunk: a deltoid response marks the superior trunk and hand contraction the middle trunk (Neal 2009); a clear finger twitch was the end point of a supraclavicular stimulator trial (Franco 2004); no source names a response for the inferior trunk. Each trunk has its own injection in this block (ref 1): a twitch from another trunk is not the end point for the one being blocked. The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz (start currents in the sources range from 0.5 to 1 mA). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 12); no twitch does not prove distance (ref 13).";
  var SRC = ["ref:1", "ref:6", "ref:12", "ref:13", NEAL, FRANCO, NB];
  function trunk(which) {
    var ST = { movement: "Shoulder abduction and elbow flexion", muscles: "deltoid, the rotator cuff, biceps, brachialis", nerve: "superior trunk: axillary, suprascapular and musculocutaneous nerves", roots: "C5, C6", move: "sabd", sketch: "sabd", note: "A deltoid response marks the superior trunk (Neal 2009) and is a satisfactory end point at the interscalene level (Silverstein 2000)." };
    var MT = { movement: "Elbow and wrist extension", muscles: "triceps, extensor carpi radialis longus and brevis, extensor digitorum", nerve: "middle trunk: radial nerve", roots: "C7 (C6, C8)", move: "elbowext", sketch: "elbowext", note: "A triceps response means C7 or the middle trunk; hand contraction from the middle trunk went with higher success for hand surgery at supraclavicular block (Neal 2009)." };
    var IT = { movement: "Finger flexion, with the small muscles of the hand", muscles: "flexor digitorum profundus and superficialis, the interossei and hypothenar muscles", nerve: "inferior trunk: median and ulnar nerves", roots: "C8, T1", move: "fingerflex", sketch: "fingerflex", note: "No source read names a response for the inferior trunk: finger flexion follows from the muscles its fibres supply (standard anatomy); a clear finger twitch was the end point of a supraclavicular stimulator trial (Franco 2004)." };
    function mark(r, ok, act) { r.acceptable = ok; if (!ok) r.action = act; return r; }
    var up = which === "st", mid = which === "mt", low = which === "it";
    return {
      start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2, note: NOTE, sources: SRC,
      st: rec([mark(ST, up, "this is the superior trunk, not the " + (mid ? "middle" : "inferior") + " trunk you are blocking: redirect caudally, or give it its own injection in its turn")], [NEAL, SILV, FRANCO, ROOTS]),
      mt: rec([mark(MT, mid, "this is the middle trunk, not the " + (up ? "superior" : "inferior") + " trunk you are blocking: redirect " + (up ? "cranially" : "caudally") + ", or give it its own injection in its turn")], [NEAL, FRANCO, ROOTS]),
      it: rec([mark(IT, low, "this is the inferior trunk, not the " + (up ? "superior" : "middle") + " trunk you are blocking: redirect cranially, or give it its own injection in its turn")], [FRANCO, NEAL, ROOTS]),
      phr: rec([{ movement: "Diaphragm contraction: a hiccup-like twitch", muscles: "diaphragm", nerve: "phrenic nerve", roots: "C3, C4, C5", acceptable: false, sketch: "dia",
        action: "withdraw to the lateral side of the artery: the tip is far too medial, on the anterior scalene",
        note: "The phrenic nerve is being stimulated on the anterior scalene (Neal 2009). No source names this as a response to reject for this block: the position follows from the anatomy." }], [NEAL, ROOTS]),
      dsn: rec([{ movement: "Scapular elevation and retraction", muscles: "levator scapulae, rhomboid major and minor", nerve: "dorsal scapular nerve", roots: "C5 (C4)", acceptable: false, sketch: "scapelev",
        action: "withdraw out of the middle scalene, towards the trunk you are aiming for",
        note: "This nerve was located in or on the middle scalene at the interscalene level, 77% of them by stimulation (Hanson and Auyong 2013); too posterior (Neal 2009). The movement wording is the player's: the cited abstract names the nerve, not the movement." }], [HANSON, NEAL, ROOTS]),
      ltn: rec([{ movement: "Scapular protraction: the chest wall twitches", muscles: "serratus anterior", nerve: "long thoracic nerve", roots: "C5, C6, C7", acceptable: false, sketch: "scappro",
        action: "withdraw out of the middle scalene, towards the trunk you are aiming for",
        note: "Sources differ: the cited study found this nerve by stimulation in 23% of the nerves in the middle scalene (Hanson and Auyong 2013) but its abstract names neither the muscle nor the movement; a secondary source (NYSORA) names serratus anterior. Kept pending Dr Mohanraj's decision." }], [HANSON, NYS, ROOTS])
    };
  }
  P.setb_upper.stim = trunk("st");
  if (P.setb_middle) P.setb_middle.stim = trunk("mt");
  if (P.setb_lower) P.setb_lower.stim = trunk("it");
})();
