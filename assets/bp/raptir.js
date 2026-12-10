/* NORA² retroclavicular (RAPTIR) block: second screen (3D anatomy linked to the needle). Patch onto DATA.raptir in blockplayer.js.
   Reference numbers are those on retroclavicular.html (28 Hadzic 2004, 29 Neal 2018 and 30 Lecamwasam 2006 were appended on 6 December 2026).
   Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  /* muscles reached through each cord (BodyParts3D names, right side; anchored where a lower-limb muscle shares the name) */
  var LC = "coracobrachialis|biceps brachii|\\bbrachialis|pronator teres|flexor carpi radialis",
    MC = "flexor carpi ulnaris|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis|pronator quadratus|abductor pollicis brevis|opponens pollicis|adductor pollicis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand",
    PC = "triceps brachii|anconeus|brachioradialis|extensor carpi radialis|supinator|^extensor digitorum$|extensor digiti minimi|abductor pollicis longus|extensor pollicis|extensor indicis",
    AX = "deltoid|teres minor", SS = "supraspinatus|infraspinatus";
  var bones = { "right scapula": "part", "right humerus": "part", "right radius": "yes", "right ulna": "yes" };
  ["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate"].forEach(function (b) { bones["right " + b] = "yes"; });
  ["first", "second", "third", "fourth", "fifth"].forEach(function (m) { bones["right " + m + " metacarpal bone"] = "yes"; });
  bones["proximal phalanx of right thumb"] = bones["distal phalanx of right thumb"] = "yes";
  ["index finger", "middle finger", "ring finger", "little finger"].forEach(function (f) { ["proximal", "middle", "distal"].forEach(function (p) { bones[p + " phalanx of right " + f] = "yes"; }); });

  (window.NORA_BP = window.NORA_BP || {})["raptir"] = {
    refs: { stim: 24, sens: 25, press: 26, cons: 8, where: 1, dog: 28, last: 29 },
    set: {
      pc: { x: "Usually behind the artery. This approach brings the needle straight to it. In 369 infraclavicular blocks placed with a nerve stimulator, injecting where the posterior cord answered was followed by failure in 5.8%, against 28.3% for the lateral cord and 15.4% for the medial cord.", c: 30 }
    },
    r3: {
      lc: { cap: "Elbow flexion", who: "Lateral cord → musculocutaneous nerve (biceps, brachialis) and the lateral root of the median nerve",
        re: LC, move: "elbowflex", view: { move: 1, zoom: 0.8 },
        mus: ["Biceps brachii", "Brachialis", "Coracobrachialis", "Pronator teres", "Flexor carpi radialis"],
        palsy: "Weak elbow flexion, and weaker pronation and wrist flexion; numb outer forearm." },
      pc: { cap: "Wrist and finger extension", who: "Posterior cord → radial nerve (and the axillary nerve to deltoid)",
        re: PC + "|" + AX, move: "wristext", view: { move: 1, zoom: 0.8 },
        mus: ["Extensor carpi radialis longus and brevis", "Extensor digitorum", "Extensor pollicis longus", "Brachioradialis", "Triceps brachii", "Deltoid"],
        palsy: "Wrist drop and weak finger, thumb and elbow extension, with weak shoulder abduction; numb back of the arm, forearm and hand on the thumb side." },
      mc: { cap: "Finger flexion", who: "Medial cord → ulnar nerve and the medial root of the median nerve",
        re: MC, move: "fingerflex", view: { move: 1, zoom: 0.8 },
        mus: ["Flexor digitorum profundus", "Flexor digitorum superficialis", "Flexor carpi ulnaris", "Flexor pollicis longus", "Adductor pollicis", "Dorsal interossei", "Abductor digiti minimi"],
        palsy: "Weak grip and weak small muscles of the hand; numb little finger and inner forearm." }
    },
    sv: { region: "Right arm", view: { body: "limb" },
      level: ["Cords", "The three cords around the axillary artery, beneath pectoralis minor. The axillary and suprascapular nerves were reached later, and less consistently, than after a supraclavicular block.", 8] },
    cover: {
      derm: { C3: "no", C4: "no", C5: "part", C6: "yes", C7: "yes", C8: "yes", T1: "yes", T2: "no" },
      dermL: [["C3–4", "Top of the shoulder: supraclavicular nerves of the cervical plexus", "no"], ["C5", "Outer upper arm: axillary nerve, blocked less consistently", "part"],
        ["C6", "Outer forearm and thumb", "yes"], ["C7", "Middle finger", "yes"], ["C8", "Little finger and inner hand", "yes"],
        ["T1", "Inner forearm", "yes"], ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus", "no"]],
      groups: [{ re: LC + "|" + MC + "|" + PC + "|palmaris longus", k: 5 }, { re: AX + "|" + SS, k: 6 }],
      myoTitle: "Motor block by nerve",
      myo: [["MC", "Elbow flexion", "Biceps, brachialis", "yes"], ["R", "Wrist extension", "Extensor carpi radialis longus and brevis", "yes"],
        ["M", "Thumb opposition", "Opponens pollicis", "yes"], ["U", "Finger abduction", "Interossei", "yes"],
        ["AX", "Shoulder abduction", "Deltoid", "part"], ["SS", "Shoulder external rotation", "Infraspinatus", "part"]],
      myoNote: "These are the motor tests used in the trial against supraclavicular block. Block of the median, ulnar, radial and musculocutaneous nerves did not differ; the axillary and suprascapular nerves were blocked later and less completely after the retroclavicular block, so deltoid and the rotator cuff are shown pale.",
      osteo: [["Scapula and shoulder joint", "part", 8], ["Humerus, upper end", "part", 8], ["Humerus, lower end and elbow", "yes", 6],
        ["Radius and ulna", "yes", 7], ["Bones of the hand", "yes", 1]],
      bones: bones,
      view: { body: "limb" },
      peel: { c: [-120, -50, 1300], r: 820 },
      level: ["Not a shoulder block", "Expect the result of an infraclavicular block at the elbow, forearm and hand. In the trial against supraclavicular block, three patients needed infiltration by the surgeon in the upper arm, and both groups had a separate injection for the inner upper arm.", 8],
      cites: { derm: [1, 8], myo: [8], osteo: [8, 6, 7, 1] },
      note: "Draft awaiting clinical sign-off (6 December 2026). The 3D second screen for this block, including these dermatome, myotome and osteotome views, follows the sources cited and has not yet been reviewed. The model colours whole bones and whole dermatomes: a pale one means part of it is covered, or it is covered in some patients only."
    }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Patch form (stim-format.md section 4): one stim object whose keys
   are shape ids in DATA.raptir (lc, pc, mc), with the block-level fields beside them; reg() moves the per-nerve records onto the shapes.
   Reference numbers (ref:N) are those on retroclavicular.html: 8 Georgiadis 2021, 24 Bigeleisen 2009, 25 Perlas 2006, 30 Lecamwasam 2006.
   No source read describes a stimulator end point for the retroclavicular approach (block-check, 7 December 2026); the trial read in full
   used ultrasound only (ref 8). The cord responses are the standard motor supply of each cord, and the evidence on which cord to accept comes
   from the classical infraclavicular block (ref 30; Bloc 2006; Neal 2009). Thresholds are a teaching model. Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); P.raptir = P.raptir || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var BLOC06 = { short: "Bloc 2006", cite: "Bloc S, Garnier T, Komly B, Leclerc P, Mercadal L, Morel B, Dhonneur G. Single-stimulation, low-volume infraclavicular plexus block: influence of the evoked distal motor response on success rate. Reg Anesth Pain Med 2006; 31: 433-7.", url: "https://doi.org/10.1016/j.rapm.2006.04.009" };
  var BLOC05 = { short: "Bloc 2005", cite: "Bloc S, Garnier T, Komly B, et al. Efficiency of secondary posterior trunk single stimulation, low volume infraclavicular plexus block for upper limb surgery [in French]. Ann Fr Anesth Reanim 2005; 24: 1329-33.", url: "https://doi.org/10.1016/j.annfar.2005.06.015" };
  var NB = { short: "nerveblocks.co.uk (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: interscalene block (nerveblocks.co.uk redirects to this page; dated 2009). Start at 1 mA, 2 Hz; accept a threshold of 0.3 to 0.5 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/interscalene%20block.htm" };
  var NYS = { short: "NYSORA infraclavicular page (secondary source)", cite: "NYSORA. Infraclavicular brachial plexus block: landmarks and nerve stimulator technique. Start 1.5 mA, accept a distal response below 0.5 mA, distal responses preferred, a musculocutaneous response an unreliable sign of the lateral cord; its table of branches lists 'contraction of pectoralis' as the response of the lateral and medial pectoral nerves and the page gives no guidance on a pectoralis twitch (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/infraclavicular/infraclavicular-brachial-plexus-block/" };
  var NYSI = { short: "NYSORA interscalene page (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique. Its troubleshooting table reads a pectoralis muscle twitch as brachial plexus stimulation, 'accept and inject local anesthetic', written for that block, where the needle does not pass through the muscle (re-read 10 December 2026). Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No study has measured stimulation thresholds at the cords; the 0.2 mA warning was measured at the trunks (ref 24).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.raptir.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "No source read describes a stimulator end point for the retroclavicular approach; the trial read in full was ultrasound only (ref 8). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz (start currents in the sources range from 0.5 to 1 mA: nerveblocks.co.uk, Neal 2009). The cords reached are those of the classical infraclavicular block, so its evidence is used: a posterior cord response predicted success, failure 5.8% against 28.3% after the lateral cord and 15.4% after the medial cord; stimulating more than one cord also predicted success (ref 30). Injection after a radial-type response at 0.3 to 0.6 mA succeeded in 92% (Bloc 2005); success 90% after a radial-type, 74% median-type and 68% ulnar-type response (Bloc 2006). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 24).",
    sources: ["ref:8", "ref:24", "ref:30", BLOC06, BLOC05, NEAL, NB, NYS, NYSI],
    other: [
      { movement: "Local twitch of the pectoral muscles", muscles: "pectoralis major, pectoralis minor", nerve: "the muscle itself, or the lateral and medial pectoral nerves from the cords", roots: "C5 to T1 (pectoral nerves)", acceptable: false, action: "the needle has most likely drifted below the clavicle into the chest wall muscles: withdraw and realign it under the clavicle, towards the cords (the drawing's own reading, see the note)", note: "No source read gives an action for a pectoral twitch at this block. NYSORA's infraclavicular page lists contraction of pectoralis as the response of the lateral and medial pectoral nerves and says nothing about what to do with it; its interscalene table accepts a pectoralis twitch as a plexus response, for that block, where the needle does not pass through the muscle. Neither is written for the retroclavicular approach. The action here is the drawing's own reading: on the retroclavicular path the needle passes behind the clavicle, not through pectoralis, so a pectoral twitch is read as a needle that has drifted below the bone. Awaiting Dr Mohanraj's decision. " + ROOTS + "." }
    ],
    lc: rec([
      { movement: "Elbow flexion", muscles: "biceps, brachialis, coracobrachialis", nerve: "musculocutaneous nerve, from the lateral cord", roots: "C5, C6, C7", acceptable: false, move: "elbowflex", sketch: "elbowflex",
        action: "redirect towards the posterior cord, behind the artery, and seek wrist and finger extension before injecting",
        note: "Sources differ. A lateral cord response went with 28.3% failure against 5.8% after the posterior cord (ref 30), and an elbow flexion response is not accepted in place of a distal one (Neal 2009). The scene draws this cord as part of the target because the injection should reach all three cords: a lateral cord twitch places the tip in the right space but is not the end point to inject on. Marked for Dr Mohanraj's decision." },
      { movement: "Forearm pronation and wrist flexion: a median-type response", muscles: "pronator teres, flexor carpi radialis", nerve: "lateral root of the median nerve", roots: "C6, C7", acceptable: true, move: "pro", sketch: "wristflex",
        note: "A distal response: success 74% against 90% after a radial-type response (Bloc 2006)." }
    ], ["ref:30", NEAL, BLOC06, ROOTS]),
    pc: rec([
      { movement: "Wrist and finger extension: a radial-type response", muscles: "extensor carpi radialis longus and brevis, extensor digitorum", nerve: "radial nerve, from the posterior cord", roots: "C6, C7, C8", acceptable: true, move: "wristext", sketch: "wristext",
        note: "The response to prefer: a posterior cord response predicted success (ref 30); success 90% (Bloc 2006), 92% at 0.3 to 0.6 mA (Bloc 2005)." },
      { movement: "Shoulder abduction and elbow extension", muscles: "deltoid, triceps", nerve: "axillary and radial nerves, from the posterior cord", roots: "C5, C6 (deltoid); C6, C7, C8 (triceps)", acceptable: true, move: "elbowext", sketch: "elbowext" }
    ], ["ref:30", BLOC06, BLOC05, NEAL, ROOTS]),
    mc: rec([
      { movement: "Finger flexion, with the ring and little fingers curling and the thumb drawing in", muscles: "flexor digitorum profundus (ulnar half), flexor carpi ulnaris, adductor pollicis, the small muscles of the hand", nerve: "ulnar nerve and the medial root of the median nerve", roots: "C8, T1", acceptable: true, move: "fingerflex", sketch: "fingerflex",
        note: "A distal response in the hand, with lower success than a radial-type one: 68% after an ulnar-type and 74% after a median-type response against 90% (Bloc 2006); failure 15.4% after the medial cord against 5.8% after the posterior (ref 30). If this is the response at the right depth, consider a second injection behind the artery." }
    ], ["ref:30", BLOC06, NEAL, ROOTS])
  };
})();
