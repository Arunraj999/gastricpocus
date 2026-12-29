/* NORA² axillary brachial plexus block: schematic player + 3D second screen.
   Three full blocks linked by alts (altLabel "Injection"), in the order they are given: "axillary" (under the artery), "axillary_over"
   (over the artery) and "axillary_mc" (the musculocutaneous nerve, between biceps and coracobrachialis). Reference numbers are those on
   axillary-plexus.html.
   Geometry: transverse view across the proximal medial arm. Left of the image = anterior (biceps side), right = posterior,
   top = skin (medial), bottom = deep (lateral). mm per px 0.0952 (default). The needle enters at the left (anterior) edge: the entry
   lies at x 0, so the player needs left-entry support in blockplayer.js.
   Depths and artery-to-nerve distances follow Patil 2024 (ref 4, shoulder and elbow at 90°): skin to artery 0.8 cm, median 0.8,
   ulnar 0.9, radial 1.1, musculocutaneous 1.8 cm; artery to median 0.4, ulnar 0.5, radial 0.5, musculocutaneous 1.4 cm.
   Nerve sectors follow Retzl 2001 (ref 2). Vein positions, the conjoint tendon, teres major, biceps, coracobrachialis and the humerus are
   schematic; no measurement is cited for them.
   Draft awaiting review. */
(function () {
  var C = function (n) { return '<a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* muscles supplied by each nerve (BodyParts3D names, right side), as on the infraclavicular and costoclavicular blocks */
  var MED = "pronator teres|flexor carpi radialis|palmaris longus|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|pronator quadratus|abductor pollicis brevis|opponens pollicis|superficial head of flexor pollicis brevis",
    ULN = "flexor carpi ulnaris|flexor digitorum profundus|adductor pollicis|deep head of flexor pollicis brevis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand",
    RADX = "anconeus|brachioradialis|extensor carpi radialis|supinator|^extensor digitorum$|extensor digiti minimi|abductor pollicis longus|extensor pollicis|extensor indicis",
    RAD = "triceps brachii|" + RADX,
    MCN = "biceps brachii|\\bbrachialis";
  var ALTS = [["axillary", "1. Under the artery"], ["axillary_over", "2. Over the artery"], ["axillary_mc", "3. Musculocutaneous nerve"]];
  var hand = {};
  ["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate"].forEach(function (b) { hand["right " + b] = "yes"; });
  ["first", "second", "third", "fourth", "fifth"].forEach(function (m) { hand["right " + m + " metacarpal bone"] = "yes"; });
  hand["proximal phalanx of right thumb"] = hand["distal phalanx of right thumb"] = "yes";
  ["index finger", "middle finger", "ring finger", "little finger"].forEach(function (f) { ["proximal", "middle", "distal"].forEach(function (p) { hand[p + " phalanx of right " + f] = "yes"; }); });
  var bonesFor = function (arm) { var b = { "right humerus": "part", "right radius": arm, "right ulna": arm }; /* uncovered bones left out: the 3D viewer labels any listed bone that is not "yes" as partly covered */ for (var k in hand) b[k] = "yes"; return b; };

  var fascia = function () { return [
    { id: "inv", n: "Deep fascia of the arm", d: "M640 70C440 66 220 64 0 68", t: "The deep fascia beneath the subcutaneous fat. The first layer the needle meets." },
    { id: "pre", n: "Fascia around the neurovascular bundle", res: 12, d: "M640 80C560 79 480 78 390 82C350 84 320 85 300 88C284 91 274 95 266 101C257 108 254 124 253 141C252 160 252 188 250 207C248 220 242 222 235 218C226 213 212 214 200 215C150 216 60 214 0 211", t: "A thin layer around the artery, the veins and the median, ulnar and radial nerves. In this drawing it continues along the deep surface of biceps. The musculocutaneous nerve usually lies outside it." }
  ]; };

  var shapes = function () { var s = [
    { id: "bic", t: "muscle", n: "Biceps brachii (short head)", l: "BIC", k: "path", d: "M290 68C190 65 80 65 0 67V207C60 210 150 212 200 211C214 210 228 209 236 214C242 218 245 214 246 204C248 182 247 160 249 142C250 130 251 121 254 113C258 104 264 97 272 92C280 86 286 78 290 68Z", lx: 100, ly: 132, rec: "weak", x: "On the anterior side of the bundle, just beneath the deep fascia. The needle crosses it on the way in." },
    { id: "cb", t: "muscle", n: "Coracobrachialis", l: "CB", k: "path", d: "M273 232C277 256 240 284 170 296C120 304 40 306 0 300V218C40 221 80 224 120 228C150 231 170 234 184 239C198 245 206 253 222 253C238 253 241 244 240 234C239 228 238 223 238 219C243 222 248 218 250 206C262 204 271 214 273 232Z", lx: 80, ly: 262, rec: "weak", x: "Deep to biceps, on the anterior side of the bundle. In 387 blocks the musculocutaneous nerve lay inside this muscle in 78%." + C(5) + " This drawing shows a level where the nerve lies between biceps and coracobrachialis." + C(4) },
    { id: "tm", t: "muscle", n: "Teres major", l: "TM", k: "path", d: "M640 98C590 96 540 96 514 100C506 140 503 175 500 210C460 206 420 202 378 201C340 203 310 206 284 198C272 250 278 330 294 400H640Z", lx: 570, ly: 300, x: "Behind the bundle, on the posterior side. The conjoint tendon lies in front of it." },
    { id: "ct", t: "muscle", n: "Conjoint tendon of latissimus dorsi and teres major", l: "CT", k: "path", d: "M500 196C450 188 410 184 380 183C340 183 310 188 284 198C310 206 340 203 378 201C420 202 460 206 500 210Z", lx: 464, ly: 228, rec: "strong", x: "A bright band deep to the bundle. The radial nerve usually lies on it. It has been described as an important landmark for the ultrasound-guided axillary block." + C(7) },
    { id: "hum", t: "bone", n: "Humerus", l: "HUM", k: "path", d: "M310 400C288 352 230 320 160 312C84 304 28 312 0 320V400Z", cortex: "M310 400C288 352 230 320 160 312C84 304 28 312 0 320", lx: 80, ly: 348, rec: "weak", x: "Deep to coracobrachialis. A needle that reaches it has gone too deep.", hit: ["Humerus", "Stop. The tip is on the humerus. Withdraw."] },
    { id: "av", t: "vein", n: "Axillary vein", l: "V", k: "ellipse", cx: 452, cy: 96, rx: 24, ry: 11, lx: 452, ly: 100, avoid: 1, rec: "strong", x: "On the posterior (ulnar) side of the artery in this drawing. Compressible: it flattens under light probe pressure. Vein positions are schematic." },
    { id: "v2", t: "vein", n: "Small vein beside the artery", l: "V", k: "ellipse", cx: 282, cy: 172, rx: 8, ry: 5, lx: 266, ly: 184, avoid: 1, x: "Another vein beside the artery. Ease the probe pressure and look again before the needle goes in." },
    { id: "aa", t: "artery", n: "Axillary artery", l: "AA", k: "circle", cx: 340, cy: 135, r: 26, lx: 340, ly: 139, avoid: 1, rec: "strong", x: "Round and pulsatile. With the shoulder and elbow at 90°, it lay a mean of 0.8 cm from the skin in 36 patients. The nerves are arranged around it.", c: 4 },
    { id: "med", t: "nerve", n: "Median nerve", l: "M", k: "circle", cx: 300, cy: 124, r: 10, lx: 278, ly: 122, rec: "strong", target: 1, bright: 1, m: "The wrist and finger flexors and the thenar muscles", s: "Thumb opposes, wrist and fingers flex", mv: "thopp", x: "Anteromedial to the artery in 30% of 69 volunteers and posteromedial in 26%; this drawing shows the anteromedial position." + C(2) + " A mean of 0.4 cm from the artery." + C(4), c: 2 },
    { id: "uln", t: "nerve", n: "Ulnar nerve", l: "U", k: "circle", cx: 392, cy: 134, r: 10, lx: 418, ly: 130, rec: "strong", target: 1, bright: 1, m: "Flexor carpi ulnaris, the medial part of flexor digitorum profundus and most of the small muscles of the hand", s: "Fingers spread and close", mv: "fingerabd", x: "Posteromedial to the artery in 59% of 69 volunteers, the most constant position of the three." + C(2) + " A mean of 0.5 cm from the artery." + C(4), c: 2 },
    { id: "rad", t: "nerve", n: "Radial nerve", l: "R", k: "circle", cx: 379, cy: 166, r: 10, lx: 404, ly: 172, rec: "strong", target: 1, bright: 1, m: "Triceps and the wrist, finger and thumb extensors", s: "Wrist and fingers extend", mv: "wristext", x: "Posterolateral to the artery (deep, on the posterior side) in 38% of 69 volunteers, and anterolateral in 20%." + C(2) + " It usually lies on the conjoint tendon. Changing the arm position did not make it easier to see." + C(8), c: 2 },
    { id: "mcn", t: "nerve", n: "Musculocutaneous nerve", l: "MCN", k: "circle", cx: 227, cy: 232, r: 10, lx: 196, ly: 244, rec: "strong", bright: 1, m: "Biceps and brachialis", s: "Elbow flexes", mv: "elbowflex", x: "Drawn between biceps and coracobrachialis, away from the artery." + C(4) + " In 387 blocks it lay inside coracobrachialis in 78% and outside it in 22%." + C(5) + " It needs its own injection: choose Musculocutaneous nerve under Injection, above the image.", c: 5 }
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

  var groove = "M510 82C440 76 360 80 300 88C274 94 256 106 246 124C236 146 230 170 236 192C256 202 288 204 310 202C340 196 370 192 400 192C440 194 480 198 510 200Z";
  var zones = {
    air: ["Above the skin", "The needle has not entered yet. Insert it at the anterior (biceps) end of the probe, in plane."],
    subcut: ["Skin and subcutaneous tissue", "The first layer. The deep fascia of the arm lies beneath."],
    tri: ["Outside the fascia around the bundle", "Beneath the deep fascia of the arm, but outside the fascia around the artery, the veins and the nerves."],
    groove: ["Around the axillary artery", "Inside the fascia around the artery, the veins and the median, ulnar and radial nerves."],
    deep: ["Deep to the bundle", "Too deep. Withdraw towards the artery."]
  };
  /* third injection: the space between biceps and coracobrachialis is the target; the bundle is not */
  var plane = "M0 198H250V254H0Z";
  var zonesMc = {
    air: zones.air, subcut: zones.subcut, tri: zones.tri,
    groove: ["Between biceps and coracobrachialis", "The space between the two muscles, away from the artery."],
    deep: ["Away from the musculocutaneous nerve", "Outside the space beneath biceps. The artery and the median, ulnar and radial nerves lie on this side. Withdraw and redirect."]
  };
  var zoneNote = { bic: ["", "Keep going towards the artery. "], cb: ["", "In many patients the musculocutaneous nerve runs in this muscle. "], tm: ["", "Too far. "], ct: ["", "The radial nerve usually lies on this tendon. "], hum: ["warn", "Stop: the tip is on the humerus. Withdraw. "] };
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
  var note = "Draft awaiting review. The model colours whole cutaneous territories and whole bones: a pale one means it is covered in some patients only, or was not tested separately.";
  var tryIt = { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 };

  var N = (window.NORA_BP = window.NORA_BP || {});

  N["axillary"] = {
    title: "Axillary brachial plexus block: injection under the artery, in plane from the anterior side",
    scanTitle: "Sonoanatomy in the axilla",
    entry: [0, 54], target: [340, 166], ori: ["Anterior", "Posterior"], no3d: 1, alts: ALTS, altLabel: "Injection",
    fascia: fascia(), shapes: shapes(), groove: groove, zones: zones, zoneNote: zoneNote,
    wrongNote: "Redirect to 6 o'clock, beneath the artery.",
    targetNote: "This is the target: 6 o'clock, beneath the artery, between it and the radial nerve.",
    la: { "in": [340, 170, 44, 16] },
    consensus: consensus, refs: refs, pressNote: pressNote, avoidNote: avoidNote,
    variants: [
      { n: "Usual arrangement", t: "Median nerve anteromedial, ulnar nerve posteromedial and radial nerve posterolateral to the artery, with the musculocutaneous nerve apart from them. This drawing uses the commonest single position of the median, ulnar and radial nerves; the musculocutaneous nerve is drawn between biceps and coracobrachialis (reference 4). In 153 patients (reference 3) the order of the nerves around the artery never changed, but the commonest arrangement was seen in only 65%." },
      { n: "Radial nerve anterolateral", f: "20%", t: "In 20% of 69 volunteers the radial nerve lay anterolateral to the artery: deep, on the biceps side. It then lies close to a needle aimed under the artery from the anterior side.", set: { rad: { cx: 306, cy: 172, lx: 328, ly: 196 } } },
      { n: "Median nerve posteromedial", f: "26%", t: "In 26% of 69 volunteers the median nerve lay posteromedial to the artery, on the posterior side, close to the ulnar nerve.", set: { med: { cx: 362, cy: 98, lx: 350, ly: 82 } } }
    ], varRef: 2,
    inj: {
      skin: "A skin wheal only. The nerves lie beneath the deep fascia.",
      refuse: refuse,
      tri: "The fluid spreads outside the fascia around the artery and the nerves. Advance through the fascia before injecting.", triZ: [],
      z: { bic: ["The fluid swells inside biceps. The nerves lie deeper, around the artery.", 24, 10],
        cb: ["The fluid swells inside coracobrachialis. To block the musculocutaneous nerve, choose Musculocutaneous nerve under Injection.", 22, 10],
        tm: ["The fluid swells inside teres major, behind the bundle. Withdraw and redirect to 6 o'clock beneath the artery.", 22, 10],
        ct: ["The fluid is in the conjoint tendon, beneath the radial nerve. Withdraw a little.", 18, 6] },
      deep: "Too deep. Withdraw to 6 o'clock, beneath the artery.",
      far: [55, "The fluid is inside the fascia but not under the artery. Move the tip to 6 o'clock, beneath the artery. For the injection over the artery, choose Over the artery under Injection."],
      good: { "in": "The fluid spreads beneath the artery and around it, towards the radial, ulnar and median nerves." },
      tail: "In a randomised trial, 24 mL at 6 o'clock beneath the artery, after 8 mL to the musculocutaneous nerve, worked as well as injecting each nerve separately (success 92% to 96%), with fewer needle passes and less paraesthesia, but more vascular punctures (24% against none)."
    },
    steps: [
      { to: 14, say: "The needle enters at the anterior (biceps) end of the probe, in plane, and appears in the subcutaneous tissue." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+2", pre: "Through biceps, then the ", fas: "pre", hold: 3400 },
      { to: "pre+16", say: "Inside the fascia. The stimulator is on at 1.0 mA, and the thumb opposes as the needle passes beneath the median nerve. Keep going, beneath the artery.", on: 1, ma: 1, hold: 3000 },
      { to: "L-2", say: "The tip lies at 6 o'clock beneath the artery, near the radial nerve. The wrist and fingers extend at 1.0 mA: the radial nerve is answering.", hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+9", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The fluid spreads beneath the artery and around it, towards the median, ulnar and radial nerves.", inject: 1, vol: 20, hold: 4200 },
      { say: "Next comes the second injection: choose Over the artery under Injection. Nerve positions also vary: open Variations, above the image.", flash: 1, hold: 5600 },
      tryIt
    ],
    sv: sv(["Axilla", "Here the median, ulnar and radial nerves lie around the artery. The musculocutaneous nerve has usually left the bundle, and the axillary nerve has already left the plexus.", 5]),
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
      level: ["Around the artery only", "This picture shows the block around the artery alone. The musculocutaneous nerve needs its own injection, and the medial cutaneous nerve of the arm and the intercostobrachial nerve need their own blocks.", 22],
      cites: { derm: [22, 23], myo: [23, 15], osteo: [14] },
      note: note
    }
  };

  /* the second injection: the same view and coverage as the first, with the tip on the skin side of the artery */
  (function () { var A = N["axillary"], o = {}, k; for (k in A) o[k] = A[k];
    o.title = "Axillary brachial plexus block: injection over the artery, in plane from the anterior side";
    o.target = [345, 98]; o.shapes = shapes(); o.fascia = fascia();
    o.wrongNote = "Redirect to 12 o'clock, over the artery.";
    o.targetNote = "This is the target: 12 o'clock, over the artery, on its skin side.";
    o.la = { "in": [345, 98, 44, 10] };
    o.refs = {}; for (k in refs) o.refs[k] = refs[k]; o.refs.where = 16;
    o.inj = { skin: A.inj.skin, refuse: refuse, tri: A.inj.tri, triZ: [],
      z: { bic: A.inj.z.bic, cb: A.inj.z.cb,
        tm: ["The fluid swells inside teres major, behind the bundle. Withdraw and redirect over the artery.", 22, 10],
        ct: ["The fluid is in the conjoint tendon, deep to the artery. Withdraw and redirect over the artery.", 18, 6] },
      deep: "Too deep. Withdraw and redirect over the artery.",
      far: [48, "The fluid is inside the fascia but not over the artery. Move the tip to 12 o'clock, on the skin side of the artery. For the injection beneath it, choose Under the artery under Injection."],
      good: { "in": "The fluid spreads over the artery, towards the median and ulnar nerves." },
      tail: "In a randomised trial of 120 patients, the three-injection group had the musculocutaneous nerve injected first, then injections at 12 and 6 o'clock around the artery. Success was similar with two, three or four injections (90.0% to 97.5%)." };
    o.steps = [
      { to: 14, say: "Second injection. Withdraw to the same entry, at the anterior (biceps) end of the probe, and aim the needle over the artery." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "pre+2", pre: "Through biceps, then the ", fas: "pre", hold: 3000 },
      { to: "pre+12", say: "Inside the fascia. The stimulator is on at 1.0 mA, and the thumb opposes as the needle passes over the median nerve. Keep going, over the artery.", on: 1, ma: 1, hold: 3000 },
      { to: "L", say: "The tip lies at 12 o'clock, on the skin side of the artery, between the median and ulnar nerves.", on: 0, hold: 3200 },
      { say: "Hold to inject, against low pressure, and watch the fluid spread over the artery. Then comes the third injection: choose Musculocutaneous nerve under Injection.", hold: 5600 },
      tryIt
    ];
    N["axillary_over"] = o; })();

  N["axillary_mc"] = {
    title: "Axillary brachial plexus block: musculocutaneous nerve, in plane from the anterior side",
    scanTitle: "Sonoanatomy in the axilla",
    entry: [0, 56], target: [212, 222], ori: ["Anterior", "Posterior"], no3d: 1, alts: ALTS, altLabel: "Injection",
    fascia: fascia(), shapes: shapes().map(function (q) { if (q.id === "mcn") q.blk = 1; return q; }), groove: plane, zones: zonesMc, zoneNote: zoneNote,
    wrongNote: "Redirect to the musculocutaneous nerve, between biceps and coracobrachialis.",
    targetNote: "This is the target: beside the musculocutaneous nerve, away from the artery.",
    la: { "in": [220, 228, 20, 13], ex: [220, 228, 20, 13] },
    consensus: consensus, refs: { stim: 28, sens: 29, press: 30, cons: 1, where: 19, dog: 31, last: 37 }, pressNote: pressNote, avoidNote: avoidNote,
    variants: [
      { n: "Between biceps and coracobrachialis", t: "This drawing shows a level where the musculocutaneous nerve lies between biceps and coracobrachialis (reference 4). In 387 axillary blocks it lay inside coracobrachialis in 78%: choose that view here." },
      { n: "Inside coracobrachialis", f: "78%", t: "In 387 axillary blocks the musculocutaneous nerve lay inside coracobrachialis in 78%. Along the muscle it changes shape and moves away from the artery (reference 6).", set: { cb: { d: "M273 232C277 256 240 284 170 296C120 304 40 306 0 300V215C60 218 150 220 200 219C216 218 228 218 236 223C244 226 249 218 250 206C262 204 271 214 273 232Z" }, mcn: { cy: 240, ly: 252 } } },
      { n: "Beside the artery", f: "6%", t: "In 6% of 387 blocks the musculocutaneous nerve lay near the axillary artery. Find it there before injecting.", set: { mcn: { cx: 296, cy: 152, lx: 268, ly: 148 } } },
      { n: "Joined with the median nerve", f: "16%", t: "In 16% of 387 blocks the musculocutaneous and median nerves appeared as one structure. After injection they separated in 61% of these.", set: { mcn: { cx: 282, cy: 110, lx: 256, ly: 104 } } }
    ], varRef: 5,
    inj: {
      skin: "A skin wheal only. The musculocutaneous nerve lies beneath biceps.",
      refuse: refuse,
      tri: "The fluid spreads outside the fascia around the bundle, away from the musculocutaneous nerve.", triZ: [],
      ex: "cb",
      z: { bic: ["The fluid swells inside biceps. The musculocutaneous nerve lies deeper, beneath this muscle.", 24, 10],
        cb: ["The fluid swells inside coracobrachialis, away from the nerve. Move closer to the musculocutaneous nerve.", 22, 10],
        tm: ["The fluid swells inside teres major. The musculocutaneous nerve is on the other side of the artery, beneath biceps.", 22, 10],
        ct: ["The fluid is in the conjoint tendon. Withdraw and redirect to the musculocutaneous nerve, beneath biceps.", 18, 6] },
      deep: "The fluid is away from the musculocutaneous nerve. For the injections around the artery, choose Under the artery or Over the artery under Injection.",
      far: [40, "The fluid is between biceps and coracobrachialis but away from the musculocutaneous nerve. Move closer to the nerve."],
      good: { "in": "The fluid surrounds the musculocutaneous nerve between biceps and coracobrachialis.", ex: "The fluid surrounds the musculocutaneous nerve inside coracobrachialis." },
      tail: "For this injection, the minimum effective volume in 90% of patients was 5.5 mL of lidocaine 1.5% with adrenaline."
    },
    steps: [
      { to: 14, say: "Third injection. Withdraw to the same entry, at the anterior (biceps) end of the probe, and aim the needle deeper, towards the plane beneath biceps." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "L-26", say: "Through biceps, towards the musculocutaneous nerve beneath it.", hold: 3000 },
      { to: "L-20", say: "The stimulator is on at 1.0 mA. The elbow flexes: the musculocutaneous nerve is answering.", on: 1, ma: 1, hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L", say: "Advance towards the nerve. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The fluid surrounds the nerve.", inject: 1, vol: 8, hold: 4200 },
      { say: "The nerve does not always lie here: it may be inside coracobrachialis, lie beside the artery or join the median nerve. Open Variations, above the image.", flash: 1, hold: 5600 },
      tryIt
    ],
    sv: sv(["Axilla", "The musculocutaneous nerve has usually left the bundle, so the injections around the artery may miss it.", 5]),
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
      level: ["After all three injections", "This picture assumes the injections around the artery have also been given. On its own, the musculocutaneous injection blocks only biceps, brachialis and the outer forearm. The medial cutaneous nerve of the arm and the intercostobrachial nerve need their own blocks.", 22],
      cites: { derm: [22, 23], myo: [23, 15], osteo: [14] },
      note: note
    }
  };
})();

/* Nerve stimulator records, keyed by shape id. Reference numbers are those on the page; other papers are given in full. Current thresholds are a teaching model, not measured values. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.axillary) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var RIEG = { short: "Riegler 1992", cite: "Riegler FX. Brachial plexus block with the nerve stimulator: motor response characteristics at three sites. Reg Anesth 1992; 17: 295-9.", url: "https://pubmed.ncbi.nlm.nih.gov/1419945/" };
  var ASRAN = { short: "Khurana 2020 (ASRA News)", cite: "Khurana J, Ip VHY, Sondekoppam Vijayashankar R, Tsui B. Nerve stimulator in regional anesthesia: is it out of vogue? ASRA News, 1 November 2020.", url: "https://asra.com/guidelines-articles/how-i-do-it/asra-news/2020/11/01/nerve-stimulator-in-regional-anesthesia-is-it-out-of-vogue" };
  var OREB = { short: "Orebaugh 2006", cite: "Orebaugh SL, Pennington S. Variant location of the musculocutaneous nerve during axillary nerve block. J Clin Anesth 2006; 18: 541-4.", url: "https://doi.org/10.1016/j.jclinane.2006.03.010" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No threshold study exists at the terminal nerves in the axilla; the 0.2 mA warning was measured at the trunks (ref 28). In one stimulator series the mean lowest current was 0.69 mA (range 0.2 to 1.5) and did not predict success (Riegler 1992).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  var STIM = {
    start_mA: 1.0, pulse_ms: 0.1, frequency_Hz: 2,
    note: "What matters here is how many nerves are found. With a stimulator, multiple injections failed less often than one (risk ratio 0.25) or two (0.28) (ref 12); four stimulations gave 91% success against 76%, and the radial nerve is the most important to find and the ulnar the least (Neal 2009). Success was 82.8% with ultrasound, 80.7% with both and 62.9% with the stimulator alone (ref 9). The current did not predict success: mean lowest current 0.69 mA, range 0.2 to 1.5 (Riegler 1992). Start current: 1 to 1.5 mA in a general review (Khurana 2020), 0.5 to 1 mA (Neal 2009). The virtual stimulator starts at 1.0 mA, 0.1 ms, 2 Hz, and is turned down to 0.5 mA. No twitch does not prove distance (ref 29).",
    sources: ["ref:9", "ref:12", "ref:28", "ref:29", RIEG, NEAL, ASRAN],
    med: rec([
      { movement: "Wrist and finger flexion with thumb opposition", muscles: "flexor carpi radialis, flexor digitorum superficialis, the thenar muscles", nerve: "median nerve", roots: "C6, C7 (flexor carpi radialis); C7, C8, T1 (flexor digitorum superficialis); C8, T1 (thenar muscles)", acceptable: true, move: "thopp", sketch: "thopp",
        note: "Pronation, wrist flexion and thumb opposition are the median nerve's responses (Neal 2009). In the axilla the strongest movement was in the fingers in 61% and at the wrist in 35% (Riegler 1992)." },
      { movement: "Forearm pronation", muscles: "pronator teres", nerve: "median nerve", roots: "C6, C7", acceptable: true, move: "pro", sketch: "generic",
        note: "Seen when a needle moved from the musculocutaneous nerve to a median nerve lying with it during axillary block (Orebaugh 2006)." }
    ], [NEAL, RIEG, OREB, ROOTS]),
    uln: rec([
      { movement: "Finger flexion on the ulnar side, with the fingers spreading and the thumb drawing in", muscles: "flexor digitorum profundus (ring and little fingers), flexor carpi ulnaris, interossei, adductor pollicis", nerve: "ulnar nerve", roots: "C8, T1 (C7)", acceptable: true, move: "fingerabd", sketch: "fingerflex",
        note: "Ulnar deviation, little finger flexion, thumb adduction and flaring of the fingers are the ulnar nerve's responses (Neal 2009). The least important nerve to find in the axilla (Neal 2009)." },
      { movement: "Ulnar deviation of the wrist", muscles: "flexor carpi ulnaris", nerve: "ulnar nerve", roots: "C7, C8", acceptable: true, sketch: "wristflex" }
    ], [NEAL, RIEG, ROOTS]),
    rad: rec([
      { movement: "Wrist and finger extension", muscles: "extensor carpi radialis longus and brevis, extensor digitorum", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: true, move: "wristext", sketch: "wristext",
        note: "Wrist and finger extension is the hallmark of radial nerve stimulation (Neal 2009). The most important nerve to find in the axilla (Neal 2009)." },
      { movement: "Thumb extension", muscles: "extensor pollicis longus", nerve: "radial nerve (posterior interosseous)", roots: "C7, C8 (T1)", acceptable: true, move: "thext", sketch: "fingerext" }
    ], [NEAL, RIEG, ROOTS]),
    mcn: rec([
      { movement: "Elbow flexion", muscles: "biceps, brachialis, coracobrachialis", nerve: "musculocutaneous nerve", roots: "C5, C6, C7", acceptable: false, move: "elbowflex", sketch: "elbowflex",
        action: "not the end point for the plexus injection: elbow flexion as the strongest response predicted failure. Give this nerve its own injection, the third here, where a biceps twitch is the right response",
        note: "In the axilla, elbow flexion as the strongest movement predicted failure of the block (Riegler 1992). The nerve has usually left the others and needs a separate injection (refs 5, 15); it lay outside coracobrachialis in 1 in 5 (ref 5). For that separate injection a strong biceps contraction on needle contact is the response (Orebaugh 2006)." }
    ], [RIEG, NEAL, "ref:5", "ref:15", OREB, ROOTS])
  };
  P.axillary.stim = STIM;
  if (P.axillary_over) P.axillary_over.stim = JSON.parse(JSON.stringify(STIM));
  if (P.axillary_mc) {
    P.axillary_mc.stim = JSON.parse(JSON.stringify(STIM));
    /* third injection: this nerve is the target, so its own twitch is the wanted one */
    var own = P.axillary_mc.stim.mcn.responses[0]; own.acceptable = true; delete own.action;
    own.note = "The wanted response for this injection. During an axillary block, touching this nerve, which lay with the median nerve in that patient, made biceps contract strongly (Orebaugh 2006). For the injections around the artery it is not the end point: elbow flexion as the strongest movement predicted failure of the block (Riegler 1992). The nerve has usually left the others and needs its own injection (refs 5, 15).";
  }
})();
