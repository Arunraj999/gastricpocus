/* NORA² supraclavicular block: second screen (3D anatomy linked to the needle). Patch onto DATA.supraclavicular in blockplayer.js.
   Reference numbers are those on supraclavicular.html (46 Hadzic 2004, 47 Neal 2018 and 48 Luo 2020 were appended on 6 December 2026).
   Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  var C = function (n) { return '<a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* muscle groups (BodyParts3D names, right side; anchored where a lower-limb muscle shares the name) */
  var UT = "deltoid|teres minor|supraspinatus|infraspinatus|biceps brachii|\\bbrachialis|coracobrachialis|brachioradialis",
    MT = "triceps brachii|anconeus|extensor carpi radialis|^extensor digitorum$|extensor digiti minimi|extensor indicis",
    LT = "flexor carpi ulnaris|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis|pronator quadratus|abductor pollicis brevis|opponens pollicis|adductor pollicis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand";
  /* bones of the hand, split by the side the ulnar nerve supplies */
  var bones = { "right scapula": "part", "right humerus": "yes", "right radius": "yes", "right ulna": "yes" },
    rad = ["scaphoid", "lunate", "trapezium", "trapezoid", "capitate"], uln = ["triquetral", "pisiform", "hamate"];
  rad.forEach(function (b) { bones["right " + b] = "yes"; }); uln.forEach(function (b) { bones["right " + b] = "part"; });
  ["first", "second", "third"].forEach(function (m) { bones["right " + m + " metacarpal bone"] = "yes"; });
  ["fourth", "fifth"].forEach(function (m) { bones["right " + m + " metacarpal bone"] = "part"; });
  bones["proximal phalanx of right thumb"] = bones["distal phalanx of right thumb"] = "yes";
  [["index finger", "yes"], ["middle finger", "yes"], ["ring finger", "part"], ["little finger", "part"]].forEach(function (f) {
    ["proximal", "middle", "distal"].forEach(function (p) { bones[p + " phalanx of right " + f[0]] = f[1]; }); });

  (window.NORA_BP = window.NORA_BP || {})["supraclavicular"] = {
    refs: { stim: 24, sens: 25, press: 26, cons: 3, where: 3, "var": 34, dog: 46, last: 47 },
    set: {
      lt: { x: "The deepest part of the cluster, nearest the artery and the rib. It carries the ulnar side of the hand and is the part most often missed." + C(14) +
        " In one trial the first half of the dose went to the corner pocket once the ring and little fingers flexed, or the thumb adducted, at 0.4 mA.", c: 48 }
    },
    r3: {
      ut: { cap: "Shoulder abduction and elbow flexion", who: "Upper trunk and its divisions (C5, C6) → deltoid, the rotator cuff and biceps",
        re: UT, move: "sabd", view: { move: 1, zoom: 0.72 },
        mus: ["Deltoid", "Supraspinatus", "Infraspinatus", "Biceps brachii", "Brachialis", "Brachioradialis"],
        palsy: "Weak shoulder abduction and external rotation, and weak elbow flexion; numb outer upper arm and forearm." },
      mt: { cap: "Elbow and wrist extension", who: "Middle trunk (C7) → triceps and the wrist and finger extensors",
        re: MT, move: "elbowext", view: { move: 1, zoom: 0.8 },
        mus: ["Triceps brachii", "Anconeus", "Extensor carpi radialis longus and brevis", "Extensor digitorum"],
        palsy: "Weak elbow, wrist and finger extension; numb middle finger." },
      lt: { cap: "Finger flexion", who: "Lower trunk (C8, T1) → the long finger flexors and the small muscles of the hand",
        re: LT, move: "fingerflex", view: { move: 1, zoom: 0.8 },
        mus: ["Flexor digitorum profundus", "Flexor digitorum superficialis", "Flexor pollicis longus", "Flexor carpi ulnaris", "Adductor pollicis", "Dorsal interossei", "Abductor digiti minimi"],
        palsy: "Weak grip and weak small muscles of the hand; numb little finger and inner forearm." },
      phr: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] },
        mus: ["Diaphragm"], post: { dia: -14 },
        palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Breathless patients with poor lung reserve may not tolerate it." }
    },
    sv: { region: "Right arm", view: { body: "limb" },
      level: ["Trunks and divisions", "The plexus is reached where its trunks divide above the first rib, so every nerve to the arm is in range. The lower trunk, deepest in the cluster, is the part most often missed.", 14] },
    cover: {
      derm: { C3: "no", C4: "no", C5: "yes", C6: "yes", C7: "yes", C8: "part", T1: "part", T2: "no" },
      dermL: [["C3–4", "Top of the shoulder and clavicle: supraclavicular nerves of the cervical plexus", "no"], ["C5", "Outer upper arm", "yes"],
        ["C6", "Outer forearm and thumb", "yes"], ["C7", "Middle finger", "yes"], ["C8", "Little finger and inner hand: the usual failure", "part"],
        ["T1", "Inner forearm", "part"], ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus", "no"]],
      /* root groups as the engine derives them for a dermatome block, but with the suprascapular muscles moved to 'partly covered' */
      groups: [{ root: ["C5", "C6", "C7"], k: 5, not: "rhomboid|levator scapulae|serratus anterior|scalen|supraspinatus|infraspinatus" },
        { root: ["C8", "T1"], k: 6, not: "rhomboid|levator scapulae|serratus anterior|scalen" },
        { re: "supraspinatus|infraspinatus", k: 6 }],
      myo: [["C5", "Shoulder abduction", "Deltoid", "yes"], ["C5–6", "Shoulder external rotation", "Infraspinatus, through the suprascapular nerve", "part"],
        ["C5–6", "Elbow flexion", "Biceps, brachialis", "yes"], ["C6", "Wrist extension", "Extensor carpi radialis longus and brevis", "yes"],
        ["C7", "Elbow extension", "Triceps", "yes"], ["C8", "Finger flexion", "Flexor digitorum profundus", "part"], ["T1", "Little finger abduction", "Abductor digiti minimi", "part"]],
      myoNote: "Muscles are tinted by the root that chiefly supplies them. The C8 and T1 muscles are pale because the lower trunk is the part most often missed: 9 of 11 failures after a corner pocket injection were in the ulnar territory. Supraspinatus and infraspinatus are pale because, in one trial, the shoulder nerves met the definition of a complete block at 30 minutes in 77% after a small-volume supraclavicular block, against 100% after interscalene block.",
      osteo: [["Scapula and shoulder joint", "part", 38], ["Humerus and elbow", "yes", 20], ["Radius and ulna", "yes", 20],
        ["Hand: thumb, index and middle finger side", "yes", 3], ["Hand: ring and little finger side", "part", 14]],
      bones: bones,
      view: { body: "limb" },
      peel: { c: [-120, -50, 1300], r: 820 },
      level: ["Diaphragm", "Expect paresis of the hemidiaphragm on this side: it was present at every volume tested, from 5 to 40 mL.", 22],
      cites: { derm: [3, 14, 30, 38], myo: [14, 38], osteo: [38, 20, 14] },
      note: "Draft awaiting clinical sign-off (6 December 2026). The 3D second screen for this block, including these dermatome, myotome and osteotome views, follows the sources cited and has not yet been reviewed. The model colours whole bones and whole dermatomes: a pale one means part of it is covered, or it is covered in some patients only."
    }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Patch form (stim-format.md section 4): one stim object whose keys
   are shape ids in DATA.supraclavicular (ut, mt, lt, phr), with the block-level fields beside them; reg() moves the per-nerve records onto
   the shapes. Reference numbers (ref:N) are those on supraclavicular.html: 11 Jo 2021, 20 Renes 2009, 24 Bigeleisen 2009, 25 Perlas 2006,
   53 Kapral 1994. Named sources beyond the page are given in full; they were read for the block-check source verification of 7 December 2026
   (docs/nora2-ai/blockcheck/check-upper-limb.json, record supraclavicular.html, and general G1 to G5, G16). Thresholds are a teaching model,
   not measured values, although the warning current was measured during this block (ref 24). Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); P.supraclavicular = P.supraclavicular || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var FRANCO = { short: "Franco 2004", cite: "Franco CD, Domashevich V, Voronov G, Rafizad AB, Jelev TJ. The supraclavicular block with a nerve stimulator: to decrease or not to decrease, that is the question. Anesth Analg 2004; 98: 1167-71.", url: "https://doi.org/10.1213/01.ANE.0000105868.84160.09" };
  var RIEG = { short: "Riegler 1992", cite: "Riegler FX. Brachial plexus block with the nerve stimulator: motor response characteristics at three sites. Reg Anesth 1992; 17: 295-9.", url: "https://pubmed.ncbi.nlm.nih.gov/1419945/" };
  var NB = { short: "nerveblocks.co.uk (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: interscalene block (nerveblocks.co.uk redirects to this page; dated 2009). Start at 1 mA, 2 Hz; accept a threshold of 0.3 to 0.5 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/interscalene%20block.htm" };
  var NYS = { short: "NYSORA supraclavicular page (secondary source)", cite: "NYSORA. Supraclavicular brachial plexus block: landmarks and nerve stimulator technique. Start about 0.8 mA at 0.1 ms; end point an isolated twitch of all the fingers in flexion or extension, any other response carrying a lower success rate; no troubleshooting table and nothing on neck-muscle twitches (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/supraclavicular-brachial-plexus-block/" };
  var NYSI = { short: "NYSORA interscalene page (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique. Its troubleshooting table, written for the landmark interscalene technique: local twitch of the neck muscles, 'withdraw the needle to the skin and reinsert 15 degrees posterior' (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. During this block the median lowest current was 0.60 mA with the tip outside a trunk and 0.30 mA inside it (ref 24); no source gives the current at a given distance.";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.supraclavicular.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "Start current: sources differ. 0.9 mA, turned down once a twitch is found (Franco 2004); 1 mA at 2 Hz (nerveblocks.co.uk); 0.5 mA at 0.1 ms and 2 Hz beside ultrasound, as a warning that the tip was too close rather than a twitch to accept (ref 11). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. The kind of twitch matters as much as the current: a clear finger twitch at 0.9 mA, injected without turning down, was as good as one at 0.5 mA, all 59 blocks complete within 30 minutes (Franco 2004). A twitch at 0.2 mA or less was never seen with the tip outside a trunk; between 0.2 and 0.5 mA it did not rule out a tip inside (ref 24). No twitch does not prove distance (ref 25).",
    sources: ["ref:11", "ref:24", "ref:25", FRANCO, NB, NEAL, RIEG, NYS, NYSI],
    other: [
      { movement: "Local twitch of a neck muscle", muscles: "omohyoid, sternocleidomastoid or a scalene muscle", nerve: "none: the muscle itself is stimulated", roots: "", acceptable: false, action: "advance or redirect: the tip is in muscle, not beside a trunk (the player's own reading of this drawing, see the note)", note: "No source read names this response for the supraclavicular block. NYSORA's supraclavicular page (secondary) says only that any response other than a finger twitch carries a lower success rate, and has no troubleshooting table; its interscalene table, for the landmark technique at a higher level, says to withdraw the needle to the skin and reinsert it 15 degrees posteriorly. The action here is the player's own reading of this in-plane drawing. Awaiting Dr Mohanraj's decision." }
    ],
    ut: rec([
      { movement: "Shoulder abduction and elbow flexion", muscles: "deltoid, biceps, brachialis", nerve: "axillary and musculocutaneous nerves", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex",
        note: "A deltoid response marks the superior trunk (Neal 2009). At the supraclavicular site the strongest movement was at the elbow in 62% and in the fingers in 31% (Riegler 1992). For forearm and hand surgery a response in the hand is preferred: hand contraction from the middle trunk went with higher success (Neal 2009), and the ulnar side is the part most often spared, the reason for the corner pocket and intertruncal injections (ref 11). Position marked for Dr Mohanraj's decision." }
    ], [NEAL, RIEG, FRANCO, "ref:11", ROOTS]),
    mt: rec([
      { movement: "Elbow and wrist extension", muscles: "triceps, extensor carpi radialis longus and brevis", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: true, move: "elbowext", sketch: "elbowext",
        note: "Hand contraction or paraesthesia from the middle trunk at supraclavicular block went with higher success for hand surgery (Neal 2009). A clear finger twitch, flexion or extension, was the end point in the stimulator trial (Franco 2004)." },
      { movement: "Finger extension", muscles: "extensor digitorum", nerve: "radial nerve (posterior interosseous)", roots: "C7, C8", acceptable: true, move: "fingerext", sketch: "fingerext" }
    ], [NEAL, FRANCO, RIEG, ROOTS]),
    lt: rec([
      { movement: "Finger flexion", muscles: "flexor digitorum profundus and superficialis", nerve: "median and ulnar nerves", roots: "C8, T1 (C7)", acceptable: true, move: "fingerflex", sketch: "fingerflex",
        note: "A clear finger twitch was the end point in the stimulator trial (Franco 2004). No source read names a response for the inferior trunk itself: finger flexion follows from the muscles its fibres supply (standard anatomy). Reaching this trunk matters: the ulnar side is the part of the block most often spared (ref 11)." },
      { movement: "Thumb adduction and finger spreading: the small muscles of the hand", muscles: "adductor pollicis, interossei, hypothenar muscles", nerve: "ulnar nerve", roots: "C8, T1", acceptable: true, move: "fingerabd", sketch: "generic" }
    ], [FRANCO, NEAL, "ref:11", ROOTS]),
    phr: rec([
      { movement: "Diaphragm contraction: a hiccup-like twitch", muscles: "diaphragm", nerve: "phrenic nerve", roots: "C3, C4, C5", acceptable: false, sketch: "dia",
        action: "withdraw to the lateral side of the artery: the tip is far too medial, on the anterior scalene",
        note: "The phrenic nerve is being stimulated on the anterior scalene (Neal 2009). A stimulator-only supraclavicular technique paralysed the diaphragm in 53% against none with ultrasound (ref 20). No source read names this as a response to reject at this block: the position follows from the anatomy." }
    ], [NEAL, "ref:20", ROOTS])
  };
})();
