/* NORA² musculocutaneous nerve block in the axilla: full block for the player and the 3D second screen.
   Reference numbers are those on musculocutaneous.html. Original schematic, not to scale for any one patient.
   Draft awaiting clinical sign-off (6 December 2026).

   One level only. The published ultrasound technique (ref 1) finds the nerve between coracobrachialis and biceps, with
   the probe moved from the axillary artery towards biceps. Distally the nerve becomes the lateral cutaneous nerve of the
   forearm, which lies in the subcutaneous fat at the elbow (refs 10, 11): that sensory-only level is explained on the
   page and in cover.level, not drawn, because the player's layer model (skin, fascia, target plane) does not fit it.
   Scale: engine default 0.0952 mm per px. No depth is claimed in the text: the depths measured in ref 2 are not in its
   abstract. Orientation: the needle always enters from the right edge, so the anterior (biceps) side is on the right.
   The engine has no tendon type: the tendon of latissimus dorsi and teres major is drawn as a muscle shape. */
(function () {
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). This block, its schematic and the 3D skin, myotome and osteotome views follow the sources cited on this page and have not yet been reviewed. The 3D skin shows the whole territory of the lateral cutaneous nerve of the forearm; how far it reaches onto the thumb and the back of the hand varies. The model colours whole bones: pale humerus, radius and ulna mark only the front of the elbow joint capsule.";
  var LIMB = { body: "limb" };
  var MED = "pronator teres|flexor carpi radialis|palmaris longus|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|pronator quadratus|abductor pollicis brevis|opponens pollicis|superficial head of flexor pollicis brevis|lumbricals of hand";
  var ULN = "flexor carpi ulnaris|flexor digitorum profundus|abductor digiti minimi of hand|flexor digiti minimi brevis of hand|opponens digiti minimi of hand|palmar interossei|dorsal interossei|adductor pollicis|deep head of flexor pollicis brevis";
  var RAD = "triceps brachii|anconeus|brachioradialis|extensor carpi radialis|supinator|^extensor digitorum$|extensor digiti minimi|extensor indicis|extensor pollicis|abductor pollicis longus";
  (window.NORA_BP = window.NORA_BP || {})["mcn"] = {
    title: "Musculocutaneous nerve block in the axilla: in-plane, between biceps and coracobrachialis",
    scanTitle: "Sonoanatomy of the musculocutaneous nerve in the axilla",
    entry: [640, 60], target: [440, 176], mm: 0.0952, ori: ["Posterior", "Anterior"], no3d: 1,
    recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
    fascia: [
      { id: "inv", n: "Deep fascia of the arm", d: "M0 72C120 70 240 72 360 71C480 70 560 70 640 72", t: "The deep fascia of the arm, beneath the subcutaneous fat. Biceps lies under it on the anterior side; the artery and its nerves lie under it on the posterior side." },
      { id: "pre", n: "Deep surface of biceps", d: "M300 112C350 128 410 150 460 165C520 180 580 186 640 188", t: "The deep surface of biceps. Beneath it, on coracobrachialis, lies the musculocutaneous nerve in this view. Fluid left above this layer stays in biceps." }
    ],
    shapes: [
      { id: "bic", t: "muscle", n: "Biceps brachii, short head", l: "BICEPS", k: "path", d: "M300 73C400 71 520 70 640 72V188C580 186 520 180 460 165C410 150 350 128 300 112C292 100 292 84 300 73Z", lx: 520, ly: 128, rec: "strong", c: 1,
        x: "Superficial, on the anterior side. The needle crosses it to reach the nerve. Supplied by the musculocutaneous nerve." },
      { id: "cb", t: "muscle", n: "Coracobrachialis", l: "CB", k: "path", d: "M290 142C320 134 340 130 356 134C364 196 382 220 410 222C452 224 496 204 524 181C560 186 600 188 640 188V316C630 312 616 306 600 302C540 290 460 288 400 300C368 307 343.5 320 326.75 337.25C316 300 300 220 290 142Z", lx: 520, ly: 252, rec: "strong", c: 3,
        x: "Deep to biceps, over the humerus. Textbooks place the nerve inside this muscle; in 387 ultrasound-guided axillary blocks it lay outside it in 83 (22%)." },
      { id: "ct", t: "muscle", n: "Tendon of latissimus dorsi and teres major", l: "LD/TM", k: "path", d: "M60 236C110 222 170 218 230 222C262 225 282 232 296 242C250 250 180 252 120 250C90 249 70 244 60 236Z", lx: 150, ly: 244,
        x: "Drawn in muscle colour; on a real scan a tendon is bright. It lies deep to the artery, and the radial nerve lies on it." },
      { id: "tric", t: "muscle", n: "Triceps brachii", l: "TRICEPS", k: "path", d: "M0 220C24 228 44 234 60 236C70 244 90 249 120 250C180 252 250 250 296 242C300 262 302 290 300 330C300 360 300 380 300 400H0Z", lx: 130, ly: 330,
        x: "Posterior and deep. Supplied by the radial nerve." },
      { id: "hum", t: "bone", n: "Humerus", l: "HUMERUS", k: "path", d: "M300 400C302 352 336 314 400 300C460 288 540 290 600 302C616 306 630 312 640 316V400Z", cortex: "M300 400C302 352 336 314 400 300C460 288 540 290 600 302C616 306 630 312 640 316", lx: 480, ly: 350,
        hit: ["Bone contact: the humerus", "The nerve lies well above the bone here. Withdraw into the plane between biceps and coracobrachialis."],
        x: "A bright line with a dark shadow beneath it, deep to coracobrachialis. Too deep: the nerve lies well above it." },
      { id: "axv", t: "vein", n: "Axillary vein", l: "AV", k: "ellipse", cx: 96, cy: 112, rx: 30, ry: 15, lx: 96, ly: 116, avoid: 1, rec: "weak",
        x: "Thin-walled and compressible: it flattens under probe pressure. Ease the pressure and check with colour Doppler before you inject." },
      { id: "aa", t: "artery", n: "Axillary artery", l: "AA", k: "circle", cx: 200, cy: 160, r: 26, lx: 200, ly: 164, avoid: 1, rec: "strong", c: 1,
        x: "Round, pulsatile and not compressible. The published technique starts with the artery in cross-section at the junction of pectoralis major and biceps, then slides the probe towards biceps until the nerve comes into view." },
      { id: "un", t: "nerve", n: "Ulnar nerve", l: "UN", k: "circle", cx: 150, cy: 128, r: 10, lx: 136, ly: 152, rec: "weak", wrong: 1,
        m: "Flexor carpi ulnaris, the ulnar half of flexor digitorum profundus and most of the small muscles of the hand", s: "The ring and little fingers flex and the thumb adducts", mv: "fingerflex",
        wn: "Withdraw and redirect anteriorly, past the artery, to the plane beneath biceps.",
        x: "Near the vein, on the posterior side of the artery. Not the target of this block; it is blocked in an axillary brachial plexus block.",
        r3: { cap: "Finger flexion and thumb adduction", who: "Ulnar nerve → flexor carpi ulnaris and the small muscles of the hand", re: ULN, move: "fingerflex", view: { move: 1, zoom: 0.8 },
          mus: ["Flexor carpi ulnaris", "Flexor digitorum profundus", "Hypothenar muscles", "Interossei", "Adductor pollicis"],
          palsy: "Weak grip and finger spreading, and a numb little finger and ulnar side of the hand." } },
      { id: "mn", t: "nerve", n: "Median nerve", l: "MN", k: "circle", cx: 252, cy: 128, r: 11, lx: 252, ly: 104, rec: "strong", wrong: 1, c: 3,
        m: "Pronator teres, the wrist and finger flexors except flexor carpi ulnaris and part of flexor digitorum profundus, and the thenar muscles", s: "The forearm pronates and the wrist and fingers flex", mv: "pro",
        wn: "Withdraw and redirect anteriorly, deeper to biceps, to the plane on coracobrachialis.",
        x: "On the anterior side of the artery, the nerve closest to the target. In 61 of 387 axillary blocks (16%) the musculocutaneous nerve ran with it as one structure.",
        r3: { cap: "Pronation and wrist flexion", who: "Median nerve → pronator teres, the forearm flexors and the thenar muscles", re: MED, move: "pro", view: { move: 1, zoom: 0.8 },
          mus: ["Pronator teres", "Flexor carpi radialis", "Palmaris longus", "Flexor digitorum superficialis", "Flexor digitorum profundus", "Flexor pollicis longus", "Pronator quadratus", "Thenar muscles", "Lumbricals"],
          palsy: "Weak pronation, wrist flexion and grip of the thumb, index and middle fingers, and a numb thumb, index and middle finger." } },
      { id: "rn", t: "nerve", n: "Radial nerve", l: "RN", k: "circle", cx: 178, cy: 204, r: 10, lx: 150, ly: 200, rec: "weak", wrong: 1,
        m: "Triceps, brachioradialis and the wrist and finger extensors", s: "The elbow and wrist extend", mv: "elbowext",
        wn: "Withdraw: this is deep and posterior to the artery. The target lies anterior, beneath biceps.",
        x: "Deep to the artery, on the tendon of latissimus dorsi and teres major. Not the target of this block.",
        r3: { cap: "Elbow and wrist extension", who: "Radial nerve → triceps and the forearm extensors", re: RAD, move: "elbowext", view: { move: 1, zoom: 0.8 },
          mus: ["Triceps brachii", "Anconeus", "Brachioradialis", "Extensor carpi radialis longus and brevis", "Supinator", "Extensor digitorum"],
          palsy: "Weak elbow, wrist and finger extension (wrist drop), and numbness over the back of the hand." } },
      { id: "mcn", t: "nerve", n: "Musculocutaneous nerve", l: "MCN", k: "circle", cx: 414, cy: 198, r: 11, lx: 380, ly: 186, rec: "strong", target: 1, bright: 1, c: 2,
        m: "Coracobrachialis, biceps and brachialis", s: "Biceps contracts and the elbow flexes", mv: "elbowflex",
        x: "Between biceps and coracobrachialis in this view, anterior to the artery. As it runs through coracobrachialis its shape changes from oval to flat oval to triangular and it moves away from the artery. In 2 of 34 arms it could not be seen in the muscle.",
        r3: { cap: "Elbow flexion", who: "Musculocutaneous nerve → biceps and brachialis", re: "biceps brachii|\\bbrachialis", move: "elbowflex", view: { move: 1, zoom: 0.8 },
          mus: ["Biceps brachii", "Brachialis"],
          palsy: "Weak elbow flexion and supination, and a numb outer forearm. Brachioradialis, supplied by the radial nerve, still bends the elbow." } }
    ],
    groove: "M298 112C350 128 410 150 460 165C490 172 510 177 524 181C496 204 452 224 410 222C382 220 364 196 356 134C340 130 320 134 296 141C292 130 292 120 298 112Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters at the anterior end of the probe, in plane, and travels posteriorly through biceps."],
      subcut: ["Skin and subcutaneous tissue", "The inner side of the upper arm, at the axilla. The deep fascia of the arm lies beneath."],
      tri: ["Beneath the deep fascia, outside the muscles", "Around the axillary artery and its nerves. The musculocutaneous nerve is not here: it lies further anterior, between biceps and coracobrachialis."],
      groove: ["Between biceps and coracobrachialis", "The plane where the musculocutaneous nerve runs in this view. This is where the local anaesthetic should go."],
      deep: ["Too deep", "The tip is beyond the plane where the nerve runs. Withdraw."]
    },
    zoneNote: { cb: ["warn", "Inside coracobrachialis. In this view the nerve lies on its surface, beneath biceps. "], ct: ["warn", "Far too deep and posterior: this is the tendon of latissimus dorsi and teres major. "], tric: ["warn", "Far too deep and posterior: this is triceps. "] },
    targetNote: "This is the target: in the plane between biceps and coracobrachialis, beside the musculocutaneous nerve.",
    wrongNote: "Redirect anteriorly, to the nerve between biceps and coracobrachialis.",
    avoidNote: "Find the axillary artery and vein with colour Doppler before the needle goes in. The median, ulnar and radial nerves lie around the artery.",
    consensus: "No consensus list has been published for this block. These are the structures named in the published ultrasound technique and in studies of the nerve in the axilla.",
    wrongLab: "Not the musculocutaneous nerve.",
    variants: [
      { n: "Inside coracobrachialis (usual)", f: "304 of 387", t: "Textbooks place the nerve inside coracobrachialis, and in 387 ultrasound-guided axillary blocks it lay there in all but 83. This model draws it in the plane between biceps and coracobrachialis, where the published technique found it." },
      { n: "Beside the axillary artery", f: "6%", t: "Outside coracobrachialis, close to the axillary artery, in 22 of 387 blocks. If coracobrachialis looks empty, look nearer the artery.", set: { mcn: { cx: 246, cy: 190, lx: 270, ly: 212 } } },
      { n: "Joined with the median nerve", f: "16%", t: "The musculocutaneous and median nerves looked like one structure in 61 of 387 blocks. After injection they separated in 61% of these and stayed together in 26%.", set: { mcn: { cx: 272, cy: 132, r: 10, lx: 292, ly: 116 }, mn: { cx: 252, cy: 142, lx: 236, ly: 120 } } }
    ], varRef: 3,
    la: { "in": [424, 192, 46, 24] },
    refs: { stim: 32, sens: 33, press: 34, cons: 1, where: 1, dog: 35, last: 36 },
    pressNote: "No study has measured it at this nerve. In patients having interscalene block, with the needle touching a root, opening injection pressure reached 15 psi or more",
    inj: {
      skin: "A skin wheal only. The nerve lies beneath biceps.",
      tri: "The fluid spreads beneath the deep fascia, around the artery and its nerves. That is where an axillary brachial plexus block goes; the musculocutaneous nerve lies further anterior, between biceps and coracobrachialis.", triZ: [],
      z: { bic: ["The fluid swells inside biceps. The nerve lies beneath it: advance through the deep surface of the muscle.", 24, 12],
        cb: ["The fluid swells inside coracobrachialis. In this view the nerve lies on its surface: withdraw into the plane beneath biceps.", 22, 12],
        ct: ["The fluid lies on the tendon of latissimus dorsi and teres major, beside the radial nerve, far from the target. Withdraw.", 20, 10],
        tric: ["The fluid swells inside triceps, far from the target. Withdraw.", 20, 12] },
      deep: "Too deep. Withdraw.",
      far: [40, "The fluid opens the plane between biceps and coracobrachialis but is far from the nerve. Move the tip closer."],
      good: { "in": "The fluid fills the plane between biceps and coracobrachialis and surrounds the musculocutaneous nerve." },
      tail: "In the published technique, local anaesthetic placed beside the nerve here gave surgical anaesthesia in all 10 patients.",
      refuse: "No study has measured opening injection pressure at the musculocutaneous nerve. At the interscalene roots it reached 15 psi or more in 35 of 36 injections with the needle touching a root, and stayed below 15 psi 1 mm away."
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the anterior end of the probe, in plane, and travels posteriorly through biceps towards the nerve." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre-14", say: "Through biceps. Keep the shaft and the tip in view. The artery and its three nerves lie further posterior.", hold: 2800 },
      { to: "pre+2", pre: "Through the ", fas: "pre", hold: 3200 },
      { to: "L-2", say: "The tip lies in the plane between biceps and coracobrachialis, beside the nerve. With the stimulator at 1.0 mA, biceps twitches and the elbow flexes.", on: 1, ma: 1, hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. Watch the fluid fill the plane around the nerve. In axillary block studies 1 to 5.5 mL was enough for this nerve.", inject: 1, vol: 6, hold: 4000 },
      { say: "As a rescue for an incomplete axillary or infraclavicular block, this one injection adds elbow flexion weakness and a numb outer forearm.", hold: 4200 },
      { say: "Now try it yourself: drag the needle, change the current, try the variations, and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right arm and forearm", view: LIMB, blockView: LIMB,
      level: ["One nerve for elbow flexion and the outer forearm", "The musculocutaneous nerve supplies coracobrachialis, biceps and brachialis, and ends as the lateral cutaneous nerve of the forearm.", 7] },
    cover: {
      nerves: { "Lateral cutaneous nerve of forearm (musculocutaneous nerve)": "yes" }, skinTitle: "Skin",
      dermL: [["LACN", "Outer (radial) side of the forearm: lateral cutaneous nerve of forearm", "yes"],
        ["LACN", "Base of the thumb: reached in 14 of 15 patients after a block of this branch", "part"],
        ["LACN", "Radial side of the back of the hand: shared with the superficial radial nerve", "part"],
        ["MABC", "Inner forearm: medial cutaneous nerve of forearm", "no"],
        ["RN", "Back of the forearm and hand: radial nerve", "no"],
        ["MN/UN", "Palm and fingers: median and ulnar nerves", "no"]],
      groups: [{ re: "biceps brachii", k: 5 }, { re: "\\bbrachialis|coracobrachialis", k: 6 }],
      myoTitle: "Motor block: the musculocutaneous nerve only",
      myo: [["MCN", "Elbow flexion", "Biceps brachii", "yes"],
        ["MCN", "Elbow flexion", "Brachialis: the radial nerve also supplied its lateral part in 67% of arms", "part"],
        ["MCN", "Supination with the elbow bent", "Biceps; supinator (radial nerve) still works", "part"],
        ["MCN", "Flexion and adduction of the arm", "Coracobrachialis: depends on where its branches leave; not studied after this block", "part"],
        ["RN", "Wrist and finger extension; elbow flexion by brachioradialis", "Brachioradialis and the extensors", "no"],
        ["MN/UN", "Grip", "Forearm flexors and hand muscles", "no"]],
      myoNote: "The branches to biceps and brachialis leave about 12 to 13 cm and 17 cm below the shoulder, so a block in the axilla is proximal to both. Brachioradialis keeps some elbow flexion.",
      osteo: [["Front of the elbow joint capsule: branches of the musculocutaneous nerve in 10 of 13 dissected elbows", "part", 16],
        ["Back of the elbow joint capsule: radial and ulnar nerves", "no", 16]],
      bones: { "right humerus": "part", "right radius": "part", "right ulna": "part" },
      view: LIMB,
      peel: { c: [-200, -90, 1170], r: 500 },
      level: ["What level to block", "In the axilla the block is proximal to the branches to biceps (about 12 to 13 cm below the acromion or coracoid) and brachialis (about 17 cm), so the elbow weakens and the outer forearm goes numb. At the elbow only the lateral cutaneous nerve of the forearm is left: a block there numbs the skin and spares movement.", 7],
      cites: { derm: [10, 13, 12, 15], myo: [7, 8, 9], osteo: [16] },
      note: NOTE
    }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registry: the stim object below is keyed by shape id
   (mcn, mn, un, rn) with the block-level fields beside them; mount() moves the per-nerve records onto the shapes (stim-format.md section 4).
   Reference numbers (ref:N) are those on musculocutaneous.html: 3 Remerand 2010, 4 Orebaugh 2006, 28 Bouaziz 1997, 32 Bigeleisen 2009,
   33 Perlas 2006. Named sources beyond the page are given in full (block-check source verification, 7 December 2026, record musculocutaneous.html).
   Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.mcn) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var SEHMBI = { short: "Sehmbi 2015", cite: "Sehmbi H, Madjdpour C, Shah UJ, Chin KJ. Ultrasound guided distal peripheral nerve block of the upper limb: a technical review. J Anaesthesiol Clin Pharmacol 2015; 31: 296-307.", url: "https://doi.org/10.4103/0970-9185.161654" };
  var NBE = { short: "nerveblocks.co.uk, elbow page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: elbow block (reached from nerveblocks.co.uk; dated 2009). Stimulator at 0.5 mA; median: finger flexion and wrist flexion; ulnar: finger flexion on the ulnar side and ulnar deviation of the wrist; radial: finger extension; no twitch below 0.2 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/Elbow%20block.htm" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No threshold study exists at this nerve; the 0.2 mA warning was measured at the trunks (ref 32).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.mcn.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "Needle contact with the nerve gave a strong biceps contraction during axillary block (ref 4). A stimulator guided the older mid-humeral technique (ref 28); no source gives the current, pulse width or frequency for this nerve. The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz (0.5 mA at the elbow, nerveblocks.co.uk). The nerve lay outside coracobrachialis in 1 in 5 (ref 3) and may run with the median nerve: watch for pronation or wrist flexion on stimulation (ref 4). No twitch does not prove distance (ref 33).",
    sources: ["ref:3", "ref:4", "ref:28", "ref:32", "ref:33", NEAL, SEHMBI, NBE],
    mcn: rec([
      { movement: "Elbow flexion: biceps contracts", muscles: "biceps, brachialis, coracobrachialis", nerve: "musculocutaneous nerve", roots: "C5, C6, C7", acceptable: true, move: "elbowflex", sketch: "elbowflex",
        note: "A strong biceps contraction on needle contact (ref 4); elbow flexion is the response named for this nerve in the arm (Sehmbi 2015; Neal 2009)." }
    ], ["ref:4", SEHMBI, NEAL, ROOTS]),
    mn: rec([
      { movement: "Forearm pronation and wrist flexion", muscles: "pronator teres, flexor carpi radialis", nerve: "median nerve", roots: "C6, C7", acceptable: false, move: "pro", sketch: "wristflex",
        action: "withdraw and redirect anteriorly, deeper to biceps, to the plane on coracobrachialis: the tip is on the median nerve",
        note: "The median nerve may lie with, or be joined to, the musculocutaneous nerve: a small move of the needle changed a biceps twitch into pronation (ref 4). Wrist flexion is a median nerve response (Neal 2009; nerveblocks.co.uk at the elbow)." },
      { movement: "Finger flexion and thumb opposition", muscles: "flexor digitorum superficialis, the thenar muscles", nerve: "median nerve", roots: "C7, C8, T1", acceptable: false, move: "thopp", sketch: "thopp", action: "withdraw and redirect anteriorly: the tip is on the median nerve" }
    ], ["ref:4", NEAL, NBE, ROOTS]),
    un: rec([
      { movement: "Ring and little finger flexion with thumb adduction", muscles: "flexor digitorum profundus (ulnar half), flexor carpi ulnaris, adductor pollicis, the small muscles of the hand", nerve: "ulnar nerve", roots: "C8, T1 (C7)", acceptable: false, move: "fingerflex", sketch: "fingerflex",
        action: "withdraw and redirect anteriorly, past the artery, to the plane beneath biceps: the tip is on the ulnar nerve",
        note: "Finger flexion on the ulnar side and ulnar deviation are the ulnar nerve's responses (nerveblocks.co.uk at the elbow); thumb adduction and ring finger flexion at the mid-humeral level (Sehmbi 2015). No source names this as a response to reject for this block: the position follows from the anatomy." }
    ], [NBE, SEHMBI, NEAL, ROOTS]),
    rn: rec([
      { movement: "Elbow and wrist extension", muscles: "triceps, extensor carpi radialis longus and brevis, extensor digitorum", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: false, move: "elbowext", sketch: "elbowext",
        action: "withdraw: this is deep and posterior to the artery, on the radial nerve. The target lies anterior, beneath biceps",
        note: "Wrist and finger extension is the hallmark of radial nerve stimulation (Neal 2009). No source names this as a response to reject for this block: the position follows from the anatomy." }
    ], [NEAL, NBE, ROOTS])
  };
})();
