/* NORA² block player: peribulbar (extraconal) and retrobulbar (intraconal) blocks (ids "peribulbar" and "retrobulbar"). HN-11.
   DRAFT awaiting clinical sign-off (6 December 2026). Original schematic of the orbit, NOT an ultrasound image.
   These are landmark needle blocks. Ultrasound-guided versions have been studied (refs 28 to 30 on peribulbar.html) and
   are described in the page text; the picture is not presented as an ultrasound view.

   What the picture is: a sagittal section of the orbit along the needle in the inferotemporal quadrant, between the
   inferior and lateral recti, so that no rectus muscle lies in the plane. Top = front (the skin of the closed lids and
   the cornea); down = back, towards the orbital apex; left = superior; right = inferior. The eye looks straight ahead.

   Scale: mm = 0.1 mm per px, so the frame is 64 mm wide and 35.4 mm deep (the apex lies just below the frame).
   - Globe drawn 24 mm long (cornea apex y 49.3, posterior pole y 289) and 23 mm across. Axial lengths of 21.5 to 27.0 mm
     were measured in 30 patients (Kumar 2003, ref 45); risk of perforation rises in long eyes (refs 15 to 17).
   - The engine depth is measured from the skin of the lids, front to back. Peribulbar tip 19.7 mm from the entry along
     the needle. Retrobulbar tip 24.5 mm from the entry along the needle (changed 6 December 2026 from 28.9 mm): the joint
     RCoA/RCOphth guidance advises a needle of maximum length 25 mm (ref 51), the 25 mm needle is the commonest (ref 46),
     and needles should be placed less than 31 mm behind the rim (Katsev 1989, ref 10).
   - Proportions checked 6 December 2026 (eye-blocks scoping review): orbital height at the rims about 38 mm (CT mean
     35.9 mm, Acar 2019, ref 53). The walls are drawn straight and, extended, meet about 54 mm behind the rim: within the
     42 to 54 mm measured from the inferotemporal rim to the optic foramen (ref 10), longer than the CT mean of 46.3 mm
     (ref 53). The apex is off the frame. The orbital walls, the rims and the position of the cone are drawn, not measured.
   - The needle enters through the skin at the junction of the middle and outer thirds of the lower orbital rim and runs
     back parallel to the floor, with the eye looking straight ahead (Bernard 1997, ref 5).

   Fascia mapping (engine constraint, reported to the coordinator): `inv` = skin of the lids; `pre` = the orbital septum
   (upper and lower; elsewhere it runs inside the bone of the rims or above the picture, out of sight). There is no line
   between the extraconal and intraconal fat, because no watertight intermuscular membrane exists (Ripart 2001, ref 2).
   The boundary of the cone is an invisible line: peribulbar `groove` = the extraconal space behind the septum,
   retrobulbar `groove` = the intraconal space behind the globe. Fluid crosses between them freely, as on ultrasound
   (Winder 1999, ref 20). */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on peribulbar.html */
  var REFS = { press: 42, dog: 43, last: 44, cons: 19, where: 20 };
  /* others used below: 2 Ripart 2001, 3 Alhassan 2015, 4 Hessemer 1994, 5 Bernard 1997, 6 Allman 2002, 9 Kumar 2011,
     10 Katsev 1989, 11 Birch 1995, 12 Liu 1992, 13 Hamilton 1992, 14 Nicoll 1987, 15 Duker 1991, 38 Bergen 1982,
     39 Feibel 1993, 40 Pushker 2001, 46 Riad 2009, 47 Scott 1995, 48 Martin 1986, 49 Kimbrough 1987, 50 Chua 2021,
     51 RCoA/RCOphth 2012, 52 Radunovic 2019, 53 Acar 2019, 54 Karim 2004, 55 Izci 2006, 56 Natori 1995, 57 Lieber 2020,
     58 Pan 2011, 59 NYSORA (secondary source) */

  var GLOBE = "M357 74.1A115 115 0 1 1 243 74.1A78 78 0 0 1 357 74.1Z", SCLERA = "M357 74.1A115 115 0 1 1 243 74.1";
  var SKIN = "M0 47H238C242 40 244 32 248 30H352C356 32 358 40 360 47H640";
  var SEPTUM = "M0 70C40 68 90 72 112 80L120 86L222 64C230 62 236 56 238 47C242 40 244 32 248 30H352C356 32 358 40 360 47C364 56 370 62 380 64L480 88C492 84 510 76 530 72C570 68 610 67 640 67";
  var F_SKIN = "Skin of the eyelids";
  var F_SKIN_T = "The thin skin of the lids. The needle goes through the lower lid just above the rim; over the cornea there is no skin.";
  var F_SEP = "Orbital septum";
  var F_SEP_T = "The fibrous sheet from the orbital rim to the lid. Behind it lies the orbital fat; in front of it, the lid. The needle passes through it just above the rim.";
  var EXTRA = "M380 64L480 88L375 400H370L408 220L395 200L360 100Z";           /* extraconal space behind the lower septum */
  var INTRA = "M408 220L370 400H230L192 220L196 200H404Z";                    /* intraconal space behind the globe */

  var SENS = function (who, palsy, noMus) { var o = { cap: "No motor response: a sensory nerve", who: who, view: { body: "face" }, mus: [], palsy: palsy }; if (noMus) o.noMus = noMus; return o; };
  function shapes() {
    return [
      { id: "ooi", t: "muscle", n: "Orbicularis oculi, lower lid", l: "OO", k: "path", d: "M366 62C362 59 364 55 370 54H600C606 56 606 60 600 62Z", lx: 560, ly: 60,
        x: "The muscle that closes the lids, just under the skin. Peribulbar blocks give lid akinesia without a separate facial nerve block.", c: 9 },
      { id: "oou", t: "muscle", n: "Orbicularis oculi, upper lid", l: "OO", k: "path", d: "M0 54H236C242 55 244 59 240 62H0Z", lx: 150, ly: 60,
        x: "The muscle that closes the lids, under the skin of the upper lid.", c: 9 },
      { id: "globe", t: "bone", n: "Globe", l: "GLOBE", k: "path", d: GLOBE, cortex: SCLERA, lx: 300, ly: 170, rec: "strong", avoid: 1,
        x: "The eye, drawn 24 mm long. A long eye is the main risk: 9 of 20 perforated eyes in one series were 26 mm or longer." + c(15) + " In 50,000 consecutive injections all 7 perforations were in eyes with a posterior staphyloma.", c: 16,
        hit: ["Needle in the globe: perforation", "Stop. Withdraw and tell the surgeon at once. Perforation can be missed: almost half were unrecognised at surgery, and the outcome for sight is often poor."] },
      { id: "roof", t: "bone", n: "Superior orbital rim and roof", l: "ROOF", k: "path", d: "M0 64C40 62 90 66 112 74C118 78 120 82 120 86L230 400H0Z", cortex: "M0 64C40 62 90 66 112 74C118 78 120 82 120 86L230 400", lx: 60, ly: 240,
        x: "The upper margin and roof of the orbit, drawn schematically.",
        hit: ["Bone contact: the orbital roof", "Withdraw. The single injection shown here is placed below the globe, not above it."] },
      { id: "floor", t: "bone", n: "Inferior orbital rim and floor", l: "FLOOR", k: "path", d: "M640 64C600 62 520 62 492 68C484 72 480 80 480 88L375 400H640Z", cortex: "M640 64C600 62 520 62 492 68C484 72 480 80 480 88L375 400", lx: 560, ly: 240, rec: "strong",
        x: "The landmark. The needle enters at the junction of the middle and outer thirds of the lower rim and runs back parallel to the floor of the orbit.", c: 5,
        hit: ["Bone contact: the orbital floor", "Withdraw a little and redirect slightly up, parallel to the floor. Do not force the needle."] },
      { id: "on", t: "nerve", n: "Optic nerve and its sheath", l: "ON", k: "ellipse", cx: 300, cy: 352, rx: 24, ry: 64, r: 16, sheath: [300, 352, 24, 64], lx: 300, ly: 356, avoid: 1, wrong: 1, rec: "strong",
        m: "the retina: sight", s: "No twitch: the optic nerve carries sight",
        x: "Behind the globe, in its sheath. Local anaesthetic that enters the sheath can spread back to the brainstem. With the eye looking straight ahead the nerve is less exposed than in Atkinson's up-and-in position.", c: 13,
        r3: { cap: "No motor response: the nerve of sight", who: "Optic nerve (cranial nerve II) → the retina", view: { body: "face" }, mus: [], palsy: "Loss of sight in that eye. Local anaesthetic inside its sheath can spread back to the brainstem: signs range from drowsiness and blindness of the other eye to apnoea, convulsions and cardiac arrest, starting 2 to 40 minutes after the block.", noMus: "No muscle: the optic nerve carries sight." } },
      { id: "scn", t: "nerve", n: "Short ciliary nerves", l: "SCN", k: "duo", a: [345, 300, 4], b: [354, 292, 4], cx: 345, cy: 300, r: 4, lx: 372, ly: 284, target: 1, rec: "weak",
        m: "the globe", s: "No twitch",
        x: "Small nerves that run forward to the back of the globe and pierce the back of Tenon's capsule on their way. Retrobulbar fluid surrounds them.", c: 19,
        r3: SENS("Short ciliary nerves → the globe", "These are nerves the fluid should surround, not enter.", "No skeletal muscle: these nerves go to the globe.") },
      { id: "oa", t: "artery", n: "Branches of the ophthalmic artery", l: "OA", k: "circle", cx: 333, cy: 368, r: 4.5, lx: 348, ly: 386, avoid: 1, rec: "strong",
        x: "Towards the apex the arteries lie mainly inside the cone, and the posterior ciliary arteries and the central retinal artery stay grouped around the optic nerve. A needle that tears them causes a retrobulbar haemorrhage.", c: 38 },
      { id: "ov", t: "vein", n: "Orbital vein", l: "V", k: "circle", cx: 384, cy: 340, r: 4, lx: 400, ly: 334, avoid: 1, rec: "weak",
        x: "Towards the apex the veins lie mostly outside the cone, towards the walls of the orbit.", c: 38 }
    ];
  }

  var COVER = function (k) { return {
    nerves: {}, /* the cornea and conjunctiva are not on the 3D skin; painting the V1 skin would wrongly suggest a numb forehead */
    skinTitle: "Sensation of the eye",
    dermL: [["Cornea", "Not skin. Complete corneal anaesthesia in nearly all patients after retrobulbar or peribulbar block", "yes"],
      ["Conjunctiva", "Not skin. Like the cornea it is supplied by the nasociliary branch of the ophthalmic division (V1). Not measured separately in the studies on this page", "part"],
      ["V1 skin", "Skin of the lids and forehead: not measured in the studies on this page. The 3D view tints the whole division pale only to show the nerve involved", "part"]],
    myoTitle: "Movement of the eye and lids (not in the 3D model)",
    myo: k === "peri" ? [["EOM", "Eye movements", "Extraocular muscles", "part"], ["VII", "Lid closure", "Orbicularis oculi", "yes"], ["LPS", "Lid opening", "Levator palpebrae superioris", "part"]]
      : [["EOM", "Eye movements", "Extraocular muscles", "yes"], ["VII", "Lid closure", "Orbicularis oculi", "part"], ["LPS", "Lid opening", "Levator palpebrae superioris", "part"]],
    myoNote: (k === "peri" ? "Lid closure force averaged zero after a two-injection peribulbar block without a facial nerve block, but residual eye movement was greater than after a retrobulbar block. In one trial 39% needed a second injection. "
      : "Residual eye movement was smallest after a 5 mL retrobulbar block, though the superior oblique, supplied by the trochlear nerve outside the cone, may keep moving. Lid closure: a retrobulbar injection alone stopped orbicularis well enough for surgery in 44 of 50 patients (3 mL through a 35 mm needle, longer than the 25 mm now advised) and levator and orbicularis in 49 of 50 with a modified Gills block; with a separate facial nerve block lid closure force averaged zero. ") +
      "A Cochrane review of 6 trials found no difference in akinesia between the two techniques. Ptosis at 90 days: 5.8% after peribulbar and 5.5% after retrobulbar. The extraocular muscles, levator palpebrae superioris and orbicularis oculi are not yet in the 3D model, so the 3D view shows no muscle.",
    osteoTitle: "Bone: none involved",
    osteo: [["No bone is involved in this block", "no"]],
    bones: {},
    view: { body: "face" }, peel: { c: [-70, -40, 1400], r: 1, rg: "neck" },
    spreadNote: "The eye will be numb and the eye muscles still while the block lasts.",
    stages: [["Eye · not on the 3D skin", "The block anaesthetises the cornea and globe. These are not skin and are not drawn; the ophthalmic division (V1) is tinted pale only to mark the nerve involved."], null,
      ["Eye and lid muscles · not in the 3D model", k === "peri" ? "Akinesia of the globe and lids: lid closure reliably, eye movement less reliably after a single injection. The extraocular muscles, levator palpebrae superioris and orbicularis oculi are not yet in the 3D model." : "Akinesia of the globe (the superior oblique may still move). The lids are often still after the injection alone; a separate facial nerve block makes lid akinesia reliable. The extraocular muscles, levator palpebrae superioris and orbicularis oculi are not yet in the 3D model."], null,
      ["Bone · none", "No bone is involved in this block."]],
    level: k === "peri" ? ["Peribulbar: outside the cone", "The fluid is placed in the extraconal fat behind the equator. It can reach the cone: in cadavers no membrane separated the fat outside the cone from the fat inside it.", 2]
      : ["Retrobulbar: inside the cone", "The fluid is placed in the intraconal fat behind the globe, beside the optic nerve and its vessels.", 20],
    cites: { derm: [4, 40], myo: k === "peri" ? [4, 32, 3, 39] : [4, 48, 49, 59], osteo: [] },
    note: "Draft awaiting clinical sign-off (6 December 2026). The head is shown skin only. The 3D skin map has whole divisions only: the ophthalmic division is tinted pale to mark the nerve involved. The cornea and conjunctiva are not skin and are not drawn. The eye and lid muscles are not yet in the 3D model."
  }; };
  var ALTS = [["peribulbar", "Peribulbar (extraconal)"], ["retrobulbar", "Retrobulbar (intraconal)"]];
  var SV = { region: "Right eye and orbit", view: { body: "face" } };
  var PRESS = "No injection pressure study was found for ophthalmic blocks. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No injection pressure study was found for ophthalmic blocks. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var STIM = "No nerve stimulator is used for these blocks: the nerves in the orbit are not located by stimulation. The needle is placed by landmarks.";
  var CONS = "No consensus list of structures to identify was found for these blocks. The structures marked are those named in the technique descriptions and complication reports referenced on this page.";
  var RECLAB = { strong: ["Named in the technique and complication reports", "named in the technique and complication reports"], weak: ["Also worth knowing", "also worth knowing"] };
  var DOP = "This picture is a schematic section, not an ultrasound scan, so colour Doppler only marks the vessels drawn. Ultrasound with an eye-rated machine is described on this page.";
  var AVOID = "The globe, above all in a long or staphylomatous eye. The optic nerve and its sheath, in the centre of the cone. The branches of the ophthalmic artery around it and the orbital veins near the apex: bleeding here is a retrobulbar haemorrhage.";
  var FAS = [{ id: "inv", n: F_SKIN, d: SKIN, t: F_SKIN_T }, { id: "pre", n: F_SEP, d: SEPTUM, res: 12, t: F_SEP_T }];
  var TRI = "The fluid stays in the lid, in front of the orbital septum, and swells it. Advance through the septum into the orbit.";

  /* ---------- right-hand panel drawings (svFig). Original. Section 9 px = 1 mm; coronal 8 px = 1 mm; front 8 px = 1 mm.
     Shape ids for data-k: ooi, oou, globe, roof, floor, on, scn, oa, ov. Measured values used: globe 23 mm across and 24 mm
     long (refs 45, 58), optic nerve about 4 mm across (ref 54) and 27 mm long in the orbit (ref 52), orbital
     rim 36 mm high and 39 mm wide and 46 mm from rim to optic foramen (ref 53), needle 25 mm (refs 51, 46), 31 mm limit behind
     the rim (ref 10), ciliary ganglion 3 mm, 2.9 mm from the optic nerve, between it and the lateral rectus (ref 55).
     Nerves inside and outside the annular tendon: refs 56, 57. The rest
     is illustrative. ---------- */
  var FT = function (x, y, t, o) { o = o || {}; return '<text x="' + Math.round(x * 10) / 10 + '" y="' + Math.round(y * 10) / 10 + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.f ? ' fill="' + o.f + '"' : "") + (o.s ? ' font-size="' + o.s + '"' : "") + (o.w ? ' font-weight="700"' : "") + ">" + t + "</text>"; };
  var r1 = function (v) { return Math.round(v * 10) / 10; }, pt = function (q) { return r1(q[0]) + " " + r1(q[1]); };
  var lead = function (x1, y1, x2, y2, col) { return '<path d="M' + r1(x1) + " " + r1(y1) + "L" + r1(x2) + " " + r1(y2) + '" stroke="' + (col || "#C9D2E3") + '" stroke-width="1" opacity=".75"/>'; };
  function FIG(k) {
    var retro = k === "retro", anat = k === "anat", C = [452, 166], RG = 103.5, AP = [130, 196], E = [570, 336];
    var pol = function (a, r) { a = a * Math.PI / 180; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; };
    var tan = function (sgn) { var dx = C[0] - AP[0], dy = C[1] - AP[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + sgn * Math.asin(RG / d), l = Math.sqrt(d * d - RG * RG); return [AP[0] + l * Math.cos(a), AP[1] + l * Math.sin(a)]; };
    var TI = tan(1), TS = tan(-1);                                                   /* the cone borders touch the globe here */
    var TIP = retro ? [366, 244] : [400, 293.4], n0 = Math.hypot(TIP[0] - E[0], TIP[1] - E[1]), u = [(TIP[0] - E[0]) / n0, (TIP[1] - E[1]) / n0];
    var HUB = [TIP[0] - u[0] * 225, TIP[1] - u[1] * 225], L31 = [E[0] + u[0] * 279, E[1] + u[1] * 279];   /* a 25 mm needle; 31 mm behind the entry */
    var LSu = pol(-30.9, RG), LIn = pol(30.9, RG), MU = [550, 122], ML = [546, 222];
    var globe = "M" + pt(LSu) + "A70.2 70.2 0 0 1 " + pt(LIn) + "A" + RG + " " + RG + " 0 1 1 " + pt(LSu) + "Z";
    var ON = "M" + pt(pol(180, RG)) + "C312 170 290 196 250 196C210 196 170 192 130 196";
    var cone = "M" + pt(AP) + "L" + pt(TS) + "A" + RG + " " + RG + " 0 0 0 " + pt(TI) + "Z";
    var sec = '<g data-view="section" data-vl="Section">' +
      '<path d="' + cone + '" fill="#DDB564" opacity=".13"/>' +
      '<g data-k="roof"><path d="M548 16C534 18 524 22 512 26C420 56 280 118 130 186" stroke="#EFE6CF" stroke-width="5" fill="none"/><path d="M548 16c10 2 14 10 10 18" stroke="#EFE6CF" stroke-width="5" fill="none"/></g>' +
      '<g data-k="floor"><path d="M556 356C540 354 520 350 500 346C400 322 260 262 130 206" stroke="#EFE6CF" stroke-width="5" fill="none"/><path d="M556 356c10 -2 14 -10 10 -18" stroke="#EFE6CF" stroke-width="5" fill="none"/></g>' +
      '<path d="M130 186L84 188M130 206L84 204" stroke="#EFE6CF" stroke-width="3" opacity=".7"/>' +
      '<path d="M' + pt(AP) + 'L' + pt(TS) + 'M' + pt(AP) + 'L' + pt(TI) + '" stroke="#E59AA0" stroke-width="2" stroke-dasharray="7 4" fill="none"/>' +
      /* lids with orbicularis oculi; the orbital septum runs from the rim into the lid */
      '<g data-k="oou"><path d="M' + pt(MU) + 'C562 110 574 84 570 56C568 42 562 32 556 26L540 30C530 48 520 62 516 75C526 90 538 108 ' + pt(MU) + 'Z" fill="#C99A86"/><path d="M564 46C572 64 572 88 560 110" stroke="#8E3B46" stroke-width="6" fill="none"/></g>' +
      '<g data-k="ooi"><path d="M' + pt(ML) + 'C562 232 574 262 574 296C574 320 568 340 556 352L542 346C532 320 520 286 516 258C524 244 536 230 ' + pt(ML) + 'Z" fill="#C99A86"/><path d="M564 248C572 276 572 308 562 334" stroke="#8E3B46" stroke-width="6" fill="none"/></g>' +
      '<path d="M540 30C530 48 520 62 516 75M542 346C532 320 520 286 516 258" stroke="#E8E2D0" stroke-width="1.6" stroke-dasharray="3 2" fill="none"/>' +
      /* spread */
      (anat ? "" : (retro ? '<path class="spread" d="M' + pt(pol(150, RG + 2)) + 'C330 250 300 238 290 214C280 196 290 176 300 160C312 150 330 150 ' + pt(pol(196, RG + 2)) + 'A' + (RG + 2) + ' ' + (RG + 2) + ' 0 0 0 ' + pt(pol(150, RG + 2)) + 'Z" fill="#1FC8B4"/>'
        : '<path class="spread" d="M' + pt(pol(84, RG + 3)) + 'C452 300 414 314 382 308C352 302 332 290 330 276C330 264 346 260 ' + pt(pol(125, RG + 3)) + 'A' + (RG + 3) + ' ' + (RG + 3) + ' 0 0 0 ' + pt(pol(84, RG + 3)) + 'Z" fill="#1FC8B4"/>')) +
      /* optic nerve, ciliary ganglion and short ciliary nerves, ophthalmic artery branches, orbital vein */
      '<g data-k="on"><path d="' + ON + '" stroke="#E8E2D0" stroke-width="40" fill="none" opacity=".55"/><path d="' + ON + '" stroke="#F6C445" stroke-width="34" fill="none"/></g>' +
      '<g data-k="scn"><ellipse cx="236" cy="220" rx="12" ry="7" fill="#F6C445" stroke="#8A6A10"/><path d="M236 220C280 232 320 226 ' + pt(pol(168, RG)) + 'M236 220C262 172 310 158 ' + pt(pol(194, RG)) + '" stroke="#F6C445" stroke-width="1.8" fill="none"/></g>' +
      '<g data-k="oa"><path d="M140 188C190 174 236 168 290 172C320 174 336 180 ' + pt(pol(186, RG)) + 'M290 172C300 200 320 214 ' + pt(pol(160, RG)) + '" stroke="#D8402F" stroke-width="2.6" fill="none"/></g>' +
      '<g data-k="ov"><path d="M140 214C240 250 330 284 440 312" stroke="#3564CC" stroke-width="3" fill="none"/></g>' +
      /* globe */
      '<g data-k="globe"><path d="' + globe + '" fill="#E8E2D0" stroke="#FFFFFF" stroke-width="2"/><ellipse cx="' + r1(C[0] + 63) + '" cy="' + C[1] + '" rx="16" ry="38" fill="#B9C7DA" opacity=".6"/>' +
      '<path d="M' + pt(pol(-30, RG - 2)) + 'L' + pt(pol(-24, 80)) + 'M' + pt(pol(30, RG - 2)) + 'L' + pt(pol(24, 80)) + '" stroke="#5B6E8C" stroke-width="5"/></g>' +
      /* needle (25 mm, hub outside); for the retrobulbar block the dashed line runs on to 31 mm behind the entry */
      (anat ? "" : (retro ? '<path d="M' + pt(TIP) + 'L' + pt(L31) + '" stroke="#FF8A6B" stroke-width="1.4" stroke-dasharray="3 3"/><circle cx="' + r1(L31[0]) + '" cy="' + r1(L31[1]) + '" r="3" fill="none" stroke="#FF8A6B"/>' : "") +
      '<path d="M' + pt(HUB) + 'L' + pt(TIP) + '" stroke="#0B1020" stroke-width="5" stroke-linecap="round"/><path d="M' + pt(HUB) + 'L' + pt(TIP) + '" stroke="#E6EAF2" stroke-width="2.4" stroke-linecap="round"/><circle cx="' + r1(TIP[0]) + '" cy="' + r1(TIP[1]) + '" r="3.2" fill="#FFC61A"/>' +
      '<rect x="' + r1(HUB[0] - 2) + '" y="' + r1(HUB[1] - 4) + '" width="18" height="8" rx="2" transform="rotate(' + r1(Math.atan2(u[1], u[0]) * 180 / Math.PI + 180) + ' ' + pt(HUB) + ')" fill="#9FB0D0"/>') +
      '<g font-family="monospace" font-size="11" fill="#C9D2E3">' +
      FT(12, 20, anat ? "The right orbit: section through the inferotemporal quadrant" : (retro ? "Retrobulbar" : "Peribulbar") + " block: section through the inferotemporal quadrant", { f: "#fff", s: 12 }) + FT(12, 36, "right orbit, eye straight ahead; front to the right") +
      FT(436, 206, "globe", { f: "#0B1020" }) + FT(r1(C[0] + 63), C[1] + 4, "lens", { f: "#0B1020", s: 10, a: "middle" }) +
      FT(636, 150, "upper lid", { a: "end", s: 10 }) + FT(636, 162, "orbicularis", { a: "end", f: "#E59AA0", s: 10 }) +
      FT(636, 362, "lower lid", { a: "end", s: 10 }) + FT(636, 374, "orbicularis", { a: "end", f: "#E59AA0", s: 10 }) + FT(636, 388, "orbital septum", { a: "end", f: "#E8E2D0", s: 10 }) + lead(560, 380, 532, 310, "#E8E2D0") +
      FT(206, 200, "optic nerve", { f: "#0B1020", w: 1 }) + FT(14, 196, "optic canal") + FT(14, 170, "orbital roof") + FT(14, 228, "orbital floor") +
      FT(150, 54, "intraconal: inside the cone", { f: "#DDB564", s: 10 }) + FT(150, 66, "extraconal: outside it", { f: "#DDB564", s: 10 }) +
      FT(150, 104, "muscle cone (dashed)", { f: "#E59AA0" }) + lead(220, 108, 262, 138, "#E59AA0") +
      FT(60, 270, "ciliary ganglion", { f: "#F6C445" }) + lead(160, 262, 226, 224, "#F6C445") + FT(14, 152, "ophthalmic artery", { f: "#D8402F" }) + lead(126, 156, 160, 184, "#D8402F") + FT(150, 300, "orbital vein", { f: "#3564CC" }) + lead(232, 296, 250, 256, "#3564CC") +
      (anat ? "" : (retro ? FT(170, 318, "needle tip in the cone,", { f: "#FFC61A" }) + FT(170, 331, "25 mm from the skin", { f: "#FFC61A" }) + lead(290, 312, TIP[0] - 4, TIP[1] + 4, "#FFC61A") + FT(r1(L31[0]) - 6, r1(L31[1]) + 18, "31 mm", { f: "#FF8A6B", a: "end" })
        : FT(170, 318, "needle tip outside the", { f: "#FFC61A" }) + FT(170, 331, "cone, near the floor", { f: "#FFC61A" }) + lead(310, 314, TIP[0] - 4, TIP[1] + 4, "#FFC61A"))) +
      (anat ? "" : '<g class="spread">' + FT(150, 78, retro ? "fluid: in the cone, behind the globe" : "fluid: outside the cone, later inside", { f: "#1FC8B4", s: 10 }) + '</g>') +
      '<path d="M14 250H104" stroke="#C9D2E3" stroke-width="2"/>' + FT(110, 254, "1 cm") + "</g></g>";
    /* coronal section behind the globe, right orbit seen from the front: lateral to the left. 8 px = 1 mm. */
    var Q = [320, 210], mus = function (x, y, rx, ry, rot, lab, lx, ly, a) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + rot + " " + x + " " + y + ')" fill="#8E3B46"/>' + '<text x="' + lx + '" y="' + ly + '" text-anchor="' + (a || "middle") + '" font-family="monospace" font-size="10" fill="#fff">' + lab + "</text>"; };
    var ctip = retro ? [284, 240] : [236, 284];
    var cor = '<g data-view="coronal" data-vl="Coronal">' +
      '<path d="M178 82C240 66 400 66 462 84C490 100 492 150 488 210C484 280 470 330 440 344C380 360 260 360 200 344C168 330 152 280 152 214C152 150 158 100 178 82Z" fill="#DDB564" opacity=".14"/>' +
      '<g data-k="roof"><path d="M152 150C158 100 178 82 240 72C320 64 400 66 462 84C482 96 488 120 490 150" stroke="#EFE6CF" stroke-width="6" fill="none"/></g>' +
      '<g data-k="floor"><path d="M490 210C486 280 470 330 440 344C380 360 260 360 200 344C168 330 152 280 152 214" stroke="#EFE6CF" stroke-width="6" fill="none"/></g>' +
      '<path d="M152 150V214M490 150V210" stroke="#EFE6CF" stroke-width="6" opacity=".7"/>' +
      '<ellipse cx="' + Q[0] + '" cy="' + Q[1] + '" rx="108" ry="87" stroke="#E59AA0" stroke-width="1.8" stroke-dasharray="6 4" fill="none"/>' +
      mus(Q[0], 122, 30, 11, 0, "SR", Q[0], 126) + mus(Q[0] - 4, 100, 30, 7, 0, "LPS", Q[0] - 4, 103) + mus(Q[0], 296, 30, 12, 0, "IR", Q[0], 300) + mus(212, 212, 12, 30, 0, "LR", 212, 216) + mus(428, 206, 12, 30, 0, "MR", 428, 210) + mus(410, 116, 9, 7, 0, "SO", 410, 119) +
      (anat ? "" : (retro ? '<circle class="spread" cx="' + ctip[0] + '" cy="' + ctip[1] + '" r="48" fill="#1FC8B4"/>' : '<path class="spread" d="M196 260C188 290 206 330 250 336C290 340 310 326 306 316C280 310 252 296 236 276C224 262 206 252 196 260Z" fill="#1FC8B4"/>')) +
      '<g data-k="on"><circle cx="' + Q[0] + '" cy="' + Q[1] + '" r="19" fill="#E8E2D0" opacity=".6"/><circle cx="' + Q[0] + '" cy="' + Q[1] + '" r="16" fill="#F6C445" stroke="#8A6A10"/></g>' +
      '<g data-k="scn"><ellipse cx="' + (Q[0] - 51) + '" cy="' + (Q[1] + 6) + '" rx="12" ry="8" fill="#F6C445" stroke="#8A6A10"/><circle cx="' + (Q[0] - 12) + '" cy="' + (Q[1] - 24) + '" r="2.5" fill="#F6C445"/><circle cx="' + (Q[0] + 14) + '" cy="' + (Q[1] - 22) + '" r="2.5" fill="#F6C445"/><circle cx="' + (Q[0] - 10) + '" cy="' + (Q[1] + 24) + '" r="2.5" fill="#F6C445"/><circle cx="' + (Q[0] + 12) + '" cy="' + (Q[1] + 23) + '" r="2.5" fill="#F6C445"/></g>' +
      '<g data-k="oa"><circle cx="' + (Q[0] + 20) + '" cy="' + (Q[1] - 18) + '" r="5" fill="#D8402F"/></g>' +
      '<g data-k="ov"><circle cx="226" cy="318" r="5" fill="#3564CC"/><circle cx="' + (Q[0] + 30) + '" cy="152" r="5" fill="#3564CC"/></g>' +
      '<circle cx="' + (Q[0] - 6) + '" cy="146" r="3.5" fill="#F6C445"/><circle cx="' + (Q[0] - 6) + '" cy="270" r="3.5" fill="#F6C445"/><circle cx="232" cy="200" r="3" fill="#F6C445"/><circle cx="' + (Q[0] + 18) + '" cy="182" r="3" fill="#F6C445"/>' +
      '<circle cx="396" cy="94" r="2.6" fill="#F6C445"/><circle cx="' + (Q[0] + 2) + '" cy="84" r="3" fill="#F6C445"/><circle cx="236" cy="96" r="2.6" fill="#F6C445"/>' +
      (anat ? "" : '<circle cx="' + ctip[0] + '" cy="' + ctip[1] + '" r="6" fill="#FFC61A" stroke="#0B1020" stroke-width="2"/>') +
      '<g font-family="monospace" font-size="11" fill="#C9D2E3">' +
      FT(12, 20, "Coronal section behind the globe, right orbit", { f: "#fff", s: 12 }) + FT(12, 36, "seen from the front: lateral to the left, medial to the right") +
      FT(12, 52, "dashed: the muscle cone; the spaces inside and outside it communicate", { f: "#E59AA0", s: 10 }) +
      FT(Q[0], Q[1] + 4, "ON", { a: "middle", f: "#0B1020", w: 1 }) + FT(14, 300, "ciliary ganglion", { f: "#F6C445", s: 10 }) + lead(84, 294, Q[0] - 62, Q[1] + 10, "#F6C445") +
      FT(500, 140, "IV (outside the cone)", { f: "#F6C445", s: 10 }) + lead(498, 136, 400, 96, "#F6C445") + FT(500, 62, "frontal nerve", { f: "#F6C445", s: 10 }) + lead(498, 60, 326, 84, "#F6C445") +
      FT(14, 120, "lacrimal nerve", { f: "#F6C445", s: 10 }) + lead(100, 118, 232, 96, "#F6C445") + FT(14, 160, "VI on LR", { f: "#F6C445", s: 10 }) + lead(70, 160, 228, 198, "#F6C445") +
      FT(500, 184, "nasociliary", { f: "#F6C445", s: 10 }) + lead(498, 182, 342, 182, "#F6C445") + FT(500, 250, "III, inferior", { f: "#F6C445", s: 10 }) + FT(500, 262, "division", { f: "#F6C445", s: 10 }) + lead(498, 254, 318, 270, "#F6C445") +
      FT(500, 290, "ophthalmic artery", { f: "#D8402F", s: 10 }) + lead(498, 286, 346, 194, "#D8402F") + FT(14, 326, "inferior ophthalmic", { f: "#3564CC", s: 10 }) + FT(14, 338, "vein", { f: "#3564CC", s: 10 }) + lead(80, 330, 220, 320, "#3564CC") +
      
      (anat ? "" : FT(14, 236, retro ? "needle tip:" : "needle tip:", { f: "#FFC61A" }) + FT(14, 249, retro ? "intraconal" : "extraconal,", { f: "#FFC61A" }) + FT(14, 262, retro ? "inferotemporal" : "inferotemporal", { f: "#FFC61A" }) + lead(104, 252, ctip[0] - 8, ctip[1], "#FFC61A")) +
      FT(560, 362, "orbital floor", { a: "middle" }) + FT(540, 100, "orbital roof") + "</g></g>";
    /* front view: right eye, 8 px = 1 mm; lower rim divided in thirds */
    var X = 270, front = '<g data-view="front" data-vl="Front"><g transform="translate(40 12) scale(0.86)">' +
      '<path d="M120 40H520V380H120Z" fill="#C99A86" opacity=".9"/>' +
      '<g data-k="roof"><path d="M166 160C164 100 186 66 240 58C300 50 380 52 440 62C470 70 478 110 478 160" stroke="#EFE6CF" stroke-width="7" fill="none" opacity=".85"/></g>' +
      '<g data-k="floor"><path d="M478 160C480 250 470 320 440 338C380 350 260 350 200 340C172 330 164 260 166 160" stroke="#EFE6CF" stroke-width="7" fill="none" opacity=".85"/></g>' +
      '<g data-k="globe"><path d="M192 204C232 156 300 148 370 152C410 156 436 176 446 200C420 236 370 250 316 250C260 250 218 238 192 204Z" fill="#EDEAE2"/><circle cx="316" cy="200" r="47" fill="#5B6E8C"/><circle cx="316" cy="200" r="15" fill="#0B1020"/></g>' +
      '<g data-k="oou"><path d="M186 204C226 146 300 136 372 142C414 146 440 170 452 200C436 168 410 156 370 152C300 148 232 156 192 204Z" fill="#C99A86"/><path d="M196 186C240 136 340 124 430 158" stroke="#8E3B46" stroke-width="5" fill="none" opacity=".55"/></g>' +
      '<g data-k="ooi"><path d="M186 204C222 246 270 258 316 258C372 258 430 240 452 200C436 236 370 250 316 250C260 250 218 238 192 204Z" fill="#C99A86"/><path d="M200 238C250 276 380 278 432 234" stroke="#8E3B46" stroke-width="5" fill="none" opacity=".55"/></g>' +
      '<path d="M432 194C440 190 448 196 446 206C440 210 432 208 430 202Z" fill="#E59AA0"/>' +
      '<path d="M' + X + ' 354V326M374 354V326" stroke="#0B1020" stroke-width="2.4"/>' +
      '<path d="M' + (X - 9) + ' 312L' + (X + 9) + ' 330M' + (X + 9) + ' 312L' + (X - 9) + ' 330" stroke="#FFC61A" stroke-width="3"/>' +
      '<g font-family="monospace" font-size="11" fill="#C9D2E3">' +
      FT(212, 372, "outer third", { a: "middle", f: "#0B1020" }) + FT(322, 372, "middle third", { a: "middle", f: "#0B1020" }) + FT(432, 372, "inner third", { a: "middle", f: "#0B1020" }) +
      FT(526, 300, "entry: lower lid,", { f: "#FFC61A", s: 10 }) + FT(526, 312, "just above the rim,", { f: "#FFC61A", s: 10 }) + FT(526, 324, "at the junction of", { f: "#FFC61A", s: 10 }) + FT(526, 336, "the middle and", { f: "#FFC61A", s: 10 }) + FT(526, 348, "outer thirds", { f: "#FFC61A", s: 10 }) + lead(524, 318, X + 12, 321, "#FFC61A") +
      FT(530, 200, "medial canthus", { f: "#C9D2E3" }) + lead(528, 198, 450, 201) + FT(110, 204, "lateral", { a: "end" }) + FT(110, 217, "canthus", { a: "end" }) + lead(112, 206, 186, 204) +
      FT(530, 110, "superior", { f: "#C9D2E3" }) + FT(530, 123, "orbital rim") + FT(530, 250, "inferior") + FT(530, 263, "orbital rim") + lead(528, 256, 470, 300) +
      FT(316, 120, "the needle passes back, parallel to the floor,", { a: "middle", f: "#0B1020" }) + FT(316, 133, retro ? "then into the cone behind the globe" : "outside the cone", { a: "middle", f: "#0B1020" }) +
      '<path d="M540 40H620" stroke="#C9D2E3" stroke-width="2"/>' + FT(626, 44, "1 cm") + "</g></g>" +
      '<g font-family="monospace" font-size="11" fill="#C9D2E3">' + FT(12, 20, "Right eye from the front, looking straight ahead", { f: "#fff", s: 12 }) + FT(12, 36, "lateral (temporal) to the left, medial (nasal) to the right") + "</g></g>";
    return {
      svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (retro ? "Retrobulbar" : "Peribulbar") + ' block: a section of the orbit with the needle, a coronal section of the muscle cone and a front view of the entry point"><rect width="640" height="400" fill="#0B1020"/>' + sec + cor + front + "</svg>",
      cap: (retro ? "Retrobulbar" : "Peribulbar") + " block. Section: the right orbit through the inferotemporal quadrant, front to the right, superior at the top; the needle (25 mm) " + (retro ? "ends inside the muscle cone just behind the globe" : "ends outside the cone, past the equator") + "" + (retro ? "; the dashed red line runs on to 31 mm, the limit for needles placed behind the rim." : ".") + " Coronal: behind the globe, seen from the front, lateral to the left; the trochlear nerve (IV) runs outside the cone. Front: the right eye, lateral to the left; the lower rim is divided in thirds. Globe 23 to 24 mm, optic nerve 4 mm across, drawn 25 mm from globe to canal (measured 23 to 33 mm, mean 27), rim 36 by 39 mm, rim to apex 46 mm; the rest is illustrative. Original illustration, not to scale."
    };
  }

  R.peribulbar = {
    title: "Peribulbar block: single inferotemporal injection through the lower lid, extraconal",
    scanTitle: "Schematic sagittal section through the orbit (not an ultrasound image)",
    mm: 0.1, entry: [470, 47], target: [414, 236], ori: ["Superior", "Inferior"], no3d: 1,
    alts: ALTS, altLabel: "Technique", sv: SV, svFig: FIG("peri"), coverVol: 6,
    fascia: FAS,
    shapes: shapes(),
    groove: EXTRA,
    zones: {
      air: ["In front of the eyelid", "The needle has not entered yet."],
      subcut: ["Skin of the eyelid", "The needle is in the skin."],
      tri: ["Eyelid, in front of the orbital septum", "Skin and orbicularis oculi. Fluid here stays in the lid."],
      groove: ["Extraconal space, behind the orbital septum", "The target of a peribulbar block: the fat outside the cone of the eye muscles, behind the equator, near the floor."],
      deep: ["Inside the muscle cone, or deep in the orbit", "Too far in for a peribulbar block. The optic nerve and its vessels lie in the cone behind the globe."]
    },
    targetNote: "This is the target: in the extraconal fat just behind the equator, between the globe and the orbital floor.",
    la: { "in": [414, 236, 44, 60] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS, pressNote: PRESS,
    noStim: 1, stimNote: STIM, dopNote: DOP,
    avoidNote: AVOID,
    wrongNote: "This is not the target. Withdraw.",
    inj: {
      skin: "A skin wheal in the lid only.",
      tri: TRI, triZ: ["ooi", "oou"],
      z: {},
      deep: "Inside the muscle cone, deep in the orbit: this is a retrobulbar position, beside the optic nerve and its vessels. Withdraw into the extraconal space behind the equator.",
      far: [90, "In the extraconal space, but away from the usual position. Bring the tip back towards the orbital floor, just behind the equator."],
      good: { "in": "The fluid spreads through the extraconal fat behind the equator, between the globe and the orbital floor." },
      tail: "On ultrasound, peribulbar fluid lay in the extraconal fat and was seen inside the cone 10 minutes later.",
      refuse: REFUSE
    },
    cover: COVER("peri"),
    steps: [
      { to: 10, say: "The eye looks straight ahead. The needle goes through the skin of the lower lid at the junction of the middle and outer thirds of the orbital rim.", hold: 3800 },
      { to: "pre+3", fas: "pre", hold: 2800 },
      { to: "L", say: "The needle runs back parallel to the orbital floor, outside the cone, to just past the equator. Use a short needle: 25 mm is the commonest, and the joint UK guidance advises no longer than 25 mm.", hold: 4800 },
      { say: "Aspirate, then inject slowly: 6 to 10 mL in total, watching the eye and the lids.", inject: 1, vol: 8, hold: 4600 },
      { say: "On ultrasound the fluid lay outside the cone at first and inside it 10 minutes later: there is no watertight wall between the two spaces.", hold: 5200 },
      { say: "Now try it yourself: switch Technique above the picture to see the retrobulbar block, or push on towards the optic nerve to see why short needles are used.", hold: 3800 }
    ]
  };

  R.retrobulbar = {
    title: "Retrobulbar block: inferotemporal needle into the muscle cone behind the globe",
    scanTitle: "Schematic sagittal section through the orbit (not an ultrasound image)",
    mm: 0.1, entry: [470, 47], target: [388, 278], ori: ["Superior", "Inferior"], no3d: 1,
    alts: ALTS, altLabel: "Technique", sv: SV, svFig: FIG("retro"), coverVol: 3,
    fascia: FAS,
    shapes: shapes(),
    groove: INTRA,
    zones: {
      air: ["In front of the eyelid", "The needle has not entered yet."],
      subcut: ["Skin of the eyelid", "The needle is in the skin."],
      tri: ["Eyelid, in front of the orbital septum", "Skin and orbicularis oculi. Fluid here stays in the lid."],
      groove: ["Intraconal space, behind the globe", "The target of a retrobulbar block: the fat inside the cone of the eye muscles. The optic nerve, its sheath and the branches of the ophthalmic artery lie here."],
      deep: ["Outside the muscle cone", "Extraconal fat: a peribulbar position. There is no complete membrane between this space and the cone."]
    },
    targetNote: "This is the target: inside the cone, just behind the globe, well short of the optic nerve.",
    la: { "in": [384, 284, 30, 36] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS, pressNote: PRESS,
    noStim: 1, stimNote: STIM, dopNote: DOP,
    avoidNote: AVOID,
    wrongNote: "This is not the target. Withdraw.",
    inj: {
      skin: "A skin wheal in the lid only.",
      tri: TRI, triZ: ["ooi", "oou"],
      z: {},
      deep: "Outside the muscle cone: a peribulbar position. It may still work, because the two spaces communicate." + c(2) + " A retrobulbar block places the tip inside the cone, behind the globe.",
      far: [80, "Inside the cone but deeper than needed, towards the apex. Place needles less than 31 mm behind the rim: a 38 mm needle could reach the optic nerve in more than 11% of people." + c(10) + " Withdraw."],
      good: { "in": "The fluid fills the fat inside the cone behind the globe, around the short ciliary nerves." },
      tail: "On ultrasound, retrobulbar fluid lay in the intraconal fat.",
      refuse: REFUSE
    },
    cover: COVER("retro"),
    steps: [
      { to: 10, say: "The eye looks straight ahead. In this position the optic nerve is less exposed than with the eye turned up and in, Atkinson's position, which MRI showed to be hazardous.", hold: 4400 },
      { to: "pre+3", fas: "pre", hold: 2800 },
      { to: "L", say: "The needle is taken on into the muscle cone, behind the globe: with a 25 mm needle the tip is no more than 25 mm from the skin. The shaft runs close to the globe: on ultrasound the tip lay 0.2 to 3.3 mm behind it, and the shaft indented the globe in 14 of 25.", hold: 5600 },
      { say: "Aspirate, then inject slowly: 3 to 5 mL.", inject: 1, vol: 4, hold: 4400 },
      { say: "The fluid lies in the fat inside the cone. The eye is usually still; the lids may need a separate facial nerve block. Keep the needle short: no longer than 25 mm, and less than 31 mm behind the rim.", hold: 5200 },
      { say: "Now try it yourself: push deeper towards the optic nerve and its vessels, or switch Technique to compare the peribulbar block.", hold: 3600 }
    ]
  };
})();
