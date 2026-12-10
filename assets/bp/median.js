/* NORA² median nerve blocks: one full block per level (elbow, mid-forearm, wrist), linked by alts with altLabel "Level".
   Reference numbers are those on median-nerve.html. Original schematics, not to scale for any one patient.
   Draft awaiting clinical sign-off (6 December 2026).

   Scale. The engine default (0.0952 mm per px) gives a 61 mm wide, 34 mm deep field, suited to the neck. These nerves are
   superficial and are scanned with a smaller, higher-frequency field, so each level uses a finer scale:
     elbow 0.08 mm/px  (51 x 28 mm field): the nerve and artery lie under 1 cm deep, the humerus about 2 cm.
     forearm 0.07 mm/px (45 x 25 mm field): nerve top drawn at 11.7 mm, the mean depth to its upper border at mid-forearm
                         in 54 volunteers (ref 3); cross-sectional area 0.06 cm2, so radius about 1.4 mm (20 px).
     wrist 0.06 mm/px  (38 x 21 mm field): no verified depth for this level was found; the nerve top is drawn at about
                         4.6 mm, between the carpal tunnel value (3.6 mm, ref 3) and the mid-forearm value. No depth is
                         claimed in the text for the elbow or wrist.
   The engine has no tendon type: tendons (biceps, flexor carpi radialis, palmaris longus) are drawn as muscle shapes and
   the teaching text says they are tendons. The needle always enters from the right edge, so every level puts the medial
   side on the right and the needle comes from medial. */
(function () {
  var C = function (n) { return '<a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  var ALTS = [["median_elbow", "Elbow"], ["median_forearm", "Mid-forearm"], ["median_wrist", "Wrist"]];
  var THENAR = "abductor pollicis brevis|opponens pollicis|superficial head of flexor pollicis brevis";
  var MED_ALL = "pronator teres|flexor carpi radialis|palmaris longus|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|pronator quadratus|" + THENAR + "|lumbricals of hand";
  var HAND_MUS = ["Abductor pollicis brevis", "Opponens pollicis", "Flexor pollicis brevis", "Lumbricals"];
  var REFS = function (where) { return { stim: 26, sens: 27, press: 28, cons: 1, where: where, dog: 29, last: 30 }; };
  var REC = { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] };
  var CONS = "Structures to identify. The median, ulnar and radial nerves were followed on ultrasound from the elbow to the wrist in 11 volunteers.";
  var PRESS = "At the interscalene roots (not the median nerve), with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi. These figures come from the brachial plexus, not the median nerve.";
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). Coverage at each level is inferred from dissection and ultrasound studies of where each branch leaves the median nerve; it has not been measured after blocks at each level. The 3D skin shows the whole median territory as one area: it cannot show the palm and the fingers separately.";
  var SKIN_TITLE = "Skin supplied through the median nerve";
  var SPARED_SKIN = [["MABC", "Inner forearm (medial cutaneous nerve of forearm)", "no"], ["LABC", "Outer forearm (lateral cutaneous nerve of forearm)", "no"], ["Ulnar", "Little finger and the ulnar side of the hand", "no"]];
  var ULNAR_MYO = ["Ulnar", "Grip and finger spreading", "Flexor carpi ulnaris, the hypothenar muscles and the interossei", "no"];
  var MYO_NOTE = "Inferred from dissection studies of where each branch leaves the nerve; no study measured motor block at each level. The four lumbricals are one mesh in the 3D model: only the index and middle finger lumbricals are supplied by the median nerve.";

  var elbow = {
    title: "Median nerve block at the elbow: in-plane from the medial side, transverse view at the elbow crease",
    scanTitle: "Sonoanatomy at the elbow crease", mm: 0.08, ori: ["Lateral", "Medial"], alts: ALTS, altLabel: "Level", no3d: 1,
    entry: [640, 62], target: [431, 132],
    fascia: [
      { id: "inv", n: "Deep fascia of the arm and forearm", d: "M0 96C120 92 250 94 340 96C440 98 540 94 640 90", t: "The first fascial layer under the subcutaneous fat. The superficial veins lie above it." },
      { id: "pre", n: "Bicipital aponeurosis", d: "M206 126C240 114 290 108 350 108C430 108 530 106 640 102", t: "A fibrous sheet from the biceps tendon. It passes medially over the brachial artery and the median nerve and blends with the fascia over the forearm flexors. The nerve lies beneath it." }
    ],
    shapes: [
      { id: "mcv", t: "vein", n: "Median cubital vein", l: "MCV", k: "ellipse", cx: 282, cy: 72, rx: 22, ry: 8, lx: 282, ly: 62, avoid: 1, rec: "weak", c: 2, x: "A superficial vein in the subcutaneous tissue. In 20 volunteers it was seen in 90 to 95% of scans, and the median nerve and brachial artery lay beneath it. It flattens under probe pressure." },
      { id: "br", t: "muscle", n: "Brachioradialis", l: "BR", k: "path", d: "M0 100C50 96 110 98 146 106C162 136 160 180 146 214C118 250 60 266 0 268Z", lx: 66, ly: 180, x: "The lateral border of the cubital fossa." },
      { id: "brach", t: "muscle", n: "Brachialis", l: "Brach", k: "path", d: "M150 206C200 190 260 186 320 190C380 194 440 206 476 230C520 254 580 264 640 262V316C560 322 470 318 380 312C290 306 200 300 152 290C136 262 138 228 150 206Z", lx: 330, ly: 262, x: "The floor of the cubital fossa, beneath the artery and the nerve." },
      { id: "pt", t: "muscle", n: "Pronator teres (humeral head)", l: "PT", k: "path", d: "M424 111C490 109 570 107 640 104V250C600 256 540 250 500 232C470 216 456 192 452 162C450 140 440 120 424 111Z", lx: 560, ly: 186, rec: "weak", c: 5, x: "The medial border of the cubital fossa. A needle from the medial side passes through its edge. In a systematic review of 20 cadaver studies, 32.7% of the branches to pronator teres arose above the line between the epicondyles." },
      { id: "bt", t: "muscle", n: "Biceps tendon", l: "BT", k: "ellipse", cx: 190, cy: 140, rx: 34, ry: 16, lx: 190, ly: 144, rec: "weak", x: "The distal biceps tendon, drawn here in muscle colour; on a real scan a tendon is bright and fibrillar. The bicipital aponeurosis leaves its medial side." },
      { id: "vc1", t: "vein", n: "Brachial vein (lateral)", l: "", k: "ellipse", cx: 262, cy: 166, rx: 9, ry: 6, lx: 262, ly: 166, x: "A vena comitans of the brachial artery. Thin-walled; it flattens under probe pressure." },
      { id: "vc2", t: "vein", n: "Brachial vein (medial)", l: "", k: "ellipse", cx: 336, cy: 170, rx: 9, ry: 6, lx: 336, ly: 170, avoid: 1, x: "A vena comitans between the artery and the nerve. Thin-walled; it flattens under probe pressure, so look again with light pressure and colour Doppler." },
      { id: "ba", t: "artery", n: "Brachial artery", l: "BA", k: "circle", cx: 300, cy: 150, r: 24, lx: 300, ly: 154, rec: "strong", avoid: 1, c: 1, x: "Round, pulsatile and not compressible. In 22 forearms scanned in 11 volunteers the median nerve lay medial to it at the elbow in all but one." },
      { id: "mn", t: "nerve", n: "Median nerve", l: "MN", k: "circle", cx: 382, cy: 148, r: 22, lx: 382, ly: 152, bright: 1, rec: "strong", target: 1, c: 2,
        m: "Pronator teres, the wrist and finger flexors except flexor carpi ulnaris and the ulnar half of flexor digitorum profundus, the thenar muscles and the lateral two lumbricals",
        s: "The wrist and fingers flex and the forearm pronates", mv: "wristflex",
        x: "Medial to the brachial artery, beneath the bicipital aponeurosis. In 20 volunteers it lay at the same depth as the artery in 80%, more superficial in 5% and deeper in 15%.",
        r3: { cap: "Wrist and finger flexion", who: "Median nerve at the elbow → the forearm flexors and the thenar muscles", re: MED_ALL, move: "wristflex", view: { move: 1, zoom: 0.8 },
          mus: ["Pronator teres", "Flexor carpi radialis", "Palmaris longus", "Flexor digitorum superficialis", "Flexor digitorum profundus", "Flexor pollicis longus", "Pronator quadratus", "Abductor pollicis brevis", "Opponens pollicis", "Flexor pollicis brevis", "Lumbricals"],
          palsy: "Weak wrist flexion and pronation, weak flexion of the thumb, index and middle fingers, weak thumb opposition, and a numb thumb, index and middle finger." } },
      { id: "hum", t: "bone", n: "Distal humerus", l: "Humerus", k: "path", d: "M30 346C150 322 300 316 430 322C520 326 590 336 640 344V400H30Z", cortex: "M30 346C150 322 300 316 430 322C520 326 590 336 640 344", lx: 330, ly: 366, x: "A bright line with a dark shadow beneath it. Too deep: the nerve lies well above it." }
    ],
    groove: "M206 126C240 114 290 108 350 108C380 108 404 109 424 111C440 120 450 140 452 162C456 192 470 216 500 232C440 214 380 196 320 190C270 186 230 186 206 178C196 160 196 140 206 126Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the medial end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "The median cubital vein and the cutaneous nerves of the forearm lie in this layer."],
      tri: ["Beneath the deep fascia, outside the nerve's compartment", "Superficial to the bicipital aponeurosis, or lateral to it. Local anaesthetic here does not surround the median nerve in this model."],
      groove: ["Beneath the bicipital aponeurosis, beside the median nerve", "Fat round the brachial artery and the median nerve. The nerve lies medial to the artery."],
      deep: ["Deep to the nerve's compartment", "Too deep. Brachialis and the humerus lie here."]
    },
    variants: [
      { n: "Usual arrangement", f: "21 of 22", t: "The median nerve lies medial to the brachial artery at the elbow." },
      { n: "Nerve lateral to the artery", f: "1 of 22", t: "In one of 22 forearms scanned, the median nerve lay lateral to the brachial artery at the elbow. A needle from the medial side then passes just over the artery on its way to the nerve: scan before you needle.",
        /* The nerve and the target stay where they are and the artery moves to the medial side, because the engine's target and
           spread ellipse cannot move with a variant. Pronator teres is pushed medially to make room. */
        set: { ba: { cx: 462, cy: 152, r: 22, lx: 462, ly: 156 }, vc1: { cx: 432, cy: 174, lx: 432, ly: 174 }, vc2: { cx: 494, cy: 172, lx: 494, ly: 172 },
          pt: { d: "M476 111C530 109 590 107 640 104V250C620 254 584 250 556 234C526 218 512 194 508 164C506 142 494 122 476 111Z", lx: 590, ly: 186 } } }
    ], varRef: 1,
    targetNote: "This is the target: in the fat medial to the nerve, beneath the aponeurosis, with the artery on the far side of the nerve.",
    la: { "in": [382, 150, 46, 34], ex: [382, 150, 40, 30] },
    consensus: CONS, recLab: REC, refs: REFS(15), wrongLab: "Not the median nerve.", pressNote: PRESS,
    avoidNote: "Before the needle goes in, find and name these. The artery and its veins lie beside the nerve; the median cubital vein lies above it.",
    dopNote: "Scan the whole needle path in colour before the needle goes in. The brachial artery and its veins lie beside the median nerve. Red and blue give the direction of flow relative to the beam, not whether a vessel is an artery or a vein.",
    zoneNote: { pt: ["", "Inside pronator teres. Advance until the tip leaves the muscle, beside the nerve. "], brach: ["warn", "Too deep: beneath the nerve. Withdraw. "], bt: ["warn", "Inside the biceps tendon. Withdraw and redirect. "], br: ["", "Too lateral. "] },
    wrongNote: "Withdraw and redirect towards the median nerve.",
    inj: {
      skin: "A skin wheal only. The nerve lies beneath two fascial layers.",
      tri: "The fluid stays outside the nerve's compartment: superficial to the bicipital aponeurosis, or lateral to it. Advance through the aponeurosis, medial to the nerve.", triZ: [],
      z: { pt: ["The fluid swells inside pronator teres. Advance a little, out of the muscle, into the fat beside the nerve.", 20, 12], brach: ["The fluid swells inside brachialis, beneath the nerve. Withdraw.", 20, 12], bt: ["The tendon resists and the fluid will not flow freely. Withdraw.", 10, 6], br: ["The fluid swells inside brachioradialis, far lateral to the nerve.", 18, 10] }, ex: "none",
      deep: "Too deep. Withdraw towards the nerve.",
      far: [70, "The fluid is beneath the aponeurosis but too far from the nerve to surround it. Move the tip closer to the nerve."],
      good: { "in": "The fluid spreads round the median nerve beneath the bicipital aponeurosis.", ex: "The fluid spreads round the median nerve." },
      tail: "In 100 patients blocked at the elbow with a nerve stimulator, 25 had spread all round a nerve that did not swell; 76% of them had sensory block within 30 minutes.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the medial end of the probe, in plane, and appears in the subcutaneous tissue. The median cubital vein lies above the nerve, away from this path." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+2", pre: "A thin layer of loose tissue, then the ", fas: "pre", hold: 3000 },
      { to: "pt+16", say: "Through the edge of pronator teres. The stimulator goes on at 1.0 mA.", on: 1, ma: 1, hold: 2600 },
      { to: "L-2", say: "The tip leaves the muscle and lies in the fat medial to the nerve. The wrist and fingers flex: the median nerve is answering.", hold: 2800 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+10", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure and watch the fluid spread round the nerve, beneath the aponeurosis.", inject: 1, vol: 5, hold: 4200 },
      { say: "In one forearm in 22 the nerve lay lateral to the artery: open Variations, above the image, to see why you scan first.", flash: 1, hold: 4600 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right elbow, forearm and hand", view: { body: "elbow" }, not: "^$",
      level: ["At the elbow", "In 20 dissected limbs the first branch of the median nerve in the cubital fossa was always to pronator teres, and the anterior interosseous nerve and the distal branch to flexor digitorum superficialis were the last. A block here lies above most of them.", 4] },
    cover: {
      nerves: { "Median nerve": "yes" }, skinTitle: SKIN_TITLE,
      dermL: [["Median", "Palm side of the thumb, index and middle fingers and the radial half of the ring finger", "yes"], ["PCB", "Skin of the palm and thenar eminence (palmar cutaneous branch, which leaves the nerve above the wrist)", "yes"]].concat(SPARED_SKIN),
      groups: [{ re: "pronator teres", k: 6 }, { re: "flexor carpi radialis|palmaris longus|flexor digitorum superficialis|flexor pollicis longus|pronator quadratus|" + THENAR, k: 5 }, { re: "flexor digitorum profundus|lumbricals of hand", k: 6 }],
      myoTitle: "Motor block at this level",
      myo: [["PT", "Pronation", "Pronator teres: about a third of its branches leave above the epicondyles", "part"],
        ["FCR, PL", "Wrist flexion", "Flexor carpi radialis and palmaris longus: branches arise in the cubital fossa", "yes"],
        ["FDS", "Flexion of the fingers at the middle joints", "Flexor digitorum superficialis: its distal branch is among the last in the fossa", "yes"],
        ["AIN", "Flexion of the thumb tip and the index fingertip", "Flexor pollicis longus, flexor digitorum profundus (index and middle), pronator quadratus", "yes"],
        ["Thenar", "Thumb abduction and opposition", "Abductor pollicis brevis, opponens pollicis, flexor pollicis brevis (superficial head)", "yes"],
        ULNAR_MYO],
      myoNote: MYO_NOTE,
      osteo: [["Distal radioulnar joint: anterior interosseous nerve in 14 of 14 specimens; the posterior interosseous nerve also supplies it", "part", 24],
        ["Wrist joint: palmar cutaneous branch in 10 of 14 specimens; three other nerves also supply it", "part", 24],
        ["Thumb carpometacarpal joint: recurrent (thenar) branch in 10 of 10 specimens; other nerves also supply it", "part", 25]],
      view: { body: "elbow" }, peel: { c: [-228, -82, 1040], r: 500 },
      level: ["Why this level", "About a third of the branches to pronator teres leave the median nerve above the epicondyles, so a block at the elbow may leave pronation partly working. The other forearm flexors are supplied below this level.", 5],
      cites: { derm: [10, 12], myo: [4, 5, 6, 9], osteo: [24, 25] }, note: NOTE }
  };

  var forearm = {
    title: "Median nerve block at mid-forearm: in-plane from the medial side, in the plane between the flexor layers",
    scanTitle: "Sonoanatomy at mid-forearm", mm: 0.07, ori: ["Lateral", "Medial"], alts: ALTS, altLabel: "Level", no3d: 1,
    entry: [640, 66], target: [384, 233],
    fascia: [
      { id: "inv", n: "Forearm (antebrachial) fascia", d: "M0 100C120 94 260 94 380 96C480 98 570 96 640 94", t: "The deep fascia of the forearm, under the subcutaneous fat. It covers the superficial flexor muscles." },
      { id: "pre", n: "Plane between flexor digitorum superficialis and profundus", d: "M60 236C130 228 200 218 260 213C292 210 320 208 340 210C362 213 380 222 396 230C420 240 450 244 490 242C540 238 600 232 640 230", t: "The fascia on the deep surface of flexor digitorum superficialis. The median nerve lies just beneath it, on flexor digitorum profundus. A second, softer give as the tip enters the plane." }
    ],
    shapes: [
      { id: "br", t: "muscle", n: "Brachioradialis", l: "BR", k: "path", d: "M0 102C40 98 74 100 96 108C108 136 106 176 92 204C70 224 34 232 0 234Z", lx: 46, ly: 170, x: "The most lateral muscle in this view. The radial artery lies under its medial edge." },
      { id: "fcr", t: "muscle", n: "Flexor carpi radialis", l: "FCR", k: "path", d: "M104 104C150 98 210 98 250 104C262 126 258 156 240 176C210 192 160 192 128 178C112 158 104 130 104 104Z", lx: 180, ly: 146, x: "A superficial flexor. Its branch leaves the median nerve near the elbow." , c: 4 },
      { id: "pl", t: "muscle", n: "Palmaris longus", l: "PL", k: "path", d: "M258 104C290 100 328 100 352 104C360 118 352 132 332 138C304 142 276 136 264 124C258 116 256 110 258 104Z", lx: 306, ly: 124, x: "A small superficial flexor. Its branch leaves the median nerve in the cubital fossa.", c: 4 },
      { id: "fcu", t: "muscle", n: "Flexor carpi ulnaris", l: "FCU", k: "path", d: "M516 102C560 96 610 96 640 98V226C604 230 570 234 546 234C530 210 516 160 516 102Z", lx: 584, ly: 160, x: "The most medial superficial flexor, supplied by the ulnar nerve. The needle crosses its upper part." },
      { id: "fds", t: "muscle", n: "Flexor digitorum superficialis", l: "FDS", k: "path", d: "M130 184C170 196 220 194 244 178C258 160 264 140 276 134C306 142 340 140 358 124C372 106 420 100 510 102C512 150 524 200 544 236C520 238 500 240 490 242C450 244 420 240 396 230C380 222 362 213 340 210C320 208 292 210 260 213C220 216 170 224 136 228C130 214 128 198 130 184Z", lx: 440, ly: 170, rec: "strong", c: 9, x: "The median nerve lies against its deep surface. In 50 limbs its distal branch arose distal to the anterior interosseous nerve in 38 and at the same level in 5; accessory branches to its distal part were present in 8." },
      { id: "fpl", t: "muscle", n: "Flexor pollicis longus", l: "FPL", k: "path", d: "M90 246C150 236 220 226 290 222C300 246 298 276 284 298C240 314 170 316 120 304C96 290 86 268 90 246Z", lx: 190, ly: 272, c: 6, x: "Supplied by the anterior interosseous nerve, which left the median nerve a mean of 5.2 cm below the epicondyles in 50 limbs. At mid-forearm that branch has already gone." },
      { id: "fdp", t: "muscle", n: "Flexor digitorum profundus", l: "FDP", k: "path", d: "M330 264C350 262 372 258 390 252C430 254 470 256 510 258C560 262 610 272 640 276V352C580 358 500 354 430 346C380 340 344 326 326 306C318 290 320 276 330 264Z", lx: 470, ly: 306, rec: "strong", x: "The deep flexor. The median nerve lies on it. Its index and middle finger parts are supplied by the anterior interosseous nerve, which has left above this level." },
      { id: "ra", t: "artery", n: "Radial artery", l: "RA", k: "circle", cx: 112, cy: 200, r: 15, lx: 112, ly: 204, avoid: 1, x: "Lateral, under the medial edge of brachioradialis, away from a needle from the medial side." },
      { id: "ua", t: "artery", n: "Ulnar artery", l: "UA", k: "circle", cx: 574, cy: 248, r: 14, lx: 574, ly: 252, avoid: 1, rec: "weak", c: 1, x: "Medial and deep, under flexor carpi ulnaris. Keep the needle superficial to it as it enters. In 22 forearms the ulnar artery joined the ulnar nerve in the forearm in all but one, where it joined only at the wrist." },
      { id: "pma", t: "artery", n: "Persistent median artery", l: "PMA", k: "circle", cx: 356, cy: 254, r: 7, lx: 356, ly: 274, avoid: 1, hide: 1, c: 14, x: "A small artery running beside the median nerve. It was found in 19 of 100 forearms scanned in 50 volunteers. Look for it with colour Doppler before the needle goes in." },
      { id: "un", t: "nerve", n: "Ulnar nerve", l: "UN", k: "circle", cx: 614, cy: 250, r: 16, lx: 614, ly: 254, bright: 1, wrong: 1, avoid: 1, c: 1,
        m: "Flexor carpi ulnaris and the ulnar half of flexor digitorum profundus above this level; in the hand the hypothenar muscles, the interossei, the medial two lumbricals and adductor pollicis",
        s: "The fingers spread and the little finger moves away from the ring finger: this is the ulnar nerve", mv: "fingerabd",
        wn: "This is the ulnar nerve, medial to the ulnar artery. Withdraw and aim laterally, towards the plane beneath flexor digitorum superficialis.",
        x: "Medial to the ulnar artery, at the medial edge of this view. A needle from the medial side passes superficial to it.",
        r3: { cap: "Finger abduction", who: "Ulnar nerve → interossei and the hypothenar muscles", re: "interossei of hand|digiti minimi (brevis )?of hand|adductor pollicis", move: "fingerabd", view: { move: 1, zoom: 0.8 },
          mus: ["Dorsal interossei", "Palmar interossei", "Abductor digiti minimi", "Adductor pollicis"],
          palsy: "Weak grip and finger spreading, and a numb little finger and ulnar side of the ring finger." } },
      { id: "mn", t: "nerve", n: "Median nerve", l: "MN", k: "circle", cx: 330, cy: 233, r: 20, lx: 330, ly: 237, bright: 1, rec: "strong", target: 1, c: 3,
        m: "The thenar muscles (abductor pollicis brevis, opponens pollicis and the superficial head of flexor pollicis brevis) and the lateral two lumbricals",
        s: "The thumb moves across the palm", mv: "thopp",
        x: "In the plane between flexor digitorum superficialis and profundus, seen as a bright honeycomb. In 54 healthy volunteers its upper border lay a mean of 1.17 cm deep at mid-forearm (range 0.69 to 1.78 cm), with a cross-sectional area of 0.06 cm².",
        r3: { cap: "Thumb opposition", who: "Median nerve at mid-forearm → the thenar muscles", re: THENAR + "|lumbricals of hand", move: "thopp", view: { move: 1, zoom: 0.8 },
          mus: HAND_MUS, palsy: "Weak thumb abduction and opposition, and a numb thumb, index, middle and radial half of the ring finger." } },
      { id: "rad", t: "bone", n: "Radius", l: "Radius", k: "path", d: "M0 312C40 300 100 300 140 312C152 338 144 368 116 380C76 392 30 390 0 384Z", cortex: "M0 312C40 300 100 300 140 312", lx: 64, ly: 350, x: "A bright line with a dark shadow beneath it. Too deep." },
      { id: "uln", t: "bone", n: "Ulna", l: "Ulna", k: "path", d: "M520 372C560 358 610 356 640 360V400H520Z", cortex: "M520 372C560 358 610 356 640 360", lx: 590, ly: 388, x: "A bright line with a dark shadow beneath it. Too deep." }
    ],
    groove: "M60 236C130 228 200 218 260 213C292 210 320 208 340 210C362 213 380 222 396 230C420 240 450 244 490 242C540 238 600 232 640 230V290C600 280 560 266 510 262C470 258 420 256 390 256C370 262 350 268 330 268C310 266 296 250 292 230C240 232 160 244 90 256C76 252 66 246 60 236Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the medial end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "Superficial veins and the cutaneous nerves of the forearm lie in this layer."],
      tri: ["Beneath the forearm fascia, outside the muscles", "Loose tissue over or between the superficial flexors. The median nerve lies deeper, beneath flexor digitorum superficialis."],
      groove: ["The plane between the two flexor layers", "Between flexor digitorum superficialis and profundus. The median nerve runs in this plane."],
      deep: ["Deep to the flexor muscles", "Too deep. The radius, the ulna and the interosseous membrane lie here."]
    },
    variants: [
      { n: "Usual arrangement", f: "81%", t: "No artery runs with the median nerve." },
      { n: "Persistent median artery", f: "19%", t: "A small artery runs beside the median nerve. It was found in 19 of 100 forearms scanned in 50 volunteers. Use colour Doppler before the needle goes in.", set: { pma: { hide: 0 } } }
    ], varRef: 14,
    targetNote: "This is the target: in the plane beside the median nerve, beneath flexor digitorum superficialis.",
    la: { "in": [338, 236, 46, 24], ex: [338, 236, 40, 20] },
    consensus: CONS, recLab: REC, refs: REFS(1), wrongLab: "Not the median nerve.", pressNote: PRESS,
    avoidNote: "Before the needle goes in, find and name these. The ulnar artery and nerve lie at the medial edge, under the needle's entry; an artery can run with the median nerve itself.",
    dopNote: "Scan the whole needle path in colour before the needle goes in. In one study about one forearm in five had an artery running with the median nerve. Red and blue give the direction of flow relative to the beam, not whether a vessel is an artery or a vein.",
    zoneNote: { fds: ["", "Inside flexor digitorum superficialis. The nerve lies beneath it: advance into the plane. "], fcu: ["", "Inside flexor carpi ulnaris. "], fdp: ["warn", "Too deep: inside flexor digitorum profundus, beneath the nerve. Withdraw. "], fpl: ["warn", "Too deep and lateral: inside flexor pollicis longus. Withdraw. "], fcr: ["", "Too superficial and lateral. "], pl: ["", "Too superficial. "], br: ["", "Too lateral. "] },
    wrongNote: "Withdraw and redirect towards the median nerve.",
    inj: {
      skin: "A skin wheal only. The nerve lies more than a centimetre deeper.",
      tri: "The fluid spreads beneath the forearm fascia, superficial to the muscles. It does not reach the median nerve.", triZ: [],
      z: { fds: ["The fluid swells inside flexor digitorum superficialis, above the plane. Advance into the plane beside the nerve.", 22, 12], fcu: ["The fluid swells inside flexor carpi ulnaris, far from the nerve.", 20, 12], fdp: ["The fluid swells inside flexor digitorum profundus, beneath the nerve. Withdraw a little.", 18, 10], fpl: ["The fluid swells inside flexor pollicis longus. Withdraw.", 18, 10], fcr: ["The fluid swells inside flexor carpi radialis.", 18, 10], pl: ["The fluid swells inside palmaris longus.", 14, 8], br: ["The fluid swells inside brachioradialis, far from the nerve.", 18, 10] }, ex: "none",
      deep: "Too deep. Withdraw towards the plane.",
      far: [62, "The fluid opens the plane between the flexor layers but too far from the nerve to surround it. Move the tip closer to the nerve."],
      good: { "in": "The fluid opens the plane between the two flexor layers and spreads round the median nerve.", ex: "The fluid spreads round the median nerve." },
      tail: "In 11 volunteers the mid-forearm was judged a convenient place to block the median nerve: easy to see, with all its terminal branches still to come and little risk to vessels.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the medial end of the probe, in plane, superficial to the ulnar artery and nerve." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "fcu+10", say: "Into flexor carpi ulnaris. The stimulator goes on at 1.0 mA: no twitch yet.", on: 1, ma: 1, hold: 2600 },
      { to: "pre+2", pre: "Through flexor digitorum superficialis, then the ", fas: "pre", hold: 3200 },
      { to: "L-2", say: "The tip lies in the plane beside the median nerve. The thumb moves across the palm: the median nerve is answering.", hold: 2800 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+10", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The plane opens and the fluid spreads round the nerve.", inject: 1, vol: 5, hold: 4200 },
      { say: "An artery runs with the median nerve in about one forearm in five: open Variations, above the image, and scan in colour before you needle.", flash: 1, hold: 4800 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right forearm and hand", view: { body: "forearm" }, not: "^$",
      level: ["At mid-forearm", "The anterior interosseous nerve left the median nerve a mean of 5.2 cm below the epicondyles in 50 limbs, always before the arch of flexor digitorum superficialis. At mid-forearm it has already gone, with the branches to pronator teres, flexor carpi radialis and palmaris longus.", 6] },
    cover: {
      nerves: { "Median nerve": "yes" }, skinTitle: SKIN_TITLE,
      dermL: [["Median", "Palm side of the thumb, index and middle fingers and the radial half of the ring finger", "yes"], ["PCB", "Skin of the palm and thenar eminence (palmar cutaneous branch, which usually leaves the nerve below mid-forearm)", "yes"]].concat(SPARED_SKIN),
      groups: [{ re: THENAR, k: 5 }, { re: "lumbricals of hand", k: 6 }],
      myoTitle: "Motor block at this level",
      myo: [["PT", "Pronation", "Pronator teres: branches leave near the elbow", "no"],
        ["FCR, PL", "Wrist flexion", "Flexor carpi radialis and palmaris longus: branches leave in the cubital fossa", "no"],
        ["FDS", "Flexion of the fingers at the middle joints", "Flexor digitorum superficialis: accessory distal branches in 8 of 50 limbs", "no"],
        ["AIN", "Flexion of the thumb tip and the index fingertip", "Flexor pollicis longus, flexor digitorum profundus (index and middle), pronator quadratus", "no"],
        ["Thenar", "Thumb abduction and opposition", "Abductor pollicis brevis, opponens pollicis, flexor pollicis brevis (superficial head)", "yes"],
        ["Lumbricals", "Flexion at the knuckles of the index and middle fingers", "The lateral two lumbricals", "yes"],
        ULNAR_MYO],
      myoNote: MYO_NOTE,
      osteo: [["Distal radioulnar joint: supplied by the anterior interosseous nerve, which has left above this level", "no", 24],
        ["Wrist joint: palmar cutaneous branch in 10 of 14 specimens; three other nerves also supply it", "part", 24],
        ["Thumb carpometacarpal joint: recurrent (thenar) branch in 10 of 10 specimens; other nerves also supply it", "part", 25]],
      view: { body: "forearm" }, peel: { c: [-242, -95, 930], r: 380 },
      level: ["Why this level", "In 50 limbs the distal branch to flexor digitorum superficialis arose distal to the anterior interosseous nerve in 38 and at the same level in 5. By mid-forearm the branches to the forearm muscles have usually left, so wrist and finger flexion are kept while the thenar muscles and the skin are blocked.", 9],
      cites: { derm: [10, 11, 12], myo: [4, 6, 9], osteo: [24, 25] }, note: NOTE }
  };

  var wrist = {
    title: "Median nerve block above the wrist: in-plane from the medial side, proximal to the carpal tunnel",
    scanTitle: "Sonoanatomy above the wrist", mm: 0.06, ori: ["Lateral", "Medial"], alts: ALTS, altLabel: "Level", no3d: 1,
    entry: [640, 52], target: [390, 128],
    fascia: [
      { id: "inv", n: "Skin (dermis)", d: "M0 60C160 58 320 59 480 60C560 60 610 59 640 58", t: "The dermis, a bright band just under the probe. The needle gives as it passes through it." },
      { id: "pre", n: "Forearm (antebrachial) fascia", d: "M0 100C80 96 160 94 240 96C300 98 360 100 420 100C500 100 570 98 640 96", t: "The deep fascia, only a few millimetres under the skin here. The median nerve lies beneath it. The palmar cutaneous branch pierces it between flexor carpi radialis and palmaris longus." }
    ],
    shapes: [
      { id: "rv", t: "vein", n: "Radial vein (vena comitans)", l: "", k: "ellipse", cx: 62, cy: 124, rx: 8, ry: 5, lx: 62, ly: 124, x: "A thin-walled vein beside the radial artery. It flattens under probe pressure." },
      { id: "ra", t: "artery", n: "Radial artery", l: "RA", k: "circle", cx: 96, cy: 128, r: 18, lx: 96, ly: 132, avoid: 1, rec: "weak", x: "Lateral to the flexor carpi radialis tendon. Pulsatile and not compressible. A needle from the medial side stays well away from it." },
      { id: "fcr", t: "muscle", n: "Flexor carpi radialis tendon", l: "FCR", k: "ellipse", cx: 222, cy: 122, rx: 30, ry: 20, lx: 222, ly: 126, rec: "strong", c: 12, x: "A tendon, drawn here in muscle colour; on a real scan it is bright and fibrillar. In 30 volunteers the palmar cutaneous branch ran along its ulnar edge, inside its sheath, before piercing the fascia between it and palmaris longus." },
      { id: "pl", t: "muscle", n: "Palmaris longus tendon", l: "PL", k: "ellipse", cx: 352, cy: 110, rx: 24, ry: 8, lx: 352, ly: 113, rec: "weak", x: "A thin superficial tendon above the median nerve, drawn here in muscle colour." },
      { id: "fds", t: "muscle", n: "Flexor digitorum superficialis", l: "FDS", k: "path", d: "M412 138C440 122 500 110 560 108C600 107 624 106 640 106V214C580 220 500 218 446 210C418 198 404 176 402 158C402 150 406 142 412 138Z", lx: 530, ly: 166, rec: "strong", x: "Muscle and tendons medial to the median nerve. Every forearm muscle supplied by the median nerve, this one included, has its branches above this level." },
      { id: "fpl", t: "muscle", n: "Flexor pollicis longus", l: "FPL", k: "path", d: "M200 176C240 166 290 172 318 184C332 202 328 224 306 236C270 246 226 242 204 228C192 212 192 190 200 176Z", lx: 262, ly: 210, x: "Deep and lateral to the nerve. Supplied by the anterior interosseous nerve, which left the median nerve near the elbow." },
      { id: "fdp", t: "muscle", n: "Flexor digitorum profundus", l: "FDP", k: "path", d: "M336 236C376 222 440 218 520 222C580 224 620 226 640 228V286C580 290 480 290 400 284C360 280 334 264 336 236Z", lx: 500, ly: 256, x: "The deep flexor, beneath the nerve." },
      { id: "pq", t: "muscle", n: "Pronator quadratus", l: "PQ", k: "path", d: "M40 284C140 276 260 274 380 290C460 298 560 298 640 296V330C540 334 420 332 300 322C200 314 110 312 40 318Z", lx: 300, ly: 306, x: "Lies on the radius and ulna in the distal forearm. Supplied by the anterior interosseous nerve." },
      { id: "mn2", t: "nerve", n: "Median nerve (ulnar part of a high division)", l: "MN", k: "circle", cx: 372, cy: 152, r: 15, lx: 372, ly: 156, bright: 1, target: 1, hide: 1, c: 13,
        m: "Usually the digital nerves to the middle and ring fingers",
        s: "No visible twitch: this part is mainly sensory",
        x: "A high division: the median nerve already split into two parts above the carpal tunnel. Found in 7 of 246 hands explored at operation. Both parts need local anaesthetic round them.",
        r3: { cap: "Sensory part of the median nerve", who: "Ulnar part of a divided median nerve → the digital nerves", re: "lumbricals of hand", view: { body: "hand" },
          mus: ["Lumbricals"], palsy: "Numbness of the fingers it supplies." } },
      { id: "mn", t: "nerve", n: "Median nerve", l: "MN", k: "circle", cx: 330, cy: 146, r: 23, lx: 330, ly: 150, bright: 1, rec: "strong", target: 1, c: 13,
        m: "The thenar muscles (abductor pollicis brevis, opponens pollicis and the superficial head of flexor pollicis brevis) and the lateral two lumbricals",
        s: "The thumb lifts away from the palm", mv: "thabd",
        x: "Beneath the forearm fascia, between the flexor carpi radialis tendon laterally and flexor digitorum superficialis medially, with palmaris longus above it. Accessory branches arose proximal to the carpal tunnel in 4 of 246 hands at operation; otherwise the thenar branch and the digital nerves are all still inside the nerve here.",
        r3: { cap: "Thumb abduction", who: "Median nerve above the wrist → the thenar muscles", re: THENAR + "|lumbricals of hand", move: "thabd", view: { move: 1, zoom: 0.8 },
          mus: HAND_MUS, palsy: "Weak thumb abduction and opposition, and a numb thumb, index, middle and radial half of the ring finger." } },
      { id: "rad", t: "bone", n: "Radius", l: "Radius", k: "path", d: "M0 334C80 322 180 322 280 338C296 360 294 384 284 400H0Z", cortex: "M0 334C80 322 180 322 280 338", lx: 130, ly: 368, x: "A bright line with a dark shadow beneath it. Too deep." },
      { id: "uln", t: "bone", n: "Ulna", l: "Ulna", k: "path", d: "M470 356C520 342 590 340 640 344V400H470Z", cortex: "M470 356C520 342 590 340 640 344", lx: 560, ly: 380, x: "A bright line with a dark shadow beneath it. Too deep." }
    ],
    groove: "M0 100C80 96 160 94 240 96C300 98 360 100 420 100C500 100 570 98 640 96V112C600 110 520 112 470 118C430 126 410 134 404 150C404 178 420 200 446 212C420 220 380 226 340 236C320 240 300 238 290 232C260 240 220 240 200 228C180 210 180 180 200 170C160 168 120 160 60 160C30 160 10 164 0 168Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the medial end of the probe, in plane."],
      subcut: ["In the skin", "The tip is still in the dermis. A skin wheal only if you inject here."],
      tri: ["Subcutaneous fat", "Above the forearm fascia. Superficial veins and cutaneous nerves lie here; the median nerve lies beneath the fascia."],
      groove: ["Beneath the forearm fascia, beside the median nerve", "The space round the median nerve, between the tendons."],
      deep: ["Deep to the flexors", "Too deep. Pronator quadratus and the bones lie here."]
    },
    variants: [
      { n: "Usual arrangement", f: "", t: "A single median nerve above the carpal tunnel." },
      { n: "High division", f: "7 of 246", t: "The median nerve has already divided into two parts above the carpal tunnel. It was found in 7 of 246 hands explored at operation. Both parts need local anaesthetic round them.", set: { mn: { cx: 318, cy: 142, r: 18, lx: 318, ly: 146 }, mn2: { hide: 0 } } }
    ], varRef: 13,
    targetNote: "This is the target: beneath the fascia, medial to the nerve, with the tendons on either side.",
    la: { "in": [334, 146, 44, 34], ex: [334, 146, 40, 30] },
    consensus: CONS, recLab: REC, refs: REFS(17), wrongLab: "Not the median nerve.", pressNote: PRESS,
    avoidNote: "Before the needle goes in, find and name these. The radial artery lies lateral to flexor carpi radialis; the ulnar artery and nerve lie medial, beyond the edge of this view.",
    dopNote: "Scan the whole needle path in colour before the needle goes in. The radial artery lies lateral to flexor carpi radialis. Red and blue give the direction of flow relative to the beam, not whether a vessel is an artery or a vein.",
    zoneNote: { fds: ["", "Inside flexor digitorum superficialis, medial to the nerve. Withdraw a little, into the space beside the nerve. "], fcr: ["warn", "Inside the flexor carpi radialis tendon. Withdraw. "], pl: ["warn", "Inside the palmaris longus tendon. Withdraw. "], fpl: ["warn", "Too deep: inside flexor pollicis longus. Withdraw. "], fdp: ["warn", "Too deep: beneath the nerve. Withdraw. "], pq: ["warn", "Far too deep. Withdraw. "] },
    wrongNote: "Withdraw and redirect towards the median nerve.",
    inj: {
      skin: "Intradermal: a skin wheal only.",
      tri: "Subcutaneous: the fluid stays above the forearm fascia. The median nerve lies beneath it.", triZ: [],
      z: { fds: ["The fluid swells inside flexor digitorum superficialis, medial to the nerve. Withdraw a little into the space beside the nerve.", 18, 10], fcr: ["The tendon resists and the fluid will not flow freely. Withdraw.", 8, 5], pl: ["The tendon resists and the fluid will not flow freely. Withdraw.", 8, 4], fpl: ["The fluid swells inside flexor pollicis longus, deep to the nerve. Withdraw.", 16, 9], fdp: ["The fluid swells inside flexor digitorum profundus, deep to the nerve. Withdraw.", 16, 9], pq: ["The fluid swells inside pronator quadratus. Far too deep.", 16, 8] }, ex: "none",
      deep: "Too deep. Withdraw towards the nerve.",
      far: [66, "The fluid is beneath the fascia but too far from the nerve to surround it. Move the tip closer to the nerve."],
      good: { "in": "The fluid spreads beneath the forearm fascia, round the median nerve.", ex: "The fluid spreads round the median nerve." },
      tail: "For carpal tunnel release, wrist blocks with 4 mL of mepivacaine 1.5% on each nerve succeeded in 93% of 60 patients, with ultrasound or with nerve stimulation.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the medial end of the probe, in plane, close to the skin." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "pre+2", pre: "Subcutaneous fat, then the ", fas: "pre", hold: 3000 },
      { to: "L-2", say: "Beneath the fascia, medial to the nerve. With the stimulator at 1.0 mA the thumb lifts away from the palm: the median nerve is answering.", on: 1, ma: 1, hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+12", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure and watch the fluid spread round the nerve, between the tendons.", inject: 1, vol: 5, hold: 4200 },
      { say: "Occasionally the nerve has already divided above the carpal tunnel: open Variations, above the image.", flash: 1, hold: 4400 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right wrist and hand", view: { body: "hand" }, not: "^$",
      level: ["Above the wrist", "In 30 volunteers the palmar cutaneous branch left the radial side of the median nerve a mean of 4.7 cm above the line between the styloid processes.", 12] },
    cover: {
      nerves: { "Median nerve": "part" }, skinTitle: SKIN_TITLE,
      dermL: [["Median", "Palm side of the thumb, index and middle fingers and the radial half of the ring finger", "yes"], ["PCB", "Skin of the palm and thenar eminence (palmar cutaneous branch, which usually leaves above this level: infiltrate it separately)", "no"]].concat(SPARED_SKIN),
      groups: [{ re: THENAR, k: 5 }, { re: "lumbricals of hand", k: 6 }],
      myoTitle: "Motor block at this level",
      myo: [["Forearm", "Pronation and wrist and finger flexion", "Every forearm muscle supplied by the median nerve: its branches leave above this level", "no"],
        ["Thenar", "Thumb abduction and opposition", "Abductor pollicis brevis, opponens pollicis, flexor pollicis brevis (superficial head)", "yes"],
        ["Lumbricals", "Flexion at the knuckles of the index and middle fingers", "The lateral two lumbricals", "yes"],
        ULNAR_MYO],
      myoNote: MYO_NOTE,
      osteo: [["Distal radioulnar joint: supplied by the anterior interosseous nerve, which has left above this level", "no", 24],
        ["Wrist joint: its median supply is the palmar cutaneous branch (10 of 14 specimens), which usually leaves above this level", "no", 24],
        ["Thumb carpometacarpal joint: recurrent (thenar) branch in 10 of 10 specimens; other nerves also supply it", "part", 25]],
      view: { body: "hand" }, peel: { c: [-262, -115, 815], r: 230 },
      level: ["Why this level", "Only the thenar branch and the digital nerves are still inside the median nerve here, so every forearm muscle is spared. The palmar cutaneous branch left a mean of 4.7 cm above the line between the styloid processes in 30 volunteers, so the skin of the palm may be spared.", 12],
      cites: { derm: [10, 12, 35], myo: [13, 6], osteo: [24, 25] }, note: NOTE }
  };

  var X = (window.NORA_BP = window.NORA_BP || {});
  X.median_elbow = elbow; X.median_forearm = forearm; X.median_wrist = wrist;
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registries median_elbow, median_forearm and median_wrist:
   each gets a stim object keyed by shape id with the block-level fields beside them; mount() moves the per-nerve records onto the shapes
   (stim-format.md section 4). Reference numbers (ref:N) are those on median-nerve.html: 15 Dufour 2010, 17 Macaire 2008, 26 Bigeleisen 2009,
   27 Perlas 2006. Named sources beyond the page are given in full (block-check source verification, 7 December 2026, record median-nerve.html).
   The response at the wrist is named by no source read (ref 17 used 'sensory-motor nerve stimulation' without naming the twitch): the wrist
   records say so. Thresholds are a teaching model except where ref 15 is quoted. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.median_elbow) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var SEHMBI = { short: "Sehmbi 2015", cite: "Sehmbi H, Madjdpour C, Shah UJ, Chin KJ. Ultrasound guided distal peripheral nerve block of the upper limb: a technical review. J Anaesthesiol Clin Pharmacol 2015; 31: 296-307.", url: "https://doi.org/10.4103/0970-9185.161654" };
  var OREB = { short: "Orebaugh 2006", cite: "Orebaugh SL, Pennington S. Variant location of the musculocutaneous nerve during axillary nerve block. J Clin Anesth 2006; 18: 541-4.", url: "https://doi.org/10.1016/j.jclinane.2006.03.010" };
  var NBE = { short: "nerveblocks.co.uk, elbow page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: elbow block (reached from nerveblocks.co.uk; dated 2009). Stimulator at 0.5 mA; median: finger flexion and wrist flexion (the page also says 'supination', which is anatomically wrong for the median nerve and is not used here); ulnar: finger flexion on the ulnar side and ulnar deviation of the wrist; radial: finger extension; no twitch below 0.2 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/Elbow%20block.htm" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5;
  var THR_E = "Teaching model: 0.3 mA at contact, rising with the square of the distance. At the elbow, 100 blocks were placed with a twitch at 0.5 mA or less (2 Hz, 0.1 ms) and the nerve swelled by 75% or more in 43 of them: a twitch at 0.5 mA or less did not keep the injection out of the nerve (ref 15).";
  var THR_D = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No threshold study exists at this nerve; the 0.2 mA warning was measured at the trunks (ref 26).";
  function rec(thr, responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: thr, responses: responses, sources: sources }; }
  var ULN_WRONG = { movement: "The fingers spread and the little finger moves away from the ring finger", muscles: "interossei, abductor digiti minimi", nerve: "ulnar nerve", roots: "C8, T1", acceptable: false, move: "fingerabd", sketch: "generic",
    action: "this is the ulnar nerve, medial to the ulnar artery: withdraw and aim laterally, towards the plane beneath flexor digitorum superficialis",
    note: "Flaring of the fingers, thumb adduction and little finger flexion are ulnar nerve responses (Neal 2009; Sehmbi 2015). No source names this as a response to reject for this block: the position follows from the anatomy." };
  P.median_elbow.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "At the elbow the stimulator is set at 0.5 mA from the start (nerveblocks.co.uk); the end point in 100 stimulator-guided blocks was a twitch at 0.5 mA or less at 2 Hz and 0.1 ms (ref 15). Reduce the current so that there is no twitch below 0.2 mA (nerveblocks.co.uk). A twitch at 0.5 mA or less did not keep the injection out of the nerve: it swelled by 75% or more in 43 of 100 (ref 15). No twitch does not prove distance (ref 27).",
    sources: ["ref:15", "ref:26", "ref:27", NBE, NEAL],
    mn: rec(THR_E, [
      { movement: "Wrist flexion", muscles: "flexor carpi radialis, palmaris longus", nerve: "median nerve", roots: "C6, C7", acceptable: true, move: "wristflex", sketch: "wristflex",
        note: "Finger flexion and wrist flexion are the median nerve's responses at the elbow (nerveblocks.co.uk); pronation, wrist flexion and thumb opposition in general (Neal 2009)." },
      { movement: "Finger flexion", muscles: "flexor digitorum superficialis, flexor digitorum profundus (index and middle fingers, through the anterior interosseous nerve)", nerve: "median nerve", roots: "C7, C8, T1", acceptable: true, move: "fingerflex", sketch: "fingerflex",
        note: "Finger flexion is the response named for the median nerve above the elbow (Sehmbi 2015)." },
      { movement: "Forearm pronation", muscles: "pronator teres", nerve: "median nerve", roots: "C6, C7", acceptable: true, move: "pro", sketch: "generic",
        note: "Reported as the median response when the needle moved from the musculocutaneous nerve to a median nerve lying with it in the axilla (Orebaugh 2006); the player shows it at the elbow." }
    ], ["ref:15", NBE, NEAL, SEHMBI, OREB, ROOTS])
  };
  P.median_forearm.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "No source gives a current for the mid-forearm. The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz, as at the elbow (nerveblocks.co.uk). The branches to pronator teres, the wrist flexors and flexor digitorum superficialis leave the nerve at and just below the elbow, and the anterior interosseous nerve soon after, so the twitch here comes mainly from the hand. A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 26); no twitch does not prove distance (ref 27).",
    sources: ["ref:26", "ref:27", NBE, SEHMBI, NEAL],
    mn: rec(THR_D, [
      { movement: "Thumb opposition, with flexion of the index and middle fingers", muscles: "the thenar muscles (abductor pollicis brevis, opponens pollicis, the superficial head of flexor pollicis brevis), the first and second lumbricals; flexor digitorum superficialis if its branches have not yet left", nerve: "median nerve", roots: "C8, T1 (thenar muscles and lumbricals); C7, C8, T1 (flexor digitorum superficialis)", acceptable: true, move: "thopp", sketch: "thopp",
        note: "Sources differ in wording: finger flexion is the response named for the median nerve at the mid-forearm (Sehmbi 2015); thumb opposition is named for the nerve in general (Neal 2009). The player shows the thumb moving across the palm because at this level most forearm branches have left. No source names a response for this block itself." }
    ], [SEHMBI, NEAL, NBE, ROOTS]),
    un: rec(THR_D, [ULN_WRONG], [NEAL, SEHMBI, ROOTS])
  };
  P.median_wrist.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "Wrist blocks placed with a stimulator succeeded as often as with ultrasound, 93% each (ref 17), but the trial's abstract says only that 'sensory-motor nerve stimulation' was used and does not name the twitch accepted or the current. The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz, a teaching choice. At the wrist the median nerve still carries the recurrent motor branch to the thenar muscles and the branches to the first two lumbricals (standard anatomy). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 26); no twitch does not prove distance (ref 27).",
    sources: ["ref:17", "ref:26", "ref:27", NEAL],
    mn: rec(THR_D, [
      { movement: "Thumb abduction: the thumb lifts away from the palm", muscles: "abductor pollicis brevis, opponens pollicis, the superficial head of flexor pollicis brevis (through the recurrent branch), the first and second lumbricals", nerve: "median nerve", roots: "C8, T1", acceptable: true, move: "thabd", sketch: "thopp",
        note: "No source read names the twitch at the wrist (ref 17 does not give it). Thumb opposition is the response named for the median nerve in general (Neal 2009); the movement shown follows from the muscles the nerve still supplies below the forearm branches (standard anatomy). Marked for Dr Mohanraj's decision." }
    ], ["ref:17", NEAL, ROOTS]),
    mn2: { threshold_mA: MODEL, slope: SLOPE, limit_mm: 0, pulse_ms: 0.1, threshold_note: "No response at any distance: this part of a high division is mainly sensory. Inside it the engine still shows the 0.2 mA warning.",
      responses: [
        { movement: "None visible: a sensory part of the nerve", muscles: "none: this part usually carries the digital nerves to the middle and ring fingers", nerve: "median nerve, ulnar part of a high division", roots: "C7, C8", acceptable: false, sketch: "generic",
          action: "withdraw: the tip is inside the nerve",
          note: "A high division of the median nerve is a variant; its ulnar part is mainly sensory at the wrist (standard anatomy, the scene's description). No source read describes stimulation of it." }
      ],
      sources: [ROOTS] }
  };
})();
