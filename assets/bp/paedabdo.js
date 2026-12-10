/* NORA² paediatric abdominal wall blocks (PA-05): four block ids linked by alts ("Block").
   paedtap   lateral transversus abdominis plane (TAP) block, neonate about 2.4 kg
   paedrsb   rectus sheath block beside the umbilicus, small infant about 2.2 kg
   paedilih  ilioinguinal–iliohypogastric block medial to the anterior superior iliac spine, neonate about 2.2 kg
   paedql    lateral quadratus lumborum block at the level of the umbilicus, child about 17 kg
   New block ids, registered whole by reg() in blockplayer.js. Reference numbers are those on paediatric-abdominal-wall.html.
   Draft awaiting clinical sign-off (6 December 2026).
   Depths. TAP and ilioinguinal: mean layer thicknesses in 17 neonates, median 2.35 kg (Ofri 2018, ref 52): skin to external
   oblique 2.06 mm, external oblique 1.02, internal oblique 1.16, transversus abdominis 1.02 mm. Rectus sheath: rectus abdominis
   2.45 mm at the umbilicus in 49 preterm infants of about 2.2 kg (Nagel 2021, ref 53), under 2.06 mm of skin and fat taken from
   ref 52. Ilioinguinal: nerves 2.0 mm and 3.9 mm from the spine in neonatal cadavers of mean 2.2 kg (van Schoor 2005, ref 20).
   The planes are drawn about 0.3 mm open for clarity. Quadratus lumborum: no paediatric depth measurement was found, so its
   depths are illustrative only. Nerve and vessel sizes, bowel and kidney outlines are schematic.
   Original schematics, not ultrasound images. Scale: mm 0.039 (25 mm field) for the infant views; mm 0.0594 (38 mm) for QL. */
(function () {
  var BP = window.NORA_BP = window.NORA_BP || {};
  var ALTS = [["paedtap", "TAP"], ["paedrsb", "Rectus sheath"], ["paedilih", "Ilioinguinal"], ["paedql", "Quadratus lumborum"]];
  var RECLAB = { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] };
  var STIM = "A nerve stimulator has no role. These are plane blocks, or blocks of small sensory nerves, and the end point is the spread of fluid seen on the screen.";
  /* v100 virtual nerve stimulator (engine blockplayer.js v100; format docs/nora2-ai/blockplayer/stim-format.md): block-level records only, because these are
     plane blocks and no twitch is sought. The engine shows "No motor response is sought for this block" with the compartment and the muscles, and keeps the
     stimulator symbol disabled. Reference numbers are those on paediatric-abdominal-wall.html. Draft awaiting clinical sign-off by Dr Arun Mohanraj (10 December 2026). */
  var ROOTS = "Roots and muscle supply: standard anatomy (Gray's Anatomy)";
  var NOTWITCH = "No twitch is sought: a plane block, placed by watching the fluid spread on the screen. No paediatric study read for this page used a nerve stimulator. ";
  var TAP_STIM = { none: true,
    compartment: "the transversus abdominis plane: between internal oblique and transversus abdominis, in the mid-axillary line (lateral TAP block, ASRA-ESRA nomenclature, ref 16)",
    muscles_affected: ["External oblique", "Internal oblique", "Transversus abdominis", "Rectus abdominis: the T10 to T12 segments of these muscles, through the anterior rami that run in the plane"],
    note: NOTWITCH + "The landmark TAP block relied on feeling two losses of resistance instead. The anterior rami of T10 to T12 in the plane carry the motor supply of the abdominal wall muscles at those segments as well as the skin; the cited studies measured pain relief, not abdominal wall weakness (refs 14, 4). Stimulating a nerve in the plane would twitch the abdominal wall at that segment, but this is not used to place the block. Roots: T10 to T12, from the technique and standard anatomy.",
    sources: ["ref:16", "ref:1", "ref:5", "ref:14", "ref:4", ROOTS] };
  var RSB_STIM = { none: true,
    compartment: "the posterior rectus sheath: between rectus abdominis and the posterior layer of its sheath, beside the umbilicus (ASRA-ESRA nomenclature, ref 16)",
    muscles_affected: ["Rectus abdominis: the T9 to T11 segments beside the umbilicus, through the lower intercostal nerves that cross the sheath"],
    note: NOTWITCH + "The landmark block relied on feeling the needle pass the anterior sheath and stop on the posterior sheath; with ultrasound the end point is the muscle lifting off the posterior sheath (ref 9). The anterior cutaneous branches of T9 to T11 cross the sheath to the skin, and the same nerves supply rectus abdominis segmentally; weakness was not measured in the cited studies (refs 14, 4). Roots: T9 to T11 at the umbilicus, from the page and standard anatomy.",
    sources: ["ref:16", "ref:9", "ref:1", "ref:14", "ref:4", ROOTS] };
  var ILIH_STIM = { none: true,
    compartment: "the plane between internal oblique and transversus abdominis, medial to the anterior superior iliac spine, where the ilioinguinal and iliohypogastric nerves lie (ASRA-ESRA nomenclature, ref 16)",
    muscles_affected: ["Lowest fibres of internal oblique and transversus abdominis (L1, through the iliohypogastric and ilioinguinal nerves)"],
    note: NOTWITCH + "The older landmark block relied on a fascial click. The two nerves are mainly sensory, to the groin and the skin above the inguinal ligament; they also carry the motor supply of the lowest fibres of internal oblique and transversus abdominis (standard anatomy). Quadriceps weakness after the block is a complication, not an effect of the block: the fluid has reached the femoral nerve, for example after an injection into iliacus; leg weakness followed 8.8% of landmark blocks (ref 24). Roots: L1, with a contribution from T12, from standard anatomy.",
    sources: ["ref:16", "ref:8", "ref:20", "ref:24", ROOTS] };
  var QL_STIM = { none: true,
    compartment: "the plane deep to the aponeurosis of transversus abdominis at the anterolateral border of quadratus lumborum, superficial to the transversalis fascia (lateral quadratus lumborum block, ASRA-ESRA nomenclature, ref 16)",
    muscles_affected: ["External oblique, internal oblique, transversus abdominis and rectus abdominis at the T10 to L1 segments, through the subcostal, iliohypogastric and ilioinguinal nerves"],
    note: NOTWITCH + "There is no landmark version of this block. Quadratus lumborum itself (T12 to L4, from standard anatomy) is the landmark, not a target. Quadriceps weakness after the block is a complication from spread to the lumbar plexus, reported mainly with the anterior approach: 29.6% after a transmuscular block and 3.7% after injection into the muscle (ref 25); the lateral approach drawn here gives a more limited, mainly somatic spread (ref 1). Roots: T10 to L1, from the page and standard anatomy.",
    sources: ["ref:16", "ref:1", "ref:25", "ref:29", ROOTS] };
  var PRESS = "No study has measured opening injection pressure at these nerves in children";
  var REFUSE = "No study has measured opening injection pressure at these nerves in children. Withdraw slightly until the tip lies beside the nerve, not against it.";
  var CONS = "No consensus list of structures exists for these blocks in children. These are the structures named in the techniques cited on this page.";
  var NOMUS = "These nerves also carry motor fibres to the abdominal wall muscles. No muscle is tinted: the cited studies measured pain relief, not abdominal wall weakness.";
  function note(extra) { return "Draft awaiting clinical sign-off (6 December 2026). The drawing on the right is an original illustration of a child's anatomy; no adult 3D model is shown on this page. " + extra + " The coverage shown follows the sources cited on this page and has not yet been reviewed."; }
  function refs(o) { var r = { dog: 51, last: 44, cons: 1 }; for (var k in o) r[k] = o[k]; return r; }
  function C(n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; }
  var OSTEO = [["No bone or joint: a block of the abdominal wall", "no"]];

  /* path helpers: every layer boundary follows the same gentle wave, so the drawn thicknesses stay true */
  function f1(v) { return Math.round(v * 10) / 10; }
  function xs(a, b) { var o = [], x; for (x = a; x < b; x += 20) o.push(x); o.push(b); return o; }
  function line(fn, a, b) { return xs(a, b).map(function (x, i) { return (i ? "L" : "M") + f1(x) + " " + f1(fn(x)); }).join(""); }
  function band(top, bot, a, b) { var p = xs(a, b); return p.map(function (x, i) { return (i ? "L" : "M") + f1(x) + " " + f1(top(x)); }).join("") + p.slice().reverse().map(function (x) { return "L" + f1(x) + " " + f1(bot(x)); }).join("") + "Z"; }
  function wv(x) { return 2 * Math.sin(x / 110); }
  var K = 1 / 0.039;   /* px per mm in the infant views */

  /* ---------- paedtap: neonate, lateral abdominal wall, mid-axillary line, transverse. Left posterior, right anterior ---------- */
  (function () {
    var EOt = function (x) { return 46 + 2.06 * K + wv(x); }, INV = function (x) { return EOt(x) + 1.02 * K; }, PRE = function (x) { return INV(x) + 1.16 * K; },
      TAt = function (x) { return PRE(x) + 8; }, TAb = function (x) { return TAt(x) + 1.02 * K; }, PEb = function (x) { return TAb(x) + 6; };
    var tx = 330, ty = f1(PRE(tx) + 4), nx = 286, ny = f1(PRE(nx) + 4);
    var TAPN = { cap: "Lower thoracic nerves in the transversus abdominis plane", who: "Anterior rami of T10 to T12, between internal oblique and transversus abdominis → skin of the lower abdominal wall",
      re: "^nomuscle$", view: { body: "abdomen" }, mus: [], palsy: "numbness or pain in a band of the lower abdominal wall." };
    BP.paedtap = {
      title: "Lateral transversus abdominis plane (TAP) block in a neonate",
      alts: ALTS, altLabel: "Block",
      entry: [640, 52], target: [tx, ty], mm: 0.039, ori: ["Posterior", "Anterior"],
      scanTitle: "Schematic of the lateral abdominal wall, neonate about 2.4 kg: mid-axillary line, transverse, 25 mm linear probe",
      recLab: RECLAB, injScale: 0.2, noStim: 1, no3d: 1, stimNote: STIM + " The landmark TAP block relied on feeling two losses of resistance instead.", stim: TAP_STIM, pressNote: PRESS,
      dopNote: "Scan the needle path in colour before the needle goes in. No named vessel lies in this view, but in 1,994 TAP blocks in children blood was aspirated once before injection.",
      fascia: [
        { id: "inv", n: "Fascia between external and internal oblique", d: line(INV, 0, 640), t: "The first layer that gives. In the landmark block this is the first of two losses of resistance." },
        { id: "pre", n: "Fascia between internal oblique and transversus abdominis", d: line(PRE, 0, 640), t: "The second loss of resistance. The tip now lies in the transversus abdominis plane, the target." }
      ],
      shapes: [
        { id: "eo", t: "muscle", n: "External oblique", l: "EO", k: "path", d: band(EOt, INV, -8, 648), lx: 470, ly: 115, rec: "strong", c: 52,
          x: "The outermost of the three muscles. In 17 neonates with a median weight of 2.35 kg it measured 1.02 ± 0.33 mm, under 2.06 ± 0.44 mm of skin and fat." },
        { id: "io", t: "muscle", n: "Internal oblique", l: "IO", k: "path", d: band(INV, PRE, -8, 648), lx: 470, ly: 144, rec: "strong", c: 52,
          x: "The middle muscle, usually the thickest: 1.16 ± 0.39 mm in neonates. The target plane lies beneath it." },
        { id: "ta", t: "muscle", n: "Transversus abdominis", l: "TA", k: "path", d: band(TAt, TAb, -8, 648), lx: 470, ly: 181, rec: "strong", c: 52,
          x: "The deepest muscle, 1.02 ± 0.37 mm in neonates. The needle stops on its surface; the injection should push it down." },
        { feel: ["Stop: the peritoneum lies here, with bowel beyond it", 0.55, "hard"], id: "per", t: "bone", n: "Peritoneum, with bowel beneath", l: "PERITONEUM", k: "path", d: band(TAb, PEb, -8, 648), cortex: line(function (x) { return TAb(x) + 2; }, -8, 648), lx: 560, ly: 210, avoid: 1, rec: "strong", c: 3,
          x: "A bright line about 1 mm beneath the target in this neonate. In 1,994 TAP blocks in the PRAN registry there was one peritoneal puncture, with no lasting harm.",
          hit: ["Peritoneum: stop", "The tip is at the peritoneum, about 1 mm beyond the plane in this neonate. Withdraw through transversus abdominis to its surface."] },
        { feel: ["Stop: the tip is in the bowel", 0.3, "hard"], organ: ["#D6A08C", "#8C5446"], id: "bow", t: "muscle", n: "Bowel", l: "BOWEL", k: "path", d: "M40 290a118 70 0 1 0 236 0a118 70 0 1 0 -236 0ZM330 306a128 74 0 1 0 256 0a128 74 0 1 0 -256 0Z", lx: 158, ly: 294, avoid: 1, c: 1,
          x: "Moving bowel beneath the peritoneum. Its outline here is schematic. A 2026 review lists bowel injury and intraperitoneal injection among the complications of the TAP block." },
        { id: "tn", t: "nerve", n: "Lower thoracic nerve in the transversus abdominis plane (T10–T12)", l: "T10–12", k: "circle", cx: nx, cy: ny, r: 3.5, lx: nx, ly: ny - 12, bright: 1, rec: "weak", c: 1,
          m: "The skin of the lower abdominal wall, T10 to T12", s: "Not sought: a nerve stimulator has no role in this block",
          x: "The anterior rami of the lower thoracic nerves run in this plane, between internal oblique and transversus abdominis. Its size here is schematic. The end point is spread in the plane, not a nerve seen on the screen.",
          r3: TAPN }
      ],
      groove: band(PRE, TAt, 0, 640),
      zones: {
        air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the anterior end of the probe."],
        subcut: ["Skin and subcutaneous fat", "About 2 mm thick in neonates. External oblique lies beneath."],
        tri: ["Between the oblique muscles", "Advance through internal oblique to the plane beneath it."],
        groove: ["Transversus abdominis plane", "Between internal oblique and transversus abdominis, where the nerves of T10 to T12 run. This is where the local anaesthetic should go."],
        deep: ["Peritoneal cavity", "The tip has passed through transversus abdominis and the peritoneum. Withdraw at once into the plane above transversus abdominis."]
      },
      zoneNote: { eo: ["", "Keep advancing through external oblique. "], io: ["", "Advance through internal oblique to the plane beneath it. "], ta: ["warn", "The tip is inside transversus abdominis. Withdraw slightly to its surface. "], bow: ["bad", "Stop. The tip is in the bowel. Withdraw at once. "] },
      wrongNote: "Withdraw into the plane between internal oblique and transversus abdominis.",
      targetNote: "This is the target: the plane between internal oblique and transversus abdominis.",
      la: { "in": [tx, ty + 3, 120, 9] },
      consensus: CONS,
      refs: refs({ where: 42 }),
      avoidNote: "Before the needle goes in, find and name these. The peritoneum lies about 1 mm beneath the target in a neonate, with moving bowel beyond it.",
      inj: {
        refuse: REFUSE,
        skin: "A skin wheal only. The plane lies beneath both oblique muscles.",
        tri: "The fluid stays between the oblique muscles. Advance through internal oblique to the plane beneath it.", triZ: [],
        z: { eo: ["The fluid swells inside external oblique. Advance through internal oblique to the plane beneath it.", 22, 8],
          io: ["The fluid swells inside internal oblique, above the plane. Advance a little, through the fascia beneath it.", 22, 8],
          ta: ["The fluid swells inside transversus abdominis, below the plane. Withdraw slightly to its surface.", 20, 7],
          bow: ["<b>Do not inject.</b> The tip is in the bowel. Withdraw at once. A subserosal haematoma of the ileum has followed an ilioinguinal block in a child." + C(36), 6, 4] },
        deep: "<b>Intraperitoneal injection.</b> The fluid pools among the bowel loops and gives no block. Withdraw into the plane above transversus abdominis. The PRAN registry recorded one peritoneal puncture in 1,994 TAP blocks." + C(3),
        good: { "in": "The fluid opens the transversus abdominis plane as a dark lens and pushes transversus abdominis down." },
        tail: "In 10 neonates given a TAP block with a total of 1 mL/kg of bupivacaine 0.125%, the highest plasma concentration was 0.26 micrograms/mL."
      },
      steps: [
        { to: 12, say: "Neonate, about 2.4 kg. Linear probe, transverse in the mid-axillary line between the costal margin and the iliac crest. The needle enters in plane from the anterior end." },
        { to: "inv+3", pre: "Through skin, fat and external oblique, then the ", fas: "inv", hold: 2800 },
        { to: "pre+3", pre: "Through internal oblique, then the ", fas: "pre", hold: 3000 },
        { to: "L", say: "The tip lies in the plane, on the surface of transversus abdominis. The peritoneum is about 1 mm beneath it.", hold: 3200 },
        { say: "Aspirate, then inject 1.2 mL. The neonatal study gave a total of 1 mL/kg of bupivacaine 0.125%; 1.2 mL is half of that for 2.4 kg, assuming the total was shared between two sides.", inject: 1, vol: 1.2, hold: 5200 },
        { say: "Sources differ on the dose. This neonatal study: 1 mL/kg of bupivacaine 0.125% in total, which is 1.25 mg/kg. ESRA–ASRA: 0.25 to 0.75 mg/kg for a TAP block, per side or in total not stated. ESPA: 0.2 to 0.5 mL/kg per side, named for the subcostal TAP block. RA-UK Plan A poster: no more than 2 mg/kg in a neonate. Count every source of local anaesthetic.", hold: 7600 },
        { say: "In 17 neonates the layers measured: skin and fat 2.06 mm, external oblique 1.02 mm, internal oblique 1.16 mm, transversus abdominis 1.02 mm. The plane lies about 4 mm deep. It varies between babies.", hold: 5600 },
        { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
      ],
      coverVol: 1.2,
      sv: { region: "Right lower abdominal wall", view: { body: "abdomen" }, blockView: { body: "abdomen" },
        level: ["Neonate, about 2.4 kg", "The schematic uses layer thicknesses measured in neonates.", 52] },
      cover: {
        derm: { T10: "yes", T11: "yes", T12: "yes", L1: "part" }, skinTitle: "Dermatomes",
        dermL: [["T10–T12", "Lower abdominal wall: the anterior rami of T10 to T12 in the plane", "yes"],
          ["L1", "Groin and inguinal canal: less reliable than an ilioinguinal block after inguinal surgery", "part"],
          ["T6–T9", "Upper abdomen: needs a subcostal TAP injection along the costal margin", "no"],
          ["Viscera", "Bowel, bladder and peritoneum: visceral pain, including bladder spasm, is not covered", "no"],
          ["Back", "Skin of the back (posterior rami): not reached", "no"]],
        groups: [],
        myoTitle: "Motor block",
        myo: [["Legs", "Leg movement", "Motor block less frequent than after a caudal", "no"], ["Bladder", "Passing urine", "Urinary retention less frequent than after a caudal", "no"]],
        myoNote: NOMUS,
        osteo: OSTEO, bones: {},
        view: { body: "abdomen" }, peel: { c: [-79, -132, 1023], r: 190, rg: "trunk" },
        level: ["Lateral TAP: T10 to T12", "A lateral injection in the mid-axillary line covers T10 to T12. For incisions above the umbilicus a subcostal injection, covering T6 to T9, is used instead.", 1],
        cites: { derm: [1, 15, 5], myo: [14, 4] },
        note: note("The layer depths in the schematic are neonatal measurements.") }
    };
  })();

  /* ---------- paedrsb: small infant, transverse just lateral to the umbilicus. Left medial (linea alba), right lateral ---------- */
  (function () {
    var INV = function (x) { return 46 + 2.06 * K + wv(x); }, RAt = INV, PRE = function (x) { return RAt(x) + 2.45 * K; },
      PSt = function (x) { return PRE(x) + 8; }, PSb = function (x) { return PSt(x) + 12; };
    var tx = 330, ty = f1(PRE(tx) + 4), nx = 380, ny = f1(PRE(nx) + 4), ax = 486, ay = f1(PRE(486) - 4);
    /* rectus: rounded lateral edge at x 550; lateral muscles from x 562, pointed medially. Both between RAt and PRE */
    var back = function (a, b) { return xs(a, b).reverse().slice(1).map(function (x) { return "L" + f1(x) + " " + f1(PRE(x)); }).join(""); };
    var ra = line(RAt, -8, 520) + "C536 " + f1(RAt(530)) + " 548 " + f1(RAt(540) + 14) + " 550 " + f1((RAt(545) + PRE(545)) / 2) +
      "C548 " + f1(PRE(540) - 14) + " 536 " + f1(PRE(530)) + " 520 " + f1(PRE(520)) + back(-8, 520) + "Z";
    var lat = "M562 " + f1((RAt(562) + PRE(562)) / 2) + "C570 " + f1(RAt(570) + 4) + " 578 " + f1(RAt(580)) + " 586 " + f1(RAt(586)) +
      line(RAt, 586, 648).replace(/^M/, "L") + "L648 " + f1(PRE(648)) + back(586, 648) + "C578 " + f1(PRE(580)) + " 570 " + f1(PRE(570) - 4) + " 562 " + f1((RAt(562) + PRE(562)) / 2) + "Z";
    var RSN = { cap: "Lower intercostal nerve behind rectus abdominis", who: "T9 to T11, between rectus abdominis and the posterior rectus sheath → skin around the umbilicus",
      re: "^nomuscle$", view: { body: "abdomen" }, mus: [], palsy: "numbness or pain in the skin beside the umbilicus." };
    BP.paedrsb = {
      title: "Rectus sheath block in a small infant",
      alts: ALTS, altLabel: "Block",
      entry: [640, 54], target: [tx, ty], mm: 0.039, ori: ["Medial: towards the linea alba", "Lateral"],
      scanTitle: "Schematic of the rectus sheath just lateral to the umbilicus, small infant about 2.2 kg: transverse, 25 mm linear probe",
      recLab: RECLAB, injScale: 0.1, noStim: 1, no3d: 1, stimNote: STIM + " The landmark block relied on feeling the needle pass the anterior sheath and stop on the posterior sheath.", stim: RSB_STIM, pressNote: PRESS,
      dopNote: "Check with colour Doppler for the inferior epigastric vessels before the needle goes in: they may run in or beside the sheath. Their position here is schematic.",
      fascia: [
        { id: "inv", n: "Anterior rectus sheath", d: line(INV, 0, 640), t: "The first layer that gives, over the front of the muscle." },
        { id: "pre", n: "Deep surface of rectus abdominis", res: 8, d: line(PRE, 0, 640), t: "The tip leaves the back of the muscle. There is no separate layer to pierce here, only a slight give into the potential space on the posterior sheath: the target." }
      ],
      shapes: [
        { id: "ra", t: "muscle", n: "Rectus abdominis", l: "RECTUS", k: "path", d: ra, lx: 200, ly: 136, rec: "strong", c: 53,
          x: "2.45 ± 0.65 mm thick at the level of the umbilicus in 49 preterm infants weighing about 2.2 kg. The needle passes through it. Swelling within it means the tip is too shallow." },
        { id: "lat", t: "muscle", n: "Lateral abdominal muscles", l: "LAT", k: "path", d: lat, lx: 614, ly: 136, rec: "weak", c: 1,
          x: "External oblique, internal oblique and transversus abdominis, lateral to the rectus. Their aponeuroses form the rectus sheath. The width of the rectus and the position of its lateral edge are schematic." },
        { feel: ["Firm resistance: the posterior rectus sheath. Do not push through", 0.7, "hard"], id: "ps", t: "bone", n: "Posterior rectus sheath and peritoneum", l: "POSTERIOR SHEATH", k: "path", d: band(PSt, PSb, -8, 648), cortex: line(function (x) { return PSt(x) + 2.5; }, -8, 648) + line(function (x) { return PSb(x) - 2.5; }, -8, 648), lx: 150, ly: 202, avoid: 1, rec: "strong", c: 9,
          x: "The bright double line behind the muscle. It was seen in all 30 children scanned in one study, and its depth could not be predicted from the size of the child.",
          hit: ["Posterior sheath: stop", "The tip is on the posterior sheath: do not push through. The peritoneum and bowel lie beyond it. Withdraw slightly into the space between the sheath and the muscle."] },
        { feel: ["Stop: the tip is in the bowel", 0.3, "hard"], organ: ["#D6A08C", "#8C5446"], id: "bow", t: "muscle", n: "Bowel", l: "BOWEL", k: "path", d: "M60 300a120 66 0 1 0 240 0a120 66 0 1 0 -240 0ZM350 314a124 70 0 1 0 248 0a124 70 0 1 0 -248 0Z", lx: 180, ly: 304, avoid: 1, c: 1,
          x: "Bowel beneath the peritoneum. Its outline here is schematic. A 2026 review warns of peritoneal puncture and injury to the structures beneath during a rectus sheath block." },
        { id: "iea", t: "artery", n: "Inferior epigastric artery", l: "IEA", k: "circle", cx: ax, cy: ay, r: 7, lx: ax, ly: ay - 16, avoid: 1, rec: "strong", c: 1,
          x: "It may run in or beside the rectus sheath. Find it with colour Doppler before the needle goes in; large haematomas have been reported after rectus sheath blocks in adults. Its size and position here are schematic." },
        { id: "rn", t: "nerve", n: "Lower intercostal nerve behind rectus abdominis (T9–T11)", l: "T9–11", k: "circle", cx: nx, cy: ny, r: 3.5, lx: nx + 2, ly: ny + 18, bright: 1, rec: "weak", c: 1,
          m: "The skin around the umbilicus, T9 to T11, through its anterior cutaneous branch", s: "Not sought: a nerve stimulator has no role in this block",
          x: "The terminal parts of the lower intercostal nerves cross the sheath between rectus abdominis and the posterior sheath, then give the anterior cutaneous branches. Its size here is schematic.",
          r3: RSN }
      ],
      groove: band(PRE, PSt, 0, 640),
      zones: {
        air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the lateral end of the probe."],
        subcut: ["Skin and subcutaneous fat", "Over rectus abdominis. The anterior rectus sheath lies beneath."],
        tri: ["Within the rectus layer", "Advance through the muscle to its deep surface."],
        groove: ["Between rectus abdominis and the posterior sheath", "The potential space behind the muscle, where the nerves run. This is where the local anaesthetic should go: the muscle should lift off the sheath."],
        deep: ["Peritoneal cavity", "The tip has passed through the posterior sheath and the peritoneum. Withdraw at once."]
      },
      zoneNote: { ra: ["", "Advance through the muscle to its deep surface. "], lat: ["warn", "The tip is in the lateral muscles. Redirect medially, into rectus abdominis. "], bow: ["bad", "Stop. The tip is in the bowel. Withdraw at once. "] },
      wrongNote: "Withdraw into the space between rectus abdominis and the posterior sheath.",
      targetNote: "This is the target: between rectus abdominis and the posterior rectus sheath.",
      la: { "in": [tx, ty + 2, 70, 6] },
      consensus: CONS,
      refs: refs({ where: 9 }),
      avoidNote: "Before the needle goes in, find and name these. Check with colour Doppler for the inferior epigastric vessels; the posterior sheath and peritoneum lie just behind the target.",
      inj: {
        refuse: REFUSE,
        skin: "A skin wheal only. The target lies behind rectus abdominis.",
        tri: "The fluid stays in front of the posterior sheath but within the rectus layer. Advance to the deep surface of the muscle.", triZ: [],
        z: { ra: ["The fluid swells within rectus abdominis: the tip is too shallow. Advance to the deep surface of the muscle.", 16, 8],
          lat: ["The fluid swells in the lateral muscles. Redirect medially, into rectus abdominis.", 16, 8],
          bow: ["<b>Do not inject.</b> The tip is in the bowel. Withdraw at once.", 6, 4] },
        deep: "<b>Intraperitoneal injection.</b> The fluid pools among the bowel loops and gives no block. Withdraw into the space between the muscle and the posterior sheath.",
        good: { "in": "The fluid spreads between the muscle and the posterior sheath, and the muscle lifts off the sheath." },
        tail: "In 20 children, 0.1 mL/kg of levobupivacaine 0.25% placed on both sides gave sufficient analgesia for umbilical hernia repair."
      },
      steps: [
        { to: 12, say: "Small infant, about 2.2 kg. Linear probe, transverse just lateral to the umbilicus, then slid laterally to see the lateral part of the muscle. The needle enters in plane from the lateral end." },
        { to: "inv+3", pre: "Through skin and fat, then the ", fas: "inv", hold: 2600 },
        { to: "pre+3", pre: "Through the muscle to the ", fas: "pre", hold: 3200 },
        { to: "L", say: "The tip lies between the muscle and the posterior sheath. The inferior epigastric artery lies lateral to the path here: keep clear of it.", hold: 3200 },
        { say: "Aspirate, then inject 0.22 mL: 0.1 mL/kg of levobupivacaine 0.25% on this side, 0.25 mg/kg. The muscle should lift off the sheath.", inject: 1, vol: 0.22, hold: 4600 },
        { say: "Sources differ on the volume. RA-UK and ESRA-endorsed Plan A sheets: 0.1 to 0.3 mL/kg of levobupivacaine 0.25% each side (RA-UK: up to 20 mL). ESPA: 0.2 to 0.5 mL/kg per side. ESRA–ASRA: 0.25 to 0.75 mg/kg. Vienna group: 0.1 mL/kg of ropivacaine 0.75% each side, 0.75 mg/kg per side. Both sides at 0.1 mL/kg of 0.25% is 0.5 mg/kg in all.", hold: 7600 },
        { say: "The depth of the posterior sheath cannot be predicted from the size of the child: scan, do not guess. The epigastric vessels lie at and below the umbilicus: find them first.", hold: 5000 },
        { say: "For a midline incision, repeat on the other side. Now try it yourself: drag the needle and see what happens off target.", hold: 3600 }
      ],
      coverVol: 0.22,
      sv: { region: "Right side of the umbilical region", view: { body: "abdomen" }, blockView: { body: "abdomen" },
        level: ["Small infant, about 2.2 kg", "Rectus thickness from preterm infants at the umbilicus; skin and fat from neonates.", 53] },
      cover: {
        derm: { T9: "yes", T10: "yes", T11: "yes", T6: "part", T7: "part", T8: "part" }, skinTitle: "Dermatomes",
        dermL: [["T9–T11", "Skin around the umbilicus on this side: anterior cutaneous branches", "yes"],
          ["T6–T8", "Upper midline: depends on the level injected", "part"],
          ["Left", "The other side needs its own injection: a midline incision needs both sides", "no"],
          ["Lateral", "Lateral abdominal wall and back: not reached. This block reaches only the front of these dermatomes, beside the midline", "no"],
          ["Viscera", "Bowel and peritoneum: visceral pain is not covered", "no"]],
        groups: [],
        myoTitle: "Motor block",
        myo: [["Legs", "Leg movement", "Motor block less frequent than after a caudal", "no"], ["Bladder", "Passing urine", "Urinary retention less frequent than after a caudal", "no"]],
        myoNote: NOMUS,
        osteo: OSTEO, bones: {},
        view: { body: "abdomen" }, peel: { c: [-40, -191, 1050], r: 150, rg: "trunk" },
        level: ["Rectus sheath: T9 to T11 at the umbilicus", "The anterior cutaneous branches of the lower intercostal nerves cross the sheath. The block is described as covering T6 to T11, depending on the level injected.", 1],
        cites: { derm: [1, 9], myo: [14, 4] },
        note: note("The rectus thickness in the schematic is from preterm infants; the skin and fat depth is from neonates scanned over the lateral muscles.") }
    };
  })();

  /* ---------- paedilih: neonate, probe from the anterior superior iliac spine towards the umbilicus. Left lateral (spine), right medial ---------- */
  (function () {
    var INV = function (x) { return 46 + 2.06 * K + wv(x); }, IOt = function (x) { return INV(x) + 1.5; }, PRE = function (x) { return IOt(x) + 1.16 * K; },
      TAt = function (x) { return PRE(x) + 8; }, TAb = function (x) { return TAt(x) + 1.02 * K; }, PEb = function (x) { return TAb(x) + 6; };
    var AS = 46;   /* x of the spine's medial edge */
    var ix = f1(AS + 2.0 * K), hx = f1(AS + 3.9 * K), iy = f1(PRE(ix) + 4), hy = f1(PRE(hx) + 4), tx = 172, ty = f1(PRE(tx) + 4);
    var bone = "M-8 84L10 85C26 87 40 96 46 110C52 130 50 170 42 220C34 270 22 330 8 408H-8Z", cortex = "M10 85C26 87 40 96 46 110C52 130 50 170 42 220C34 270 22 330 8 408";
    var ili = line(function (x) { return TAb(x) + 0.5; }, 30, 200) + "C224 " + f1(TAb(206) + 22) + " 232 240 218 290C204 336 176 376 150 408H-8V300Z";
    var NV = function (who, palsy) { return { cap: "Branch of L1 between internal oblique and transversus abdominis", who: who, re: "^nomuscle$", view: { body: "groin" }, mus: [], palsy: palsy }; };
    BP.paedilih = {
      title: "Ilioinguinal–iliohypogastric block in a neonate",
      alts: ALTS, altLabel: "Block",
      entry: [640, 52], target: [tx, ty], mm: 0.039, ori: ["Lateral: anterior superior iliac spine", "Medial: towards the umbilicus"],
      scanTitle: "Schematic medial to the anterior superior iliac spine, neonate about 2.2 kg: probe pointing at the umbilicus, 25 mm linear probe",
      recLab: RECLAB, injScale: 0.1, noStim: 1, no3d: 1, stimNote: STIM + " The older landmark block relied on a “fascial click” instead.", stim: ILIH_STIM, pressNote: PRESS,
      dopNote: "Scan the needle path in colour before the needle goes in. No named vessel is drawn in this view.",
      fascia: [
        { id: "inv", n: "External oblique aponeurosis", d: line(INV, 0, 640), t: "Near the iliac spine external oblique is a thin aponeurosis. Passing it gives the “fascial click” of the landmark block." },
        { id: "pre", n: "Fascia between internal oblique and transversus abdominis", d: line(PRE, 0, 640), t: "The tip now lies in the plane where the ilioinguinal and iliohypogastric nerves run, the target." }
      ],
      shapes: [
        { id: "io", t: "muscle", n: "Internal oblique", l: "IO", k: "path", d: band(IOt, PRE, 40, 648), lx: 470, ly: 118, rec: "strong", c: 8,
          x: "The first muscle under the aponeurosis, 1.16 mm thick in neonates. In 62 children, 29% of landmark injections ended inside it." },
        { id: "ta", t: "muscle", n: "Transversus abdominis", l: "TA", k: "path", d: band(TAt, TAb, 40, 648), lx: 470, ly: 156, rec: "strong", c: 8,
          x: "The deeper muscle, 1.02 mm thick in neonates. The nerves lie on its surface. In 62 children, 26% of landmark injections ended inside it." },
        { id: "ili", t: "muscle", n: "Iliacus", l: "ILIACUS", k: "path", d: ili, lx: 110, ly: 250, avoid: 1, rec: "weak", c: 22,
          x: "Beneath transversus abdominis beside the bone, with the femoral nerve close by. In 62 children, 18% of landmark injections ended in iliacus. Its outline here is schematic." },
        { feel: ["Stop: the peritoneum lies here, with bowel beyond it", 0.55, "hard"], id: "per", t: "bone", n: "Peritoneum, with bowel beneath", l: "PERITONEUM", k: "path", d: band(TAb, PEb, 200, 648), cortex: line(function (x) { return TAb(x) + 2; }, 200, 648), lx: 560, ly: 186, avoid: 1, rec: "weak", c: 22,
          x: "A bright line beneath transversus abdominis. In 62 children, 2% of landmark injections reached the peritoneum.",
          hit: ["Peritoneum: stop", "The tip has passed transversus abdominis to the peritoneum. Withdraw to the surface of transversus abdominis."] },
        { feel: ["Stop: the tip is in the bowel", 0.3, "hard"], organ: ["#D6A08C", "#8C5446"], id: "bow", t: "muscle", n: "Bowel", l: "BOWEL", k: "path", d: "M262 292a96 62 0 1 0 192 0a96 62 0 1 0 -192 0ZM470 300a82 64 0 1 0 164 0a82 64 0 1 0 -164 0Z", lx: 358, ly: 296, avoid: 1, c: 41,
          x: "Bowel beneath the peritoneum. Its outline here is schematic. Colonic puncture has been reported during an ilioinguinal block in a child." },
        { id: "asis", t: "bone", n: "Anterior superior iliac spine", l: "ASIS", k: "path", d: bone, cortex: cortex, lx: 18, ly: 160, rec: "strong", c: 21,
          x: "A bright curved line with a shadow beyond it, at the lateral end of the probe. One end of the probe rests on it.",
          hit: ["Bone contact: iliac spine", "The tip is on the iliac bone. Withdraw slightly and redirect medially: the nerves lie a few millimetres medial to the spine."] },
        { id: "iin", t: "nerve", n: "Ilioinguinal nerve", l: "II", k: "circle", cx: ix, cy: iy, r: 3.5, lx: ix, ly: iy - 13, bright: 1, rec: "strong", c: 20,
          m: "The skin of the groin, the upper inner thigh and the front of the scrotum or labia", s: "Not sought: a nerve stimulator has no role in this block",
          x: "The nerve nearer the spine: 2.0 ± 0.7 mm from it on the right in neonatal cadavers with a mean weight of 2.2 kg. Its size here is schematic.",
          r3: NV("Ilioinguinal nerve (L1) → skin of the groin and the front of the scrotum or labia", "numbness or pain in the groin.") },
        { id: "ihn", t: "nerve", n: "Iliohypogastric nerve", l: "IH", k: "circle", cx: hx, cy: hy, r: 3.5, lx: hx, ly: hy - 13, bright: 1, rec: "strong", target: 1, c: 20,
          m: "The skin above the pubis and over the side of the buttock", s: "Not sought: a nerve stimulator has no role in this block",
          x: "The nerve further from the spine: 3.9 ± 1.0 mm from it on the right in the same cadavers. The two nerves lie within a few millimetres of each other, so they are blocked together. Its size here is schematic.",
          r3: NV("Iliohypogastric nerve (L1) → skin above the pubis and over the side of the buttock", "numbness above the pubis.") }
      ],
      groove: band(PRE, TAt, 40, 640),
      zones: {
        air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the medial (umbilical) end of the probe."],
        subcut: ["Skin and subcutaneous fat", "About 2 mm thick in neonates. The external oblique aponeurosis lies beneath."],
        tri: ["Between the aponeurosis and internal oblique", "Advance through internal oblique."],
        groove: ["Plane between internal oblique and transversus abdominis", "The ilioinguinal and iliohypogastric nerves run here, beside the iliac spine. This is where the local anaesthetic should go."],
        deep: ["Beyond transversus abdominis", "The tip has passed the abdominal wall. Withdraw at once to the surface of transversus abdominis."]
      },
      zoneNote: { io: ["", "Advance through internal oblique to the plane beneath it. "], ta: ["warn", "The tip is inside transversus abdominis. Withdraw slightly to its surface. "], ili: ["bad", "The tip is in iliacus, near the femoral nerve. Withdraw. "], bow: ["bad", "Stop. The tip is in the bowel. Withdraw at once. "] },
      wrongNote: "Withdraw into the plane between internal oblique and transversus abdominis.",
      targetNote: "This is the target: the plane between internal oblique and transversus abdominis, beside the two nerves.",
      la: { "in": [120, ty + 2, 80, 7] },
      consensus: CONS,
      refs: refs({ cons: 8, where: 8 }),
      avoidNote: "Before the needle goes in, find and name these. Iliacus and the femoral nerve lie beneath the plane beside the bone; the peritoneum and bowel lie beneath it medially.",
      inj: {
        refuse: REFUSE,
        skin: "A skin wheal, above the external oblique aponeurosis. In 62 children, 2% of landmark injections ended in the subcutaneous tissue." + C(22),
        tri: "The fluid stays between the aponeurosis and internal oblique. Advance through internal oblique to the plane beneath it.", triZ: [],
        z: { io: ["The fluid swells inside internal oblique, where 29% of landmark injections ended. Advance through the fascia beneath it." + C(22), 18, 7],
          ta: ["The fluid swells inside transversus abdominis, where 26% of landmark injections ended. Withdraw slightly to its surface." + C(22), 18, 7],
          ili: ["The fluid is in iliacus, close to the femoral nerve, where 18% of landmark injections ended." + C(22) + " Leg weakness followed 8.8% of ilioinguinal blocks in one series." + C(24) + " Withdraw.", 16, 10],
          bow: ["<b>Do not inject.</b> The tip is in the bowel. Withdraw at once. Colonic puncture has been reported during an ilioinguinal block in a child." + C(41), 6, 4] },
        deep: "<b>Do not inject.</b> The tip has passed the abdominal wall, towards the peritoneum and bowel. In 62 children, 2% of landmark injections reached the peritoneum." + C(22) + " Withdraw to the plane.",
        far: [90, "The fluid is in the right plane but medial to the nerves. Redirect towards the iliac spine: in neonates the nerves lie within about 4 mm of it." + C(20)],
        good: { "in": "The fluid opens the plane between internal oblique and transversus abdominis and surrounds both nerves." },
        tail: "In the dose-finding study, 0.075 mL/kg of levobupivacaine 0.25% was enough under ultrasound." + C(11) + " The randomised trial used 0.19 mL/kg, injected until both nerves were surrounded."
      },
      steps: [
        { to: 12, say: "Neonate, about 2.2 kg. Linear probe with one end on the anterior superior iliac spine, pointing at the umbilicus. The needle enters in plane from the umbilical end." },
        { to: "inv+3", pre: "Through skin and fat, then the ", fas: "inv", hold: 2800 },
        { to: "pre+3", pre: "Through internal oblique, then the ", fas: "pre", hold: 3000 },
        { to: "L", say: "The tip lies in the plane beside the iliohypogastric nerve. In neonates the ilioinguinal nerve lies about 2 mm from the spine and the iliohypogastric nerve about 3 to 4 mm.", hold: 3800 },
        { say: "Aspirate, then inject 0.42 mL: 0.19 mL/kg of levobupivacaine 0.25%, the mean volume in the ultrasound trial, until both nerves are surrounded. That is 0.48 mg/kg. The trial included children from 1 month of age.", inject: 1, vol: 0.42, hold: 5200 },
        { say: "Sources differ on the volume. ESPA: 0.1 to 0.2 mL/kg with ultrasound, 0.3 to 0.5 mL/kg by landmarks. Vienna group: 0.2 mL/kg of ropivacaine 0.75%, 1.5 mg/kg. A 1996 plasma-level study: no more than 1.25 mg/kg of bupivacaine under 15 kg. ESRA–ASRA does not name this block. 0.075 mL/kg was enough in a dose-finding study.", hold: 7600 },
        { say: "After landmark blocks, the fluid surrounded the nerves in only 14% of children. The rest lay in the muscles, in iliacus or, in 2%, at the peritoneum.", hold: 5400 },
        { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
      ],
      coverVol: 0.42,
      sv: { region: "Right groin", view: { body: "groin" }, blockView: { body: "groin" },
        level: ["Neonate, about 2.2 kg", "Nerve positions from neonatal cadavers; layer thicknesses from neonates scanned with ultrasound.", 20] },
      cover: {
        nerves: { "Iliohypogastric nerve (L1)": "yes", "Ilioinguinal and genitofemoral nerves (L1, L2)": "part" }, skinTitle: "Cutaneous nerves",
        dermL: [["IH", "Skin above the pubis and the inguinal incision: iliohypogastric nerve", "yes"],
          ["II", "Groin and the front of the scrotum or labia: ilioinguinal nerve", "yes"],
          ["GF", "Part of the scrotum and the spermatic cord: genitofemoral nerve, not blocked", "no"],
          ["Sac", "Traction on the hernial sac or the cord can still cause a response", "no"]],
        groups: [],
        myoTitle: "Motor block",
        myo: [["Femoral", "Knee extension (quadriceps)", "Leg weakness in 8.8% after ilioinguinal block, from spread to the femoral nerve", "part"], ["Legs", "Other leg movement", "Motor block less frequent than after a caudal", "no"]],
        myoNote: "No muscle is tinted. The femoral nerve is not a target: quadriceps weakness follows when the fluid reaches it, for example after an injection into iliacus. " + NOMUS.split(". ")[0] + ".",
        osteo: OSTEO, bones: {},
        view: { body: "groin" }, peel: { c: [-98, -165, 905], r: 150, rg: "trunk" },
        level: ["L1: two branches side by side", "In neonates the two nerves lie within a few millimetres of each other beside the iliac spine, so they are blocked together. The genitofemoral nerve is not.", 20],
        cites: { derm: [20, 8], myo: [24, 14] },
        note: note("In neonatal cadavers the ilioinguinal nerve lay about 2 mm, and the iliohypogastric nerve about 4 mm, from the iliac spine.") }
    };
  })();

  /* ---------- paedql: child, flank at the level of the umbilicus, lateral approach. Left posterior, right anterior.
     No paediatric depth measurement was found: the depths below are illustrative. mm 0.0594 ---------- */
  (function () {
    var PRE = "M0 160C60 163 150 171 220 183C240 187 252 190 262 193C276 188 292 182 306 179C322 176 340 174 380 174C460 173 560 173 640 173";
    var tx = 290, ty = 197;
    var QLN = { cap: "Nerves on the front of quadratus lumborum", who: "Subcostal and iliohypogastric nerves (T12, L1) → skin of the lower abdomen and groin",
      re: "^nomuscle$", view: { body: "flank" }, mus: [], palsy: "numbness or pain of the lower abdominal wall and groin." };
    BP.paedql = {
      title: "Lateral quadratus lumborum block in a child",
      alts: ALTS, altLabel: "Block",
      entry: [640, 52], target: [tx, ty], mm: 0.0594, ori: ["Posterior", "Anterior"], up: 0,
      scanTitle: "Schematic of the flank at the level of the umbilicus, child about 17 kg: transverse, 38 mm linear probe. Depths illustrative: no paediatric measurement was found",
      recLab: RECLAB, noStim: 1, no3d: 1, stimNote: STIM + " There is no landmark version of this block.", stim: QL_STIM, pressNote: PRESS,
      dopNote: "Scan the needle path in colour before the needle goes in. A 2026 review lists intravascular injection among the complications of this block.",
      fascia: [
        { id: "inv", n: "Deep fascia over external oblique and latissimus dorsi", d: "M0 80C160 79 320 80 480 81C560 81 600 80 640 80", t: "The first layer under the skin and fat of the flank." },
        { id: "pre", n: "Posterior aponeurosis of transversus abdominis", d: PRE, t: "Transversus abdominis tapers into this aponeurosis at the border of quadratus lumborum. In the trial technique the tip just passes through it." }
      ],
      shapes: [
        { id: "ld", t: "muscle", n: "Latissimus dorsi", l: "LD", k: "path", d: "M-8 80.5H0C100 80.5 220 81 280 82C300 83 312 86 318 90C300 100 280 108 250 114C180 120 90 121 0 121H-8Z", lx: 120, ly: 104, rec: "weak", c: 1,
          x: "The posterior muscle of the flank. In a posterior position the needle may pass through it instead of the lateral muscles." },
        { id: "eo", t: "muscle", n: "External oblique", l: "EO", k: "path", d: "M300 98C320 88 350 81 380 80.5C470 80.5 560 80.5 648 80.5V118C560 118 470 118.5 380 118.5C350 117 326 112 300 98Z", lx: 520, ly: 101, rec: "strong", c: 1,
          x: "The outermost of the three lateral muscles. Follow the three posteriorly until they taper." },
        { id: "io", t: "muscle", n: "Internal oblique", l: "IO", k: "path", d: "M236 136C260 126 300 119 360 117.5C460 117 560 117 648 117V151C560 151 460 151 380 151C320 151 280 146 236 136Z", lx: 520, ly: 136, rec: "strong", c: 1,
          x: "The middle muscle. Posteriorly it tapers into the aponeurosis that joins the thoracolumbar fascia." },
        { id: "ta", t: "muscle", n: "Transversus abdominis", l: "TA", k: "path", d: "M330 168C350 157 370 151 400 150.5C480 150.5 560 150.5 648 150.5V171H640C560 171 460 171 380 172C356 172 340 170 330 168Z", lx: 520, ly: 164, rec: "strong", c: 29,
          x: "The deepest lateral muscle. Its terminal part, tapering beside quadratus lumborum, is the landmark of the lateral approach." },
        { id: "ql", t: "muscle", n: "Quadratus lumborum", l: "QL", k: "path", d: "M-8 166H0C60 168 150 176 220 188C238 191 250 194 258 197C254 214 240 236 222 262C200 300 186 350 176 408H-8Z", lx: 90, ly: 270, rec: "strong", c: 1,
          x: "Beside the transverse process (not in this view), behind the kidney. The target is its anterolateral border. Its size and depth here are illustrative." },
        { feel: ["Firm resistance: transversalis fascia, the deep limit", 0.6, "hard"], id: "tf", t: "bone", n: "Transversalis fascia", l: "TF", k: "path", d: "M648 176.5L380 177.5C360 177.5 350 178.5 344 180.5C330 191.5 316 205.5 300 219.5C286 229.5 270 233.5 250 235.5L222 240L224 248C270 242 290 238 305 228C321 214 335 200 349 188C355 186 362 185 380 185L648 184Z", cortex: "M648 179L380 180C360 180 350 181 345 183C331 194 317 208 301 222C287 232 270 236 250 238L226 242", lx: 338, ly: 222, rec: "strong", c: 29,
          x: "The deep limit of the target. The trial injected between the aponeurosis of transversus abdominis and this fascia. Beyond it lie the kidney and, anteriorly, the peritoneum.",
          hit: ["Transversalis fascia", "This is the deep limit. Withdraw slightly: the injection goes just superficial to it, at the border of quadratus lumborum."] },
        { feel: ["Stop: the peritoneum lies here, with bowel beyond it", 0.55, "hard"], id: "per", t: "bone", n: "Peritoneum", l: "PERITONEUM", k: "path", d: "M648 183L380 184C372 184 368 186 366 190C378 214 392 250 402 300C410 340 414 380 416 408H424C422 380 418 340 410 298C400 248 386 212 374 189L648 189Z", cortex: "M648 186L380 187C372 187 370 189 370 191C382 214 396 250 406 300C413 340 417 380 420 408", lx: 560, ly: 202, avoid: 1, rec: "strong", c: 1,
          x: "A bright line beneath the lateral muscles that turns deep, in front of the kidney. A 2026 review lists intraperitoneal injection among the complications of this block.",
          hit: ["Peritoneum: stop", "The tip is at the peritoneum, anterior to the target. Withdraw and redirect posteriorly, to the border of quadratus lumborum."] },
        { feel: ["Stop: the tip is in the kidney", 0.4, "hard"], organ: ["#7A3340", "#3A141B"], id: "kid", t: "muscle", n: "Kidney (lower pole)", l: "KIDNEY", k: "ellipse", cx: 300, cy: 318, rx: 94, ry: 56, lx: 300, ly: 322, avoid: 1, rec: "strong",
          x: "In front of quadratus lumborum, deep to the transversalis fascia. Its size and position here are schematic, and no paediatric measurement of its distance from the target was found." },
        { feel: ["Stop: the tip is in the bowel", 0.3, "hard"], organ: ["#D6A08C", "#8C5446"], id: "bow", t: "muscle", n: "Bowel", l: "BOWEL", k: "ellipse", cx: 540, cy: 290, rx: 84, ry: 52, lx: 540, ly: 294, avoid: 1, c: 1,
          x: "Bowel in front of the peritoneum. Its outline here is schematic." },
        { id: "qn", t: "nerve", n: "Subcostal and iliohypogastric nerves (T12, L1)", l: "T12–L1", k: "circle", cx: 262, cy: 216, r: 4, lx: 238, ly: 222, bright: 1, rec: "weak", c: 1,
          m: "The skin of the lower abdominal wall and the groin", s: "Not sought: a nerve stimulator has no role in this block",
          x: "The anterior rami of the lower thoracic and upper lumbar nerves cross the front of quadratus lumborum before entering the abdominal wall. Their position here is schematic; the spread towards them varies.",
          r3: QLN }
      ],
      groove: PRE + "L640 178L380 179C360 179 350 180 344 182C330 193 316 207 300 221C286 231 270 235 250 237L236 210L230 196C180 186 90 172 0 170Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the anterior end of the probe."],
        subcut: ["Skin and subcutaneous fat", "The flank. The lateral muscles lie beneath."],
        tri: ["Between the muscle layers", "Fat and the aponeuroses of the flank muscles. Advance to just beneath the aponeurosis of transversus abdominis."],
        groove: ["Deep to the aponeurosis of transversus abdominis", "The plane beneath the aponeurosis. The target is its posterior end, at the anterolateral border of quadratus lumborum and superficial to the transversalis fascia."],
        deep: ["Beyond the transversalis fascia", "Retroperitoneal fat around the kidney, or the peritoneal cavity in front of it. Withdraw at once."]
      },
      zoneNote: { ld: ["", "Keep advancing. "], eo: ["", "Keep advancing through the lateral muscles. "], io: ["", "Keep advancing through the lateral muscles. "], ta: ["", "Advance to its tapering end, beside quadratus lumborum. "],
        ql: ["warn", "The tip is inside quadratus lumborum. Withdraw to its anterolateral border. "], kid: ["bad", "Stop. The tip is in the kidney. Withdraw at once. "], bow: ["bad", "Stop. The tip is in the bowel. Withdraw at once. "] },
      wrongNote: "Withdraw to the anterolateral border of quadratus lumborum.",
      targetNote: "This is the target: the anterolateral border of quadratus lumborum, deep to the aponeurosis of transversus abdominis.",
      la: { "in": [tx, ty + 8, 46, 20] },
      consensus: "No consensus list of structures exists for this block in children. An international consensus on names treats the posterior TAP block and the lateral quadratus lumborum block as one block, and prefers the second name.",
      refs: refs({ cons: 16, where: 29 }),
      avoidNote: "Before the needle goes in, find and name these. The kidney lies deep to the target, the peritoneum and bowel anteriorly.",
      inj: {
        refuse: REFUSE,
        skin: "A skin wheal only.",
        tri: "The fluid stays between the muscle layers, above the aponeurosis of transversus abdominis. Advance until the tip just passes through it, at the border of quadratus lumborum.", triZ: [],
        z: { ld: ["The fluid swells inside latissimus dorsi. Advance to the border of quadratus lumborum.", 22, 10],
          eo: ["The fluid swells inside external oblique. Advance through the lateral muscles.", 22, 10],
          io: ["The fluid swells inside internal oblique. Advance through the lateral muscles.", 22, 10],
          ta: ["The fluid swells inside transversus abdominis. Advance to its tapering end, beside quadratus lumborum.", 20, 9],
          ql: ["The fluid swells inside quadratus lumborum. In a trial in children aged 1 to 6 years, injection into the muscle meant more rescue analgesia than the transmuscular approach (48.1% against 18.5%) but less quadriceps weakness (3.7% against 29.6%)." + C(25) + " Withdraw to its border.", 20, 12],
          kid: ["<b>Do not inject.</b> The tip is in the kidney. Withdraw at once.", 5, 3],
          bow: ["<b>Do not inject.</b> The tip is in the bowel. Withdraw at once.", 6, 4] },
        deep: "<b>Do not inject.</b> The tip is beyond the transversalis fascia, near the kidney or in the peritoneal cavity. A 2026 review lists intraperitoneal injection among the complications of this block." + C(1) + " Withdraw.",
        medial: [236, "The fluid spreads behind quadratus lumborum: this is the posterior approach. This model shows the lateral approach, at the anterolateral border of the muscle." + C(1)],
        far: [80, "The fluid lies under transversus abdominis, anterior to quadratus lumborum. Redirect posteriorly, to the border of the muscle."],
        good: { "in": "The fluid spreads at the anterolateral border of quadratus lumborum, deep to the aponeurosis of transversus abdominis, along the surface of the muscle and not within it." },
        tail: "In 90 children having orchidopexy, 0.4 mL/kg of bupivacaine 0.25% placed here gave lower pain scores than a block the authors called posterior TAP (mean FLACC 0.7 against 2.74)."
      },
      steps: [
        { to: 14, say: "Child, about 17 kg. Linear probe, transverse at the level of the umbilicus, moved posteriorly until transversus abdominis tapers beside quadratus lumborum. The needle enters in plane from the anterior end. The depths drawn are illustrative." },
        { to: "inv+3", pre: "Through skin and fat, then the ", fas: "inv", hold: 2600 },
        { to: "pre+3", pre: "Through the lateral muscles, then the ", fas: "pre", hold: 3200 },
        { to: "L", say: "The tip lies at the anterolateral border of quadratus lumborum, deep to the aponeurosis and superficial to the transversalis fascia. The kidney lies beyond.", hold: 3600 },
        { say: "Aspirate, then inject 6.8 mL: 0.4 mL/kg, the volume used in the trial. The fluid should spread along the surface of the muscle, not within it.", inject: 1, vol: 6.8, hold: 5200 },
        { say: "Sources differ on the dose. This trial: 0.4 mL/kg of bupivacaine 0.25%, 1 mg/kg. RA-UK Plan A poster: 0.2 to 0.5 mL/kg of levobupivacaine 0.25%, up to 20 mL. ESRA-endorsed Plan A sheet: 0.5 mL/kg, up to 20 mL, at least 0.3 mL/kg. ESRA–ASRA: 0.25 to 0.75 mg/kg for fascial plane blocks; this block is not named.", hold: 7600 },
        { say: "Both sides at 0.5 mL/kg of 0.25% is 2.5 mg/kg, the maximum dose, with nothing left for the surgeon. Count every source of local anaesthetic.", hold: 5200 },
        { say: "Sources differ on the end point. This trial placed the tip deep to the transversus aponeurosis, on the transversalis fascia, as drawn. The RA-UK and ESRA-endorsed Plan A sheets place it deep to the internal oblique aponeurosis but superficial to the transversus aponeurosis, at the lateral border of quadratus lumborum.", hold: 7600 },
        { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
      ],
      coverVol: 6.8,
      sv: { region: "Right flank and lower abdomen", view: { body: "flank" }, blockView: { body: "flank" },
        level: ["Child, about 17 kg", "The median weights in the trial were 16 and 18 kg. No paediatric depth measurement was found for this block.", 29] },
      cover: {
        derm: { T10: "yes", T11: "yes", T12: "yes", L1: "yes", T6: "part", T7: "part", T8: "part", T9: "part" }, skinTitle: "Dermatomes",
        dermL: [["T10–L1", "Lower abdomen and groin: the anterior rami of the lower thoracic and first lumbar nerves", "yes"],
          ["T6–T9", "Upper abdomen and flank: variable, depending on the approach and the spread", "part"],
          ["Viscera", "Lateral and posterior approaches give mainly somatic analgesia of the abdominal wall", "no"],
          ["Back", "Skin of the back (posterior rami): the cited sources describe analgesia of the abdominal wall only", "no"]],
        groups: [],
        myoTitle: "Motor block",
        myo: [["Femoral", "Knee extension (quadriceps)", "Weakness from spread to the lumbar plexus, reported mainly with the anterior approach: 29.6% after a transmuscular block, 3.7% after injection into the muscle", "part"],
          ["Legs", "Other leg movement", "Usually spared", "no"]],
        myoNote: "No muscle is tinted. " + NOMUS.split(". ")[0] + ". Lumbar plexus spread is more likely with the anterior approach than with this lateral one.",
        osteo: OSTEO, bones: {},
        view: { body: "flank" }, peel: { c: [-100, -80, 1005], r: 190, rg: "trunk" },
        level: ["Lateral approach: T10 to L1", "Lateral and posterior approaches give a more limited, mainly somatic spread than the anterior approach, which more often reaches the paravertebral space.", 1],
        cites: { derm: [1], myo: [25, 1] },
        note: note("No paediatric measurement of the depth of this block was found: the schematic depths are illustrative.") }
    };
  })();
})();
/* ---------- Right-hand panel drawings (svFig): original illustrations of a child's anatomy, block by block.
   Each shows only the anatomy that block needs. data-k ids match the player's shape ids. Proportions illustrative except where stated:
   the neonatal layer thicknesses follow Ofri 2018 (ref 52) and Nagel 2021 (ref 53); the nerve distances from the iliac spine follow
   van Schoor 2005 (ref 20). Added 6 December 2026, draft for clinical sign-off. ---------- */
(function () {
  var BP = window.NORA_BP; if (!BP) return;
  function r(v) { return Math.round(v * 10) / 10; }
  /* a smooth curve through points (Catmull-Rom), sampled densely, so that layers can be drawn as true offsets of one surface */
  function cr(P, n) { n = n || 12; var o = [], i, k; for (i = 0; i < P.length - 1; i++) { var a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || P[i + 1];
      for (k = 0; k < n; k++) { var t = k / n, t2 = t * t, t3 = t2 * t;
        o.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
          0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } }
    o.push(P[P.length - 1]); return o; }
  function off(D, d) { var N = D.length - 1; return D.map(function (p, i) { var a = D[Math.max(0, i - 1)], b = D[Math.min(N, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1, dd = typeof d === "function" ? d(i / N) : d; return [p[0] - ty / L * dd, p[1] + tx / L * dd]; }); }
  function seg(D, u0, u1) { var N = D.length - 1; return D.slice(Math.round(u0 * N), Math.round(u1 * N) + 1); }
  function pl(P, z) { return P.map(function (p, i) { return (i ? "L" : "M") + r(p[0]) + " " + r(p[1]); }).join("") + (z ? "Z" : ""); }
  function band(D, d0, d1, u0, u1) { u0 = u0 || 0; u1 = u1 == null ? 1 : u1; return pl(seg(off(D, d0), u0, u1)) + pl(seg(off(D, d1), u0, u1).reverse()).replace("M", "L") + "Z"; }
  function line(D, d, u0, u1) { return pl(seg(off(D, d), u0 || 0, u1 == null ? 1 : u1)); }
  function at(D, u, d) { return off(D, d)[Math.round(u * (D.length - 1))]; }
  function lens(D, mid, h, u0, u1) { var f = function (s) { return function (u) { var v = (u - u0) / (u1 - u0); v = Math.max(0, Math.min(1, v)); return mid + s * h * Math.sin(Math.PI * v); }; }; return band(D, f(-1), f(1), u0, u1); }
  function T(x, y, t, o) { o = o || {}; return '<text x="' + r(x) + '" y="' + r(y) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.f ? ' fill="' + o.f + '"' : "") + (o.s ? ' font-size="' + o.s + '"' : "") + (o.w ? ' font-weight="700"' : "") + ">" + t + "</text>"; }
  function Ld(p, x, y) { return '<path d="M' + r(p[0]) + " " + r(p[1]) + "L" + r(x) + " " + r(y) + '" stroke="#8B96AB" stroke-width=".8" fill="none"/>'; }
  function P(d, fill, o) { o = o || {}; return '<path d="' + d + '" fill="' + fill + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.w || 1) + '"' : "") + (o.op ? ' fill-opacity="' + o.op + '"' : "") + (o.da ? ' stroke-dasharray="' + o.da + '"' : "") + "/>"; }
  function S(d, col, w, da) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 1.4) + '"' + (da ? ' stroke-dasharray="' + da + '"' : "") + ' stroke-linecap="round"/>'; }
  function K(k, s) { return '<g data-k="' + k + '">' + s + "</g>"; }
  function NDL(a, b) { return S("M" + r(a[0]) + " " + r(a[1]) + "L" + r(b[0]) + " " + r(b[1]), "#E6EAF2", 2.4) + '<circle cx="' + r(b[0]) + '" cy="' + r(b[1]) + '" r="2.6" fill="#FFC61A"/>'; }
  function PROBE(D, u0, u1) { return P(band(D, -19, -3, u0, u1), "#3A4356", { s: "#8B96AB", w: 1 }); }
  function nerveDot(p, rr) { return '<circle cx="' + r(p[0]) + '" cy="' + r(p[1]) + '" r="' + (rr || 4) + '" fill="#F6C445" stroke="#8A6A10"/>'; }
  function SVG(lab, body) { return '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + lab + '"><rect width="640" height="400" fill="#0B1020"/><g font-family="monospace" font-size="11" fill="#C9D2E3">' + body + "</g></svg>"; }
  var SKIN = "#C99A86", FAT = "#DDB564", MUS = "#8E3B46", MUS2 = "#A2505A", FAS = "#E8E2D0", NRV = "#F6C445", ART = "#D8402F", VEN = "#3564CC", BONE = "#EFE6CF", LA = "#1FC8B4", BOW = "#D6A08C", BOWE = "#8C5446";
  /* the abdominal wall as a stack of offsets from the skin surface D; o = [[name, d0, d1, fill, key], ...] */
  function wall(D, o, u0, u1) { return o.map(function (L) { var s = P(band(D, L[1], L[2], u0, u1), L[3], L[5] || {}); return L[4] ? K(L[4], s) : s; }).join(""); }
  function loops(C) { return C.map(function (c) { return '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="' + c[3] + '" fill="' + BOW + '" fill-opacity=".38" stroke="' + BOWE + '" stroke-width="1.4"/><ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + r(c[2] * 0.45) + '" ry="' + r(c[3] * 0.3) + '" fill="none" stroke="' + BOWE + '" stroke-width=".9" stroke-dasharray="3 3"/>'; }).join(""); }

  /* ===== paedtap: neonate about 2.4 kg. View 1, transverse section of the right flank; view 2, the flank from the right side ===== */
  (function () {
    var D = cr([[10, 272], [70, 184], [160, 128], [270, 100], [390, 98], [500, 120], [590, 164], [646, 206]]);
    /* px from the skin: skin and fat 2.06 mm, external oblique 1.02, internal oblique 1.16, transversus abdominis 1.02 (Ofri 2018), at about 11.5 px per mm; plane opened 3 px */
    var L = [["skin", 0, 5, SKIN], ["fat", 5, 24, FAT, 0, { op: ".45" }], ["EO", 24, 36, MUS, "eo", { s: "#B5586A", w: .6 }], ["IO", 36, 49, MUS2, "io", { s: "#C06A78", w: .6 }], ["TA", 52, 64, MUS, "ta", { s: "#B5586A", w: .6 }]];
    var plane = 50.5, tu = 0.5, tg = at(D, tu, plane);
    var v1 = '<g data-view="section" data-vl="Section">' +
      T(14, 22, "Lateral TAP block · neonate, about 2.4 kg", { f: "#fff", s: 12 }) + T(626, 22, "transverse section, right flank", { a: "end" }) + T(626, 38, "posterior ←   → anterior", { a: "end" }) +
      wall(D, L) + S(line(D, plane), FAS, 1.2, "4 3") +
      K("per", S(line(D, 66), FAS, 2.2)) +
      K("bow", loops([[200, 250, 52, 34], [318, 232, 56, 36], [440, 246, 54, 34], [262, 318, 54, 34], [392, 322, 56, 34], [520, 312, 42, 30]])) +
      K("tn", nerveDot(at(D, 0.3, plane)) + nerveDot(at(D, 0.46, plane)) + nerveDot(at(D, 0.64, plane))) +
      '<g class="spread">' + P(lens(D, plane, 6, 0.36, 0.64), LA, { op: ".85" }) + Ld(at(D, 0.58, plane + 4), 600, 382) + T(626, 386, "local anaesthetic opens the plane", { a: "end", f: LA }) + "</g>" +
      PROBE(D, 0.39, 0.61) + T(330, 62, "probe on the mid-axillary line", { a: "middle" }) +
      NDL(at(D, 0.7, -34), tg) + Ld(at(D, 0.66, -10), 560, 62) + T(626, 62, "needle, in plane", { a: "end" }) + T(626, 76, "from anterior", { a: "end" }) +
      Ld(at(D, 0.1, 3), 96, 90) + T(14, 86, "skin and fat") +
      Ld(at(D, 0.13, 30), 120, 108) + T(14, 104, "external oblique") +
      Ld(at(D, 0.17, 43), 120, 126) + T(14, 122, "internal oblique") +
      Ld(at(D, 0.21, plane), 140, 144) + T(14, 140, "TAP plane (target)", { f: "#fff" }) +
      Ld(at(D, 0.25, 58), 150, 162) + T(14, 158, "transversus abdominis") +
      Ld(at(D, 0.78, 66), 590, 216) + T(626, 230, "peritoneum", { a: "end" }) +
      Ld(at(D, 0.64, plane + 4), 560, 262) + T(626, 266, "T10–T12 nerves", { a: "end", f: NRV }) + T(626, 280, "cut across in the plane", { a: "end" }) +
      T(318, 236, "bowel", { a: "middle" }) +
      "</g>";
    /* view 2: right flank from the side, external and internal oblique cut away in a window over transversus abdominis */
    var cm = "M30 92C140 100 230 120 300 124C380 126 450 112 520 96C560 86 600 72 630 58", ic = "M24 344C120 332 220 316 300 314C380 314 440 326 490 346";
    var win = "M130 150C126 142 132 136 142 136H468C478 136 484 142 482 152L476 286C476 296 470 300 460 300H146C136 300 130 294 130 286Z";
    var fib = ""; for (var y = 146; y < 296; y += 9) fib += "M134 " + y + "H478";
    var nv = function (y0, y1, lab) { return S("M40 " + (y0 - 22) + "C80 " + (y0 - 12) + " 110 " + (y0 - 4) + " 136 " + y0, NRV, 1.4, "4 4") + S("M136 " + y0 + "C240 " + (y0 + 14) + " 380 " + (y1 - 14) + " 476 " + y1, NRV, 2.6) + S("M476 " + y1 + "C530 " + (y1 + 8) + " 580 " + (y1 + 16) + " 630 " + (y1 + 24), NRV, 1.4, "4 4") + T(36, y0 - 26, lab, { f: NRV }); };
    var v2 = '<g data-view="side" data-vl="Side view" style="display:none">' +
      T(14, 22, "Right flank seen from the side · neonate, about 2.4 kg", { f: "#fff", s: 12 }) + T(626, 22, "head ↑   anterior →", { a: "end" }) +
      K("eo", P("M28 96C140 104 230 124 300 128C380 130 450 116 520 100C560 90 600 76 634 62L612 300L490 346C440 326 380 314 300 314C220 316 120 332 24 344Z", MUS, { op: ".55" })) +
      S("M60 120L110 170M100 118L170 190M150 124L230 206M200 128L290 220M520 110L560 150M560 98L610 150", "#B5586A", 1, "") +
      K("io", P("M122 142C118 132 126 126 138 126H472C484 126 492 132 490 144L484 292C484 304 476 310 464 310H142C130 310 122 302 122 290Z", MUS2)) +
      K("ta", P(win, MUS, { s: "#E8E2D0", w: 1.2 }) + S(fib, "#B5586A", .7)) +
      K("tn", nv(160, 208, "T10") + nv(196, 246, "T11") + nv(232, 282, "T12")) +
      '<g class="spread"><ellipse cx="276" cy="216" rx="104" ry="70" fill="' + LA + '" fill-opacity=".55"/>' + T(276, 272, "local anaesthetic in the plane", { a: "middle", f: LA }) + "</g>" +
      '<rect x="212" y="206" width="128" height="16" rx="5" fill="none" stroke="#C9D2E3" stroke-width="1.4" stroke-dasharray="5 3"/>' + T(276, 200, "probe (transverse)", { a: "middle" }) +
      S("M276 60V376", "#C9D2E3", 1, "3 5") + T(282, 388, "mid-axillary line") +
      S(cm, BONE, 2.4) + T(400, 108, "costal margin", { f: BONE }) +
      S(ic, BONE, 2.4) + '<circle cx="490" cy="346" r="5" fill="' + BONE + '"/>' + T(498, 362, "ASIS", { f: BONE }) + T(60, 362, "iliac crest", { f: BONE }) +
      T(486, 150, "window: external and", { s: 10 }) + T(486, 162, "internal oblique cut", { s: 10 }) + T(486, 174, "away", { s: 10 }) +
      T(300, 292, "transversus abdominis", { a: "middle", f: "#fff" }) +
      "</g>";
    BP.paedtap.svFig = { svg: SVG("Neonatal lateral abdominal wall: a transverse section of the right flank showing external oblique, internal oblique, the transversus abdominis plane with the lower thoracic nerves, transversus abdominis, peritoneum and bowel, with the probe on the mid-axillary line; and a side view with the oblique muscles cut away to show T10 to T12 running forwards in the plane between the costal margin and the iliac crest", v1 + v2),
      cap: "Neonate, about 2.4 kg. Section: transverse through the right flank, posterior to the left, anterior to the right; layer thicknesses scaled from neonatal ultrasound measurements (ref 52), plane drawn open. Side view: the right flank, head up, anterior to the right; nerve courses and spacing illustrative. Original illustration, not to scale." };
  })();

  /* ===== paedrsb: small infant about 2.2 kg. View 1, transverse section beside the umbilicus; view 2, the right rectus from the front ===== */
  (function () {
    /* px: about 20 px per mm for the rectus (2.45 mm, ref 53); skin and fat compressed */
    var v1 = '<g data-view="section" data-vl="Section">' +
      T(14, 22, "Rectus sheath block · infant, about 2.2 kg", { f: "#fff", s: 12 }) + T(626, 22, "transverse, beside the umbilicus", { a: "end" }) + T(626, 38, "medial (linea alba) ←   → lateral", { a: "end" }) +
      P("M0 70H640V76H0Z", SKIN) + P("M0 76H640V104H0Z", FAT, { op: ".45" }) +
      K("ra", P("M50 106H396C420 106 432 124 434 140C432 158 420 174 396 174H50Z", MUS, { s: "#B5586A", w: .8 }) + S("M100 112V170M170 110V172M240 110V172M310 110V172", "#B5586A", .6, "2 3")) +
      K("lat", P("M444 106H640V124H444Z", MUS2) + P("M454 128H640V148H454Z", MUS) + P("M462 152H640V172H462Z", MUS2)) +
      S("M0 105H400C426 105 440 112 444 106", FAS, 1.8) +
      S("M444 124C436 128 432 132 434 140M454 148C444 150 436 146 434 140", FAS, .9) +
      K("ps", S("M0 182H400C428 182 448 176 462 172H640", FAS, 2.8) + S("M0 190H640", FAS, 1.2, "5 3")) +
      P("M30 104H50V184H30Z", "#E8E2D0", { op: ".35" }) + T(10, 206, "linea alba", { s: 10 }) +
      K("bow", loops([[130, 286, 72, 40], [310, 292, 80, 42], [500, 286, 76, 40]])) +
      K("iea", '<circle cx="340" cy="168" r="7" fill="' + ART + '" stroke="#6E1410"/><circle cx="322" cy="170" r="4.5" fill="' + VEN + '"/><circle cx="358" cy="170" r="4.5" fill="' + VEN + '"/>') +
      K("rn", S("M640 150H476C456 150 446 160 438 170C430 176 418 178 400 178H214C204 178 200 172 199 164L196 112C195 100 194 90 192 78", NRV, 2.6) + '<circle cx="192" cy="76" r="3" fill="' + NRV + '"/>') +
      '<g class="spread">' + P("M120 175C160 160 220 156 280 160C300 162 312 168 320 175C312 180 300 181 280 181H120Z", LA, { op: ".9" }) + Ld([200, 178], 200, 216) + T(14, 230, "local anaesthetic lifts the muscle off the sheath", { f: LA }) + "</g>" +
      P("M170 50H400V66H170Z", "#3A4356", { s: "#8B96AB" }) + T(160, 62, "probe", { a: "end" }) +
      NDL([500, 40], [262, 178]) + T(632, 62, "needle from lateral", { a: "end" }) +
      T(260, 146, "rectus abdominis", { a: "middle", f: "#fff" }) + T(632, 98, "EO · IO · TA", { a: "end" }) +
      Ld([420, 183], 470, 204) + T(476, 208, "posterior sheath, then", { s: 10 }) + T(476, 220, "peritoneum", { s: 10 }) +
      Ld([358, 172], 470, 232) + T(476, 240, "inferior epigastric vessels", { f: "#FF8A7A", s: 10 }) +
      Ld([540, 150], 590, 196) + T(632, 196, "T9–T11 nerve", { a: "end", f: NRV, s: 10 }) +
      Ld([194, 92], 140, 92) + T(14, 96, "anterior cutaneous branch", { s: 10, f: NRV }) +
      T(310, 296, "bowel", { a: "middle" }) +
      "</g>";
    /* view 2: the right rectus from the front, anterior sheath removed. Midline at x 150, umbilicus at y 214 */
    var nvF = function (y0, y1, lab, last) { return S("M630 " + (y0 - 10) + "C520 " + (y0 - 6) + " 360 " + (y0 - 2) + " 300 " + y0, NRV, 2.2) + S("M300 " + y0 + "C260 " + (y0 + 2) + " 220 " + y1 + " 190 " + y1, NRV, 1.8, "4 3") + '<circle cx="186" cy="' + y1 + '" r="3.4" fill="' + NRV + '"/>' + T(634, y0 - 14, lab, { a: "end", f: NRV, s: 10 }); };
    var v2 = '<g data-view="front" data-vl="Front view" style="display:none">' +
      T(14, 22, "Right rectus abdominis from the front · small infant", { f: "#fff", s: 12 }) + T(626, 22, "head ↑   midline at left", { a: "end" }) +
      S("M150 40V392", "#E8E2D0", 2) + T(144, 52, "linea alba", { a: "end", s: 10 }) +
      '<circle cx="150" cy="214" r="9" fill="#0B1020" stroke="' + SKIN + '" stroke-width="2"/>' + T(138, 210, "umbilicus", { a: "end" }) +
      S("M150 40C230 52 300 70 360 92C420 110 500 124 630 130", BONE, 2.4) + T(400, 92, "costal margin", { f: BONE }) +
      K("lat", P("M300 96C420 114 520 126 640 132V392H300C292 300 292 180 300 96Z", MUS2, { op: ".45" })) +
      K("ra", P("M156 46C210 56 260 72 300 94C292 180 292 300 300 392H156Z", MUS, { s: "#B5586A", w: 1 }) + S("M158 108C200 112 250 112 296 116M158 160C200 164 250 164 294 166", "#E8E2D0", 2)) +
      K("ps", S("M160 290C200 286 260 286 296 290", FAS, 2, "6 4")) + T(196, 306, "arcuate line", { s: 10 }) +
      K("iea", S("M282 392C272 350 262 300 250 260C240 220 236 180 232 130", ART, 2.6, "7 4") + S("M226 46C230 80 232 110 232 130", ART, 2, "7 4")) + T(312, 346, "inferior epigastric artery", { f: "#FF8A7A", s: 10 }) + T(312, 358, "(behind the rectus)", { f: "#FF8A7A", s: 10 }) + T(240, 84, "superior epigastric", { f: "#FF8A7A", s: 10 }) +
      K("rn", nvF(160, 158, "T9") + nvF(214, 212, "T10") + nvF(268, 266, "T11")) +
      '<g class="spread"><ellipse cx="236" cy="214" rx="56" ry="86" fill="' + LA + '" fill-opacity=".5"/>' + T(240, 330, "spreads up and down", { a: "middle", f: LA, s: 10 }) + T(240, 342, "behind the muscle", { a: "middle", f: LA, s: 10 }) + "</g>" +
      '<rect x="172" y="206" width="148" height="16" rx="5" fill="none" stroke="#C9D2E3" stroke-width="1.4" stroke-dasharray="5 3"/>' + T(330, 236, "probe, transverse", { s: 10 }) +
      T(226, 186, "rectus", { a: "middle", f: "#fff" }) + T(500, 300, "lateral muscles", { a: "middle" }) +
      T(14, 384, "nerves dashed where they run behind the muscle") +
      "</g>";
    BP.paedrsb.svFig = { svg: SVG("Infant rectus sheath: a transverse section beside the umbilicus showing rectus abdominis, the posterior rectus sheath, peritoneum and bowel, the inferior epigastric vessels on the back of the muscle and a lower intercostal nerve entering the sheath; and a front view of the right rectus with the nerves entering from the lateral side and the epigastric vessels behind the muscle", v1 + v2),
      cap: "Small infant, about 2.2 kg. Section: transverse just lateral to the umbilicus, midline to the left, lateral to the right; rectus thickness scaled from preterm infants (ref 53). Front view: the right rectus with its anterior sheath removed, head up. The positions of the nerves and epigastric vessels are illustrative and vary. Original illustration, not to scale." };
  })();

  /* ===== paedilih: neonate about 2.2 kg. View 1, section from the iliac spine towards the umbilicus; view 2, the right groin from the front ===== */
  (function () {
    /* 16 px per mm: nerves 2.0 mm (ilioinguinal) and 3.9 mm (iliohypogastric) from the spine (van Schoor 2005, ref 20); layers from Ofri 2018 (ref 52) */
    var AS = 62, K16 = 16, yE = 96, yIO = 98, yPl = 117, yTA = 120, yTAb = 136;
    var ii = [AS + 2.0 * K16, yPl + 1.5], ih = [AS + 3.9 * K16, yPl + 1.5], tgt = [AS + 4.9 * K16, yPl + 1.5];
    var v1 = '<g data-view="section" data-vl="Section">' +
      T(14, 22, "Ilioinguinal–iliohypogastric · neonate ~2.2 kg", { f: "#fff", s: 12 }) + T(626, 22, "spine → umbilicus line", { a: "end" }) + T(626, 36, "lateral ←   → medial", { a: "end" }) +
      P("M0 62H640V67H0Z", SKIN) + P("M0 67H640V" + yE + "H0Z", FAT, { op: ".45" }) +
      S("M" + AS + " " + yE + "H640", FAS, 2) +
      K("io", P("M" + (AS + 4) + " " + yIO + "H640V" + (yPl - 1) + "H" + (AS + 4) + "Z", MUS2, { s: "#C06A78", w: .6 })) +
      K("ta", P("M" + (AS + 4) + " " + yTA + "H640V" + yTAb + "H" + (AS + 4) + "Z", MUS, { s: "#B5586A", w: .6 })) +
      S("M" + (AS + 4) + " " + (yPl + 1.5) + "H640", FAS, 1, "4 3") +
      K("asis", P("M0 78C24 78 46 84 58 98C68 112 66 150 56 200C46 250 30 320 14 400H0Z", BONE) + P("M14 400C30 320 46 250 56 200C66 150 68 112 58 98", "none") + T(8, 236, "ASIS", { f: "#0B1020", w: 1 })) +
      K("ili", P("M58 140C64 138 120 138 180 139C212 140 232 146 244 160C250 200 236 260 210 310C190 350 170 380 150 400H24C38 330 52 250 58 200Z", "#74303B", { s: "#B5586A", w: .6 }) + T(110, 260, "iliacus", { a: "middle", f: "#fff" })) +
      K("per", S("M246 138H640", FAS, 2.4) + S("M246 138C250 150 252 170 248 196", FAS, 1.6)) +
      K("bow", loops([[350, 200, 64, 38], [520, 204, 70, 40], [470, 316, 82, 44]])) +
      '<g class="spread">' + P("M" + (AS + 6) + " " + (yPl + 1.5) + "C" + (AS + 30) + " " + (yPl - 6) + " " + (AS + 120) + " " + (yPl - 6) + " " + (AS + 170) + " " + (yPl + 1.5) + "C" + (AS + 120) + " " + (yPl + 8) + " " + (AS + 30) + " " + (yPl + 8) + " " + (AS + 6) + " " + (yPl + 1.5) + "Z", LA, { op: ".85" }) + Ld([AS + 150, yPl + 4], 300, 236) + T(300, 250, "local anaesthetic surrounds both nerves", { f: LA }) + "</g>" +
      K("iin", nerveDot(ii, 4.5)) + K("ihn", nerveDot(ih, 4.5)) +
      Ld(ii, 104, 160) + T(104, 172, "ilioinguinal, 2.0 mm", { f: NRV }) +
      Ld(ih, 140, 192) + T(140, 204, "iliohypogastric, 3.9 mm", { f: NRV }) +
      P("M40 42H440V56H40Z", "#3A4356", { s: "#8B96AB" }) + T(240, 38, "25 mm probe, one end on the spine", { a: "middle" }) +
      NDL([520, 40], tgt) + T(632, 54, "needle from medial", { a: "end" }) +
      Ld([420, yE], 450, 80) + T(632, 80, "external oblique aponeurosis", { a: "end" }) +
      T(560, 111, "internal oblique", { a: "middle", f: "#fff" }) + T(560, 131, "transversus abdominis", { a: "middle", f: "#fff" }) +
      T(632, 152, "peritoneum", { a: "end" }) + T(350, 218, "bowel", { a: "middle" }) +
      T(250, 392, "distances: neonatal cadavers, mean 2.2 kg", { s: 10 }) +
      "</g>";
    /* view 2: the right groin from the front. Patient's right on the left of the picture, midline at the right */
    var v2 = '<g data-view="front" data-vl="Front view" style="display:none">' +
      T(14, 22, "Right groin from the front · neonate", { f: "#fff", s: 12 }) + T(626, 22, "head ↑   midline at right", { a: "end" }) +
      S("M600 40V392", "#E8E2D0", 1.6, "6 4") + '<circle cx="600" cy="92" r="8" fill="#0B1020" stroke="' + SKIN + '" stroke-width="2"/>' + T(590, 88, "umbilicus", { a: "end" }) +
      K("asis", S("M20 60C70 70 130 96 160 140", BONE, 4) + '<circle cx="162" cy="144" r="7" fill="' + BONE + '"/>' + T(150, 136, "ASIS", { a: "end", f: BONE })) + T(30, 54, "iliac crest", { f: BONE }) +
      S("M162 144C260 200 380 270 470 320", BONE, 2) + T(200, 236, "inguinal ligament", { s: 10, f: BONE }) +
      '<circle cx="482" cy="326" r="5" fill="' + BONE + '"/>' + T(494, 342, "pubic tubercle", { s: 10, f: BONE }) + P("M590 300C600 296 612 300 612 314V356H590Z", BONE, { op: ".8" }) + T(584, 372, "symphysis", { a: "end", s: 10, f: BONE }) +
      K("io ta", P("M162 144L600 92V312L482 326C380 270 260 200 162 144Z", MUS, { op: ".4" })) +
      '<ellipse cx="452" cy="300" rx="16" ry="9" fill="none" stroke="' + FAS + '" stroke-width="1.6"/>' + T(436, 284, "superficial ring", { a: "end", s: 10 }) +
      K("ihn", S("M120 120C150 130 180 140 200 146C300 180 420 230 560 262", NRV, 2.6)) + T(560, 252, "iliohypogastric", { a: "end", f: NRV }) +
      K("iin", S("M110 132C140 142 170 152 192 160C280 196 380 256 452 300C468 310 474 330 476 360", NRV, 2.6)) + T(468, 340, "ilioinguinal", { a: "end", f: NRV }) + T(468, 352, "→ scrotum or labia", { a: "end", s: 10 }) +
      S("M162 144L600 92", "#C9D2E3", 1, "3 4") +
      '<rect x="-80" y="-8" width="160" height="16" rx="5" transform="translate(246 134) rotate(-6.8)" fill="none" stroke="#C9D2E3" stroke-width="1.4" stroke-dasharray="5 3"/>' + T(300, 112, "probe on the spine–umbilicus line", { a: "middle" }) +
      '<g class="spread"><ellipse cx="200" cy="150" rx="44" ry="26" fill="' + LA + '" fill-opacity=".6"/>' + T(150, 200, "both nerves, within", { a: "middle", f: LA, s: 10 }) + T(150, 212, "about 4 mm of the spine", { a: "middle", f: LA, s: 10 }) + "</g>" +
      T(14, 384, "nerve courses illustrative; the genitofemoral nerve is not blocked") +
      "</g>";
    BP.paedilih.svFig = { svg: SVG("Neonatal ilioinguinal and iliohypogastric nerves: a section from the anterior superior iliac spine towards the umbilicus showing the external oblique aponeurosis, internal oblique, both nerves in the plane above transversus abdominis within 4 mm of the spine, iliacus beneath and peritoneum and bowel medially; and a front view of the right groin showing the nerves running medially from beside the spine", v1 + v2),
      cap: "Neonate, about 2.2 kg. Section: along the line from the anterior superior iliac spine (left) towards the umbilicus (right); nerve distances from the spine from neonatal cadavers (ref 20), layer thicknesses from neonatal ultrasound (ref 52). Front view: the right groin, head up, midline at the right; nerve courses illustrative. Original illustration, not to scale." };
  })();

  /* ===== paedql: child about 17 kg. Transverse section through the right flank at the level of the umbilicus, oriented as the scan:
     skin of the flank at the top, posterior to the left, anterior to the right, the spine deep at the bottom left ===== */
  (function () {
    var D = cr([[0, 128], [120, 86], [260, 60], [400, 56], [530, 66], [640, 86]]);
    var tg = [246, 162], ta0 = at(D, 0.43, 58);
    var v1 = '<g data-view="section" data-vl="Section">' +
      T(14, 20, "Lateral QL block · child ~17 kg", { f: "#fff", s: 12 }) + T(626, 18, "right flank, umbilical level", { a: "end" }) + T(626, 32, "posterior ←   → anterior", { a: "end" }) +
      wall(D, [["skin", 0, 5, SKIN], ["fat", 5, 22, FAT, 0, { op: ".45" }]]) +
      K("ld", P(band(D, 22, 40, 0, 0.38), MUS, { s: "#B5586A", w: .6 })) +
      K("eo", P(band(D, 22, 36, 0.38, 1), MUS2, { s: "#C06A78", w: .6 })) +
      K("io", P(band(D, 36, 52, 0.36, 1), MUS, { s: "#B5586A", w: .6 })) +
      K("ta", P(band(D, 52, 64, 0.43, 1), MUS2, { s: "#C06A78", w: .6 }) + S("M" + r(ta0[0]) + " " + r(ta0[1]) + "C264 122 256 132 250 142", FAS, 2.4)) +
      P("M-10 230C-10 190 20 164 70 160C110 158 126 176 128 204C130 240 116 280 90 300C60 318 20 316 -10 300Z", "#74303B", { s: "#B5586A", w: .6 }) + T(56, 236, "erector", { a: "middle", f: "#fff" }) + T(56, 248, "spinae", { a: "middle", f: "#fff" }) +
      P("M158 340L162 236C164 226 178 226 180 236L184 340Z", BONE) + P("M150 400C142 372 160 336 196 330C232 326 258 350 260 380C260 392 258 400 256 400Z", BONE) + T(206, 376, "L3", { a: "middle", f: "#0B1020", w: 1 }) +
      Ld([171, 290], 112, 340) + T(14, 352, "transverse process", { s: 10 }) +
      K("ql", P("M120 176C120 146 150 130 190 130C226 130 252 144 252 170C252 200 232 222 196 224C156 226 120 206 120 176Z", MUS, { s: "#B5586A", w: .8 }) + T(186, 182, "QL", { a: "middle", f: "#fff", w: 1 })) +
      P("M220 296C220 268 240 254 264 254C292 254 310 272 308 300C306 326 286 340 262 340C238 340 220 322 220 296Z", MUS) + T(264, 302, "psoas", { a: "middle", f: "#fff" }) +
      K("tf", S(line(D, 67, 0.43, 1), FAS, 1.8) + S("M" + r(at(D, 0.43, 67)[0]) + " " + r(at(D, 0.43, 67)[1]) + "C262 150 258 196 244 226C238 240 236 250 238 256", FAS, 1.8)) + Ld([256, 196], 300, 150) + T(304, 148, "transversalis fascia", { s: 10 }) +
      K("kid", '<ellipse cx="338" cy="222" rx="56" ry="40" transform="rotate(-18 338 222)" fill="#7A3340" stroke="#3A141B" stroke-width="2"/><path d="M318 204C326 214 326 232 316 244" stroke="#C98A92" stroke-width="2" fill="none"/>' + T(348, 226, "kidney", { a: "middle", f: "#fff" })) +
      K("per", S(line(D, 73, 0.5, 1), FAS, 2, "6 3") + S("M" + r(at(D, 0.5, 73)[0]) + " " + r(at(D, 0.5, 73)[1]) + "C404 160 408 230 404 300C402 340 402 372 404 400", FAS, 2, "6 3")) + T(560, 164, "peritoneum", { s: 10 }) +
      K("bow", loops([[510, 232, 70, 44], [520, 336, 74, 40]])) +
      K("qn", '<circle cx="240" cy="204" r="4.5" fill="' + NRV + '" stroke="#8A6A10"/><circle cx="232" cy="220" r="4.5" fill="' + NRV + '" stroke="#8A6A10"/>') + Ld([232, 222], 314, 294) + T(316, 302, "T12, L1", { f: NRV, s: 10 }) +
      '<g class="spread">' + P("M240 138C252 138 262 146 262 158C262 176 256 196 248 206C242 206 238 196 236 180C234 162 234 146 240 138Z", LA, { op: ".85" }) + Ld([262, 170], 470, 186) + T(632, 182, "local anaesthetic at the", { a: "end", f: LA, s: 10 }) + T(632, 194, "border of quadratus lumborum", { a: "end", f: LA, s: 10 }) + "</g>" +
      PROBE(D, 0.42, 0.66) + T(252, 46, "probe in the flank", { a: "end" }) +
      NDL(at(D, 0.76, -30), tg) + T(632, 58, "needle from anterior", { a: "end" }) +
      Ld(at(D, 0.2, 31), 60, 140) + T(14, 152, "latissimus dorsi", { s: 10 }) +
      T(630, 106, "EO", { a: "end", f: "#fff" }) + T(630, 122, "IO", { a: "end", f: "#fff" }) + T(630, 138, "TA", { a: "end", f: "#fff" }) +
      Ld([258, 132], 300, 114) + T(304, 112, "aponeurosis of TA", { s: 10 }) +
      T(272, 392, "depths illustrative", { s: 10 }) +
      "</g>";
    BP.paedql.svFig = { svg: SVG("Child's lateral quadratus lumborum block: a transverse section of the right flank at the level of the umbilicus showing the three lateral muscles tapering into the aponeurosis of transversus abdominis at the anterolateral border of quadratus lumborum, the transversalis fascia, the kidney in front of quadratus lumborum, the subcostal and iliohypogastric nerves on its anterior surface, psoas, erector spinae and the transverse process of L3", v1),
      cap: "Child, about 17 kg. Transverse section through the right flank at the level of the umbilicus, oriented as the scan: skin of the flank at the top, posterior to the left, anterior to the right, the spine deep at the bottom left. No paediatric measurement of these depths was found: proportions illustrative. Original illustration, not to scale." };
  })();
})();
/* children's pages never show the adult 3D model (Dr Mohanraj, 6 Dec 2026) */
["paedtap", "paedrsb", "paedilih", "paedql"].forEach(function (k) { if (window.NORA_BP[k]) window.NORA_BP[k].child = 1; });
