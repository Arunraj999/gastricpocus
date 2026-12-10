/* NORA² costoclavicular block: second screen (3D anatomy linked to the needle). Patch onto DATA.costoclavicular in blockplayer.js.
   Reference numbers are those on costoclavicular.html (40 Hadzic 2004, 41 Neal 2018 and 42 Luo 2020 were appended on 6 December 2026).
   Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  var C = function (n) { return '<a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* muscles reached through each cord (BodyParts3D names, right side; anchored where a lower-limb muscle shares the name) */
  var LC = "coracobrachialis|biceps brachii|\\bbrachialis|pronator teres|flexor carpi radialis",
    MC = "flexor carpi ulnaris|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis|pronator quadratus|abductor pollicis brevis|opponens pollicis|adductor pollicis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand",
    PC = "triceps brachii|anconeus|brachioradialis|extensor carpi radialis|supinator|^extensor digitorum$|extensor digiti minimi|abductor pollicis longus|extensor pollicis|extensor indicis",
    AX = "deltoid|teres minor", SS = "supraspinatus|infraspinatus";
  var bones = { "right scapula": "part", "right humerus": "yes", "right radius": "yes", "right ulna": "yes" };
  ["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate"].forEach(function (b) { bones["right " + b] = "yes"; });
  ["first", "second", "third", "fourth", "fifth"].forEach(function (m) { bones["right " + m + " metacarpal bone"] = "yes"; });
  bones["proximal phalanx of right thumb"] = bones["distal phalanx of right thumb"] = "yes";
  ["index finger", "middle finger", "ring finger", "little finger"].forEach(function (f) { ["proximal", "middle", "distal"].forEach(function (p) { bones[p + " phalanx of right " + f] = "yes"; }); });

  (window.NORA_BP = window.NORA_BP || {})["costoclavicular"] = {
    refs: { stim: 26, sens: 27, press: 28, cons: 1, where: 1, dog: 40, last: 41 },
    set: {
      lc: { x: "The most superficial cord, in front of the other two. The first one the needle meets." + C(2) + " In cadavers the needle touched it in six of eight paths and punctured it in three.", c: 6 },
      mc: { x: "Directly behind the lateral cord and medial to the posterior cord. The arrangement was consistent in cadavers." + C(2) + " In one trial half the dose was placed beside it once the fingers flexed at 0.4 mA, and the rest beside the lateral cord.", c: 42 }
    },
    r3: {
      lc: { cap: "Elbow flexion", who: "Lateral cord → musculocutaneous nerve (biceps, brachialis) and the lateral root of the median nerve",
        re: LC, move: "elbowflex", view: { move: 1, zoom: 0.8 },
        mus: ["Biceps brachii", "Brachialis", "Coracobrachialis", "Pronator teres", "Flexor carpi radialis"],
        palsy: "Weak elbow flexion, and weaker pronation and wrist flexion; numb outer forearm." },
      mc: { cap: "Finger flexion", who: "Medial cord → ulnar nerve and the medial root of the median nerve",
        re: MC, move: "fingerflex", view: { move: 1, zoom: 0.8 },
        mus: ["Flexor digitorum profundus", "Flexor digitorum superficialis", "Flexor carpi ulnaris", "Flexor pollicis longus", "Adductor pollicis", "Dorsal interossei", "Abductor digiti minimi"],
        palsy: "Weak grip and weak small muscles of the hand; numb little finger and inner forearm." },
      pc: { cap: "Wrist and finger extension", who: "Posterior cord → radial nerve (and the axillary nerve to deltoid)",
        re: PC + "|" + AX, move: "wristext", view: { move: 1, zoom: 0.8 },
        mus: ["Extensor carpi radialis longus and brevis", "Extensor digitorum", "Extensor pollicis longus", "Brachioradialis", "Triceps brachii", "Deltoid"],
        palsy: "Wrist drop and weak finger, thumb and elbow extension, with weak shoulder abduction; numb back of the arm, forearm and hand on the thumb side." }
    },
    sv: { region: "Right arm", view: { body: "limb" },
      level: ["Cords", "The three cords lie together beside the axillary artery, behind the middle of the clavicle. The suprascapular nerve leaves the plexus above the clavicle, yet in cadavers the injectate still reached it.", 5] },
    cover: {
      derm: { C3: "no", C4: "no", C5: "yes", C6: "yes", C7: "yes", C8: "yes", T1: "yes", T2: "no" },
      dermL: [["C3–4", "Top of the shoulder and clavicle: supraclavicular nerves of the cervical plexus, which need their own block", "no"], ["C5", "Outer upper arm", "yes"],
        ["C6", "Outer forearm and thumb", "yes"], ["C7", "Middle finger", "yes"], ["C8", "Little finger and inner hand", "yes"],
        ["T1", "Inner forearm", "yes"], ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus", "no"]],
      groups: [{ re: LC + "|" + MC + "|" + PC + "|" + AX + "|palmaris longus", k: 5 }, { re: SS, k: 6 }],
      myoTitle: "Motor block by nerve",
      myo: [["MC", "Elbow flexion", "Biceps, brachialis", "yes"], ["R", "Wrist extension", "Extensor carpi radialis longus and brevis", "yes"],
        ["M", "Thumb opposition", "Opponens pollicis", "yes"], ["U", "Finger abduction", "Interossei", "yes"],
        ["AX", "Shoulder abduction", "Deltoid", "yes"], ["SS", "Shoulder external rotation", "Infraspinatus", "part"]],
      myoNote: "The first series tested the median, radial, ulnar and musculocutaneous nerves. Supraspinatus and infraspinatus are shown pale: complete motor block of the suprascapular nerve was seen in 53% at 20 minutes and 87% at 30 minutes, against 66% and 91% after interscalene block.",
      osteo: [["Scapula and shoulder joint", "part", 25], ["Humerus and elbow", "yes", 16], ["Radius and ulna", "yes", 1], ["Bones of the hand", "yes", 1]],
      bones: bones,
      view: { body: "limb" },
      peel: { c: [-120, -50, 1300], r: 820 },
      level: ["One injection or two", "This picture assumes the injectate reaches all three cords. A septum often separates the lateral cord from the other two: after a single central injection all four nerves were blocked in 44.1%, against 91.2% after a septum-based double injection.", 13],
      cites: { derm: [1, 5, 23], myo: [1, 25], osteo: [25, 16, 1] },
      note: "Draft awaiting clinical sign-off (6 December 2026). The 3D second screen for this block, including these dermatome, myotome and osteotome views, follows the sources cited and has not yet been reviewed. The model colours whole bones and whole dermatomes: a pale one means part of it is covered, or it is covered in some patients only."
    }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Patch form (stim-format.md section 4): one stim object whose keys
   are shape ids in DATA.costoclavicular (lc, mc, pc), with the block-level fields beside them; reg() moves the per-nerve records onto the
   shapes. Reference numbers (ref:N) are those on costoclavicular.html: 1 Li 2017, 13 Lee 2022, 25 Luo 2023, 26 Bigeleisen 2009, 27 Perlas 2006.
   No source read describes a stimulator end point at the costoclavicular space (block-check, 7 December 2026): the cord responses below
   are the standard motor supply of each cord, and the evidence on which cord to accept comes from the classical infraclavicular block
   (Bloc 2006, Lecamwasam 2006, Neal 2009), given in full. Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); P.costoclavicular = P.costoclavicular || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var LECAM = { short: "Lecamwasam 2006", cite: "Lecamwasam H, Mayfield J, Rosow L, Chang Y, Carter C, Rosow C. Stimulation of the posterior cord predicts successful infraclavicular block. Anesth Analg 2006; 102: 1564-8.", url: "https://doi.org/10.1213/01.ane.0000205750.58424.b2" };
  var BLOC06 = { short: "Bloc 2006", cite: "Bloc S, Garnier T, Komly B, Leclerc P, Mercadal L, Morel B, Dhonneur G. Single-stimulation, low-volume infraclavicular plexus block: influence of the evoked distal motor response on success rate. Reg Anesth Pain Med 2006; 31: 433-7.", url: "https://doi.org/10.1016/j.rapm.2006.04.009" };
  var NB = { short: "nerveblocks.co.uk (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: interscalene block (nerveblocks.co.uk redirects to this page; dated 2009). Start at 1 mA, 2 Hz; accept a threshold of 0.3 to 0.5 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/interscalene%20block.htm" };
  var NYS = { short: "NYSORA infraclavicular page (secondary source)", cite: "NYSORA. Infraclavicular brachial plexus block: landmarks and nerve stimulator technique. Start 1.5 mA, accept a distal response below 0.5 mA, distal responses preferred, a musculocutaneous response an unreliable sign of the lateral cord; its table of branches lists 'contraction of pectoralis' as the response of the lateral and medial pectoral nerves and the page gives no guidance on a pectoralis twitch (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/infraclavicular/infraclavicular-brachial-plexus-block/" };
  var NYSI = { short: "NYSORA interscalene page (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique. Its troubleshooting table reads a pectoralis muscle twitch as brachial plexus stimulation, 'accept and inject local anesthetic', written for that block, where the needle does not pass through the muscle (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No study has measured stimulation thresholds at the cords; the 0.2 mA warning was measured at the trunks (ref 26).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.costoclavicular.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "No source read describes a stimulator end point at the costoclavicular space; one trial on the page used a stimulating needle without describing stimulation (ref 25). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz (start currents in the sources range from 0.5 to 1 mA: nerveblocks.co.uk, Neal 2009). What is known comes from the classical infraclavicular block: a posterior cord (radial-type) response predicted success, failure 5.8% against 28.3% after the lateral cord and 15.4% after the medial cord, and stimulating more than one cord also predicted success (Lecamwasam 2006); success 90% after a radial-type, 74% after a median-type and 68% after an ulnar-type response (Bloc 2006). The three cords lie together here, lateral to the artery (ref 1), but a septum often separates the lateral cord from the other two: after one central injection all four nerves were blocked in 44.1%, against 91.2% with a septum-based double injection (ref 13).",
    sources: ["ref:1", "ref:13", "ref:25", "ref:26", LECAM, BLOC06, NEAL, NB, NYS, NYSI],
    other: [
      { movement: "Local twitch of the pectoral muscles", muscles: "pectoralis major, pectoralis minor, subclavius", nerve: "the muscle itself as the needle passes through it, or the lateral and medial pectoral nerves from the cords (subclavius: the nerve to subclavius, from the superior trunk)", roots: "C5 to T1 (pectoral nerves); C5, C6 (nerve to subclavius)", acceptable: false, action: "advance: the tip is most likely still in the chest wall muscles, short of the costoclavicular space (the drawing's own reading, see the note)", note: "No source read gives an action for a pectoral twitch at this block. NYSORA's infraclavicular page lists contraction of pectoralis as the response of the lateral and medial pectoral nerves and says nothing about what to do with it; its interscalene table accepts a pectoralis twitch as a plexus response, for that block, where the needle does not pass through the muscle. Neither is written for the costoclavicular space. The action here is the drawing's own reading: on this path the needle crosses pectoralis major and minor before the space, so a local twitch of the muscle it is passing through is read as not yet at the cords. Awaiting Dr Mohanraj's decision. " + ROOTS + "." }
    ],
    lc: rec([
      { movement: "Elbow flexion", muscles: "biceps, brachialis, coracobrachialis", nerve: "musculocutaneous nerve, from the lateral cord", roots: "C5, C6, C7", acceptable: true, move: "elbowflex", sketch: "elbowflex",
        note: "Sources differ, and none is written for this space. In the costoclavicular space the three cords lie side by side and the musculocutaneous nerve has not yet left (ref 1), so a lateral cord response places the tip in the cluster; but a septum may keep the injection from the other two cords (ref 13), and at the classical infraclavicular site a lateral cord response went with 28.3% failure (Lecamwasam 2006) and an elbow flexion response is not accepted in place of a distal one (Neal 2009). Prefer the posterior cord, or inject between the cords or on both sides of the septum (ref 13). Marked for Dr Mohanraj's decision." },
      { movement: "Forearm pronation and wrist flexion", muscles: "pronator teres, flexor carpi radialis", nerve: "lateral root of the median nerve", roots: "C6, C7", acceptable: true, move: "pro", sketch: "wristflex" }
    ], ["ref:1", "ref:13", LECAM, NEAL, BLOC06, ROOTS]),
    mc: rec([
      { movement: "Finger flexion, with the ring and little fingers curling and the thumb drawing in", muscles: "flexor digitorum profundus (ulnar half), flexor carpi ulnaris, adductor pollicis, the small muscles of the hand", nerve: "ulnar nerve and the medial root of the median nerve", roots: "C8, T1", acceptable: true, move: "fingerflex", sketch: "fingerflex",
        note: "A distal response in the hand. At the classical infraclavicular site success was 68% after an ulnar-type and 74% after a median-type response, against 90% after a radial-type (Bloc 2006); failure 15.4% after the medial cord against 5.8% after the posterior (Lecamwasam 2006). Not written for this space." }
    ], [BLOC06, LECAM, NEAL, ROOTS]),
    pc: rec([
      { movement: "Wrist and finger extension: a radial-type response", muscles: "extensor carpi radialis longus and brevis, extensor digitorum", nerve: "radial nerve, from the posterior cord", roots: "C6, C7, C8", acceptable: true, move: "wristext", sketch: "wristext",
        note: "The response to prefer: at the classical infraclavicular site a posterior cord response predicted success (failure 5.8%, Lecamwasam 2006; success 90%, Bloc 2006). Not written for this space." },
      { movement: "Shoulder abduction and elbow extension", muscles: "deltoid, triceps", nerve: "axillary and radial nerves, from the posterior cord", roots: "C5, C6 (deltoid); C6, C7, C8 (triceps)", acceptable: true, move: "elbowext", sketch: "elbowext" }
    ], [LECAM, BLOC06, NEAL, ROOTS])
  };
})();
