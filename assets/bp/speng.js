/* NORA² anterior shoulder PENG block: second screen (3D anatomy). Patch onto DATA.speng in blockplayer.js.
   A plane block with no nerve on the scan (noStim), so there are no r3 nerve shapes: the 3D panel shows the region while
   the needle moves and the coverage once the injection is complete. Reference numbers are those on shoulder-peng.html.
   Draft awaiting review. */
(window.NORA_BP = window.NORA_BP || {})["speng"] = {
  refs: { cons: 11, where: 4, press: 44, last: 28 },
  title: "Anterior shoulder PENG block: plane between deltoid and the subscapularis tendon",
  set: { cor: { x: "A bright curved line with a dark shadow beneath, at the cranial, medial end of the view.",
    hit: ["Bone contact: coracoid process", "The tip is on the coracoid process, at the cranial, medial end of the scan. Withdraw and redirect caudally and laterally, over the subscapularis tendon."] } },
  inj: {
    skin: "A skin wheal only. The plane lies beneath deltoid.",
    tri: "The fluid stays within the deltoid layer. Advance through the deep layer of its fascia.", triZ: [],
    z: { del: ["The fluid swells inside deltoid. Advance until the tip is through its deep fascia, on the subscapularis tendon.", 24, 12], ssc: ["The fluid swells inside subscapularis. Withdraw to the plane on its surface.", 20, 12], sst: ["The tendon resists and the injection is tight. Withdraw a millimetre to its surface.", 9, 5] },
    deep: "The fluid spreads beneath subscapularis, over the joint capsule. This is the deep injection of the SHAC version, given after the superficial one. In cadavers, injectate placed here sometimes entered the joint.",
    medial: [116, "The fluid is over the coracoid, at the cranial, medial end of the scan. Redirect caudally and laterally, over the subscapularis tendon."],
    good: { "in": "The fluid opens the plane between deltoid and the subscapularis tendon and spreads along it, lifting deltoid off the tendon." },
    tail: "In a trial of 50 patients, 15 mL of bupivacaine 0.25% placed here was followed by no phrenic nerve palsy, against 24% after interscalene block; palsy was judged clinically."
  },
  sv: { region: "Right shoulder joint", view: { body: "shoulder" }, blockView: { body: "shoulder" },
    level: ["Articular branches, not a nerve trunk", "The injection targets the branches to the front of the capsule: the main trunk of the axillary nerve below and the superior nerve to subscapularis above. There is no nerve on the scan to find or stimulate; the 3D view shows what the block covers once the injection is complete.", 3] },
  cover: {
    nerves: {}, skinTitle: "Skin: not covered by this block",
    dermL: [["SCN", "Skin over the top of the shoulder: supraclavicular nerves, cervical plexus", "no"],
      ["Skin", "Incision and arthroscopic ports: one trial added a superficial cervical plexus block, and in open fixation the patient felt the incision", "no"]],
    groups: [],
    myoTitle: "Motor block: none expected from the articular branches",
    myo: [["AxN", "Shoulder abduction", "Deltoid: no motor block recorded in a series of 75 patients", "no"],
      ["MCN", "Elbow flexion", "Biceps, brachialis: median strength 2 of 5 at 1 hour and 3 of 5 at 4 hours in one trial, against 0 and 1 after interscalene block; the authors thought pain, not motor block, the more likely cause", "part"],
      ["Hand", "Hand and fingers", "Arm paraesthesia in 12% in one trial; a transient median nerve palsy after a related subscapularis plane block", "no"],
      ["PhN", "Diaphragm", "No phrenic palsy in 25 patients (clinical assessment); paralysis in 4.76% on ultrasound with a cervical plexus block added", "no"]],
    myoNote: "No muscle is tinted: the injection is aimed at articular branches, not at motor nerves. Spread to the axillary nerve, the musculocutaneous nerve or the plexus is possible.",
    osteo: [["Anteroinferior capsule: main trunk of the axillary nerve", "yes", 3], ["Anterosuperior capsule: superior nerve to subscapularis", "yes", 3],
      ["Anterior capsule, subacromial bursa and acromioclavicular joint: lateral pectoral nerve, supply variable", "part", 14],
      ["Posterosuperior capsule and subacromial bursa: suprascapular nerve, spread seen only in cadavers", "part", 19],
      ["Proximal humerus for open fixation: not enough on its own", "part", 1]],
    bones: { "right humerus": "part", "right scapula": "part" },
    view: { body: "shoulder" },
    peel: { c: [-150, -60, 1250], r: 520 },
    level: ["The front of the joint only", "The suprascapular nerve supplies the back and top of the joint and the subacromial region. An anterior injection was not designed to reach it.", 3],
    cites: { derm: [5, 1], myo: [2, 7, 4, 25, 5, 16], osteo: [3, 14, 19, 1] },
    note: "Draft awaiting review. The model colours whole bones: a pale bone means only part of it (here the joint capsule) is covered."
  }
};
