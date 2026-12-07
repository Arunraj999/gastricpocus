/* NORA² block player: sub-Tenon's block (id "subtenon"). HN-10.
   DRAFT awaiting clinical sign-off (6 December 2026). Original schematic of the orbit, NOT an ultrasound image.
   Sub-Tenon's block is not an ultrasound-guided block: the left screen is a labelled section, and the page says so.
   Reworked 6 December 2026 (eye-blocks scoping review, docs/nora2-ai/reviews/eye-blocks-scoping-review.md).

   What the picture is: a section through the globe along the path of the cannula in the inferonasal quadrant,
   turned so that the cannula comes in from the top. Top right = the open conjunctival sac with the limbus just below it;
   the section then runs back over the lower (inferior) surface of the globe; bottom left = the back of the globe and the
   optic nerve. The section is turned about 22 degrees so that the opening and the limbus fit in the frame: the optic
   nerve therefore runs down and to the left. The turn is a drawing choice; it is not the direction of gaze.

   Scale: mm = 0.075 mm per px, so the frame is 48 mm wide and 26.5 mm deep.
   - Globe radius 153 px = 11.5 mm. The cornea is drawn with the limbus 5.9 mm from the visual axis (white-to-white
     corneal diameter 11.75 mm, Fu 2015, ref 39); axial lengths of 21.5 to 27.0 mm were measured in 30 patients
     (Kumar 2003, ref 7) and the mean was 23.45 mm in 2785 adults (Pan 2011, ref 40).
   - The opening (where the line of the cannula crosses the conjunctiva) is 5.5 mm behind the limbus, measured along the
     sclera: "around 5 to 6 mm posterior to the limbus" (Chua 2021, ref 33). Roman 1997 (ref 4) made it 10 mm behind.
   - The cannula tip lies 2.4 mm (12 degrees of arc) behind the equator: the cannula is placed behind the equator (ref 33).
   - Optic nerve drawn 4.2 mm across with its sheath (3.99 mm just behind the globe on MRI, Karim 2004, ref 41).
   - The sub-Tenon's space is drawn opened (1.5 mm at the opening, 2 mm at the back). It is a potential space (ref 9).
   - The position of the conjunctival fornix (9.6 mm behind the limbus) is illustrative, not measured.
   - The engine depth is measured from the top edge, not along the cannula. No depth is taken from the 3D model.

   Fascia mapping (engine constraint): the engine calls an injection "good" only below `pre` and inside `groove`, and every
   fascia must be a single-valued line y(x). Tenon's capsule wraps the globe, so it is split:
   - `inv` = conjunctiva, from the limbus to the fornix, where it turns up out of the picture (above the top edge);
   - `pre` = Tenon's capsule from the limbus to the fornix, where the cannula passes through it; behind the fornix it is
     joined to the conjunctiva and runs above the top edge, so that everything below the picture top counts as beneath it;
   - `ten` = Tenon's capsule behind the fornix, back to the sheath of the optic nerve (an extra fascia line: it resists,
     pops and walls the fluid). Its last 4 px (inside the optic nerve band) are not single-valued; that strip is unreachable
     without passing through the globe.
   The optic nerve is a `path` nerve (a band); the engine paints a path nerve on the anatomy view only as the circle cx/cy/r,
   so a second shape `onb` (t muscle, organ-painted, same outline, never returned by the hit test because nerves are tested
   first) paints the rest of the band. The engine needle is straight. A real sub-Tenon's cannula is curved and follows the
   globe; the straight track here is the chord from the opening to the tip, and the page says so. The right-hand drawing
   (svFig) shows the curved cannula. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on sub-tenon.html */
  var REFS = { press: 28, dog: 29, last: 30, cons: 10, where: 6 };
  /* others used below: 3 Guise 2003, 4 Roman 1997, 5 Ripart 1998, 6 Winder 1999, 7 Kumar 2003, 9 Palte 2015,
     10 Kumar 2011, 27 Pushker 2001, 33 Chua 2021, 36 Izci 2006, 39 Fu 2015, 40 Pan 2011, 41 Karim 2004 */

  /* ---- geometry: angles p measured on the globe from the inferior equator, positive towards the back (p = 90 is the
     posterior pole, p = -90 the corneal apex). The section is turned ROT degrees. ---- */
  var RS = 153, ROT = 22, G = [505.6, 257], DEG = 180 / Math.PI;
  var PL = -59.1, PO = PL + 5.5 / 11.5 * DEG, PF = -12, PT = 12, PE = 82;        /* limbus, opening, fornix, tip, end of Tenon's */
  var sm = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  var w = function (p) { return p <= PO ? 20 * sm((p - PL) / (PO - PL)) : 20 + 7 * Math.min(1, (p - PO) / (90 - PO)); };   /* sub-Tenon's space, px */
  var wc = function (p) { return w(p) + 10 * sm((p - PL) / (PO - PL)); };                                                   /* conjunctiva above it */
  var rt = function (p) { return RS + w(p); }, rc = function (p) { return RS + wc(p); };
  var P = function (p, r) { var a = (p + ROT) / DEG; return [G[0] - r * Math.sin(a), G[1] - r * Math.cos(a)]; };
  var f = function (v) { return Math.round(v * 10) / 10; };
  var arc = function (a0, a1, rf, step) { var o = [], s = a0 < a1 ? step : -step, p; for (p = a0; s > 0 ? p <= a1 + 1e-9 : p >= a1 - 1e-9; p += s) o.push(P(p, rf(p))); if (Math.abs(p - s - a1) > 1e-6) o.push(P(a1, rf(a1))); return o; };
  var line = function (a, first) { return a.map(function (q, i) { return (i || !first ? "L" : "M") + f(q[0]) + " " + f(q[1]); }).join(""); };
  var cf = P(PF, rc(PF));                                                    /* the fornix: the conjunctiva leaves the globe */
  var RISE = "C" + f(cf[0] - 1.5) + " " + f(cf[1] - 8) + " " + f(cf[0] - 3) + " 34 " + f(cf[0] - 4) + " 30H0";
  var CONJ = line(arc(PL, PF, rc, 1.2), 1) + RISE;
  var PRE = line(arc(PL, PF, rt, 1.2), 1) + "L" + f(cf[0]) + " " + f(cf[1]) + RISE;
  var TEN = line(arc(PF, PE, rt, 2), 1);
  var GROOVE = line(arc(PL + 1, PE, rt, 2), 1) + line(arc(PE, PL + 1, function () { return RS - 3; }, 2), 0) + "Z";
  /* globe: sclera (radius RS) and cornea (radius 7.8 mm = 104 px, centre 63 px in front of the globe centre) */
  var L1 = P(PL, RS), L2 = P(-180 - PL, RS);
  var GLOBE = "M" + f(L1[0]) + " " + f(L1[1]) + "A" + RS + " " + RS + " 0 1 0 " + f(L2[0]) + " " + f(L2[1]) + "A104 104 0 0 0 " + f(L1[0]) + " " + f(L1[1]) + "Z";
  var SCLERA = "M" + f(L1[0]) + " " + f(L1[1]) + "A" + RS + " " + RS + " 0 1 0 " + f(L2[0]) + " " + f(L2[1]);
  /* optic nerve: a band 2 x 28 px wide along the axis through the posterior pole */
  var U = [-Math.sin((90 + ROT) / DEG), -Math.cos((90 + ROT) / DEG)], V = [-U[1], U[0]], H = 28;
  var ax = function (r, s) { return [G[0] + U[0] * r + V[0] * s, G[1] + U[1] * r + V[1] * s]; };
  var ONP = [ax(RS - 2, -H), ax(RS + 320, -H), ax(RS + 320, H), ax(RS - 2, H)].map(function (q, i) { return (i ? "L" : "M") + f(q[0]) + " " + f(q[1]); }).join("") + "Z";
  var ONC = ax(RS + H, 0);
  var mid = function (p) { return P(p, RS + w(p) / 2); }, s1 = mid(68), s2 = mid(75), TG = P(PT, RS + 12), CV = P(-40, (rt(-40) + rc(-40)) / 2);

  var SENS = function (who, palsy, noMus) { var o = { cap: "No motor response: a sensory nerve", who: who, view: { body: "face" }, mus: [], palsy: palsy }; if (noMus) o.noMus = noMus; return o; };
  var ON_X = "Leaves the back of the globe in its sheath, about 4 mm across." + c(41) + " Tenon's capsule fuses with its sheath, so the sub-Tenon's space leads back to it. In cadavers a metal cannula 22 to 26 mm long reached it when pushed fully along the sclera in this quadrant. Two possible cases of brainstem anaesthesia after sub-Tenon's block have been reported.";
  function shapes() {
    return [
      { id: "onb", t: "muscle", n: "Optic nerve and its sheath", l: "", k: "path", d: ONP, organ: ["#EEDFA6", "#A8872B"], lx: 0, ly: 0, avoid: 1,
        x: ON_X, c: 10, feel: ["Optic nerve sheath: stop", 0.5, "hard"],
        hit: ["The tip is at the optic nerve", "Stop and withdraw. Do not inject: fluid inside the sheath can spread back to the brainstem."] },
      { id: "globe", t: "bone", n: "Globe (sclera)", l: "GLOBE", k: "path", d: GLOBE, cortex: SCLERA, lx: 500, ly: 250, rec: "strong", avoid: 1,
        x: "The sclera, the tough outer coat of the eye. The cannula slides along it and never into it. A metal sub-Tenon's cannula has entered the globe through the sclera in three reported cases.", c: 10,
        feel: ["Sclera: firm, do not push", 0.8, "hard"],
        hit: ["The tip is pressing into the globe", "Stop. Do not push against the sclera: in reported cases a metal cannula entered the globe through the sclera. Withdraw a little and keep the cannula flat against the globe."] },
      { id: "on", t: "nerve", n: "Optic nerve and its sheath", l: "OPTIC NERVE", k: "path", d: ONP, cx: f(ONC[0]), cy: f(ONC[1]), r: H, lx: 214, ly: 372, avoid: 1, wrong: 1, rec: "strong",
        m: "the retina: sight", s: "No twitch: the optic nerve carries sight",
        x: ON_X, c: 10,
        r3: { cap: "No motor response: the nerve of sight", who: "Optic nerve (cranial nerve II) → the retina", view: { body: "face" }, mus: [], palsy: "Loss of sight in that eye. Fluid inside its sheath can spread back to the brainstem: brainstem anaesthesia.", noMus: "No muscle: the optic nerve carries sight." } },
      { id: "scn", t: "nerve", n: "Short ciliary nerves", l: "SCN", k: "duo", a: [f(s1[0]), f(s1[1]), 4], b: [f(s2[0]), f(s2[1]), 4], cx: f(s1[0]), cy: f(s1[1]), r: 4, lx: f(s1[0]) + 40, ly: f(s1[1]) + 2, target: 1, rec: "strong",
        m: "the globe", s: "No twitch",
        x: "Six to ten short ciliary nerves run forward from the ciliary ganglion, above and below the optic nerve, and pierce the sclera around it." + c(36) + " Fluid in the sub-Tenon's space tracks back to them.", c: 9,
        r3: SENS("Short ciliary nerves → the globe", "These are the nerves the fluid should surround. Do not push the cannula into them: withdraw a little before injecting.", "No skeletal muscle: these nerves go to the globe.") },
      { id: "cv", t: "vein", n: "Conjunctival vessels", l: "", k: "circle", cx: f(CV[0]), cy: f(CV[1]), r: 3, lx: f(CV[0]), ly: f(CV[1]) + 16, avoid: 1, rec: "weak",
        x: "Small vessels under the conjunctiva and on Tenon's capsule. Tearing them during the dissection is the usual cause of the subconjunctival haemorrhage seen after this block.", c: 10 }
    ];
  }

  /* ---------- right-hand panel drawing (svFig). Original; 9 px = 1 mm in the section; proportions illustrative except
     where stated in the caption. Shape ids for data-k: globe, on, scn, cv. ---------- */
  var T = function (x, y, t, o) { o = o || {}; return '<text x="' + f(x) + '" y="' + f(y) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.f ? ' fill="' + o.f + '"' : "") + (o.s ? ' font-size="' + o.s + '"' : "") + (o.w ? ' font-weight="700"' : "") + ">" + t + "</text>"; };
  var pt = function (q) { return f(q[0]) + " " + f(q[1]); };
  var FIG = (function () {
    var K = 9, C = [470, 186], RG = 11.5 * K, GZ = -15;                    /* globe centre, radius; gaze 15 degrees up */
    var pol = function (a, r) { a = a / DEG; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; };   /* screen angle: 0 = front, 90 = down */
    var arcP = function (a0, a1, r, n) { var o = [], i; for (i = 0; i <= n; i++) o.push(pol(a0 + (a1 - a0) * i / n, typeof r === "function" ? r(a0 + (a1 - a0) * i / n) : r)); return o; };
    var poly = function (a, first) { return a.map(function (q, i) { return (i || !first ? "L" : "M") + pt(q); }).join(""); };
    var LS = pol(GZ - 30.9, RG), LI = pol(GZ + 30.9, RG);                   /* superior and inferior limbus */
    var globe = "M" + pt(LS) + "A70.2 70.2 0 0 1 " + pt(LI) + "A" + RG + " " + RG + " 0 1 1 " + pt(LS) + "Z";
    var aO = GZ + 30.9 + 27.4, aT = GZ + 102, aFi = GZ + 85, aFs = GZ - 90 - 8;   /* opening 5.5 mm behind the limbus; tip 12 deg behind the equator; fornices (illustrative) */
    var tenR = function (a) { var d = Math.min(a - (GZ + 30.9), (GZ + 329.1) - a); return RG + 9 * sm((d - 6) / 18); };
    var ten1 = poly(arcP(GZ + 36, 158, tenR, 40), 1), ten2 = poly(arcP(174, GZ + 324, tenR, 40), 1);
    var MU = [566, 126], ML = [604, 300];                                    /* lid margins: upper resting on the cornea, lower retracted */
    var FI = pol(aFi, tenR(aFi) + 4), FS = pol(aFs, tenR(aFs) + 4);
    var conjI = poly(arcP(GZ + 30.9, aFi, function (a) { return tenR(a) + 4; }, 24), 1) + "C" + pt([FI[0] + 26, FI[1] + 10]) + " " + pt([ML[0] - 30, ML[1] - 6]) + " " + pt(ML);
    var conjS = poly(arcP(GZ + 329.1, 360 + aFs, function (a) { return tenR(a) + 4; }, 16), 1) + "C" + pt([FS[0] + 30, FS[1] - 6]) + " " + pt([MU[0] + 6, MU[1] - 40]) + " " + pt(MU);
    var lidU = "M" + pt(MU) + "C" + pt([MU[0] + 6, MU[1] - 40]) + " " + pt([FS[0] + 30, FS[1] - 6]) + " " + pt(FS) + "L546 30C586 34 610 70 604 104C600 116 590 124 " + pt(MU) + "Z";
    var lidL = "M" + pt(ML) + "C" + pt([ML[0] - 30, ML[1] - 6]) + " " + pt([FI[0] + 26, FI[1] + 10]) + " " + pt(FI) + "L548 336C566 344 590 344 604 332C614 322 614 306 " + pt(ML) + "Z";
    var O = pol(aO, tenR(aO) + 4), TIP = pol(aT, RG + 4.5);
    var cann = "M640 284C614 280 590 274 " + pt(O) + poly(arcP(aO + 2, aT, RG + 4.5, 20), 0);
    var crescent = function (a0, a1, r0, r1) { return poly(arcP(a0, a1, r1, 30), 1) + poly(arcP(a1, a0, r0, 30), 0) + "Z"; };
    var PP = pol(GZ + 180, RG);                                              /* posterior pole */
    var ON = "M" + pt(PP) + "C330 222 300 198 262 194C222 190 186 192 150 192";
    var GA = [262, 156], scnA = "M" + pt(GA) + "C300 170 300 258 " + pt(pol(GZ + 168, RG)), scnB = "M" + pt(GA) + "C300 160 330 172 " + pt(pol(GZ + 192, RG));   /* the ganglion lies lateral to the nerve (Izci 2006): in this plane it projects on the upper (superotemporal) side */
    var lead = function (x1, y1, x2, y2, col) { return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="' + (col || "#C9D2E3") + '" stroke-width="1" opacity=".75"/>'; };
    var section = '<g data-view="section" data-vl="Section">' +
      /* orbit: roof and floor converge on the apex and the optic canal (rim to apex 46 mm, Acar 2019; walls drawn straight) */
      '<path d="M556 20C540 22 530 26 518 30C430 56 290 120 150 172" stroke="#EFE6CF" stroke-width="5" fill="none"/>' +
      '<path d="M574 348C560 346 548 342 536 338C440 306 290 250 150 212" stroke="#EFE6CF" stroke-width="5" fill="none"/>' +
      '<path d="M556 20c10 2 14 10 10 18M574 348c10-2 14-10 10-18" stroke="#EFE6CF" stroke-width="5" fill="none"/>' +
      '<path d="M150 172L92 176M150 212L92 208" stroke="#EFE6CF" stroke-width="3" opacity=".7"/>' +
      /* lids with orbicularis oculi */
      '<path d="' + lidU + '" fill="#C99A86"/><path d="M566 44C590 56 598 84 592 106" stroke="#8E3B46" stroke-width="7" fill="none"/>' +
      '<path d="' + lidL + '" fill="#C99A86"/><path d="M560 334C580 340 598 334 606 322" stroke="#8E3B46" stroke-width="6" fill="none"/>' +
      /* spread: fluid under Tenon's capsule from the tip round the back of the globe, and the T sign along the nerve */
      '<path class="spread" d="' + crescent(aT - 30, 160, RG + 1.5, RG + 8) + crescent(172, GZ + 245, RG + 1.5, RG + 8) + '" fill="#1FC8B4"/>' +
      '<path class="spread" d="M' + pt(pol(158, RG + 6)) + 'C346 236 328 240 314 236M' + pt(pol(176, RG + 6)) + 'C346 190 330 182 316 180" stroke="#1FC8B4" stroke-width="6" fill="none"/>' +
      /* optic nerve with its sheath, the ciliary ganglion and the short ciliary nerves above and below the nerve (Izci 2006) */
      '<g data-k="scn"><path d="' + scnA + '" stroke="#F6C445" stroke-width="1.8" fill="none"/></g>' +
      '<g data-k="on"><path d="' + ON + '" stroke="#E8E2D0" stroke-width="40" fill="none" opacity=".55"/><path d="' + ON + '" stroke="#F6C445" stroke-width="34" fill="none"/></g>' +
      '<g data-k="scn"><path d="' + scnB + '" stroke="#F6C445" stroke-width="1.8" fill="none"/><ellipse cx="' + GA[0] + '" cy="' + GA[1] + '" rx="11" ry="7" fill="#F6C445" stroke="#8A6A10"/></g>' +
      /* globe */
      '<g data-k="globe"><path d="' + globe + '" fill="#E8E2D0" stroke="#FFFFFF" stroke-width="2"/>' +
      '<ellipse cx="' + f(pol(GZ, 63)[0]) + '" cy="' + f(pol(GZ, 63)[1]) + '" rx="16" ry="38" transform="rotate(' + GZ + ' ' + pt(pol(GZ, 63)) + ')" fill="#B9C7DA" opacity=".6"/>' +
      '<path d="M' + pt(pol(GZ - 30, RG - 2)) + 'L' + pt(pol(GZ - 24, 80)) + 'M' + pt(pol(GZ + 30, RG - 2)) + 'L' + pt(pol(GZ + 24, 80)) + '" stroke="#5B6E8C" stroke-width="5"/></g>' +
      /* Tenon's capsule and conjunctiva */
      '<path d="' + ten1 + ten2 + '" stroke="#7FE3D4" stroke-width="2" stroke-dasharray="6 3" fill="none"/>' +
      '<path d="' + conjI + conjS + '" stroke="#F2A7A0" stroke-width="1.6" fill="none"/>' +
      '<g data-k="cv"><path d="M' + pt(pol(aO - 5, RG + 15)) + 'q4 -3 8 0t8 0M' + pt(pol(aO + 4, RG + 16)) + 'q3 3 7 1" stroke="#D8402F" stroke-width="1.6" fill="none"/></g>' +
      /* cannula */
      '<path d="' + cann + '" stroke="#0B1020" stroke-width="6" fill="none" stroke-linecap="round"/><path d="' + cann + '" stroke="#C9D2E3" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="' + f(TIP[0]) + '" cy="' + f(TIP[1]) + '" r="3" fill="#FFC61A"/><circle cx="' + f(O[0]) + '" cy="' + f(O[1]) + '" r="5" fill="none" stroke="#FFC61A" stroke-width="1.5"/>' +
      '<g font-family="monospace" font-size="11" fill="#C9D2E3">' +
      T(12, 20, "Section along the cannula, right eye looking up and out", { f: "#fff", s: 12 }) + T(12, 36, "front of the eye to the right, superior at the top") +
      T(456, 214, "globe", { f: "#0B1020" }) + T(f(pol(GZ, 63)[0]), f(pol(GZ, 63)[1]) + 4, "lens", { f: "#0B1020", s: 10, a: "middle" }) + T(630, 166, "cornea", { a: "end" }) +
      T(630, 20, "upper lid", { a: "end" }) + T(630, 360, "lower lid, retracted", { a: "end" }) +
      T(420, 30, "conjunctiva", { f: "#F2A7A0" }) + lead(462, 34, f(pol(-100, RG + 17)[0]), f(pol(-100, RG + 17)[1]), "#F2A7A0") +
      T(300, 352, "Tenon's capsule", { f: "#7FE3D4" }) + lead(360, 342, f(pol(130, RG + 9)[0]), f(pol(130, RG + 9)[1]), "#7FE3D4") +
      T(630, 378, "blunt curved cannula through an", { f: "#FFC61A", a: "end" }) + T(630, 391, "opening 5-6 mm behind the limbus", { f: "#FFC61A", a: "end" }) + lead(548, 368, f(O[0]), f(O[1]) + 5, "#FFC61A") +
      T(236, 197, "optic nerve", { f: "#0B1020", w: 1 }) + T(14, 140, "ciliary ganglion", { f: "#F6C445" }) + lead(124, 140, GA[0] - 12, GA[1] - 2, "#F6C445") +
      T(150, 326, "short ciliary nerves", { f: "#F6C445" }) + lead(284, 316, 338, 239, "#F6C445") +
      T(330, 62, "orbital roof") + T(440, 340, "orbital floor") + T(14, 196, "optic canal") +
      '<g class="spread">' + T(150, 104, "fluid under Tenon's", { f: "#1FC8B4" }) + T(150, 117, "T sign at the nerve", { f: "#1FC8B4" }) + lead(280, 112, f(pol(196, RG + 6)[0]), f(pol(196, RG + 6)[1]), "#1FC8B4") + '</g>' +
      '<path d="M14 250H104" stroke="#C9D2E3" stroke-width="2"/>' + T(110, 254, "1 cm") + "</g></g>";
    /* front view: right eye, 10 px = 1 mm; nasal to the right of the picture. Cornea 11.75 mm across (Fu 2015). */
    var E = [292, 166], RI = 58.75, d45 = Math.SQRT1_2, LIM = [E[0] + RI * d45, E[1] + RI * d45], OP = [LIM[0] + 55 * d45, LIM[1] + 55 * d45];
    var FIS = "M170 200C214 128 290 112 372 122C420 128 454 160 470 204C430 262 360 284 300 284C240 282 196 256 170 200Z";
    var LIDS = "M130 200C180 90 300 70 390 86C460 98 500 150 512 206C470 290 380 316 300 316C220 314 160 284 130 200Z" + FIS;
    var front = '<g data-view="front" data-vl="Front">' +
      '<g data-k="globe"><path d="' + FIS + '" fill="#EDEAE2"/>' +
      '<circle cx="' + E[0] + '" cy="' + E[1] + '" r="' + RI + '" fill="#5B6E8C"/><circle cx="' + E[0] + '" cy="' + E[1] + '" r="19" fill="#0B1020"/><circle cx="' + (E[0] - 12) + '" cy="' + (E[1] - 14) + '" r="6" fill="#fff" opacity=".5"/></g>' +
      '<path d="M456 194C466 190 474 198 472 208C466 214 458 212 454 206C452 200 452 196 456 194Z" fill="#E59AA0"/>' +
      '<path d="' + LIDS + '" fill="#C99A86" fill-rule="evenodd"/><path d="' + FIS + '" fill="none" stroke="#8E3B46" stroke-width="2"/>' +
      '<path d="M' + E[0] + ' 78V336M92 ' + E[1] + 'H512" stroke="#9FB0D0" stroke-width="1" stroke-dasharray="4 4" opacity=".8"/>' +
      '<path d="M' + pt(LIM) + 'L' + pt(OP) + '" stroke="#FFC61A" stroke-width="1.6" stroke-dasharray="3 3"/>' +
      '<g data-k="cv"><path d="M' + f(OP[0] - 22) + ' ' + f(OP[1] - 4) + 'q6 -4 12 0t12 2M' + f(OP[0] + 4) + ' ' + f(OP[1] + 12) + 'q5 -3 10 0" stroke="#D8402F" stroke-width="1.4" fill="none"/></g>' +
      '<path d="M' + f(OP[0] - 9) + ' ' + f(OP[1] + 9) + 'Q' + f(OP[0] + 2) + ' ' + f(OP[1] + 2) + ' ' + f(OP[0] + 9) + ' ' + f(OP[1] - 9) + '" stroke="#0B1020" stroke-width="3" fill="none"/>' +
      '<path d="M' + f(E[0] - 10) + ' ' + f(E[1] - 10) + 'L' + f(E[0] - 52) + ' ' + f(E[1] - 52) + '" stroke="#fff" stroke-width="2.4"/><path d="M' + f(E[0] - 52) + ' ' + f(E[1] - 52) + 'l2 12m-2 -12l12 2" stroke="#fff" stroke-width="2.4"/>' +
      '<g font-family="monospace" font-size="11" fill="#C9D2E3">' +
      T(12, 20, "Right eye from the front, looking up and out", { f: "#fff", s: 12 }) + T(12, 36, "temporal (lateral) to the left, nasal (medial) to the right") +
      T(150, 66, "gaze up and out", { f: "#fff" }) + T(E[0], 72, "12", { a: "middle" }) + T(E[0] - 8, 344, "6", { a: "end" }) + T(84, E[1] + 4, "9", { a: "end" }) + T(520, E[1] + 4, "3") +
      T(100, 110, "superotemporal", { a: "middle" }) + T(540, 104, "superonasal", { a: "middle" }) + T(96, 300, "inferotemporal", { a: "middle" }) + T(548, 300, "inferonasal", { a: "middle", f: "#FFC61A", w: 1 }) + T(548, 313, "quadrant", { a: "middle", f: "#FFC61A", w: 1 }) +
      T(300, 248, "limbus", { f: "#0B1020", a: "middle" }) + T(522, 200, "medial canthus") + T(522, 213, "and caruncle") + T(124, 204, "lateral canthus", { a: "end" }) +
      T(410, 362, "opening, 5-6 mm behind the limbus", { f: "#FFC61A", a: "middle" }) + lead(f(OP[0]), 350, f(OP[0]), f(OP[1] + 12), "#FFC61A") +
      T(628, 378, "the opening lies in the quadrant", { a: "end" }) + T(628, 391, "next to the medial canthus", { a: "end" }) +
      '<path d="M20 330H120" stroke="#C9D2E3" stroke-width="2"/>' + T(126, 334, "1 cm") + "</g></g>";
    return {
      svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sub-Tenon\'s block: a section along the cannula showing the globe, Tenon\'s capsule, the curved cannula and the fluid outlining the optic nerve, and a front view of the right eye with the opening in the inferonasal quadrant"><rect width="640" height="400" fill="#0B1020"/>' + section + front + "</svg>",
      cap: "Section: the right orbit cut along the line of the cannula, front of the eye to the right, superior at the top; the eye looks up and out. The blunt curved cannula passes through an opening 5 to 6 mm behind the limbus and follows the globe beneath Tenon's capsule to just behind the equator; the fluid outlines the optic nerve (T sign). The ciliary ganglion lies lateral to the optic nerve, out of this plane, and is projected onto it. Front: the right eye from the front, nasal side to the right. Globe 23 mm across, cornea 11.75 mm, optic nerve 4 mm across, drawn 25 mm from globe to canal (measured 23 to 33 mm, mean 27); the rest is illustrative. Original illustration, not to scale."
    };
  })();

  var COVER = {
    nerves: {}, /* the cornea and conjunctiva are not on the 3D skin; painting the V1 skin would wrongly suggest a numb forehead */
    skinTitle: "Sensation of the eye",
    dermL: [["Cornea", "Not skin. Anaesthetised: in 6000 blocks insertion was painless in 68.8% and the block acceptable to 98.8%; in 109 patients 97.3% had no pain during surgery", "yes"],
      ["Conjunctiva", "Not skin. Like the cornea it is supplied by the nasociliary branch of the ophthalmic division (V1)", "yes"],
      ["V1 skin", "Skin of the lids and forehead: not measured in the studies on this page. The 3D view tints the whole division pale only to show the nerve involved", "part"]],
    myoTitle: "Movement of the eye and lids (not in the 3D model)",
    myo: [["EOM", "Eye movements", "Extraocular muscles", "part"], ["VII", "Lid closure", "Orbicularis oculi", "part"], ["LPS", "Lid opening", "Levator palpebrae superioris", "part"]],
    myoNote: "Akinesia depends on the volume. With 1.5 to 2 mL analgesia is excellent but there is little or no akinesia; 3 to 5 mL or more may be needed for akinesia, at the cost of more chemosis. Muscles supplied by the oculomotor nerve may be blocked first, and the superior oblique is often the last to stop moving. Larger volumes also reach the lids. The extraocular muscles, levator palpebrae superioris and orbicularis oculi are not yet in the 3D model, so the 3D view shows no muscle.",
    osteoTitle: "Bone: none involved",
    osteo: [["No bone is involved in this block", "no"]],
    bones: {},
    view: { body: "face" }, peel: { c: [-70, -40, 1400], r: 1, rg: "neck" },
    spreadNote: "The eye will be numb and, with larger volumes, the eye muscles may be still while the block lasts.",
    stages: [["Eye · not on the 3D skin", "The block anaesthetises the cornea, conjunctiva and globe. These are not skin and are not drawn; the ophthalmic division (V1) is tinted pale only to mark the nerve involved."], null,
      ["Eye and lid muscles · not in the 3D model", "Akinesia of the globe and lids is variable and depends on the volume: little with 2 mL, more often with 3 to 5 mL. The extraocular muscles, levator palpebrae superioris and orbicularis oculi are not yet in the 3D model."], null,
      ["Bone · none", "No bone is involved in this block."]],
    level: ["Sub-Tenon's: around the globe", "The fluid lies between Tenon's capsule and the sclera and tracks back around the globe to the optic nerve, where the short ciliary nerves pierce the sclera.", 6],
    cites: { derm: [3, 4, 27], myo: [33, 4, 5], osteo: [] },
    note: "Draft awaiting clinical sign-off (6 December 2026). The head is shown skin only. The 3D skin map has whole divisions only: the ophthalmic division is tinted pale to mark the nerve involved. The cornea and conjunctiva are not skin and are not drawn. The eye and lid muscles are not yet in the 3D model."
  };
  var PRESS = "No injection pressure study was found for ophthalmic blocks. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No injection pressure study was found for ophthalmic blocks. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";

  R.subtenon = {
    title: "Sub-Tenon's block: blunt cannula through an opening in the inferonasal quadrant",
    scanTitle: "Schematic section of the globe along the cannula, turned so that the cannula comes in from the top (not an ultrasound image)",
    mm: 0.075, entry: [f(P(PO, rc(PO))[0] + (P(PO, rc(PO))[0] - TG[0]) * ((P(PO, rc(PO))[1] - 50) / (TG[1] - P(PO, rc(PO))[1]))), 50], target: [f(TG[0]), f(TG[1])], ori: ["Posterior (optic nerve)", "Anterior (limbus)"], no3d: 1,
    sv: { region: "Right eye and orbit", view: { body: "face" } }, svFig: FIG,
    fascia: [
      { id: "inv", n: "Conjunctiva", d: CONJ, res: 4, t: "The thin membrane over the white of the eye. It is opened with blunt scissors 5 to 6 mm behind the limbus before the cannula goes in; at the fornix it turns forward to line the lid." },
      { id: "pre", n: "Tenon's capsule", d: PRE, res: 4, t: "The fascial sheath around the globe. It fuses with the conjunctiva just behind the limbus and is opened with it; beneath it lies the sub-Tenon's space, on the sclera." },
      { id: "ten", n: "Tenon's capsule", d: TEN, res: 14, t: "Tenon's capsule behind the fornix. It invests the extraocular muscles and reaches back to the sheath of the optic nerve, with which it fuses. It holds the fluid against the globe." }
    ],
    shapes: shapes(),
    groove: GROOVE,
    zones: {
      air: ["In the open conjunctival sac", "The cannula has not yet entered the tissue."],
      subcut: ["On the surface of the eye", "The tip lies on the conjunctiva, in the conjunctival sac."],
      tri: ["Under the conjunctiva, outside Tenon's capsule", "The subconjunctival space. Fluid given here balloons the conjunctiva (chemosis) instead of reaching the back of the globe."],
      groove: ["Sub-Tenon's (episcleral) space", "Between Tenon's capsule and the sclera. It is a potential space, drawn opened here. The cannula slides back along the sclera in this plane."],
      deep: ["Outside Tenon's capsule, in the orbital fat", "The tip has left the sub-Tenon's space. Fluid here spreads in the orbital fat, as after a needle block, not around the globe."]
    },
    targetNote: "This is the target: in the sub-Tenon's space just behind the equator, with the cannula against the sclera.",
    la: { "in": [400, 150, 60, 34] },
    consensus: "No consensus list of structures to identify was found for this block. The structures marked are those named in the technique descriptions and complication reports referenced on this page.",
    recLab: { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth knowing", "also worth knowing"] },
    refs: REFS, pressNote: PRESS,
    noStim: 1, stimNote: "No nerve stimulator is used for this block. The cannula is placed under direct vision through the opening in the conjunctiva and Tenon's capsule.",
    avoidNote: "The globe itself: the cannula slides along the sclera and never into it. The optic nerve lies at the back of the globe, within reach of a long cannula. Small vessels at the opening bleed into the conjunctiva. The inferior rectus is the muscle most often affected after this block, so keep the opening and the cannula in the quadrant.",
    wrongNote: "This is not the target. Withdraw the cannula a little.",
    dopNote: "This picture is a schematic section, not an ultrasound scan, so colour Doppler only marks the vessels drawn. Ultrasound is not part of the sub-Tenon's technique.",
    inj: {
      skin: "The tip is still in the conjunctival sac: the fluid runs over the eye and is lost.",
      tri: "Under the conjunctiva but outside Tenon's capsule: the conjunctiva balloons (chemosis). Chemosis is more likely when Tenon's capsule is not opened properly or when a large volume is given." + c(10) + " Pass the cannula through Tenon's capsule onto the sclera.", triZ: [],
      z: {},
      deep: "Outside Tenon's capsule, in the orbital fat. The fluid spreads like a needle block and not around the globe. Withdraw and re-enter the sub-Tenon's space, keeping the cannula against the sclera.",
      medial: [350, "Too far back: the tip is heading for the optic nerve. In cadavers a metal cannula reached the optic nerve when advanced fully along the sclera in this quadrant." + c(10) + " Withdraw a few millimetres before injecting."],
      far: [75, "In the sub-Tenon's space, but away from the usual position: the cannula is placed just behind the equator." + c(33) + " Cannulae of three different lengths gave the same spread on ultrasound." + c(7) + " Slide the tip along the sclera to just behind the equator."],
      good: { "in": "The fluid opens the sub-Tenon's space and tracks back around the globe, between the sclera and Tenon's capsule, towards the optic nerve." },
      tail: "On ultrasound, fluid given this way tracked behind the globe and outlined the optic nerve: the T sign.",
      refuse: REFUSE
    },
    cover: COVER, coverVol: 3,
    steps: [
      { to: 8, say: "The patient looks up and out. The conjunctiva and Tenon's capsule have been opened with blunt-ended spring scissors in the inferonasal quadrant, 5 to 6 mm behind the limbus. The blunt curved cannula is brought to the opening.", hold: 4200 },
      { to: "inv+2", fas: "inv", hold: 2600 },
      { to: "pre+2", fas: "pre", hold: 2800 },
      { to: "L", say: "The cannula slides back along the sclera, under Tenon's capsule, to just behind the equator. A common cannula is metal, curved, blunt, 19 G and 25 mm long, and it follows the globe; this model draws the straight line from the opening to the tip.", hold: 5000 },
      { say: "Inject slowly. Most give 2 to 5 mL; 3 to 5 mL or more may be needed for akinesia.", inject: 1, vol: 4, hold: 4200 },
      { say: "The fluid tracks back around the globe and outlines the optic nerve: the T sign on ultrasound. Larger volumes also reach the lids and the sheaths of the rectus muscles, which is how akinesia comes about.", hold: 5600 },
      { say: "Now try it yourself: steer the cannula under the conjunctiva, out through Tenon's capsule, or too far back towards the optic nerve, and inject to compare.", hold: 3600 }
    ]
  };
})();
