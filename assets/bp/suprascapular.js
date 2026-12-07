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
