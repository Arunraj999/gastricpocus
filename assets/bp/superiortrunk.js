/* NORA² superior trunk block: second screen (3D anatomy linked to the needle). Patch onto DATA.superiortrunk in blockplayer.js.
   Reference numbers are those on superior-trunk.html. Draft awaiting clinical sign-off (6 December 2026). */
(window.NORA_BP = window.NORA_BP || {})["superiortrunk"] = {
  refs: { stim: 24, sens: 25, press: 26, cons: 27, where: 3, dog: 35, last: 36 },
  r3: {
    st: { cap: "Shoulder abduction and elbow flexion", who: "Superior trunk (C5–C6) → deltoid, the rotator cuff, biceps and brachialis",
      re: "deltoid|supraspinatus|infraspinatus|teres minor|subscapularis|biceps brachii|\\bbrachialis|brachioradialis", move: "sabd", view: { move: 1, zoom: 0.72 },
      mus: ["Deltoid", "Supraspinatus", "Infraspinatus", "Teres minor", "Subscapularis", "Biceps brachii", "Brachialis", "Brachioradialis"],
      palsy: "Weak shoulder abduction and rotation, and weak elbow flexion: the muscles reached through the suprascapular, axillary, subscapular and musculocutaneous nerves." },
    c5: { cap: "Shoulder abduction", who: "C5 root → deltoid and supraspinatus", re: "deltoid|supraspinatus", move: "sabd", view: { move: 1, zoom: 0.72 }, root: "C5",
      mus: ["Deltoid", "Supraspinatus", "Infraspinatus", "Biceps brachii", "Brachialis"], palsy: "Weak shoulder abduction and external rotation, and weak elbow flexion." },
    c6: { cap: "Elbow flexion", who: "C6 root → biceps, brachialis and brachioradialis", re: "biceps brachii|\\bbrachialis|brachioradialis", move: "elbowflex", view: { move: 1, zoom: 0.8 }, root: "C6",
      mus: ["Biceps brachii", "Brachioradialis", "Extensor carpi radialis longus and brevis", "Supinator"], palsy: "Weak elbow flexion and wrist extension." },
    ssn: { cap: "External rotation of the shoulder", who: "Suprascapular nerve → infraspinatus and supraspinatus", re: "supraspinatus|infraspinatus", move: "sext",
      view: { body: "shoulder", hv: [-0.55, 0.5, -0.7], zoom: 0.85 }, mus: ["Supraspinatus", "Infraspinatus"],
      palsy: "Weak start of abduction and weak external rotation of the shoulder." },
    mt: { cap: "Elbow extension", who: "C7 root → triceps", re: "triceps brachii", move: "elbowext", view: { move: 1, zoom: 0.8 }, root: "C7",
      mus: ["Triceps brachii", "Latissimus dorsi"], palsy: "Weak elbow and wrist extension." },
    phr: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] }, mus: ["Diaphragm"], post: { dia: -14 },
      palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Breathless patients with poor lung reserve may not tolerate it." },
    dsn: { cap: "Elevation and retraction of the scapula", who: "Dorsal scapular nerve → levator scapulae and the rhomboids", re: "rhomboid|levator scapulae", scap: { t: [10, 5, 20], ry: -9 }, view: { body: "back", zoom: 0.62 },
      mus: ["Levator scapulae", "Rhomboid minor", "Rhomboid major"], post: { scap: { t: [-6, 4, -4], ry: 6, rz: 5 } },
      palsy: "Weak rhomboids and levator scapulae: the scapula sits lower and further from the spine." },
    scn: { cap: "No motor response: a sensory nerve", who: "Supraclavicular nerves (C3, C4) → skin over the clavicle, the top of the shoulder and the upper chest", view: { body: "neck" }, mus: [],
      palsy: "Numbness over the clavicle, the top of the shoulder and the upper chest." },
    ltn: { cap: "Protraction of the scapula", who: "Long thoracic nerve → serratus anterior", re: "serratus anterior", scap: { t: [-12, -16, 4], ry: 12 }, view: { hv: [-0.85, 0.25, -0.55, 3.8] },
      mus: ["Serratus anterior"], post: { scap: { t: [2, 8, 0], rz: 14, piv: "g" } },
      palsy: "Weak serratus anterior: the medial border of the scapula lifts off the chest wall (medial winging), most obvious when pushing against a wall." }
  },
  sv: { region: "Right shoulder and arm", view: { body: "shoulder" },
    level: ["Why the trunk", "C5 and C6 have joined and the suprascapular nerve still lies alongside the trunk, so one injection reaches the nerves that carry most of the supply to the shoulder joint.", 1] },
  cover: {
    derm: { C3: "no", C4: "no", C5: "yes", C6: "yes", C7: "part" },
    dermL: [["C3–4", "Top of the shoulder and clavicle: supraclavicular nerves, covered only by the second injection", "no"], ["C5", "Outer upper arm", "yes"], ["C6", "Outer forearm and thumb", "yes"],
      ["C7", "Middle finger", "part"], ["C8", "Little finger and inner hand", "no"], ["T1", "Inner forearm and elbow", "no"], ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus", "no"]],
    myo: [["C5", "Elbow flexion", "Biceps, brachialis", "yes"], ["C6", "Wrist extension", "Extensor carpi radialis longus and brevis", "yes"], ["C7", "Elbow extension", "Triceps", "part"],
      ["C8", "Finger flexion", "Flexor digitorum profundus to the middle finger", "no"], ["T1", "Little finger abduction", "Abductor digiti minimi", "no"]],
    myoNote: "Key muscles of the international examination standard. One trial tested this block by shoulder abduction (axillary nerve) and external rotation (suprascapular nerve). The hand is not untouched at first: grip strength in recovery fell by 80.8% after 15 mL of ropivacaine 0.5%.",
    osteo: [["Scapula and shoulder joint", "yes", 21], ["Humerus, proximal and shaft", "yes", 15], ["Clavicle: its supply is disputed", "part", 37], ["Radius, ulna and hand", "no", 1]],
    bones: { "right scapula": "yes", "right humerus": "yes", "right clavicle": "part" },
    plus: { scn: { derm: { C3: "part", C4: "yes" }, dermL: { 0: ["C3–4", "Top of the shoulder and clavicle: supraclavicular nerves, reached by the second injection", "yes"] },
      level: ["Both injections", "The trunk is blocked where the suprascapular nerve lies alongside it, and the supraclavicular nerves in the plane above it, so the skin over the top of the shoulder is covered as well.", 1] } },
    view: { body: "limb" },
    peel: { c: [-150, -60, 1250], r: 760 },
    level: ["Why this level", "The trunk is blocked where C5 and C6 have joined and the suprascapular nerve still lies alongside the trunk, so the nerve to the back of the shoulder joint is included. The supraclavicular nerves are not: the skin over the top of the shoulder needs its own injection.", 1],
    cites: { derm: [1, 29], myo: [33, 7, 8], osteo: [21, 15, 37] },
    note: "Draft awaiting clinical sign-off (6 December 2026). The 3D second screen for this block, including these dermatome, myotome and osteotome views, follows the sources cited and has not yet been reviewed. The model colours whole bones: a pale bone means part of it is covered."
  }
};

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Patch form (stim-format.md section 4): one stim object whose keys
   are shape ids in DATA.superiortrunk (st, c5, c6, ssn, mt, phr, dsn, ltn), with the block-level fields beside them; reg() moves the
   per-nerve records onto the shapes. Reference numbers (ref:N) are those on superior-trunk.html: 3 Kang 2019, 23 Hanson and Auyong 2013,
   24 Bigeleisen 2009, 25 Perlas 2006, 27 Bowness 2022. Named sources beyond the page are given in full; they were read for the block-check
   source verification of 7 December 2026 (docs/nora2-ai/blockcheck/check-upper-limb.json, record superior-trunk.html, and general G1 to G5, G16).
   No source read gives a stimulating current for this block: ref 3 "used the same stimulation sequence as for its interscalene blocks" (page text).
   Thresholds are a teaching model, not measured values. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); P.superiortrunk = P.superiortrunk || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var SILV = { short: "Silverstein 2000", cite: "Silverstein WB, Saiyed MU, Brown AR. Interscalene block with a nerve stimulator: a deltoid motor response is a satisfactory endpoint for successful block. Reg Anesth Pain Med 2000; 25: 356-9.", url: "https://doi.org/10.1053/rapm.2000.7597" };
  var BORG = { short: "Borgeat 2012", cite: "Borgeat A, Ekatodramis G, Guzzella S, Ruland P, Votta-Velis G, Aguirre J. Deltoid, triceps, or both responses improve the success rate of the interscalene catheter surgical block compared with the biceps response. Br J Anaesth 2012; 109: 975-80.", url: "https://doi.org/10.1093/bja/aes296" };
  var FRANCO = { short: "Franco 2004", cite: "Franco CD, Domashevich V, Voronov G, Rafizad AB, Jelev TJ. The supraclavicular block with a nerve stimulator: to decrease or not to decrease, that is the question. Anesth Analg 2004; 98: 1167-71.", url: "https://doi.org/10.1213/01.ANE.0000105868.84160.09" };
  var KAPRAL = { short: "Kapral 2008", cite: "Kapral S, Greher M, Huber G, et al. Ultrasonographic guidance improves the success rate of interscalene brachial plexus blockade. Reg Anesth Pain Med 2008; 33: 253-8.", url: "https://doi.org/10.1016/j.rapm.2007.10.011" };
  var NB = { short: "nerveblocks.co.uk (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: interscalene block (nerveblocks.co.uk redirects to this page; dated 2009). Start at 1 mA, 2 Hz; accept a threshold of 0.3 to 0.5 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/interscalene%20block.htm" };
  var NYS = { short: "NYSORA interscalene page (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique. Its troubleshooting table (re-read 10 December 2026): local twitch of the neck muscles, 'withdraw the needle to the skin and reinsert 15 degrees posterior'; trapezius twitch, 'withdraw the needle and insert more anteriorly'; twitch of the scapula, read as serratus anterior. Written for the landmark interscalene technique. Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var ISN = { short: "ISNCSCI key muscles (ASIA)", cite: "American Spinal Injury Association. International Standards for Neurological Classification of Spinal Cord Injury (ISNCSCI) worksheet, key muscles: C5 elbow flexors, C6 wrist extensors, C7 elbow extensors, C8 finger flexors (distal phalanx of the middle finger), T1 small finger abductors. The same standard as the page's ASIA reference, which is listed under its key sensory points.", url: "https://asia-spinalinjury.org/international-standards-neurological-classification-sci-isncsci-worksheet/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance; no source gives a measured current for this response at the superior trunk.";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.superiortrunk.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "No source gives a current for this block: the one trial that added a stimulator used the same sequence as for its interscalene blocks and looked for a biceps or deltoid twitch (ref 3, page text; its abstract does not mention a stimulator). Start current: sources differ. 1 mA at 2 Hz (nerveblocks.co.uk); 0.9 mA (Franco 2004); 0.5 mA throughout at 0.1 ms and 2 Hz in an interscalene trial (Kapral 2008). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. Accept a twitch still present at 0.5 mA or less (custom, Franco 2004), 0.3 to 0.5 mA (nerveblocks.co.uk) or 0.5 to 0.8 mA (Neal 2009): the figures differ and the kind of twitch matters more than the current (Franco 2004). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 24). No twitch does not prove distance (ref 25).",
    sources: ["ref:3", "ref:24", "ref:25", NB, FRANCO, KAPRAL, NEAL, NYS],
    other: [
      { movement: "Shoulder shrug: scapular elevation", muscles: "trapezius", nerve: "spinal accessory nerve (cranial nerve XI)", roots: "XI, with C3 and C4", acceptable: false, action: "withdraw: the needle is too far back; reinsert it further forward", note: "One source (NYSORA, secondary). The nerve is not drawn on this image. " + ROOTS + "." },
      { movement: "Local twitch of a neck muscle", muscles: "sternocleidomastoid, omohyoid or a scalene muscle", nerve: "none: the muscle itself is stimulated", roots: "", acceptable: false, action: "advance or redirect: the tip is in muscle, not beside a nerve (the player's own reading of this drawing, see the note)", note: "NYSORA's interscalene troubleshooting table (secondary, landmark technique) reads a local twitch of the neck muscles as direct stimulation of the anterior scalene or sternocleidomastoid and says to withdraw the needle to the skin and reinsert it 15 degrees posteriorly. On this in-plane drawing the needle comes from behind through the middle scalene, so the player reads a muscle twitch as a tip still in muscle, short of the trunk. No source read gives an action for this approach. Awaiting Dr Mohanraj's decision." }
    ],
    st: rec([
      { movement: "Shoulder abduction", muscles: "deltoid, supraspinatus", nerve: "axillary and suprascapular nerves", roots: "C5, C6 (C4)", acceptable: true, move: "sabd", sketch: "sabd",
        note: "A deltoid response is the one named for the superior trunk (Neal 2009) and the trial on the page looked for a deltoid or biceps twitch (ref 3). At the interscalene level a deltoid response is a satisfactory end point (Silverstein 2000) and deltoid or triceps responses gave a better surgical block than a biceps response (Borgeat 2012)." },
      { movement: "Elbow flexion", muscles: "biceps, brachialis", nerve: "musculocutaneous nerve", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex",
        note: "Also accepted by the trial on the page (ref 3, page text). Sources differ on its value: at the interscalene level a biceps response gave a less complete surgical block than deltoid or triceps (Borgeat 2012)." }
    ], ["ref:3", NEAL, SILV, BORG, ROOTS]),
    c5: rec([
      { movement: "Shoulder abduction", muscles: "deltoid, supraspinatus", nerve: "axillary and suprascapular nerves", roots: "C5, C6", acceptable: true, move: "sabd", sketch: "sabd",
        note: "The tip is on C5 just above its union with C6: the same response as the trunk. A deltoid response is a satisfactory end point at this level (Silverstein 2000)." },
      { movement: "Elbow flexion", muscles: "biceps, brachialis", nerve: "musculocutaneous nerve", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex" }
    ], ["ref:3", SILV, BORG, NEAL, ROOTS]),
    c6: rec([
      { movement: "Elbow flexion", muscles: "biceps, brachialis, brachioradialis", nerve: "musculocutaneous and radial nerves", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex",
        note: "The tip is on C6 just above its union with C5. In the ISNCSCI motor examination (ASIA) the elbow flexors are the key muscle of C5 and the wrist extensors the key muscle of C6; biceps takes fibres from both roots (Gray's). The page's reference 33 names the same standard under its key sensory points." },
      { movement: "Wrist extension", muscles: "extensor carpi radialis longus and brevis", nerve: "radial nerve", roots: "C6, C7", acceptable: true, move: "wristext", sketch: "wristext" }
    ], ["ref:3", "ref:33", ISN, NEAL, ROOTS]),
    ssn: rec([
      { movement: "Slight shoulder abduction and external rotation", muscles: "supraspinatus, infraspinatus", nerve: "suprascapular nerve", roots: "C5, C6", acceptable: false, move: "sabd", sketch: "sabd",
        action: "redirect medially onto the trunk: this is the suprascapular nerve after it has left the trunk, and an injection here is an anterior suprascapular nerve block, which may spare the axillary nerve",
        note: "The movement is the one named for this nerve on nerveblocks.co.uk (shoulder page). No source names this response as one to reject at the superior trunk: the position is the player's teaching, because the block is defined by the trunk, and is marked for Dr Mohanraj's decision. With 1 mL beside the nerve the block was of the nerve alone in 8 of 11 volunteers, but with 5 mL in cadavers dye reached the superior trunk in 9 of 10 (suprascapular.html)." }
    ], [NEAL, ROOTS, { short: "nerveblocks.co.uk, shoulder page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: axillary and suprascapular nerve blocks (reached from nerveblocks.co.uk; dated 2009). Suprascapular nerve: slight external rotation and abduction of the shoulder. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/AXNSSN.htm" }]),
    mt: rec([
      { movement: "Elbow extension", muscles: "triceps", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: false, move: "elbowext", sketch: "elbowext",
        action: "redirect cranially onto the superior trunk: the tip is on C7, below the trunk this block is named for",
        note: "A triceps response means the middle trunk or C7 (Neal 2009). Sources differ on its worth: at the interscalene level a triceps response is accepted for shoulder surgery (Borgeat 2012). For a superior trunk block the trunk itself is the end point, so the player rejects it; marked for Dr Mohanraj's decision." }
    ], [NEAL, BORG, ROOTS]),
    phr: rec([
      { movement: "Diaphragm contraction: a hiccup-like twitch", muscles: "diaphragm", nerve: "phrenic nerve", roots: "C3, C4, C5", acceptable: false, sketch: "dia",
        action: "withdraw to the lateral side of the trunk: the tip is far too medial, on the anterior scalene",
        note: "The phrenic nerve is being stimulated on the anterior scalene (Neal 2009). The block is chosen to spare the diaphragm: injecting here defeats it." }
    ], [NEAL, "ref:27", ROOTS]),
    dsn: rec([
      { movement: "Scapular elevation and retraction", muscles: "levator scapulae, rhomboid major and minor", nerve: "dorsal scapular nerve", roots: "C5 (C4)", acceptable: false, sketch: "scapelev",
        action: "withdraw: a nerve inside the middle scalene, not the plexus; the tip is too deep and posterior. Steer back towards the trunk",
        note: "This nerve was located in or on the middle scalene at the interscalene level, 77% of them by stimulation (ref 23); too posterior (Neal 2009). The movement wording is the player's, inferred from the muscles the nerve supplies (levator scapulae and the rhomboids): the cited abstract names the nerve, not the movement, and no source read names the stimulator response of this nerve. NYSORA's interscalene table reads a 'twitch of the scapula' at this level as serratus anterior, which it attributes to the thoracodorsal nerve; the player keeps the dorsal scapular nerve's own muscles. Awaiting Dr Mohanraj's decision." }
    ], ["ref:23", NEAL, NYS, ROOTS]),
    ltn: rec([
      { movement: "Scapular protraction: the chest wall twitches", muscles: "serratus anterior", nerve: "long thoracic nerve", roots: "C5, C6, C7", acceptable: false, sketch: "scappro",
        action: "withdraw: a nerve inside the middle scalene, not the plexus; the tip is too deep. Steer back towards the trunk",
        note: "Sources differ: the cited study found this nerve by stimulation in 23% of the nerves in the middle scalene (ref 23) but its abstract names neither the muscle nor the movement; a secondary source (NYSORA) names serratus anterior. Kept pending Dr Mohanraj's decision." }
    ], ["ref:23", NYS, ROOTS])
  };
})();
