/* NORA² axillary brachial plexus block: schematic player + 3D second screen.
   Two full blocks linked by alts (altLabel "Injection"): "axillary" (perivascular injection at 6 o'clock beneath the artery)
   and "axillary_mc" (the separate musculocutaneous injection in coracobrachialis). Reference numbers are those on axillary-plexus.html.
   Geometry: transverse view across the proximal medial arm. Left of the image = posterior (triceps side), right = anterior
   (biceps side), top = skin (medial), bottom = deep (lateral). mm per px 0.0952 (default).
   Depths and artery-to-nerve distances follow Patil 2024 (ref 4, shoulder and elbow at 90°): skin to artery 0.8 cm, median 0.8,
   ulnar 0.9, radial 1.1, musculocutaneous 1.8 cm; artery to median 0.4, ulnar 0.5, radial 0.5, musculocutaneous 1.4 cm.
   Nerve sectors follow Retzl 2001 (ref 2). Vein positions, the conjoint tendon, triceps, coracobrachialis and the humerus are
   schematic, not drawn from a cited measurement.
   Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  var C = function (n) { return '<a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* muscles supplied by each nerve (BodyParts3D names, right side), as on the infraclavicular and costoclavicular blocks */
  var MED = "pronator teres|flexor carpi radialis|palmaris longus|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|pronator quadratus|abductor pollicis brevis|opponens pollicis|superficial head of flexor pollicis brevis",
    ULN = "flexor carpi ulnaris|flexor digitorum profundus|adductor pollicis|deep head of flexor pollicis brevis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand",
    RADX = "anconeus|brachioradialis|extensor carpi radialis|supinator|^extensor digitorum$|extensor digiti minimi|abductor pollicis longus|extensor pollicis|extensor indicis",
    RAD = "triceps brachii|" + RADX,
    MCN = "biceps brachii|\\bbrachialis";
  var ALTS = [["axillary", "Perivascular (6 o'clock)"], ["axillary_mc", "Musculocutaneous"]];
  var hand = {};
  ["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate"].forEach(function (b) { hand["right " + b] = "yes"; });
  ["first", "second", "third", "fourth", "fifth"].forEach(function (m) { hand["right " + m + " metacarpal bone"] = "yes"; });
  hand["proximal phalanx of right thumb"] = hand["distal phalanx of right thumb"] = "yes";
  ["index finger", "middle finger", "ring finger", "little finger"].forEach(function (f) { ["proximal", "middle", "distal"].forEach(function (p) { hand[p + " phalanx of right " + f] = "yes"; }); });
  var bonesFor = function (arm) { var b = { "right humerus": "part", "right radius": arm, "right ulna": arm }; /* uncovered bones left out: the 3D viewer labels any listed bone that is not "yes" as partly covered */ for (var k in hand) b[k] = "yes"; return b; };

  var fascia = function () { return [
    { id: "inv", n: "Deep fascia of the arm", d: "M0 70C200 66 420 64 640 68", t: "The deep fascia beneath the subcutaneous fat. The first layer the needle meets." },
    { id: "pre", n: "Fascia around the neurovascular bundle", res: 12, d: "M0 80C80 79 160 78 250 82C290 84 320 85 340 88C356 91 368 95 376 100C386 108 394 124 400 140C406 158 412 172 420 182C432 194 446 199 470 202C520 205 590 203 640 202", t: "A thin layer around the artery, the veins and the median, ulnar and radial nerves. The musculocutaneous nerve is usually outside it, in coracobrachialis." }
  ]; };

  var shapes = function () { var s = [
    { id: "bic", t: "muscle", n: "Biceps brachii (short head)", l: "BIC", k: "path", d: "M350 68C450 65 560 65 640 67V199C600 200 560 201 520 201C490 200 465 198 450 195C436 190 426 184 420 177C412 166 408 157 405 147C400 134 394 122 390 113C384 104 376 97 368 92C360 86 354 78 350 68Z", lx: 540, ly: 132, rec: "weak", x: "On the anterior side of the bundle, just beneath the deep fascia. The needle crosses it on the way in." },
    { id: "cb", t: "muscle", n: "Coracobrachialis", l: "CB", k: "path", d: "M404 196C430 200 456 206 500 210C560 212 610 210 640 208V300C600 306 520 304 470 296C430 288 398 270 390 246C386 224 392 206 404 196Z", lx: 560, ly: 262, rec: "weak", x: "Deep to biceps, on the anterior side of the bundle. The musculocutaneous nerve usually runs inside it." },
    { id: "tri", t: "muscle", n: "Triceps brachii", l: "TRI", k: "path", d: "M0 98C50 96 100 96 126 100C134 140 137 175 140 210C180 206 220 202 262 201C300 203 330 206 356 198C368 250 362 330 346 400H0Z", lx: 70, ly: 300, x: "Behind the bundle, on the posterior side of the arm." },
    { id: "ct", t: "muscle", n: "Conjoint tendon of latissimus dorsi and teres major", l: "CT", k: "path", d: "M140 196C190 188 230 184 260 183C300 183 330 188 356 198C330 206 300 203 262 201C220 202 180 206 140 210Z", lx: 176, ly: 228, rec: "strong", x: "A bright band deep to the bundle. The radial nerve usually lies on it. It has been described as an important landmark for the ultrasound-guided axillary block." + C(7) },
    { id: "hum", t: "bone", n: "Humerus", l: "HUM", k: "path", d: "M330 400C352 352 410 320 480 312C556 304 612 312 640 320V400Z", cortex: "M330 400C352 352 410 320 480 312C556 304 612 312 640 320", lx: 560, ly: 348, rec: "weak", x: "Deep to coracobrachialis. A needle that reaches it has gone too deep.", hit: ["Humerus", "Stop. The tip is on the humerus. Withdraw."] },
    { id: "av", t: "vein", n: "Axillary vein", l: "V", k: "ellipse", cx: 188, cy: 96, rx: 24, ry: 11, lx: 188, ly: 100, avoid: 1, rec: "strong", x: "Compressible: it flattens under light probe pressure. Vein positions in this drawing are schematic." },
    { id: "v2", t: "vein", n: "Small vein beside the artery", l: "V", k: "ellipse", cx: 358, cy: 172, rx: 8, ry: 5, lx: 374, ly: 184, avoid: 1, x: "Another vein beside the artery. Ease the probe pressure and look again before the needle goes in." },
    { id: "aa", t: "artery", n: "Axillary artery", l: "AA", k: "circle", cx: 300, cy: 135, r: 26, lx: 300, ly: 139, avoid: 1, rec: "strong", x: "Round and pulsatile. With the shoulder and elbow at 90°, it lay a mean of 0.8 cm from the skin in 36 volunteers. The nerves are arranged around it.", c: 4 },
    { id: "med", t: "nerve", n: "Median nerve", l: "M", k: "circle", cx: 340, cy: 124, r: 10, lx: 362, ly: 122, rec: "strong", target: 1, bright: 1, m: "The wrist and finger flexors and the thenar muscles", s: "Thumb opposes, wrist and fingers flex", mv: "thopp", x: "Anteromedial to the artery in 30% of 69 volunteers and posteromedial in 26%; this drawing shows the anteromedial position." + C(2) + " A mean of 0.4 cm from the artery." + C(4), c: 2 },
    { id: "uln", t: "nerve", n: "Ulnar nerve", l: "U", k: "circle", cx: 248, cy: 134, r: 10, lx: 222, ly: 130, rec: "strong", target: 1, bright: 1, m: "Flexor carpi ulnaris, the medial part of flexor digitorum profundus and most of the small muscles of the hand", s: "Fingers spread and close", mv: "fingerabd", x: "Posteromedial to the artery in 59% of 69 volunteers, the most constant position of the three." + C(2) + " A mean of 0.5 cm from the artery." + C(4), c: 2 },
    { id: "rad", t: "nerve", n: "Radial nerve", l: "R", k: "circle", cx: 261, cy: 166, r: 10, lx: 236, ly: 172, rec: "strong", target: 1, bright: 1, m: "Triceps and the wrist, finger and thumb extensors", s: "Wrist and fingers extend", mv: "wristext", x: "Posterolateral to the artery (deep, on the triceps side) in 38% of 69 volunteers, and anterolateral in 20%." + C(2) + " It usually lies on the conjoint tendon. Changing the arm position did not make it easier to see." + C(8), c: 2 },
    { id: "mcn", t: "nerve", n: "Musculocutaneous nerve", l: "MCN", k: "circle", cx: 413, cy: 232, r: 10, lx: 444, ly: 244, rec: "strong", bright: 1, m: "Biceps and brachialis", s: "Elbow flexes", mv: "elbowflex", x: "Usually inside coracobrachialis, away from the artery. It lay outside the muscle in 22% of 387 blocks." + C(5) + " It needs its own injection: choose Musculocutaneous under Injection, above the image.", c: 5 }
  ];
    var by = {}; s.forEach(function (q) { by[q.id] = q; });
    by.med.r3 = { cap: "Thumb opposition, with wrist and finger flexion", who: "Median nerve", re: MED, move: "thopp", view: { move: 1, zoom: 0.8 },
      mus: ["Opponens pollicis", "Abductor pollicis brevis", "Flexor carpi radialis", "Flexor digitorum superficialis", "Flexor pollicis longus", "Pronator teres"],
      palsy: "Weak thumb opposition, and weak wrist, finger and thumb flexion; numb palm, thumb, index, middle and half the ring finger." };
    by.uln.r3 = { cap: "Finger abduction and adduction", who: "Ulnar nerve", re: ULN, move: "fingerabd", view: { move: 1, zoom: 0.8 },
      mus: ["Dorsal and palmar interossei", "Adductor pollicis", "Abductor digiti minimi", "Flexor carpi ulnaris", "Flexor digitorum profundus (medial part)"],
      palsy: "Weak finger spreading and closing, and weak grip and pinch; numb little finger, half the ring finger and the inner hand." };
    by.rad.r3 = { cap: "Wrist and finger extension", who: "Radial nerve", re: RAD, move: "wristext", view: { move: 1, zoom: 0.8 },
      mus: ["Extensor carpi radialis longus and brevis", "Extensor digitorum", "Extensor pollicis longus", "Brachioradialis", "Triceps brachii"],
      palsy: "Wrist drop and weak finger, thumb and elbow extension; numb back of the forearm and hand on the thumb side." };
    by.mcn.r3 = { cap: "Elbow flexion", who: "Musculocutaneous nerve", re: MCN, move: "elbowflex", view: { move: 1, zoom: 0.8 },
      mus: ["Biceps brachii", "Brachialis"],
      palsy: "Weak elbow flexion and supination; numb outer forearm." };
    return s; };

  var groove = "M130 82C200 76 280 80 340 88C366 94 384 106 394 124C404 146 410 170 404 192C384 202 352 204 330 202C300 196 270 192 240 192C200 194 160 198 130 200Z";
  var zones = {
    air: ["Above the skin", "The needle has not entered yet. Insert it on the biceps side of the probe, in plane."],
    subcut: ["Skin and subcutaneous tissue", "The first layer. The deep fascia of the arm lies beneath."],
    tri: ["Outside the fascia around the bundle", "Beneath the deep fascia of the arm, but outside the fascia around the artery, the veins and the nerves."],
    groove: ["Around the axillary artery", "Inside the fascia around the artery, the veins and the median, ulnar and radial nerves."],
    deep: ["Deep to the bundle", "Too deep. Withdraw towards the artery."]
  };
  var zoneNote = { bic: ["", "Keep going towards the artery. "], cb: ["", "The musculocutaneous nerve usually runs in this muscle. "], tri: ["", "Behind the bundle. "], ct: ["", "The radial nerve usually lies on this tendon. "], hum: ["warn", "Stop: the tip is on the humerus. Withdraw. "] };
  var refs = { stim: 28, sens: 29, press: 30, cons: 1, where: 15, dog: 31, last: 37 };
  var pressNote = "In patients having an interscalene block, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var refuse = "In embalmed cadavers, injection inside the median, radial and ulnar nerves started at a mean of 29.4, 27.3 and 17.9 psi, against 7.2, 8.3 and 6.7 psi just outside them." + C(32) + " In patients having an interscalene block, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var consensus = "The international consensus names the artery, the veins, the conjoint tendon and the four nerves as core structures for this block, with biceps, coracobrachialis and the humerus also recommended.";
  var avoidNote = "Before the needle moves, find the artery and the veins around it with colour Doppler and light probe pressure. Vessels lie close to every nerve here.";
  var sv = function (lev) { return { region: "Right arm", view: { body: "limb" }, level: lev }; };
  var dermBase = [["Median", "Palm, and the palmar thumb, index, middle and half the ring finger", "yes"],
    ["Ulnar", "Little finger, half the ring finger and the inner hand", "yes"],
    ["Radial", "Back of the forearm and hand on the thumb side", "yes"],
    ["Radial", "Back of the arm: the posterior cutaneous nerve of the arm leaves the radial nerve high in the axilla, and may leave above the injection", "part"],
    ["MCF", "Inner forearm: medial cutaneous nerve of the forearm, not tested separately in the trials cited", "part"]];
  var dermTail = [["Axillary", "Skin over the lower deltoid: the axillary nerve has already left the plexus", "no"],
    ["T1–2", "Inner upper arm: medial cutaneous nerve of the arm and intercostobrachial nerve, which need their own blocks", "no"]];
  var nervesBase = {
    "Median nerve": "yes", "Ulnar nerve": "yes",
    "Superficial branch of radial nerve": "yes",
    "Posterior cutaneous nerve of forearm (radial nerve)": "yes",
    "Inferior lateral cutaneous nerve of arm (radial nerve)": "yes",
    "Posterior cutaneous nerve of arm (radial nerve)": "part",
    "Medial cutaneous nerve of forearm": "part",
    "Superior lateral cutaneous nerve of arm (axillary nerve)": "no",
    "Medial cutaneous nerve of arm": "no",
    "Intercostobrachial nerve (T2)": "no",
    "Supraclavicular nerves (C3, C4)": "no"
  };
  var myoNote = "Triceps is shown pale: branches to it leave the radial nerve high in the axilla and may leave above the injection. Deltoid is not blocked: the axillary nerve has already left the plexus. There is no extensor carpi ulnaris in the 3D model.";
  var note = "Draft awaiting clinical sign-off (6 December 2026). The schematic, the 3D second screen and these skin, muscle and bone views follow the sources cited and have not yet been reviewed. The model colours whole cutaneous territories and whole bones: a pale one means it is covered in some patients only, or was not tested separately.";
  var tryIt = { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 };

  var N = (window.NORA_BP = window.NORA_BP || {});

  N["axillary"] = {
    title: "Axillary brachial plexus block: perivascular injection, in plane from the biceps side",
    scanTitle: "Sonoanatomy in the axilla",
    entry: [640, 54], target: [300, 166], ori: ["Posterior", "Anterior"], no3d: 1, alts: ALTS, altLabel: "Injection",
    fascia: fascia(), shapes: shapes(), groove: groove, zones: zones, zoneNote: zoneNote,
    wrongNote: "Redirect to 6 o'clock, beneath the artery.",
    targetNote: "This is the target: 6 o'clock, beneath the artery, between it and the radial nerve.",
    la: { "in": [300, 170, 44, 16] },
    consensus: consensus, refs: refs, pressNote: pressNote, avoidNote: avoidNote,
    variants: [
      { n: "Usual arrangement", t: "Median nerve anteromedial, ulnar nerve posteromedial and radial nerve posterolateral to the artery, with the musculocutaneous nerve in coracobrachialis. This drawing uses the commonest single position of each nerve. In 153 patients (reference 3) the order of the nerves around the artery never changed, but the commonest arrangement was seen in only 65%." },
      { n: "Radial nerve anterolateral", f: "20%", t: "In 20% of 69 volunteers the radial nerve lay anterolateral to the artery: deep, on the biceps side. It then lies close to a needle aimed at 6 o'clock from the biceps side.", set: { rad: { cx: 334, cy: 172, lx: 312, ly: 196 } } },
      { n: "Median nerve posteromedial", f: "26%", t: "In 26% of 69 volunteers the median nerve lay posteromedial to the artery, on the triceps side, close to the ulnar nerve.", set: { med: { cx: 278, cy: 98, lx: 290, ly: 82 } } }
    ], varRef: 2,
    inj: {
      skin: "A skin wheal only. The nerves lie beneath the deep fascia.",
      refuse: refuse,
      tri: "The fluid spreads outside the fascia around the artery and the nerves. Advance through the fascia before injecting.", triZ: [],
      z: { bic: ["The fluid swells inside biceps. The nerves lie deeper, around the artery.", 24, 10],
        cb: ["The fluid swells inside coracobrachialis. To block the musculocutaneous nerve, choose Musculocutaneous under Injection.", 22, 10],
        tri: ["The fluid swells inside triceps, behind the bundle. Withdraw and redirect to 6 o'clock beneath the artery.", 22, 10],
        ct: ["The fluid is in the conjoint tendon, beneath the radial nerve. Withdraw a little.", 18, 6] },
      deep: "Too deep. Withdraw to 6 o'clock, beneath the artery.",
      medial: [214, "The fluid is behind the bundle, on the triceps side of the ulnar nerve and away from the artery. Redirect to 6 o'clock beneath the artery."],
      far: [70, "The fluid is inside the fascia but away from the artery. Move closer to the artery before injecting."],
      good: { "in": "The fluid spreads beneath the artery and around it, towards the radial, ulnar and median nerves." },
      tail: "In a randomised trial, 24 mL at 6 o'clock beneath the artery, after 8 mL to the musculocutaneous nerve, worked as well as injecting each nerve separately (success 92% to 96%), with fewer needle passes and less paraesthesia, but more vascular punctures (24% against none)."
    },
    steps: [
      { to: 14, say: "The needle enters on the biceps side of the probe, in plane, and appears in the subcutaneous tissue." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+2", pre: "Through biceps, then the ", fas: "pre", hold: 3400 },
      { to: "pre+16", say: "Inside the fascia. The stimulator is on at 1.0 mA, and the thumb opposes as the needle passes beneath the median nerve. Keep going, beneath the artery.", on: 1, ma: 1, hold: 3000 },
      { to: "L-2", say: "The tip lies at 6 o'clock beneath the artery, near the radial nerve. The wrist and fingers extend at 1.0 mA: the radial nerve is answering.", hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+9", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The fluid spreads beneath the artery and around it, towards the median, ulnar and radial nerves.", inject: 1, vol: 20, hold: 4200 },
      { say: "The musculocutaneous nerve lies apart, in coracobrachialis, and needs its own injection: choose Musculocutaneous under Injection. Nerve positions also vary: open Variations, above the image.", flash: 1, hold: 5600 },
      tryIt
    ],
    sv: sv(["Axilla", "Here the median, ulnar and radial nerves lie around the artery. The musculocutaneous nerve has usually left for coracobrachialis, and the axillary nerve has already left the plexus.", 5]),
    cover: {
      nerves: (function () { var o = {}; for (var k in nervesBase) o[k] = nervesBase[k]; o["Lateral cutaneous nerve of forearm (musculocutaneous nerve)"] = "no"; return o; })(),
      skinTitle: "Cutaneous nerves",
      dermL: dermBase.concat([["MCN", "Outer forearm: needs the musculocutaneous injection", "no"]], dermTail),
      groups: [{ re: MED + "|" + ULN + "|" + RADX, k: 5 }, { re: "triceps brachii", k: 6 }],
      myoTitle: "Motor block by nerve",
      myo: [["M", "Thumb opposition", "Opponens pollicis", "yes"], ["U", "Finger abduction", "Interossei", "yes"],
        ["R", "Wrist and finger extension", "Extensor carpi radialis, extensor digitorum", "yes"], ["R", "Elbow extension", "Triceps", "part"],
        ["MCN", "Elbow flexion", "Biceps, brachialis: need the musculocutaneous injection", "no"], ["AX", "Shoulder abduction", "Deltoid", "no"]],
      myoNote: myoNote + " Biceps and brachialis stay active until the musculocutaneous nerve is blocked.",
      osteo: [["Humerus", "part", 14], ["Elbow", "part", 14], ["Radius and ulna", "part", 14], ["Bones of the hand", "yes", 14]],
      bones: bonesFor("part"),
      view: { body: "limb" },
      peel: { c: [-190, -60, 1180], r: 700 },
      level: ["Perivascular injection only", "This picture shows the perivascular injection alone. The musculocutaneous nerve needs its own injection, and the medial cutaneous nerve of the arm and the intercostobrachial nerve need their own blocks.", 22],
      cites: { derm: [22, 23], myo: [23, 15], osteo: [14] },
      note: note
    }
  };

  N["axillary_mc"] = {
    title: "Axillary brachial plexus block: musculocutaneous nerve in coracobrachialis",
    scanTitle: "Sonoanatomy in the axilla",
    entry: [640, 56], target: [428, 222], ori: ["Posterior", "Anterior"], no3d: 1, alts: ALTS, altLabel: "Injection",
    fascia: fascia(), shapes: shapes(), groove: groove, zones: zones, zoneNote: zoneNote,
    wrongNote: "Redirect to the musculocutaneous nerve in coracobrachialis.",
    targetNote: "This is the target: beside the musculocutaneous nerve, inside coracobrachialis.",
    la: { "in": [300, 170, 44, 16], ex: [420, 228, 20, 13] },
    consensus: consensus, refs: { stim: 28, sens: 29, press: 30, cons: 1, where: 19, dog: 31, last: 37 }, pressNote: pressNote, avoidNote: avoidNote,
    variants: [
      { n: "Inside coracobrachialis", f: "78%", t: "In 387 axillary blocks the musculocutaneous nerve lay inside coracobrachialis in 78%. Along the muscle it changes shape and moves away from the artery (reference 6)." },
      { n: "Beside the artery", f: "6%", t: "In 6% of 387 blocks the musculocutaneous nerve lay near the axillary artery. Find it there before injecting.", set: { mcn: { cx: 344, cy: 152, lx: 372, ly: 148 } } },
      { n: "Joined with the median nerve", f: "16%", t: "In 16% of 387 blocks the musculocutaneous and median nerves appeared as one structure. After injection they separated in 61% of these.", set: { mcn: { cx: 358, cy: 110, lx: 384, ly: 104 } } }
    ], varRef: 5,
    inj: {
      skin: "A skin wheal only. The musculocutaneous nerve lies in coracobrachialis, beneath biceps.",
      refuse: refuse,
      tri: "The fluid spreads outside the fascia around the bundle, away from the musculocutaneous nerve.", triZ: [],
      ex: "cb",
      z: { bic: ["The fluid swells inside biceps. The musculocutaneous nerve lies deeper, in coracobrachialis.", 24, 10],
        cb: ["The fluid swells inside coracobrachialis, away from the nerve. Move closer to the musculocutaneous nerve.", 22, 10],
        tri: ["The fluid swells inside triceps. The musculocutaneous nerve is on the other side of the artery, in coracobrachialis.", 22, 10],
        ct: ["The fluid is in the conjoint tendon. Withdraw and redirect to coracobrachialis.", 18, 6] },
      deep: "Too deep. Withdraw towards the musculocutaneous nerve in coracobrachialis.",
      far: [40, "The fluid is away from the musculocutaneous nerve. Around the artery, it is the perivascular injection: choose Perivascular under Injection."],
      good: { "in": "The fluid spreads around the artery.", ex: "The fluid surrounds the musculocutaneous nerve inside coracobrachialis." },
      tail: "For this injection, the minimum effective volume in 90% of patients was 5.5 mL of lidocaine 1.5% with adrenaline."
    },
    steps: [
      { to: 14, say: "The same entry, on the biceps side of the probe. The needle is aimed deeper, towards coracobrachialis." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "L-26", say: "Through biceps and into coracobrachialis, where the musculocutaneous nerve runs.", hold: 3000 },
      { to: "L-20", say: "The stimulator is on at 1.0 mA. The elbow flexes: the musculocutaneous nerve is answering.", on: 1, ma: 1, hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L", say: "Advance towards the nerve. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The fluid surrounds the nerve inside coracobrachialis.", inject: 1, vol: 8, hold: 4200 },
      { say: "In about one patient in five the nerve is not in coracobrachialis: it may lie beside the artery or join the median nerve. Open Variations, above the image.", flash: 1, hold: 5600 },
      tryIt
    ],
    sv: sv(["Axilla", "The musculocutaneous nerve has usually left the bundle and runs in coracobrachialis, so a perivascular injection may miss it.", 5]),
    cover: {
      nerves: (function () { var o = {}; for (var k in nervesBase) o[k] = nervesBase[k]; o["Lateral cutaneous nerve of forearm (musculocutaneous nerve)"] = "yes"; return o; })(),
      skinTitle: "Cutaneous nerves",
      dermL: [["MCN", "Outer forearm: lateral cutaneous nerve of the forearm", "yes"]].concat(dermBase, dermTail),
      groups: [{ re: MCN + "|" + MED + "|" + ULN + "|" + RADX, k: 5 }, { re: "triceps brachii", k: 6 }],
      myoTitle: "Motor block by nerve",
      myo: [["MCN", "Elbow flexion", "Biceps, brachialis", "yes"], ["M", "Thumb opposition", "Opponens pollicis", "yes"], ["U", "Finger abduction", "Interossei", "yes"],
        ["R", "Wrist and finger extension", "Extensor carpi radialis, extensor digitorum", "yes"], ["R", "Elbow extension", "Triceps", "part"], ["AX", "Shoulder abduction", "Deltoid", "no"]],
      myoNote: myoNote,
      osteo: [["Humerus", "part", 14], ["Elbow", "yes", 14], ["Radius and ulna", "yes", 14], ["Bones of the hand", "yes", 14]],
      bones: bonesFor("yes"),
      view: { body: "limb" },
      peel: { c: [-190, -60, 1180], r: 700 },
      level: ["After both injections", "This picture assumes the perivascular injection has also been given. On its own, the musculocutaneous injection blocks only biceps, brachialis and the outer forearm. The medial cutaneous nerve of the arm and the intercostobrachial nerve need their own blocks.", 22],
      cites: { derm: [22, 23], myo: [23, 15], osteo: [14] },
      note: note
    }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registry: one stim object keyed by shape id (med, uln,
   rad, mcn) with the block-level fields beside them, shared by BP.axillary and BP.axillary_mc; mount() moves the per-nerve records onto the
   shapes (stim-format.md section 4). Reference numbers (ref:N) are those on axillary-plexus.html: 5 Remerand 2010, 9 Chan 2007, 12 Chin 2013,
   15 Bernucci 2012, 28 Bigeleisen 2009, 29 Perlas 2006. Named sources beyond the page are given in full (block-check source verification,
   7 December 2026, record axillary-plexus.html). No source written for the axilla names the twitch of each nerve: the movements are those
   named for each nerve at the elbow (nerveblocks.co.uk) and in general (Neal 2009), and by joint in the axilla (Riegler 1992).
   Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.axillary) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var RIEG = { short: "Riegler 1992", cite: "Riegler FX. Brachial plexus block with the nerve stimulator: motor response characteristics at three sites. Reg Anesth 1992; 17: 295-9.", url: "https://pubmed.ncbi.nlm.nih.gov/1419945/" };
  var NBE = { short: "nerveblocks.co.uk, elbow page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: elbow block (reached from nerveblocks.co.uk; dated 2009). Stimulator at 0.5 mA; median: finger flexion and wrist flexion; ulnar: finger flexion on the ulnar side and ulnar deviation of the wrist; radial: finger extension; no twitch below 0.2 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/Elbow%20block.htm" };
  var OREB = { short: "Orebaugh 2006", cite: "Orebaugh SL, Pennington S. Variant location of the musculocutaneous nerve during axillary nerve block. J Clin Anesth 2006; 18: 541-4.", url: "https://doi.org/10.1016/j.jclinane.2006.03.010" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No threshold study exists at the terminal nerves in the axilla; the 0.2 mA warning was measured at the trunks (ref 28). In one stimulator series the mean lowest current was 0.69 mA (range 0.2 to 1.5) and did not predict success (Riegler 1992).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  var STIM = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "What matters here is how many nerves are found. With a stimulator, multiple injections failed less often than one (risk ratio 0.25) or two (0.28) (ref 12); four stimulations gave 91% success against 76%, and the radial nerve is the most important to find and the ulnar the least (Neal 2009). Success was 82.8% with ultrasound, 80.7% with both and 62.9% with the stimulator alone (ref 9). The current did not predict success: mean lowest current 0.69 mA, range 0.2 to 1.5 (Riegler 1992). Start current: no source for this block; 0.5 mA at the elbow (nerveblocks.co.uk), 0.5 to 1 mA elsewhere (Neal 2009). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. No twitch does not prove distance (ref 29).",
    sources: ["ref:9", "ref:12", "ref:28", "ref:29", RIEG, NEAL, NBE],
    med: rec([
      { movement: "Wrist and finger flexion with thumb opposition", muscles: "flexor carpi radialis, flexor digitorum superficialis, the thenar muscles", nerve: "median nerve", roots: "C6, C7 (flexor carpi radialis); C7, C8, T1 (flexor digitorum superficialis); C8, T1 (thenar muscles)", acceptable: true, move: "thopp", sketch: "thopp",
        note: "Named for the median nerve at the elbow (nerveblocks.co.uk) and in general: pronation, wrist flexion and thumb opposition (Neal 2009). In the axilla the strongest movement was in the fingers in 61% and at the wrist in 35% (Riegler 1992)." },
      { movement: "Forearm pronation", muscles: "pronator teres", nerve: "median nerve", roots: "C6, C7", acceptable: true, move: "pro", sketch: "generic",
        note: "Seen when a needle moved from the musculocutaneous nerve to a median nerve lying with it during axillary block (Orebaugh 2006)." }
    ], [NBE, NEAL, RIEG, OREB, ROOTS]),
    uln: rec([
      { movement: "Finger flexion on the ulnar side, with the fingers spreading and the thumb drawing in", muscles: "flexor digitorum profundus (ring and little fingers), flexor carpi ulnaris, interossei, adductor pollicis", nerve: "ulnar nerve", roots: "C8, T1 (C7)", acceptable: true, move: "fingerabd", sketch: "fingerflex",
        note: "Named for the ulnar nerve at the elbow: finger flexion on the ulnar side and ulnar deviation of the wrist (nerveblocks.co.uk); in general: ulnar deviation, little finger flexion, thumb adduction and flaring of the fingers (Neal 2009). The least important nerve to find in the axilla (Neal 2009)." },
      { movement: "Ulnar deviation of the wrist", muscles: "flexor carpi ulnaris", nerve: "ulnar nerve", roots: "C7, C8", acceptable: true, sketch: "wristflex" }
    ], [NBE, NEAL, RIEG, ROOTS]),
    rad: rec([
      { movement: "Wrist and finger extension", muscles: "extensor carpi radialis longus and brevis, extensor digitorum", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: true, move: "wristext", sketch: "wristext",
        note: "Wrist and finger extension is the hallmark of radial nerve stimulation (Neal 2009); finger extension is the response at the elbow (nerveblocks.co.uk). The most important nerve to find in the axilla (Neal 2009)." },
      { movement: "Thumb extension", muscles: "extensor pollicis longus", nerve: "radial nerve (posterior interosseous)", roots: "C7, C8 (T1)", acceptable: true, move: "thext", sketch: "fingerext" }
    ], [NBE, NEAL, RIEG, ROOTS]),
    mcn: rec([
      { movement: "Elbow flexion", muscles: "biceps, brachialis, coracobrachialis", nerve: "musculocutaneous nerve", roots: "C5, C6, C7", acceptable: false, move: "elbowflex", sketch: "elbowflex",
        action: "not the end point for the plexus injection: elbow flexion as the strongest response predicted failure. Give this nerve its own injection here, where a biceps twitch is the right response, then return to the nerves round the artery",
        note: "In the axilla, elbow flexion as the strongest movement predicted failure of the block (Riegler 1992). The nerve has usually left the others and needs a separate injection (refs 5, 15); it lay outside coracobrachialis in 1 in 5 (ref 5). For that separate injection a strong biceps contraction on needle contact is the response (Orebaugh 2006)." }
    ], [RIEG, NEAL, "ref:5", "ref:15", OREB, ROOTS])
  };
  P.axillary.stim = STIM;
  if (P.axillary_mc) P.axillary_mc.stim = JSON.parse(JSON.stringify(STIM));
})();
