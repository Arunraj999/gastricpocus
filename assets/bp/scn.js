/* NORA² block player: supraclavicular nerve block (id "scn"). DRAFT awaiting clinical sign-off (6 December 2026).
   Original schematic, not an ultrasound image.

   Scale: mm = 0.065 mm per px, so the image is 41.6 mm wide and 23 mm deep. The nerves lie about 4 to 5 mm under the
   skin, just above the prevertebral layer, so a shallow linear-probe view is the realistic one. Proportions of the
   deep structures (scalenes, C5 and C6, phrenic nerve) follow the site's interscalene C7 schematic re-scaled by
   0.0952 / 0.065, centred on the tapering edge of sternocleidomastoid.

   Section: transverse at C7, just lateral to the tapering edge of sternocleidomastoid, where the supraclavicular
   nerves appear as a single cluster between the investing and prevertebral layers (Sivashanmugam 2021, ref 2).
   The needle comes in plane from lateral to medial, strictly above the prevertebral layer (Schöll 2025, ref 1).

   Fascia mapping (engine constraint, reported to the coordinator): the engine only calls an injection "good" below
   the line called `pre` and inside `groove`. The target lies ABOVE the prevertebral layer, so `inv` is the skin line
   (never crossed: the entry is below it), `pre` is the investing layer (the layer the needle must pass) and an extra
   line `pvf` is the prevertebral layer, which resists, tents, pops and walls off the local anaesthetic but is not
   named in the track list. The groove is the plane between the investing and prevertebral layers.
   The C5 and C6 shapes use ids "rc5" and "rc6", not "c5" and "c6": site.css paints shapes with those two ids blue
   whenever any block is "good", which would wrongly show the roots as blocked here. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  /* reference numbers on supraclavicular-nerve.html: 1 Schöll 2025, 2 Sivashanmugam 2021, 3 Leurcharusmee 2021,
     6 Nathe 2011, 7 Havet 2007, 8 Kim 2018, 9 Kim HY 2020, 11 Zhuo 2022, 18 Hamada 2015, 22 Jiang 2026 */
  R.scn = {
    title: "Supraclavicular nerve block: in-plane from lateral, above the prevertebral layer at C7",
    scanTitle: "Sonoanatomy at C7, lateral to sternocleidomastoid",
    mm: 0.065, entry: [640, 74], target: [356, 118],
    sv: { region: "Right side of the neck and shoulder", view: { body: "neck" } },
    fascia: [
      { id: "inv", n: "Skin", d: "M0 47H640", t: "The skin." },
      { id: "pre", n: "Investing layer of the deep cervical fascia", d: "M0 68C90 66 170 70 220 78C262 86 300 98 340 104C420 112 520 118 640 122", res: 16, t: "It encloses sternocleidomastoid and roofs the posterior triangle. The needle passes through it to reach the plane where the supraclavicular nerves lie. In the posterior triangle it may be thin, so the pop can be faint." },
      { id: "pvf", n: "Prevertebral layer of the deep cervical fascia", d: "M0 236C40 214 80 190 126 172C170 156 214 148 260 142C300 137 340 134 380 133C460 132 540 136 640 146", res: 22, t: "Covers the scalene muscles, the upper trunk and the phrenic nerve. The supraclavicular nerves pierce it and lie above it; the phrenic nerve stays beneath. Inject above it." }
    ],
    shapes: [
      { id: "plat", t: "muscle", n: "Platysma", l: "Plat", k: "path", d: "M0 54C120 52 250 54 380 59C250 62 120 62 0 62Z", lx: 60, ly: 60, x: "A thin sheet of muscle in the subcutaneous tissue." },
      { id: "scm", t: "muscle", n: "Sternocleidomastoid", l: "SCM", k: "path", d: "M0 71C90 69 168 73 216 81C250 88 274 99 290 112C252 126 196 138 130 144C80 148 36 150 0 151Z", lx: 110, ly: 112, rec: "strong", x: "Its lateral edge tapers to a point. At C7 the supraclavicular nerves appear as one cluster just lateral to this tapering edge.", c: 2 },
      { id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: "M0 252C30 230 70 200 112 190C136 184 160 178 182 176C190 206 192 252 188 296C182 340 160 372 120 380C76 386 30 370 0 352Z", lx: 90, ly: 290, rec: "weak", x: "Beneath the prevertebral layer. The phrenic nerve runs down its surface.", c: 9 },
      { id: "msm", t: "muscle", n: "Middle scalene", l: "MSM", k: "path", d: "M236 156C300 146 420 144 520 150C580 154 620 156 640 158V392H420C350 380 290 350 264 318C254 290 248 250 244 220C240 196 236 176 236 156Z", lx: 470, ly: 270, rec: "weak", x: "Beneath the prevertebral layer, lateral to the upper trunk. The needle passes above it." },
      { id: "ejv", t: "vein", n: "External jugular vein", l: "EJV", k: "ellipse", cx: 300, cy: 74, rx: 22, ry: 6, lx: 300, ly: 66, avoid: 1, rec: "weak", x: "Lies in the subcutaneous tissue near the edge of sternocleidomastoid, close to the needle path. It flattens under the probe: lighten the pressure to see it." },
      { id: "scn", t: "nerve", n: "Supraclavicular nerves", l: "SCN", k: "duo", a: [318, 118, 5.5], b: [332, 124, 5.5], cx: 325, cy: 121, r: 5.5, lx: 300, ly: 136, rec: "strong", target: 1, m: "The skin over the clavicle, the top of the shoulder and the upper chest", s: "No twitch: these nerves are sensory", x: "A small cluster of dark dots between the investing and prevertebral layers, just lateral to the tapering edge of sternocleidomastoid. At C7 they appear as a single group.", c: 2,
        r3: { cap: "No motor response: a sensory nerve", who: "Supraclavicular nerves (C3, C4) → skin over the clavicle, shoulder and upper chest", view: { body: "neck" }, mus: [], palsy: "Numbness over the clavicle, the top of the shoulder and the upper chest." } },
      { id: "phr", t: "nerve", n: "Phrenic nerve", l: "Phr", k: "circle", cx: 150, cy: 177, r: 5.5, lx: 124, ly: 168, avoid: 1, wrong: 1, m: "The diaphragm on that side", s: "Hiccup-like twitch of the diaphragm", wn: "The tip is beneath the prevertebral layer. Withdraw above it.", x: "Beneath the prevertebral layer, on the anterior scalene. The supraclavicular nerves leave C4 with it and pierce the prevertebral layer; the phrenic nerve stays beneath.", c: 1,
        r3: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] }, mus: ["Diaphragm"], post: { dia: -14 }, palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Patients with poor lung reserve may not tolerate it." } },
      { id: "rc5", t: "nerve", n: "C5 root", l: "C5", k: "circle", cx: 208, cy: 204, r: 19, lx: 208, ly: 208, avoid: 1, wrong: 1, m: "Deltoid, supraspinatus, infraspinatus and biceps, through the superior trunk", s: "Shoulder abducts", mv: "sabd", wn: "This is the brachial plexus, beneath the prevertebral layer. Withdraw above the layer.", x: "Beneath the prevertebral layer. At C7 the C5 and C6 rami are joining to form the upper trunk. Not a target for this block.", c: 2,
        r3: { cap: "Shoulder abduction", who: "C5 root → deltoid and supraspinatus", re: "deltoid|supraspinatus", move: "sabd", view: { move: 1, zoom: 0.72 }, root: "C5", mus: ["Deltoid", "Supraspinatus", "Infraspinatus", "Biceps brachii", "Brachialis"], palsy: "Weak shoulder abduction and external rotation, and weak elbow flexion." } },
      { id: "rc6", t: "nerve", n: "C6 root", l: "C6", k: "duo", a: [218, 258, 20], b: [222, 298, 20], cx: 220, cy: 278, r: 20, lx: 220, ly: 282, avoid: 1, wrong: 1, m: "Biceps, brachioradialis and the wrist extensors, through the superior trunk", s: "Elbow flexes", mv: "elbowflex", wn: "This is the brachial plexus, beneath the prevertebral layer. Withdraw above the layer.", x: "Deeper again, beneath the prevertebral layer. Not a target for this block.", c: 2,
        r3: { cap: "Elbow flexion", who: "C6 root → biceps, brachialis and brachioradialis", re: "biceps brachii|\\bbrachialis|brachioradialis", move: "elbowflex", view: { move: 1, zoom: 0.8 }, root: "C6", mus: ["Biceps brachii", "Brachioradialis", "Extensor carpi radialis longus and brevis", "Supinator"], palsy: "Weak elbow flexion and wrist extension." } }
    ],
    groove: "M150 46H640V146C540 136 460 132 380 133C340 134 300 137 260 142C214 148 180 154 150 164Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Subcutaneous tissue, above the investing layer", "Platysma and the external jugular vein lie in this layer. The supraclavicular nerves are still beneath the investing layer here."],
      groove: ["Between the investing and prevertebral layers", "Fat of the posterior triangle. The supraclavicular nerves lie here, just lateral to the edge of sternocleidomastoid, on their way down over the clavicle."],
      deep: ["Beneath the prevertebral layer", "Too deep. The upper trunk and the phrenic nerve lie here: an injection at this depth becomes a brachial plexus block."]
    },
    targetNote: "This is the target: beside the cluster of supraclavicular nerves, above the prevertebral layer.",
    la: { "in": [340, 120, 34, 9], ex: [340, 120, 34, 9] },
    consensus: "No consensus statement lists core sonoanatomy for this block. The structures marked are those named in the technique descriptions referenced on this page.",
    recLab: { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] },
    refs: { press: 19, dog: 20, last: 21, cons: 2, where: 1 },
    pressNote: "No pressure study exists for these small sensory nerves. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more",
    noStim: 1,
    stimNote: "The supraclavicular nerves are sensory, so stimulation gives no motor response to look for. The phrenic nerve and the upper trunk beneath the prevertebral layer are motor. This model does not use a nerve stimulator for this block.",
    avoidNote: "Before the needle goes in, find the external jugular vein. Beneath the prevertebral layer lie the phrenic nerve and the upper trunk: the needle must not reach them.",
    wrongNote: "Note where this nerve lies and keep the needle above the prevertebral layer.",
    inj: {
      skin: "A skin wheal only. The nerves lie beneath the investing layer.",
      tri: "The fluid stays in the subcutaneous tissue, above the investing layer. The studies of this block placed it deeper, between the investing and prevertebral layers.", triZ: ["plat"],
      z: {
        scm: ["The fluid swells inside sternocleidomastoid. Withdraw and aim just lateral to its edge.", 18, 10],
        msm: ["Inside the middle scalene, beneath the prevertebral layer. Withdraw above the layer.", 18, 12],
        asm: ["Inside the anterior scalene, next to the phrenic nerve. Withdraw above the prevertebral layer.", 18, 12]
      },
      deep: "Beneath the prevertebral layer. Fluid here reaches the upper trunk and the phrenic nerve, and the block becomes a brachial plexus block. Withdraw above the layer.",
      medial: [270, "Under sternocleidomastoid, medial to the cluster. Withdraw towards the tapering edge of the muscle."],
      far: [120, "In the right plane, but far from the nerves. Move towards the tapering edge of sternocleidomastoid."],
      good: { "in": "The fluid spreads between the investing and prevertebral layers, around the supraclavicular nerves, and stays above the prevertebral layer.", ex: "The fluid spreads between the two layers, beside the nerves." },
      tail: "In a trial of 41 patients with a displaced clavicle fracture, an intended 3 mL placed here (3.8 mL on average) gave a pain score of 0 to 2 at one hour in 68%, against 19% with routine pain management.",
      refuse: "No pressure study exists for these small sensory nerves. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi."
    },
    cover: {
      nerves: { "Supraclavicular nerves (C3, C4)": "yes", "Transverse cervical nerve (C2, C3)": "part" },
      skinTitle: "Cutaneous nerves",
      dermL: [["SCN", "Over the clavicle, the top of the shoulder and the upper chest", "yes"], ["TCN", "Front of the neck: also blocked in 20% after 3 mL", "part"], ["GAN, LON", "Ear and the scalp behind it", "no"], ["C5–6", "Outer arm (upper trunk, beneath the prevertebral layer)", "no"]],
      groups: [],
      myoTitle: "Motor block: none intended",
      myo: [["Phrenic", "Diaphragm", "Phrenic nerve, beneath the prevertebral layer", "no"], ["C5–6", "Shoulder abduction, elbow flexion", "Upper trunk, beneath the prevertebral layer", "no"]],
      myoNote: "The supraclavicular nerves are sensory. Diaphragm movement was not measured in the descriptive study of this injection. With an intermediate cervical plexus block of 5 mL and a clavipectoral block, none of 20 patients had hemidiaphragmatic paralysis as defined by the trial. When a modified longitudinal injection in the intermediate plane was used to improve this block in volunteers, complete paralysis followed in about three in ten. The paper’s table and text give slightly different figures.",
      osteo: [["Clavicle: upper and front surfaces, whole length", "yes", 3], ["Clavicle: lower and back surfaces", "no", 3], ["Sternoclavicular joint", "yes", 3], ["Acromioclavicular joint (shared with the lateral pectoral nerve)", "part", 3]],
      bones: { "right clavicle": "part" },
      view: { body: "neck" }, peel: { c: [-90, -40, 1380], r: 250, rg: "neck" },
      level: ["Why above the prevertebral layer", "The supraclavicular nerves leave C4 with the phrenic nerve, run beneath the prevertebral layer and then pierce it; the phrenic nerve stays beneath. Fluid kept above the layer is meant to reach the nerves and spare the phrenic nerve.", 1],
      cites: { derm: [2, 1, 7], myo: [2, 11, 22], osteo: [3] },
      note: "Draft awaiting review. The innervation of the clavicle is debated: the bone view follows one cadaver study of 40 clavicles. Skin territories are whole-nerve maps."
    },
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, through the subcutaneous fat." },
      { to: "pre+3", fas: "pre", hold: 2800 },
      { to: "L-3", say: "The tip lies in the fat between the two layers, just lateral to the tapering edge of sternocleidomastoid, beside the cluster of supraclavicular nerves. The prevertebral layer is beneath: stay above it.", hold: 3400 },
      { say: "Inject against low pressure. The fluid spreads between the two layers, around the nerves. The model gives 5 mL; the clinical studies used 3 to 4 mL.", inject: 1, vol: 5, hold: 4200 },
      { say: "Beneath the prevertebral layer lie the upper trunk and the phrenic nerve. Push through it and this becomes a brachial plexus block.", hold: 3800 },
      { say: "Now try it yourself: drag the needle and inject at different depths to see what each one reaches.", hold: 3200 }
    ]
  };
})();
