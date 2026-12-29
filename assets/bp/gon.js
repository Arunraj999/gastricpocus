/* NORA² block player: greater occipital nerve block at two levels (ids "gon_prox" and "gon_dist").
   Draft awaiting review. Original schematics, not ultrasound images.

   Orientation: in both views the needle comes in plane from the MEDIAL end of the probe (right of the image),
   as described for the proximal block (Baek 2018, ref 4; Pingree 2017, ref 3). Left = lateral, right = medial.
   For the distal block the direction is a teaching choice (it keeps the needle off the occipital artery); the
   studies cited do not fix it, and the page says so.

   Motor content (revised): the nerve is mainly cutaneous, but it is not "purely sensory" in the dissection
   literature. In 41 cadavers it sent 1 to 3 branches into semispinalis capitis on 67 of 82 sides and 1 to 2 into
   trapezius on 32 sides; the authors did not test whether these carry motor fibres (Saglam 2024, ref 32, full text).
   C1 fibres can travel with it to the suboccipital muscles (Wang 2022, ref 33, one cadaver). The third occipital
   nerve supplies semispinalis capitis (Kemp 2011, ref 34). No twitch-guided technique is described, so noStim stays,
   r3.mus stays empty (no weakness reported) and r3.noMus states the uncertainty.

   Volumes (revised): proximal 4 mL in the play (4 mL in clinical series: Pingree via Baek ref 4; Karaoglan ref 22);
   1 mL reached the nerve in 5 of 5 cadavers (ref 4), hence coverVol 1. injScale 0.8 makes Enter = 4 mL.
   Distal 1.5 mL (1 mL Shim ref 6; 1.5 mL Karaoglan ref 22); coverVol 1; injScale 0.3 makes Enter = 1.5 mL.

   gon_prox (C2): mm = 0.085 (54.4 x 30 mm). The nerve is drawn 17.5 mm deep, the median depth at C2 in
   cadavers, and about 4.0 x 1.8 mm (Greher 2010, ref 2). Long-axis view of obliquus capitis inferior, from the C2
   spinous process (medial) towards the C1 transverse process (lateral) (refs 3, 4). Fascia: `inv` = investing layer
   over trapezius; `pre` = deep fascia of semispinalis capitis; the groove is the plane between semispinalis capitis
   and obliquus capitis inferior (refs 2, 3, 4). Third occipital nerve placed about 13 mm medial (ref 4).
   Muscle thicknesses, the subcutaneous depth and the bone positions are illustrative, not measured.

   gon_dist (superior nuchal line): mm = 0.045 (28.8 x 15.9 mm). Nerve 7 mm deep, about 3 mm wide, 1.2 to 1.5 mm
   from the occipital artery (Shim 2011, ref 6); artery lateral to the nerve (Shin 2018, ref 10). Fascia mapping as on
   the superficial cervical plexus page: `inv` and `pre` both lie on the skin line (never crossed), the groove is the
   subcutaneous plane, and the extra line `apo` (fascia over the muscles) resists, pops and walls off the fluid.
   Muscle and bone depths are illustrative.

   svFig (right-hand panel): original drawings. data-k ids match shapes: gon, ton, c1, c2 (proximal); gon, oa, occ
   (distal). Positions in the posterior-view insets follow Kim 2018 (ref 8, mean distances from the external occipital
   protuberance) and Shin 2018 (ref 10); proportions illustrative.

   Proximal view: the lamina of C2 lies beneath the nerve; the vertebral artery lies beneath the lateral part of
   obliquus capitis inferior (ref 48).
   Every muscle is listed in inj.z, so an injection into muscle never counts as a good spread. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  /* reference numbers on greater-occipital.html: 1 Blumenfeld 2013, 2 Greher 2010, 3 Pingree 2017, 4 Baek 2018,
     5 Flamer 2019, 6 Shim 2011, 7 Natsis 2006, 8 Kim HS 2018, 10 Shin 2018, 16 Naja 2006, 22 Karaoglan 2022,
     29 Gadsden 2014, 30 Hadzic 2004, 31 Neal 2018, 32 Saglam 2024, 33 Wang 2022, 34 Kemp 2011 */
  var REFS_P = { press: 29, dog: 30, last: 31, cons: 1, where: 4 };
  var REFS_D = { press: 29, dog: 30, last: 31, cons: 1, where: 6 };
  var SKIN = "M0 47H640";
  /* mus stays empty (no weakness reported); noMus carries the dissection finding instead of "a sensory nerve" */
  var SENS = function (who, palsy, noMus) { return { cap: "Mainly a skin nerve", who: who, view: { body: "occiput" }, mus: [], noMus: noMus, palsy: palsy }; };
  var ALTS = [["gon_prox", "Proximal: at C2, on obliquus capitis inferior"], ["gon_dist", "Distal: superior nuchal line"]];
  var SV = { region: "Back of the head and upper neck", view: { body: "occiput" }, level: ["Two levels", "Use Level, above the image, to switch between the proximal block at C2 and the distal block at the superior nuchal line.", 2] };
  var PEEL = { c: [-60, -30, 1460], r: 30, rg: "neck" };
  var PRESS = "No pressure study exists for the greater occipital nerve. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No pressure study exists for the greater occipital nerve. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var STIM = "The greater occipital nerve is mainly a skin nerve, and none of the techniques referenced on this page uses a twitch to find it. This model does not use a nerve stimulator for this block.";
  var CONS = "No consensus statement lists core sonoanatomy for this block. The structures marked are those named in the technique descriptions referenced on this page.";
  var RECLAB = { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] };
  var NOTE = "Draft awaiting review. Skin territories are whole-nerve maps. The head is shown skin-only, with no peel.";
  var GON_NOMUS = "Mainly a skin nerve, but not purely sensory in dissections: in 41 cadavers it sent 1 to 3 small branches into semispinalis capitis on 67 of 82 sides. Whether these carry motor fibres was not tested. No study read for this page reported neck weakness after the block.";
  var GON_R3 = SENS("Greater occipital nerve (C2) → skin of the back of the scalp", "Numbness of the back of the scalp on that side.", GON_NOMUS);
  var TON_R3 = SENS("Third occipital nerve (C3) → skin of the lower back of the head near the midline", "Numbness of the lower back of the head near the midline.", "Its skin branch is reached here. The third occipital nerve also supplies semispinalis capitis; no weakness after this block was reported in the studies read for this page.");

  /* ---------- Right-hand panel drawings (svFig). Original; proportions illustrative except where stated. ---------- */
  var T = function (x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.f ? ' fill="' + o.f + '"' : "") + (o.s ? ' font-size="' + o.s + '"' : "") + (o.w ? ' font-weight="700"' : "") + (o.tr ? ' transform="' + o.tr + '"' : "") + ">" + t + "</text>"; };
  var SVG0 = function (lab) { return '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + lab + '"><rect width="640" height="400" fill="#0B1020"/>'; };
  var INSET = '<rect x="432" y="30" width="200" height="362" rx="10" fill="#11182A" stroke="#2A3346"/><path d="M452 70V384" stroke="#5B6680" stroke-dasharray="3 4"/>';
  var NEEDLE = function (x1, y1, x2, y2) { return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#E6EAF2" stroke-width="2.4" stroke-linecap="round"/><circle cx="' + x2 + '" cy="' + y2 + '" r="2.6" fill="#FFC61A"/>'; };

  var FIG_P = {
    svg: SVG0("Section along obliquus capitis inferior with the greater occipital nerve on its surface beneath semispinalis capitis, and a back view locating the probe") +
      '<g font-family="monospace" font-size="13" fill="#C9D2E3">' +
      T(14, 22, "Section along obliquus capitis inferior") + T(14, 42, "lateral", { s: 11 }) + T(420, 42, "medial", { a: "end", s: 11 }) +
      /* superficial layers: skin at y 58; 8 px = 1 mm in this section */
      '<rect x="10" y="58" width="410" height="7" fill="#C99A86"/><rect x="10" y="65" width="410" height="18" fill="#DDB564" opacity=".28"/><path d="M10 83H420" stroke="#E8E2D0" stroke-width="1.6"/>' +
      '<path d="M10 84H214C196 98 160 114 120 122C80 128 40 132 10 132Z" fill="#A2505A"/>' +
      '<path d="M200 84H420V102C340 104 270 98 200 88Z" fill="#8E3B46"/>' +
      '<path d="M10 132C40 132 80 128 130 120C170 112 196 100 210 90C270 100 340 106 420 104V196C380 192 330 190 280 190C230 190 160 196 100 204C60 210 30 214 10 216Z" fill="#8E3B46"/>' +
      '<path d="M24 238C60 226 110 216 160 210C220 205 280 204 330 204C360 204 380 205 392 208C404 232 400 268 380 290C300 304 200 312 120 312C80 310 50 298 38 282C28 268 24 252 24 238Z" fill="#74303B"/>' +
      '<path d="M10 216C30 214 60 210 100 204C160 196 230 190 280 190C330 190 380 192 420 196" stroke="#E8E2D0" stroke-width="1.4" stroke-dasharray="5 4" fill="none"/>' +
      '<g data-k="c1"><path d="M10 236C24 228 42 234 50 250C56 268 50 292 30 298H10Z" fill="#EFE6CF"/></g>' +
      '<g data-k="c2"><path d="M392 208C402 200 414 198 420 198V340H384C378 300 382 240 392 208Z" fill="#EFE6CF"/></g>' +
      '<ellipse class="spread" cx="270" cy="197" rx="96" ry="9" fill="#1FC8B4" fill-opacity=".75"/>' +
      '<g data-k="gon"><path d="M228 191C224 176 216 160 206 146M246 191C252 176 262 164 272 154" stroke="#F6C445" stroke-width="1.8" fill="none"/><ellipse cx="236" cy="198" rx="16" ry="7" fill="#F6C445" stroke="#8A6A10"/></g>' +
      '<g data-k="ton"><circle cx="340" cy="199" r="5" fill="#F6C445" stroke="#8A6A10"/></g>' +
      NEEDLE(424, 48, 258, 196) +
      T(14, 55, "skin", { s: 11 }) + T(20, 112, "splenius capitis", { f: "#fff" }) + T(226, 100, "trapezius", { f: "#fff" }) + T(22, 150, "semispinalis capitis (SSC)", { f: "#fff" }) +
      T(198, 178, "twigs into SSC", { a: "end", f: "#F6C445", s: 12 }) + T(350, 134, "needle", { f: "#E6EAF2" }) +
      T(232, 232, "GON (C2)", { a: "middle", f: "#F6C445", w: 1 }) + T(348, 232, "TON (C3)", { a: "middle", f: "#F6C445" }) +
      T(210, 270, "obliquus capitis inferior (OCI)", { a: "middle", f: "#fff" }) + T(14, 320, "C1 transverse", { s: 11 }) + T(14, 334, "process", { s: 11 }) + T(420, 358, "C2 spinous process", { a: "end", s: 11 }) +
      '<g data-k="va"><circle cx="92" cy="340" r="16" fill="#D8402F" stroke="#7A1E16"/></g><g data-k="c2l"><path d="M206 330C260 325 330 320 384 320V340H206Z" fill="#EFE6CF"/></g>' + T(60, 370, "vertebral artery", { f: "#FF8A7A", s: 11 }) + T(262, 338, "C2 lamina", { f: "#3A3328", s: 11 }) +
      '<path d="M20 384H100" stroke="#C9D2E3" stroke-width="2"/>' + T(108, 388, "1 cm", { s: 11 }) +
      /* inset: back of the head, right side; EOP at (452, 100), about 2.9 px = 1 mm (Kim 2018 mean positions) */
      INSET + T(442, 50, "Back of head, right", { f: "#fff", s: 12 }) + '<g font-size="11">' +
      '<path d="M452 72C520 70 590 80 628 104V134C616 124 596 112 570 106C536 100 492 98 452 100Z" fill="#EFE6CF" opacity=".08"/>' +
      '<path d="M452 100C492 98 536 100 570 106C596 112 616 124 624 134" stroke="#EFE6CF" stroke-width="2" fill="none"/>' +
      '<path d="M604 130C614 136 626 150 624 170C622 180 614 182 608 174C603 162 600 146 604 130Z" fill="#EFE6CF" opacity=".85"/>' +
      '<circle cx="452" cy="100" r="4.5" fill="#EFE6CF"/>' +
      '<g data-k="c2"><path d="M446 262H460L462 276H444Z" fill="#EFE6CF"/></g>' +
      '<g data-k="c1"><path d="M552 190C560 184 572 186 576 194C578 202 570 208 560 206C552 204 550 196 552 190Z" fill="#EFE6CF"/></g>' +
      '<rect x="-58" y="-17" width="116" height="34" rx="14" transform="translate(508 233) rotate(-36.1)" fill="#8E3B46"/>' +
      '<path d="M598 186C588 166 576 146 566 130C556 116 548 108 545 98C542 88 541 80 540 72" stroke="#D8402F" stroke-width="2.6" fill="none"/>' +
      '<g data-k="ton"><path d="M478 314C476 284 474 246 472 212C470 176 466 138 462 104C461 94 460 86 460 78" stroke="#F6C445" stroke-width="1.6" fill="none" opacity=".8"/></g>' +
      '<g data-k="gon"><path d="M526 282C534 266 540 250 540 236C536 220 516 206 500 192C492 184 490 174 490 166C496 152 510 140 518 133C522 122 524 110 525 100C526 90 528 82 530 74M529 80C522 76 514 72 506 70M530 78C538 74 546 72 554 72" stroke="#F6C445" stroke-width="2.4" fill="none"/></g>' +
      '<rect x="-64" y="-21" width="128" height="42" rx="6" transform="translate(508 233) rotate(-36.1)" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="5 4"/>' +
      '<g fill="#fff"><circle cx="540" cy="236" r="3"/><circle cx="490" cy="166" r="3"/><circle cx="518" cy="133" r="3"/></g>' +
      T(548, 246, "1", { f: "#fff", w: 1 }) + T(476, 170, "2", { f: "#fff", w: 1 }) + T(526, 136, "3", { f: "#fff", w: 1 }) +
      T(458, 92, "EOP") + T(592, 104, "SNL") + T(628, 198, "mastoid", { a: "end" }) + T(566, 224, "C1 TP") + T(436, 296, "C2 SP") +
      T(508, 237, "OCI", { a: "middle", f: "#fff", tr: "rotate(-36.1 508 233)" }) + T(556, 268, "probe", { f: "#fff" }) +
      T(552, 88, "OA", { f: "#FF8A7A" }) + T(512, 124, "GON", { a: "end", f: "#F6C445" }) + T(466, 334, "TON", { f: "#F6C445" }) +
      T(500, 346, "1 winds round OCI") + T(500, 360, "2 pierces SSC") + T(500, 374, "3 pierces trapezius") + "</g></g></svg>",
    cap: "Left: section along obliquus capitis inferior, the probe plane, lateral to the left and medial to the right as in the player; nerve depth drawn at the 17.5 mm cadaver median; small branches into semispinalis capitis were found on 67 of 82 cadaver sides. Right: back of the head, right side; points 1 to 3 at mean positions measured in cadavers; the occipital artery (OA) joins the nerve near the superior nuchal line (SNL), out of the probe plane. Other proportions illustrative. Original illustration, not to scale."
  };

  var FIG_D = {
    svg: SVG0("Section at the superior nuchal line with the greater occipital nerve just medial to the occipital artery, and a back view locating the probe") +
      '<g font-family="monospace" font-size="13" fill="#C9D2E3">' +
      T(14, 22, "Section at the superior nuchal line") + T(14, 42, "lateral", { s: 11 }) + T(420, 42, "medial", { a: "end", s: 11 }) +
      /* skin at y 62; 12 px = 1 mm. Nerve depth, size and distance from the artery from volunteers (Shim 2011); fascia, muscle
         and bone depths follow the player (illustrative) */
      '<rect x="10" y="62" width="410" height="8" fill="#C99A86"/><rect x="10" y="70" width="410" height="90" fill="#DDB564" opacity=".22"/>' +
      '<path d="M10 161C140 160 280 160 420 158" stroke="#E8E2D0" stroke-width="1.6" fill="none"/>' +
      '<path d="M10 163C100 162 180 162 250 164C232 180 190 190 140 194C80 198 40 198 10 198Z" fill="#A2505A"/>' +
      '<path d="M240 163C300 162 360 160 420 160V198C360 200 300 198 250 186C244 180 240 172 240 163Z" fill="#8E3B46"/>' +
      '<path d="M210 210C270 202 350 200 420 200V224C350 228 270 228 216 226C206 222 204 214 210 210Z" fill="#8E3B46" opacity=".9"/>' +
      '<g data-k="occ"><path d="M10 230C140 228 280 226 420 228V300H10Z" fill="#EFE6CF" opacity=".9"/></g>' +
      '<ellipse class="spread" cx="250" cy="146" rx="46" ry="12" fill="#1FC8B4" fill-opacity=".75"/>' +
      '<g data-k="oa"><circle cx="196" cy="146" r="12" fill="#D8402F" stroke="#7A1E16"/></g>' +
      '<g data-k="gon"><ellipse cx="242" cy="146" rx="18" ry="8" fill="#F6C445" stroke="#8A6A10"/></g>' +
      '<path d="M242 71V137" stroke="#C9D2E3" stroke-dasharray="2 3"/><path d="M208 132V126H224V132" stroke="#C9D2E3" fill="none"/>' +
      NEEDLE(414, 50, 262, 146) +
      T(14, 59, "skin", { s: 11 }) + T(14, 154, "fascia over the muscles", { s: 11 }) + T(22, 186, "splenius capitis", { f: "#fff", s: 12 }) + T(316, 186, "trapezius", { f: "#fff", s: 12 }) +
      T(250, 218, "semispinalis capitis", { f: "#fff", s: 11 }) + T(24, 270, "occipital bone", { f: "#3A3328" }) +
      T(248, 100, "7 mm", { s: 12 }) + T(178, 151, "OA", { a: "end", f: "#FF8A7A", w: 1 }) + T(250, 132, "GON", { f: "#F6C445", w: 1 }) + T(224, 118, "1.2–1.5 mm", { a: "end", s: 11 }) +
      T(352, 100, "needle", { f: "#E6EAF2" }) +
      T(24, 330, "Depths below the nerve follow the player", { f: "#5B6680", s: 11 }) + T(24, 346, "and are illustrative.", { f: "#5B6680", s: 11 }) +
      '<path d="M20 384H80" stroke="#C9D2E3" stroke-width="2"/>' + T(88, 388, "5 mm", { s: 11 }) +
      /* inset: back of the head, right side; EOP at (452, 120) */
      INSET + T(442, 50, "Back of head, right", { f: "#fff", s: 12 }) + '<g font-size="11">' +
      '<path d="M452 86C520 84 590 96 628 122V158C612 146 590 136 562 130C530 124 492 122 452 124Z" fill="#EFE6CF" opacity=".08"/>' +
      '<path d="M452 124C492 122 530 124 562 130C590 136 608 146 618 158" stroke="#EFE6CF" stroke-width="2" fill="none"/>' +
      '<path d="M606 154C616 162 626 176 624 198C622 208 612 210 606 200C601 188 600 170 606 154Z" fill="#EFE6CF" opacity=".85"/>' +
      '<circle cx="452" cy="124" r="4.5" fill="#EFE6CF"/>' +
      '<path d="M452 124L616 208" stroke="#C9D2E3" stroke-dasharray="4 3"/><g fill="#C9D2E3"><circle cx="507" cy="152" r="2.5"/><circle cx="561" cy="180" r="2.5"/></g>' +
      '<path d="M606 274C596 240 580 204 566 180C556 160 552 134 550 104C549 94 550 86 552 78" stroke="#F6C445" stroke-width="1.4" fill="none" opacity=".55"/>' +
      '<g data-k="oa"><path d="M586 254C570 226 552 200 538 174C528 156 524 142 522 124C521 106 523 92 526 78" stroke="#D8402F" stroke-width="2.6" fill="none"/></g>' +
      '<g data-k="gon"><path d="M500 254C504 224 506 184 507 152C508 134 510 112 512 90C513 84 514 80 515 76M512 92C504 86 496 82 488 80M513 88C520 82 528 80 536 78" stroke="#F6C445" stroke-width="2.4" fill="none"/></g>' +
      '<rect x="-42" y="-11" width="84" height="22" rx="5" transform="translate(512 128) rotate(4)" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="5 4"/>' +
      T(458, 114, "EOP") + T(588, 130, "SNL") + T(628, 226, "mastoid", { a: "end" }) + T(468, 160, "probe", { a: "end", f: "#fff" }) +
      T(530, 104, "OA", { f: "#FF8A7A" }) + T(496, 240, "GON", { a: "end", f: "#F6C445" }) + T(604, 290, "LON", { a: "middle", f: "#F6C445" }) +
      T(442, 336, "dashes: EOP to mastoid") + T(442, 350, "in thirds; GON in the") + T(442, 364, "medial third, LON in") + T(442, 378, "the lateral third") + "</g></g></svg>",
    cap: "Left: section at the superior nuchal line, lateral to the left and medial to the right as in the player; the nerve about 7 mm deep and 1.2 to 1.5 mm from the occipital artery, as measured in volunteers; depths below the nerve illustrative. Right: back of the head, right side: the greater occipital nerve (GON) crosses the medial third of the line from the external occipital protuberance (EOP) to the mastoid, with the occipital artery (OA) lateral to it; the lesser occipital nerve (LON) crosses the lateral third. Original illustration, not to scale."
  };

  /* ---------- Proximal: at C2, between semispinalis capitis and obliquus capitis inferior ---------- */
  var P_INV = "M0 94.7H56.5C188.2 93.9 320 92.2 451.8 90.6C517.6 89.8 550.6 88.9 583.5 88.9H640";
  var P_PRE = "M0 259.4H56.5C138.8 257.8 204.7 252.8 262.4 246.2C320 239.6 402.4 234.7 484.7 231.4C534.1 229.8 567 228.9 583.5 228.9H640";
  R.gon_prox = {
    title: "Greater occipital nerve block at C2: the plane between semispinalis capitis and obliquus capitis inferior, in plane from medial",
    scanTitle: "Sonoanatomy at C2, along obliquus capitis inferior (schematic, not an ultrasound image)",
    mm: 0.085, entry: [640, 70], target: [321.6, 252.8], ori: ["Lateral", "Medial"],
    alts: ALTS, altLabel: "Level", sv: SV, coverVol: 1, injScale: 0.8, svFig: FIG_P,
    fascia: [
      { id: "inv", n: "Investing layer of the deep cervical fascia, over trapezius", d: P_INV, res: 12, t: "The outer layer of the back of the neck. Beneath it lie trapezius, splenius capitis and semispinalis capitis." },
      { id: "pre", n: "Deep fascia of semispinalis capitis", d: P_PRE, res: 16, t: "Beneath it lies the plane between semispinalis capitis and obliquus capitis inferior, where the greater occipital nerve runs." }
    ],
    shapes: [
      { id: "spl", t: "muscle", n: "Splenius capitis", l: "SPL", k: "path", d: "M0 97.2H56.5C130 96.5 200 96.2 264 97C286 98.6 312 99.6 336.5 101C303.5 116.1 245.9 132.6 180 142.5C130.6 149.1 89.4 152.3 56.5 154H0Z", lx: 155, ly: 124, x: "Lateral, beneath the investing layer and over semispinalis capitis." },
      { id: "trap", t: "muscle", n: "Trapezius", l: "TRAP", k: "path", d: "M264 97C300 95.6 330 95.5 360 94.6C420 92.7 501.2 91.4 583.5 90.6H640V111.2H583.5C501.2 112.8 410.6 112 340 100.4C312 99.4 286 98.6 264 97Z", lx: 518, ly: 105, x: "A thin sheet near the midline at this level. Obliquus capitis inferior lies deep to both trapezius and semispinalis capitis.", c: 4 },
      { id: "ssc", t: "muscle", n: "Semispinalis capitis", l: "SSC", k: "path", d: "M0 157.3H56.5C105.9 154 155.3 149.1 204.7 140.8C262.4 129.3 311.8 112.8 336.5 102.9C385.9 111.2 484.7 116.1 583.5 116.1H640V228.9H583.5C567 228.9 534.1 229.8 484.7 231.4C402.4 234.7 320 239.6 262.4 246.2C204.7 252.8 138.8 257.8 56.5 259.4H0Z", lx: 411, ly: 177, rec: "strong", x: "The thick muscle over the plane of the nerve. The needle passes through it.", c: 3 },
      { id: "oci", t: "muscle", n: "Obliquus capitis inferior", l: "OCI", k: "path", d: "M81.2 302.2C130.6 289.1 196.5 275.9 262.4 270.1C328.2 264.3 402.4 256.1 468.2 251.2C509.4 248.7 542.3 251.2 558.8 259.4C563.8 284.1 550.6 308.8 517.6 318.7C435.3 333.5 320 338.5 221.2 336.8C155.3 335.2 105.9 325.3 81.2 302.2Z", lx: 328, ly: 306, rec: "strong", x: "Runs from the base of the C2 spinous process (medial) to the tip of the C1 transverse process (lateral). The nerve lies on its superficial surface.", c: 4 },
      { id: "c2", t: "bone", n: "Spinous process of C2", l: "C2", k: "path", d: "M551 400V274C556 262 568 256 584 254.5H640V400Z", cortex: "M551 274C556 262 568 256 584 254.5H640", lx: 590, ly: 350, rec: "strong", x: "Bifid: slide the probe down from the occiput to find it. Obliquus capitis inferior starts here.", c: 3,
        hit: ["Bone contact: spinous process of C2", "Too medial and too deep. Withdraw and aim laterally along obliquus capitis inferior."] },
      { id: "c1", t: "bone", n: "Transverse process of C1", l: "C1 TP", k: "path", d: "M0 318.7H56.5C64.7 310.5 77.9 305.5 89.4 308.8C97.7 313.8 100.9 325.3 100.9 341.8V400H0Z", cortex: "M0 318.7H56.5C64.7 310.5 77.9 305.5 89.4 308.8C97.7 313.8 100.9 325.3 100.9 341.8V400", lx: 44, ly: 350, rec: "weak", x: "Where obliquus capitis inferior ends laterally. The lateral end of the probe is aimed towards it.", c: 4,
        hit: ["Bone contact: transverse process of C1", "Far too lateral and deep. Withdraw towards the nerve."] },
      { id: "c2l", t: "bone", n: "Lamina of C2", l: "C2 lamina", k: "path", d: "M236 400V374C288 369 336 365 380 362C440 357 500 354 551 352V400Z", cortex: "M236 374C288 369 336 365 380 362C440 357 500 354 551 352", lx: 400, ly: 384, rec: "weak", x: "The bone directly beneath obliquus capitis inferior on the line of the nerve. Position illustrative.",
        hit: ["Bone contact: lamina of C2", "Too deep. Withdraw above obliquus capitis inferior."] },
      { id: "va", t: "artery", n: "Vertebral artery", l: "VA", k: "circle", cx: 130, cy: 360, r: 24, lx: 130, ly: 364, avoid: 1, rec: "strong", x: "Often lies deep to obliquus capitis inferior and lateral to the nerve. Map it with colour Doppler before needling and keep the tip above the muscle. Position illustrative.", c: 48 },
      { id: "ton", t: "nerve", n: "Third occipital nerve", l: "TON", k: "circle", cx: 428.7, cy: 243.8, r: 4.9, lx: 429, ly: 228, rec: "weak", m: "The skin of the lower back of the head near the midline", s: "No twitch is used to find it in this block", x: "From C3, medial to the greater occipital nerve: 12 to 14.9 mm from it on obliquus capitis inferior in the dissections quoted by Baek and colleagues. In cadavers, 1 mL at C2 reached it in 3 of 5 and 5 mL in all 5.", c: 4, r3: TON_R3 },
      { id: "gon", t: "nerve", n: "Greater occipital nerve", l: "GON", k: "duo", a: [265.6, 258.6, 10.7], b: [288.7, 256.9, 10.7], cx: 277.2, cy: 257.8, r: 10.7, lx: 277, ly: 286, rec: "strong", target: 1, m: "The skin of the back of the scalp", s: "No twitch is used to find it: mainly a skin nerve", x: "A flat oval on the surface of obliquus capitis inferior, beneath semispinalis capitis. In cadavers it measured about 4.0 by 1.8 mm here and lay a median 17.5 mm deep. Small branches into semispinalis capitis leave it on most sides.", c: 2, r3: GON_R3 }
    ],
    groove: "M0 218.2H640V284.1H0Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the medial end of the probe, in plane."],
      subcut: ["Subcutaneous tissue", "Above the investing layer."],
      tri: ["Within the muscles of the back of the neck", "Above the plane of the nerve. Advance through semispinalis capitis."],
      groove: ["Plane between semispinalis capitis and obliquus capitis inferior", "The plane of the greater occipital nerve at C2."],
      deep: ["Deep to obliquus capitis inferior", "Stop. The lamina of C2, the vertebral artery and the space between C1 and C2, with the dura, lie here. Withdraw."]
    },
    targetNote: "This is the target: in the plane between semispinalis capitis and obliquus capitis inferior, beside the nerve.",
    la: { "in": [303.5, 256.1, 49.4, 9.9], ex: [303.5, 256.1, 49.4, 9.9] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS_P, pressNote: PRESS,
    noStim: 1, stimNote: STIM,
    avoidNote: "Find the nerve on the surface of obliquus capitis inferior and the vertebral artery beneath the lateral part of the muscle before the needle goes in, and keep the tip in the plane above that muscle.",
    wrongNote: "Note where this nerve lies.",
    inj: {
      skin: "A skin wheal only.",
      tri: "The fluid stays above the plane of the nerve. Advance through semispinalis capitis.", triZ: [],
      z: {
        trap: ["Inside trapezius, far above the nerve. Advance through semispinalis capitis.", 18, 8],
        spl: ["Inside splenius capitis, lateral and above the nerve. Withdraw and redirect.", 18, 12],
        ssc: ["Inside semispinalis capitis, above the nerve. Advance through its deep fascia into the plane beneath.", 18, 12],
        oci: ["Inside obliquus capitis inferior, beneath the nerve. Withdraw into the plane above the muscle.", 18, 12]
      },
      deep: "Deep to obliquus capitis inferior: too deep. Withdraw into the plane above the muscle.",
      far: [107, "In the right plane, but more than about 9 mm from the nerve. Move towards it."],
      good: { "in": "The fluid spreads in the plane between semispinalis capitis and obliquus capitis inferior, around the nerve.", ex: "The fluid spreads in the plane around the nerve." },
      tail: "In cadavers, 1 mL here reached the greater occipital nerve in 5 of 5, the third occipital nerve in 3 of 5 and the suboccipital nerve in 1 of 5; 5 mL reached all three every time. Clinical series at this level used 4 mL.",
      refuse: REFUSE
    },
    cover: {
      nerves: { "Greater occipital nerve (C2)": "yes", "Posterior rami of cervical nerves": "part" },
      skinTitle: "Cutaneous nerves",
      dermL: [["GON", "Back of the scalp, from the occiput towards the vertex. Anaesthesia in this area in 86% at 30 minutes", "yes"], ["TON", "Lower back of the head near the midline (third occipital nerve, C3). Reached in 3 of 5 cadavers with 1 mL and 5 of 5 with 5 mL. The 3D map has no separate area for it, so the whole posterior rami map is shown pale", "part"], ["LON", "Scalp behind the ear (lesser occipital nerve). Not reported after this injection; some trials block it separately", "no"]],
      groups: [],
      myoTitle: "Motor block: none reported",
      myo: [["GON", "None reported", "Mainly a skin nerve. Small branches entered semispinalis capitis on 67 of 82 cadaver sides; whether they are motor was not tested", "no"], ["TON", "Semispinalis capitis", "The third occipital nerve supplies it; reached by dye in 3 of 5 cadavers with 1 mL and 5 of 5 with 5 mL", "part"], ["C1", "Suboccipital muscles", "Suboccipital nerve: reached by dye in 1 of 5 cadavers with 1 mL and 5 of 5 with 5 mL. C1 fibres can also run with the greater occipital nerve", "part"]],
      myoNote: "No study read for this page reported neck weakness after the block. The suboccipital muscles are not in the 3D model.",
      osteo: [["No bone or joint target: a skin block", "no"]], bones: {},
      view: { body: "occiput" }, peel: PEEL,
      level: ["Proximal: at C2", "The nerve is reached in a wider, deeper plane before it branches. In cadavers, 0.1 mL of dye reached it in 20 of 20 sides here, against 16 of 20 at the superior nuchal line.", 2],
      cites: { derm: [3, 4], myo: [32, 34, 33, 4], osteo: [] },
      note: NOTE + " The third occipital nerve has no separate territory in the 3D model."
    },
    steps: [
      { to: 14, say: "The needle enters at the medial end of the probe, in plane, aimed laterally along obliquus capitis inferior." },
      { to: "inv+3", fas: "inv", hold: 2400 },
      { to: "ssc+40", say: "It passes through trapezius into semispinalis capitis.", hold: 2600 },
      { to: "pre+3", fas: "pre", hold: 2800 },
      { to: "L", say: "The tip lies in the plane between semispinalis capitis and obliquus capitis inferior, beside the nerve.", hold: 3000 },
      { say: "Aspirate, then inject 4 mL against low pressure, the volume used in clinical series at this level. The fluid spreads along the plane around the nerve.", inject: 1, vol: 4, hold: 4000 },
      { say: "Volume matters: in cadavers, 1 mL here reached the third occipital nerve in 3 of 5, and 5 mL reached it and the suboccipital nerve in all 5.", hold: 4400 },
      { say: "Now try it yourself, or switch Level above the image to the superior nuchal line.", hold: 3000 }
    ]
  };

  /* ---------- Distal: at the superior nuchal line, medial to the occipital artery ---------- */
  var D_APO = "M0 238C160 236 320 232 480 230C560 229 600 228 640 228";
  R.gon_dist = {
    title: "Greater occipital nerve block at the superior nuchal line: beside the nerve, medial to the occipital artery, in plane from medial",
    scanTitle: "Sonoanatomy along the superior nuchal line (schematic, not an ultrasound image)",
    mm: 0.045, entry: [640, 66], target: [410, 200], ori: ["Lateral", "Medial"],
    alts: ALTS, altLabel: "Level", sv: SV, coverVol: 1, injScale: 0.3, svFig: FIG_D,
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. The distal block crosses no fascial layer: the nerve lies in the subcutaneous plane." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. The distal block crosses no fascial layer: the nerve lies in the subcutaneous plane." },
      { id: "apo", n: "Fascia over the muscles at the occiput", d: D_APO, res: 18, t: "Over trapezius and the muscles that attach to the occiput. At this level the nerve and the occipital artery have already come through it. Stay above it." }
    ],
    shapes: [
      { id: "trap", t: "muscle", n: "Trapezius", l: "TRAP", k: "path", d: "M300 241C400 237 520 233 640 231V292C540 294 420 292 300 262Z", lx: 540, ly: 266, x: "Its upper fibres attach near the midline of the superior nuchal line. The nerve comes out through it or at its lateral border.", c: 9 },
      { id: "spl", t: "muscle", n: "Splenius capitis", l: "SPL", k: "path", d: "M0 241C100 239 200 239 300 242C262 270 200 292 120 302C80 306 40 308 0 308Z", lx: 110, ly: 276, x: "Lateral, beneath the fascia." },
      { id: "ssc", t: "muscle", n: "Semispinalis capitis", l: "SSC", k: "path", d: "M240 304C360 296 500 294 640 296V340C520 346 380 348 260 342C240 330 236 316 240 304Z", lx: 460, ly: 322, x: "Deep, near the midline, attaching to the occiput." },
      { id: "occ", t: "bone", n: "Occipital bone", l: "OCCIPUT", k: "path", d: "M0 352C200 346 420 342 640 346V400H0Z", cortex: "M0 352C200 346 420 342 640 346", lx: 320, ly: 380, rec: "weak", x: "A bright line with a dark shadow beneath. The nerve lies well above it.",
        hit: ["Bone contact: occipital bone", "Far too deep. Withdraw into the subcutaneous plane above the fascia."] },
      { id: "oa", t: "artery", n: "Occipital artery", l: "OA", k: "circle", cx: 258, cy: 205, r: 20, lx: 258, ly: 176, avoid: 1, rec: "strong", x: "Pulsatile, just lateral to the nerve. Along the superior nuchal line it lay a mean 37.4 mm from the external occipital protuberance, against 33.5 mm for the most medial branch of the nerve. Aspirate before injecting.", c: 10 },
      { id: "gon", t: "nerve", n: "Greater occipital nerve", l: "GON", k: "duo", a: [326, 202, 17], b: [358, 202, 17], cx: 342, cy: 202, r: 17, lx: 342, ly: 240, rec: "strong", target: 1, m: "The skin of the back of the scalp", s: "No twitch is used to find it: mainly a skin nerve", x: "A small oval just medial to the occipital artery. In volunteers it lay about 7 mm deep, about 3 mm across, and on average 1.2 to 1.5 mm from the artery.", c: 6, r3: GON_R3 }
    ],
    groove: "M0 58H640V228C600 228 560 229 480 230C320 232 160 236 0 238Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the medial end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal. Advance a little."],
      groove: ["Subcutaneous plane at the superior nuchal line", "The plane where the greater occipital nerve and the occipital artery run, above the fascia over the muscles."],
      deep: ["Beneath the fascia over the muscles", "Too deep: the nerve has already come through this layer. Withdraw into the plane above."]
    },
    targetNote: "This is the target: in the subcutaneous plane, on the medial side of the nerve, away from the artery.",
    la: { "in": [370, 202, 70, 18], ex: [370, 202, 70, 18] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS_D, pressNote: PRESS,
    noStim: 1, stimNote: STIM,
    avoidNote: "Find the pulsating occipital artery before the needle goes in. The nerve lies just medial to it.",
    wrongNote: "Note where this nerve lies.",
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance a little into the plane of the nerve.", triZ: [],
      z: {
        trap: ["Inside trapezius, beneath the plane of the nerve. Withdraw above the fascia.", 18, 10],
        spl: ["Inside splenius capitis, beneath the plane of the nerve. Withdraw above the fascia.", 18, 10],
        ssc: ["Inside semispinalis capitis, far too deep. Withdraw.", 18, 10]
      },
      deep: "Beneath the fascia, deeper than the nerve. Withdraw into the plane above it.",
      medial: [300, "The tip is lateral to the nerve, on the side of the occipital artery. In volunteers the artery lay on average 1.2 to 1.5 mm from the nerve. Aspirate, then come back to the medial side of the nerve."],
      far: [120, "In the right plane, but more than about 5 mm from the nerve. Move towards it."],
      good: { "in": "The fluid spreads around the nerve in the subcutaneous plane, medial to the artery.", ex: "The fluid spreads around the nerve." },
      tail: "In one study, 1 mL given under ultrasound here led to lower pain scores at 4 weeks than a landmark injection: 2.3 against 3.8 out of 10.",
      refuse: REFUSE
    },
    cover: {
      nerves: { "Greater occipital nerve (C2)": "yes" },
      skinTitle: "Cutaneous nerves",
      dermL: [["GON", "Back of the scalp, from the occiput towards the vertex. In cadavers, 0.1 mL of dye reached the nerve at this level in 16 of 20 sides", "yes"], ["LON", "Scalp behind the ear. The lesser occipital nerve crosses the lateral third of the line from the occipital protuberance to the mastoid, away from this injection; some trials block it separately", "no"]],
      groups: [],
      myoTitle: "Motor block: none expected",
      myo: [["GON", "None", "At this level the nerve lies under the skin, beyond the muscles it passes through", "no"]],
      myoNote: "No motor block is expected at this level: the nerve lies under the skin, beyond semispinalis capitis and trapezius.",
      osteo: [["No bone or joint target: a skin block", "no"]], bones: {},
      view: { body: "occiput" }, peel: PEEL,
      level: ["Distal: superior nuchal line", "A shallow injection beside the occipital artery, after the nerve has come through the fascia. One ultrasound study used 1 mL; a second series used 1.5 mL.", 6],
      cites: { derm: [2, 10, 16], myo: [32], osteo: [] },
      note: NOTE
    },
    steps: [
      { to: 14, say: "The needle enters at the medial end of the probe, in plane, just under the skin. The direction shown is a teaching choice, not taken from a trial." },
      { to: "L-40", say: "It stays in the subcutaneous plane, above the fascia over the muscles, where the nerve and the occipital artery run.", hold: 3000 },
      { to: "L", say: "The tip reaches the medial side of the nerve. The occipital artery lies just lateral to it: in volunteers they were on average 1.2 to 1.5 mm apart.", hold: 3200 },
      { say: "Aspirate, then inject 1.5 mL against low pressure: studies at this level used 1 to 1.5 mL. The fluid surrounds the nerve.", inject: 1, vol: 1.5, hold: 4000 },
      { say: "In one study, 1 mL here under ultrasound gave lower pain scores at 4 weeks than a landmark injection.", hold: 4200 },
      { say: "Now try it yourself, or switch Level above the image to C2.", hold: 3000 }
    ]
  };
})();
