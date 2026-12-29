/* NORA² superior trunk block: second screen (3D anatomy linked to the needle). Patch onto DATA.superiortrunk in blockplayer.js.
   Reference numbers are those on superior-trunk.html. */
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
    note: "Draft awaiting review. The model colours whole bones: a pale bone means part of it is covered."
  }
};

/* Nerve stimulator records, keyed by shape id. Reference numbers are those on the page; other papers are given in full. Current thresholds are a teaching model, not measured values. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); P.superiortrunk = P.superiortrunk || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var SILV = { short: "Silverstein 2000", cite: "Silverstein WB, Saiyed MU, Brown AR. Interscalene block with a nerve stimulator: a deltoid motor response is a satisfactory endpoint for successful block. Reg Anesth Pain Med 2000; 25: 356-9.", url: "https://doi.org/10.1053/rapm.2000.7597" };
  var BORG = { short: "Borgeat 2012", cite: "Borgeat A, Ekatodramis G, Guzzella S, Ruland P, Votta-Velis G, Aguirre J. Deltoid, triceps, or both responses improve the success rate of the interscalene catheter surgical block compared with the biceps response. Br J Anaesth 2012; 109: 975-80.", url: "https://doi.org/10.1093/bja/aes296" };
  var FRANCO = { short: "Franco 2004", cite: "Franco CD, Domashevich V, Voronov G, Rafizad AB, Jelev TJ. The supraclavicular block with a nerve stimulator: to decrease or not to decrease, that is the question. Anesth Analg 2004; 98: 1167-71.", url: "https://doi.org/10.1213/01.ANE.0000105868.84160.09" };
  var KAPRAL = { short: "Kapral 2008", cite: "Kapral S, Greher M, Huber G, et al. Ultrasonographic guidance improves the success rate of interscalene brachial plexus blockade. Reg Anesth Pain Med 2008; 33: 253-8.", url: "https://doi.org/10.1016/j.rapm.2007.10.011" };
  var ASRAN = { short: "Khurana 2020 (ASRA News)", cite: "Khurana J, Ip VHY, Sondekoppam Vijayashankar R, Tsui B. Nerve stimulator in regional anesthesia: is it out of vogue? ASRA News, 1 November 2020.", url: "https://asra.com/guidelines-articles/how-i-do-it/asra-news/2020/11/01/nerve-stimulator-in-regional-anesthesia-is-it-out-of-vogue" };
var MIL = { short: "Buckenmaier 2008", cite: "Buckenmaier C, Bleckner L. Military Advanced Regional Anesthesia and Analgesia Handbook. Washington, DC: Borden Institute; 2008. Chapter 7, interscalene block.", url: "https://dvcipm.usuhs.edu/sites/default/files/2025-04/chapt7.pdf" };
var CHEC = { short: "Checcucci 2008", cite: "Checcucci G, Allegra A, Bigazzi P, Gianesello L, Ceruso M, Gritti G. A new technique for regional anesthesia for arthroscopic shoulder surgery based on a suprascapular nerve block and an axillary nerve block: an evaluation of the first results. Arthroscopy 2008; 24: 689-96.", url: "https://doi.org/10.1016/j.arthro.2008.01.019" };
    var ISN = { short: "ISNCSCI key muscles (ASIA)", cite: "American Spinal Injury Association. International Standards for Neurological Classification of Spinal Cord Injury (ISNCSCI) worksheet, key muscles: C5 elbow flexors, C6 wrist extensors, C7 elbow extensors, C8 finger flexors (distal phalanx of the middle finger), T1 small finger abductors. The same standard as the page's ASIA reference, which is listed under its key sensory points.", url: "https://asia-spinalinjury.org/international-standards-neurological-classification-sci-isncsci-worksheet/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance; no source gives a measured current for this response at the superior trunk.";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.superiortrunk.stim = {
    start_mA: 1.0, pulse_ms: 0.1, frequency_Hz: 2,
    note: "None of this page's sources sets a current for this block: the one trial that added a stimulator used the same sequence as for its interscalene blocks and looked for a biceps or deltoid twitch (ref 3). Start current: sources differ. 1 to 1.5 mA (Khurana 2020); 0.9 mA (Franco 2004); 0.5 mA throughout at 0.1 ms and 2 Hz in an interscalene trial (Kapral 2008). The virtual stimulator starts at 1.0 mA, 0.1 ms, 2 Hz, and is turned down to 0.5 mA. Accept a twitch still present at 0.5 mA or less (Khurana 2020; Franco 2004) or at 0.5 to 0.8 mA (Neal 2009): the figures differ and the kind of twitch matters more than the current (Franco 2004). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 24). No twitch does not prove distance (ref 25).",
    sources: ["ref:3", "ref:24", "ref:25", ASRAN, FRANCO, KAPRAL, NEAL, MIL],
    other: [
  { movement: "Shoulder shrug: scapular elevation", muscles: "trapezius", nerve: "accessory nerve (cranial nerve XI)", roots: "XI, with C3 and C4", acceptable: false,
    action: "withdraw and redirect forwards, towards the superior trunk: the tip is behind the plexus",
    note: "Described for the interscalene block, just above this level. A trapezius twitch means that the needle tip is too far back (Buckenmaier 2008). The accessory nerve is not part of the brachial plexus." },
  { movement: "Local twitch of a neck muscle", muscles: "sternocleidomastoid, omohyoid or a scalene muscle", nerve: "the muscle itself is stimulated; sternocleidomastoid also through the accessory nerve (cranial nerve XI)", roots: "", acceptable: false,
    action: "do not inject: the tip is in or against the muscle, not beside the plexus. Find the tip on ultrasound and redirect towards the superior trunk",
    note: "The twitch stays in the neck. A plexus response moves the shoulder, arm, forearm or hand." }
 ],
    st: rec([
      { movement: "Shoulder abduction", muscles: "deltoid, supraspinatus", nerve: "axillary and suprascapular nerves", roots: "C5, C6 (C4)", acceptable: true, move: "sabd", sketch: "sabd",
        note: "A deltoid response is the one named for the superior trunk (Neal 2009) and the trial on the page looked for a deltoid or biceps twitch (ref 3). At the interscalene level a deltoid response is a satisfactory end point (Silverstein 2000) and deltoid or triceps responses gave a better surgical block than a biceps response (Borgeat 2012)." },
      { movement: "Elbow flexion", muscles: "biceps, brachialis", nerve: "musculocutaneous nerve", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex",
        note: "Also accepted by the trial on the page (ref 3). Sources differ on its value: at the interscalene level a biceps response gave a less complete surgical block than deltoid or triceps (Borgeat 2012)." }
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
        note: "Contraction of supraspinatus or infraspinatus is the response sought for a suprascapular nerve block (Checcucci 2008). The superior trunk block is defined by the trunk, so this response alone means the tip has moved onto the nerve beside it. With 1 mL beside the nerve the block was of the nerve alone in 8 of 11 volunteers, but with 5 mL in cadavers dye reached the superior trunk in 9 of 10 (see the suprascapular nerve block page)." }
    ], [NEAL, ROOTS, CHEC]),
    mt: rec([
      { movement: "Elbow extension", muscles: "triceps", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: false, move: "elbowext", sketch: "elbowext",
        action: "redirect cranially onto the superior trunk: the tip is on C7, below the trunk this block is named for",
        note: "A triceps response means the middle trunk or C7 (Neal 2009). Sources differ on its worth: at the interscalene level a triceps response is accepted for shoulder surgery (Borgeat 2012). For a superior trunk block the trunk itself is the end point." }
    ], [NEAL, BORG, ROOTS]),
    phr: rec([
      { movement: "Diaphragm contraction: a hiccup-like twitch", muscles: "diaphragm", nerve: "phrenic nerve", roots: "C3, C4, C5", acceptable: false, sketch: "dia",
        action: "withdraw to the lateral side of the trunk: the tip is far too medial, on the anterior scalene",
        note: "The phrenic nerve is being stimulated on the anterior scalene (Neal 2009). The block is chosen to spare the diaphragm: injecting here defeats it." }
    ], [NEAL, "ref:27", ROOTS]),
    dsn: rec([
      { movement: "Scapular elevation and retraction", muscles: "levator scapulae, rhomboid major and minor", nerve: "dorsal scapular nerve", roots: "C5 (C4)", acceptable: false, sketch: "scapelev",
        action: "withdraw: a nerve inside the middle scalene, not the plexus; the tip is too deep and posterior. Steer back towards the trunk",
        note: "Found by stimulation in 77% of the nerves seen in or on the middle scalene (ref 23). Stimulating this nerve moves the rhomboids and levator scapulae, and means the needle is too posterior (Neal 2009)." }
    ], ["ref:23", NEAL, ROOTS]),
    ltn: rec([
      { movement: "Scapular protraction: the chest wall twitches", muscles: "serratus anterior", nerve: "long thoracic nerve", roots: "C5, C6, C7", acceptable: false, sketch: "scappro",
        action: "withdraw: a nerve inside the middle scalene, not the plexus; the tip is too deep. Steer back towards the trunk",
        note: "Found by stimulation in 23% of the nerves seen in or on the middle scalene (ref 23). The movement shown follows from the muscle this nerve supplies, serratus anterior." }
    ], ["ref:23", ROOTS])
  };
})();
