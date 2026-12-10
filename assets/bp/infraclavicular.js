/* NORA² lateral sagittal (paracoracoid) infraclavicular block: schematic player + 3D second screen.
   Full block (new id). Reference numbers are those on infraclavicular.html.
   Geometry: parasagittal view just medial to the coracoid, caudad on the left, cephalad on the right.
   mm per px 0.135 (field 8.6 × 4.8 cm), chosen so the pleura can sit at its measured depth (4.7 ± 0.5 cm, ref 6);
   a real linear probe face is narrower, so the view is wider than one probe footprint. Cord positions and distances
   from the artery follow Kumar 2018 (ref 4); artery depth Kumar 2018; pleura Ruíz 2009 (ref 6).
   Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  var C = function (n) { return '<a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* muscles reached through each cord (BodyParts3D names, right side), as on the costoclavicular block */
  var LC = "coracobrachialis|biceps brachii|\\bbrachialis|pronator teres|flexor carpi radialis",
    MC = "flexor carpi ulnaris|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis|pronator quadratus|abductor pollicis brevis|opponens pollicis|adductor pollicis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand",
    PC = "triceps brachii|anconeus|brachioradialis|extensor carpi radialis|supinator|^extensor digitorum$|extensor digiti minimi|abductor pollicis longus|extensor pollicis|extensor indicis",
    AX = "deltoid|teres minor";
  var bones = { "right humerus": "yes", "right radius": "yes", "right ulna": "yes" }; /* bones not covered are left out: the 3D viewer labels any listed bone that is not "yes" as partly covered */
  ["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate"].forEach(function (b) { bones["right " + b] = "yes"; });
  ["first", "second", "third", "fourth", "fifth"].forEach(function (m) { bones["right " + m + " metacarpal bone"] = "yes"; });
  bones["proximal phalanx of right thumb"] = bones["distal phalanx of right thumb"] = "yes";
  ["index finger", "middle finger", "ring finger", "little finger"].forEach(function (f) { ["proximal", "middle", "distal"].forEach(function (p) { bones[p + " phalanx of right " + f] = "yes"; }); });

  (window.NORA_BP = window.NORA_BP || {})["infraclavicular"] = {
    title: "Infraclavicular block: lateral sagittal (paracoracoid) in-plane approach",
    scanTitle: "Sonoanatomy in the lateral infraclavicular fossa",
    entry: [640, 56], target: [335, 278], mm: 0.135, ori: ["Caudad", "Cephalad"], no3d: 1,
    recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
    fascia: [
      { id: "inv", n: "Pectoral fascia", d: "M0 86C160 82 400 80 640 76", t: "The deep fascia over pectoralis major, beneath the subcutaneous fat. The first layer the needle meets." },
      { id: "pre", n: "Fascia deep to pectoralis minor (clavipectoral fascia)", res: 18, d: "M0 200C150 198 300 195 400 191C470 188 560 184 640 182", t: "The layer that invests pectoralis minor. The artery, the vein and the three cords lie beneath it. Local anaesthetic left superficial to it, between the pectoral muscles, does not reach the cords." }
    ],
    shapes: [
      { id: "pmaj", t: "muscle", n: "Pectoralis major", l: "PMaj", k: "path", d: "M0 88C160 84 400 82 640 78V140C480 142 300 146 0 152Z", lx: 190, ly: 120, rec: "strong", x: "The superficial muscle of the chest wall, and the first muscle the needle crosses." },
      { id: "pmin", t: "muscle", n: "Pectoralis minor", l: "PMin", k: "path", d: "M0 160C150 157 300 155 450 152C540 150 600 150 640 150V179C560 181 470 185 400 188C300 192 150 195 0 197Z", lx: 190, ly: 180, rec: "strong", x: "Deep to pectoralis major. The axillary artery and the cords run beneath it: this is the second part of the artery.", c: 2 },
      { id: "subs", t: "muscle", n: "Subscapularis", l: "SUBSC", k: "path", d: "M318 332C380 323 480 315 640 309V400H342C332 378 322 354 318 332Z", lx: 520, ly: 360, x: "The posterior wall of the axilla, behind the posterior cord. A needle that reaches it has gone too deep." },
      { id: "chest", t: "bone", n: "Chest wall: rib and pleura", l: "PLEURA", k: "path", d: "M0 380C90 378 170 382 236 392C248 395 256 398 260 400H0Z", cortex: "M0 380C90 378 170 382 236 392C248 395 256 398 260 400", lx: 96, ly: 394, avoid: 1, rec: "weak", x: "Deep and caudad to the vessels. Skin to pleura measured 4.7 cm (SD 0.5) in 26 patients, and arm position did not change it. Keep the needle tip in view and away from the chest wall.", c: 6, hit: ["Chest wall", "Stop and withdraw. The tip is at the chest wall, next to the pleura."] },
      { id: "cv", t: "vein", n: "Cephalic vein", l: "CV", k: "ellipse", cx: 606, cy: 100, rx: 9, ry: 6, lx: 568, ly: 104, avoid: 1, x: "In the deltopectoral groove, close to the needle entry. In ten cadavers the needle crossed it at the entry point once and passed close to it in three.", c: 7 },
      { id: "taa", t: "artery", n: "Thoracoacromial artery", l: "TAA", k: "circle", cx: 478, cy: 147, r: 5, lx: 478, ly: 134, avoid: 1, x: "Its pectoral branch runs between pectoralis major and pectoralis minor. In ten cadavers, the artery or its branches lay superficial to the middle of the needle path in five. Look for it with colour Doppler before the needle passes.", c: 7 },
      { id: "av", t: "vein", n: "Axillary vein", l: "AV", k: "ellipse", cx: 228, cy: 322, rx: 30, ry: 20, lx: 228, ly: 326, avoid: 1, rec: "strong", x: "Caudad to the artery and deeper: in this position in 95% of 200 patients, a mean of 1.4 cm from the centre of the artery. Compressible under the probe.", c: 4 },
      { id: "av2", t: "vein", n: "Second axillary vein", l: "AV", k: "ellipse", cx: 268, cy: 302, rx: 15, ry: 10, lx: 268, ly: 306, avoid: 1, hide: 1, x: "A second vein. Two or more veins were seen in 12.5% of 200 patients.", c: 4 },
      { id: "aa", t: "artery", n: "Axillary artery (second part)", l: "AA", k: "circle", cx: 300, cy: 250, r: 26, lx: 300, ly: 254, avoid: 1, rec: "strong", x: "Round and pulsatile, beneath pectoralis minor. In 200 patients its upper wall lay 2.3 cm (SD 0.6) from the skin, with the arm abducted to 90°. The three cords are arranged around it.", c: 4 },
      { id: "ab", t: "artery", n: "Aberrant vessel", l: "VES", k: "circle", cx: 354, cy: 300, r: 7, lx: 378, ly: 312, avoid: 1, hide: 1, x: "A vessel close to the cords and the intended needle tip. In 912 patients the block was abandoned for this reason in 13%.", c: 35 },
      { id: "lc", t: "nerve", n: "Lateral cord", l: "LC", k: "circle", cx: 336, cy: 212, r: 11, lx: 362, ly: 206, rec: "strong", target: 1, bright: 1, m: "Biceps and brachialis through the musculocutaneous nerve, and the lateral root of the median nerve", s: "Elbow flexes", mv: "elbowflex", x: "Cephalad to the artery and slightly superficial. It lay in this sector in 89% of 200 patients, a mean of 0.7 cm from the centre of the artery.", c: 4 },
      { id: "pc", t: "nerve", n: "Posterior cord", l: "PC", k: "circle", cx: 312, cy: 294, r: 11, lx: 300, ly: 322, rec: "strong", target: 1, bright: 1, m: "Triceps and the wrist and finger extensors through the radial nerve, and deltoid through the axillary nerve", s: "Wrist and fingers extend", mv: "wristext", x: "Behind (deep to) the artery. It lay in this sector in 92% of 200 patients, a mean of 0.6 cm from the centre of the artery, but was the hardest cord to see (71%)." + C(4) + " In one series, injecting behind the artery after a radial-type twitch below 0.5 mA gave a successful block in every patient.", c: 14 },
      { id: "mc", t: "nerve", n: "Medial cord", l: "MC", k: "circle", cx: 250, cy: 250, r: 11, lx: 222, ly: 240, rec: "strong", target: 1, bright: 1, m: "Finger flexors and the small muscles of the hand through the ulnar nerve and the medial root of the median nerve", s: "Fingers flex", mv: "fingerflex", x: "Caudad to the artery, between it and the vein. It lay in this sector in 92% of 200 patients, a mean of 0.7 cm from the centre of the artery.", c: 4 }
    ],
    groove: "M170 199C260 197 360 193 470 187L478 232C462 264 420 298 380 318C350 334 300 350 250 352C210 352 180 346 170 336Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it just below the clavicle, at the cephalad end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "The first layer. Pectoralis major lies beneath. The cephalic vein runs close to the entry point."],
      tri: ["Between the pectoral muscles", "Superficial to the fascia beneath pectoralis minor. An injection here does not reach the cords."],
      groove: ["Beneath pectoralis minor, around the axillary artery", "Fat around the artery, the vein and the three cords. The local anaesthetic should go behind the artery."],
      deep: ["Deep to the vessels", "Too deep: subscapularis and the chest wall lie this way. Withdraw."]
    },
    zoneNote: { pmaj: ["", "Too superficial. Keep advancing towards the back of the artery. "], pmin: ["", "The cords lie just beneath this muscle. "], subs: ["warn", "Too deep. Withdraw to the back of the artery. "], chest: ["warn", "Stop: the tip is at the chest wall. Withdraw. "] },
    wrongNote: "Redirect to the back of the artery.",
    targetNote: "This is the target: behind the axillary artery, next to the posterior cord.",
    la: { "in": [318, 286, 48, 20] },
    consensus: "No consensus list of structures has been published for this block. These are the structures named in the published sonoanatomy and technique.",
    refs: { stim: 38, sens: 39, press: 40, cons: 4, where: 11, dog: 41, last: 42 },
    pressNote: "In patients having an interscalene block, with the needle touching a root, opening injection pressure reached 15 psi or more",
    avoidNote: "Before the needle moves, find the cephalic vein near the entry point, the thoracoacromial artery between the pectoral muscles, the axillary vein and the pleura. Scan with colour Doppler first.",
    variants: [
      { n: "Usual arrangement", t: "Lateral cord cephalad to the artery, posterior cord behind it, medial cord on its caudad side, and the vein caudad and deeper. In 200 patients each cord lay in its usual sector in about 9 in 10, but all three cords were seen together in only 64.5%." },
      { n: "Two veins", f: "12.5%", t: "Two or more axillary veins were seen in 12.5% of 200 patients. A second vein can lie close to the cords: scan with colour Doppler and light probe pressure before the needle goes in.", set: { av2: { hide: 0 } } },
      { n: "Medial and lateral cords above the artery", f: "8.9%", t: "In a second series of 202 patients (reference 5), the medial and lateral cords lay together on top of the artery in 8.9%. A needle aimed behind the artery then passes close to them.", set: { mc: { cx: 294, cy: 209, lx: 268, ly: 200 } } },
      { n: "Vessel near the target", f: "13%", t: "In 912 patients (reference 35), the block was abandoned in 13% because of vessels close to the cords or the intended needle tip position. The authors recommend a scout scan with colour Doppler and another approach if one is found.", set: { ab: { hide: 0 } } }
    ], varRef: 4,
    inj: {
      skin: "A skin wheal only. The cords lie beneath two muscles.",
      refuse: "In cadavers, intraneural injection at the infraclavicular plexus began at a mean of 23.4 psi, against 10 psi just outside the nerve." + C(44) + " In patients having an interscalene block, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.",
      tri: "The fluid spreads between the pectoral muscles, superficial to the fascia beneath pectoralis minor. It does not reach the cords.", triZ: [],
      z: { pmaj: ["The fluid swells inside pectoralis major. The cords lie two layers deeper.", 26, 10], pmin: ["The fluid swells inside pectoralis minor. The cords lie beneath this muscle.", 24, 9], subs: ["The fluid swells inside subscapularis. Too deep: withdraw to the back of the artery.", 22, 10] },
      deep: "Too deep. Withdraw to the back of the artery.",
      medial: [262, "The fluid is on the caudad side of the artery, beside the medial cord and close to the vein. The single-injection technique places it behind the artery."],
      far: [80, "The fluid is beneath pectoralis minor but away from the artery. Move closer to the back of the artery before injecting."],
      good: { "in": "The fluid spreads behind the artery and around it in a U, lifting it towards the skin: the double bubble sign." + C(15) },
      tail: "In a randomised trial, 30 mL placed behind the artery gave complete sensory block at 15 minutes in 84%, against 78% with three separate injections."
    },
    steps: [
      { to: 14, say: "The needle enters just below the clavicle, at the cephalad end of the probe, in plane, and appears in the subcutaneous tissue." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+2", pre: "Through pectoralis major and pectoralis minor, then the ", fas: "pre", hold: 3400 },
      { to: "pre+24", say: "Beneath pectoralis minor, in the fat around the vessels. The stimulator goes on at 1.0 mA. Keep the tip in view and aim behind the artery.", on: 1, ma: 1, hold: 2800 },
      { to: "L-2", say: "The tip lies behind the artery, near the posterior cord. The wrist and fingers extend at 1.0 mA: the posterior cord is answering.", hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the cord.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The fluid spreads behind the artery and wraps round it in a U.", inject: 1, vol: 15, hold: 4200 },
      { say: "Not every patient is built like this. A second vein, cords lying on top of the artery or an aberrant vessel change the plan: open Variations, above the image.", flash: 1, hold: 5200 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right arm", view: { body: "limb" },
      level: ["Cords", "Here the three cords lie around the second part of the axillary artery, beneath pectoralis minor. The musculocutaneous and axillary nerves have not yet left the cords, and both were blocked more reliably than with a single-injection axillary block.", 28] },
    cover: {
      nerves: {
        "Lateral cutaneous nerve of forearm (musculocutaneous nerve)": "yes",
        "Median nerve": "yes", "Ulnar nerve": "yes",
        "Superficial branch of radial nerve": "yes",
        "Posterior cutaneous nerve of forearm (radial nerve)": "yes",
        "Posterior cutaneous nerve of arm (radial nerve)": "yes",
        "Inferior lateral cutaneous nerve of arm (radial nerve)": "yes",
        "Superior lateral cutaneous nerve of arm (axillary nerve)": "part",
        "Medial cutaneous nerve of forearm": "part",
        "Medial cutaneous nerve of arm": "part",
        "Intercostobrachial nerve (T2)": "no",
        "Supraclavicular nerves (C3, C4)": "no"
      },
      skinTitle: "Cutaneous nerves",
      dermL: [["MCN", "Outer forearm: lateral cutaneous nerve of the forearm", "yes"],
        ["Median", "Palm, and the palmar thumb, index, middle and half the ring finger", "yes"],
        ["Ulnar", "Little finger, half the ring finger and the inner hand", "yes"],
        ["Radial", "Back of the arm, forearm and hand on the thumb side", "yes"],
        ["Axillary", "Skin over the lower deltoid", "part"],
        ["Medial cord", "Inner arm and forearm: medial cutaneous nerves of the arm and forearm, not tested separately in the trials cited", "part"],
        ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus", "no"],
        ["C3–4", "Top of the shoulder: supraclavicular nerves of the cervical plexus", "no"]],
      groups: [{ re: LC + "|" + MC + "|" + PC + "|palmaris longus", k: 5 }, { re: AX, k: 6 }],
      myoTitle: "Motor block by nerve",
      myo: [["MCN", "Elbow flexion", "Biceps, brachialis", "yes"], ["R", "Wrist and finger extension", "Extensor carpi radialis, extensor digitorum", "yes"],
        ["R", "Elbow extension", "Triceps", "yes"], ["M", "Thumb opposition", "Opponens pollicis", "yes"],
        ["U", "Finger abduction", "Interossei", "yes"], ["AX", "Shoulder abduction", "Deltoid", "part"]],
      myoNote: "Deltoid is shown pale. In a Cochrane review the axillary nerve was blocked more reliably than after a single-injection axillary block, but its block was not measured in every trial. There is no extensor carpi ulnaris in the 3D model.",
      osteo: [["Humerus and elbow", "yes", 31], ["Radius and ulna", "yes", 31], ["Bones of the hand", "yes", 31], ["Shoulder joint", "part", 34]],
      bones: bones,
      view: { body: "limb" },
      peel: { c: [-120, -60, 1270], r: 800 },
      level: ["One injection behind the artery", "This picture assumes the fluid reaches all three cords. In 4 of 6 patients whose spread stayed on one side of the artery, a septum was seen.", 17],
      cites: { derm: [27, 12], myo: [27, 28], osteo: [31, 34] },
      note: "Draft awaiting clinical sign-off (6 December 2026). The schematic, the 3D second screen and these skin, muscle and bone views follow the sources cited and have not yet been reviewed. The model colours whole cutaneous territories and whole bones: a pale one means it is covered in some patients only, or was not tested separately."
    }
  };
  /* the second screen for each cord: what moves when it is stimulated, and what is weak if it is injured */
  var S = window.NORA_BP.infraclavicular.shapes, by = {}; S.forEach(function (s) { by[s.id] = s; });
  by.lc.r3 = { cap: "Elbow flexion", who: "Lateral cord → musculocutaneous nerve (biceps, brachialis) and the lateral root of the median nerve",
    re: LC, move: "elbowflex", view: { move: 1, zoom: 0.8 },
    mus: ["Biceps brachii", "Brachialis", "Coracobrachialis", "Pronator teres", "Flexor carpi radialis"],
    palsy: "Weak elbow flexion, and weaker pronation and wrist flexion; numb outer forearm." };
  by.pc.r3 = { cap: "Wrist and finger extension", who: "Posterior cord → radial nerve (and the axillary nerve to deltoid)",
    re: PC + "|" + AX, move: "wristext", view: { move: 1, zoom: 0.8 },
    mus: ["Extensor carpi radialis longus and brevis", "Extensor digitorum", "Extensor pollicis longus", "Brachioradialis", "Triceps brachii", "Deltoid"],
    palsy: "Wrist drop and weak finger, thumb and elbow extension, with weak shoulder abduction; numb back of the arm, forearm and hand on the thumb side." };
  by.mc.r3 = { cap: "Finger flexion", who: "Medial cord → ulnar nerve and the medial root of the median nerve",
    re: MC, move: "fingerflex", view: { move: 1, zoom: 0.8 },
    mus: ["Flexor digitorum profundus", "Flexor digitorum superficialis", "Flexor carpi ulnaris", "Flexor pollicis longus", "Adductor pollicis", "Dorsal interossei", "Abductor digiti minimi"],
    palsy: "Weak grip and weak small muscles of the hand; numb little finger and inner forearm." };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registry: the stim object below is keyed by shape id
   (lc, pc, mc) with the block-level fields beside them; mount() moves the per-nerve records onto the shapes (stim-format.md section 4).
   Reference numbers (ref:N) are those on infraclavicular.html: 10 Sauter 2008, 14 Bloc 2007, 25 Arcand 2005, 38 Bigeleisen 2009, 39 Perlas 2006.
   Named sources beyond the page are given in full; they were read for the block-check source verification of 7 December 2026
   (docs/nora2-ai/blockcheck/check-upper-limb.json, record infraclavicular.html). Thresholds are a teaching model. Draft awaiting clinical
   sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.infraclavicular) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var LECAM = { short: "Lecamwasam 2006", cite: "Lecamwasam H, Mayfield J, Rosow L, Chang Y, Carter C, Rosow C. Stimulation of the posterior cord predicts successful infraclavicular block. Anesth Analg 2006; 102: 1564-8.", url: "https://doi.org/10.1213/01.ane.0000205750.58424.b2" };
  var BLOC06 = { short: "Bloc 2006", cite: "Bloc S, Garnier T, Komly B, Leclerc P, Mercadal L, Morel B, Dhonneur G. Single-stimulation, low-volume infraclavicular plexus block: influence of the evoked distal motor response on success rate. Reg Anesth Pain Med 2006; 31: 433-7.", url: "https://doi.org/10.1016/j.rapm.2006.04.009" };
  var BLOC05 = { short: "Bloc 2005", cite: "Bloc S, Garnier T, Komly B, et al. Efficiency of secondary posterior trunk single stimulation, low volume infraclavicular plexus block for upper limb surgery [in French]. Ann Fr Anesth Reanim 2005; 24: 1329-33.", url: "https://doi.org/10.1016/j.annfar.2005.06.015" };
  var NB = { short: "nerveblocks.co.uk (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: interscalene block (nerveblocks.co.uk redirects to this page; dated 2009). Start at 1 mA, 2 Hz; accept a threshold of 0.3 to 0.5 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/interscalene%20block.htm" };
  var NYS = { short: "NYSORA infraclavicular page (secondary source)", cite: "NYSORA. Infraclavicular brachial plexus block: landmarks and nerve stimulator technique. Start 1.5 mA, accept a distal response below 0.5 mA, distal responses preferred, a musculocutaneous response an unreliable sign of the lateral cord; its table of branches lists 'contraction of pectoralis' as the response of the lateral and medial pectoral nerves and the page gives no guidance on a pectoralis twitch (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/infraclavicular/infraclavicular-brachial-plexus-block/" };
  var NYSI = { short: "NYSORA interscalene page (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique. Its troubleshooting table reads a pectoralis muscle twitch as brachial plexus stimulation, 'accept and inject local anesthetic', written for that block, where the needle does not pass through the muscle (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No study has measured stimulation thresholds at the cords; the 0.2 mA warning was measured at the trunks (ref 38). Injection followed a twitch below 0.5 mA (ref 14) or at 0.3 to 0.6 mA (Bloc 2005).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.infraclavicular.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "Which cord answers matters more than the figure. Injection after a radial-type twitch below 0.5 mA gave a successful block in all 16 patients, while 3 of 16 injected after a median-type twitch needed a rescue block (ref 14). Success 90% after a radial-type, 74% after a median-type and 68% after an ulnar-type response (Bloc 2006); failure 5.8% after the posterior cord, 28.3% after the lateral and 15.4% after the medial, and stimulating more than one cord also predicted success (Lecamwasam 2006). Stimulator guidance alone succeeded in 85% against 95% with ultrasound (ref 10). Start current: no source for this block; the sources for other sites use 0.5 to 1 mA (nerveblocks.co.uk, Neal 2009). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. No twitch does not prove distance (ref 39).",
    sources: ["ref:10", "ref:14", "ref:25", "ref:38", "ref:39", BLOC06, BLOC05, LECAM, NEAL, NB, NYS, NYSI],
    other: [
      { movement: "Local twitch of the pectoral muscles", muscles: "pectoralis major, pectoralis minor", nerve: "the muscle itself as the needle passes through it, or the lateral and medial pectoral nerves from the cords", roots: "C5 to T1 (pectoral nerves)", acceptable: false, action: "advance: the tip is most likely still in the chest wall muscles, short of the cords (the drawing's own reading, see the note)", note: "No source read gives an action for a pectoral twitch at this block. NYSORA's infraclavicular page lists contraction of pectoralis as the response of the lateral and medial pectoral nerves and says nothing about what to do with it; its interscalene table accepts a pectoralis twitch as a plexus response, for that block, where the needle does not pass through the muscle. The action here is the drawing's own reading: on this path the needle crosses pectoralis major and minor before the cords, so a local twitch of the muscle it is passing through is read as not yet at the cords. Awaiting Dr Mohanraj's decision. " + ROOTS + "." }
    ],
    pc: rec([
      { movement: "Wrist and finger extension: a radial-type response", muscles: "extensor carpi radialis longus and brevis, extensor digitorum", nerve: "radial nerve, from the posterior cord", roots: "C6, C7, C8", acceptable: true, move: "wristext", sketch: "wristext",
        note: "The response to inject on: it predicted success (ref 14; Lecamwasam 2006) and gave a reproducible spread behind the artery (ref 14). The trials say 'radial nerve type distal motor response'; the movement wording is the page's." },
      { movement: "Shoulder abduction and elbow extension", muscles: "deltoid, triceps", nerve: "axillary and radial nerves, from the posterior cord", roots: "C5, C6 (deltoid); C6, C7, C8 (triceps)", acceptable: true, move: "elbowext", sketch: "elbowext",
        note: "Proximal branches of the posterior cord; the trials describe a distal response in the wrist and fingers." }
    ], ["ref:14", "ref:25", LECAM, BLOC06, BLOC05, NEAL, ROOTS]),
    lc: rec([
      { movement: "Elbow flexion", muscles: "biceps, brachialis, coracobrachialis", nerve: "musculocutaneous nerve, from the lateral cord", roots: "C5, C6, C7", acceptable: false, move: "elbowflex", sketch: "elbowflex",
        action: "redirect towards the posterior cord, behind the artery, and seek wrist and finger extension before injecting",
        note: "Sources differ. Accepting a musculocutaneous response in place of a distal one gives a less successful block (Neal 2009); failure 28.3% after lateral cord stimulation against 5.8% after the posterior cord (Lecamwasam 2006). The scene draws the lateral cord as part of the target because the injection should reach all three cords: an elbow flexion twitch places the tip in the right space but is not the end point to inject on. Marked for Dr Mohanraj's decision." },
      { movement: "Forearm pronation and wrist flexion: a median-type response", muscles: "pronator teres, flexor carpi radialis", nerve: "lateral root of the median nerve", roots: "C6, C7", acceptable: true, move: "pro", sketch: "wristflex",
        note: "A distal response, with lower success than a radial-type one: 3 of 16 needed a rescue block (ref 14); 74% against 90% (Bloc 2006)." }
    ], ["ref:14", LECAM, BLOC06, NEAL, ROOTS]),
    mc: rec([
      { movement: "Finger flexion, with the ring and little fingers curling and the thumb drawing in", muscles: "flexor digitorum profundus (ulnar half), flexor carpi ulnaris, adductor pollicis, the small muscles of the hand", nerve: "ulnar nerve and the medial root of the median nerve", roots: "C8, T1", acceptable: true, move: "fingerflex", sketch: "fingerflex",
        note: "A distal response in the hand, with lower success than a radial-type one: 68% after an ulnar-type and 74% after a median-type response against 90% (Bloc 2006); failure 15.4% after the medial cord against 5.8% after the posterior (Lecamwasam 2006). The trials report lower success, not that the response must be rejected. If this is the response at the right depth, consider a second injection behind the artery." }
    ], [BLOC06, LECAM, "ref:14", NEAL, ROOTS])
  };
})();
