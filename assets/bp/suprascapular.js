/* NORA² suprascapular nerve block, both approaches: second screen (3D anatomy linked to the needle).
   Patches DATA.suprascapular (posterior, supraspinous fossa) and DATA.suprascapularant (anterior, under omohyoid) in blockplayer.js.
   DATA.suprascapularant is copied from the superior trunk scene before patches load, so it needs its own r3 here.
   Reference numbers are those on suprascapular.html. Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  var BP = window.NORA_BP = window.NORA_BP || {};
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). The 3D second screen for this block, including these skin, myotome and osteotome views, follows the sources cited and has not yet been reviewed. The model colours whole bones: a pale bone means only part of it (here the joint capsule and ligaments) is covered.";
  var BACK = { body: "shoulder", hv: [-0.6, 0.4, -0.75] };
  var SSN = { cap: "External rotation of the shoulder", who: "Suprascapular nerve → infraspinatus and supraspinatus", re: "supraspinatus|infraspinatus", move: "sext",
    view: { body: "shoulder", hv: [-0.55, 0.5, -0.7], zoom: 0.85 }, mus: ["Supraspinatus", "Infraspinatus"],
    palsy: "Weak start of abduction and weak external rotation of the shoulder." };
  var OSTEO = [["Back of the glenohumeral joint capsule", "yes", 9], ["Subacromial bursa: shared with the lateral pectoral nerve", "part", 7],
    ["Acromioclavicular joint and coracoclavicular ligaments: shared with the lateral pectoral nerve", "part", 10]];
  var BONES = { "right scapula": "part", "right humerus": "part", "right clavicle": "part" };

  /* posterior approach: floor of the supraspinous fossa */
  BP.suprascapular = {
    refs: { stim: 24, sens: 25, press: 26, cons: 3, where: 12, dog: 53, last: 54 },
    r3: { ssn: SSN },
    sv: { region: "Right shoulder, from behind", view: BACK, blockView: BACK,
      level: ["One nerve, joint and muscle", "The suprascapular nerve supplies supraspinatus and infraspinatus and carries most of the sensory supply to the shoulder joint.", 6] },
    cover: {
      nerves: {}, skinTitle: "Skin",
      dermL: [["SSN", "None expected: in dissection its sensory branches went to the joint capsule, the subacromial bursa and the ligaments", "no"],
        ["C3–4", "Skin over the top of the shoulder: supraclavicular nerves", "no"],
        ["AX", "Skin over the outer shoulder: axillary nerve, covered only when that nerve is blocked as well", "no"]],
      groups: [{ re: "supraspinatus|infraspinatus", k: 5 }],
      myoTitle: "Motor block: the suprascapular nerve only",
      myo: [["SSN", "Start of abduction", "Supraspinatus", "yes"], ["SSN", "External rotation", "Infraspinatus", "yes"], ["AX", "Abduction", "Deltoid; teres minor", "no"],
        ["C5–6", "Elbow flexion", "Biceps, brachialis", "no"], ["C8–T1", "Grip", "Forearm and hand muscles", "no"],
        ["PhN", "Diaphragm", "Paralysis in 2% by this approach with an axillary nerve block, against 40% by the anterior approach", "no"]],
      myoNote: "Deltoid and teres minor are lost when the axillary nerve is blocked as well.",
      osteo: OSTEO.concat([["Rest of the capsule: axillary, lateral pectoral and lower subscapular nerves", "no", 8]]),
      bones: BONES,
      view: BACK,
      peel: { c: [-150, -40, 1265], r: 560 },
      level: ["Reach the nerve before its branches leave", "In one cadaver series the first sensory branch arose 2.5 cm from the notch, and the authors concluded that the injection has to reach the nerve proximal to the notch to include all three branches.", 11],
      cites: { derm: [9, 29], myo: [9, 18], osteo: [9, 7, 10, 8] },
      note: NOTE
    }
  };

  /* anterior approach: under omohyoid, beside the superior trunk */
  BP.suprascapularant = {
    refs: { stim: 24, sens: 25, press: 26, cons: 1, where: 16, dog: 53, last: 54 },
    r3: {
      ssn: SSN,
      st: { cap: "Shoulder abduction and elbow flexion", who: "Superior trunk (C5–C6) → deltoid, the rotator cuff, biceps and brachialis",
        re: "deltoid|supraspinatus|infraspinatus|teres minor|subscapularis|biceps brachii|\\bbrachialis|brachioradialis", move: "sabd", view: { move: 1, zoom: 0.72 },
        mus: ["Deltoid", "Supraspinatus", "Infraspinatus", "Teres minor", "Subscapularis", "Biceps brachii", "Brachialis", "Brachioradialis"],
        palsy: "Weak shoulder abduction and rotation, and weak elbow flexion: the brachial plexus, not the suprascapular nerve alone." },
      mt: { cap: "Elbow extension", who: "C7 root → triceps", re: "triceps brachii", move: "elbowext", view: { move: 1, zoom: 0.8 }, root: "C7",
        mus: ["Triceps brachii", "Latissimus dorsi"], palsy: "Weak elbow and wrist extension." },
      phr: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] }, mus: ["Diaphragm"], post: { dia: -14 },
        palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Breathless patients with poor lung reserve may not tolerate it." },
      dsn: { cap: "Elevation and retraction of the scapula", who: "Dorsal scapular nerve → levator scapulae and the rhomboids", re: "rhomboid|levator scapulae", scap: { t: [10, 5, 20], ry: -9 }, view: { body: "back", zoom: 0.62 },
        mus: ["Levator scapulae", "Rhomboid minor", "Rhomboid major"], post: { scap: { t: [-6, 4, -4], ry: 6, rz: 5 } },
        palsy: "Weak rhomboids and levator scapulae: the scapula sits lower and further from the spine." },
      ltn: { cap: "Protraction of the scapula", who: "Long thoracic nerve → serratus anterior", re: "serratus anterior", scap: { t: [-12, -16, 4], ry: 12 }, view: { hv: [-0.85, 0.25, -0.55, 3.8] },
        mus: ["Serratus anterior"], post: { scap: { t: [2, 8, 0], rz: 14, piv: "g" } },
        palsy: "Weak serratus anterior: the medial border of the scapula lifts off the chest wall (medial winging), most obvious when pushing against a wall." }
    },
    sv: { region: "Right shoulder and arm", view: { body: "shoulder" },
      level: ["Same nerve, nearer the plexus", "Under omohyoid the nerve was identified in 81% of scans, against 36% in the supraspinous fossa, but the brachial plexus lies beside it.", 1] },
    cover: {
      nerves: { "Superior lateral cutaneous nerve of arm (axillary nerve)": "part", "Lateral cutaneous nerve of forearm (musculocutaneous nerve)": "part" }, skinTitle: "Skin",
      dermL: [["SSN", "None expected from the suprascapular nerve itself", "no"],
        ["C5–6", "Outer shoulder and arm: only if the injection spreads to the superior trunk", "part"],
        ["Hand", "Numb hand: none in one trial, against 46% after interscalene block", "no"]],
      groups: [{ re: "supraspinatus|infraspinatus", k: 5 }, { re: "deltoid|teres minor|biceps brachii|\\bbrachialis", k: 6 }],
      myoTitle: "Motor block: the nerve, and the plexus beside it",
      myo: [["SSN", "Start of abduction", "Supraspinatus", "yes"], ["SSN", "External rotation", "Infraspinatus", "yes"],
        ["C5–6", "Abduction and elbow flexion", "Deltoid, biceps, brachialis: if the injection spreads to the superior trunk", "part"],
        ["C8–T1", "Grip", "Unimpaired in 99% of patients within 24 hours", "no"],
        ["PhN", "Diaphragm", "Paralysis in 40% with 10 mL and an axillary nerve block", "part"]],
      myoNote: "With 1 mL under omohyoid, 8 of 11 volunteers had a block of the suprascapular nerve alone. With 5 mL in cadavers, dye reached the superior trunk in 9 of 10 injections, and in a second study it stained the C5 and C6 roots in every specimen.",
      osteo: OSTEO.concat([["Rest of the capsule: axillary, lateral pectoral and lower subscapular nerves, reached only if the injection spreads to the superior trunk", "part", 16]]),
      bones: BONES,
      view: { body: "shoulder", hv: [-0.9, 0.35, -0.3] },
      peel: { c: [-150, -50, 1265], r: 600 },
      level: ["The price of the easier view", "The nerve is shallow here, but the brachial plexus is beside it: a clinical volume should be expected to reach part of the plexus as well.", 16],
      cites: { derm: [9, 16, 19], myo: [13, 16, 17, 14, 18], osteo: [9, 7, 10, 16] },
      note: NOTE
    }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Patch form (stim-format.md section 4): one stim object for each of
   DATA.suprascapular (posterior approach: ssn) and DATA.suprascapularant (anterior approach, copied from the superior trunk scene: st, ssn,
   mt, phr, dsn, ltn), keyed by shape id, with the block-level fields beside them; reg() moves the per-nerve records onto the shapes.
   Reference numbers (ref:N) are those on suprascapular.html: 12 Blasco 2020, 16 Sehmbi 2019 and 17 Diwan 2025 (cadaver dye studies, phrenic nerve), 2 Chan and Peng 2011, 24 Bigeleisen 2009, 25 Perlas 2006,
   39 Taskaynatan 2012, 40 Dangoisse 1994, 41 Meier 2002. Named sources beyond the page are given in full (block-check source verification,
   7 December 2026, record suprascapular.html). Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); P.suprascapular = P.suprascapular || {}; P.suprascapularant = P.suprascapularant || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var NBS = { short: "nerveblocks.co.uk, shoulder page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: axillary and suprascapular nerve blocks (reached from nerveblocks.co.uk; dated 2009). Suprascapular nerve: slight external rotation and abduction of the shoulder. Its stimulator statements carry no in-line reference. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/AXNSSN.htm" };
  var BORG = { short: "Borgeat 2012", cite: "Borgeat A, Ekatodramis G, Guzzella S, Ruland P, Votta-Velis G, Aguirre J. Deltoid, triceps, or both responses improve the success rate of the interscalene catheter surgical block compared with the biceps response. Br J Anaesth 2012; 109: 975-80.", url: "https://doi.org/10.1093/bja/aes296" };
  var HANSON = { short: "Hanson and Auyong 2013", cite: "Hanson NA, Auyong DB. Systematic ultrasound identification of the dorsal scapular and long thoracic nerves during interscalene block. Reg Anesth Pain Med 2013; 38: 54-7.", url: "https://doi.org/10.1097/AAP.0b013e31826f0a63" };
  var NYS = { short: "NYSORA interscalene page (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique (serratus anterior for the long thoracic nerve; its troubleshooting table reads a 'twitch of the scapula' as serratus anterior, re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. With the needle placed by ultrasound alone, only 5 of 27 patients answered at 0.8 mA or less (ref 39); no source gives the current at a given distance from this nerve.";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  var SSN = rec([
    { movement: "Slight shoulder abduction and external rotation", muscles: "supraspinatus, infraspinatus", nerve: "suprascapular nerve", roots: "C5, C6", acceptable: true, move: "sabd", sketch: "sabd",
      note: "Slight external rotation and abduction of the shoulder (nerveblocks.co.uk). In 27 patients with the needle placed by ultrasound alone, the current was then raised until the shoulder muscles twitched or the patient felt it: 0.1 to 0.8 mA in 5, 0.9 to 1.4 mA in 19, 1.5 mA or more in 3, which the authors read as the needle not being close enough with ultrasound alone (ref 39)." },
    { movement: "External rotation of the shoulder alone", muscles: "infraspinatus", nerve: "suprascapular nerve, beyond the notch", roots: "C5, C6", acceptable: true, sketch: "generic",
      note: "Beyond the suprascapular notch the nerve divides into a medial branch to supraspinatus and a lateral trunk to infraspinatus (page text): a response from infraspinatus alone means the tip is lateral or distal." }
  ], [NBS, "ref:39", NEAL, ROOTS]);
  P.suprascapular.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "No accepted figure for this nerve. The landmark and stimulator techniques came first, most by the posterior route (ref 2; refs 40 and 41 are landmark techniques); one study placed the needle by ultrasound and then raised the current until the muscles twitched (ref 39). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz, a teaching choice. No threshold study exists at this nerve: the 0.2 mA warning was measured at the trunks (ref 24), and no twitch does not prove distance (ref 25).",
    sources: ["ref:39", "ref:2", "ref:40", "ref:41", "ref:24", "ref:25", NBS, NEAL],
    ssn: SSN
  };
  P.suprascapularant.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "Anterior approach, under omohyoid. No source read gives a stimulating current or a response to reject for this approach; the responses below are the nerve's own (nerveblocks.co.uk, ref 39) and the standard supply of the neighbouring structures. The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. The brachial plexus lies beside the nerve here: a clinical volume can be expected to reach part of it (page text). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 24).",
    sources: ["ref:39", "ref:24", "ref:25", NBS, NEAL],
    ssn: SSN,
    st: rec([
      { movement: "Shoulder abduction and elbow flexion", muscles: "deltoid, the rotator cuff, biceps, brachialis", nerve: "superior trunk of the brachial plexus (axillary, suprascapular and musculocutaneous nerves)", roots: "C5, C6", acceptable: false, move: "sabd", sketch: "sabd",
        action: "too medial: this is the brachial plexus, not the suprascapular nerve alone. Withdraw laterally to the nerve under omohyoid",
        note: "A deltoid or biceps response marks the superior trunk (Neal 2009). An injection here is a superior trunk block, with the risk to the diaphragm this approach is meant to avoid. No source names this response as one to reject for the anterior suprascapular block: the position follows from the anatomy." }
    ], [NEAL, BORG, ROOTS]),
    mt: rec([
      { movement: "Elbow extension", muscles: "triceps", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: false, move: "elbowext", sketch: "elbowext",
        action: "too medial and too low: this is C7 or the middle trunk. Withdraw laterally to the nerve under omohyoid",
        note: "A triceps response means C7 or the middle trunk (Neal 2009)." }
    ], [NEAL, ROOTS]),
    phr: rec([
      { movement: "Diaphragm contraction: a hiccup-like twitch", muscles: "diaphragm", nerve: "phrenic nerve", roots: "C3, C4, C5", acceptable: false, sketch: "dia",
        action: "withdraw laterally: the tip is far too medial, on the anterior scalene",
        note: "The phrenic nerve is being stimulated on the anterior scalene (Neal 2009). Under omohyoid even 5 mL of dye reached the phrenic nerve in a fifth to two fifths of cadaver injections (refs 16, 17), so the needle must stay lateral." }
    ], [NEAL, "ref:16", ROOTS]),
    dsn: rec([
      { movement: "Scapular elevation and retraction", muscles: "levator scapulae, rhomboid major and minor", nerve: "dorsal scapular nerve", roots: "C5 (C4)", acceptable: false, sketch: "scapelev",
        action: "withdraw: a nerve inside the middle scalene; the tip is too deep and posterior. Come back to the plane under omohyoid",
        note: "This nerve was located in or on the middle scalene at the interscalene level, 77% of them by stimulation (Hanson and Auyong 2013). The movement wording is the player's, inferred from the muscles the nerve supplies (levator scapulae and the rhomboids): the cited abstract names the nerve, not the movement, and no source read names the stimulator response of this nerve. NYSORA's interscalene table reads a 'twitch of the scapula' at this level as serratus anterior, which it attributes to the thoracodorsal nerve; the player keeps the dorsal scapular nerve's own muscles. Awaiting Dr Mohanraj's decision." }
    ], [HANSON, NEAL, NYS, ROOTS]),
    ltn: rec([
      { movement: "Scapular protraction: the chest wall twitches", muscles: "serratus anterior", nerve: "long thoracic nerve", roots: "C5, C6, C7", acceptable: false, sketch: "scappro",
        action: "withdraw: a nerve inside the middle scalene; the tip is too deep. Come back to the plane under omohyoid",
        note: "Sources differ: the cited study found this nerve by stimulation in 23% of the nerves in the middle scalene (Hanson and Auyong 2013) but its abstract names neither the muscle nor the movement; a secondary source (NYSORA) names serratus anterior. Kept pending Dr Mohanraj's decision." }
    ], [HANSON, NYS, ROOTS])
  };
})();
