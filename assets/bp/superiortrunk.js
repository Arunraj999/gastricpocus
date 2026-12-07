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
    ltn: { cap: "Protraction of the scapula", who: "Long thoracic nerve → serratus anterior", re: "serratus anterior", scap: { t: [-12, -16, 4], ry: 12 }, view: { hv: [-0.85, 0.25, -0.55, 3.8] },
      mus: ["Serratus anterior"], post: { scap: { t: [2, 8, 0], rz: 14, piv: "g" } },
      palsy: "Weak serratus anterior: the medial border of the scapula lifts off the chest wall (medial winging), most obvious when pushing against a wall." }
  },
  sv: { region: "Right shoulder and arm", view: { body: "shoulder" },
    level: ["Why the trunk", "C5 and C6 have joined and the suprascapular nerve has not yet left, so one injection reaches the nerves that carry most of the supply to the shoulder joint.", 1] },
  cover: {
    derm: { C3: "no", C4: "no", C5: "yes", C6: "yes", C7: "part" },
    dermL: [["C3–4", "Top of the shoulder and clavicle: supraclavicular nerves, which need their own injection", "no"], ["C5", "Outer upper arm", "yes"], ["C6", "Outer forearm and thumb", "yes"],
      ["C7", "Middle finger", "part"], ["C8", "Little finger and inner hand", "no"], ["T1", "Inner forearm and elbow", "no"], ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus", "no"]],
    myo: [["C5", "Elbow flexion", "Biceps, brachialis", "yes"], ["C6", "Wrist extension", "Extensor carpi radialis longus and brevis", "yes"], ["C7", "Elbow extension", "Triceps", "part"],
      ["C8", "Finger flexion", "Flexor digitorum profundus to the middle finger", "no"], ["T1", "Little finger abduction", "Abductor digiti minimi", "no"]],
    myoNote: "Key muscles of the international examination standard. One trial tested this block by shoulder abduction (axillary nerve) and external rotation (suprascapular nerve). The hand is not untouched at first: grip strength in recovery fell by 80.8% after 15 mL of ropivacaine 0.5%.",
    osteo: [["Scapula and shoulder joint", "yes", 21], ["Humerus, proximal and shaft", "yes", 15], ["Clavicle: its supply is disputed", "part", 37], ["Radius, ulna and hand", "no", 1]],
    bones: { "right scapula": "yes", "right humerus": "yes", "right clavicle": "part" },
    view: { body: "limb" },
    peel: { c: [-150, -60, 1250], r: 760 },
    level: ["Why this level", "The trunk is blocked where C5 and C6 have joined and the suprascapular nerve has not yet left, so the nerve to the back of the shoulder joint is included. The supraclavicular nerves are not: the skin over the top of the shoulder needs its own injection.", 1],
    cites: { derm: [1, 29], myo: [33, 7, 8], osteo: [21, 15, 37] },
    note: "Draft awaiting clinical sign-off (6 December 2026). The 3D second screen for this block, including these dermatome, myotome and osteotome views, follows the sources cited and has not yet been reviewed. The model colours whole bones: a pale bone means part of it is covered."
  }
};
