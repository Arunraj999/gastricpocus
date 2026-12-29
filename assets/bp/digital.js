/* NORA² digital nerve blocks of the finger: three techniques, each its own block id, linked by alts ("Technique").
   digital_web          traditional dorsal (web space) technique, one injection each side of the base of the finger
   digital_transthecal  single palmar injection into the flexor tendon sheath
   digital_sc           single palmar subcutaneous injection over the sheath
   New block ids: each entry is registered whole by reg() in blockplayer.js. Reference numbers are those on digital-block.html.
   Draft awaiting review.

   Field of view, mm = 0.055 mm per pixel: 35 mm wide and 19 mm deep.
   The brief suggested 0.03–0.04 mm per pixel. At that scale the frame is only 10–14 mm deep. A cross-section of the base of
   a finger in this schematic is about 19 mm from the dorsal to the palmar skin, and the teaching point of these blocks is the
   relation between the palmar nerves (palmar third of the finger) and the dorsal nerves (dorsal skin). Both have to be in one
   frame, so the smallest scale that holds the whole depth was used. Dimensions are schematic: no published dimension of the
   finger at this level was used, and the drawing is not to scale for any one patient.

   Section: base of a right middle finger, at the level of the web, where the traditional block is given. On either side of the
   finger the field runs into the web and the base of the neighbouring finger, which is why the tissue is continuous across
   the frame. Two orientations are used:
   - digital_web: dorsum at the top, viewed from the fingertip, so the right of the image is the radial side;
   - digital_transthecal and digital_sc: palm at the top, viewed from the fingertip, so the right of the image is the ulnar side.
   Digital blocks are landmark techniques. The player shows the section the needle passes through; it is drawn in the same
   two views (ultrasound-style and anatomy) as the other blocks. It is an original schematic, not an ultrasound image. */
(function () {
  var BP = window.NORA_BP = window.NORA_BP || {};
  var ALTS = [["digital_web", "Traditional (dorsal)"], ["digital_sc", "Single subcutaneous (palmar)"], ["digital_transthecal", "Transthecal"]];
  var NOTE = "Draft awaiting review. The 3D skin is mapped by whole nerve, so the finger is not coloured: read the list.";
  var REFS = { press: 30, dog: 31, last: 32 };
  var PRESS = "No study has measured injection pressure at a digital nerve. The nearest evidence is from brachial plexus roots: in patients, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No study has measured injection pressure at a digital nerve. At brachial plexus roots in patients, needle contact raised opening injection pressure to 15 psi or more in 35 of 36 injections; 1 mm away it was usually below 15 psi. Withdraw slightly before injecting.";
  var STIM = "Digital blocks are landmark techniques and a nerve stimulator is not used: the digital nerves are sensory, so there is no twitch to seek.";
  var DOP = "Ultrasound is not needed for these blocks. If it is used, the digital arteries lie beside the palmar nerves: colour Doppler shows them.";
  var RECLAB = { strong: ["Named in the technique", "technique"], weak: ["Worth knowing", "worth knowing"] };
  var CONS = "No consensus list of structures exists for digital blocks. These are the structures named in the technique descriptions and anatomical studies on this page.";
  var SENS = "No motor response: a sensory nerve";
  function palm(side, cx, cy) {   /* proper palmar digital nerve */
    return { id: "pdn" + side[0], t: "nerve", n: side + " proper palmar digital nerve", l: "PDN", k: "circle", cx: cx, cy: cy, r: 18, lx: cx, ly: cy + 4, bright: 1,
      m: "The palmar skin and pulp of the " + side.toLowerCase() + " half of the finger, and the skin over the back of its distal part",
      s: "No twitch: a sensory nerve", c: 16,
      x: "The main sensory nerve of this half of the finger, beside the flexor tendon sheath on its palmar side. The back of the distal finger, including the nail bed, also receives its branches; dorsal nerves reached the nail bed area in 46% of digits dissected.",
      r3: { cap: SENS, who: side + " proper palmar digital nerve → skin of the finger", re: "^nomuscle$", view: { body: "hand" }, mus: [],
        palsy: "numbness of the palmar surface and tip of the " + side.toLowerCase() + " half of the finger." } };
  }
  function dors(side, cx, cy) {   /* dorsal digital nerve */
    return { id: "ddn" + side[0], t: "nerve", n: side + " dorsal digital nerve", l: "DDN", k: "circle", cx: cx, cy: cy, r: 8, lx: cx, ly: cy - 12, bright: 1,
      m: "The skin over the back of the finger near its base, on the " + side.toLowerCase() + " side",
      s: "No twitch: a sensory nerve", c: 16,
      x: "Small dorsal nerve in the subcutaneous tissue at the back of the finger. The back of the proximal phalanx is supplied by dorsal branches; the dorsal branch of the proper digital nerve arose at or proximal to the A1 pulley zone in 62% of the long digits dissected.",
      r3: { cap: SENS, who: side + " dorsal digital nerve → skin of the back of the finger", re: "^nomuscle$", view: { body: "handback" }, mus: [],
        palsy: "numbness over the back of the finger near its base, on the " + side.toLowerCase() + " side." } };
  }
  function art(side, cx, cy) {
    return { id: "pda" + side[0], t: "artery", n: side + " proper palmar digital artery", l: "PDA", k: "circle", cx: cx, cy: cy, r: 12, lx: cx + (side === "Radial" ? 1 : 1) * 0, ly: cy + 4, avoid: 1, rec: "weak", c: 17,
      x: "Runs with the palmar digital nerve at the side of the finger. An intravascular injection is possible: aspirate and inject slowly. Its first dorsal branch arose on average 19 mm from the bifurcation of the common palmar digital artery." };
  }
  /* ---------- dorsum-up section (traditional technique). y = 46 + 18.18 × depth in mm; x = 300 ± 18.18 × mm from the midline ---------- */
  var DORSAL = [
    palm("Radial", 405, 311), palm("Ulnar", 195, 311),
    dors("Radial", 424, 80), dors("Ulnar", 176, 80),
    art("Radial", 420, 272), art("Ulnar", 180, 272),
    { id: "pp", t: "bone", n: "Proximal phalanx (base)", l: "PROXIMAL PHALANX", k: "path", d: "M191 200C189 150 230 108 300 108C370 108 411 150 409 200C408 222 396 234 380 236C340 240 260 240 220 236C204 234 192 222 191 200Z",
      cortex: "M191 200C189 150 230 108 300 108C370 108 411 150 409 200", lx: 300, ly: 180, rec: "strong", c: 3,
      x: "The bone of the finger, with the extensor mechanism over its back and the flexor tendons in front. In the traditional technique the needle passes beside it, towards the palm.",
      hit: ["Bone contact: side of the proximal phalanx", "The tip has met bone. Withdraw a little and pass beside the phalanx, not into it."] },
    { id: "ext", t: "muscle", n: "Extensor mechanism (extensor tendon and hood)", l: "EXT", k: "path", d: "M174 196C172 140 224 91 300 91C376 91 428 140 426 196L410 196C410 152 370 108 300 108C230 108 190 152 190 196Z", lx: 300, ly: 103, rec: "weak", c: 17,
      x: "The flat extensor tendon and hood over the back of the phalanx. It is tendon, not muscle: the muscles that extend the finger are in the forearm and hand, and the block does not reach them. The dorsal branch of the proper digital nerve runs on its surface." },
    { id: "fdp", t: "muscle", n: "Flexor digitorum profundus tendon (in the flexor sheath)", l: "FDP", k: "ellipse", cx: 300, cy: 262, rx: 60, ry: 20, lx: 300, ly: 266, rec: "weak", c: 5,
      x: "Deep flexor tendon, inside the flexor tendon sheath, against the bone. The sheath is the route of the transthecal technique." },
    { id: "fds", t: "muscle", n: "Flexor digitorum superficialis tendon (in the flexor sheath)", l: "FDS", k: "ellipse", cx: 300, cy: 300, rx: 56, ry: 13, lx: 300, ly: 304, rec: "weak", c: 5,
      x: "Superficial flexor tendon, palmar to the deep tendon, inside the sheath." }
  ];
  /* ---------- palm-up section (single palmar techniques) ---------- */
  var PALMAR = [
    palm("Ulnar", 405, 133), palm("Radial", 195, 133),
    dors("Ulnar", 424, 364), dors("Radial", 176, 364),
    art("Ulnar", 420, 173), art("Radial", 180, 173),
    { id: "fds", t: "muscle", n: "Flexor digitorum superficialis tendon (in the flexor sheath)", l: "FDS", k: "ellipse", cx: 300, cy: 145, rx: 56, ry: 13, lx: 300, ly: 149, rec: "strong", c: 5,
      x: "Superficial flexor tendon, just under the roof of the flexor sheath. If the tip is in the tendon, injection is hard: withdraw a millimetre into the sheath." },
    { id: "fdp", t: "muscle", n: "Flexor digitorum profundus tendon (in the flexor sheath)", l: "FDP", k: "ellipse", cx: 300, cy: 180, rx: 56, ry: 20, lx: 300, ly: 184, rec: "weak", c: 5,
      x: "Deep flexor tendon, between the superficial tendon and the bone." },
    { id: "pp", t: "bone", n: "Proximal phalanx (base)", l: "PROXIMAL PHALANX", k: "path", d: "M191 246C192 224 204 212 220 210C260 206 340 206 380 210C396 212 408 224 409 246C411 296 370 337 300 337C230 337 189 296 191 246Z",
      cortex: "M191 246C192 224 204 212 220 210C260 206 340 206 380 210C396 212 408 224 409 246", lx: 300, ly: 280, rec: "weak", c: 5,
      x: "The palmar surface of the phalanx forms the floor of the flexor sheath.",
      hit: ["Bone contact: palmar surface of the proximal phalanx", "The tip has passed through both tendons to the bone. Withdraw until the tip is back in the sheath, over the tendons."] },
    { id: "ext", t: "muscle", n: "Extensor mechanism (extensor tendon and hood)", l: "EXT", k: "path", d: "M174 250C172 306 224 354 300 354C376 354 428 306 426 250L410 250C411 296 370 337 300 337C230 337 189 296 190 250Z", lx: 300, ly: 349, rec: "weak", c: 17,
      x: "The extensor tendon and hood on the back of the phalanx, at the far side of the finger from the needle." }
  ];
  var EPI_D = { id: "inv", n: "Epidermis", d: "M0 47.6H640", res: 2, t: "The thin outer layer of the skin." };
  var DERMIS_D = { id: "pre", n: "Dermis", d: "M0 68C160 67 480 67 640 68", res: 12, t: "The tough layer of the skin on the back of the finger. The needle gives once it is through." };
  var DERMIS_P = { id: "pre", n: "Dermis", d: "M0 73C160 72 480 72 640 73", res: 14, t: "The palmar skin is thick. The needle gives once it is through." };
  var SHEATH_P = { id: "sheath", n: "Flexor tendon sheath", d: "M204 204C210 160 248 119 300 119C352 119 390 160 396 204", res: 8, t: "The fibrous sheath over the flexor tendons. The transthecal technique places the injection inside it; the subcutaneous technique stays superficial to it." };
  var SHEATH_D = { id: "sheath", n: "Flexor tendon sheath (palmar wall)", d: "M206 236C212 282 250 322 300 322C350 322 388 282 394 236", res: 8, t: "The palmar wall of the fibrous sheath round the flexor tendons." };
  var COVER_DORSAL = [["Palmar", "Palmar surface of the finger, pulp and tip", "yes"], ["Dorsal, distal", "Back of the distal phalanx and the nail bed", "yes"],
    ["Dorsal, middle", "Back of the middle phalanx", "yes"], ["Dorsal, proximal", "Back of the proximal phalanx", "yes"], ["Neighbours", "Adjacent fingers: not the target. In cadavers, dye from an interdigital injection reached the common digital nerve and the facing side of the next finger", "no"]];
  var COVER_PALMAR = [["Palmar", "Palmar surface of the finger, pulp and tip", "yes"], ["Dorsal, distal", "Back of the distal phalanx and the nail bed", "yes"],
    ["Dorsal, middle", "Back of the middle phalanx", "yes"], ["Dorsal, proximal", "Back of the proximal phalanx: unpredictable after a single palmar injection", "part"]];
  function palmRows(nb) { return COVER_PALMAR.concat([["Neighbours", nb, "no"]]); }
  var MYO = [["Forearm", "Finger flexion", "Flexor digitorum superficialis and profundus: the muscles are in the forearm", "no"], ["Forearm", "Finger extension", "Extensor digitorum: the muscle is in the forearm", "no"],
    ["Hand", "Spreading and closing the fingers; bending at the knuckle", "Interossei and lumbricals: in the palm, proximal to the block", "no"]];
  function cover(rows, cites, level) {
    return { nerves: { "/^no single-digit territory on this model$/": "yes" }, skinTitle: "Skin of the finger, by surface", dermL: rows, groups: [],
      myoTitle: "Motor block: none expected", myo: MYO,
      myoNote: "No muscle is tinted. The muscles that move the finger lie in the forearm and palm, proximal to the block, and the tendons in the finger are not paralysed by local anaesthetic. This follows from the anatomy; no trial measured strength.",
      osteo: [["Proximal phalanx", "yes"], ["Middle phalanx", "yes"], ["Distal phalanx", "yes"]],
      bones: { "proximal phalanx of right middle finger": "yes", "middle phalanx of right middle finger": "yes", "distal phalanx of right middle finger": "yes" },
      view: { body: "hand" }, peel: { c: [-268, -130, 700], r: 90 },
      level: level || ["One finger only", "The 3D skin is coloured by whole nerve (median, ulnar, superficial radial), so it cannot show the territory of a single finger, and none is coloured. The list gives the skin by surface. The phalanges are shown covered because the digital nerves are the sensory supply of the finger beyond the block; no study mapped bone anaesthesia.", 16],
      cites: { derm: cites }, note: NOTE };
  }
  var SV = function (lv) { return { region: "Right middle finger", view: { body: "hand" }, blockView: { body: "hand" }, level: lv }; };

  BP.digital_web = {
    title: "Digital nerve block, traditional (dorsal) technique: base of the finger, dorsum up",
    alts: ALTS, altLabel: "Technique",
    entry: [470, 46], target: [432, 318], mm: 0.055, ori: ["Ulnar", "Radial"],
    scanTitle: "Cross-section at the base of the finger, dorsum up",
    recLab: RECLAB, noStim: 1, no3d: 1, stimNote: STIM, dopNote: DOP, wrongLab: "Not the target nerve.", pressNote: PRESS,
    fascia: [EPI_D, DERMIS_D, SHEATH_D],
    shapes: DORSAL,
    groove: "M0 70H640V400H0Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters the back of the finger at the side of its base and points towards the palm."],
      subcut: ["Skin surface", "The outer layer of the skin."],
      tri: ["Dermis", "Within the skin. An injection here raises a tense wheal and does not reach the nerves."],
      groove: ["Subcutaneous tissue at the side of the finger", "Fat and fibrous strands around the nerves and vessels. The palmar digital nerve lies towards the palm, beside the flexor sheath; the dorsal digital nerve lies near the skin on the back."],
      deep: ["Deep tissue", "Withdraw towards the side of the finger."]
    },
    zoneNote: { ext: ["warn", "The tip is in the extensor mechanism, over the back of the bone. Withdraw and pass beside the phalanx. "], fds: ["warn", "The tip is in a flexor tendon. Withdraw: in this technique the needle stays beside the sheath. "], fdp: ["warn", "The tip is in a flexor tendon. Withdraw: in this technique the needle stays beside the sheath. "] },
    wrongNote: "Withdraw and redirect.",
    targetNote: "This is the target: beside the palmar digital nerve, at the side of the flexor sheath.",
    la: { "in": [432, 318, 30, 24] },
    consensus: CONS,
    refs: { press: 30, dog: 31, last: 32, cons: 3, where: 12 },
    avoidNote: "Before the needle goes in, know where these lie. The digital artery runs with the palmar nerve at the side of the finger: aspirate before injecting.",
    inj: {
      refuse: REFUSE,
      skin: "A skin wheal only. The nerves lie beneath the skin.",
      tri: "Intradermal: a tense wheal that does not reach the nerves.", triZ: [],
      z: { ext: ["The fluid stays in the extensor mechanism, over the bone. Withdraw and pass beside the phalanx.", 14, 6], fds: ["The tendon resists. Withdraw out of the sheath to the side of the finger.", 10, 6], fdp: ["The tendon resists. Withdraw out of the sheath to the side of the finger.", 10, 6] },
      deep: "Too deep. Withdraw towards the side of the finger.",
      medial: [372, "The fluid is over the back of the phalanx, away from both nerves on this side. Redirect to the side of the finger."],
      far: [110, "The fluid lies more than about 6 mm from the palmar digital nerve. Near the back of the finger it reaches the dorsal digital nerve, which supplies the back of the finger near its base, but not the palmar nerve, which supplies the rest of this half of the finger."],
      good: { "in": "The fluid surrounds the palmar digital nerve and artery at the side of the finger." },
      tail: "Repeat on the other side of the finger. In a meta-analysis of 14 randomised trials and one prospective study, onset, duration, pain and incomplete anaesthesia were similar for the traditional, single subcutaneous and transthecal techniques."
    },
    steps: [
      { to: 6, say: "In this model the needle enters the back of the finger at the side of its base and points towards the palm." },
      { to: "pre+3", fas: "pre", hold: 2600 },
      { to: 46, say: "The tip is in the subcutaneous tissue on the back of the finger, beside the dorsal digital nerve. A small volume here reaches the nerve that supplies the back of the finger near its base.", hold: 3000 },
      { say: "Inject a small volume here, for the dorsal nerve.", inject: 1, vol: 0.5, hold: 3400 },
      { to: "L", say: "Advance towards the palm, beside the phalanx, to the palmar digital nerve. The digital artery lies close: aspirate first.", hold: 3200 },
      { say: "Inject the rest of this side's volume slowly. The fluid surrounds the palmar nerve and artery.", inject: 1, vol: 1, hold: 4200 },
      { say: "Repeat on the other side of the finger. In one trial the whole finger received 3 mL of lidocaine 1%.", hold: 4200 },
      { say: "For teaching only, the player now adds fluid to 5 mL in all, so that the 3D view can show what the block covers. A real finger needs 2 to 3 mL.", inject: 1, vol: 3.5, hold: 6400 },
      { say: "Now try it yourself: drag the needle and see what happens off target. Hold to inject adds fluid; Enter adds 5 mL a press.", hold: 4200 }
    ],
    sv: SV(["Two nerves on each side", "Each side of the finger has a palmar digital nerve beside the flexor sheath and a dorsal digital nerve near the skin on the back. The traditional technique reaches both from the back of the finger.", 16]),
    cover: cover(COVER_DORSAL, [3, 12, 2, 16, 22])
  };

  BP.digital_transthecal = {
    title: "Digital nerve block, modified transthecal technique: over the proximal phalanx, palm up",
    alts: ALTS, altLabel: "Technique",
    entry: [318, 46], target: [310, 126], mm: 0.055, ori: ["Radial", "Ulnar"],
    scanTitle: "Cross-section at the base of the finger, palm up",
    recLab: RECLAB, noStim: 1, no3d: 1, stimNote: STIM, dopNote: DOP, wrongLab: "Not the target nerve.", pressNote: PRESS,
    fascia: [EPI_D, DERMIS_P, SHEATH_P],
    shapes: PALMAR,
    groove: "M206 205C212 162 250 122 300 122C350 122 388 162 394 205Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters the palm side of the finger over the proximal phalanx, in the midline."],
      subcut: ["Skin surface", "The outer layer of the skin."],
      tri: ["Dermis", "Within or just beneath the thick palmar skin. An injection here raises a wheal and does not reach the sheath."],
      groove: ["Inside the flexor tendon sheath", "The potential space between the sheath and the tendons. Local anaesthetic placed here leaves the sheath and reaches the digital nerves."],
      deep: ["Palmar subcutaneous fat, outside the sheath", "The layer of the single subcutaneous technique. For the transthecal technique, advance through the sheath."]
    },
    zoneNote: { fds: ["warn", "The tip is in the superficial flexor tendon. Withdraw a millimetre into the sheath. "], fdp: ["warn", "The tip is in the deep flexor tendon. Withdraw into the sheath, over the tendons. "], ext: ["warn", "The tip has crossed the whole finger. Withdraw. "] },
    wrongNote: "Withdraw and redirect.",
    targetNote: "This is the target: inside the flexor sheath, over the tendons.",
    la: { "in": [310, 130, 60, 10] },
    consensus: CONS,
    refs: { press: 30, dog: 31, last: 32, cons: 5, where: 14 },
    avoidNote: "Before the needle goes in, know where these lie. The digital arteries run with the palmar nerves at each side of the sheath.",
    inj: {
      refuse: REFUSE,
      skin: "A skin wheal only. The sheath lies beneath the palmar fat.",
      tri: "Intradermal: a tense wheal that does not reach the sheath.", triZ: [],
      z: { fds: ["The tendon resists. Withdraw a millimetre so that the tip lies in the sheath.", 10, 5], fdp: ["The tendon resists. Withdraw into the sheath, over the tendons.", 10, 5], ext: ["Far too deep: the tip is at the back of the finger. Withdraw.", 10, 5] },
      deep: "The fluid spreads in the palmar subcutaneous fat, over the sheath. This is the single subcutaneous technique, not the transthecal one. It works as well in trials, and hurts less.",
      good: { "in": "The fluid enters the flexor sheath and runs along the tendons. Dye studies show it leaving the sheath to reach the digital nerves." },
      tail: "In a meta-analysis of 14 randomised trials and one prospective study, onset, duration, pain and incomplete anaesthesia were similar for the three techniques; in an earlier meta-analysis the transthecal injection hurt more."
    },
    steps: [
      { to: 6, say: "In this model the needle enters the palm side of the finger over the proximal phalanx, in the midline, and points straight down: the modified transthecal technique. One study in children injected midway between the crease at the base of the finger and the crease of the proximal interphalangeal (PIP) joint. As published, the needle passes through both tendons to bone and is then withdrawn until the fluid flows into the sheath; here it stops over the tendons. A 45° angle directed towards the fingertip has also been described." },
      { to: "pre+3", fas: "pre", hold: 2600 },
      { to: "groove+3", say: "Through the palmar fat and the roof of the flexor sheath. The tip now lies in the potential space over the tendons.", hold: 3200 },
      { to: "L", say: "Stay over the tendons. If the tip is in a tendon, injection is hard: withdraw a millimetre.", hold: 2600 },
      { say: "Inject 2 mL, the volume of the original description.", inject: 1, vol: 2, hold: 4400 },
      { say: "Dye studies show the fluid leaving the sheath and spreading along the digital nerves; in volunteers it ran mainly under the skin. In a cadaver study the dye entered the MCP joint in 4 digits, which did not happen after subcutaneous injection.", hold: 5200 },
      { say: "For teaching only, the player now adds fluid to 5 mL in all, so that the 3D view can show what the block covers. A real finger needs 2 to 3 mL.", inject: 1, vol: 3, hold: 6400 },
      { say: "Now try it yourself: drag the needle and see what happens off target. Hold to inject adds fluid; Enter adds 5 mL a press.", hold: 4200 }
    ],
    sv: SV(["Through the sheath to all four nerves", "The original description injected into the flexor sheath to reach all four digital nerves from the core of the finger.", 5]),
    cover: cover(palmRows("Adjacent fingers: not the target. In cadavers, dye from a transthecal injection reached the common digital nerve and the facing side of the next finger"), [3, 2, 33, 12, 4, 16, 22])
  };

  BP.digital_sc = {
    title: "Digital nerve block, single subcutaneous (palmar) technique: base of the finger, palm up",
    alts: ALTS, altLabel: "Technique",
    entry: [318, 46], target: [310, 96], mm: 0.055, ori: ["Radial", "Ulnar"],
    scanTitle: "Cross-section at the base of the finger, palm up",
    recLab: RECLAB, noStim: 1, no3d: 1, stimNote: STIM, dopNote: DOP, wrongLab: "Not the target nerve.", pressNote: PRESS,
    fascia: [EPI_D, DERMIS_P, SHEATH_P],
    shapes: PALMAR,
    groove: "M0 74H640V232H430L410 214L396 201C390 157 352 116 300 116C248 116 210 157 204 201L190 214L170 232H0Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters the palmar skin at the base of the finger, in the midline."],
      subcut: ["Skin surface", "The outer layer of the skin."],
      tri: ["Dermis", "Within the thick palmar skin. An injection here raises a tense wheal and hurts."],
      groove: ["Palmar subcutaneous fat", "The fat over the flexor sheath, continuous at each side with the tissue round the palmar digital nerves. This is the layer of the single subcutaneous technique."],
      deep: ["Deep to the palmar fat: in the flexor sheath or beside the bone", "Deeper than this technique needs. Withdraw to the fat just under the skin."]
    },
    zoneNote: { fds: ["warn", "The tip is in a flexor tendon. Withdraw to the fat under the skin. "], fdp: ["warn", "The tip is in a flexor tendon. Withdraw to the fat under the skin. "], ext: ["warn", "The tip has crossed the whole finger. Withdraw. "] },
    wrongNote: "Withdraw and redirect.",
    targetNote: "This is the target: the palmar subcutaneous fat over the flexor sheath, in the midline.",
    la: { "in": [310, 96, 80, 16] },
    consensus: CONS,
    refs: { press: 30, dog: 31, last: 32, cons: 4, where: 6 },
    avoidNote: "Before the needle goes in, know where these lie. The digital arteries run with the palmar nerves at each side of the sheath.",
    inj: {
      refuse: REFUSE,
      skin: "A skin wheal only. Advance a little, into the fat under the skin.",
      tri: "Intradermal: a tense wheal. Advance a little, into the fat under the skin.", triZ: [],
      z: { fds: ["The tendon resists. Withdraw to the fat under the skin.", 10, 5], fdp: ["The tendon resists. Withdraw to the fat under the skin.", 10, 5], ext: ["Far too deep: the tip is at the back of the finger. Withdraw.", 10, 5] },
      deep: "The fluid is deeper than this technique needs. Inside the sheath this becomes a transthecal injection, which hurt more in trials. Withdraw to the fat under the skin.",
      good: { "in": "The fluid spreads in the palmar fat over the sheath and runs sideways to the palmar digital nerves on both sides." },
      tail: "In a meta-analysis of 14 randomised trials and one prospective study, onset, duration, pain and incomplete anaesthesia were similar for the traditional, single subcutaneous and transthecal techniques. Palmar techniques may miss the back of the proximal phalanx."
    },
    steps: [
      { to: 6, say: "In this model the needle enters the palmar skin at the base of the finger, in the midline." },
      { to: "pre+3", fas: "pre", hold: 2600 },
      { to: "L", say: "The tip lies in the palmar subcutaneous fat, over the flexor sheath. Stay superficial to the sheath.", hold: 3000 },
      { say: "Inject 2 mL slowly. The fluid spreads sideways to the palmar digital nerves.", inject: 1, vol: 2, hold: 4400 },
      { say: "One injection reaches both palmar nerves. The back of the proximal phalanx is supplied by dorsal nerves and may be missed: add a dorsal injection if surgery is there.", hold: 5200 },
      { say: "For teaching only, the player now adds fluid to 5 mL in all, so that the 3D view can show what the block covers. A real finger needs 2 to 3 mL.", inject: 1, vol: 3, hold: 6400 },
      { say: "Now try it yourself: drag the needle and see what happens off target. Hold to inject adds fluid; Enter adds 5 mL a press.", hold: 4200 }
    ],
    sv: SV(["One palmar injection", "A single injection in the palmar fat at the base of the finger spreads to both palmar digital nerves. The dorsal nerves at the base of the finger are not its target.", 4]),
    cover: cover(palmRows("Adjacent fingers: not the target of this technique"), [3, 4, 33, 12, 16, 22])
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). The three digital block scenes are blocks of sensory nerves: no motor
   response is sought, so each carries a block-level record with none: true (stim-format.md section 3); the engine then shows "No motor response
   is sought for this block", the compartment the needle enters and the muscles affected, and disables the stimulator. The wording repeats the
   page's "Needle path and nerve stimulator" section of digital-block.html and the registry's stimNote; the page's reference 2 (Borbón 2022
   meta-analysis) is cited for the trials, none of which used a stimulator. Draft awaiting review. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {});
  var NOTE = "Digital blocks are landmark techniques and a nerve stimulator is not used: the proper palmar and dorsal digital nerves are sensory, so there is no twitch to seek, and none of the trials cited on this page used one (ref 2). The finger has no muscle bellies: a twitch from the flexor or extensor tendons is not possible, and the muscles that move the finger lie in the forearm and hand, outside the scene.";
  var SRC = ["ref:2", "Roots: the digital nerves carry C6 to C8 fibres through the median, ulnar and radial nerves (standard anatomy, Gray's Anatomy)"];
  if (P.digital_web) P.digital_web.stim = { none: true, compartment: "the subcutaneous tissue at the side of the finger, beside the palmar digital nerve at the side of the flexor sheath", muscles_affected: [], note: NOTE, sources: SRC };
  if (P.digital_sc) P.digital_sc.stim = { none: true, compartment: "the palmar subcutaneous fat over the flexor sheath, in the midline at the base of the finger", muscles_affected: [], note: NOTE, sources: SRC };
  if (P.digital_transthecal) P.digital_transthecal.stim = { none: true, compartment: "the flexor tendon sheath, the potential space between the sheath and the tendons, from which the solution reaches the digital nerves", muscles_affected: [], note: NOTE, sources: SRC };
})();
