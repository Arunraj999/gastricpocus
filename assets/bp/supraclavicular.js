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
