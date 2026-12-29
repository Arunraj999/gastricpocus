/* NORA² block player: superficial and intermediate cervical plexus block (ids "scp" and "scp_int").
   Draft awaiting review. Original schematic, not an ultrasound image.

   Scale: mm = 0.065 mm per px, so the image is 41.6 mm wide and 23 mm deep. The targets lie 2 to 6 mm under the
   skin and the cervical roots about 1.5 cm deep, so a linear probe set to a shallow depth is the realistic view;
   the default 0.0952 (38 x 34 mm) would squeeze the whole block into the top third of the picture.

   Section: transverse, at the midpoint of the posterior border of sternocleidomastoid (about C4), the nerve point
   (Kim 2018, ref 1). Left = anteromedial, right = posterolateral. The needle comes in plane from the posterior end.

   Fascia mapping: the engine only calls an injection "good" below
   the line called `pre` and inside `groove`. Both targets here lie ABOVE the prevertebral layer, so:
   - scp (superficial / subcutaneous): `inv` and `pre` both sit on the skin line (never crossed, the entry is below
     them); the groove is the subcutaneous plane. Two extra lines, `dcf` (investing layer) and `pvf` (prevertebral
     layer), still resist, tent, pop and wall off the local anaesthetic, but the track list does not name them.
   - scp_int (intermediate): `inv` is the skin line, `pre` is the investing layer (the one the needle must pass;
     a pop or loss of resistance there is part of the described technique, ref 11), and `pvf` is the prevertebral
     layer, which the needle must NOT pass. The groove is the posterior cervical space between them (refs 1, 9).
   Zone names are rewritten to match, so the panel reads correctly. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on superficial-cervical-plexus.html */
  var REFS = { press: 29, dog: 30, last: 31, cons: 1, where: 10 };
  /* other numbers used below: 1 Kim 2018, 2 Telford 2004, 5 Seidel 2015, 7 Usui 2010, 9 Kim HY 2020, 10 Opperer 2022,
     11 Ramachandran 2011, 19 Thallaj 2010, 20 Mirjalili 2012, 25 Leurcharusmee 2021, 32 Jiang 2026, 33 Han C 2022,
     36 Koliarakis 2024, 42 Gray's Anatomy 1918 */

  var SKIN = "M0 47H640";
  var INVEST = "M0 84C100 81 210 84 290 90C322 94 346 100 380 100C460 98 560 94 640 92";
  var PREVERT = "M0 330C60 328 110 304 150 268C176 242 198 220 232 212C272 204 302 192 342 174C382 158 422 142 472 132C540 122 600 120 640 120";
  var F_INV = "Investing layer of the deep cervical fascia";
  var F_INV_T = "It roofs the posterior triangle and splits to enclose sternocleidomastoid. The branches of the plexus come through it at the nerve point. Whether it is a true sheet everywhere is debated, and dye has been seen to cross it.";
  var F_PVF = "Prevertebral layer of the deep cervical fascia";
  var F_PVF_T = "Covers the scalene muscles and levator scapulae, with the phrenic nerve and the cervical roots beneath it. Stay above it: injection beneath it is a deep cervical plexus block.";

  var SENS = function (who, palsy) { return { cap: "No motor response: a sensory nerve", who: who, view: { body: "neck" }, mus: [], palsy: palsy }; };
  function shapes() {
    return [
      { id: "plat", t: "muscle", n: "Platysma", l: "Plat", k: "path", d: "M0 55C140 53 300 56 440 62C300 65 140 64 0 64Z", lx: 70, ly: 61, x: "A thin sheet of muscle in the subcutaneous tissue. Dye injected at the intermediate depth spread with the branches of the plexus beneath it.", c: 5 },
      { id: "scm", t: "muscle", n: "Sternocleidomastoid", l: "SCM", k: "path", d: "M0 87C100 84 210 87 288 93C316 97 336 104 350 114C326 130 292 144 254 154C182 170 96 178 0 182Z", lx: 150, ly: 132, rec: "strong", x: "The landmark. The branches of the plexus come out from under the middle of its posterior border, the nerve point, where this view is taken.", c: 1 },
      { id: "ls", t: "muscle", n: "Levator scapulae", l: "LS", k: "path", d: "M392 168C440 148 520 132 640 126V340C580 344 500 336 450 318C424 296 416 240 416 200C410 186 400 176 392 168Z", lx: 540, ly: 240, rec: "weak", x: "Part of the floor of the posterior triangle, beneath the prevertebral layer.", c: 1 },
      { id: "msm", t: "muscle", n: "Middle scalene", l: "MSM", k: "path", d: "M276 222C312 200 350 182 392 168C412 196 420 240 414 282C410 300 400 312 390 318C378 300 356 280 334 264C324 257 312 255 302 260C302 256 301 253 300 250C294 238 286 230 276 222Z", lx: 360, ly: 234, rec: "weak", x: "Beneath the prevertebral layer. The roots of the deep cervical plexus come out in front of it.", c: 7 },
      { id: "lc", t: "muscle", n: "Longus capitis", l: "LC", k: "path", d: "M146 296C154 268 176 246 202 240C222 238 234 248 238 264C240 276 232 284 220 287C206 292 196 304 192 318C186 338 168 348 154 334C144 322 142 308 146 296Z", lx: 186, ly: 274, x: "Beneath the prevertebral layer, in front of the transverse processes. The deep cervical plexus lies in the groove between it and the middle scalene.", c: 7 },
      { id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: "M234 220C248 212 264 206 280 204C288 214 290 230 284 244C274 252 258 252 246 246C236 238 232 230 234 220Z", lx: 262, ly: 240, x: "Small at this level, beneath the prevertebral layer. Lower in the neck the phrenic nerve runs down its front.", c: 1 },
      { id: "at4", t: "bone", n: "Anterior tubercle of C4", l: "AT", k: "path", d: "M204 318C207 304 214 297 224 297C235 297 243 304 246 318V400H204Z", cortex: "M204 318C207 304 214 297 224 297C235 297 243 304 246 318", lx: 225, ly: 340, rec: "weak", x: "The front hump of the C4 transverse process. The C4 root lies in the gutter behind it.",
        hit: ["Bone contact: anterior tubercle of C4", "Far too deep: superficial and intermediate blocks stay above the prevertebral layer. Withdraw."] },
      { id: "pt4", t: "bone", n: "Posterior tubercle of C4", l: "PT", k: "path", d: "M282 330C288 308 298 286 309 272C313 267 319 267 324 272C338 284 352 296 364 314C370 326 372 334 372 346V400H282Z", cortex: "M282 330C288 308 298 286 309 272C313 267 319 267 324 272C338 284 352 296 364 314C370 326 372 334 372 346", lx: 328, ly: 334, rec: "weak", x: "The back hump of the C4 transverse process, sharper and nearer the skin than the front one. Counting the transverse processes up from C7 confirms the level.", c: 1,
        hit: ["Bone contact: posterior tubercle of C4", "Far too deep: superficial and intermediate blocks stay above the prevertebral layer. Withdraw."] },
      { id: "ijv", t: "vein", n: "Internal jugular vein", l: "IJV", k: "ellipse", cx: 120, cy: 226, rx: 46, ry: 26, lx: 120, ly: 230, x: "In the carotid sheath, under sternocleidomastoid. Keep the needle tip and the spread well lateral to the sheath.", c: 1 },
      { id: "ca", t: "artery", n: "Carotid artery", l: "CA", k: "circle", cx: 34, cy: 268, r: 40, lx: 38, ly: 272, x: "Round, pulsatile and non-compressible, medial to the internal jugular vein.", c: 1 },
      { id: "ejv", t: "vein", n: "External jugular vein", l: "EJV", k: "ellipse", cx: 236, cy: 76, rx: 18, ry: 5.5, lx: 236, ly: 70, avoid: 1, rec: "weak", x: "Runs down over sternocleidomastoid in the subcutaneous tissue, close to a superficial injection. It flattens under the probe: lighten the pressure to see it." },
      { id: "gan", t: "nerve", n: "Great auricular nerve", l: "GAN", k: "circle", cx: 306, cy: 82, r: 5, lx: 306, ly: 74, rec: "weak", m: "The skin of the ear lobe, the tail of the helix and the skin over the angle of the jaw", s: "No twitch: a sensory nerve", x: "Comes round the posterior border of sternocleidomastoid at the nerve point and runs up over the muscle towards the ear. In volunteers it was seen with ultrasound every time, and 0.1 mL blocked the ear lobe and the skin over the angle of the jaw, but never the concha.", c: 19,
        r3: SENS("Great auricular nerve (C2, C3) → skin of the ear lobe and over the angle of the jaw", "Numbness of the ear lobe and of the skin over the angle of the jaw.") },
      { id: "cpx", t: "nerve", n: "Branches of the cervical plexus", l: "CP", k: "duo", a: [368, 128, 6], b: [382, 137, 6], cx: 375, cy: 132, r: 6, lx: 352, ly: 148, rec: "strong", target: 1, m: "The skin of the ear and behind it, the front of the neck and the top of the shoulder", s: "No twitch: these branches are sensory", x: "A small cluster of dark dots under the edge of sternocleidomastoid: the lesser occipital, great auricular, transverse cervical and supraclavicular nerves crossing the posterior cervical space to the nerve point.", c: 1,
        r3: SENS("Lesser occipital, great auricular, transverse cervical and supraclavicular nerves (C2–C4) → skin", "Numbness of the ear, the front of the neck and the top of the shoulder.") },
      { id: "xi", t: "nerve", n: "Accessory nerve", l: "XI", k: "circle", cx: 596, cy: 101, r: 6, lx: 596, ly: 120, avoid: 1, wrong: 1, rec: "weak", m: "Trapezius", s: "The shoulder shrugs: the accessory nerve, not the target", wn: "This motor nerve lies just under the investing layer. Keep the needle superficial to it or well away.", x: "A motor nerve to trapezius. In 50 volunteers it was seen with ultrasound every time, about 3 mm under the skin and 0.76 mm across, leaving sternocleidomastoid about 1 cm above the great auricular nerve.", c: 20,
        r3: { cap: "Elevation of the shoulder by trapezius", who: "Accessory nerve (cranial nerve XI) → trapezius", re: "trapezius", view: { body: "back", zoom: 0.62 }, mus: ["Trapezius"], palsy: "Weak trapezius: the scapula drops and moves outwards, shoulder movement is lost and the shoulder is often painful." } },
      { id: "phr", t: "nerve", n: "Phrenic nerve", l: "Phr", k: "circle", cx: 284, cy: 262, r: 5, lx: 262, ly: 266, avoid: 1, wrong: 1, m: "The diaphragm on that side", s: "Hiccup-like twitch of the diaphragm", wn: "The tip is beneath the prevertebral layer. Withdraw above it.", x: "Formed from C3 to C5. At this level it lies beside the C4 root, at the outer edge of the anterior scalene; lower in the neck it runs down the front of that muscle, beneath the prevertebral layer.", c: 9,
        r3: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] }, mus: ["Diaphragm"], post: { dia: -14 }, palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Patients with poor lung reserve may not tolerate it." } },
      { id: "c4", t: "nerve", n: "C4 anterior ramus", l: "C4", k: "circle", cx: 265, cy: 293, r: 12, lx: 265, ly: 297, avoid: 1, wrong: 1, m: "The diaphragm (through the phrenic nerve), the middle scalene and levator scapulae", s: "Twitch of the neck muscles: a root of the deep cervical plexus", wn: "This is a root of the deep cervical plexus. Withdraw above the prevertebral layer.", x: "A root of the deep cervical plexus, beneath the prevertebral layer, leaving the groove between the two tubercles of the C4 transverse process. Not a target for this block.", c: 7,
        r3: { cap: "Deep cervical plexus root", who: "C4 anterior ramus → phrenic nerve, middle scalene and levator scapulae", re: "^diaphragm$|scalenus medius|levator scapulae", view: { body: "neck" }, mus: ["Diaphragm", "Middle scalene", "Levator scapulae"], palsy: "A deep cervical plexus block: the phrenic nerve is blocked more often and diaphragm movement falls most." } }
    ];
  }
  var COVER = function (lvl) { return {
    nerves: { "Lesser occipital and great auricular nerves (C2, C3)": "yes", "Transverse cervical nerve (C2, C3)": "yes", "Supraclavicular nerves (C3, C4)": "part" },
    skinTitle: "Cutaneous nerves",
    dermL: [["LON", "Scalp behind the ear", "yes"], ["GAN", "Ear lobe, tail of the helix and skin over the angle of the jaw (not the concha)", "yes"], ["TCN", "Front of the neck", "yes"], ["SCN", "Over the clavicle and the top of the shoulder. In volunteers at 20 minutes: 0 of 15 after a landmark superficial injection, 6 of 15 after an intermediate injection at C4", "part"]],
    groups: [],
    myoTitle: "Motor block: none intended",
    myo: [["XI", "Shoulder shrug", "Trapezius (accessory nerve)", "no"], ["C3–5", "Diaphragm", "Phrenic nerve", "no"]],
    myoNote: "The branches are sensory, but the phrenic nerve is not always spared. With 20 mL of ropivacaine 0.5%, diaphragm movement on forced inspiration was 4.3 cm after the superficial, 3.9 cm after the intermediate and 2.0 cm after the deep block. After an intermediate block with 10 mL, diaphragm dysfunction was found in 29% with ropivacaine 0.3% and 58% with 0.5% at 40 minutes. The accessory nerve lies above the prevertebral layer, so a superficial injection can reach it.",
    osteo: [["Clavicle: upper and front surfaces", "yes", 25], ["Clavicle: lower and back surfaces", "no", 25]],
    bones: { "right clavicle": "part" },
    view: { body: "neck" }, peel: { c: [-70, -40, 1450], r: 260, rg: "neck" },
    level: lvl,
    cites: { derm: [1, 19, 32], myo: [10, 33, 1], osteo: [25] },
    note: "Draft awaiting review. Skin territories are whole-nerve maps. The bone view follows one cadaver study of the clavicle; deep structures of the neck are not shown."
  }; };

  /* ---------- svFig: an original axial section at the nerve point and a side view of the branches ----------
     Axial section of the right half of the neck at about C4, seen from below, front at the top. The branches of the
     plexus come round the posterior border of sternocleidomastoid (the nerve point) after crossing the posterior
     cervical space (Kim 2018, ref 1). Superficial = under the skin, above the investing layer; intermediate = beneath
     the investing layer, above the prevertebral layer (refs 1, 9, 11). Accessory nerve: beneath the investing layer in
     the posterior triangle, about 3 mm under the skin, leaving sternocleidomastoid about 1 cm above the great auricular
     nerve (ref 20), above the nerve point in 97.5% (ref 36). Branch roots: Gray's Anatomy 1918 (ref 42). */
  var LAB = "#C9D2E3", BONE = "#EFE6CF", MUS = "#8E3B46", NER = "#F6C445", ART = "#D8402F", VEI = "#3564CC", FAS = "#E8E2D0";
  function tx(x, y, s, o) { o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + ' font-family="monospace" font-size="' + (o.f || 11) + '" fill="' + (o.c || LAB) + '"' + (o.b ? ' font-weight="bold"' : "") + ">" + s + "</text>"; }
  function ld(x1, y1, x2, y2) { return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#8C98B4" stroke-width=".8" fill="none"/>'; }
  /* the section is drawn in the coordinates below, then zoomed 1.5x on the region of the block (x' = 1.5x - 100,
     y' = 1.5y - 50); labels sit in a left column at 13 px so they stay legible in the 424 px panel */
  function P(x, y) { return [Math.round(1.5 * x - 100), Math.round(1.5 * y - 50)]; }
  function lab(y, s, x, yy, o) { var p = P(x, yy); return tx(6, y, s, o || { f: 13 }) + ld(Math.round(10 + s.length * 7.8), y - 4, p[0], p[1]); }
  function section(I) {
    var s = '<g transform="matrix(1.5 0 0 1.5 -100 -50)">', f9 = { a: "middle", f: 9, c: "#fff" };
    s += '<path d="M600 44C510 42 410 50 340 76C262 104 204 150 186 210C172 262 190 312 236 342C300 380 450 390 600 388Z" fill="#151B2C" stroke="#C99A86" stroke-width="2.5"/>';
    s += '<path data-k="scm" d="M476 58C420 56 360 68 316 90C294 102 284 116 292 126C314 120 352 106 394 96C432 86 466 76 476 58Z" fill="' + MUS + '"/>';
    s += '<path d="M600 54C510 52 414 60 346 86C270 114 214 158 198 214C186 262 202 304 244 332C306 368 452 378 600 378" fill="none" stroke="' + FAS + '" stroke-width="1.2" stroke-dasharray="5 3"/>';
    s += '<path d="M290 130C330 124 394 102 480 80" fill="none" stroke="' + FAS + '" stroke-width="1" stroke-dasharray="5 3"/>';
    s += '<ellipse cx="450" cy="121" rx="56" ry="28" fill="none" stroke="' + FAS + '" stroke-width=".9" stroke-dasharray="3 2"/>';
    s += '<ellipse data-k="ijv" cx="424" cy="119" rx="21" ry="13" fill="' + VEI + '"/>' + tx(424, 122, "IJV", f9) + '<circle data-k="ca" cx="480" cy="118" r="15" fill="' + ART + '"/>' + tx(480, 121, "CA", f9) + '<circle cx="446" cy="137" r="4" fill="' + NER + '"/>';
    s += '<path d="M556 204C536 202 512 202 488 200C476 194 464 190 456 196C450 202 454 212 464 214C484 216 512 218 556 218Z" fill="' + BONE + '"/>';
    s += '<path d="M566 244C534 246 500 248 470 250C450 252 432 258 415 269C430 276 446 275 462 272C496 267 530 263 566 260Z" fill="' + BONE + '"/>';
    s += '<ellipse data-k="lc" cx="522" cy="170" rx="32" ry="12" fill="' + MUS + '"/>';
    s += '<ellipse data-k="asm" cx="410" cy="196" rx="20" ry="11" transform="rotate(-25 410 196)" fill="' + MUS + '"/>';
    s += '<ellipse data-k="msm" cx="384" cy="282" rx="30" ry="15" transform="rotate(20 384 282)" fill="' + MUS + '"/>';
    s += '<ellipse data-k="ls" cx="402" cy="322" rx="32" ry="15" transform="rotate(12 402 322)" fill="' + MUS + '"/>';
    s += '<path d="M600 156C574 154 548 150 522 150C496 150 470 156 452 166C436 174 420 174 404 174C382 174 364 188 354 210C344 234 340 262 344 288C348 314 358 332 380 346C420 364 500 370 600 372" fill="none" stroke="' + FAS + '" stroke-width="1.4" stroke-dasharray="5 3"/>';
    s += '<circle data-k="phr" cx="396" cy="215" r="4" fill="' + NER + '"/>';
    s += '<path data-k="c4" d="M562 254C540 250 508 248 482 244C462 240 446 234 428 230C414 228 402 228 392 230" fill="none" stroke="' + NER + '" stroke-width="5" stroke-linecap="round" opacity=".75"/>';
    s += '<path data-k="cpx" d="M388 222C360 200 330 170 304 142" fill="none" stroke="' + NER + '" stroke-width="2"/><circle data-k="cpx" cx="300" cy="140" r="4" fill="' + NER + '"/><circle data-k="cpx" cx="310" cy="146" r="4" fill="' + NER + '"/>';
    s += '<circle data-k="gan" cx="338" cy="84" r="3.5" fill="' + NER + '"/><ellipse data-k="ejv" cx="384" cy="67" rx="9" ry="4" fill="' + VEI + '"/>';
    s += '<circle data-k="xi" cx="212" cy="262" r="4" fill="#FF8A6B"/>';
    s += '<g class="spread">' + (I ? '<ellipse cx="316" cy="152" rx="36" ry="15" transform="rotate(-24 316 152)" fill="#1FC8B4" opacity=".6"/>' : '<ellipse cx="306" cy="97" rx="30" ry="6" transform="rotate(-24 306 97)" fill="#1FC8B4" opacity=".65"/>') + "</g>";
    s += I ? '<path d="M190 176L314 150" stroke="#E9EEF8" stroke-width="1.6" fill="none"/>' : '<path d="M214 124L300 99" stroke="#E9EEF8" stroke-width="1.6" fill="none"/>';
    s += "</g>" + '<rect width="166" height="400" fill="#0B1020"/>';
    s += tx(6, 18, I ? "Intermediate block" : "Superficial block", { f: 13, b: 1 }) + tx(6, 34, "About C4, right side", { f: 13 }) + tx(6, 50, "Axial, front at top", { f: 13 });
    var y = 76;
    [["Sternocleidomastoid", 330, 104], ["Great auricular", 336, 86], ["Ext. jugular vein", 380, 69], ["Investing layer", 252, 126], ["Nerve point", 294, 126], ["Plexus branches", 302, 142, 1], ["Accessory nerve", 214, 260], ["Prevertebral layer", 352, 214], ["Phrenic nerve", 393, 216], ["C4 root (deep)", 410, 229]].forEach(function (q) {
      s += lab(y, q[0], q[1], q[2], q[3] ? { f: 13, c: NER, b: 1 } : null); y += 19; });
    s += tx(262, 300, "Posterior", { f: 13 }) + tx(262, 316, "cervical space", { f: 13 });
    return s;
  }
  /* side view drawn in the coordinates below, shrunk to 86% (x' = .86x + 82, y' = .86y + 40) to leave label columns */
  function Q(x, y) { return [Math.round(0.86 * x + 82), Math.round(0.86 * y + 40)]; }
  function lq(x0, y0, x, y) { var q = Q(x, y); return ld(x0, y0, q[0], q[1]); }
  function side() {
    var NP = [284, 268], o = { f: 13 }, g = { a: "middle", f: 15 }, s = '<g transform="matrix(.86 0 0 .86 82 40)">';
    s += '<path d="M120 300C126 240 130 170 150 120C170 70 220 40 290 36C360 32 420 60 440 110C452 140 470 158 480 176C486 188 476 196 464 196C468 212 462 222 448 226C450 250 456 280 458 312C460 340 456 364 452 384H150C138 360 120 330 120 300Z" fill="#151B2C" stroke="#C99A86" stroke-width="3"/>';
    s += '<ellipse cx="232" cy="118" rx="16" ry="26" fill="#2A2F40" stroke="#C99A86"/>' + tx(232, 84, "Ear", g);
    s += '<path d="M252 146C258 170 260 190 266 206C320 214 390 220 446 224" fill="none" stroke="' + BONE + '" stroke-width="4" opacity=".75"/>' + tx(360, 208, "Mandible", g);
    s += '<path d="M204 150L230 154L218 178Z" fill="' + BONE + '"/>';
    s += '<path data-k="scm" d="M206 156L232 160L456 362L440 378L362 380Z" fill="' + MUS + '" opacity=".55"/>' + tx(392, 336, "SCM", { a: "middle", f: 15, c: "#F3E9EC" });
    s += '<path d="M456 374C400 380 300 386 190 382" fill="none" stroke="' + BONE + '" stroke-width="8" stroke-linecap="round"/>';
    s += '<path d="M150 210C160 270 176 330 196 378" fill="none" stroke="#B5707C" stroke-width="2.5" stroke-dasharray="5 3"/>';
    s += '<path data-k="ejv" d="M270 206C286 260 306 310 322 372" fill="none" stroke="' + VEI + '" stroke-width="4"/>';
    s += '<path data-k="cpx" d="M284 268C262 236 236 196 206 136" fill="none" stroke="' + NER + '" stroke-width="2.5"/>';
    s += '<path data-k="cpx gan" d="M284 268C278 236 266 196 246 150" fill="none" stroke="' + NER + '" stroke-width="2.5"/>';
    s += '<path data-k="cpx" d="M284 268C330 266 392 262 446 258" fill="none" stroke="' + NER + '" stroke-width="2.5"/>';
    s += '<path data-k="cpx" d="M284 268C276 310 262 350 250 380M284 268C290 310 298 350 304 380M284 268C306 306 330 346 352 378" fill="none" stroke="' + NER + '" stroke-width="2.5"/>';
    s += '<path data-k="xi" d="M262 236C236 262 204 290 172 316" fill="none" stroke="#FF8A6B" stroke-width="2.5" stroke-dasharray="6 3"/>';
    s += '<g class="spread"><circle cx="' + NP[0] + '" cy="' + NP[1] + '" r="20" fill="#1FC8B4" opacity=".5"/></g>';
    s += '<circle cx="' + NP[0] + '" cy="' + NP[1] + '" r="7" fill="' + NER + '" stroke="#0B1020" stroke-width="2"/></g>';
    s += tx(8, 18, "Side view · right side, face to the right", o) + tx(8, 34, "Skin branches leave the nerve point", o);
    s += tx(8, 120, "Lesser occipital", o) + tx(8, 136, "(C2, C3)", o) + lq(138, 124, 212, 142);
    s += tx(8, 176, "Mastoid process", o) + lq(130, 172, 212, 166);
    s += tx(8, 226, "Accessory nerve", o) + tx(8, 242, "(motor)", o) + lq(130, 230, 228, 268);
    s += tx(8, 282, "Nerve point:", o) + tx(8, 298, "middle of the back", o) + tx(8, 314, "of SCM", o) + lq(150, 290, 276, 270);
    s += tx(8, 336, "Trapezius edge", o) + lq(122, 332, 180, 340);
    s += tx(505, 150, "Great auricular", o) + tx(505, 166, "(C2, C3)", o) + lq(503, 154, 256, 168);
    s += tx(505, 250, "Transverse", o) + tx(505, 266, "cervical (C2, C3)", o) + lq(503, 256, 446, 258);
    s += tx(505, 300, "External jugular", o) + tx(505, 316, "vein", o) + lq(503, 304, 316, 344);
    s += tx(505, 352, "Supraclavicular", o) + tx(505, 368, "(C3, C4)", o) + lq(503, 356, 344, 368);
    s += tx(505, 392, "Clavicle", o) + lq(503, 388, 440, 378);
    return s;
  }

  function fig(I) {
    return { svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (I ? "Intermediate" : "Superficial") + ' cervical plexus block: an axial section at the nerve point and a side view of the skin branches">' +
      '<rect width="640" height="400" fill="#0B1020"/><g data-view="section" data-vl="Section at the nerve point">' + section(I) + '</g><g data-view="side" data-vl="Side view">' + side() + "</g></svg>",
      cap: (I ? "Intermediate block: the needle passes the investing layer into the posterior cervical space and stays above the prevertebral layer, which covers the phrenic nerve and the roots." : "Superficial block: the needle stays under the skin, above the investing layer, over the nerve point.") + " Teal: the expected spread. Section: the right half of the neck at about C4, seen from below, front at the top. Side view: the four skin branches leaving the nerve point; the accessory nerve leaves sternocleidomastoid (SCM) above it. Original illustration, not to scale." };
  }
  var ALTS = [["scp", "Superficial (under the skin)"], ["scp_int", "Intermediate (posterior cervical space)"]];
  var SV = { region: "Right side of the neck", view: { body: "neck" }, level: ["Two depths", "Use Depth, above the image, to switch between the superficial and the intermediate block.", 2] };
  var PRESS = "No pressure study exists for these small sensory branches. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No pressure study exists for these small sensory branches. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var STIM = "The target branches are sensory, so stimulation gives no motor response to look for. The nearby accessory and phrenic nerves are motor. This model does not use a nerve stimulator for this block.";
  var CONS = "No consensus statement lists core sonoanatomy for this block. The structures marked are those named in the technique descriptions referenced on this page.";
  var RECLAB = { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] };

  R.scp = {
    title: "Superficial cervical plexus block: subcutaneous injection at the nerve point, in-plane from posterior",
    scanTitle: "Sonoanatomy at the nerve point (about C4)",
    mm: 0.065, entry: [640, 60], target: [384, 88],
    alts: ALTS, altLabel: "Depth", sv: SV, svFig: fig(0),
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. A superficial block crosses no fascial layer: the needle stays in the subcutaneous tissue." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. A superficial block crosses no fascial layer: the needle stays in the subcutaneous tissue." },
      { id: "dcf", n: F_INV, d: INVEST, res: 16, t: F_INV_T + " Stay above it for a superficial block. A pop here takes the tip into the posterior cervical space: the intermediate depth." },
      { id: "pvf", n: F_PVF, d: PREVERT, res: 22, t: F_PVF_T }
    ],
    shapes: shapes(),
    groove: "M0 56H640V92C560 94 460 98 380 100C346 100 322 94 290 90C210 84 100 81 0 84Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the posterior end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal. Advance a little into the loose tissue."],
      groove: ["Subcutaneous tissue, above the investing layer", "The plane of a superficial block. Platysma, the external jugular vein and the great auricular nerve lie at this depth."],
      deep: ["Beneath the investing layer", "The tip has passed the investing layer. Just beneath it is the posterior cervical space, the intermediate depth; beneath the prevertebral layer lie the cervical roots and the phrenic nerve."]
    },
    targetNote: "This is the target: under the skin, over the posterior border of sternocleidomastoid, where the branches come through the investing layer.",
    la: { "in": [372, 84, 70, 10], ex: [372, 84, 70, 10] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS, pressNote: PRESS,
    noStim: 1, stimNote: STIM,
    avoidNote: "Before the needle goes in, find the external jugular vein and the accessory nerve. Both lie close to the path.",
    wrongNote: "Note where this nerve lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance a little into the loose tissue above the investing layer.", triZ: [],
      z: {
        plat: ["Inside platysma, a little too shallow. The branches run beneath it: advance a fraction.", 18, 6],
        scm: ["The fluid swells inside sternocleidomastoid. Withdraw and aim for the posterior border, above the investing layer.", 18, 12],
        ls: ["Inside levator scapulae, beneath the prevertebral layer. Far too deep for a superficial block: withdraw.", 18, 12],
        msm: ["Inside the middle scalene, beneath the prevertebral layer. Far too deep: withdraw.", 18, 12],
        asm: ["Inside the anterior scalene, next to the phrenic nerve. Far too deep: withdraw.", 18, 12],
        lc: ["Inside longus capitis, beneath the prevertebral layer. Far too deep: withdraw.", 18, 12]
      },
      deep: "Beneath the investing layer. Just under it is the posterior cervical space, the intermediate depth and a block in its own right (see Depth, above the image). Beneath the prevertebral layer, deeper again, the fluid reaches the roots and the phrenic nerve: a deep cervical plexus block.",
      medial: [300, "Under the skin over the belly of sternocleidomastoid, in front of the nerve point. The great auricular nerve runs here, but the other branches come out at the posterior border: bring the tip back towards it."],
      far: [150, "Under the skin, but more than about a centimetre from the nerve point. Move towards the posterior border of sternocleidomastoid."],
      good: { "in": "The fluid spreads under the skin along the posterior border of sternocleidomastoid, over the point where the branches come through the investing layer.", ex: "The fluid spreads under the skin along the posterior border of sternocleidomastoid." },
      tail: "On MRI, contrast placed under the skin here crossed the investing layer at the nerve point in 13 of 15 patients.",
      refuse: REFUSE
    },
    cover: COVER(["Superficial: under the skin", "The fluid stays above the investing layer, over the nerve point. For carotid surgery, supplemental local anaesthetic did not differ from the intermediate block in a trial of 44 patients.", 11]),
    steps: [
      { to: 14, say: "The needle enters at the posterior end of the probe, in plane, just under the skin." },
      { to: 120, say: "It stays in the subcutaneous tissue, above the investing layer. A superficial block crosses no fascia. The accessory nerve lies under that layer near the entry: keep the tip superficial.", hold: 3400 },
      { to: "L", say: "The tip reaches the posterior border of sternocleidomastoid, under platysma, over the nerve point.", hold: 2800 },
      { say: "Inject against low pressure. The fluid spreads under the skin along the border of the muscle and over the great auricular nerve.", inject: 1, vol: 10, hold: 4000 },
      { say: "It does not always stay there: on MRI, contrast placed under the skin crossed the investing layer at the nerve point in 13 of 15 patients.", hold: 4200 },
      { say: "Now try it yourself: drag the needle through the investing layer to feel the pop, and switch Depth above the image to see the intermediate block.", hold: 3400 }
    ]
  };

  R.scp_int = {
    title: "Intermediate cervical plexus block: posterior cervical space at the nerve point, in-plane from posterior",
    scanTitle: "Sonoanatomy at the nerve point (about C4)",
    mm: 0.065, entry: [640, 66], target: [404, 128],
    alts: ALTS, altLabel: "Depth", sv: SV, svFig: fig(1),
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin." },
      { id: "pre", n: F_INV, d: INVEST, res: 16, t: F_INV_T + " The needle passes through it into the posterior cervical space; a pop or loss of resistance may be felt." },
      { id: "pvf", n: F_PVF, d: PREVERT, res: 22, t: F_PVF_T }
    ],
    shapes: shapes(),
    groove: "M150 46H640V120C600 120 540 122 472 132C422 142 382 158 342 174C302 192 272 204 232 212C198 220 176 242 150 268Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the posterior end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Subcutaneous tissue, above the investing layer", "Platysma, the external jugular vein and the great auricular nerve lie here. An injection at this depth is the superficial block."],
      groove: ["Posterior cervical space", "Between sternocleidomastoid and the prevertebral layer. The branches of the plexus cross this space to reach the nerve point."],
      deep: ["Beneath the prevertebral layer", "Too deep. The phrenic nerve and the cervical roots lie here: an injection at this depth is a deep cervical plexus block."]
    },
    targetNote: "This is the target: in the posterior cervical space, beside the branches of the plexus, above the prevertebral layer.",
    la: { "in": [392, 132, 40, 14], ex: [392, 132, 40, 14] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS, pressNote: PRESS,
    noStim: 1, stimNote: STIM,
    avoidNote: "Before the needle goes in, find the accessory nerve, the external jugular vein and the carotid sheath. The phrenic nerve lies beneath the prevertebral layer.",
    wrongNote: "Note where this nerve lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only.",
      tri: "The fluid stays above the investing layer: this is the superficial block, not the intermediate one. It may still work: for carotid surgery the two depths needed similar supplemental local anaesthetic." + c(11), triZ: ["plat"],
      z: {
        scm: ["The fluid swells inside sternocleidomastoid. Withdraw a little and aim beneath its posterior edge.", 18, 12],
        ls: ["Inside levator scapulae, beneath the prevertebral layer. Withdraw above the layer.", 18, 12],
        msm: ["Inside the middle scalene, beneath the prevertebral layer. Withdraw above the layer.", 18, 12],
        asm: ["Inside the anterior scalene, next to the phrenic nerve. Withdraw above the prevertebral layer.", 18, 12],
        lc: ["Inside longus capitis, beneath the prevertebral layer. Withdraw above the layer.", 18, 12]
      },
      deep: "Beneath the prevertebral layer: a deep cervical plexus injection. After a deep block diaphragm movement fell most, and hoarseness was commonest." + c(10) + " Withdraw above the layer.",
      medial: [300, "The tip is under the belly of sternocleidomastoid, towards the carotid sheath. Keep the tip and the spread away from the sheath: Horner syndrome and hoarseness have been reported after cervical plexus blocks." + c(1) + " Withdraw towards the posterior border."],
      far: [130, "In the right space, but far from the nerve point. Move towards the posterior border of sternocleidomastoid."],
      good: { "in": "The fluid spreads in the posterior cervical space, between sternocleidomastoid and the prevertebral layer, around the branches of the plexus.", ex: "The fluid spreads in the posterior cervical space." },
      tail: "With 20 mL here, diaphragm movement on forced inspiration was 3.9 cm, against 4.3 cm after a subcutaneous and 2.0 cm after a deep injection.",
      refuse: REFUSE
    },
    cover: COVER(["Intermediate: the posterior cervical space", "The fluid fills the space under sternocleidomastoid and stays above the prevertebral layer. With 0.2 mL/kg of ropivacaine 0.25% at C4–5, none of 20 patients had hemidiaphragmatic paresis.", 9]),
    steps: [
      { to: 14, say: "The needle enters at the posterior end of the probe, in plane. The accessory nerve lies just under the investing layer near the entry: keep it in view." },
      { to: "pre+3", fas: "pre", hold: 2800 },
      { to: "L-4", say: "The tip is in the posterior cervical space, under the edge of sternocleidomastoid, beside the branches of the plexus. The prevertebral layer is beneath: stay above it.", hold: 3200 },
      { say: "Inject against low pressure. The fluid spreads between sternocleidomastoid and the prevertebral layer.", inject: 1, vol: 10, hold: 4000 },
      { say: "On MRI, contrast after an intermediate block came close to the phrenic nerve in 14 of 15 patients, yet diaphragm movement fell far less than after a deep block.", hold: 4400 },
      { say: "Now try it yourself: push through the prevertebral layer to feel the second pop and see what lies beneath, then withdraw.", hold: 3400 }
    ]
  };
})();
