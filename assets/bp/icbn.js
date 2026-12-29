/* NORA² intercostobrachial and medial cutaneous nerve blocks: two block ids linked by alts ("Nerve").
   icbn    distal ultrasound-guided intercostobrachial nerve (ICBN) block on the conjoint tendon, about 3 cm caudal to the
           axillary artery (Samerchua 2020 distal approach; Chen 2026), with the medial cutaneous nerve of the arm (MBCN) in view
   mcnarm  medial cutaneous nerve of the forearm (MACN) beside the basilic vein in the upper arm (Thallaj 2011)
   New block ids, registered whole by reg() in blockplayer.js. Reference numbers are those on intercostobrachial.html.
   Draft awaiting review.
   Scale: icbn mm 0.1 (64 × 35 mm), so that the artery and the ICBN, 27–35 mm apart in volunteers (Varela 2019), share the
   frame and the ICBN lies at its measured depth of about 9 mm (Thallaj 2015). mcnarm mm 0.08 (51 × 28 mm).
   Positions of the vessels, the plexus nerves and the muscles are schematic. Original schematics, not ultrasound images. */
(function () {
  var BP = window.NORA_BP = window.NORA_BP || {};
  var ALTS = [["icbn", "Intercostobrachial (axilla)"], ["mcnarm", "Medial cutaneous nerve of the forearm (upper arm)"]];
  var NOTE = "Draft awaiting review.";
  var SENS = "No motor response: a sensory nerve";
  var PRESS = "No study has measured injection pressure at these small cutaneous nerves. The nearest evidence is from brachial plexus roots: in patients, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No study has measured injection pressure at these cutaneous nerves. At brachial plexus roots in patients, needle contact raised opening injection pressure to 15 psi or more in 35 of 36 injections; 1 mm away it was usually below 15 psi. Withdraw slightly before injecting.";
  var STIM = "These nerves are sensory: there is no twitch to seek, and the published techniques use ultrasound alone.";
  var RECLAB = { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] };
  var CONS = "No consensus list of structures exists for these blocks. These are the structures named in the published techniques.";
  var REFS = { press: 25, dog: 26, last: 27 };
  function refs(o) { var r = { press: REFS.press, dog: REFS.dog, last: REFS.last }; for (var k in o) r[k] = o[k]; return r; }

  /* ---------- icbn: axilla, transverse to the arm, about 3 cm caudal to the axillary artery. y = 46 + 10 × depth in mm ---------- */
  BP.icbn = {
    title: "Intercostobrachial nerve block, distal approach: axilla, on the conjoint tendon",
    alts: ALTS, altLabel: "Nerve",
    entry: [640, 52], target: [418, 153], mm: 0.1, ori: ["Cephalad: axillary artery", "Caudad"],
    scanTitle: "Sonoanatomy of the axilla, caudal to the axillary artery",
    recLab: RECLAB, noStim: 1, no3d: 1, stimNote: STIM, pressNote: PRESS,
    dopNote: "Scan the path with colour Doppler before the needle goes in: the axillary vein is compressible and may be more than one vessel.",
    fascia: [
      { id: "inv", n: "Skin (dermis)", d: "M0 64C200 63 440 63 640 64", t: "The skin of the axilla. The needle gives once it is through." },
      { id: "pre", n: "Axillary fascia", d: "M0 112C160 110 320 107 480 105C560 104 600 104 640 104", t: "The deep fascia of the axilla. In cadavers, the intercostobrachial nerve was found in the space beneath it." }
    ],
    shapes: [
      { id: "aa", t: "artery", n: "Axillary artery", l: "AA", k: "circle", cx: 104, cy: 196, r: 28, lx: 104, ly: 200, avoid: 1, rec: "strong", c: 11,
        x: "The landmark of the technique: the target lies about 3 cm caudal to its centre. The median, ulnar and radial nerves and the medial cutaneous nerve of the forearm lie around it: keep the needle caudal to the vessels." },
      { id: "av", t: "vein", n: "Axillary vein", l: "AV", k: "ellipse", cx: 182, cy: 206, rx: 30, ry: 13, lx: 182, ly: 210, avoid: 1, rec: "weak", c: 18,
        x: "Thin-walled and compressible under the probe. The medial cutaneous nerve of the arm runs close to it in the axilla." },
      { id: "mn", t: "nerve", n: "Median nerve", l: "MN", k: "circle", cx: 72, cy: 160, r: 14, lx: 66, ly: 140, avoid: 1, wrong: 1, bright: 1, rec: "weak",
        m: "Most of the forearm flexors and most of the thenar muscles", s: "Wrist and finger flexion", wn: "The tip is among the nerves round the axillary artery. Withdraw and stay caudal to the vessels.", x: "Lies beside the axillary artery. It is not a target of this block. Position and size illustrative.",
        r3: { cap: "Wrist and finger flexion", who: "Median nerve \u2192 flexors of the wrist and fingers", re: "flexor carpi radialis|flexor digitorum superficialis|pronator teres|palmaris longus", view: { body: "arm" }, mus: ["Flexor carpi radialis", "Flexor digitorum superficialis", "Pronator teres"],
          palsy: "Weak wrist and finger flexion and a weak thumb." } },
      { id: "un", t: "nerve", n: "Ulnar nerve", l: "UN", k: "circle", cx: 134, cy: 158, r: 13, lx: 138, ly: 139, avoid: 1, wrong: 1, bright: 1, rec: "weak",
        m: "Flexor carpi ulnaris, the inner half of flexor digitorum profundus and most of the small muscles of the hand", s: "The wrist bends to the ulnar side, the ring and little fingers bend and the thumb draws in", wn: "The tip is among the nerves round the axillary artery. Withdraw and stay caudal to the vessels.", x: "Lies beside the axillary artery. It is not a target of this block. Position and size illustrative.",
        r3: { cap: "Wrist bends to the ulnar side; ring and little fingers bend", who: "Ulnar nerve \u2192 flexor carpi ulnaris and the small muscles of the hand", re: "flexor carpi ulnaris|interossei of hand|adductor pollicis", view: { body: "arm" }, mus: ["Flexor carpi ulnaris", "Interossei"],
          palsy: "Weak small muscles of the hand." } },
      { id: "rn", t: "nerve", n: "Radial nerve", l: "RN", k: "circle", cx: 140, cy: 212, r: 9, lx: 140, ly: 240, avoid: 1, wrong: 1, bright: 1, rec: "weak",
        m: "Triceps and the wrist and finger extensors", s: "Elbow, wrist and finger extension", wn: "The tip is among the nerves round the axillary artery. Withdraw and stay caudal to the vessels.", x: "Lies beside the axillary artery. It is not a target of this block. Position and size illustrative.",
        r3: { cap: "Elbow, wrist and finger extension", who: "Radial nerve \u2192 triceps and the extensors", re: "triceps brachii|extensor carpi radialis|^extensor digitorum$", view: { body: "arm" }, mus: ["Triceps brachii", "Extensor carpi radialis longus and brevis", "Extensor digitorum"],
          palsy: "Weak wrist and finger extension: wrist drop." } },
      { id: "macn", t: "nerve", n: "Medial cutaneous nerve of the forearm", l: "MACN", k: "circle", cx: 160, cy: 180, r: 5, lx: 172, ly: 166, avoid: 1, bright: 1, rec: "weak", c: 18,
        m: "The skin of the inner forearm", s: "No twitch: a sensory nerve", x: "From the medial cord (C8, T1), beside the vessels at this level. Position illustrative.",
        r3: { cap: SENS, who: "Medial cutaneous nerve of the forearm \u2192 skin of the inner forearm", re: "^nomuscle$", view: { body: "arm" }, mus: [],
          palsy: "numbness of the inner forearm." } },
      { id: "mbcn", t: "nerve", n: "Medial cutaneous nerve of the arm", l: "MBCN", k: "circle", cx: 232, cy: 90, r: 7, lx: 232, ly: 76, bright: 1, rec: "weak", c: 18,
        m: "The skin of the lower third of the inner arm, over the medial epicondyle and the olecranon", s: "No twitch: a sensory nerve",
        x: "From the medial cord (C8, T1). One ultrasound review places it in the subcutaneous layer, medial to the axillary neurovascular bundle; it pierces the brachial fascia lower down the arm. It was identified in all volunteers with high-resolution ultrasound.",
        r3: { cap: SENS, who: "Medial cutaneous nerve of the arm → skin of the inner arm", re: "^nomuscle$", view: { body: "arm" }, mus: [],
          palsy: "numbness of the inner arm towards the elbow; injury after brachioplasty has caused severe pain." } },
      { id: "icbn", t: "nerve", n: "Intercostobrachial nerve", l: "ICBN", k: "circle", cx: 404, cy: 136, r: 11, lx: 404, ly: 120, bright: 1, target: 1, rec: "strong", c: 9,
        m: "The skin of the axilla and the inner upper arm", s: "No twitch: a sensory nerve",
        x: "A hyperechoic oval, 2.3 mm across and about 9 mm deep in volunteers. Its branches lay 35 ± 6 mm (men) and 27 ± 5 mm (women) from the axillary artery, related to the muscle–tendon junction of latissimus dorsi.",
        r3: { cap: SENS, who: "Intercostobrachial nerve (T2) → skin of the axilla and inner arm", re: "^nomuscle$", view: { body: "arm" }, mus: [],
          palsy: "numbness of the axilla and inner upper arm." } },
      { id: "ctd", t: "muscle", n: "Latissimus dorsi and teres major (conjoint tendon)", l: "LD / TM", k: "path", d: "M-8 230C60 228 140 226 210 220C280 210 340 176 420 162C500 152 580 150 648 150V408H-8Z", lx: 470, ly: 250, rec: "strong", c: 11,
        x: "The bright conjoint tendon and the muscle bellies of latissimus dorsi and teres major. The target is on its anterior surface. It is the floor of the plane: an injection inside it stays in the muscle." }
    ],
    groove: "M0 100H640V152C580 150 500 152 420 162C340 176 280 210 210 220C140 226 60 228 0 230Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the caudal end of the probe."],
      subcut: ["Skin", "The outer layer."],
      tri: ["Subcutaneous fat, above the axillary fascia", "The medial cutaneous nerve of the arm may lie in this layer. In this model the intercostobrachial nerve lies deeper, under the fascia, as in a cadaver study; an ultrasound review describes it in the subcutaneous layer over teres major and latissimus dorsi."],
      groove: ["Beneath the axillary fascia, on the conjoint tendon", "The plane of the distal intercostobrachial block: fat between the axillary fascia and the conjoint tendon of latissimus dorsi and teres major."],
      deep: ["Deep tissue", "Too deep. Withdraw to the surface of the conjoint tendon."]
    },
    zoneNote: { ctd: ["warn", "The tip is in the conjoint tendon or muscle. Withdraw to its surface. "] },
    wrongNote: "Withdraw and redirect.",
    targetNote: "This is the target: on the anterior surface of the conjoint tendon, beside the intercostobrachial nerve.",
    la: { "in": [418, 150, 70, 12] },
    consensus: CONS,
    refs: refs({ cons: 3, where: 11 }),
    avoidNote: "Before the needle goes in, find and name these. The axillary artery and vein lie at the cephalad end of the view, with the terminal nerves of the plexus around the artery.",
    inj: {
      refuse: REFUSE,
      skin: "A skin wheal only. The nerve lies under the axillary fascia.",
      tri: "The fluid spreads in the subcutaneous fat, above the axillary fascia. It may reach the medial cutaneous nerve of the arm. In this model the intercostobrachial nerve lies deeper, under the fascia.", triZ: [],
      z: { ctd: ["The fluid swells inside the muscle. Withdraw to the surface of the conjoint tendon.", 22, 10] },
      deep: "Too deep. Withdraw to the surface of the conjoint tendon.",
      medial: [290, "The fluid is close to the axillary vessels and the plexus. Withdraw and aim about 3 cm caudal to the artery."],
      far: [130, "The fluid is in the right plane but well away from the nerve. Redirect towards the intercostobrachial nerve, on the conjoint tendon."],
      good: { "in": "The fluid opens the plane beneath the axillary fascia, on the conjoint tendon, and surrounds the intercostobrachial nerve." },
      tail: "In a dose-finding study at this site, the estimated volume effective in 95% of patients was 3.94 mL of ropivacaine 0.5%."
    },
    steps: [
      { to: 14, say: "In this model the needle enters in plane from the caudal end of the probe, about 3 cm caudal to the axillary artery." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "pre+3", pre: "Through the subcutaneous fat, then the ", fas: "pre", hold: 3000 },
      { to: "L", say: "The tip lies on the anterior surface of the conjoint tendon, beside the intercostobrachial nerve.", hold: 3000 },
      { say: "Inject 5 mL. The plane opens along the tendon and surrounds the nerve.", inject: 1, vol: 5, hold: 4400 },
      { say: "In a trial of 60 patients, this distal approach missed the axilla in a quarter of blocks. The proximal approach, beside serratus anterior at the second rib, reached it in 96.7%.", hold: 5200 },
      { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right axilla and inner upper arm", view: { body: "arm" }, blockView: { body: "arm" },
      level: ["Not part of the brachial plexus", "The intercostobrachial nerve arises from the second intercostal nerve, so a brachial plexus block does not reach it. It is a skin nerve: no muscle is involved.", 3] },
    cover: {
      nerves: { "Intercostobrachial nerve (T2)": "yes", "Medial cutaneous nerve of arm": "part" }, skinTitle: "Cutaneous nerves",
      dermL: [["ICBN", "Axilla and the inner upper arm", "yes"], ["MBCN", "Lower inner arm, towards the elbow: in the same plane in some descriptions, blocked separately in others", "part"],
        ["MACN", "Inner forearm: medial cutaneous nerve of the forearm, a separate block", "no"], ["C5–T1", "The rest of the arm: brachial plexus", "no"]],
      groups: [],
      myoTitle: "Motor block: none",
      myo: [["ICBN", "None", "A cutaneous nerve: it supplies no muscle", "no"], ["Plexus", "Arm and hand movement", "Not affected by this block", "no"]],
      myoNote: "No muscle is tinted: the intercostobrachial nerve and the medial cutaneous nerve of the arm are skin nerves.",
      osteo: [["No bone or joint: a skin block", "no"]],
      bones: {},
      view: { body: "limb" }, peel: { c: [-180, -40, 1180], r: 300 },
      level: ["The second intercostal nerve", "All intercostobrachial nerves in one cadaver study arose from the second intercostal nerve; 34.6% also received fibres from the first or third.", 3],
      cites: { derm: [9, 18, 4, 5] }, note: NOTE }
  };

  /* ---------- mcnarm: upper arm, medial side, transverse. y = 46 + 12.5 × depth in mm ---------- */
  var MED = { cap: "Median nerve: wrist and finger flexion, thumb opposition", who: "Median nerve → forearm flexors and thenar muscles", re: "pronator teres|flexor carpi radialis|palmaris longus|flexor digitorum superficialis|flexor pollicis longus|abductor pollicis brevis|opponens pollicis",
    view: { body: "forearm" }, mus: ["Pronator teres", "Flexor carpi radialis", "Flexor digitorum superficialis", "Flexor pollicis longus", "Abductor pollicis brevis", "Opponens pollicis"],
    palsy: "weak wrist and finger flexion and thumb opposition, with numbness of the radial palm and fingers." };
  var ULN = { cap: "Ulnar nerve: finger spreading and grip", who: "Ulnar nerve → flexor carpi ulnaris and the small muscles of the hand", re: "flexor carpi ulnaris|abductor digiti minimi|interossei|adductor pollicis",
    view: { body: "hand" }, mus: ["Flexor carpi ulnaris", "Abductor digiti minimi", "Dorsal interossei", "Palmar interossei", "Adductor pollicis"],
    palsy: "weak grip and finger spreading, with numbness of the little finger and the ulnar side of the hand." };
  BP.mcnarm = {
    title: "Medial cutaneous nerve of the forearm: upper arm, beside the basilic vein",
    alts: ALTS, altLabel: "Nerve",
    entry: [640, 54], target: [370, 156], mm: 0.08, ori: ["Anterior: biceps", "Posterior: triceps"],
    scanTitle: "Sonoanatomy of the inner upper arm",
    recLab: RECLAB, noStim: 1, no3d: 1, stimNote: STIM, pressNote: PRESS,
    dopNote: "Find the basilic vein with light probe pressure and colour Doppler: the nerve lies beside it. The brachial artery lies deeper.",
    fascia: [
      { id: "inv", n: "Skin (dermis)", d: "M0 66C200 65 440 65 640 66", t: "The skin of the inner arm." },
      { id: "pre", n: "Brachial fascia", d: "M0 124C160 122 320 120 480 121C560 122 600 123 640 124", t: "The deep fascia of the arm. In the upper arm the basilic vein and the medial cutaneous nerve of the forearm lie beneath it; the nerve pierces it lower down." }
    ],
    shapes: [
      { id: "bic", t: "muscle", n: "Biceps brachii", l: "BICEPS", k: "path", d: "M-8 128C80 126 180 126 236 134C262 150 270 190 262 240C250 300 200 340 120 360C60 372 20 380 -8 384Z", lx: 110, ly: 230, rec: "weak", c: 18,
        x: "The anterior muscle of the arm. The medial cutaneous nerve of the forearm runs on the ulnar side of the brachial artery, under the brachial fascia over biceps." },
      { id: "tric", t: "muscle", n: "Triceps brachii", l: "TRICEPS", k: "path", d: "M648 128C560 126 470 128 420 140C392 160 384 210 392 260C404 320 470 370 560 390L648 400Z", lx: 540, ly: 260, rec: "weak", c: 18,
        x: "The posterior muscle. The basilic vein and the nerve lie in the groove between it and the anterior muscles." },
      { id: "bv", t: "vein", n: "Basilic vein", l: "BV", k: "ellipse", cx: 318, cy: 150, rx: 26, ry: 15, lx: 318, ly: 154, avoid: 1, rec: "strong", c: 19,
        x: "The landmark: the nerve lies closely beside it. Compressible under the probe; lighten the pressure to see it." },
      { id: "macn", t: "nerve", n: "Medial cutaneous nerve of the forearm", l: "MACN", k: "circle", cx: 354, cy: 150, r: 7, lx: 362, ly: 136, bright: 1, target: 1, rec: "strong", c: 19,
        m: "The skin of the inner (ulnar) side of the forearm", s: "No twitch: a sensory nerve",
        x: "From the medial cord (C8, T1). In 20 volunteers it was seen beside the basilic vein at the upper arm every time.",
        r3: { cap: SENS, who: "Medial cutaneous nerve of the forearm → skin of the inner forearm", re: "^nomuscle$", view: { body: "forearm" }, mus: [],
          palsy: "numbness of the inner forearm. Isolated injury after axillary plexus block has been reported." } },
      { id: "ba", t: "artery", n: "Brachial artery", l: "BA", k: "circle", cx: 290, cy: 236, r: 18, lx: 290, ly: 240, avoid: 1, rec: "weak", c: 18,
        x: "Deeper than the vein, with the median nerve beside it. Keep the needle superficial to it." },
      { id: "mn", t: "nerve", n: "Median nerve", l: "MN", k: "circle", cx: 252, cy: 210, r: 12, lx: 236, ly: 196, avoid: 1, c: 20,
        m: "Forearm flexors and the thenar muscles, and the skin of the radial palm and fingers", s: "Wrist and finger flexion",
        x: "Runs with the brachial artery in the arm. Not the target of this block.", r3: MED },
      { id: "un", t: "nerve", n: "Ulnar nerve", l: "UN", k: "circle", cx: 392, cy: 214, r: 11, lx: 372, ly: 222, avoid: 1, c: 20,
        m: "Flexor carpi ulnaris and the small muscles of the hand, and the skin of the little finger", s: "Finger spreading and grip",
        x: "Posterior to the artery, near triceps. Not the target of this block.", r3: ULN },
      { id: "hum", t: "bone", n: "Humerus", l: "HUMERUS", k: "path", d: "M196 408C206 344 256 302 320 302C384 302 434 344 444 408Z", cortex: "M206 360C222 324 266 302 320 302C374 302 418 324 434 360", lx: 320, ly: 360, rec: "weak",
        x: "A bright curved line with a shadow beneath: too deep for this block.", hit: ["Bone contact: humerus", "Far too deep. Withdraw to the basilic vein, under the brachial fascia."] }
    ],
    groove: "M236 110H430V176C400 182 370 186 340 186C300 186 270 184 250 178Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the posterior end of the probe."],
      subcut: ["Skin", "The outer layer."],
      tri: ["Subcutaneous fat", "Above the brachial fascia. In the upper arm the nerve and the basilic vein lie deeper, beneath it."],
      groove: ["Beneath the brachial fascia, beside the basilic vein", "The groove between the anterior muscles and triceps, where the basilic vein and the medial cutaneous nerve of the forearm run together."],
      deep: ["Deep to the basilic vein", "Towards the brachial artery and the median and ulnar nerves. Withdraw towards the vein."]
    },
    zoneNote: { bic: ["warn", "The tip is in biceps. Withdraw to the plane beside the basilic vein. "], tric: ["warn", "The tip is in triceps. Withdraw and pass above it. "] },
    wrongNote: "Withdraw towards the basilic vein.",
    targetNote: "This is the target: beside the medial cutaneous nerve of the forearm, next to the basilic vein.",
    la: { "in": [370, 156, 24, 10] },
    consensus: CONS,
    refs: refs({ cons: 19, where: 19 }),
    avoidNote: "Before the needle goes in, find and name these. The basilic vein lies beside the target; the brachial artery and the median and ulnar nerves lie deeper.",
    inj: {
      refuse: REFUSE,
      skin: "A skin wheal only.",
      tri: "The fluid spreads above the brachial fascia. In the upper arm the nerve lies beneath it, beside the vein.", triZ: [],
      z: { bic: ["The fluid swells inside biceps. Withdraw to the plane beside the basilic vein.", 18, 10], tric: ["The fluid swells inside triceps. Withdraw and pass above it.", 18, 10] },
      deep: "Too deep: the fluid is near the brachial artery and the median and ulnar nerves. Withdraw towards the basilic vein.",
      good: { "in": "The fluid surrounds the medial cutaneous nerve of the forearm beside the basilic vein." },
      tail: "In 20 volunteers, 0.3 mL of mepivacaine 1.5% placed here under ultrasound blocked the nerve every time."
    },
    steps: [
      { to: 14, say: "In this model the needle enters in plane from the posterior end of the probe." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "pre+3", pre: "Through the subcutaneous fat, then the ", fas: "pre", hold: 3000 },
      { to: "L", say: "The tip lies beside the nerve, next to the basilic vein. Keep it out of the vein.", hold: 3000 },
      { say: "Inject 0.3 mL, the volume used in the volunteer study.", inject: 1, vol: 0.3, hold: 4200 },
      { say: "For teaching only, the player now adds fluid to 5 mL in all, so that the 3D view can show what the block covers. The volunteer study used 0.3 mL.", inject: 1, vol: 4.7, hold: 6400 },
      { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right upper arm and forearm", view: { body: "limb" }, blockView: { body: "forearm" },
      level: ["A branch of the medial cord", "The medial cutaneous nerve of the forearm comes from the medial cord (C8, T1). It is a skin nerve: blocking it alone leaves the muscles working.", 18] },
    cover: {
      nerves: { "Medial cutaneous nerve of forearm": "yes" }, skinTitle: "Cutaneous nerves",
      dermL: [["MACN", "Inner (ulnar) side of the forearm", "yes"], ["MBCN", "Inner arm: medial cutaneous nerve of the arm, not reached here", "no"], ["ICBN", "Axilla and inner upper arm: a separate block", "no"], ["Plexus", "The rest of the forearm and hand", "no"]],
      groups: [],
      myoTitle: "Motor block: none",
      myo: [["MACN", "None", "A cutaneous nerve: it supplies no muscle", "no"], ["Median, ulnar", "Wrist, finger and hand movement", "Spared unless the fluid reaches the nerves beside the artery", "no"]],
      myoNote: "No muscle is tinted: the medial cutaneous nerve of the forearm is a skin nerve.",
      osteo: [["Medial epicondylar area of the elbow capsule: supplied by this nerve in dissection", "part", 31]],
      bones: {},
      view: { body: "limb" }, peel: { c: [-242, -95, 930], r: 300 },
      level: ["A skin nerve of the forearm", "It runs with the basilic vein in the arm and divides below the elbow to supply the inner forearm.", 18],
      cites: { derm: [18, 19] }, note: NOTE }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Both blocks in this file are blocks of sensory nerves: no motor response
   is sought, so each carries a block-level record with none: true (stim-format.md section 3); the engine then shows "No motor response is sought
   for this block", the compartment the needle enters and the muscles affected, and disables the stimulator. Reference numbers (ref:N) are those
   on intercostobrachial.html: 7 Seyed Siamdoust 2023. The wording repeats the page's "Needle path and nerve stimulator" section and the registry's
   stimNote. Draft awaiting review. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {});
  if (P.icbn) P.icbn.stim = { none: true,
    compartment: "the fat beneath the axillary fascia, on the anterior surface of the conjoint tendon of latissimus dorsi and teres major, beside the intercostobrachial nerve",
    muscles_affected: [],
    note: "The intercostobrachial nerve (T2, with the medial cutaneous nerve of the arm) is sensory: there is no twitch to seek, and the published techniques use ultrasound alone (ref 7). The nearest motor nerves, the radial and ulnar nerves, lie deeper in the axilla. A twitch of latissimus dorsi or teres major would be direct muscle stimulation, meaning the tip has entered the conjoint tendon.",
    sources: ["ref:7", "Roots: standard anatomy (Gray's Anatomy)"] };
  if (P.mcnarm) P.mcnarm.stim = { none: true,
    compartment: "the groove between the anterior muscles and triceps, beneath the brachial fascia, beside the basilic vein and the medial cutaneous nerve of the forearm",
    muscles_affected: [],
    note: "The medial cutaneous nerve of the forearm (C8, T1) is sensory: there is no twitch to seek, and the published techniques use ultrasound alone. The median and ulnar nerves lie deeper, towards the brachial artery: a twitch of the wrist and finger flexors (median) or of the small muscles of the hand (ulnar) would mean the tip has gone too deep. Withdraw towards the vein.",
    sources: ["Roots: standard anatomy (Gray's Anatomy)"] };
})();
