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
