/* NORA² radial nerve blocks by level: spiral groove (arm), above the elbow, forearm (superficial branch) and wrist (superficial branch).
   Four full blocks, linked by `alts` with altLabel "Level". Reference numbers are those on radial-nerve.html.
   radial_wrist is also used by the wrist block page (data-alts), so its references must be added to that page as well.
   Original schematics, not to scale for any one patient. DRAFT awaiting clinical sign-off (6 December 2026). */
(function () {
  var X = (window.NORA_BP = window.NORA_BP || {});
  var ALTS = [["radial_arm", "Spiral groove (arm)"], ["radial_elbow", "Above the elbow"], ["radial_forearm", "Forearm (superficial branch)"], ["radial_wrist", "Wrist (superficial branch)"]];
  /* reference numbers on radial-nerve.html */
  var R = { foxall: 1, mccartney: 2, sehmbi: 3, zhu: 4, bertelli22: 5, mombellet: 6, stanescu: 7, carlan: 9, masquelet: 10, starr: 11, garcia: 12, latev: 13, hosapatna: 14, bertelli24: 15, abrams97: 16, branovacki: 17,
    abrams92: 18, low: 19, robson: 20, auerbach: 21, saima: 22, mackinnon: 24, palackic: 25, khadanovich: 26, abuhijleh: 27, vandepol: 28, kocheta: 29,
    stim: 34, sens: 35, press: 36, dog: 37, last: 38,
    ozkan: 42, balaban: 43, sohoni: 44, bao: 45, soberon: 46, elgafy: 50 };
  var PRESS = "This figure comes from the brachial plexus roots, not the radial nerve: in patients, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "The pressure model comes from the brachial plexus roots, not the radial nerve: with the needle touching a root, opening injection pressure reached 15 psi or more in 35 of 36 injections, and stayed below 15 psi 1 mm away.";
  var RECLAB = { strong: ["Find first", "find first"], weak: ["Also useful", "also useful"] };
  /* muscles (BodyParts3D names, right side). There is no extensor carpi ulnaris mesh: it is named in the text only. */
  var ECR = "extensor carpi radialis", PIN = "supinator|^extensor digitorum$|extensor digiti minimi|extensor indicis|extensor pollicis|abductor pollicis longus";
  var MUS = ["Brachioradialis", "Extensor carpi radialis longus and brevis", "Supinator", "Extensor digitorum", "Extensor digiti minimi", "Extensor carpi ulnaris", "Abductor pollicis longus", "Extensor pollicis longus", "Extensor pollicis brevis", "Extensor indicis"];
  var OI = { "Extensor digiti minimi": "Lateral epicondyle (common extensor origin) → extensor expansion of the little finger" };
  var SBRN_SKIN = ["SBRN", "Superficial branch: back of the thumb, the radial side of the back of the hand, and the index and radial side of the middle finger in most hands", "yes"];
  var PIN_ROWS = [["PIN", "Finger extension at the knuckles", "Extensor digitorum, extensor indicis, extensor digiti minimi", "yes"], ["PIN", "Thumb extension and abduction", "Extensor pollicis longus and brevis, abductor pollicis longus", "yes"], ["PIN", "Supination (biceps still supinates)", "Supinator", "yes"]];
  var NO_MOTOR = [["Radial", "Elbow flexion with the forearm mid-prone", "Brachioradialis", "no"], ["Radial", "Wrist extension, radial side", "Extensor carpi radialis longus and brevis", "no"], ["PIN", "Wrist extension, ulnar side", "Extensor carpi ulnaris (no separate 3D mesh)", "no"], ["PIN", "Finger and thumb extension", "Extensor digitorum, extensor pollicis longus and brevis, abductor pollicis longus", "no"]];
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). Skin territories on the 3D model are whole-nerve and do not show the overlap with the lateral cutaneous nerve of the forearm. No bone is tinted: the evidence on this page covers the wrist joint capsule only.";
  var STIMNOTE = "The superficial branch carries no motor fibres, so a nerve stimulator gives no twitch here. The block is guided by ultrasound, or by landmarks at the wrist.";
  var SENSE = { cap: "No motor response: a sensory branch", re: null, mus: [], view: { body: "handback" } };
  function sense(who, palsy) { return { cap: SENSE.cap, who: who, mus: [], view: SENSE.view, palsy: palsy }; }

  /* ---------------------------------------------------------------- 1. Spiral groove (arm): Foxall point B ----
     mm 0.0952 (105 px = 1 cm). Nerve 1.21 cm deep at point B (Foxall 2007): y = 46 + 1.21 x 105 = 173 (drawn at 175).
     CSA 3.1 mm² there: r = 1.0 mm = 10 px. It lies on the periosteum (Carlan 2007), with the profunda brachii vessels. */
  X.radial_arm = {
    title: "Radial nerve block at the spiral groove: posterolateral arm, in plane from lateral",
    scanTitle: "Sonoanatomy at the spiral groove", altLabel: "Level", alts: ALTS, recLab: RECLAB,
    entry: [640, 62], target: [346, 165], ori: ["Posterior", "Lateral"],
    fascia: [
      { id: "inv", n: "Deep fascia of the arm", d: "M0 82C160 78 400 76 640 80", t: "The sleeve of deep fascia around the arm, beneath the subcutaneous fat. A blunt needle gives a small click here." },
      { id: "pre", n: "Deep surface of the lateral head of triceps", d: "M0 210C80 208 170 200 222 190C246 184 262 172 270 162C282 152 300 150 330 149C356 150 376 156 392 168C408 182 420 200 432 216C452 246 470 270 500 290C560 316 600 326 640 332", t: "The thin fascial covering on the deep surface of the lateral head. The nerve and the profunda brachii vessels lie in loose tissue just beneath it, on the humerus. Local anaesthetic left inside the muscle does not reach the nerve." }
    ],
    shapes: [
      { id: "lh", t: "muscle", n: "Long head of triceps", l: "Long head", k: "path", d: "M0 86C80 80 170 82 248 88C258 108 264 134 264 160C256 172 240 182 220 188C160 200 80 206 0 208Z", lx: 120, ly: 146, rec: "weak", x: "The posterior, superficial head of triceps. Radial nerve; extends the elbow." },
      { id: "lat", t: "muscle", n: "Lateral head of triceps", l: "Lateral head", k: "path", d: "M256 88C340 80 470 78 640 84V330C580 322 522 304 476 276C458 252 442 226 424 206C410 186 398 170 380 160C360 151 330 148 302 150C288 151 278 156 272 162C272 134 266 108 256 88Z", lx: 500, ly: 160, rec: "strong", x: "Covers the nerve in the groove, and the muscle the in-plane needle crosses. Radial nerve; extends the elbow." },
      { id: "mh", t: "muscle", n: "Medial head of triceps", l: "Medial head", k: "path", d: "M0 216C80 212 160 206 214 196C238 190 256 180 266 170C266 184 262 196 256 206C238 216 222 238 212 268C196 318 170 360 152 400L0 400Z", lx: 92, ly: 300, rec: "weak", x: "The deep head of triceps, on the humerus deep and medial to the nerve. Radial nerve; extends the elbow." },
      { id: "pbv", t: "vein", n: "Profunda brachii vein", l: "PBV", k: "ellipse", cx: 280, cy: 182, rx: 7, ry: 4.5, lx: 262, ly: 200, avoid: 1, x: "A vena comitans of the profunda brachii artery, beside the nerve in the groove. It flattens under probe pressure.", c: R.foxall },
      { id: "pba", t: "artery", n: "Profunda brachii artery", l: "PBA", k: "circle", cx: 299, cy: 173, r: 7, lx: 296, ly: 140, rec: "strong", avoid: 1, x: "Runs with the nerve in the spiral groove. Find it with colour Doppler and keep the tip on the side of the nerve away from it.", c: R.foxall },
      { id: "rn", t: "nerve", n: "Radial nerve", l: "RN", k: "circle", cx: 330, cy: 175, r: 10, lx: 330, ly: 214, rec: "strong", target: 1, bright: 1, m: "Brachioradialis, the wrist and finger extensors and supinator. In cadavers the branches to triceps had already left", s: "The wrist and fingers extend", mv: "wristext",
        x: "A bright oval lying on the humerus, about 1.2 cm deep in volunteers, beside the profunda brachii artery and vein. It has not yet divided into its superficial and deep branches.", c: R.foxall,
        r3: { cap: "Wrist and finger extension", who: "Radial nerve → wrist and finger extensors", re: "brachioradialis|" + ECR + "|" + PIN, move: "wristext", view: { move: 1, zoom: 0.8 }, mus: MUS,
          palsy: "Wrist drop and finger drop: no active extension of the wrist, the thumb or the fingers at the knuckles, with numbness over the back of the thumb and the radial side of the hand. Elbow extension is probably kept." } },
      { id: "hum", t: "bone", n: "Humerus", l: "Humerus", k: "path", d: "M210 272C232 206 288 187 330 187C374 187 428 206 450 272L450 400L210 400Z", cortex: "M210 272C232 206 288 187 330 187C374 187 428 206 450 272", lx: 330, ly: 330, rec: "strong", hit: ["Hard stop: the humerus", "The nerve lies on the bone here. Withdraw slightly and do not inject against bone."], x: "A bright curved line with a dark shadow beneath it. In cadavers the nerve lay directly on the periosteum along the back of the humerus, with no true bony groove.", c: R.carlan }
    ],
    groove: "M268 166C276 156 290 152 304 152C332 150 360 153 378 162C394 172 404 186 412 200C390 192 362 188 330 188C300 188 278 194 258 204C262 192 266 180 268 166Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin and subcutaneous fat", "Cutaneous nerves run in this layer. The radial nerve itself lies deeper, on the humerus."],
      tri: ["Between the deep fascia and triceps", "Loose tissue between the muscle layers. Local anaesthetic here does not reach the nerve."],
      groove: ["Spiral groove, beside the nerve", "Loose tissue around the radial nerve and the profunda brachii vessels, between the lateral head of triceps and the humerus."],
      deep: ["Deep to the nerve", "Too deep. The humerus and the medial head of triceps lie here. Withdraw."]
    },
    zoneNote: { mh: ["warn", "The tip has passed the nerve into the medial head. Withdraw. "], lh: ["", "Too posterior: the nerve lies under the lateral head. "] },
    targetNote: "This is the target: beside the nerve, under the lateral head of triceps, on the side away from the profunda brachii artery.",
    avoidNote: "Find the profunda brachii artery and its veins with colour Doppler before the needle goes in: they run with the nerve in the groove.",
    dopNote: "The profunda brachii artery runs with the nerve in the spiral groove. Colour Doppler tells it apart from the nerve.",
    consensus: "Structures used to find the nerve in the volunteer study of this site.",
    la: { "in": [338, 172, 30, 14], ex: [338, 172, 30, 14] },
    refs: { stim: R.stim, sens: R.sens, press: R.press, cons: R.foxall, where: R.foxall, dog: R.dog, last: R.last },
    pressNote: PRESS,
    inj: {
      skin: "A skin wheal only. The nerve lies on the humerus, deep to the lateral head of triceps.",
      tri: "The fluid spreads between the muscle layers, away from the nerve.", triZ: [],
      z: { lat: ["The fluid swells inside the lateral head of triceps. Advance through its deep surface to reach the nerve.", 22, 14], lh: ["The fluid swells inside the long head of triceps, posterior to the nerve. Redirect.", 22, 14], mh: ["The fluid swells inside the medial head, deep to the nerve. Withdraw.", 18, 12] },
      deep: "Too deep. Withdraw towards the nerve.",
      far: [40, "The fluid spreads in the groove but away from the nerve. Move the tip to the side of the nerve before injecting more."],
      good: { "in": "The fluid spreads around the nerve in the groove, between triceps and the humerus.", ex: "The fluid spreads around the nerve in the groove, between triceps and the humerus." },
      tail: "In volunteers the nerve lay a mean of 1.2 cm deep at this point, beside the profunda brachii artery and vein, and had not yet divided.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, through the skin and the subcutaneous fat." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "lat+40", say: "Through the lateral head of triceps. The stimulator goes on at 1.0 mA. No twitch yet: the nerve is still more than a centimetre away.", on: 1, ma: 1, hold: 3000 },
      { to: "pre+2", pre: "Through the ", fas: "pre", hold: 3000 },
      { say: "Beneath it, about 3 mm from the nerve. At 1.0 mA the wrist and fingers extend: the radial nerve is answering.", hold: 2800 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L", say: "Advance two millimetres. The twitch returns at 0.5 mA: the tip is close.", hold: 2600 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve. Keep the tip in view.", ma: 0.2, hold: 2800 },
      { say: "Inject 5 mL against low pressure and watch the fluid surround the nerve. Do not inject with the nerve pressed against the bone.", inject: 1, vol: 5, hold: 4000 },
      { say: "Now try it yourself: drag the needle, change the current, and switch Level, above the image, to see what each level spares.", flash: 1, hold: 3600 }
    ],
    sv: { region: "Right arm and forearm, from behind", view: { body: "backarm" }, oi: OI,
      level: ["Level: spiral groove", "The nerve lies on the humerus with the profunda brachii artery and vein, about 1.2 cm deep, and has not yet divided.", R.foxall] },
    cover: {
      nerves: { "Superficial branch of radial nerve": "yes", "Posterior cutaneous nerve of forearm (radial nerve)": "part", "Inferior lateral cutaneous nerve of arm (radial nerve)": "part", "Posterior cutaneous nerve of arm (radial nerve)": "no" },
      skinTitle: "Cutaneous nerves",
      dermL: [SBRN_SKIN, ["PCNF", "Posterior cutaneous nerve of the forearm: back of the forearm and the skin over the lateral epicondyle. It runs beside the nerve through the groove", "part"], ["ILCNA", "Inferior lateral cutaneous nerve of the arm: skin over the lower biceps. It runs beside the nerve through the groove", "part"], ["PCNA", "Posterior cutaneous nerve of the arm: the first branch of the radial nerve", "no"], ["LCNF", "Lateral cutaneous nerve of the forearm (musculocutaneous): overlapped the radial territory in 75% of dissections", "no"]],
      groups: [{ re: "brachioradialis|" + ECR + "|" + PIN, k: 5 }],
      myoTitle: "Motor block at this level",
      myo: [["Radial", "Elbow flexion with the forearm mid-prone", "Brachioradialis", "yes"], ["Radial", "Wrist extension, radial side", "Extensor carpi radialis longus and brevis", "yes"], ["PIN", "Wrist extension, ulnar side", "Extensor carpi ulnaris (no separate 3D mesh)", "yes"]].concat(PIN_ROWS).concat([["Radial", "Elbow extension", "Triceps, anconeus: probably spared (inferred from cadaver anatomy)", "no"]]),
      myoNote: "In fresh cadavers every branch to triceps left before the spiral groove, and in one trial 1 of 12 patients had weak elbow extension after a block at the junction of the middle and lower thirds of the arm. An older series found branches to the lateral and medial heads arising within the groove in 70% and 52%, so some triceps weakness is possible. No trial has tested elbow extension after a block at the spiral groove itself.",
      osteo: [["Wrist joint capsule: the posterior interosseous nerve, one of its three main nerves, is blocked", "part", R.vandepol]],
      view: { body: "backarm" }, peel: { c: [-200, -55, 1150], r: 600 },
      level: ["Why this level", "In fresh cadavers every branch to triceps left over the tendon of latissimus dorsi, before the spiral groove, so elbow extension is probably kept. This is inferred from anatomy, not tested in patients. The posterior cutaneous nerve of the forearm and the lower lateral cutaneous nerve of the arm travel with the nerve through the groove and may be blocked too.", R.bertelli22],
      cites: { derm: [R.abrams92, R.bertelli22, R.masquelet, R.mackinnon], myo: [R.bertelli22, R.mombellet, R.zhu, R.stanescu], osteo: [R.vandepol, R.elgafy] },
      note: NOTE }
  };

  /* ---------------------------------------------------------------- 2. Above the elbow: Foxall point C ----
     mm 0.0952. Nerve 1.71 cm deep at point C (Foxall 2007): y = 46 + 1.71 x 105 = 226. CSA 2.9 mm²: r = 10 px.
     It lies between brachialis (medial, deep) and brachioradialis (lateral), not yet divided. */
  X.radial_elbow = {
    title: "Radial nerve block above the elbow: between brachialis and brachioradialis, in plane from lateral",
    scanTitle: "Sonoanatomy above the elbow", altLabel: "Level", alts: ALTS, recLab: RECLAB,
    entry: [640, 64], target: [362, 214], ori: ["Medial", "Lateral"],
    fascia: [
      { id: "inv", n: "Deep fascia of the arm", d: "M0 80C200 76 420 74 640 78", t: "The sleeve of deep fascia beneath the subcutaneous fat and the cephalic vein. A small click as the needle passes." },
      { id: "pre", n: "Deep surface of brachioradialis", d: "M0 202C80 202 150 198 192 190C222 182 242 166 252 150C256 142 260 136 266 132C284 160 310 182 338 195C352 202 364 208 371 216C380 230 384 246 391 261C400 278 412 292 425 302C440 284 456 272 478 264C530 250 590 242 640 239", t: "The thin fascial covering on the deep surface of brachioradialis. The nerve lies in the fat of the cleft just beyond it, between brachioradialis and brachialis. Local anaesthetic left inside the muscle does not reach the nerve." }
    ],
    shapes: [
      { id: "cv", t: "vein", n: "Cephalic vein", l: "CV", k: "ellipse", cx: 236, cy: 62, rx: 13, ry: 5.5, lx: 236, ly: 40, avoid: 1, x: "Runs in the subcutaneous fat along the lateral border of biceps. It flattens under probe pressure; the lateral cutaneous nerve of the forearm lies close to it.", c: R.khadanovich },
      { id: "bic", t: "muscle", n: "Biceps brachii", l: "Biceps", k: "path", d: "M0 84C80 82 170 84 232 92C244 110 252 128 254 144C238 164 210 180 160 190C100 198 50 200 0 198Z", lx: 110, ly: 142, rec: "weak", x: "The superficial muscle on the medial side of this view. Musculocutaneous nerve; flexes the elbow and supinates the forearm." },
      { id: "brach", t: "muscle", n: "Brachialis", l: "Brachialis", k: "path", d: "M0 206C70 206 140 202 186 194C218 186 240 170 252 152C270 172 292 192 314 208C326 222 330 238 346 258C362 276 380 288 398 296C372 304 330 310 290 316C220 326 120 340 0 350Z", lx: 160, ly: 276, rec: "strong", x: "Lies on the humerus, medial and deep to the nerve. Mainly the musculocutaneous nerve; its lateral part was supplied by the radial nerve in 10 of 20 arms. Flexes the elbow.", c: R.abrams97 },
      { id: "br", t: "muscle", n: "Brachioradialis", l: "Brachioradialis", k: "path", d: "M240 88C330 80 480 78 640 82L640 236C580 240 520 248 476 262C454 270 438 284 424 300C410 290 398 276 390 260C382 244 378 228 370 214C360 204 350 198 338 194C310 182 284 160 266 132C256 116 248 102 240 88Z", lx: 520, ly: 160, rec: "strong", x: "The lateral muscle, and the one the in-plane needle crosses. Radial nerve: its branch leaves close to this level. Flexes the elbow with the forearm mid-prone.", c: R.latev },
      { id: "ecrl", t: "muscle", n: "Extensor carpi radialis longus", l: "ECRL", k: "path", d: "M640 242L640 330C590 318 540 308 480 306C460 306 444 306 432 306C446 288 462 274 482 266C530 252 590 244 640 242Z", lx: 560, ly: 288, rec: "weak", x: "Deep and lateral, from the lateral supracondylar ridge. Radial nerve, by a branch that leaves after the branch to brachioradialis. Extends the wrist.", c: R.bertelli24 },
      { id: "rn", t: "nerve", n: "Radial nerve", l: "RN", k: "circle", cx: 346, cy: 226, r: 10, lx: 300, ly: 246, rec: "strong", target: 1, bright: 1, m: "The wrist and finger extensors and supinator, and brachioradialis if its branch has not yet left. Triceps is not supplied from here", s: "The wrist extends", mv: "wristext",
        x: "A bright oval in the cleft between brachioradialis and brachialis, about 1.7 cm deep in volunteers. It has not yet divided: the bifurcation lay within 2.1 cm of the lateral epicondyle in every one of 20 dissected arms.", c: R.abrams92,
        r3: { cap: "Wrist extension", who: "Radial nerve → extensor carpi radialis longus and brevis", re: ECR + "|brachioradialis|" + PIN, move: "wristext", view: { move: 1, zoom: 0.8 }, mus: MUS,
          palsy: "Weak wrist, finger and thumb extension, with numbness over the back of the thumb and the radial side of the hand. Triceps works normally." } },
      { id: "hum", t: "bone", n: "Humerus, above the lateral epicondyle", l: "Humerus", k: "path", d: "M120 362C200 338 300 318 400 308C470 302 550 310 640 334L640 400L120 400Z", cortex: "M120 362C200 338 300 318 400 308C470 302 550 310 640 334", lx: 380, ly: 360, rec: "weak", hit: ["Hard stop: the humerus", "Too deep: the nerve lies in the cleft above the bone. Withdraw and redirect more superficially."], x: "The front of the lower humerus, widening towards the epicondyles. A bright line with a dark shadow beneath it." }
    ],
    groove: "M254 150C272 170 300 190 320 204C330 220 336 238 348 256C364 274 384 288 400 296C412 296 420 300 425 302C412 292 400 278 391 261C384 246 380 230 371 216C364 208 352 202 338 195C310 182 284 160 266 132C262 138 258 144 254 150Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin and subcutaneous fat", "The cephalic vein runs in this layer."],
      tri: ["Between the deep fascia and the muscles", "Loose tissue around biceps and brachioradialis. The nerve lies deeper, in the cleft beneath brachioradialis."],
      groove: ["Cleft between brachioradialis and brachialis", "The radial nerve runs in this cleft above the elbow, before it divides."],
      deep: ["Deep to the cleft", "Too deep: the humerus lies here. Withdraw."]
    },
    zoneNote: { brach: ["warn", "The tip has crossed the cleft into brachialis. Withdraw. "], bic: ["", "Too medial and superficial. "], ecrl: ["", "Too lateral and deep. "] },
    targetNote: "This is the target: in the cleft between brachioradialis and brachialis, beside the nerve, before it divides.",
    avoidNote: "Find the cephalic vein in the subcutaneous fat before the needle goes in.",
    consensus: "Structures used to find the nerve in the volunteer study of this site.",
    la: { "in": [356, 232, 18, 34], ex: [356, 232, 18, 34] },
    refs: { stim: R.stim, sens: R.sens, press: R.press, cons: R.foxall, where: R.foxall, dog: R.dog, last: R.last },
    pressNote: PRESS,
    inj: {
      skin: "A skin wheal only. The nerve lies in the cleft beneath brachioradialis.",
      tri: "The fluid spreads around the muscles, superficial to the cleft. It does not reach the nerve.", triZ: [],
      z: { br: ["The fluid swells inside brachioradialis. Advance through its deep surface into the cleft.", 22, 14], brach: ["The fluid swells inside brachialis, medial to the nerve. Withdraw into the cleft.", 20, 14], bic: ["The fluid swells inside biceps. Redirect laterally and deeper.", 22, 14], ecrl: ["The fluid swells inside extensor carpi radialis longus. Withdraw and redirect.", 20, 12] },
      deep: "Too deep. Withdraw towards the nerve.",
      far: [44, "The fluid spreads in the cleft but away from the nerve. Move the tip beside the nerve."],
      good: { "in": "The fluid fills the cleft around the nerve, between brachioradialis and brachialis.", ex: "The fluid fills the cleft around the nerve, between brachioradialis and brachialis." },
      tail: "In volunteers this point lay 1.7 cm deep, and the authors suggested it as the better site because the risk of puncturing a vessel is smaller than in the spiral groove.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, lateral to the cephalic vein." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "br+60", say: "Into brachioradialis. The stimulator goes on at 1.0 mA. No twitch yet.", on: 1, ma: 1, hold: 2800 },
      { to: "L-24", say: "The tip is still inside brachioradialis, about 3 mm from the nerve. At 1.0 mA the wrist extends: the radial nerve is answering.", hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "pre+2", pre: "Through the ", fas: "pre", hold: 3200 },
      { to: "L", say: "In the cleft beside the nerve. The twitch returns at 0.5 mA: the tip is close.", hold: 2600 },
      { say: "Down to 0.2 mA. No twitch: the stimulator gives no sign that the tip is inside the nerve. Keep the tip in view.", ma: 0.2, hold: 2800 },
      { say: "Inject 5 mL against low pressure and watch the fluid fill the cleft around the nerve.", inject: 1, vol: 5, hold: 4000 },
      { say: "Now try it yourself: drag the needle, change the current, and switch Level, above the image, to compare what each level spares.", flash: 1, hold: 3600 }
    ],
    sv: { region: "Right elbow and forearm", view: { body: "elbow" }, oi: OI,
      level: ["Level: above the elbow", "The posterior cutaneous nerve of the forearm has already left, a mean of 14.2 cm above the lateral epicondyle in cadavers: the back of the forearm keeps its feeling.", R.starr] },
    cover: {
      nerves: { "Superficial branch of radial nerve": "yes", "Posterior cutaneous nerve of forearm (radial nerve)": "no", "Inferior lateral cutaneous nerve of arm (radial nerve)": "no", "Posterior cutaneous nerve of arm (radial nerve)": "no" },
      skinTitle: "Cutaneous nerves",
      dermL: [SBRN_SKIN, ["PCNF", "Posterior cutaneous nerve of the forearm: back of the forearm. It left the radial nerve a mean of 14.2 cm above the lateral epicondyle", "no"], ["ILCNA", "Inferior lateral cutaneous nerve of the arm: leaves with it, in the arm", "no"], ["PCNA", "Posterior cutaneous nerve of the arm: the first branch of the radial nerve", "no"], ["LCNF", "Lateral cutaneous nerve of the forearm (musculocutaneous): overlapped the radial territory in 75% of dissections", "no"]],
      groups: [{ re: ECR + "|" + PIN, k: 5 }, { re: "brachioradialis", k: 6 }],
      myoTitle: "Motor block at this level",
      myo: [["Radial", "Elbow flexion with the forearm mid-prone", "Brachioradialis: its branch leaves close to this level", "part"], ["Radial", "Wrist extension, radial side", "Extensor carpi radialis longus and brevis", "yes"], ["PIN", "Wrist extension, ulnar side", "Extensor carpi ulnaris (no separate 3D mesh)", "yes"]].concat(PIN_ROWS).concat([["Radial", "Elbow extension", "Triceps, anconeus", "no"]]),
      myoNote: "The branch to brachioradialis arose a mean of 30 mm above the lateral epicondyle in one series, and between 2.2 and 6.3 cm above the epicondyles in another. The branch to extensor carpi radialis longus follows it. The nerve divides lower down, a mean of 92 mm below the lateral intermuscular septum, so the branch to extensor carpi radialis brevis and everything supplied through the posterior interosseous nerve are blocked.",
      osteo: [["Wrist joint capsule: the posterior interosseous nerve, one of its three main nerves, is blocked", "part", R.vandepol]],
      view: { body: "elbow" }, peel: { c: [-228, -82, 1040], r: 500 },
      level: ["Why this level", "Just above the elbow the nerve lies between brachialis and brachioradialis and has not yet divided, so the superficial branch and the posterior interosseous nerve are blocked together.", R.foxall],
      cites: { derm: [R.abrams92, R.starr, R.bertelli22, R.mackinnon], myo: [R.latev, R.hosapatna, R.bertelli24, R.branovacki, R.ozkan], osteo: [R.vandepol, R.elgafy] },
      note: NOTE }
  };

  /* ---------------------------------------------------------------- 3. Forearm: superficial branch beside the radial artery ----
     mm 0.07 (143 px = 1 cm): a magnified field, justified because every structure of interest lies within 2.5 cm of the skin.
     The branch lies behind brachioradialis, close to the lateral side of the radial artery (Saima 2021). Sensory: noStim. */
  X.radial_forearm = {
    title: "Superficial branch of the radial nerve: mid-forearm, beside the radial artery",
    scanTitle: "Sonoanatomy of the mid-forearm", altLabel: "Level", alts: ALTS, recLab: RECLAB, mm: 0.07,
    entry: [640, 58], target: [377, 176], ori: ["Medial", "Lateral"],
    noStim: 1, stimNote: STIMNOTE,
    fascia: [
      { id: "inv", n: "Deep fascia of the forearm", d: "M0 88C200 86 420 86 640 88", t: "The deep fascia of the forearm, beneath the subcutaneous fat. A small click as the needle passes." },
      { id: "pre", n: "Deep surface of brachioradialis", d: "M0 180C100 180 200 178 262 174C300 166 330 164 360 164C400 164 440 166 480 172C540 180 600 190 640 196", t: "The thin fascial covering on the deep surface of brachioradialis. The superficial branch and, medial to it, the radial artery lie just beneath it." }
    ],
    shapes: [
      { id: "fcr", t: "muscle", n: "Flexor carpi radialis", l: "FCR", k: "path", d: "M30 94C110 90 210 90 270 96C282 114 286 140 280 162C230 172 150 176 60 176C40 160 30 124 30 94Z", lx: 150, ly: 136, rec: "weak", x: "The muscle medial to the radial artery. Median nerve; flexes the wrist." },
      { id: "br", t: "muscle", n: "Brachioradialis", l: "Brachioradialis", k: "path", d: "M300 94C380 90 500 88 640 90L640 194C590 188 530 176 470 168C430 162 396 160 372 162C346 160 322 150 304 130C296 116 294 104 300 94Z", lx: 500, ly: 130, rec: "strong", x: "The superficial muscle on the radial side of the forearm, and the one the needle crosses. The superficial branch runs under it. Radial nerve; flexes the elbow with the forearm mid-prone.", c: R.saima },
      { id: "fds", t: "muscle", n: "Flexor digitorum superficialis", l: "FDS", k: "path", d: "M0 192C80 188 170 192 240 206C266 214 280 228 286 246C288 272 280 302 262 334C180 344 90 348 0 352Z", lx: 110, ly: 270, rec: "weak", x: "Deep and medial. Median nerve; flexes the fingers." },
      { id: "fpl", t: "muscle", n: "Flexor pollicis longus", l: "FPL", k: "path", d: "M292 246C330 232 384 228 440 230C500 232 560 240 640 250L640 318C600 314 572 318 562 326C530 304 490 294 450 294C410 294 372 302 344 330C320 340 298 342 274 340C288 310 296 278 292 246Z", lx: 470, ly: 268, rec: "weak", x: "Deep to the radial vessels, on the front of the radius. Anterior interosseous branch of the median nerve; flexes the thumb." },
      { id: "rvc", t: "vein", n: "Vena comitans of the radial artery", l: "VC", k: "ellipse", cx: 272, cy: 212, rx: 7, ry: 4.5, lx: 250, ly: 228, avoid: 1, x: "A small vein beside the radial artery. It flattens under probe pressure." },
      { id: "ra", t: "artery", n: "Radial artery", l: "RA", k: "circle", cx: 302, cy: 198, r: 17, lx: 302, ly: 202, rec: "strong", avoid: 1, x: "Pulsatile and non-compressible. The superficial branch runs close to its lateral side under brachioradialis. In 100 volunteers scanned with ultrasound it left the artery a mean of 9.4 cm above the radial styloid in men and 8.2 cm in women.", c: R.saima },
      { id: "sbrn", t: "nerve", n: "Superficial branch of the radial nerve", l: "SBRN", k: "circle", cx: 360, cy: 186, r: 11, lx: 366, ly: 218, rec: "strong", target: 1, bright: 1, m: "No muscles. It carries sensation from the back of the thumb and the radial side of the back of the hand", s: "No twitch: a sensory branch",
        x: "A small bright oval under brachioradialis, lateral to the radial artery. It is sensory only: blocking it here may spare every radial motor function.", c: R.mccartney,
        r3: sense("Superficial branch of the radial nerve → skin only", "Numbness over the back of the thumb and the radial side of the back of the hand. No weakness: the branch carries no motor fibres.") },
      { id: "rad", t: "bone", n: "Radius", l: "Radius", k: "path", d: "M340 336C370 306 410 296 450 296C490 296 530 306 560 330L560 400L340 400Z", cortex: "M340 336C370 306 410 296 450 296C490 296 530 306 560 330", lx: 450, ly: 362, rec: "weak", hit: ["Hard stop: the radius", "Far too deep for this block. Withdraw: the branch lies under brachioradialis, about 1 cm deep."], x: "A bright curved line with a dark shadow beneath it." }
    ],
    groove: "M262 176C300 166 340 166 380 166C430 166 470 172 520 182C500 196 470 208 440 214C400 222 360 226 320 230C300 232 290 232 282 228C278 210 272 192 262 176Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin and subcutaneous fat", "The lateral cutaneous nerve of the forearm runs in this layer, close to the cephalic vein."],
      tri: ["Between the deep fascia and the muscles", "Fat between brachioradialis and flexor carpi radialis. The branch lies deeper, under brachioradialis."],
      groove: ["Under brachioradialis, beside the radial artery", "The superficial branch runs in this plane, close to the lateral side of the radial artery."],
      deep: ["Deep to the radial vessels", "Too deep: flexor pollicis longus and the radius lie here. Withdraw."]
    },
    zoneNote: { fpl: ["warn", "The tip has passed the plane of the branch. Withdraw. "], fcr: ["", "Too medial: the radial artery lies between you and the branch. "] },
    targetNote: "This is the target: beside the superficial branch, under brachioradialis, on the side away from the radial artery.",
    avoidNote: "Find the radial artery and its veins before the needle goes in: the branch lies close to the lateral side of the artery.",
    dopNote: "Colour Doppler shows the radial artery. The branch is the small bright oval just lateral to it.",
    consensus: "Structures used to find the branch in the volunteer studies on this page.",
    la: { "in": [370, 190, 26, 12], ex: [370, 190, 26, 12] },
    refs: { stim: R.stim, sens: R.sens, press: R.press, cons: R.saima, where: R.mccartney, dog: R.dog, last: R.last },
    pressNote: PRESS,
    inj: {
      skin: "A skin wheal only. The branch lies under brachioradialis.",
      tri: "The fluid spreads above brachioradialis and flexor carpi radialis, superficial to the branch.", triZ: [],
      z: { br: ["The fluid swells inside brachioradialis. Advance through its deep surface to the branch.", 20, 12], fcr: ["The fluid swells inside flexor carpi radialis, medial to the artery. Redirect.", 20, 12], fds: ["Too deep and medial. Withdraw.", 18, 12], fpl: ["The fluid swells inside flexor pollicis longus, deep to the branch. Withdraw.", 18, 12] },
      deep: "Too deep. Withdraw towards the branch.",
      far: [48, "The fluid spreads in the right plane but away from the branch. Move the tip beside it."],
      good: { "in": "The fluid spreads under brachioradialis and surrounds the branch.", ex: "The fluid spreads under brachioradialis and surrounds the branch." },
      tail: "Blocking the superficial branch here may spare all radial motor function.",
      refuse: REFUSE
    },
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane. There is no nerve stimulator for this block: the branch is sensory." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "br+40", say: "Into brachioradialis. Keep the whole shaft in view and the radial artery on the far side of the branch.", hold: 3000 },
      { to: "pre+2", pre: "Through the ", fas: "pre", hold: 3200 },
      { to: "L", say: "The tip lies beside the branch, on its lateral side, away from the radial artery.", hold: 2800 },
      { say: "Inject 5 mL against low pressure, the volume per nerve used in one mid-forearm trial, and watch the fluid surround the branch.", inject: 1, vol: 5, hold: 4000 },
      { say: "Now try it yourself, and switch Level, above the image, to compare the motor block at each level.", flash: 1, hold: 3400 }
    ],
    sv: { region: "Right forearm and hand", view: { body: "forearm" }, oi: OI,
      level: ["Level: mid-forearm", "The superficial branch runs under brachioradialis close to the lateral side of the radial artery. On ultrasound it left the artery a mean of 9.4 cm above the radial styloid in men and 8.2 cm in women, so block it above that point.", R.saima] },
    cover: {
      nerves: { "Superficial branch of radial nerve": "yes", "Posterior cutaneous nerve of forearm (radial nerve)": "no", "Inferior lateral cutaneous nerve of arm (radial nerve)": "no", "Posterior cutaneous nerve of arm (radial nerve)": "no" },
      skinTitle: "Cutaneous nerves",
      dermL: [SBRN_SKIN, ["Digits", "Digital territory varies: the radial two and a half digits in 45% of dissections, three and a half in 30%", "part"], ["PCNF", "Posterior cutaneous nerve of the forearm: back of the forearm", "no"], ["LCNF", "Lateral cutaneous nerve of the forearm (musculocutaneous): overlapped the radial territory in 75% of dissections", "no"]],
      groups: [],
      myoTitle: "Motor block at this level",
      myo: NO_MOTOR,
      myoNote: "The superficial branch carries no motor fibres. The deep branch left it at the elbow: the division lay within 2.1 cm of the lateral epicondyle in 20 dissected arms.",
      osteo: [["Wrist joint capsule: the superficial branch gives it only minor connections", "no", R.vandepol]],
      view: { body: "forearm" }, peel: { c: [-242, -95, 930], r: 380 },
      level: ["Why this level", "The superficial branch is sensory. Blocked here, beside the radial artery under brachioradialis, it may leave every radial motor function intact.", R.mccartney],
      cites: { derm: [R.abrams92, R.auerbach, R.mackinnon], myo: [R.mccartney, R.abrams92], osteo: [R.vandepol] },
      note: NOTE }
  };

  /* ---------------------------------------------------------------- 4. Wrist: subcutaneous branches over the radial side ----
     mm 0.06 (167 px = 1 cm): a magnified field, justified because the branches lie within 5 mm of the skin.
     The branch becomes subcutaneous about 9 cm above the radial styloid and divides about 5 cm above it (Abrams 1992); it lay
     under the cephalic vein in 80% (Robson 2008). The engine needs two layers above the target: here they are the skin (inv)
     and the membranous layer of the superficial fascia (pre; Abu-Hijleh 2006). That layer is far too thin to feel: its
     resistance is set very low. Placing the branches beneath it is a modelling choice, stated in the text. Sensory: noStim. */
  X.radial_wrist = {
    title: "Superficial branch of the radial nerve at the wrist: subcutaneous branches over the radial side",
    scanTitle: "Sonoanatomy over the radial side of the wrist", altLabel: "Level", alts: ALTS, recLab: RECLAB, mm: 0.06,
    entry: [640, 54], target: [322, 118], ori: ["Palmar", "Dorsal"],
    noStim: 1, stimNote: STIMNOTE,
    fascia: [
      { id: "inv", n: "Skin", d: "M0 62C200 60 440 60 640 62", t: "The skin of the wrist. The needle meets its first resistance here." },
      { id: "pre", n: "Membranous layer of the superficial fascia", res: 4, d: "M0 98C120 96 240 98 278 104C292 108 310 108 324 104C380 96 500 92 640 90", t: "A thin fibrous sheet within the subcutaneous fat, found over the whole upper limb and thinnest over the back of the hand. It splits around the large subcutaneous veins. It is far too thin to feel. In this schematic the branches lie in the fat beneath it, under the cephalic vein." }
    ],
    shapes: [
      { id: "brt", t: "muscle", n: "Tendon of brachioradialis", l: "BR tendon", k: "path", d: "M120 160C160 152 230 152 280 158C290 166 290 180 282 188C230 192 160 192 120 186C112 178 112 168 120 160Z", lx: 200, ly: 176, rec: "weak", x: "Flattening towards its insertion at the base of the radial styloid. The superficial branch emerged from under it in the forearm.", c: R.robson },
      { id: "apl", t: "muscle", n: "Tendons of abductor pollicis longus and extensor pollicis brevis", l: "APL / EPB", k: "ellipse", cx: 400, cy: 176, rx: 50, ry: 20, lx: 400, ly: 180, rec: "weak", x: "The first dorsal compartment, beneath the extensor retinaculum. Branches of the superficial branch cross over it." , c: R.robson },
      { id: "ecr", t: "muscle", n: "Tendons of extensor carpi radialis longus and brevis", l: "ECRL / ECRB", k: "ellipse", cx: 584, cy: 182, rx: 46, ry: 16, lx: 584, ly: 186, rec: "weak", x: "The second dorsal compartment, dorsal to the first." },
      { id: "ra", t: "artery", n: "Radial artery", l: "RA", k: "circle", cx: 66, cy: 186, r: 19, lx: 66, ly: 190, rec: "weak", avoid: 1, x: "Deep to the deep fascia on the palmar side. A sensory branch lay close to it near the radial styloid in 18 of 25 forearms, which may explain why radial artery puncture hurts.", c: R.robson },
      { id: "cv", t: "vein", n: "Cephalic vein", l: "CV", k: "ellipse", cx: 300, cy: 94, rx: 22, ry: 9, lx: 300, ly: 76, rec: "strong", avoid: 1, x: "Superficial, in the subcutaneous fat. The superficial branch lay beneath it in 20 of 25 forearms, so avoid cannulating it in the distal third of the forearm.", c: R.robson },
      { id: "lcnf", t: "nerve", n: "Lateral cutaneous nerve of the forearm", l: "LCNF", k: "circle", cx: 140, cy: 122, r: 6, lx: 140, ly: 144, bright: 1, m: "No muscles. It carries sensation from the lateral forearm and, in about half of hands, the base of the thumb", s: "No twitch: a sensory nerve",
        x: "The end of the musculocutaneous nerve. It reached the base of the thumb or beyond in 47% of 68 limbs and joined the superficial branch in 41%. Block it too if the thumb base must be numb.", c: R.palackic,
        r3: sense("Lateral cutaneous nerve of the forearm → skin only", "Numbness over the lateral forearm and, in many hands, the base of the thumb. No weakness.") },
      { id: "sb2", t: "nerve", n: "Superficial branch of the radial nerve: palmar division", l: "SBRN", k: "circle", cx: 236, cy: 118, r: 7, lx: 236, ly: 140, bright: 1, m: "No muscles. It carries sensation from the back of the thumb", s: "No twitch: a sensory branch",
        x: "One of the branches of the superficial branch. It divides a mean of 5 cm above the radial styloid, into a median of four branches.", c: R.robson,
        r3: sense("Superficial branch of the radial nerve → skin only", "Numbness over part of the back of the thumb. No weakness.") },
      { id: "sb1", t: "nerve", n: "Superficial branch of the radial nerve", l: "SBRN", k: "circle", cx: 306, cy: 121, r: 8, lx: 306, ly: 146, rec: "strong", target: 1, bright: 1, m: "No muscles. It carries sensation from the back of the thumb, the radial side of the back of the hand and the radial fingers", s: "No twitch: a sensory branch",
        x: "Small bright ovals in the subcutaneous fat, often beneath the cephalic vein. A mean of 5.8 branches crossed the wrist in one series.", c: R.auerbach,
        r3: sense("Superficial branch of the radial nerve → skin only", "Numbness over the back of the thumb and the radial side of the back of the hand. No weakness: the branch carries no motor fibres.") },
      { id: "sb3", t: "nerve", n: "Superficial branch of the radial nerve: dorsal division", l: "SBRN", k: "circle", cx: 410, cy: 130, r: 6, lx: 432, ly: 146, bright: 1, m: "No muscles. It carries sensation from the back of the index and middle fingers", s: "No twitch: a sensory branch",
        x: "A dorsal branch, crossing over the first dorsal compartment. The needle passes close to it.", c: R.robson,
        r3: sense("Superficial branch of the radial nerve → skin only", "Numbness over the back of the index and middle fingers. No weakness.") },
      { id: "rad", t: "bone", n: "Radius, distal end", l: "Radius", k: "path", d: "M60 252C200 218 400 202 640 222L640 400L60 400Z", cortex: "M60 252C200 218 400 202 640 222", lx: 360, ly: 300, rec: "weak", hit: ["Hard stop: the radius", "Far too deep. The branches lie in the subcutaneous fat, a few millimetres under the skin."], x: "The distal radius, close beneath the tendons. A bright line with a dark shadow." }
    ],
    groove: "M0 100C120 98 240 100 278 106C300 110 316 110 330 106C400 98 520 94 640 92L640 150C500 152 300 154 0 150Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the dorsal end of the probe, in plane, almost flat to the skin."],
      subcut: ["Skin", "The tip is in the skin. A wheal here is a landmark injection, not a block of the branches beneath."],
      tri: ["Superficial fat", "The fat just under the skin. The cephalic vein lies at this depth."],
      groove: ["Deep fat, beside the branches", "In this schematic the branches lie here, beneath the cephalic vein and superficial to the deep fascia."],
      deep: ["Deep fascia and tendons", "Too deep. At the wrist the branches lie superficial to the deep fascia. Withdraw."]
    },
    zoneNote: { apl: ["warn", "Too deep: the tip is in the tendons of the first compartment. Withdraw. "], ecr: ["warn", "Too deep: the tip is in the tendons of the second compartment. Withdraw. "], brt: ["warn", "Too deep: the tip is in the tendon of brachioradialis. Withdraw. "] },
    targetNote: "This is the target: in the fat beside the branches, beneath the cephalic vein.",
    avoidNote: "Find the cephalic vein and the radial artery before the needle goes in. The branches often lie beneath the vein.",
    consensus: "Structures used to find the branches in the dissection studies on this page.",
    la: { "in": [300, 124, 80, 12], ex: [300, 124, 80, 12] },
    refs: { stim: R.stim, sens: R.sens, press: R.press, cons: R.robson, where: R.abrams92, dog: R.dog, last: R.last },
    pressNote: PRESS,
    inj: {
      skin: "An intradermal wheal. The branches lie a few millimetres deeper, in the fat.",
      tri: "The fluid spreads in the superficial fat. It may reach some branches, but it is above the plane where they lie in this schematic.", triZ: [],
      z: { apl: ["Do not inject into the tendons. Withdraw into the fat.", 14, 8], ecr: ["Do not inject into the tendons. Withdraw into the fat.", 14, 8], brt: ["Do not inject into the tendon. Withdraw into the fat.", 14, 8] },
      deep: "Too deep. Withdraw into the fat above the deep fascia.",
      far: [90, "The fluid spreads in the right layer but far from the branches. Move the tip closer before injecting more."],
      good: { "in": "The fluid spreads through the fat around the branches, beneath the vein.", ex: "The fluid spreads through the fat around the branches, beneath the vein." },
      tail: "The branch becomes subcutaneous about 9 cm above the radial styloid and divides about 5 cm above it, so at the wrist it is several small branches. In the hand it most often supplied the thumb, the index finger and the radial side of the middle finger.",
      refuse: REFUSE
    },
    steps: [
      { to: 10, say: "The needle enters at the dorsal end of the probe, in plane and almost flat. There is no nerve stimulator for this block: the branches are sensory." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "tri+60", say: "Through the superficial fat. A dorsal branch lies just beneath the path: keep the tip in view.", hold: 3000 },
      { to: "pre+2", pre: "Into the deeper fat, past the ", fas: "pre", hold: 3600 },
      { to: "L", say: "The tip lies beside the main branch, beneath the cephalic vein.", hold: 2800 },
      { say: "Inject against low pressure and watch the fluid spread along the layer to the other branches.", inject: 1, vol: 5, hold: 4000 },
      { say: "The lateral cutaneous nerve of the forearm, on the palmar side, often shares this skin. Now try it yourself, and switch Level to compare.", flash: 1, hold: 3800 }
    ],
    sv: { region: "Right wrist and back of the hand", view: { body: "handback" }, oi: OI,
      level: ["Level: wrist", "The lateral cutaneous nerve of the forearm overlapped the territory of the superficial branch in 75% of dissections: block it too if the thumb base must be numb.", R.mackinnon] },
    cover: {
      nerves: { "Superficial branch of radial nerve": "yes", "Posterior cutaneous nerve of forearm (radial nerve)": "no", "Inferior lateral cutaneous nerve of arm (radial nerve)": "no", "Posterior cutaneous nerve of arm (radial nerve)": "no" },
      skinTitle: "Cutaneous nerves",
      dermL: [SBRN_SKIN, ["Digits", "Digital territory varies: the radial two and a half digits in 45% of dissections, three and a half in 30%", "part"], ["LCNF", "Lateral cutaneous nerve of the forearm (musculocutaneous): reached the base of the thumb or beyond in 47% and joined the superficial branch in 41%", "no"], ["PCNF", "Posterior cutaneous nerve of the forearm: back of the forearm", "no"]],
      groups: [],
      myoTitle: "Motor block at this level",
      myo: NO_MOTOR,
      myoNote: "No motor block: a landmark wrist block that includes the superficial branch causes little if any motor block, so active movement is kept during and after surgery.",
      osteo: [["Wrist joint capsule: the superficial branch gives it only minor connections", "no", R.vandepol]],
      view: { body: "handback" }, peel: { c: [-262, -115, 815], r: 220 },
      level: ["Why this level", "The superficial branch becomes subcutaneous about 9 cm above the radial styloid and divides about 5 cm above it, so at the wrist it is several small branches in the subcutaneous fat.", R.abrams92],
      cites: { derm: [R.abrams92, R.auerbach, R.palackic], myo: [R.kocheta], osteo: [R.vandepol] },
      note: NOTE }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registries radial_arm and radial_elbow get a stim object
   keyed by shape id (rn) with the block-level fields beside it; radial_forearm and radial_wrist are blocks of the sensory superficial branch and
   carry a block-level record with none: true (stim-format.md sections 3 and 4). Reference numbers (ref:N) are those on radial-nerve.html:
   3 Sehmbi 2015, 34 Bigeleisen 2009, 35 Perlas 2006. Named sources beyond the page are given in full (block-check source verification,
   7 December 2026, record radial-nerve.html). Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.radial_arm) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var NBE = { short: "nerveblocks.co.uk, elbow page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: elbow block (reached from nerveblocks.co.uk; dated 2009). Stimulator at 0.5 mA; radial: finger extension; median: finger flexion and wrist flexion; ulnar: finger flexion on the ulnar side and ulnar deviation of the wrist; no twitch below 0.2 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/Elbow%20block.htm" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No threshold study exists at this nerve; the 0.2 mA warning was measured at the trunks (ref 34).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: THR, responses: responses, sources: sources }; }
  var NOTE = "A stimulator response is described for the arm only: thumb and finger extension below the spiral groove or at the elbow (ref 3); finger extension at the elbow (nerveblocks.co.uk); wrist and finger extension as the hallmark of radial nerve stimulation in general (Neal 2009). The stimulator is set at 0.5 mA from the start for elbow blocks and the current reduced so that there is no twitch below 0.2 mA (nerveblocks.co.uk). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. No twitch does not prove distance (ref 35).";
  var RESP = [
    { movement: "Finger and thumb extension", muscles: "extensor digitorum, extensor pollicis longus", nerve: "radial nerve (posterior interosseous)", roots: "C7, C8 (T1)", acceptable: true, move: "fingerext", sketch: "fingerext",
      note: "Thumb and finger extension is the response named for a block in the arm (ref 3); finger extension at the elbow (nerveblocks.co.uk)." },
    { movement: "Wrist extension", muscles: "extensor carpi radialis longus and brevis", nerve: "radial nerve", roots: "C6, C7", acceptable: true, move: "wristext", sketch: "wristext",
      note: "Wrist and finger extension is the hallmark of radial nerve stimulation in general (Neal 2009); not named for this block by ref 3." }
  ];
  P.radial_arm.stim = { start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: NOTE + " In the spiral groove the branches to triceps have usually already left (page text), so the elbow does not extend.",
    sources: ["ref:3", "ref:34", "ref:35", NBE, NEAL],
    rn: rec(RESP, ["ref:3", NBE, NEAL, ROOTS]) };
  P.radial_elbow.stim = { start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: NOTE + " Above the elbow triceps is no longer supplied, so the response is in the wrist, fingers and thumb.",
    sources: ["ref:3", "ref:34", "ref:35", NBE, NEAL],
    rn: rec(JSON.parse(JSON.stringify(RESP)), ["ref:3", NBE, NEAL, ROOTS]) };
  var NONE_NOTE = "The superficial branch of the radial nerve carries no motor fibres, so a nerve stimulator gives no twitch here; the block is guided by ultrasound, or by landmarks at the wrist (page text). The muscles the deep branch supplies lie in the forearm, out of reach of this injection.";
  if (P.radial_forearm) P.radial_forearm.stim = { none: true, compartment: "the plane under brachioradialis, beside the superficial branch on the side away from the radial artery", muscles_affected: [], note: NONE_NOTE + " Brachioradialis, flexor carpi radialis and flexor pollicis longus surround the plane: a twitch in one of them would be direct muscle stimulation, meaning the tip is in muscle, not in the plane.", sources: ["ref:3", "Roots: the superficial branch carries C6 to C8 sensory fibres (standard anatomy, Gray's Anatomy)"] };
  if (P.radial_wrist) P.radial_wrist.stim = { none: true, compartment: "the subcutaneous fat at the wrist, beneath the cephalic vein and superficial to the deep fascia, beside the branches of the superficial radial nerve", muscles_affected: [], note: NONE_NOTE + " Only tendons lie beneath: there is no muscle here to twitch.", sources: ["ref:3", "Roots: the superficial branch carries C6 to C8 sensory fibres (standard anatomy, Gray's Anatomy)"] };
})();
