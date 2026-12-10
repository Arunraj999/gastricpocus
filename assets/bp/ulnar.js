/* NORA² ulnar nerve block: three levels of one nerve, each a full block for the block player (assets/blockplayer.js).
   ulnar_arm     above the elbow (distal arm, behind the medial intermuscular septum)
   ulnar_forearm mid-forearm (plane under flexor carpi ulnaris, after the forearm motor branches have left)
   ulnar_wrist   just proximal to the pisiform and Guyon's canal (beside the ulnar artery, radial to the FCU tendon)
   Reference numbers are those on ulnar-nerve.html. Original schematics, not to scale for any one patient.
   Draft awaiting clinical sign-off (6 December 2026): not yet reviewed by Dr Arun Mohanraj FRCA EDRA. */
(function () {
  var D = window.NORA_BP = window.NORA_BP || {};
  var ALTS = [["ulnar_arm", "Above the elbow"], ["ulnar_forearm", "Mid-forearm"], ["ulnar_wrist", "Wrist"]];
  var REC = { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] };
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). Coverage is drawn from the cited anatomical studies; muscle lists without a reference number are standard anatomical teaching. Not yet reviewed by Dr Arun Mohanraj FRCA EDRA.";
  var CONS = "No consensus list of structures has been published for ulnar nerve block. These are the structures named in the anatomical and ultrasound studies cited on this page.";
  var PRESS = "No study of injection pressure at the ulnar nerve was found. In patients having interscalene block, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No study of injection pressure at the ulnar nerve was found. At the brachial plexus roots, opening pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root, and stayed below 15 psi 1 mm away.";
  /* BodyParts3D muscle names (right side; "of hand" keeps the foot muscles out) */
  var H5 = "abductor digiti minimi of hand|flexor digiti minimi brevis of hand|opponens digiti minimi of hand|palmar interossei of hand|dorsal interossei of hand|adductor pollicis";
  var H6 = "lumbricals of hand|deep head of flexor pollicis brevis"; /* lumbricals are one mesh (only the third and fourth are ulnar); FPB deep head has variable supply */
  var F5 = "flexor carpi ulnaris", F6 = "flexor digitorum profundus"; /* FDP is one mesh: only its ulnar part is supplied by this nerve */
  var HMUS = ["Abductor digiti minimi", "Flexor digiti minimi brevis", "Opponens digiti minimi", "Dorsal interossei", "Palmar interossei", "Adductor pollicis", "Lumbricals"];
  var OI = { "Flexor digiti minimi brevis": "Hook of the hamate and flexor retinaculum → ulnar side of the base of the proximal phalanx of the little finger",
    "Opponens digiti minimi": "Hook of the hamate and flexor retinaculum → ulnar border of the fifth metacarpal" };
  var REFS = function (cons, where) { return { stim: 37, sens: 38, press: 39, cons: cons, where: where, dog: 40, last: 41 }; };
  var PALSY_HAND = "Weak grip, pinch and finger spreading, and a numb little finger and ulnar side of the hand.";
  /* motor rows: [label, movement, muscles, yes|part|no] */
  var myo = function (fcu, fdp) { return [
    ["FCU", "Wrist flexion to the ulnar side", "Flexor carpi ulnaris", fcu],
    ["FDP", "Flexion of the ring and little fingertips", "Flexor digitorum profundus, ulnar part", fdp],
    ["Hypothenar", "Little finger abduction", "Abductor, flexor and opponens digiti minimi", "yes"],
    ["Interossei", "Spreading and closing the fingers", "Dorsal and palmar interossei", "yes"],
    ["Thumb", "Thumb adduction (pinch)", "Adductor pollicis; deep head of flexor pollicis brevis (variable)", "yes"],
    ["Lumbricals", "Knuckle flexion of the ring and little fingers", "Third and fourth lumbricals", "yes"]]; };
  var tryIt = { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 };

  /* ───────────── Above the elbow ─────────────
     mm 0.07 (field 44.8 mm wide, 24.8 mm deep): the nerve lies within 1 cm of the skin here, and a narrower field than the
     default 38 mm-wide, 33 mm-deep plexus view keeps the nerve, the small collateral artery and the septum at a readable size,
     as a high-frequency linear probe set to a shallow depth would. Depth markers stay true to this scale. */
  var LV_ARM = ["Why this level", "Above the elbow every motor branch to the forearm is still in the nerve, so wrist flexion and grip are weak as well as the hand. The first branch, to flexor carpi ulnaris, arose a mean 1.4 cm below the medial epicondyle, but at or above it in 4 of 20 limbs. Stay above the cubital tunnel.", 4];
  D.ulnar_arm = {
    title: "Ulnar nerve block above the elbow: posterior-to-anterior in-plane approach, distal arm",
    scanTitle: "Sonoanatomy of the distal arm, above the medial epicondyle",
    alts: ALTS, altLabel: "Level", recLab: REC, no3d: 1,
    mm: 0.07, ori: ["Anterior", "Posterior"],
    entry: [640, 60], target: [346, 146],
    fascia: [
      { id: "inv", n: "Deep fascia of the arm", d: "M0 92C110 90 230 94 330 98C430 102 540 100 640 94", t: "The brachial fascia, the first fascial layer under the subcutaneous fat. The basilic vein lies superficial to it in the lower arm." },
      { id: "pre", n: "Deep fascia of triceps, roofing the nerve's canal", d: "M0 106C90 104 180 106 250 110C300 113 350 113 400 115C480 119 560 117 640 112", t: "Above the elbow the nerve runs in a fibrous canal made by the medial intermuscular septum, the internal brachial ligament, the deep fascia of triceps and the epimysium of triceps. In 11 dissections the canal ran from 9.6 cm to 3.9 cm above the medial epicondyle. The nerve lies beneath this layer." }
    ],
    shapes: [
      { id: "bv", t: "vein", n: "Basilic vein", l: "BV", k: "ellipse", cx: 140, cy: 72, rx: 30, ry: 11, lx: 140, ly: 76, avoid: 1, x: "Runs in the subcutaneous tissue of the lower arm, in front of the nerve. It flattens under the probe: lighten the pressure to find it, and keep the needle away from it." },
      { id: "bra", t: "muscle", n: "Brachialis", l: "BRACHIALIS", k: "path", d: "M-8 108C80 106 180 108 248 112L294 400H-8Z", lx: 120, ly: 236, rec: "weak", x: "In the front compartment, anterior to the septum. Supplied mainly by the musculocutaneous nerve; flexes the elbow." },
      { id: "sep", t: "muscle", n: "Medial intermuscular septum", l: "SEPTUM", k: "path", d: "M249 112L256 112L301 400L294 400Z", lx: 238, ly: 290, rec: "strong", c: 8, x: "A sheet of fibrous tissue from the deep fascia to the medial supracondylar ridge of the humerus. It divides the front of the arm from the back. Above the elbow the nerve lies behind it, on triceps, having passed through it higher in the arm." },
      { id: "trm", t: "muscle", n: "Triceps, medial head", l: "TRICEPS", k: "path", d: "M400 116C480 120 560 118 648 114V400H301L268 190C300 192 330 186 352 172C376 156 392 136 400 116Z", lx: 520, ly: 250, rec: "strong", x: "Behind the septum and deep to the nerve. Radial nerve; extends the elbow. The needle crosses its edge to reach the nerve from behind." },
      { id: "suca", t: "artery", n: "Superior ulnar collateral artery", l: "SUCA", k: "circle", cx: 280, cy: 166, r: 8, lx: 236, ly: 168, avoid: 1, rec: "weak", c: 9, x: "Runs with the nerve above the elbow. It was a major blood supply to the nerve at the elbow in all 18 dissected limbs. Find it with colour Doppler and keep the tip on the near side of the nerve." },
      { id: "un", t: "nerve", n: "Ulnar nerve", l: "UN", k: "circle", cx: 318, cy: 148, r: 21, lx: 318, ly: 152, bright: 1, target: 1, rec: "strong", c: 8,
        m: "Flexor carpi ulnaris, the ulnar part of flexor digitorum profundus, the hypothenar muscles, the interossei, the third and fourth lumbricals and adductor pollicis",
        s: "Wrist flexes to the ulnar side, ring and little fingers curl: the ulnar nerve answers, with every forearm branch still inside it",
        mv: "wristflex",
        x: "Behind the medial intermuscular septum, on the medial head of triceps, under the deep fascia of triceps. On ultrasound a small, round, honeycomb structure. Every motor branch to the forearm is still inside it here.",
        r3: { cap: "Wrist flexion and ulnar deviation", who: "Ulnar nerve → flexor carpi ulnaris, the ulnar part of flexor digitorum profundus and the hand muscles",
          re: F5 + "|" + F6 + "|" + H5 + "|" + H6, move: "wristflex", view: { move: 1, zoom: 0.8 },
          mus: ["Flexor carpi ulnaris", "Flexor digitorum profundus"].concat(HMUS),
          palsy: "Weak wrist flexion towards the little finger and weak flexion of the ring and little fingertips. " + PALSY_HAND } },
      { id: "hum", t: "bone", n: "Humerus, medial supracondylar ridge", l: "HUMERUS", k: "path", d: "M40 400C110 356 210 334 300 334C400 334 500 354 600 400Z", cortex: "M40 400C110 356 210 334 300 334C400 334 500 354 600 400", lx: 300, ly: 374, x: "A bright line with a dark shadow beneath. The septum attaches to the medial supracondylar ridge. Far too deep for this block.", hit: ["Bone contact: humerus", "Too deep. Withdraw and redirect towards the nerve, just under the deep fascia of triceps."] }
    ],
    groove: "M257 114C300 115 360 115 398 117C390 137 376 156 352 172C330 186 300 192 269 190Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters at the posterior end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "The basilic vein runs in this layer, in front of the nerve."],
      tri: ["Beneath the deep fascia of the arm", "A thin layer above the deep fascia of triceps. In this model, local anaesthetic here stays outside the nerve's canal."],
      groove: ["The nerve's canal, behind the septum", "Under the deep fascia of triceps, between the medial intermuscular septum in front and triceps behind and beneath. The ulnar nerve and the superior ulnar collateral artery run here."],
      deep: ["Deep to the canal", "Too deep. Withdraw towards the nerve."]
    },
    zoneNote: { trm: ["", "The needle crosses the edge of the medial head of triceps to reach the canal. "], bra: ["warn", "Too anterior: the tip is in front of the septum. Withdraw and redirect behind it. "], sep: ["warn", "The tip is in the septum, in front of the nerve. Withdraw a little. "] },
    targetNote: "This is the target: in the canal, on the posterior side of the nerve, away from the artery.",
    wrongLab: "Not the ulnar nerve.", wrongNote: "Withdraw and redirect towards the canal behind the septum.",
    la: { "in": [318, 152, 46, 30] },
    consensus: CONS, refs: REFS(8, 18), pressNote: PRESS,
    avoidNote: "Find these before the needle goes in. The superior ulnar collateral artery runs beside the nerve; the basilic vein lies in the subcutaneous tissue.",
    dopNote: "Scan the whole needle path in colour before the needle goes in. The superior ulnar collateral artery is small and lies beside the nerve; the basilic vein lies superficial. Red and blue give the direction of flow relative to the beam, not whether a vessel is an artery or a vein.",
    inj: {
      skin: "A skin wheal only. The nerve lies beneath two fascial layers.",
      tri: "The fluid spreads beneath the deep fascia of the arm, above the canal. It does not surround the nerve.", triZ: [],
      z: { trm: ["The fluid swells inside triceps. Advance into the canal beside the nerve.", 22, 14], bra: ["The fluid swells inside brachialis, in front of the septum. Withdraw and redirect behind the septum.", 20, 14], sep: ["The septum resists the injection. Withdraw a millimetre into the canal.", 8, 6] },
      deep: "Too deep. Withdraw into the canal beside the nerve.",
      far: [56, "The fluid is in the canal but some way from the nerve. Advance closer before injecting more."],
      good: { "in": "The fluid fills the canal and spreads around the nerve, beneath the deep fascia of triceps." },
      tail: "No volume study at this level was found. Higher in the arm, at the humeral canal, the volume of mepivacaine 1.5% that blocked the ulnar nerve in half of patients was 2 mL with ultrasound guidance.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the posterior end of the probe, in plane, and appears in the subcutaneous tissue." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+2", pre: "A thin layer of loose tissue, then the ", fas: "pre", hold: 3200 },
      { to: "trm+14", say: "The tip crosses the edge of the medial head of triceps. The stimulator goes on at 1.0 mA.", on: 1, ma: 1, hold: 2600 },
      { to: "L-30", say: "The tip leaves the muscle and enters the canal. At 1.0 mA the wrist flexes to the ulnar side and the ring and little fingers curl: the ulnar nerve is answering.", hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L", say: "Advance towards the nerve, keeping it between the tip and the artery. The twitch returns at 0.5 mA: the tip is close.", hold: 2800 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure and watch the fluid fill the canal around the nerve.", inject: 1, vol: 5, hold: 3800 },
      { say: "At this level every forearm branch is still in the nerve, so wrist flexion and grip will be weak. Stay above the cubital tunnel: see Which level to block, on this page.", hold: 5200 },
      tryIt
    ],
    cover: {
      nerves: { "Ulnar nerve": "yes" }, skinTitle: "Cutaneous nerves",
      dermL: [["Ulnar", "Palm side of the little finger and the ulnar half of the ring finger", "yes"],
        ["Palmar", "Skin over the proximal hypothenar palm (palmar cutaneous branch)", "yes"],
        ["Dorsal", "Back of the hand on the ulnar side (dorsal branch)", "yes"],
        ["MACN", "Medial forearm: medial cutaneous nerve of the forearm, not a branch of the ulnar nerve", "no"],
        ["MBCN", "Medial arm: medial cutaneous nerve of the arm", "no"]],
      groups: [{ re: F5 + "|" + H5, k: 5 }, { re: F6 + "|" + H6, k: 6 }],
      myoTitle: "Motor block at this level", myo: myo("yes", "yes"),
      myoNote: "Flexor digitorum profundus and the lumbricals are single meshes in the 3D model, so they are shown pale: only their ulnar parts are supplied by this nerve. The deep head of flexor pollicis brevis was supplied by both nerves in 65% of 60 hands and was absent in 14%. A Martin-Gruber anastomosis, median-to-ulnar fibres crossing in the forearm, was present in 19.5% of limbs in a meta-analysis. Above the crossing those fibres run in the median nerve, so after a block at this level some hand muscles may keep power.",
      osteo: [["Elbow joint, medial capsule", "part", 31], ["Wrist joint, ulnar contribution to the capsule", "part", 30]],
      view: { body: "elbow" }, peel: { c: [-215, -60, 1080], r: 520 },
      level: LV_ARM,
      cites: { derm: [10, 13, 33], myo: [4, 5, 28, 29], osteo: [7, 31, 30] },
      note: NOTE },
    sv: { region: "Right arm, forearm and hand", view: { body: "elbow" }, blockView: { body: "elbow" }, oi: OI, level: LV_ARM }
  };

  /* ───────────── Mid-forearm ─────────────
     mm 0.075 (field 48 mm wide, 26.6 mm deep): the nerve lies about 1 cm deep under flexor carpi ulnaris (no deeper than
     18.9 mm in 100 forearms, ref 2), so a shallower field than the default plexus view shows the nerve, the artery and the
     median nerve at a readable size, as a high-frequency linear probe would. Depth markers stay true to this scale. */
  var LV_FA = ["Why this level", "By the mid-forearm the branches to flexor carpi ulnaris and flexor digitorum profundus have usually left: in 20 limbs all arose in the proximal half of the forearm, and none below the point where the ulnar artery joined the nerve. Wrist and fingertip flexion are spared. The dorsal branch leaves lower down, so the back of the hand is still covered.", 4];
  D.ulnar_forearm = {
    title: "Ulnar nerve block in the mid-forearm: ulnar-to-radial in-plane approach under flexor carpi ulnaris",
    scanTitle: "Sonoanatomy of the mid-forearm, ulnar side",
    alts: ALTS, altLabel: "Level", recLab: REC, no3d: 1,
    mm: 0.075, ori: ["Radial", "Ulnar"],
    entry: [640, 60], target: [474, 180],
    fascia: [
      { id: "inv", n: "Deep fascia of the forearm", d: "M0 84C140 81 300 82 420 85C520 87 590 87 640 84", t: "The antebrachial fascia, the first fascial layer under the subcutaneous fat. Flexor carpi ulnaris lies directly beneath it on the ulnar side." },
      { id: "pre", n: "Fascia under flexor carpi ulnaris", d: "M0 200C60 201 110 201 150 200C210 198 260 196 296 190C320 186 340 180 360 174C380 168 400 164 420 162C440 160 455 158 470 158C490 158 506 160 520 164C538 169 552 174 566 180C584 188 598 196 610 206C620 214 630 219 640 224", t: "The epimysium on the deep surface of flexor carpi ulnaris and the superficial flexors. The ulnar nerve and artery run in the plane beneath it, on flexor digitorum profundus." }
    ],
    shapes: [
      { id: "fds", t: "muscle", n: "Flexor digitorum superficialis", l: "FDS", k: "path", d: "M-8 88C100 86 220 86 330 90C344 120 352 150 360 174C340 180 320 186 296 190C262 196 210 198 150 200C110 201 60 201 -8 200Z", lx: 160, ly: 146, rec: "weak", x: "The superficial finger flexor, on the radial side of flexor carpi ulnaris. Median nerve. The median nerve runs on its deep surface." },
      { id: "fcu", t: "muscle", n: "Flexor carpi ulnaris", l: "FCU", k: "path", d: "M330 90C430 88 560 90 648 86V236C634 228 622 218 610 208C598 198 584 188 566 180C552 174 538 169 520 164C506 160 490 158 470 158C455 158 440 160 420 162C400 164 380 168 360 174C352 150 344 120 330 90Z", lx: 500, ly: 124, rec: "strong", c: 4, x: "The superficial muscle on the ulnar side, and the one the needle crosses. Ulnar nerve; flexes the wrist towards the ulnar side. Its branches left the nerve higher up, in the proximal forearm." },
      { id: "fdp", t: "muscle", n: "Flexor digitorum profundus", l: "FDP", k: "path", d: "M-8 206C60 207 110 207 150 206C210 204 262 200 296 194C316 205 340 214 360 217C380 219 410 219 440 219C470 219 500 216 520 211C540 205 556 197 566 186C584 192 598 200 610 210C622 220 634 228 648 234V400H-8Z", lx: 240, ly: 284, rec: "strong", x: "The deep finger flexor and the floor of the plane. Its ulnar part is supplied by the ulnar nerve, its radial part by the median nerve." },
      { id: "uv1", t: "vein", n: "Ulnar vein (vena comitans)", l: "", k: "ellipse", cx: 306, cy: 197, rx: 6, ry: 3.5, lx: 306, ly: 197, avoid: 1, x: "Small veins run with the ulnar artery. They flatten under the probe." },
      { id: "uv2", t: "vein", n: "Ulnar vein (vena comitans)", l: "", k: "ellipse", cx: 357, cy: 207, rx: 7, ry: 4, lx: 357, ly: 207, avoid: 1, x: "Small veins run with the ulnar artery. They flatten under the probe." },
      { id: "ua", t: "artery", n: "Ulnar artery", l: "UA", k: "circle", cx: 332, cy: 197, r: 13, lx: 332, ly: 201, avoid: 1, rec: "strong", c: 2, x: "Approaches the nerve from the radial side. In 100 forearms the two were a mean 8.5 mm apart 2 cm proximal to where they met, at about the junction of the proximal two-fifths and distal three-fifths of the forearm; blocking there was suggested to reduce the risk of vascular puncture. Confirm it with colour Doppler." },
      { id: "mn", t: "nerve", n: "Median nerve", l: "MN", k: "circle", cx: 128, cy: 203, r: 17, lx: 128, ly: 207, bright: 1, wrong: 1, avoid: 1, rec: "weak",
        m: "The thenar muscles and the first and second lumbricals in the hand, and any branches to the forearm flexors that leave below this level",
        s: "Thumb opposes, index and middle fingers flex: the median nerve, not the ulnar",
        mv: "thopp", wn: "Withdraw and redirect towards the ulnar side, under flexor carpi ulnaris.",
        x: "Between flexor digitorum superficialis and flexor digitorum profundus, towards the radial side. It is not the target here.",
        r3: { cap: "Thumb opposition", who: "Median nerve → the thenar muscles", re: "abductor pollicis brevis|opponens pollicis|superficial head of flexor pollicis brevis", move: "thopp", view: { move: 1, zoom: 0.8 },
          mus: ["Abductor pollicis brevis", "Opponens pollicis", "Flexor pollicis brevis"], palsy: "Weak thumb opposition and abduction, and a numb thumb, index and middle finger." } },
      { id: "un", t: "nerve", n: "Ulnar nerve", l: "UN", k: "circle", cx: 450, cy: 186, r: 19, lx: 450, ly: 190, bright: 1, target: 1, rec: "strong", c: 2,
        m: "The hypothenar muscles, the interossei, the third and fourth lumbricals and adductor pollicis: the hand muscles only, as the branches to flexor carpi ulnaris and flexor digitorum profundus have left",
        s: "Thumb draws in, fingers close together: the ulnar nerve to the hand muscles",
        mv: "thadd",
        x: "Under flexor carpi ulnaris, on flexor digitorum profundus, on the ulnar side of the artery. A small, round, honeycomb structure. It lay no deeper than 18.9 mm from the skin in 100 forearms.",
        r3: { cap: "Thumb adduction", who: "Ulnar nerve → adductor pollicis, the interossei and the hypothenar muscles",
          re: H5 + "|" + H6, move: "thadd", view: { move: 1, zoom: 0.8 }, mus: HMUS, palsy: PALSY_HAND } },
      { id: "ulna", t: "bone", n: "Ulna", l: "ULNA", k: "path", d: "M380 400C400 340 460 306 540 300C590 296 630 304 648 312V400Z", cortex: "M380 400C400 340 460 306 540 300C590 296 630 304 648 312", lx: 540, ly: 352, x: "A bright line with a dark shadow, deep on the ulnar side. Too deep for this block.", hit: ["Bone contact: ulna", "Too deep. Withdraw to the plane under flexor carpi ulnaris."] }
    ],
    groove: "M296 191C320 187 340 181 360 175C380 169 400 165 420 163C440 161 455 159 470 159C490 159 506 161 520 165C538 170 552 175 566 182C556 196 540 204 520 210C500 215 470 218 440 218C410 218 380 218 360 216C340 213 316 204 296 191Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters at the ulnar end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "The first layer. Flexor carpi ulnaris lies beneath the deep fascia."],
      tri: ["Beneath the deep fascia", "Over the superficial flexor muscles. Local anaesthetic here does not reach the nerve."],
      groove: ["Plane under flexor carpi ulnaris", "Between flexor carpi ulnaris above and flexor digitorum profundus below. The ulnar nerve runs here, with the ulnar artery on its radial side."],
      deep: ["Deep to the plane", "Too deep. Withdraw to the plane under flexor carpi ulnaris."]
    },
    zoneNote: { fcu: ["", "Advance through the deep surface of the muscle into the plane. "], fds: ["warn", "Too radial: this muscle lies over the median nerve. Redirect towards the ulnar side. "], fdp: ["warn", "Too deep: the tip is in the floor of the plane. Withdraw a little. "] },
    targetNote: "This is the target: in the plane under flexor carpi ulnaris, on the ulnar side of the nerve, away from the artery.",
    wrongLab: "Not the ulnar nerve.", wrongNote: "Withdraw and redirect towards the ulnar side, under flexor carpi ulnaris.",
    la: { "in": [446, 190, 66, 26] },
    consensus: CONS, refs: REFS(1, 17), pressNote: PRESS,
    avoidNote: "Find these before the needle goes in. The ulnar artery and its veins lie on the radial side of the nerve; the median nerve lies further radially.",
    dopNote: "Scan the whole needle path in colour before the needle goes in. The ulnar artery lies on the radial side of the nerve and converges on it further down the forearm. In one of 22 forearms a superficial ulnar artery joined the nerve only at the wrist. Red and blue give the direction of flow relative to the beam, not whether a vessel is an artery or a vein.",
    inj: {
      skin: "A skin wheal only. The nerve lies under flexor carpi ulnaris.",
      tri: "The fluid spreads beneath the deep fascia, over the muscles. It does not reach the nerve.", triZ: [],
      z: { fcu: ["The fluid swells inside flexor carpi ulnaris. Advance through its deep surface into the plane beside the nerve.", 22, 14], fds: ["The fluid swells inside flexor digitorum superficialis, on the radial side. Redirect towards the ulnar side.", 20, 14], fdp: ["The fluid swells inside flexor digitorum profundus, beneath the plane. Withdraw a little.", 20, 12] },
      deep: "Too deep. Withdraw to the plane under flexor carpi ulnaris.",
      far: [60, "The fluid is in the right plane but some way from the nerve. Advance closer to the nerve before injecting more."],
      good: { "in": "The fluid spreads along the plane under flexor carpi ulnaris and surrounds the nerve." },
      tail: "In 17 volunteers, the volume of mepivacaine 1% estimated to block the ulnar nerve at the proximal forearm in 95% was 0.11 mL per mm² of nerve area, a mean of 0.7 mL.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the ulnar end of the probe, in plane, and appears in the subcutaneous tissue." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre-14", say: "Through flexor carpi ulnaris. The stimulator goes on at 1.0 mA. As the tip nears the nerve the thumb draws in and the fingers close together: the ulnar nerve to the hand muscles is answering.", on: 1, ma: 1, hold: 3400 },
      { to: "pre+3", pre: "Out of the muscle through the ", fas: "pre", hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L", say: "Advance along the plane to the ulnar side of the nerve. The twitch returns at 0.5 mA: the tip is close.", hold: 2800 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The fluid spreads along the plane under flexor carpi ulnaris and around the nerve.", inject: 1, vol: 5, hold: 3800 },
      { say: "At this level the branches to flexor carpi ulnaris and flexor digitorum profundus have usually left, so wrist and fingertip flexion are spared. The dorsal branch has not yet left, so the back of the hand is covered.", hold: 5200 },
      tryIt
    ],
    cover: {
      nerves: { "Ulnar nerve": "yes" }, skinTitle: "Cutaneous nerves",
      dermL: [["Ulnar", "Palm side of the little finger and the ulnar half of the ring finger", "yes"],
        ["Palmar", "Skin over the proximal hypothenar palm: the palmar cutaneous branch arose a mean 14.3 cm below the epicondyle, near or below this level", "part"],
        ["Dorsal", "Back of the hand on the ulnar side: the dorsal branch leaves below this level", "yes"],
        ["MACN", "Medial forearm: medial cutaneous nerve of the forearm, not a branch of the ulnar nerve", "no"]],
      groups: [{ re: H5, k: 5 }, { re: H6, k: 6 }],
      myoTitle: "Motor block at this level", myo: myo("no", "no"),
      myoNote: "Flexor carpi ulnaris and flexor digitorum profundus keep their power: their branches arose within about 5 cm of the medial epicondyle. The lumbricals are one mesh in the 3D model, so they are shown pale. A Martin-Gruber anastomosis (19.5% of limbs in a meta-analysis) brings median fibres into the ulnar nerve in the forearm; if they join below this level, some hand muscles may keep power.",
      osteo: [["Elbow joint", "no", 7], ["Wrist joint, ulnar contribution to the capsule", "part", 30]],
      view: { body: "forearm" }, peel: { c: [-242, -95, 930], r: 380 },
      level: LV_FA,
      cites: { derm: [10, 13, 3], myo: [4, 5, 6, 28], osteo: [7, 30] },
      note: NOTE },
    sv: { region: "Right forearm and hand", view: { body: "forearm" }, blockView: { body: "forearm" }, oi: OI, level: LV_FA }
  };

  /* ───────────── Wrist ─────────────
     mm 0.06 (field 38.4 mm wide, 21.2 mm deep): at the wrist the nerve, artery and tendon all lie within about 7 mm of the
     skin, so the smallest field allowed by the format is used to show them at a readable size, as a high-frequency
     linear probe set to a shallow depth would. Depth markers stay true to this scale.
     The FCU tendon is drawn with the muscle shape type (the engine has no tendon type), so it renders darker than a real
     tendon would. The needle passes over the tendon, not through it. */
  var LV_WR = ["Why this level", "At the wrist the branches to the forearm muscles and, usually, the dorsal branch have left. In 24 cadavers the dorsal branch arose a mean 8.3 cm proximal to the pisiform. The hand muscles and the palm side of the ulnar fingers are blocked; the back of the hand on the ulnar side is usually spared.", 10];
  D.ulnar_wrist = {
    title: "Ulnar nerve block at the wrist: ulnar-to-radial in-plane approach, proximal to the pisiform",
    scanTitle: "Sonoanatomy just proximal to the pisiform",
    alts: ALTS, altLabel: "Level", recLab: REC, no3d: 1,
    mm: 0.06, ori: ["Radial", "Ulnar"],
    entry: [640, 52], target: [473, 118],
    varLabel: "Probe level", varRef: 14,
    variants: [
      { n: "Just proximal to the pisiform", t: "The block level, just proximal to Guyon's canal, whose roof begins near the pisiform." },
      { n: "At the pisiform", t: "Slide the probe distally and the pisiform appears under the tendon, on the ulnar side. The nerve and artery now enter Guyon's canal, whose roof begins near the pisiform. A needle from the ulnar side would meet the tendon and the bone here, so block a little more proximally.",
        set: { ulna: { hide: 1 }, pis: { hide: 0 },
          fcut: { d: "M496 118C504 102 530 94 562 94C598 94 626 102 636 114C626 120 598 116 562 114C532 113 508 120 496 118Z", lx: 566, ly: 106, n: "Flexor carpi ulnaris tendon, inserting into the pisiform" },
          fdp: { n: "Flexor tendons, deep to the flexor retinaculum", l: "FLEXOR TENDONS", x: "At the pisiform the flexor tendons pass beneath the flexor retinaculum into the carpal tunnel. The ulnar nerve and artery lie superficial to the retinaculum." } } }
    ],
    fascia: [
      { id: "inv", n: "Membranous layer of the superficial fascia", d: "M0 64C160 62 320 64 480 66C560 67 610 66 640 64", t: "A thin fibrous layer within the subcutaneous fat. In dissection it was found in every region studied and was confirmed on ultrasound; it was thinner in the upper limb than in the lower limb." },
      { id: "pre", n: "Deep fascia of the forearm", d: "M0 86C120 84 260 85 380 86C460 87 560 87 640 83", t: "The antebrachial fascia. Near the wrist the ulnar nerve and artery lie just beneath it, radial to the flexor carpi ulnaris tendon. Distally, at the pisiform, they pass into Guyon's canal." }
    ],
    shapes: [
      { id: "fds", t: "muscle", n: "Flexor digitorum superficialis", l: "FDS", k: "path", d: "M-8 90C100 88 220 88 320 89C318 110 322 140 334 160C300 182 230 196 160 198C90 200 40 198 -8 196Z", lx: 150, ly: 146, rec: "weak", x: "Radial to the artery. Its tendons to the fingers run here, deep to the fascia. Median nerve." },
      { id: "fdp", t: "muscle", n: "Flexor digitorum profundus", l: "FDP", k: "path", d: "M-8 202C80 204 170 204 240 198C290 192 320 178 338 160C352 168 380 172 410 174C440 178 472 172 490 158C500 166 520 172 560 172C600 172 630 168 648 166V400H-8Z", lx: 220, ly: 270, rec: "weak", x: "The deep finger flexor, beneath the nerve and artery. Its ulnar part is supplied by the ulnar nerve, higher in the forearm." },
      { id: "fcut", t: "muscle", n: "Flexor carpi ulnaris tendon", l: "FCU", k: "path", d: "M504 132C504 116 528 106 560 106C594 106 616 118 616 134C616 150 594 160 560 160C528 160 504 148 504 132Z", lx: 560, ly: 137, rec: "strong", x: "The landmark on the ulnar side. Followed distally it inserts into the pisiform. The nerve lies on its radial side. Pass the needle over the tendon, not through it." },
      { id: "uv1", t: "vein", n: "Ulnar vein (vena comitans)", l: "", k: "ellipse", cx: 348, cy: 152, rx: 6, ry: 3.5, lx: 348, ly: 152, avoid: 1, x: "Small veins run with the ulnar artery. They flatten under the probe." },
      { id: "uv2", t: "vein", n: "Ulnar vein (vena comitans)", l: "", k: "ellipse", cx: 390, cy: 152, rx: 6, ry: 3.5, lx: 390, ly: 152, avoid: 1, x: "Small veins run with the ulnar artery. They flatten under the probe." },
      { id: "ua", t: "artery", n: "Ulnar artery", l: "UA", k: "circle", cx: 368, cy: 132, r: 14, lx: 368, ly: 136, avoid: 1, rec: "strong", c: 1, x: "Lies on the radial side of the nerve, close to it. Find it first with colour Doppler: the nerve lies on its ulnar side. In one of 22 forearms a superficial ulnar artery joined the nerve only at the wrist." },
      { id: "un", t: "nerve", n: "Ulnar nerve", l: "UN", k: "circle", cx: 450, cy: 134, r: 20, lx: 450, ly: 138, bright: 1, target: 1, rec: "strong", c: 10,
        m: "The hypothenar muscles, the interossei, the third and fourth lumbricals and adductor pollicis, and the skin on the palm side of the little finger and ulnar ring finger",
        s: "Fingers spread, thumb draws in: the ulnar nerve to the hand muscles",
        mv: "fingerabd",
        x: "Just beneath the deep fascia, radial to the flexor carpi ulnaris tendon and on the ulnar side of the artery. The dorsal branch has usually left it by this level.",
        r3: { cap: "Finger abduction", who: "Ulnar nerve → the dorsal interossei and abductor digiti minimi",
          re: H5 + "|" + H6, move: "fingerabd", view: { move: 1, zoom: 0.8 }, mus: HMUS, palsy: PALSY_HAND } },
      { id: "ulna", t: "bone", n: "Ulna", l: "ULNA", k: "path", d: "M380 400C400 350 460 318 540 312C590 308 626 314 648 320V400Z", cortex: "M380 400C400 350 460 318 540 312C590 308 626 314 648 320", lx: 540, ly: 362, x: "A bright line with a dark shadow, deep on the ulnar side. Too deep for this block.", hit: ["Bone contact: ulna", "Too deep. Withdraw towards the nerve, just under the deep fascia."] },
      { id: "pis", t: "bone", n: "Pisiform", l: "PISIFORM", k: "path", hide: 1, c: 14, d: "M500 150C504 126 528 112 560 112C596 112 622 128 626 152C628 176 612 196 588 204L532 204C512 196 498 176 500 150Z", cortex: "M500 150C504 126 528 112 560 112C596 112 622 128 626 152", lx: 563, ly: 170, x: "A curved bright line with a shadow, on the ulnar side under the tendon. The nerve and artery pass radial to it into Guyon's canal.", hit: ["Bone contact: pisiform", "This is the pisiform. Withdraw, and block a little more proximally where the nerve lies beside the tendon."] }
    ],
    groove: "M326 90C400 90 520 90 600 90C604 98 596 104 580 106C556 106 528 108 510 116C500 124 496 140 488 156C470 170 440 176 410 172C380 170 352 166 336 156C326 140 322 110 326 90Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters at the ulnar end of the probe, in plane."],
      subcut: ["Skin and subcutaneous fat", "Superficial to the membranous layer of the superficial fascia."],
      tri: ["Subcutaneous fat, deep layer", "Between the membranous layer of the superficial fascia and the deep fascia. Local anaesthetic here does not surround the nerve."],
      groove: ["Beneath the deep fascia, beside the nerve", "The space in which the ulnar nerve and artery run, radial to the flexor carpi ulnaris tendon."],
      deep: ["Deep to the nerve", "Too deep. Withdraw towards the nerve."]
    },
    zoneNote: { fcut: ["warn", "The tip is in the tendon. Withdraw and pass over it. "], fds: ["warn", "Too radial: past the artery. Withdraw. "], fdp: ["warn", "Too deep. Withdraw a little. "] },
    targetNote: "This is the target: beneath the deep fascia, on the ulnar side of the nerve, away from the artery.",
    wrongLab: "Not the ulnar nerve.", wrongNote: "Withdraw towards the ulnar nerve.",
    la: { "in": [440, 132, 46, 26] },
    consensus: CONS, refs: REFS(1, 19), pressNote: PRESS,
    avoidNote: "Find these before the needle goes in. The ulnar artery and its veins lie immediately radial to the nerve.",
    dopNote: "Scan the whole needle path in colour before the needle goes in. The ulnar artery lies right beside the nerve here, on its radial side. Red and blue give the direction of flow relative to the beam, not whether a vessel is an artery or a vein.",
    inj: {
      skin: "A skin wheal only. The nerve lies beneath the deep fascia.",
      tri: "The fluid spreads in the subcutaneous fat, above the deep fascia. It does not surround the nerve.", triZ: [],
      z: { fcut: ["The tendon resists and the injection is tight. Withdraw a millimetre and pass over it, not through it.", 9, 6], fds: ["The fluid swells among the superficial flexors, radial to the artery. Withdraw towards the nerve.", 18, 12], fdp: ["The fluid swells in flexor digitorum profundus, beneath the nerve. Withdraw a little.", 18, 10] },
      deep: "Too deep. Withdraw towards the nerve.",
      far: [50, "The fluid is under the deep fascia but some way from the nerve. Advance closer to the nerve before injecting more."],
      good: { "in": "The fluid spreads around the nerve beneath the deep fascia, between the tendon and the artery." },
      tail: "In 60 patients having carpal tunnel release, 4 mL of mepivacaine 1.5% around each of the median and ulnar nerves at the wrist succeeded in 93%, with ultrasound or with nerve stimulation.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the ulnar end of the probe, in plane, and appears in the subcutaneous fat." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+2", pre: "More subcutaneous fat, then the ", fas: "pre", hold: 3000 },
      { to: "L-34", say: "The tip passes over the flexor carpi ulnaris tendon, not through it. The stimulator goes on at 1.0 mA: the fingers spread and the thumb draws in.", on: 1, ma: 1, hold: 3200 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L", say: "Advance to the ulnar side of the nerve, away from the artery. The twitch returns at 0.5 mA: the tip is close.", hold: 2800 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The fluid spreads around the nerve beneath the deep fascia.", inject: 1, vol: 5, hold: 3800 },
      { say: "At the wrist the dorsal branch has usually left, so the back of the hand on the ulnar side is usually spared. Slide distally to find the pisiform: open Probe level, above the image.", flash: 1, hold: 5200 },
      tryIt
    ],
    cover: {
      nerves: { "Ulnar nerve": "part" }, skinTitle: "Cutaneous nerves",
      dermL: [["Ulnar", "Palm side of the little finger and the ulnar half of the ring finger", "yes"],
        ["Palmar", "Skin over the proximal hypothenar palm: the palmar cutaneous branch usually leaves higher in the forearm", "part"],
        ["Dorsal", "Back of the hand on the ulnar side: the dorsal branch has usually left", "no"],
        ["MACN", "Medial forearm: medial cutaneous nerve of the forearm", "no"]],
      groups: [{ re: H5, k: 5 }, { re: H6, k: 6 }],
      myoTitle: "Motor block at this level", myo: myo("no", "no"),
      myoNote: "All the hand muscles supplied by the ulnar nerve are blocked: the nerve divides beyond this level, in Guyon's canal. Flexor carpi ulnaris and flexor digitorum profundus are spared. The lumbricals are one mesh in the 3D model, so they are shown pale.",
      osteo: [["Elbow joint", "no", 7], ["Wrist joint, ulnar contribution to the capsule", "part", 30]],
      view: { body: "hand" }, peel: { c: [-258, -110, 815], r: 230 },
      level: LV_WR,
      cites: { derm: [10, 11, 13], myo: [4, 5, 14], osteo: [7, 30] },
      note: NOTE },
    sv: { region: "Right wrist and hand", view: { body: "hand" }, blockView: { body: "hand" }, oi: OI, level: LV_WR }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registries ulnar_arm, ulnar_forearm and ulnar_wrist: each
   gets a stim object keyed by shape id with the block-level fields beside them; mount() moves the per-nerve records onto the shapes
   (stim-format.md section 4). Reference numbers (ref:N) are those on ulnar-nerve.html: 19 Macaire 2008, 37 Bigeleisen 2009, 38 Perlas 2006.
   Named sources beyond the page are given in full (block-check source verification, 7 December 2026, record ulnar-nerve.html). The response at
   the wrist is named by no source read: the wrist record says so. Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.ulnar_arm) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var SEHMBI = { short: "Sehmbi 2015", cite: "Sehmbi H, Madjdpour C, Shah UJ, Chin KJ. Ultrasound guided distal peripheral nerve block of the upper limb: a technical review. J Anaesthesiol Clin Pharmacol 2015; 31: 296-307.", url: "https://doi.org/10.4103/0970-9185.161654" };
  var NBE = { short: "nerveblocks.co.uk, elbow page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: elbow block (reached from nerveblocks.co.uk; dated 2009). Stimulator at 0.5 mA; ulnar: finger flexion on the ulnar side and ulnar deviation of the wrist; median: finger flexion and wrist flexion; radial: finger extension; no twitch below 0.2 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/Elbow%20block.htm" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No threshold study exists at this nerve (page text); the 0.2 mA warning was measured at the trunks (ref 37).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: THR, responses: responses, sources: sources }; }
  var START = "The stimulator is set at 0.5 mA from the start for elbow blocks, and the current is reduced so that there is no twitch below 0.2 mA (nerveblocks.co.uk). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. No twitch does not prove distance (ref 38).";
  P.ulnar_arm.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "Above the elbow every forearm branch is still inside the nerve, so the wrist flexors answer as well as the hand. " + START,
    sources: ["ref:37", "ref:38", NBE, SEHMBI, NEAL],
    un: rec([
      { movement: "Wrist flexion to the ulnar side, with the ring and little fingers curling", muscles: "flexor carpi ulnaris, flexor digitorum profundus (ring and little fingers)", nerve: "ulnar nerve", roots: "C7, C8 (flexor carpi ulnaris); C8, T1 (C7) (flexor digitorum profundus)", acceptable: true, move: "wristflex", sketch: "wristflex",
        note: "Finger flexion on the ulnar side and ulnar deviation of the wrist (nerveblocks.co.uk, elbow); thumb adduction and ring finger flexion at the mid-humeral level (Sehmbi 2015); ulnar deviation, little finger flexion, thumb adduction and flaring of the fingers in general (Neal 2009)." },
      { movement: "Thumb adduction and finger spreading", muscles: "adductor pollicis, interossei, abductor digiti minimi", nerve: "ulnar nerve", roots: "C8, T1", acceptable: true, move: "thadd", sketch: "generic" }
    ], [NBE, SEHMBI, NEAL, ROOTS])
  };
  P.ulnar_forearm.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "At the mid-forearm the branches to flexor carpi ulnaris and flexor digitorum profundus have usually left, so the twitch comes from the hand muscles. " + START,
    sources: ["ref:37", "ref:38", NBE, SEHMBI, NEAL],
    un: rec([
      { movement: "Thumb adduction, with the fingers closing together", muscles: "adductor pollicis, the interossei, the hypothenar muscles, the third and fourth lumbricals", nerve: "ulnar nerve", roots: "C8, T1", acceptable: true, move: "thadd", sketch: "generic",
        note: "Thumb adduction and ring finger flexion are the responses named for the ulnar nerve at the mid-forearm (Sehmbi 2015); thumb adduction and flaring of the fingers in general (Neal 2009)." },
      { movement: "Ring and little finger flexion", muscles: "flexor digitorum profundus (ulnar half), if its branch has not yet left", nerve: "ulnar nerve", roots: "C8, T1 (C7)", acceptable: true, move: "fingerflex", sketch: "fingerflex" }
    ], [SEHMBI, NEAL, NBE, ROOTS]),
    mn: rec([
      { movement: "Thumb opposition, with flexion of the index and middle fingers", muscles: "the thenar muscles, the first and second lumbricals", nerve: "median nerve", roots: "C8, T1", acceptable: false, move: "thopp", sketch: "thopp",
        action: "this is the median nerve, not the ulnar: withdraw and redirect towards the ulnar side, under flexor carpi ulnaris",
        note: "Thumb opposition is a median nerve response (Neal 2009); finger flexion at the mid-forearm (Sehmbi 2015). No source names this as a response to reject for this block: the position follows from the anatomy." }
    ], [NEAL, SEHMBI, ROOTS])
  };
  P.ulnar_wrist.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "Wrist blocks placed with a stimulator succeeded as often as with ultrasound, 93% each (ref 19), but the trial's abstract says only that 'sensory-motor nerve stimulation' was used and does not name the twitch accepted or the current. The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz, a teaching choice. " + START,
    sources: ["ref:19", "ref:37", "ref:38", NEAL, SEHMBI],
    un: rec([
      { movement: "The fingers spread and the thumb draws in", muscles: "the interossei, abductor digiti minimi, adductor pollicis", nerve: "ulnar nerve (deep branch)", roots: "C8, T1", acceptable: true, move: "fingerabd", sketch: "generic",
        note: "No source read names the twitch at the wrist (ref 19 does not give it). Flaring of the fingers and thumb adduction are named for the ulnar nerve in general (Neal 2009); at the wrist only the hand muscles remain to answer (standard anatomy). Marked for Dr Mohanraj's decision." }
    ], ["ref:19", NEAL, SEHMBI, ROOTS])
  };
})();
