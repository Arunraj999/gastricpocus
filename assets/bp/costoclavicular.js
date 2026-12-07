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
