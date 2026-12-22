/* NORA² block player: stellate ganglion block, ultrasound-guided at C6 (id "sgb").
   DRAFT awaiting clinical sign-off (6 December 2026). Original schematic, not an ultrasound image.

   Section: transverse at C6, right side. Left of the picture = medial, right = lateral. The engine always brings the
   needle in from the right, which matches the lateral in-plane approach (Gofeld 2009, ref 1).
   Scale: mm = 0.1 mm per px (64 x 35 mm). Depths drawn to two cited values:
   - the target (front of longus colli, beneath the prevertebral fascia) is 22 mm under the skin: with ultrasound
     guidance the needle went in to a mean depth of 22 +/- 3 mm (Kapral 1995, ref 5);
   - longus colli is drawn 11 mm thick: its mean anteroposterior width at C6 was 11 mm (ref 1).
   Other positions are relational only (no other depth is cited). The thyroid gland, trachea and the air in it are
   not drawn: the engine has no shape type for glands, viscera or air.
   Variants: "Left side" unhides the oesophagus (refs 6, 7); "Vertebral artery outside its foramen" (7%, ref 7) moves
   the vertebral artery onto the front of longus colli (case report, ref 9). The picture is not mirrored for the left.
   Engine workarounds: coverVol 0.5, because the interim "Local anaesthetic · This skin will be numb" caption would
   mislabel a sympathetic block; and each r3.mus has one plain-text line, because an empty list prints
   "No muscle: a sensory nerve", which is wrong for the sympathetic trunk, the vagus and the recurrent laryngeal nerve.
   The C6 root has id "r6", not "c6": site.css colours any shape with id c5/c6 blue once a block is complete.
   svFig (right-hand panel, 6 Dec 2026 scoping review): an original transverse drawing at C6, right side, medial on the left,
   on the player's own coordinates; data-k ids match the shapes oes, ijv, ca, vag, rln, ita, va, r6, st; the teal
   class="spread" is the expected injectate beneath the prevertebral fascia. Refs 34 and 44 added on the page (Won 2020:
   trunk above the fascia at C6 in cadavers; Kim 2025: hand warmed in 38% after 5 mL). */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on stellate-ganglion.html */
  var REFS = { press: 30, dog: 31, last: 32, va: 29, cons: 2, where: 1 };

  var PRE = "M0 262C120 258 240 258 330 264C380 268 420 270 470 268C540 266 600 264 640 266";

  R.sgb = {
    title: "Stellate ganglion block: C6, lateral in-plane approach, beneath the prevertebral fascia on longus colli",
    scanTitle: "Sonoanatomy at C6 (transverse, right side)",
    mm: 0.1, entry: [640, 60], target: [282, 270], ori: ["Medial", "Lateral"], coverVol: 0.5,
    sv: { region: "Right side of the neck at C6", view: { body: "neck" }, level: ["C6, beneath the prevertebral fascia", "The sympathetic trunk lies on longus colli at C6. The stellate ganglion is lower, at C7 to T1: fluid placed here spreads down to it.", 2] },
    varLabel: "Side and variation", varRef: 7,
    svFigOff: { svg: "<svg viewBox=\"0 0 640 400\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Transverse section of the right side of the neck at C6 matching the player: the sympathetic trunk on longus colli beneath the prevertebral fascia, the carotid sheath, the inferior thyroid and vertebral arteries, the recurrent laryngeal nerve, the C6 root and the lateral needle route\"><rect width=\"640\" height=\"400\" fill=\"#0B1020\"/><rect x=\"0\" y=\"40\" width=\"640\" height=\"9\" fill=\"#C99A86\"/><path d=\"M0 62C200 60 420 58 640 62\" fill=\"none\" stroke=\"#E8E2D0\" stroke-width=\"1.4\" stroke-dasharray=\"8 5\"/><circle cx=\"30\" cy=\"150\" r=\"50\" fill=\"#05070d\" stroke=\"#EFE6CF\" stroke-width=\"6\"/><path d=\"M78 112C130 100 210 110 252 138C272 156 268 182 248 190C206 198 140 190 96 174C74 158 70 130 78 112Z\" fill=\"#A35D63\" opacity=\".8\"/><g data-k=\"oes\"><path d=\"M0 206C40 198 100 198 126 212C142 224 140 246 122 254C90 258 40 256 0 254Z\" fill=\"#8E3B46\" fill-opacity=\".25\" stroke=\"#C9D2E3\" stroke-opacity=\".5\" stroke-dasharray=\"4 3\"/></g><path d=\"M300 76C380 68 520 66 640 68V146C560 144 460 136 380 116C340 104 314 92 300 76Z\" fill=\"#8E3B46\"/><path d=\"M44 288C100 280 200 276 300 277C322 280 334 292 338 306C342 330 340 360 336 388H40C28 350 30 310 44 288Z\" fill=\"#8E3B46\"/><path d=\"M334 306C338 294 350 286 366 286C386 286 402 294 408 308L412 346H332Z\" fill=\"#EFE6CF\"/><path d=\"M412 276C460 272 520 272 566 278C574 296 572 312 560 326C520 330 460 330 414 322C410 306 408 290 412 276Z\" fill=\"#8E3B46\" opacity=\".9\"/><path d=\"M520 350C540 340 566 338 590 344L600 380H516Z\" fill=\"#EFE6CF\"/><path d=\"M40 388H336C338 392 338 396 336 400H40Z\" fill=\"#EFE6CF\"/><ellipse cx=\"350\" cy=\"172\" rx=\"98\" ry=\"40\" transform=\"rotate(-16 350 172)\" fill=\"none\" stroke=\"#E8E2D0\" stroke-width=\"1.2\" stroke-dasharray=\"4 4\" opacity=\".7\"/><g data-k=\"ijv\"><ellipse cx=\"404\" cy=\"150\" rx=\"36\" ry=\"17\" fill=\"#3564CC\"/></g><g data-k=\"ca\"><circle cx=\"314\" cy=\"182\" r=\"34\" fill=\"#D8402F\"/></g><g data-k=\"vag\"><circle cx=\"362\" cy=\"192\" r=\"8\" fill=\"#F6C445\"/></g><g data-k=\"rln\"><circle cx=\"150\" cy=\"200\" r=\"5\" fill=\"#F6C445\"/></g><g data-k=\"ita\"><circle cx=\"190\" cy=\"246\" r=\"6\" fill=\"#D8402F\"/></g><g data-k=\"va\"><circle cx=\"362\" cy=\"366\" r=\"12\" fill=\"#D8402F\"/></g><g data-k=\"r6\"><circle cx=\"458\" cy=\"346\" r=\"15\" fill=\"#F6C445\"/></g><path class=\"spread\" d=\"M190 266C236 256 300 258 340 268C330 282 250 286 190 278Z\" fill=\"#1FC8B4\"/><path d=\"M0 262C120 258 240 258 330 264C380 268 420 270 470 268C540 266 600 264 640 266\" fill=\"none\" stroke=\"#E8E2D0\" stroke-width=\"2.4\"/><g data-k=\"st\"><circle cx=\"232\" cy=\"270\" r=\"7\" fill=\"#F6C445\"/></g><path d=\"M640 60L282 270\" stroke=\"#FFC61A\" stroke-width=\"2.2\" stroke-dasharray=\"8 5\"/><circle cx=\"282\" cy=\"270\" r=\"11\" fill=\"none\" stroke=\"#FFC61A\" stroke-width=\"2\"/><path d=\"M192 306L226 276\" stroke=\"#C9D2E3\" stroke-width=\"1\"/><g font-family=\"monospace\" font-size=\"12\" fill=\"#C9D2E3\"><text x=\"12\" y=\"26\">C6 &#183; right side &#183; lateral in-plane</text><text x=\"628\" y=\"26\" text-anchor=\"end\">&#8592; medial &#183; lateral &#8594;</text><text x=\"4\" y=\"154\" fill=\"#fff\">trachea</text><text x=\"140\" y=\"152\" fill=\"#fff\">thyroid</text><text x=\"540\" y=\"112\" fill=\"#fff\">SCM</text><text x=\"404\" y=\"155\" fill=\"#fff\" text-anchor=\"middle\">IJV</text><text x=\"314\" y=\"187\" fill=\"#fff\" text-anchor=\"middle\">CA</text><text x=\"262\" y=\"113\">carotid sheath</text><text x=\"440\" y=\"256\">prevertebral fascia</text><text x=\"326\" y=\"283\" font-size=\"11\">ant. tubercle</text><text x=\"450\" y=\"304\" fill=\"#fff\" font-size=\"11\">ant. scalene</text><text x=\"96\" y=\"350\" fill=\"#fff\">longus colli</text><text x=\"54\" y=\"398\" fill=\"#17191d\" font-size=\"11\">C6 body</text><text x=\"548\" y=\"396\" text-anchor=\"middle\" font-size=\"11\">post. tubercle</text><text x=\"8\" y=\"236\" fill=\"#9AA6BC\" font-size=\"11\">oesophagus (left)</text></g><g font-family=\"monospace\" font-size=\"12\" fill=\"#F6C445\"><text x=\"376\" y=\"187\">vagus</text><text x=\"160\" y=\"205\">RLN</text><text x=\"60\" y=\"318\">sympathetic trunk</text><text x=\"476\" y=\"346\">C6 root</text></g><g font-family=\"monospace\" font-size=\"12\" fill=\"#FF8A7A\"><text x=\"200\" y=\"236\">inf. thyroid a.</text><text x=\"380\" y=\"372\">vertebral a.</text></g><text x=\"500\" y=\"186\" font-family=\"monospace\" font-size=\"12\" font-weight=\"700\" fill=\"#FFC61A\">needle route</text><path d=\"M318 117L322 136\" stroke=\"#C9D2E3\" stroke-width=\"1\" opacity=\".7\"/></svg>",
      cap: "Original illustration: transverse section of the right side of the neck at C6, medial on the left, front at the top, drawn to match the player. Dashed line: the lateral in-plane route; teal: the expected spread beneath the prevertebral fascia. Not to scale." },
    variants: [
      { n: "Right side", t: "Right side at C6, lateral in-plane approach. In 100 adults scanned at C6 and C7, major vessels and the oesophagus often lay close to the anterior needle path; the authors suggested that a lateral approach at C6 may be safer." },
      { n: "Left side", t: "On the left the oesophagus may lie in the path. At C6 it lay lateral to the airway in 50% of 100 adults, and covered more than half the distance between the airway and the carotid artery in 14%. The picture is not mirrored.", set: { oes: { hide: 0 } } },
      { n: "Vertebral artery outside its foramen", f: "7%", t: "In 100 adults the vertebral artery lay outside its foramen at C6 in 7%. It may then lie close to the needle path: scan with colour Doppler before the needle goes in.",
        set: { va: { cx: 322, cy: 272, r: 11, lx: 322, ly: 252, x: "Outside its foramen at C6, on the front of longus colli. In one case report, an ultrasound scan before the block showed the vertebral and inferior thyroid arteries on the front of longus colli at C6." + c(9) + " Injected into this artery, 2.5 mg of bupivacaine has caused a grand mal seizure." + c(29) } } }
    ],
    fascia: [
      { id: "inv", n: "Investing layer of the deep cervical fascia", d: "M0 62C200 60 420 58 640 62", t: "The outer layer of deep fascia, under the skin and subcutaneous tissue. It encloses sternocleidomastoid." },
      { id: "pre", n: "Prevertebral fascia", d: PRE, t: "Covers longus colli and the scalene muscles. At C6 the cervical sympathetic trunk lies beneath it, on longus colli. Injection beneath it spreads down towards the stellate ganglion; injection above it can spread along the carotid sheath instead." + c(2) + " One cadaver study found the trunk above this fascia at C6 and beneath it at C7, so not every author agrees." + c(34) }
    ],
    shapes: [
      { id: "scm", t: "muscle", n: "Sternocleidomastoid", l: "SCM", k: "path", d: "M300 76C380 68 520 66 640 68V146C560 144 460 136 380 116C340 104 314 92 300 76Z", lx: 520, ly: 108, rec: "weak", x: "Superficial to the carotid sheath. In this model the needle passes through its lateral part." },
      { id: "ijv", t: "vein", n: "Internal jugular vein", l: "IJV", k: "ellipse", cx: 404, cy: 150, rx: 36, ry: 17, lx: 404, ly: 154, rec: "strong", x: "Thin-walled and compressible under probe pressure. Find it, and the carotid artery, before the needle goes in." + c(4), c: 2 },
      { id: "ca", t: "artery", n: "Carotid artery", l: "CA", k: "circle", cx: 314, cy: 182, r: 34, lx: 314, ly: 186, rec: "strong", x: "Round and pulsatile, in the carotid sheath. In this model the needle passes deep to it, to reach the front of longus colli." + c(1) + c(2), c: 2 },
      { id: "vag", t: "nerve", n: "Vagus nerve", l: "X", k: "circle", cx: 362, cy: 192, r: 8, lx: 380, ly: 210, avoid: 1, wrong: 1, rec: "weak", m: "The muscles of the pharynx and larynx, through its branches", s: "No twitch expected", wn: "The vagus nerve lies in the carotid sheath. Keep the needle and the spread away from the sheath.",
        x: "In the carotid sheath, behind the carotid artery and the internal jugular vein. In 12 patients, a 5 mL depot at C6 lay a mean of 5 mm from the vagus nerve." + c(5) + " Its branches supply the muscles of the pharynx and larynx." + c(33), c: 5,
        r3: { cap: "Vagus nerve: not the target", who: "Vagus nerve (cranial nerve X), in the carotid sheath", view: { body: "neck" }, mus: ["Muscles of the pharynx and larynx (not in the 3D model)"], palsy: "Not the target. Keep the needle and the spread away from the carotid sheath." } },
      { id: "rln", t: "nerve", n: "Recurrent laryngeal nerve", l: "RLN", k: "circle", cx: 150, cy: 200, r: 5, lx: 150, ly: 186, avoid: 1, wrong: 1, rec: "weak", m: "All the intrinsic muscles of the larynx except cricothyroid", s: "No twitch expected", wn: "This nerve lies medially, beside the trachea and the oesophagus. Spread here causes hoarseness.",
        x: "Lies medially, beside the trachea and the oesophagus." + c(3) + " It supplies all the intrinsic muscles of the larynx except cricothyroid." + c(33) + " Hoarseness followed 11.8 to 15.2% of ultrasound-guided blocks with 4 to 8 mL." + c(4), c: 3,
        r3: { cap: "Voice: the vocal cord on this side", who: "Recurrent laryngeal nerve (vagus) → intrinsic muscles of the larynx", view: { body: "neck" }, mus: ["Intrinsic muscles of the larynx, except cricothyroid (not in the 3D model)"], palsy: "Hoarseness while the block lasts." } },
      { id: "ita", t: "artery", n: "Inferior thyroid artery", l: "ITA", k: "circle", cx: 190, cy: 246, r: 6, lx: 190, ly: 232, avoid: 1, rec: "strong", x: "A small artery that can lie over the front of the C6 transverse process, close to the target. On CT of 160 sides, small arteries lay over the medial part of the C6 transverse process in 3.8% and of C7 in 51.3%; 5 of the 6 at C6 were the inferior thyroid artery. The authors name it as a likely source of retropharyngeal haematoma." + c(8) + " Look for it with colour Doppler." + c(4), c: 8 },
      { id: "oes", hide: 1, t: "muscle", n: "Oesophagus", l: "Oes", k: "path", d: "M0 206C40 198 100 198 126 212C142 224 140 246 122 254C90 258 40 256 0 254Z", lx: 60, ly: 232, avoid: 1, rec: "strong", x: "On the left the oesophagus can lie in the needle path. In 60 volunteers, it lay in the path of a conventional left-sided needle in 22 at C6 and 39 at C7." + c(6) + " An ultrasound scan has prevented oesophageal puncture." + c(3), c: 6 },
      { id: "lc", t: "muscle", n: "Longus colli", l: "LC", k: "path", d: "M44 288C100 280 200 276 300 277C322 280 334 292 338 306C342 330 340 360 336 388H40C28 350 30 310 44 288Z", lx: 190, ly: 336, rec: "strong", x: "Lies on the front of the vertebral body. Its mean front-to-back width at C6 was 11 mm. The target is its front surface: beneath the prevertebral fascia, but not inside the muscle." + c(1) + c(2), c: 1 },
      { id: "st", t: "nerve", n: "Cervical sympathetic trunk", l: "ST", k: "circle", cx: 232, cy: 270, r: 7, lx: 232, ly: 252, rec: "strong", target: 1,
        m: "The eye, the face, the arm and the hand (sympathetic supply)", s: "No twitch: a sympathetic nerve",
        x: "The cervical sympathetic trunk. At C6 it lies beneath the prevertebral fascia, on the front of longus colli." + c(1) + " The stellate ganglion itself lies lower, in front of the first rib at C7 to T1; fluid placed beneath the fascia at C6 spreads down to it." + c(1) + c(2), c: 1,
        r3: { cap: "No motor response: a sympathetic nerve", who: "Cervical sympathetic trunk → sympathetic supply to the eye, face, arm and hand", view: { body: "neck" }, mus: ["No skeletal muscle: sympathetic fibres only. Blocking them gives Horner's syndrome and a warmer hand"], palsy: "Horner's syndrome on this side: drooping eyelid, small pupil, red eye and a blocked nose. The hand warms." } },
      { id: "at", t: "bone", n: "Anterior tubercle of C6", l: "AT", k: "path", d: "M334 306C338 294 350 286 366 286C386 286 402 294 408 308L412 346H332Z", cortex: "M334 306C338 294 350 286 366 286C386 286 402 294 408 308", lx: 372, ly: 280, rec: "strong",
        hit: ["Bone: the anterior tubercle of C6", "The tip is on the anterior tubercle. The target lies medial to it, on the front of longus colli: withdraw and redirect."],
        x: "The front of the C6 transverse process. Fluoroscopy uses the transverse process as a landmark, but it is only a surrogate for the sympathetic trunk." + c(2), c: 2 },
      { id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: "M412 276C460 272 520 272 566 278C574 296 572 312 560 326C520 330 460 330 414 322C410 306 408 290 412 276Z", lx: 490, ly: 300, rec: "weak", x: "Lateral to the anterior tubercle, in front of the C6 root. Spread here can reach the brachial plexus." + c(14) },
      { id: "r6", t: "nerve", n: "C6 root", l: "C6", k: "circle", cx: 458, cy: 346, r: 15, lx: 458, ly: 350, avoid: 1, wrong: 1, rec: "strong", m: "Biceps, brachialis and brachioradialis", s: "Elbow flexes", wn: "This is the C6 root of the brachial plexus. Withdraw and redirect medially, onto longus colli.",
        x: "The C6 root, lateral to the anterior tubercle. In 12 patients, all 4 whose local anaesthetic depot came within 1 mm of the C6 root had paraesthesia in its skin segment." + c(5) + " Brachial plexus block was reported in 12 of 260 published complications." + c(14), c: 5,
        r3: { cap: "Elbow flexion", who: "C6 root → biceps, brachialis and brachioradialis", re: "biceps brachii|\\bbrachialis|brachioradialis", move: "elbowflex", view: { move: 1, zoom: 0.8 }, root: "C6", mus: ["Biceps brachii", "Brachioradialis", "Extensor carpi radialis longus and brevis", "Supinator"], palsy: "Weak elbow flexion and wrist extension." } },
      { id: "pt", t: "bone", n: "Posterior tubercle of C6", l: "PT", k: "path", d: "M520 350C540 340 566 338 590 344L600 380H516Z", cortex: "M520 350C540 340 566 338 590 344", lx: 560, ly: 334, rec: "weak",
        hit: ["Bone: the posterior tubercle of C6", "Far lateral to the target, behind the C6 root. Withdraw."],
        x: "The back of the C6 transverse process, lateral to the C6 root." },
      { id: "va", t: "artery", n: "Vertebral artery", l: "VA", k: "circle", cx: 362, cy: 366, r: 12, lx: 362, ly: 390, avoid: 1, rec: "strong",
        x: "Usually inside the foramen transversarium at C6, deep to the anterior tubercle. On CT of 160 sides it entered its foramen higher, at C5, in 2.5% and at C4 in 0.6%, so at C6 it lay outside the bone." + c(8) + " Injected into this artery, 2.5 mg of bupivacaine has caused a grand mal seizure." + c(29), c: 7 },
      { id: "vb", t: "bone", n: "C6 vertebral body", l: "C6 body", k: "path", d: "M40 388H336C338 392 338 396 336 400H40Z", cortex: "M40 388H336", lx: 120, ly: 398, rec: "weak",
        hit: ["Bone: the C6 vertebral body", "The tip has passed right through longus colli to bone. Far too deep: withdraw to the front surface of the muscle."],
        x: "The vertebral body, beneath longus colli." }
    ],
    groove: "M0 256C120 252 240 252 330 258C380 262 420 264 470 262C540 260 600 258 640 260V320H0Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "The needle is above the investing layer."],
      tri: ["Above the prevertebral fascia", "The carotid sheath lies in this layer. Injection here is extrafascial: in a trial of 50 patients it gave a smaller rise in hand temperature and less Horner's syndrome than injection beneath the fascia." + c(10)],
      groove: ["Beneath the prevertebral fascia", "The plane of the block. The sympathetic trunk lies here, on the front of longus colli." + c(1) + c(2)],
      deep: ["Too deep", "Deep to the plane of the block. The vertebral artery and the C6 root lie deeper and lateral. Withdraw."]
    },
    targetNote: "This is the target: on the front of longus colli, beneath the prevertebral fascia, beside the sympathetic trunk.",
    la: { "in": [256, 270, 64, 8], ex: [256, 270, 64, 8] },
    consensus: "No consensus statement lists core sonoanatomy for this block. The structures marked are those named in the technique descriptions and imaging studies referenced on this page.",
    recLab: { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] },
    refs: REFS,
    pressNote: "No pressure study exists for the sympathetic trunk. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more",
    noStim: 1, stimNote: "The sympathetic trunk gives no motor response, so a nerve stimulator has no end point here. This model does not use one for this block.",
    dopNote: "Scan the whole needle path with colour Doppler before the needle goes in. The inferior thyroid artery and, in some people, the vertebral artery can lie close to the target.",
    avoidNote: "Before the needle goes in, find the carotid artery, the internal jugular vein, the inferior thyroid artery and the vertebral artery with colour Doppler, and on the left the oesophagus.",
    wrongNote: "Note where this structure lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only.",
      tri: "Above the prevertebral fascia: an extrafascial injection. In a trial of 50 patients, injection beneath the fascia gave a larger rise in hand temperature, more Horner's syndrome and better pain relief." + c(10) + " Fluid above the fascia can spread along the carotid sheath." + c(2) + " Advance through the fascia.", triZ: ["scm"],
      z: {
        lc: ["Inside longus colli. The ideal tip is on the front surface of the muscle, not in its substance: withdraw slightly." + c(2), 14, 8],
        asm: ["Inside the anterior scalene, lateral to the target and close to the C6 root. Spread here can block the brachial plexus." + c(14) + " Withdraw and redirect medially.", 16, 10],
        oes: ["Inside the oesophagus. Withdraw at once." + c(6) + c(3), 12, 8]
      },
      deep: "Too deep. Withdraw to the front surface of longus colli.",
      medial: [150, "Medial of the target, towards the trachea, the oesophagus and the recurrent laryngeal nerve." + c(3) + " Bring the tip back laterally, onto the front of longus colli."],
      far: [80, "Beneath the fascia, but not yet at the target. Bring the tip onto the front of longus colli, beside the sympathetic trunk."],
      good: { "in": "The fluid spreads beneath the prevertebral fascia, over the front of longus colli and around the sympathetic trunk.", ex: "The fluid spreads beneath the prevertebral fascia, over the front of longus colli." },
      tail: "With this lateral approach, 5 mL of a contrast mixture spread from C4 to T1 in every patient.",
      refuse: "No pressure study exists for the sympathetic trunk. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi."
    },
    cover: {
      nerves: {},
      skinTitle: "Sympathetic effects, not a skin block",
      spreadNote: "The sympathetic supply to the head and arm on this side is blocked: no skin is numb.",
      stages: [["Skin · no numb skin", "A sympathetic block: no skin is numb, so the skin stays uncoloured. The expected effects are listed below."], null,
        ["Muscle · none intended", "No skeletal muscle is meant to be blocked. The muscles are shown as ghosts."], null,
        ["Bone · none", "No bone or joint is anaesthetised by this block. The bones are shown for orientation."]],
      dermL: [
        ["Eye", "Horner's syndrome on the blocked side: drooping upper eyelid and a small pupil. Ptosis followed 94 to 100% of ultrasound-guided blocks", "yes"],
        ["Eye", "Red eye (conjunctival injection)", "yes"],
        ["Nose", "Blocked nose (nasal congestion) on the blocked side", "yes"],
        ["Face", "Warmer face on the blocked side, with less sweating (anhidrosis, part of Horner's syndrome)", "part"],
        ["Hand", "Warmer hand: a rise of 1.5 °C or more in 44 to 55% after 4 to 8 mL, and in 38% after 5 mL in another trial", "part"],
        ["Arm", "Horner's syndrome shows that the fibres to the eye are blocked, not those to the arm: check the hand temperature", "part"],
        ["Arm", "More blood flow in the brachial artery", "yes"],
        ["Sweat", "A complete sympathetic block of the hand, shown by a sweat test, is often not reached", "part"],
        ["Skin", "No skin is numb: this is a sympathetic block, not a somatic one", "no"]
      ],
      groups: [],
      myoTitle: "Motor effects: none intended",
      myo: [["RLN", "Voice", "Recurrent laryngeal nerve, if the fluid spreads medially: hoarseness in 11.8 to 15.2%", "part"],
            ["C6", "Elbow flexion", "C6 root, if the fluid spreads laterally: brachial plexus block has been reported", "no"]],
      myoNote: "The intrinsic muscles of the larynx are not in the 3D model. No muscle is meant to be blocked. Hoarseness followed 11.8 to 15.2% of ultrasound-guided blocks with 4 to 8 mL, and brachial plexus block was reported in 12 of 260 published complications.",
      osteoTitle: "Bone: none",
      osteo: [["No bone or joint is anaesthetised by this block", "no"]],
      view: { body: "neck" }, peel: { c: [-70, -40, 1400], r: 200, rg: "neck" },
      level: ["C6, beneath the prevertebral fascia", "With the lateral approach, 5 mL spread from C4 to T1 beneath the fascia.", 1],
      cites: { derm: [4, 44, 13, 27, 12], myo: [4, 14] },
      note: "Draft awaiting clinical sign-off (6 December 2026). This is a sympathetic block, not a somatic one: no skin is numb, so the 3D skin is shown uncoloured. The sympathetic trunk, the larynx and its muscles are not in the 3D model, and the 3D view shows the right side only."
    },
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, and travels from lateral to medial." },
      { to: 200, say: "In this picture it passes deep to the internal jugular vein and the carotid artery, in front of the anterior tubercle. Scan with colour Doppler first for the inferior thyroid and vertebral arteries.", hold: 3800 },
      { to: "pre+3", fas: "pre", hold: 3200 },
      { to: "L", say: "The tip lies on the front of longus colli, beneath the prevertebral fascia, beside the sympathetic trunk.", hold: 2800 },
      { say: "Aspirate, then inject slowly in small amounts. The fluid spreads beneath the fascia along longus colli.", inject: 1, vol: 5, hold: 4000 },
      { say: "In a trial of 102 patients, 4, 6 and 8 mL gave similar success: a rise in hand temperature of 1.5 °C or more in 44 to 55%.", hold: 4200 },
      { say: "Now try it yourself: use Side and variation to see the left side and a vertebral artery outside its foramen.", hold: 3400 }
    ]
  };
})();
