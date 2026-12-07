/* NORA² block player: clavipectoral fascial plane block (id "clavipectoral"). DRAFT awaiting clinical sign-off (6 December 2026).
   Original schematic, not an ultrasound image.

   View: the probe lies across the front of the clavicle (a short-axis, parasagittal view), 2 to 3 cm medial or lateral to the
   fracture, and the needle comes in plane from the caudad end (Kukreja 2020, ref 5; Rosales 2022, ref 6; Abu Sabaa 2022,
   ref 7; Mohamed 2025, ref 8). Left of the image = cephalad, right = caudad. Scale is the site default (0.0952 mm per px).

   Fascia mapping (engine constraint): the engine calls an injection "good" only beneath the line called `pre` and inside
   `groove`. So:
   - `inv` is the skin line and is never crossed (the needle enters below it), as on the supraclavicular nerve page.
   - `pre` is the deep fascia, drawn as one continuous layer: the investing layer of the deep cervical fascia over the
     supraclavicular fossa (left), dipping to attach to the upper border of the clavicle, then running over the front of the
     bone (the layer the technique papers call the clavipectoral fascia) and on over the muscle below the clavicle.
   - `groove` is the strip between that layer and the cortex (the target plane) plus a 15 to 20 px band beneath the
     investing layer above the clavicle; injections there are caught by `inj.medial` (x < 241), so only the strip is "good".
   - An extra line `cpf` is the clavipectoral fascia of the anatomists, in the deep muscle plane around subclavius. It
     tents, pops and walls the injectate but is not named in the track list. In two cadaver studies the dye did not reach
     it (refs 1, 2). The model keeps the injectate on the bone: `pre` dips into the cortex at the upper edge (x 241) and the
     lower edge (x 354) of the front of the bone, which seals the strip. These dips are a modelling device; the drawing does not
     claim where the layer attaches. The strip holds only about 1 to 1.5 mL in this section, so larger volumes simply fill it
     (the volume counter keeps counting); the rest of the fluid is taken to spread along the bone, out of the image plane.
   - The supraclavicular nerves are drawn as one dot sitting on the fascia over the upper part of the bone. They actually
     run cephalad to caudad, along this image plane; the dot only marks their layer. It overlaps the fascia by about 2 px
     so that the model counts them as reached when the strip fills, matching the cadaver finding that the dye stained all
     three groups (ref 1). How the dye reaches them is not known, and the drawing does not claim a route.

   Reference numbers below are those on clavipectoral.html:
   1 Labandeyra 2024 RAPM, 2 Labandeyra 2024 JCA, 3 Mueed 2026, 4 Zhuo 2022, 5 Kukreja 2020, 6 Rosales 2022,
   7 Abu Sabaa 2022, 8 Mohamed 2025, 10 Zhang 2026, 13 Sandya 2026, 15 Labandeyra 2022, 16 Leurcharusmee 2021,
   17 Nathe 2011, 18 Tran 2013, 21 Gadsden 2016, 22 Hadzic 2004, 23 Neal 2018, 29 Kim 2018 */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var PRE = "M0 100C70 100 140 104 186 114C214 120 234 140 241 168C243 140 252 120 268 111C282 103 294 99 308 99C326 99 338 103 346 110C351 116 353 126 354 138C356 124 360 114 370 110C400 106 430 104 470 102C540 99 600 98 640 97";
  var CORTEX = "M232 186C236 146 266 120 306 118C346 116 376 144 384 180";
  /* the muscle that arises from the clavicle below the target: pectoralis major medially, deltoid laterally (same outline).
     Its edges sit 2 to 5 px inside the fascia, never on it: the engine lets fluid pass a fascia cell whose centre is muscle. */
  var BELOW = "M361 138C361 131 361 126 363 122C365 118 368.5 115 373 113C400 108 430 106 470 104C540 101 600 100 640 99V216C590 214 520 210 470 206C430 202 400 196 386 186L384 180L376 158L368 146L364 141Z";
  R.clavipectoral = {
    title: "Clavipectoral fascial plane block: in plane from caudad, on the front of the clavicle",
    scanTitle: "Sonoanatomy across the clavicle",
    entry: [640, 58], target: [306, 111], ori: ["Cephalad", "Caudad"],
    sv: { region: "Right clavicle and shoulder", view: { body: "shoulder" },
      level: ["No twitch, no weakness expected", "The target is a tissue plane on the bone, and the nerves the block reaches are sensory. In a series of 50 patients there was no motor or sensory block of the arm and no hemidiaphragmatic paralysis.", 15] },
    fascia: [
      { id: "inv", n: "Skin", d: "M0 47H640", t: "The skin." },
      { id: "pre", n: "Fascia over the clavicle (the clavipectoral fascia of the technique papers)", d: PRE, res: 18,
        t: "The technique papers place the local anaesthetic between this layer and the periosteum of the clavicle. In this schematic it continues above the bone as the investing layer of the deep cervical fascia and below it over the muscle that arises from the clavicle. Where it meets the bone at each edge is schematic. Anatomists place the clavipectoral fascia deeper, around subclavius." },
      { id: "cpf", n: "Clavipectoral fascia, deep muscle plane", d: "M384 190C402 200 432 206 470 209C520 212 590 216 640 219", res: 16,
        t: "The deep layer around subclavius, beneath the superficial muscle. In two cadaver studies the dye injected with this technique did not reach it, nor subclavius or pectoralis minor." }
    ],
    shapes: [
      { id: "plat", t: "muscle", n: "Platysma", l: "Plat", k: "path", d: "M0 70C120 70 260 72 400 76C470 78 520 80 562 84C520 87 470 87 400 85C260 82 120 80 0 80Z", lx: 120, ly: 76, rec: "weak",
        x: "A thin sheet of muscle in the subcutaneous tissue, crossing the clavicle from the neck onto the chest." },
      { id: "pmaj", t: "muscle", n: "Pectoralis major (clavicular head)", l: "PMaj", k: "path", d: BELOW, lx: 520, ly: 160, rec: "strong",
        x: "Arises from the front of the clavicle, caudad to the target. The fascia over the bone runs on over it. In two cadaver studies the dye from this block stained this muscle in every specimen.", c: 2 },
      { id: "del", t: "muscle", n: "Deltoid", l: "Del", k: "path", d: BELOW, lx: 520, ly: 160, rec: "strong",
        x: "Arises from the front of the lateral clavicle, caudad to the target. In cadavers the dye from this block stained deltoid in every specimen.", c: 2 },
      { id: "scl", t: "muscle", n: "Subclavius", l: "Scl", k: "path", d: "M383 194C406 202 438 208 466 212C484 222 488 246 470 260C446 270 410 268 383 258Z", lx: 430, ly: 236, rec: "strong",
        x: "Lies under the clavicle in the deep muscle plane, wrapped by the clavipectoral fascia. In two cadaver studies the dye from this block did not reach it.", c: 1 },
      { id: "clav", t: "bone", n: "Clavicle and its acoustic shadow", l: "CLAV", k: "path", d: CORTEX + "V400H232Z", cortex: CORTEX, lx: 306, ly: 250, rec: "strong",
        x: "A bright curved line with a black shadow beneath it: the front of the clavicle, cut across. The target is its surface, just beneath the fascia. In cadavers the dye covered about half of the front and upper periosteum (54%) and almost none of the back and lower surface (4%).", c: 1,
        hit: ["Bone contact: the clavicle", "The tip is on the periosteum. Withdraw a fraction so the tip sits just off the bone, still beneath the fascia, then inject: the fluid should lift the fascia off the bone."] },
      { id: "scn", t: "nerve", n: "Supraclavicular nerves", l: "SCN", k: "circle", cx: 262, cy: 112, r: 5.5, lx: 236, ly: 104, rec: "weak",
        m: "The skin over the clavicle, the top of the shoulder and the upper chest", s: "No twitch: these nerves are sensory",
        x: "They cross the clavicle in the subcutaneous tissue as medial, intermediate and lateral branches, and where they cross varies widely between people. They run from the neck to the chest, along this image rather than across it: the dot only marks their layer. In cadavers the dye from this block reached all three groups.", c: 17,
        r3: { cap: "Sensory only: no movement", who: "Supraclavicular nerves (C3, C4) → skin over the clavicle, shoulder and upper chest", view: { body: "shoulder" },
          mus: ["None: a sensory nerve to the skin"],
          palsy: "Numbness over the incision and the chest wall. After clavicle surgery this is reported in 10% to 29% of patients, possibly from injury to these branches. No weakness." } },
      { id: "lpn", t: "nerve", n: "Lateral pectoral nerve", l: "LPN", k: "circle", cx: 528, cy: 224, r: 4, lx: 556, ly: 236, avoid: 1,
        m: "Pectoralis major, and the lower surface of the middle and lateral thirds of the clavicle", s: "Pectoralis major contracts",
        x: "In the deep muscle plane, beneath the superficial muscle (schematic position). In a cadaver study it supplied the lower surface of the middle and lateral thirds of the clavicle. Dye from this block did not reach the deep muscle plane.", c: 16,
        r3: { cap: "Pectoralis major contracts", who: "Lateral pectoral nerve → pectoralis major", re: "pectoralis major", view: { body: "shoulder" }, mus: ["Pectoralis major"],
          palsy: "Weakness of pectoralis major on this side." } },
      { id: "sa", t: "artery", n: "Subclavian artery", l: "SA", k: "circle", cx: 150, cy: 326, r: 17, lx: 150, ly: 330, avoid: 1, rec: "weak",
        x: "Deep in the supraclavicular fossa, above and behind the clavicle (schematic position). A needle that slips off the upper edge of the bone heads this way." },
      { id: "sv", t: "vein", n: "Subclavian vein", l: "SV", k: "ellipse", cx: 468, cy: 304, rx: 32, ry: 15, lx: 468, ly: 308, avoid: 1, rec: "weak",
        x: "Deep to subclavius and the clavipectoral fascia, below the clavicle (schematic position). A needle that slips off the lower edge of the bone heads this way. It flattens under probe pressure." },
      { id: "pleura", t: "bone", n: "Pleura", l: "PLEURA", k: "path", d: "M0 372C70 364 150 366 230 384V400H0ZM386 392C460 384 550 380 640 382V400H386Z", cortex: "M0 372C70 364 150 366 230 384M386 392C460 384 550 380 640 382", lx: 90, ly: 390, avoid: 1, rec: "weak",
        x: "The deepest bright line, sliding with breathing. In one trial the needle was passed in plane from caudad to cephalad to avoid pneumothorax.", c: 7,
        hit: ["Pleura", "Stop and withdraw. The tip is at the pleura, far deeper than the target."] }
    ],
    variants: [
      { n: "Medial to the fracture", t: "Probe across the clavicle 2 to 3 cm medial to the fracture. Below the bone, pectoralis major arises from its front surface.", set: { del: { hide: 1 } } },
      { n: "Lateral to the fracture", t: "Probe 2 to 3 cm lateral to the fracture: the same layers over the bone, with deltoid drawn below it. Close to the middle of the bone you may see the gap between deltoid and pectoralis major instead.", set: { pmaj: { hide: 1 } } }
    ],
    varLabel: "Injection site", varRef: 6,
    groove: "M0 96H354V150H244L236 176C220 158 200 140 176 132C130 122 70 118 0 117Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. It goes in at the caudad end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Subcutaneous tissue", "Fat with platysma, above the fascia over the clavicle. The supraclavicular nerves cross the clavicle in this layer."],
      groove: ["Beneath the fascia", "Over the bone this is the target plane, between the fascia and the periosteum of the clavicle. Above the clavicle the same layer roofs the supraclavicular fossa."],
      deep: ["Deep, off the bone", "The tip has slipped off the clavicle. Below it lie the deep muscle plane, subclavius and the subclavian vein; above it, the supraclavicular fossa. Withdraw onto the front of the bone."]
    },
    zoneNote: {
      pmaj: ["", "In the muscle below the clavicle, not on the bone. Withdraw and aim for the front of the clavicle. "],
      del: ["", "In the muscle below the clavicle, not on the bone. Withdraw and aim for the front of the clavicle. "],
      scl: ["warn", "Too deep: this is the deep muscle plane beneath the clavicle. Withdraw. "]
    },
    targetNote: "This is the target: on the front of the clavicle, beneath the fascia, just off the periosteum.",
    la: { "in": [306, 110, 52, 8] },
    consensus: "No consensus statement lists the sonoanatomy for this block. The structures marked strong are those named in the technique descriptions referenced on this page.",
    recLab: { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] },
    refs: { press: 21, dog: 22, last: 23, cons: 8, where: 1 },
    pressNote: "The pressure data come from another block: during femoral nerve block, opening injection pressure reached 15 psi or more in 90% of injections with the needle indenting the nerve",
    noStim: 1, no3d: 1,
    stimNote: "The target is a tissue plane on the bone, not a nerve, and the supraclavicular nerves it reaches are sensory, so there is no twitch to look for. This model does not use a nerve stimulator for this block.",
    dopNote: "Scan the needle path in colour before the needle goes in. The subclavian vessels lie deep to the target, above and below the clavicle.",
    avoidNote: "Find the subclavian vessels and the pleura before the needle goes in. They lie far deeper than the target, off the upper and lower edges of the clavicle: keep the tip on the bone.",
    wrongNote: "Keep the needle on the front of the clavicle.",
    inj: {
      skin: "A skin wheal only. The target lies beneath the fascia, on the bone.",
      tri: "The fluid spreads in the subcutaneous tissue, above the fascia. It may reach the supraclavicular nerves that cross here, but the technique places it beneath the fascia, on the bone.", triZ: ["plat"],
      z: {
        pmaj: ["The fluid swells inside pectoralis major. Withdraw and come back onto the front of the clavicle.", 24, 10],
        del: ["The fluid swells inside deltoid. Withdraw and come back onto the front of the clavicle.", 24, 10],
        scl: ["Inside subclavius, in the deep muscle plane beneath the clavicle. Too deep: withdraw.", 18, 10]
      },
      deep: "Off the bone and too deep. This is not the plane the technique aims for, and the subclavian vessels and the pleura lie this way. Withdraw onto the front of the clavicle.",
      medial: [241, "Above the clavicle, beneath the investing layer of the deep cervical fascia: this is the supraclavicular fossa, not the plane on the bone. Withdraw and come back onto the front of the clavicle."],
      good: { "in": "The fluid spreads between the fascia and the periosteum over the front and upper surface of the clavicle, and lifts the fascia off the bone." },
      tail: "In cadavers, 20 mL placed this way stained 54% of the front and upper periosteum but only 4% of the back and lower surface, and reached the supraclavicular nerves.",
      refuse: "The pressure data come from another block: during femoral nerve block, opening injection pressure was 15 psi or more in 90% of injections with the needle indenting the nerve, and below 15 psi in all with the needle withdrawn 1 mm."
    },
    cover: {
      nerves: { "Supraclavicular nerves (C3, C4)": "part" },
      skinTitle: "Cutaneous nerves",
      dermL: [["SCN", "Skin over the clavicle, the top of the shoulder and the upper chest. The dye reached these nerves in cadavers, but most trials added a separate supraclavicular nerve or cervical plexus block", "part"], ["C5–6", "Outer arm: no sensory block of the arm in a series of 50 patients", "no"]],
      groups: [],
      myoTitle: "Motor block: none expected",
      myo: [["C5", "Shoulder abduction (deltoid)", "Full strength after the block in all 25 patients in one trial; present in every blocked patient in another", "no"],
        ["C5–6", "Elbow flexion (biceps)", "Full strength after the block in all 25 patients", "no"],
        ["C3–5", "Diaphragm", "Hemidiaphragmatic paralysis in none of 20 and none of 28 patients, against 50% and 71% after interscalene block", "no"]],
      myoNote: "The 3D view tints no muscles on purpose: this is a plane block on the clavicle, away from the brachial plexus and the phrenic nerve. In a meta-analysis of three trials, diaphragmatic excursion was 1.28 cm greater than with the comparator blocks (low certainty).",
      osteo: [["Clavicle, front and upper surfaces (supraclavicular nerves): dye covered 54% of this periosteum", "part", 1],
        ["Clavicle, back and lower surfaces (subclavian and lateral pectoral nerves): dye covered 4%", "no", 1]],
      bones: { "right clavicle": "part" },
      view: { body: "shoulder" }, peel: { c: [-88, -110, 1356], r: 260 },
      level: ["Why the mechanism is disputed", "In a cadaver study, dye placed with this technique stayed superficial: on the supraclavicular nerves, the superficial muscles and the front and upper periosteum. It did not reach the clavipectoral fascia in the deep muscle plane, and covered only 4% of the back and lower surface of the bone.", 1],
      cites: { derm: [1, 15], myo: [8, 13, 4, 10, 3], osteo: [1, 2, 16] },
      note: "Draft awaiting clinical sign-off (6 December 2026). The trials read for this page did not map the skin numbness of this block given on its own, so the skin view is marked variable. Bone coverage follows two cadaver dye studies; with a fracture made first, the pattern was the same (57% of the front and upper periosteum, 6.5% of the back and lower). The innervation of the clavicle is itself debated."
    },
    steps: [
      { to: 14, say: "The probe lies across the front of the clavicle, 2 to 3 cm from the fracture. The needle enters at the caudad end of the probe, in plane, and travels towards the head." },
      { to: "pre-8", say: "Through the subcutaneous tissue and platysma, keeping the whole shaft in view. Ahead is the bright curved line of the clavicle, with a black shadow beneath it.", hold: 3200 },
      { to: "pre+3", pre: "Through the ", fas: "pre", hold: 3600 },
      { to: "L", say: "The tip lies on the front of the clavicle, beneath the fascia and just off the periosteum. Watch the deep structures: the vessels and the pleura lie far below, off the edges of the bone.", hold: 3400 },
      { say: "Inject against low pressure. The fluid lifts the fascia off the bone. Two reports used 15 mL here and 15 mL at the other end; one trial used 7.5 mL at each end.", inject: 1, vol: 15, hold: 4400 },
      { say: "In cadavers, dye placed this way covered about half of the front and upper surface of the clavicle and reached the supraclavicular nerves. It did not reach the deep muscle plane, and stained little of the back of the bone. The 3D panel shows what the block covers.", hold: 5600 },
      { say: "The second injection goes on the other side of the fracture: press Lateral to the fracture. Or drag the needle and see what happens off the bone.", flash: 1, hold: 3800 }
    ]
  };
})();
