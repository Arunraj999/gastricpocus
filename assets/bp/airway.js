/* NORA² block player: airway nerve blocks for awake tracheal intubation (ids "sln" and "ttb").
   DRAFT awaiting clinical sign-off (6 December 2026). Original schematics, not ultrasound images.

   sln: internal branch of the superior laryngeal nerve, transverse view between the hyoid bone and the thyroid
   cartilage, needle in plane from medial to lateral (Shan 2024, ref 10). The engine always brings the needle in from
   the right of the picture, so here the right of the picture is medial (the midline) and the left is lateral.
   Scale: mm = 0.065 mm per px (41.6 mm wide, 23 mm deep). The thyrohyoid membrane is drawn about 17 mm under the
   skin: mean skin-to-membrane depth 1.69 cm (SD 0.38) in 40 volunteers (Stopar-Pintaric 2015, ref 7).
   Fascia mapping (engine constraint, as on HN-01): `inv` and `pre` both sit on the skin line; the groove is all the
   tissue superficial to the thyrohyoid membrane; the membrane itself is an extra line (`thm`) that resists and pops.
   The target lies just above the membrane (refs 7, 10, 11). Only structures named in the cited technique papers are
   drawn: sternohyoid and thyrohyoid (strap muscles), the membrane, the nerve, the superior laryngeal artery
   (refs 3, 6) and the carotid artery laterally (ref 10 names it as a landmark-technique risk).

   ttb: transtracheal (translaryngeal) injection through the cricothyroid membrane. Schematic midline sagittal
   section, NOT an ultrasound image: the injection is a landmark technique, with ultrasound used beforehand to find
   the membrane (refs 1, 24). The right of the picture is cranial, so the engine's needle points caudally.
   Scale: mm = 0.065. Skin-to-membrane depth about 8.4 mm: CT mean 8.12 mm (IQR 6.36-11.70; ref 25).
   Membrane height drawn about 10 mm (cadaver mean 10.4 mm) with the cricothyroid artery over its upper half (ref 29).
   The engine only lets the tip move to the left of the entry point, so the entry is set cranial to the membrane and the
   needle runs obliquely in the caudal direction. The real puncture angle is not modelled.
   There is no nerve shape in ttb: the injection is topical, onto the mucosa, not a nerve block.
   sln coverVol 0.5: the engine's interim caption "This skin will be numb while the block lasts" would be wrong for a
   mucosal block, so the coverage screen opens as soon as a good injection starts.
   svFig (right-hand panel, 6 Dec 2026 scoping review): original drawings on each player's own coordinates.
   sln: transverse section at the thyrohyoid membrane, lateral on the left, data-k ca, sla, isln, plus a small side view.
   ttb: midline sagittal section, caudal on the left, data-k thy, cri, cta. ttb has no nerve shape and thy/cri have no
   avoid flag, so in the current engine only the cricothyroid artery (vessel state) lights there. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on airway-nerve-blocks.html */
  var REFS_SLN = { press: 26, dog: 27, last: 28, cons: 10, where: 7 };
  var REFS_TTB = { press: 26, dog: 27, last: 28, cons: 1, where: 11 };

  var SKIN = "M0 47H640";
  var THM = "M0 326C120 322 240 316 330 312C430 308 540 304 640 300";
  var SENS = function (who, palsy) { return { cap: "No motor response: a sensory nerve", who: who, view: { body: "neck" }, mus: [], palsy: palsy }; };

  var COVER = function (dermL, lvl) { return {
    nerves: {},
    skinTitle: "Mucosa, not skin",
    spreadNote: "The lining of the airway will be numb while the block lasts: no skin is numb.",
    stages: [["Mucosa · not on the 3D skin", "These blocks numb the lining of the airway, not the skin, so the 3D skin stays uncoloured. The mucosal areas are listed below."], null,
      ["Larynx muscles · not in the 3D model", "The laryngeal muscles are not yet in the 3D model, so no muscle is tinted."], null,
      ["Bone · none", "No bone is anaesthetised by these blocks. The bones are shown for orientation."]],
    dermL: dermL,
    groups: [],
    myoTitle: "Larynx: motor effects",
    myo: [["Ext", "Tension of the vocal cords", "Cricothyroid, through the external branch of the superior laryngeal nerve: not targeted, but fluid placed outside the membrane may reach it", "part"],
          ["RLN", "Opening and closing the vocal cords", "All other intrinsic muscles of the larynx, through the recurrent laryngeal nerve: not blocked by these techniques", "no"]],
    myoNote: "The cricothyroid and the intrinsic muscles of the larynx are not yet in the 3D model, so the 3D view shows no muscle for these blocks. Hoarseness before intubation was reported in 72% after a parasagittal and 40% after a transverse ultrasound-guided block, put down by the authors to spread to the external branch.",
    osteoTitle: "Bone: none",
    osteo: [["No bone or joint is anaesthetised by these blocks", "no"]],
    view: { body: "neck" }, peel: { c: [-70, -40, 1400], r: 200, rg: "neck" },
    level: lvl,
    cites: { derm: [2, 21], myo: [2, 10] },
    note: "Draft awaiting clinical sign-off (6 December 2026). These blocks numb mucosa, not skin, so the 3D skin is shown uncoloured. The larynx, its cartilages and its muscles are not yet in the 3D model."
  }; };
  var DERM_SLN = [["iSLN", "Mucosa above the vocal cords (internal branch): base of the tongue, back of the epiglottis, aryepiglottic folds and arytenoids", "yes"],
    ["RLN", "Vocal cords and the trachea below them (recurrent laryngeal nerve): add a transtracheal injection or topical spray", "no"],
    ["IX", "Back third of the tongue, vallecula, front of the epiglottis, pharyngeal walls and tonsils (glossopharyngeal nerve)", "no"],
    ["Skin", "No skin is numb: this is a mucosal block", "no"]];
  var DERM_TTB = [["TT", "Larynx and trachea below the vocal cords, sprayed by the cough the injection provokes", "yes"],
    ["iSLN", "Mucosa above the vocal cords (internal branch of the superior laryngeal nerve): needs its own block or topical spray", "no"],
    ["IX", "Back of the tongue and oropharynx (glossopharyngeal nerve)", "no"],
    ["Skin", "No skin is numb: this is a topical injection", "no"]];
  var ALTS = [["sln", "Superior laryngeal nerve (internal branch)"], ["ttb", "Transtracheal injection"]];
  var SV = { region: "Front of the neck: larynx", view: { body: "neck" }, level: ["Two techniques", "Use Nerve, above the image, to switch between the superior laryngeal nerve block and the transtracheal injection.", 1] };
  var PRESS = "No pressure study exists for the superior laryngeal nerve. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No pressure study exists for the superior laryngeal nerve. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var RECLAB = { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] };

  R.sln = {
    title: "Superior laryngeal nerve block (internal branch): thyrohyoid membrane, transverse view, in plane from medial to lateral",
    scanTitle: "Sonoanatomy between the hyoid bone and the thyroid cartilage (transverse, right side)",
    mm: 0.065, entry: [640, 60], target: [312, 304], ori: ["Lateral", "Medial (midline)"],
    alts: ALTS, altLabel: "Nerve", sv: SV, coverVol: 0.5,
    svFig: { svg: "<svg viewBox=\"0 0 640 400\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Transverse section between the hyoid bone and the thyroid cartilage, right side, matching the player: strap muscles, the thyrohyoid membrane, the internal branch of the superior laryngeal nerve, the superior laryngeal artery, the carotid artery and the spaces beneath the membrane, with the needle route from the midline\"><rect width=\"640\" height=\"400\" fill=\"#0B1020\"/><rect x=\"0\" y=\"40\" width=\"640\" height=\"8\" fill=\"#C99A86\"/><rect x=\"0\" y=\"48\" width=\"640\" height=\"12\" fill=\"#DDB564\" opacity=\".22\"/><path d=\"M360 96C440 90 540 88 640 90V160C560 164 470 166 400 158C380 140 366 118 360 96Z\" fill=\"#8E3B46\"/><path d=\"M40 214C150 196 300 182 420 176C500 172 580 172 640 174V284C540 288 430 292 330 296C230 300 130 304 40 308C30 280 30 240 40 214Z\" fill=\"#8E3B46\" opacity=\".88\"/><path d=\"M60 330C160 324 250 318 330 314C430 310 540 306 640 302V400H60Z\" fill=\"#DDB564\" opacity=\".2\"/><path d=\"M430 396C490 384 570 380 640 382\" fill=\"none\" stroke=\"#D98C8C\" stroke-width=\"7\" stroke-linecap=\"round\"/><g data-k=\"ca\"><circle cx=\"34\" cy=\"362\" r=\"40\" fill=\"#D8402F\"/></g><path class=\"spread\" d=\"M232 306C270 296 334 294 380 298C366 312 290 316 232 314Z\" fill=\"#1FC8B4\"/><path d=\"M0 326C120 322 240 316 330 312C430 308 540 304 640 300\" fill=\"none\" stroke=\"#E8E2D0\" stroke-width=\"3\"/><g data-k=\"sla\"><circle cx=\"194\" cy=\"309\" r=\"9\" fill=\"#D8402F\"/></g><g data-k=\"isln\"><circle cx=\"286\" cy=\"305\" r=\"7\" fill=\"#F6C445\"/></g><path d=\"M640 60L312 304\" stroke=\"#FFC61A\" stroke-width=\"2.2\" stroke-dasharray=\"8 5\"/><circle cx=\"312\" cy=\"304\" r=\"11\" fill=\"none\" stroke=\"#FFC61A\" stroke-width=\"2\"/><rect x=\"52\" y=\"68\" width=\"216\" height=\"112\" rx=\"8\" fill=\"#121A2E\" stroke=\"#3A4252\"/><path d=\"M110 104L226 98L222 126L112 132Z\" fill=\"#E8E2D0\" opacity=\".25\"/><path d=\"M106 104C140 100 190 98 230 96\" fill=\"none\" stroke=\"#EFE6CF\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M112 132L222 126L216 168L120 172Z\" fill=\"#EFE6CF\" opacity=\".85\"/><path d=\"M60 110C96 112 132 114 162 116\" fill=\"none\" stroke=\"#F6C445\" stroke-width=\"2.2\"/><path d=\"M162 116C174 120 182 126 188 136\" fill=\"none\" stroke=\"#F6C445\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\"/><path d=\"M92 116H240\" stroke=\"#FF8A7A\" stroke-width=\"1.4\" stroke-dasharray=\"5 3\"/><g font-family=\"monospace\" font-size=\"12\" fill=\"#C9D2E3\"><text x=\"12\" y=\"26\">Thyrohyoid membrane &#183; right side &#183; transverse</text><text x=\"628\" y=\"26\" text-anchor=\"end\">&#8592; lateral &#183; midline &#8594;</text><text x=\"400\" y=\"132\" fill=\"#fff\">sternohyoid</text><text x=\"220\" y=\"252\" fill=\"#fff\">thyrohyoid</text><text x=\"404\" y=\"332\">thyrohyoid membrane</text><text x=\"448\" y=\"354\">pre-epiglottic space</text><text x=\"440\" y=\"380\" fill=\"#D98C8C\" font-size=\"11\">epiglottis</text><text x=\"34\" y=\"366\" fill=\"#fff\" text-anchor=\"middle\" font-size=\"11\">carotid</text><text x=\"90\" y=\"388\">paraglottic space</text><text x=\"500\" y=\"186\" font-weight=\"700\" fill=\"#FFC61A\">needle route</text></g><g font-family=\"monospace\" font-size=\"10.5\" fill=\"#C9D2E3\"><text x=\"60\" y=\"84\">side view, front on the right</text><text x=\"236\" y=\"100\">hyoid</text><text x=\"244\" y=\"120\" fill=\"#FF8A7A\">plane</text><text x=\"140\" y=\"156\" fill=\"#17191d\">thyroid</text></g><text x=\"150\" y=\"292\" font-family=\"monospace\" font-size=\"12\" fill=\"#FF8A7A\">sup. laryngeal a.</text><text x=\"286\" y=\"342\" font-family=\"monospace\" font-size=\"12\" fill=\"#F6C445\" text-anchor=\"middle\">internal branch</text><path d=\"M286 330V313\" stroke=\"#F6C445\" stroke-width=\"1\" opacity=\".8\"/></svg>",
      cap: "Original illustration: transverse section between the hyoid bone and the thyroid cartilage, right side, lateral on the left and the midline on the right, drawn to match the player, with a small side view. Dashed line: the needle route, in plane from medial to lateral; teal: the expected spread on the thyrohyoid membrane. Not to scale." },
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. The needle crosses no named fascia before the strap muscles." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. The needle crosses no named fascia before the strap muscles." },
      { id: "thm", n: "Thyrohyoid membrane", d: THM, res: 20, t: "The bright line between the hyoid bone and the thyroid cartilage. The internal branch of the superior laryngeal nerve and the superior laryngeal artery pierce it. The target is just above it, beneath the thyrohyoid muscle. Beneath it lie the pre-epiglottic and paraglottic spaces." }
    ],
    shapes: [
      { id: "sh", t: "muscle", n: "Sternohyoid", l: "SH", k: "path", d: "M360 96C440 90 540 88 640 90V160C560 164 470 166 400 158C380 140 366 118 360 96Z", lx: 520, ly: 132, rec: "weak", x: "The most superficial strap muscle, beside the midline. The needle passes through or beside it on the way to the membrane." },
      { id: "th", t: "muscle", n: "Thyrohyoid", l: "TH", k: "path", d: "M40 214C150 196 300 182 420 176C500 172 580 172 640 174V284C540 288 430 292 330 296C230 300 130 304 40 308C30 280 30 240 40 214Z", lx: 300, ly: 246, rec: "strong", x: "The strap muscle that lies directly on the thyrohyoid membrane. The target space is between this muscle and the membrane." + c(10), c: 11 },
      { id: "sla", t: "artery", n: "Superior laryngeal artery", l: "SLA", k: "circle", cx: 194, cy: 309, r: 9, lx: 194, ly: 290, avoid: 1, rec: "strong", x: "Runs alongside the internal branch and pierces the thyrohyoid membrane with it. In 14 cadaver sides it lay about 6 mm from the nerve. Find it with colour Doppler: in the transverse approach it is used as a guide to the nerve." + c(3) + c(10) + c(12), c: 6 },
      { id: "ca", t: "artery", n: "Carotid artery", l: "CA", k: "circle", cx: 34, cy: 362, r: 40, lx: 40, ly: 366, avoid: 1, rec: "weak", x: "Lateral and deep. Puncture of the carotid artery is a recognised risk of the landmark technique, when the anatomy cannot be felt.", c: 10 },
      { id: "isln", t: "nerve", n: "Internal branch of the superior laryngeal nerve", l: "iSLN", k: "circle", cx: 286, cy: 305, r: 7, lx: 286, ly: 334, rec: "strong", target: 1,
        m: "The mucosa above the vocal cords: base of the tongue, back of the epiglottis, aryepiglottic folds and arytenoids", s: "No twitch: a sensory nerve",
        x: "The sensory branch of the superior laryngeal nerve. It runs with the superior laryngeal artery and pierces the thyrohyoid membrane." + c(3) + " It is often not seen: in 40 volunteers the membrane was found every time but the nerve never," + c(7) + " although another group saw it in volunteers with a hockey-stick probe." + c(8) + " After piercing the membrane it splits into branches to the piriform recess and the laryngeal vestibule." + c(5), c: 2,
        r3: SENS("Internal branch of the superior laryngeal nerve (vagus) → mucosa above the vocal cords", "Loss of sensation above the vocal cords, with blunted protective airway reflexes.") }
    ],
    groove: "M0 58H640V300C540 304 430 308 330 312C240 316 120 322 0 326Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the medial end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal."],
      groove: ["Superficial to the thyrohyoid membrane", "The strap muscles and the subcutaneous tissue lie here. The target is the plane between the thyrohyoid muscle and the membrane, where the nerve and the superior laryngeal artery run." + c(10)],
      deep: ["Beneath the thyrohyoid membrane", "The pre-epiglottic space towards the midline and the paraglottic space laterally." + c(11) + c(14)]
    },
    targetNote: "This is the target: between the thyrohyoid muscle and the thyrohyoid membrane, beside the nerve.",
    la: { "in": [300, 306, 56, 6], ex: [300, 306, 56, 6] },
    consensus: "No consensus statement lists core sonoanatomy for this block. The structures marked are those named in the technique descriptions referenced on this page.", recLab: RECLAB,
    refs: REFS_SLN, pressNote: PRESS,
    noStim: 1, stimNote: "The internal branch is sensory, so a nerve stimulator gives no motor response to look for. This model does not use one for this block.",
    avoidNote: "Before the needle goes in, find the superior laryngeal artery with colour Doppler. The carotid artery lies laterally and deeper.",
    wrongNote: "Note where this structure lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance through the strap muscles towards the membrane.", triZ: [],
      z: {
        sh: ["Inside sternohyoid. Too superficial: the target lies beneath the thyrohyoid muscle, on the membrane.", 18, 10],
        th: ["Inside the thyrohyoid muscle. The target is just beneath it, on the membrane: advance a little.", 18, 10]
      },
      deep: "Beneath the thyrohyoid membrane, in the paraglottic space. In one cadaver study of a landmark technique, dye went into this space and stained the nerve in 39 of 40 injections." + c(14) + " The ultrasound technique shown here aims just above the membrane instead." + c(7) + c(10),
      medial: [150, "Lateral of the nerve, towards the carotid artery. Bring the tip back medially, beside the nerve and away from the superior laryngeal artery."],
      far: [40, "Not yet at the target. Bring the tip beneath the thyrohyoid muscle, onto the membrane, beside the nerve."],
      good: { "in": "The fluid spreads between the thyrohyoid muscle and the thyrohyoid membrane, around the internal branch where it meets the membrane.", ex: "The fluid spreads between the thyrohyoid muscle and the thyrohyoid membrane." },
      tail: "In three cadavers, 2 mL placed just superficial to the membrane under ultrasound surrounded the nerve every time.",
      refuse: REFUSE
    },
    cover: COVER(DERM_SLN, ["Superior laryngeal nerve, internal branch", "2 mL of lidocaine 2% on each side in the trial that compared the transverse and parasagittal views.", 10]),
    steps: [
      { to: 14, say: "The needle enters at the medial end of the probe, in plane, and travels from medial to lateral." },
      { to: 150, say: "It passes through the strap muscles. Find the superior laryngeal artery with colour Doppler first: it runs beside the nerve.", hold: 3400 },
      { to: "L", say: "The tip lies between the thyrohyoid muscle and the thyrohyoid membrane, beside the nerve.", hold: 2800 },
      { say: "Aspirate, then inject 2 mL. The fluid spreads along the membrane, around the nerve.", inject: 1, vol: 2, hold: 4000 },
      { say: "In a trial of 50 patients, the parasagittal view with the needle out of plane was quicker than this transverse view: 113 against 188 seconds.", hold: 4200 },
      { say: "Now try it yourself: push through the membrane to see what lies beneath, and use Nerve, above the image, for the transtracheal injection.", hold: 3400 }
    ]
  };

  var CTM = "M0 232C80 228 160 224 250 222C262 200 268 186 280 178C320 174 370 174 412 178C420 190 440 196 470 194C540 190 600 182 640 178";
  R.ttb = {
    title: "Transtracheal injection through the cricothyroid membrane",
    scanTitle: "Schematic midline sagittal section through the larynx and upper trachea (not an ultrasound image)",
    mm: 0.065, entry: [420, 47], target: [300, 214], ori: ["Caudal", "Cranial"], no3d: 1,
    alts: ALTS, altLabel: "Nerve", sv: SV, coverVol: 3,
    svFig: { svg: "<svg viewBox=\"0 0 640 400\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Midline sagittal section through the cricothyroid membrane matching the player: thyroid and cricoid cartilages, the membrane, the cricothyroid artery over its upper half, the airway below the vocal cords and the oblique needle route into the lower half of the membrane\"><rect width=\"640\" height=\"400\" fill=\"#0B1020\"/><rect x=\"0\" y=\"40\" width=\"640\" height=\"8\" fill=\"#C99A86\"/><path d=\"M0 48H640V112C560 118 470 132 410 150L280 178L250 160C190 156 110 160 40 168L0 170Z\" fill=\"#DDB564\" opacity=\".14\"/><path d=\"M0 232C80 228 160 224 250 222C262 200 268 186 280 178C320 174 370 174 412 178C420 190 440 196 470 194C540 190 600 182 640 178V336C500 338 300 340 0 342Z\" fill=\"#04060c\"/><path d=\"M0 232C80 228 160 224 250 222C262 200 268 186 280 178C320 174 370 174 412 178C420 190 440 196 470 194C540 190 600 182 640 178\" fill=\"none\" stroke=\"#D98C8C\" stroke-width=\"1.5\" opacity=\".6\"/><path d=\"M0 342C300 340 500 338 640 336\" fill=\"none\" stroke=\"#D98C8C\" stroke-width=\"1.5\" opacity=\".6\"/><path class=\"spread\" d=\"M10 262C120 240 380 232 600 250C628 258 628 300 600 314C380 330 120 330 10 322Z\" fill=\"#1FC8B4\" fill-opacity=\".5\"/><path d=\"M600 186L540 334\" stroke=\"#E8E2D0\" stroke-width=\"9\" stroke-linecap=\"round\" opacity=\".55\"/><path d=\"M40 350C140 346 300 344 470 348L466 382C300 386 140 388 40 388Z\" fill=\"#EFE6CF\"/><path d=\"M480 336C500 326 530 326 548 334L544 352H482Z\" fill=\"#EFE6CF\" opacity=\".85\"/><rect x=\"0\" y=\"388\" width=\"640\" height=\"12\" fill=\"#8E3B46\" opacity=\".7\"/><g data-k=\"thy\"><path d=\"M410 150C470 132 560 118 640 112V158C560 164 480 172 420 186C412 176 408 164 410 150Z\" fill=\"#EFE6CF\"/></g><g data-k=\"cri\"><path d=\"M40 168C110 160 190 156 250 160C256 178 254 200 246 214C180 218 110 222 40 226Z\" fill=\"#EFE6CF\"/></g><path d=\"M280 178C320 174 370 174 412 178\" fill=\"none\" stroke=\"#E8E2D0\" stroke-width=\"4\"/><g data-k=\"cta\"><circle cx=\"380\" cy=\"168\" r=\"5\" fill=\"#D8402F\"/></g><path d=\"M420 47L300 214\" stroke=\"#FFC61A\" stroke-width=\"2.2\" stroke-dasharray=\"8 5\"/><circle cx=\"300\" cy=\"214\" r=\"11\" fill=\"none\" stroke=\"#FFC61A\" stroke-width=\"2\"/><path d=\"M436 84L384 162\" stroke=\"#C9D2E3\" stroke-width=\"1\"/><g font-family=\"monospace\" font-size=\"12\" fill=\"#C9D2E3\"><text x=\"12\" y=\"26\">Midline sagittal &#183; cricothyroid membrane</text><text x=\"628\" y=\"26\" text-anchor=\"end\">&#8592; caudal &#183; cranial &#8594;</text><text x=\"500\" y=\"104\">thyroid cartilage</text><text x=\"120\" y=\"150\">cricoid (arch)</text><text x=\"332\" y=\"198\">cricothyroid</text><text x=\"332\" y=\"211\">membrane</text><text x=\"20\" y=\"262\" fill=\"#fff\">airway below the cords</text><text x=\"512\" y=\"236\" text-anchor=\"end\">vocal cord</text><text x=\"512\" y=\"250\" text-anchor=\"end\">(side wall)</text><text x=\"190\" y=\"374\" fill=\"#17191d\" font-size=\"11\">cricoid lamina (back)</text><text x=\"486\" y=\"330\" font-size=\"11\" text-anchor=\"end\">arytenoid</text><text x=\"20\" y=\"398\" fill=\"#fff\" font-size=\"11\">oesophagus</text><text x=\"6\" y=\"300\" font-size=\"11\">&#8592; trachea</text></g><text x=\"440\" y=\"82\" font-family=\"monospace\" font-size=\"12\" fill=\"#FF8A7A\">cricothyroid a.</text><text x=\"304\" y=\"100\" font-family=\"monospace\" font-size=\"12\" font-weight=\"700\" fill=\"#FFC61A\" text-anchor=\"end\">needle, midline</text></svg>",
      cap: "Original illustration: midline sagittal section through the larynx and upper trachea, caudal on the left and cranial on the right, drawn to match the player. Dashed line: the oblique needle route into the lower half of the cricothyroid membrane; teal: lidocaine in the airway, spread by the cough. Not an ultrasound image; not to scale." },
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin over the membrane, in the midline." },
      { id: "pre", n: "Cricothyroid membrane", d: CTM, res: 18, t: "The membrane between the thyroid cartilage above and the cricoid cartilage below. In 15 cadavers it averaged 10.4 mm high and 8.2 mm wide between the cricothyroid muscles. Beneath it is the airway, below the vocal cords." }
    ],
    shapes: [
      { id: "thy", t: "bone", n: "Thyroid cartilage", l: "Thyroid cartilage", k: "path", d: "M410 150C470 132 560 118 640 112V158C560 164 480 172 420 186C412 176 408 164 410 150Z", cortex: "M410 150C470 132 560 118 640 112", lx: 540, ly: 104, rec: "strong",
        hit: ["Cartilage: the thyroid cartilage", "The tip is on the thyroid cartilage, above the membrane. Withdraw and walk the tip down onto the membrane."],
        x: "The upper boundary of the membrane. Find its lower border by palpation or ultrasound before you start.", c: 24 },
      { id: "cri", t: "bone", n: "Cricoid cartilage", l: "Cricoid", k: "path", d: "M40 168C110 160 190 156 250 160C256 178 254 200 246 214C180 218 110 222 40 226Z", cortex: "M40 168C110 160 190 156 250 160", lx: 140, ly: 152, rec: "strong",
        hit: ["Cartilage: the cricoid cartilage", "The tip is on the cricoid ring, below the membrane. Withdraw and walk the tip up onto the membrane."],
        x: "The lower boundary of the membrane: a complete ring of cartilage.", c: 24 },
      { id: "cta", t: "artery", n: "Cricothyroid artery", l: "CTA", k: "circle", cx: 380, cy: 168, r: 5, lx: 392, ly: 152, avoid: 1, rec: "weak", x: "A small artery that crosses the upper half of the membrane. In 15 cadavers it crossed the upper half in all but one, so this model enters through the lower half.", c: 29 }
    ],
    groove: "M0 232C80 228 160 224 250 222C262 200 268 186 280 178C320 174 370 174 412 178C420 190 440 196 470 194C540 190 600 182 640 178V400H0Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. It goes in through the midline, over the lower half of the membrane, with a syringe attached."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["In front of the membrane", "Not yet in the airway: no air can be aspirated."],
      groove: ["Inside the airway, below the vocal cords", "Air aspirates freely into the syringe: the tip is in the airway." + c(2) + c(11)],
      deep: ["Beyond the airway", "Withdraw into the airway."]
    },
    targetNote: "This is the target: just inside the airway, beneath the lower half of the membrane. Air aspirates freely.",
    la: { "in": [296, 232, 40, 30], ex: [296, 232, 40, 30] },
    consensus: "No consensus statement covers this injection. The structures marked are those named in the anatomical studies referenced on this page.", recLab: RECLAB,
    refs: REFS_TTB, pressNote: PRESS,
    noStim: 1, stimNote: "There is no nerve to find here: this is a topical injection into the airway, not a nerve block.",
    avoidNote: "Before the needle goes in, find the membrane in the midline. The cricothyroid artery crosses its upper half.",
    wrongNote: "Note where this structure lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only. Air cannot be aspirated until the tip is through the membrane.",
      tri: "Not yet in the airway: no air aspirates. Advance through the membrane until air flows freely into the syringe.", triZ: [],
      z: {},
      deep: "Withdraw into the airway.",
      good: { "in": "Air aspirated freely, so the injection goes into the airway. The patient coughs, and the cough spreads the solution over the larynx and trachea below the cords.", ex: "The solution goes into the airway, below the vocal cords." },
      tail: "One trial injected 5 mL of lidocaine 2% (100 mg) at the end of expiration after free aspiration of air;" + c(11) + " a review describes 4 mL of lidocaine 4% (160 mg)" + c(2) + ", and a study of combined blocks 3 mL of lidocaine 2% (60 mg)" + c(30) + ".",
      refuse: REFUSE
    },
    cover: COVER(DERM_TTB, ["Transtracheal injection", "The larynx and trachea below the vocal cords. It is usually combined with a superior laryngeal nerve block or topical spray above the cords.", 2]),
    steps: [
      { to: 10, say: "The needle enters in the midline with a syringe of local anaesthetic attached, aimed at the lower half of the membrane." },
      { to: "pre+3", fas: "pre", hold: 3000 },
      { to: "L", say: "Air aspirates freely: the tip is in the airway, below the vocal cords.", hold: 2800 },
      { say: "Inject at the end of expiration, then withdraw. The cough spreads the solution over the larynx and trachea.", inject: 1, vol: 4, hold: 4000 },
      { say: "Ultrasound finds the membrane more often than palpation when it is hard to feel, so scan before you start.", hold: 3600 },
      { say: "Now try it yourself: touch each cartilage, and see the cricothyroid artery over the upper half of the membrane.", hold: 3400 }
    ]
  };
})();
