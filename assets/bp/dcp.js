/* NORA² block player: deep cervical plexus block, three levels (ids "dcp_c2", "dcp_c3", "dcp" = C4).
   DRAFT awaiting clinical sign-off (6 December 2026). Original schematic, not an ultrasound image.

   Why three ids: the classic deep block is three injections at the transverse processes of C2, C3 and C4 (Kim 2018,
   ref 1; Merle 1999, ref 13). The ultrasound three-level technique gave 5 mL at each level, 1 to 2 mm from the
   transverse process beneath the prevertebral fascia (Turhan 2025, ref 8). A single injection at C4 is the common
   alternative (Opperer 2022, ref 2). The C4 id keeps the name "dcp" because the page embeds it.

   Scale: mm = 0.075 mm per px, so the image is 48 mm wide and 26.5 mm deep. Depth source: in 14 patients the uppermost nerve of the interscalene groove at
   C4 lay 1.5 +/- 0.3 cm under the skin, 1.5 +/- 0.2 cm lateral to the carotid artery and 0.6 +/- 0.2 cm from the
   transverse process (Roessel 2007, ref 22). The C4 root is drawn 15 mm deep. No measured depths were found for C2 or
   C3: those levels reuse the C4 depths and are illustrative. Other depths are illustrative.

   Section: transverse, probe on the side of the neck. Left = anteromedial, right = posterolateral. The needle comes in
   plane from the posterolateral end, as in Opperer 2022 (ref 2). Turhan 2025 (ref 8) used an anterior in-plane approach
   at each level; the page text says so.

   Anatomy used for the level differences (Gray's Anatomy 1918, public domain, ref 33): the transverse processes of the
   axis are very small and each ends in a single tubercle; typical cervical transverse processes have anterior and
   posterior tubercles and a groove for the spinal nerve on the upper surface; the phrenic nerve arises chiefly from C4
   with branches from C3 and C5. Kim 2018 (ref 1): the anterior scalene is almost absent above C3/C4. Roessel 2019
   (ref 30): the phrenic nerve forms mainly from C4 at the upper lateral border of the anterior scalene.

   svFig: an original axial section of the right half of the neck at that level (seen from below), plus a side view
   of the landmarks with the level marked. data-k ids match the shape ids below. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  var ALTS = [["dcp_c2", "C2"], ["dcp_c3", "C3"], ["dcp", "C4"]];
  /* reference numbers on deep-cervical-plexus.html: 1 Kim 2018, 2 Opperer 2022, 8 Turhan 2025, 10 Emery 1998,
     13 Merle 1999, 15 Usui 2010, 19 Wan 2017, 20 Boezaart 2009, 22 Roessel 2007, 25 Leurcharusmee 2021,
     26 Gadsden 2014, 27 Hadzic 2004, 28 Kozody 1982, 29 Neal 2018, 30 Roessel 2019, 33 Gray's Anatomy 1918 */

  var SKIN = "M0 47H640";
  var INVEST = "M0 70C100 67 220 70 300 76C340 80 370 86 410 88C480 90 560 88 640 86";
  var PREVERT = "M0 296C40 294 90 288 130 276C170 262 200 236 228 218C252 204 280 198 306 202C330 206 350 216 372 222C392 226 410 226 432 220C490 206 570 196 640 192";
  var PT_TOP = "M346 306C348 292 360 282 376 280C396 278 414 286 424 300C430 310 432 322 432 336";
  var AT_TOP = "M240 314C244 300 256 292 270 292C286 292 296 300 302 312C310 322 330 324 346 318";
  var TP2_TOP = "M250 336C262 326 280 322 300 322C320 322 336 316 346 306C348 292 360 282 376 280C396 278 414 286 424 300C430 310 432 322 432 336";

  /* ---------- the drawing for the right-hand panel ---------- */
  var LAB = "#C9D2E3", BONE = "#EFE6CF", MUS = "#8E3B46", NER = "#F6C445", ART = "#D8402F", VEI = "#3564CC", FAS = "#E8E2D0";
  function tx(x, y, s, o) { o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + ' font-family="monospace" font-size="' + (o.f || 11) + '" fill="' + (o.c || LAB) + '"' + (o.b ? ' font-weight="bold"' : "") + ">" + s + "</text>"; }
  function ld(x1, y1, x2, y2) { return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#8C98B4" stroke-width=".8" fill="none"/>'; }

  /* the section is drawn in the coordinates below, then zoomed 1.5x on the region of the block (x' = 1.5x - 260,
     y' = 1.5y - 120); labels sit in a left column at 13 px so they stay legible in the 424 px panel */
  function P(x, y) { return [Math.round(1.5 * x - 260), Math.round(1.5 * y - 120)]; }
  function lab(y, s, x, yy, o) { var p = P(x, yy); return tx(6, y, s, o || { f: 13 }) + (x == null ? "" : ld(Math.round(10 + s.length * 7.8), y - 4, p[0], p[1])); }
  function section(L) {
    var root = L === 4 ? "c4" : L === 3 ? "c3" : "c2", s = '<g transform="matrix(1.5 0 0 1.5 -260 -120)">', f9 = { a: "middle", f: 9, c: "#fff" };
    s += '<path d="M600 58C566 60 544 78 542 104C542 130 566 146 600 148Z" fill="#2B2236" stroke="#6D5A7A"/>' + tx(574, 112, L === 2 ? "Pharynx" : "Larynx", { a: "middle", f: 9 });
    s += '<path data-k="scm" d="M476 58C420 56 360 68 316 90C294 102 284 116 292 126C314 120 352 106 394 96C432 86 466 76 476 58Z" fill="' + MUS + '"/>';
    s += '<path d="M290 130C330 124 394 102 480 80" fill="none" stroke="' + FAS + '" stroke-width="1" stroke-dasharray="5 3"/>';
    s += '<ellipse cx="450" cy="121" rx="56" ry="28" fill="none" stroke="' + FAS + '" stroke-width=".9" stroke-dasharray="3 2"/>';
    s += '<ellipse data-k="ijv" cx="424" cy="119" rx="21" ry="13" fill="' + VEI + '"/>' + tx(424, 122, "IJV", f9) + '<circle data-k="ca" cx="480" cy="118" r="15" fill="' + ART + '"/>' + tx(480, 121, "CA", f9);
    s += '<circle data-k="x" cx="446" cy="137" r="4" fill="' + NER + '"/>';
    s += '<path d="M600 182C574 182 556 194 554 214C556 236 574 248 600 248Z" fill="' + BONE + '"/>' + tx(582, 219, "C" + L, { a: "middle", f: 9, c: "#0B1020", b: 1 });
    s += '<path d="M600 262C582 262 568 274 568 290C568 306 582 318 600 318Z" fill="#0B1020" stroke="' + BONE + '" stroke-width="3"/><path d="M600 272C590 272 582 280 582 290C582 300 590 308 600 308Z" fill="#7E8496"/>';
    s += '<path d="M570 304C562 318 566 336 584 346L600 354V324C588 322 578 314 576 302Z" fill="' + BONE + '"/>';
    s += '<path d="M446 334C476 322 528 322 568 334L598 348V362C544 366 484 362 446 350Z" fill="#6E2E3A"/>';
    s += '<ellipse data-k="lc" cx="522" cy="170" rx="32" ry="12" fill="' + MUS + '"/>';
    if (L === 2) {
      s += '<path data-k="pt" d="M556 210C520 210 486 214 462 222C446 228 432 238 428 250C424 262 432 270 444 268C470 262 512 258 560 256Z" fill="' + BONE + '"/>';
      s += '<circle data-k="va" cx="500" cy="236" r="11" fill="' + ART + '" stroke="' + BONE + '" stroke-width="2"/>' + tx(500, 239, "VA", f9);
    } else {
      s += '<path data-k="at" d="M556 204C530 202 496 202 466 200C452 194 438 190 430 196C424 202 428 212 438 214C460 216 500 218 556 218Z" fill="' + BONE + '"/>';
      s += '<path data-k="pt" d="M566 244C534 246 500 248 470 250C452 250 438 254 430 262C424 270 432 278 442 276C462 272 504 264 566 260Z" fill="' + BONE + '"/>';
      s += '<circle data-k="va" cx="508" cy="231" r="11" fill="' + ART + '"/>' + tx(508, 234, "VA", f9);
      s += '<ellipse data-k="asm" cx="410" cy="196" rx="' + (L === 4 ? 20 : 13) + '" ry="' + (L === 4 ? 11 : 8) + '" transform="rotate(-25 410 196)" fill="' + MUS + '"/>';
    }
    s += '<ellipse data-k="msm" cx="384" cy="282" rx="30" ry="15" transform="rotate(20 384 282)" fill="' + MUS + '"/>';
    s += '<ellipse data-k="ls" cx="402" cy="322" rx="32" ry="15" transform="rotate(12 402 322)" fill="' + MUS + '"/>';
    s += '<path d="M600 156C574 154 548 150 522 150C496 150 470 156 452 166C436 174 420 174 404 174C382 174 364 188 354 210C344 234 340 262 344 288C348 314 358 332 380 346C420 364 500 370 600 372" fill="none" stroke="' + FAS + '" stroke-width="1.4" stroke-dasharray="5 3"/>';
    s += '<circle data-k="st" cx="520" cy="151" r="4" fill="' + NER + '" stroke="#B08A2A"/>';
    if (L === 4) s += '<circle data-k="phr" cx="396" cy="184" r="4" fill="' + NER + '"/>';
    s += '<g class="spread"><ellipse cx="414" cy="' + (L === 2 ? 244 : 238) + '" rx="26" ry="15" fill="#1FC8B4" opacity=".6"/></g>';
    s += '<path data-k="' + root + '" d="M562 ' + (L === 2 ? 262 : 254) + "C540 250 508 " + (L === 2 ? 252 : 248) + " 482 244C462 240 446 234 428 230C414 228 402 228 392 230" + '" fill="none" stroke="' + NER + '" stroke-width="5" stroke-linecap="round"/>';
    s += '<path d="M280 289L' + (L === 2 ? "418 254" : "418 250") + '" stroke="#E9EEF8" stroke-width="1.6" fill="none"/></g>';
    s += '<rect width="160" height="400" fill="#0B1020"/>';
    s += tx(6, 18, "C" + L + " · right side", { f: 13, b: 1 }) + tx(6, 34, "Axial, from below", { f: 13 }) + tx(6, 50, "Front at top", { f: 13 });
    var y = 74, R2 = [["Sternocleidomastoid", 330, 108], ["Investing layer", 300, 128], ["Carotid sheath", 395, 118], ["Vagus nerve", 443, 137], ["Sympathetic trunk", 516, 151], ["Longus capitis", 494, 170]];
    if (L === 4) R2.push(["Phrenic nerve", 392, 185]); else R2.push(["(phrenic: at C4)", null, 0]);
    if (L !== 2) R2.push(["Anterior scalene", 398, 200], ["Anterior tubercle", 434, 198]);
    R2.push(["C" + L + " root", 396, 229, 1], ["Prevertebral layer", 346, 240], ["Vertebral artery", L === 2 ? 492 : 500, L === 2 ? 240 : 234], [L === 2 ? "Transverse process" : "Posterior tubercle", 430, 268], ["Middle scalene", 366, 286], ["Levator scapulae", 378, 318]);
    R2.forEach(function (q) { s += lab(y, q[0], q[1], q[2], q[3] ? { f: 13, c: NER, b: 1 } : q[1] == null ? { f: 13, c: "#9FB0D0" } : null); y += 18; });
    return s;
  }

  /* side view drawn in the coordinates below, shrunk to 86% (x' = .86x + 82, y' = .86y + 40) to leave label columns */
  function Q(x, y) { return [Math.round(0.86 * x + 82), Math.round(0.86 * y + 40)]; }
  function lq(x0, y0, x, y) { var q = Q(x, y); return ld(x0, y0, q[0], q[1]); }
  function side(L) {
    var root = L === 4 ? "c4" : L === 3 ? "c3" : "c2", P2 = { 2: [240, 205], 3: [263, 234], 4: [287, 263] }, o = { f: 13 }, g = { a: "middle", f: 15 }, s = '<g transform="matrix(.86 0 0 .86 82 40)">';
    s += '<path d="M120 300C126 240 130 170 150 120C170 70 220 40 290 36C360 32 420 60 440 110C452 140 470 158 480 176C486 188 476 196 464 196C468 212 462 222 448 226C450 250 456 280 458 312C460 340 456 364 452 384H150C138 360 120 330 120 300Z" fill="#151B2C" stroke="#C99A86" stroke-width="3"/>';
    s += '<ellipse cx="232" cy="118" rx="16" ry="26" fill="#2A2F40" stroke="#C99A86"/>' + tx(232, 84, "Ear", g);
    s += '<path d="M252 146C258 170 260 190 266 206C320 214 390 220 446 224" fill="none" stroke="' + BONE + '" stroke-width="4" opacity=".75"/>' + tx(360, 208, "Mandible", g);
    s += '<path d="M204 150L230 154L218 178Z" fill="' + BONE + '"/>';
    s += '<path data-k="scm" d="M206 156L232 160L456 362L440 378L362 380Z" fill="' + MUS + '" opacity=".55"/>' + tx(392, 336, "SCM", { a: "middle", f: 15, c: "#F3E9EC" });
    s += '<path d="M456 374C400 380 300 386 190 382" fill="none" stroke="' + BONE + '" stroke-width="8" stroke-linecap="round"/>';
    s += '<path d="M206 156L362 380" stroke="#E7B6BE" stroke-width="1.5" stroke-dasharray="5 3" fill="none"/>';
    s += '<ellipse cx="452" cy="290" rx="9" ry="6" fill="none" stroke="' + BONE + '" stroke-width="3"/>';
    s += '<path d="M218 178L312 292" stroke="#9FD3FF" stroke-width="1.8" stroke-dasharray="6 4" fill="none"/><circle cx="312" cy="292" r="7" fill="' + BONE + '"/>';
    [[2, "2 cm"], [3, "4 cm"], [4, "6 cm"]].forEach(function (q) { var p = P2[q[0]], on = q[0] === L;
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (on ? 8 : 6) + '" fill="' + (on ? NER : "#0B1020") + '" stroke="' + NER + '" stroke-width="2"' + (on ? ' data-k="' + root + '"' : "") + "/>";
      s += tx(p[0] - 14, p[1] + 5, "C" + q[0] + " · " + q[1], { a: "end", f: 15, c: on ? NER : LAB, b: on }); });
    s += (P2[L] ? '<g class="spread"><circle cx="' + P2[L][0] + '" cy="' + P2[L][1] + '" r="18" fill="#1FC8B4" opacity=".55"/></g>' : "") + "</g>";
    s += tx(8, 18, "Side view · right side, face to the right", o) + tx(8, 34, "Distances below the mastoid tip (NYSORA)", o);
    s += tx(8, 176, "Mastoid process", o) + lq(130, 172, 212, 166);
    s += tx(8, 290, "Transverse process", o) + tx(8, 306, "line, mastoid to C6", o) + lq(160, 298, 292, 264);
    s += tx(505, 270, "Cricoid", o) + lq(503, 266, 462, 290);
    s += tx(505, 304, "Chassaignac's", o) + tx(505, 320, "tubercle (C6)", o) + lq(503, 308, 318, 294);
    s += tx(505, 372, "Clavicle", o) + lq(503, 368, 440, 378);
    return s;
  }

  function fig(L) {
    return { svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Deep cervical plexus block at C' + L + ': an axial section of the right side of the neck and a side view of the landmarks">' +
      '<rect width="640" height="400" fill="#0B1020"/><g data-view="section" data-vl="Section at C' + L + '">' + section(L) + '</g><g data-view="side" data-vl="Side view">' + side(L) + "</g></svg>",
      cap: "Deep cervical plexus block at C" + L + ". Section: the right half of the neck seen from below, front at the top. The needle comes from behind and lies beneath the prevertebral layer beside the " + (L === 2 ? "single tubercle of the C2 transverse process" : "posterior tubercle, behind the root") + "; the vertebral artery is medial. Teal: the expected spread. " + (L === 4 ? "" : "Depths and the course of the C" + L + " root are drawn like C4, not measured. ") + "Side view: the three levels on the line from the mastoid tip to Chassaignac's tubercle; SCM, sternocleidomastoid. Original illustration, not to scale." };
  }

  /* ---------- the player shapes ---------- */
  function shapes(L) {
    var root = L === 4 ? "c4" : L === 3 ? "c3" : "c2", a = [
      { id: "plat", t: "muscle", n: "Platysma", l: "Plat", k: "path", d: "M0 54C120 52 240 54 330 59C240 63 120 62 0 62Z", lx: 60, ly: 60, x: "A thin sheet of muscle under the skin, over the front of the neck." },
      { id: "scm", t: "muscle", n: "Sternocleidomastoid", l: "SCM", k: "path", d: "M0 74C100 71 220 74 298 80C326 84 344 92 352 104C336 120 300 136 256 146C180 160 90 166 0 168Z", lx: 150, ly: 122, rec: "strong", x: "Lies over the carotid sheath. In the player the needle passes behind its posterior border, in the posterior cervical space; in the three-level trial it passed through the muscle from the front.", c: 8 },
      { id: "lc", t: "muscle", n: "Longus capitis", l: "LC", k: "path", d: "M140 296C156 276 186 256 214 248C234 244 246 252 248 266C250 284 240 300 222 308C200 316 176 318 156 316C140 312 134 304 140 296Z", lx: 196, ly: 290, rec: "weak", x: "In front of the transverse processes, beneath the prevertebral layer. The deep cervical plexus lies in the groove between it and the middle scalene.", c: 15 },
      { id: "msm", t: "muscle", n: "Middle scalene", l: "MSM", k: "path", d: "M412 240C440 232 480 226 516 222C506 262 508 312 526 350C500 362 466 360 446 346C436 330 432 314 432 300C428 280 420 260 412 240Z", lx: 470, ly: 296, rec: "weak", x: "Beneath the prevertebral layer, behind the roots. The plexus lies in front of it and of levator scapulae.", c: 33 },
      { id: "ls", t: "muscle", n: "Levator scapulae", l: "LS", k: "path", d: "M520 218C560 208 600 202 640 200V364C600 372 556 366 528 350C512 320 508 270 520 218Z", lx: 584, ly: 290, x: "Part of the floor of the posterior triangle, beneath the prevertebral layer.", c: 1 },
      { id: "ijv", t: "vein", n: "Internal jugular vein", l: "IJV", k: "ellipse", cx: 170, cy: 200, rx: 44, ry: 22, lx: 170, ly: 204, x: "In the carotid sheath, under sternocleidomastoid and lateral to the carotid artery. It flattens under the probe.", c: 1 },
      { id: "ca", t: "artery", n: "Carotid artery", l: "CA", k: "circle", cx: 92, cy: 222, r: 36, lx: 92, ly: 226, rec: "strong", x: "Round, pulsatile and non-compressible, in the carotid sheath. In 14 patients the uppermost nerve of the interscalene groove at C4 lay about 1.5 cm lateral to it.", c: 22 },
      { id: "x", t: "nerve", n: "Vagus nerve", l: "X", k: "circle", cx: 134, cy: 240, r: 6, lx: 150, ly: 252, avoid: 1, wrong: 1, rec: "weak", m: "The muscles of the larynx, through the recurrent laryngeal nerve", s: "No visible twitch", wn: "Keep the tip and the spread away from the carotid sheath.", x: "In the carotid sheath, behind the artery and the vein. Spread towards the sheath can reach it or its recurrent laryngeal branch: hoarseness followed 53% of single-injection deep blocks in one trial.", c: 2,
        r3: { cap: "Vagus nerve and the voice", who: "Vagus nerve (X) → recurrent laryngeal nerve → muscles of the larynx", view: { body: "neck" }, mus: ["Muscles of the larynx (not in the 3D model)"], palsy: "Hoarseness from a weak vocal cord on that side. If the other cord is already weak, both may fail and the airway can obstruct." } },
      { id: "st", t: "nerve", n: "Cervical sympathetic trunk", l: "Sym", k: "circle", cx: 150, cy: 281, r: 5, lx: 120, ly: 300, avoid: 1, wrong: 1, rec: "weak", m: "Sympathetic fibres to the eye and the face", s: "No visible twitch", wn: "Keep the spread off the front of longus capitis.", x: "On the front of longus capitis. In cadavers, dye injected into longus capitis reached both the roots and the sympathetic trunk. Block causes Horner syndrome on that side.", c: 15,
        r3: { cap: "Cervical sympathetic trunk", who: "Sympathetic trunk → pupil, upper eyelid and skin of the face", view: { body: "headneck" }, mus: ["Dilator of the pupil (smooth muscle, not in the 3D model)", "Superior tarsal muscle of the eyelid (smooth muscle, not in the 3D model)"], noMus: "No skeletal muscle: a sympathetic nerve.", palsy: "Horner syndrome on that side: a small pupil and a drooping upper eyelid. It wears off with the block." } }
    ];
    if (L === 2) {
      a.push({ id: "pt", t: "bone", n: "Transverse process of C2", l: "TP", k: "path", d: TP2_TOP + "V400H250Z", cortex: TP2_TOP, lx: 392, ly: 330, rec: "strong", x: "Small, ending in a single tubercle; the vertebral artery runs through its foramen. Turhan and colleagues placed the tip 1 to 2 mm from it, beneath the prevertebral layer.", c: 8,
        hit: ["Bone contact: transverse process of C2", "The tip is on the bone. Withdraw 1 to 2 mm before injecting, beneath the prevertebral layer." + c(8)] });
      a.push({ id: "va", t: "artery", n: "Vertebral artery", l: "VA", k: "circle", cx: 262, cy: 306, r: 16, lx: 262, ly: 310, avoid: 1, rec: "strong", x: "Runs up through the foramen of the C2 transverse process, close to it and medial to the target. In the ultrasound study at C2 and C3 it could be seen beside the transverse process. Find it with colour Doppler before needling.", c: 19 });
    } else {
      a.push({ id: "asm", t: "muscle", n: "Anterior scalene", l: "ASM", k: "path", d: L === 4 ? "M232 228C242 218 258 212 274 214C286 218 290 230 286 244C278 254 260 256 246 252C234 246 230 238 232 228Z" : "M244 232C250 226 262 224 272 226C280 230 282 238 278 246C270 252 258 252 250 248C244 244 242 238 244 232Z", lx: 262, ly: 240,
        x: L === 4 ? "Small at this level. The phrenic nerve forms at its upper lateral border, mainly from C4, and runs down on its front." : "Very small or absent here: above C3 to C4 the anterior scalene is almost absent.", c: L === 4 ? 30 : 1 });
      a.push({ id: "at", t: "bone", n: "Anterior tubercle of C" + L, l: "AT", k: "path", d: AT_TOP + "V400H240Z", cortex: AT_TOP, lx: 268, ly: 350, rec: "weak", x: "A bright hump with a dark shadow beneath, in front of the root. The vertebral artery runs in the foramen of the transverse process, medial to the gutter where the root lies.",
        hit: ["Bone contact: anterior tubercle of C" + L, "Too far forward and medial. The vertebral artery lies medial to this tubercle. Withdraw and aim for the posterior tubercle, behind the root."] });
      a.push({ id: "pt", t: "bone", n: "Posterior tubercle of C" + L, l: "PT", k: "path", d: PT_TOP + "V400H346Z", cortex: PT_TOP, lx: 392, ly: 330, rec: "strong", x: "A bright hump with a dark shadow beneath, behind the root." + (L === 4 ? " In one trial the single-injection deep block was placed within 1 to 2 mm of this tubercle, beneath the prevertebral layer." : " The three-level technique placed the tip 1 to 2 mm from the transverse process, beneath the prevertebral layer."), c: L === 4 ? 2 : 8,
        hit: ["Bone contact: posterior tubercle of C" + L, "The tip is on the tubercle. Withdraw 1 to 2 mm before injecting: the deep block is placed beside it, beneath the prevertebral layer." + c(L === 4 ? 2 : 8)] });
      a.push({ id: "va", t: "artery", n: "Vertebral artery", l: "VA", k: "circle", cx: 214, cy: 340, r: 18, lx: 214, ly: 344, avoid: 1, rec: "strong", x: "Runs up through the foramina of the transverse processes, medial to the root. A needle carried medially past the root heads for it, and a needle aimed from behind points towards it. Find it before needling.", c: 2 });
    }
    if (L === 4) a.push({ id: "phr", t: "nerve", n: "Phrenic nerve", l: "Phr", k: "circle", cx: 246, cy: 219, r: 5, lx: 222, ly: 206, avoid: 1, wrong: 1, rec: "weak", m: "The diaphragm on that side", s: "Hiccup-like twitch of the diaphragm", wn: "It lies beneath the same layer as the target. Keep the volume small and the tip behind the root.", x: "Arises chiefly from C4, with branches from C3 and C5, and runs down on the front of the anterior scalene, beneath the prevertebral layer, close to the deep injection. On fluoroscopy it was blocked in 55% of 40 patients having carotid surgery under cervical plexus block.", c: 10,
      r3: { cap: "Contraction of the right hemidiaphragm", who: "Phrenic nerve (C3–C5) → diaphragm", re: "^diaphragm$", dia: 30, view: { hv: [-0.3, 0.15, 1, 3.0] }, mus: ["Diaphragm"], post: { dia: -14 }, palsy: "The right hemidiaphragm is paralysed: it rises and moves paradoxically. Patients with poor lung reserve may not tolerate it." } });
    var RM = { 2: { m: "Longus capitis and, through its skin branches, the scalp behind the ear, the ear and the upper neck", mus: ["Longus capitis (not in the 3D model)"], re: "longus capitis", x: "The C2 ramus lies beside the small transverse process of the axis, beneath the prevertebral layer. It supplies the lesser occipital, great auricular and transverse cervical nerves with C3." },
      3: { m: "The prevertebral muscles, levator scapulae, a branch to the phrenic nerve and, through the skin branches, the neck", mus: ["Levator scapulae", "Middle scalene", "Diaphragm (a small part, through the phrenic nerve)"], re: "levator scapulae|scalenus medius", x: "A dark round root in the gutter of the transverse process, between the anterior and posterior tubercles, beneath the prevertebral layer. It sends a branch to the phrenic nerve." },
      4: { m: "The diaphragm (through the phrenic nerve), the middle scalene, levator scapulae and, through the skin branches, the neck and the top of the shoulder", mus: ["Diaphragm", "Middle scalene", "Levator scapulae"], re: "^diaphragm$|scalenus medius|levator scapulae", x: "A dark round root in the gutter of the transverse process, between the anterior and posterior tubercles, beneath the prevertebral layer. In 14 patients the uppermost nerve of the interscalene groove at C4 lay 1.5 cm under the skin and 0.6 cm from the transverse process." } }[L];
    a.push({ id: root, t: "nerve", n: "C" + L + " anterior ramus", l: "C" + L, k: "circle", cx: 308, cy: 248, r: 18, lx: 308, ly: 252, rec: "strong", target: 1, m: RM.m, s: "Twitch of the neck muscles", x: RM.x + (L === 4 ? "" : " Its depth here is drawn like C4: no measurement was found for this level."), c: L === 4 ? 22 : 33,
      r3: { cap: "Deep cervical plexus: the C" + L + " root", who: "C" + L + " anterior ramus → " + (L === 2 ? "lesser occipital, great auricular and transverse cervical nerves" : L === 3 ? "skin branches, levator scapulae and a branch to the phrenic nerve" : "phrenic nerve, middle scalene, levator scapulae and the skin branches"), re: RM.re, view: { body: "neck" }, mus: RM.mus, palsy: "Nerve injury, or spread along the sleeve of dura around the root into the epidural or intrathecal space." } });
    return a;
  }

  function COVER(L) {
    return {
      nerves: { "Lesser occipital and great auricular nerves (C2, C3)": "yes", "Transverse cervical nerve (C2, C3)": "yes", "Supraclavicular nerves (C3, C4)": "yes" },
      skinTitle: "Cutaneous nerves, after all three levels",
      dermL: [["LON", "Lesser occipital nerve (C2, C3)", "yes"], ["GAN", "Great auricular nerve (C2, C3)", "yes"], ["TCN", "Transverse cervical nerve (C2, C3)", "yes"], ["SCN", "Supraclavicular nerves (C3, C4). After 5 mL at each of C2, C3 and C4, every patient had complete or reduced pinprick sensation in all four territories at 20 minutes", "yes"]],
      groups: [{ re: "^diaphragm$", k: 6 }, { re: "scalenus medius|levator scapulae", k: 6 }],
      myoTitle: "Motor effects of a deep block",
      myo: [["C3–5", "Breathing on this side", "Diaphragm (phrenic nerve)", "part"], ["C1–4", "Neck muscles", "Middle scalene, levator scapulae, longus capitis", "part"], ["Ansa", "Strap muscles of the neck", "Infrahyoid muscles", "part"], ["X", "Voice", "Muscles of the larynx (recurrent laryngeal nerve)", "part"]],
      myoNote: "No trial has measured the diaphragm after the three-level block. With 20 mL of ropivacaine 0.5% as one injection at C4, diaphragm movement on forced inspiration was 2.0 cm after a deep block, against 4.3 cm after a superficial block, and hoarseness followed 53% of deep blocks. On fluoroscopy, 55% of 40 patients had phrenic block after cervical plexus block for carotid surgery. The infrahyoid and laryngeal muscles are not yet in the 3D model.",
      osteo: [["Clavicle: upper and front surfaces (supraclavicular nerves)", "yes", 25], ["Clavicle: lower and back surfaces", "no", 25]],
      bones: { "right clavicle": "part" },
      view: { body: "neck" }, peel: { c: [-70, -40, 1450], r: 260, rg: "neck" },
      level: ["Level C" + L + (L === 4 ? ": the last of three" : L === 2 ? ": the first of three" : ": the second of three"), "5 mL here, as in the three-level ultrasound technique. The skin coverage shown is that of all three injections together." + (L === 4 ? " A single injection at C4 is the common alternative; trials gave 10 to 20 mL." : ""), 8],
      cites: { derm: [8, 1], myo: [2, 10, 33], osteo: [25] },
      note: "Draft awaiting clinical sign-off (6 December 2026). Skin territories are whole-nerve maps. The diaphragm, middle scalene and levator scapulae are shown as partly blocked (motor branches from Gray's Anatomy); the infrahyoid and laryngeal muscles, longus capitis and the vertebrae are not in the 3D model."
    };
  }
  var PRESS = "No pressure study exists for the cervical plexus. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No pressure study exists for the cervical plexus. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var STIM = "This model does not use a nerve stimulator for this block. The ultrasound techniques on this page place the tip by sight beside the transverse process. The phrenic nerve and the roots nearby are motor nerves.";
  var CONS = "No consensus statement lists core sonoanatomy for this block. The structures marked are those named in the technique descriptions referenced on this page.";
  var RECLAB = { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] };

  function block(L) {
    var tub = L === 2 ? "the transverse process of C2" : "the posterior tubercle of C" + L, z = {
      plat: ["Inside platysma, just under the skin. Far too shallow for this block.", 18, 6],
      scm: ["The fluid swells inside sternocleidomastoid. Withdraw and pass behind its posterior border.", 18, 12],
      ls: ["Inside levator scapulae. Withdraw and redirect towards " + tub + ".", 18, 12],
      msm: ["Inside the middle scalene. Withdraw a little and come off its front edge, towards " + tub + ".", 18, 12],
      lc: ["Inside longus capitis. In cadavers, dye here reached the roots and the sympathetic trunk; it lies medial to the target, towards the vertebral artery. Withdraw." + c(15), 18, 12]
    };
    if (L !== 2) z.asm = ["Inside the anterior scalene" + (L === 4 ? ", next to the phrenic nerve" : "") + ". Withdraw and aim behind the root.", 18, 12];
    var steps = [
      { to: 14, say: L === 2 ? "Level C2: the first of three. Slide the probe down from the mastoid along the back of sternocleidomastoid until the small transverse process of C2 appears." : L === 3 ? "Level C3: the second of three. Slide the probe down one level, to the transverse process of C3 with its two tubercles." : "Level C4: the last of three, and the usual site for a single injection. The needle enters at the posterolateral end of the probe, in plane." },
      { to: "inv+3", fas: "inv", hold: 2800 },
      { to: "tri+60", say: "The tip crosses the posterior cervical space. An injection here would be an intermediate block.", hold: 2800 },
      { to: "pre+3", fas: "pre", hold: 3000 },
      { to: "L", say: "The tip lies beneath the prevertebral layer, 1 to 2 mm from " + tub + (L === 2 ? ". The vertebral artery runs close by, through the foramen of this transverse process: do not go further." : ", behind the root. The vertebral artery is medial: do not go further."), hold: 3600 },
      { say: "Aspirate, then inject 5 mL slowly against low pressure. The fluid spreads around the root, beneath the prevertebral layer.", inject: 1, vol: 5, hold: 4000 },
      { say: L === 4 ? "That completes 5 mL at each of C2, C3 and C4. A single injection at C4 is the alternative: with 20 mL here, diaphragm movement fell to 2.0 cm on forced inspiration, against 4.3 cm after a superficial block." : "Next, slide the probe down to C" + (L + 1) + " and repeat. Use the level buttons above the player.", hold: 4400 },
      { say: "Now try it yourself: steer the needle medially past the root to see what lies there, then withdraw.", hold: 3400 }
    ];
    return {
      title: "Deep cervical plexus block at C" + L + ": beside " + tub + ", in-plane from posterolateral",
      scanTitle: "Sonoanatomy at C" + L + " (schematic, not an ultrasound image)",
      altLabel: "Level", alts: ALTS,
      mm: 0.075, entry: [640, 74], target: [356, 266],
      ori: ["Anteromedial", "Posterolateral"],
      sv: { region: "Right side of the neck", view: { body: "neck" }, level: ["Level C" + L + " of three", "Classically the deep block is three injections, at C2, C3 and C4. The levels share one depth here: only C4 has a measured depth.", 1] },
      svFig: fig(L),
      fascia: [
        { id: "inv", n: "Investing layer of the deep cervical fascia", d: INVEST, res: 14, t: "It encloses sternocleidomastoid and roofs the posterior triangle. Beneath it is the posterior cervical space: an injection there is an intermediate block." },
        { id: "pre", n: "Prevertebral layer of the deep cervical fascia", d: PREVERT, res: 22, t: "It covers the scalenes, levator scapulae and longus capitis, with the roots and the phrenic nerve beneath it. Passing it makes the block a deep cervical plexus block." }
      ],
      shapes: shapes(L),
      groove: "M256 150H640V400H256Z",
      zones: {
        air: ["Above the skin", "The needle has not entered yet. Insert it at the posterolateral end of the probe, in plane."],
        subcut: ["Subcutaneous tissue", "Above the investing layer. An injection here is a superficial cervical plexus block."],
        tri: ["Between the investing and prevertebral layers", "Behind sternocleidomastoid this is the posterior cervical space, where an injection is an intermediate block. Further forward, under the muscle, lies the carotid sheath."],
        groove: ["Beneath the prevertebral layer", "The compartment of the deep block. The root leaves the transverse process here" + (L === 4 ? ", with the phrenic nerve in front of it." : ".")],
        deep: ["Beneath the prevertebral layer, medial to the transverse process", "Towards the vertebral artery and the intervertebral foramen. Withdraw."]
      },
      targetNote: "This is the target: beneath the prevertebral layer, 1 to 2 mm from " + tub + (L === 2 ? "." : ", behind the root."),
      la: { "in": [338, 254, 44, 18], ex: [338, 254, 44, 18] },
      consensus: CONS, recLab: RECLAB,
      refs: { press: 26, dog: 27, va: 28, last: 29, cons: 1, where: L === 4 ? 2 : 8 }, pressNote: PRESS,
      noStim: 1, stimNote: STIM,
      avoidNote: "Before the needle goes in, find the vertebral artery, the carotid artery and the internal jugular vein." + (L === 4 ? " The phrenic nerve and the sympathetic trunk lie beneath the same layer as the target." : " The sympathetic trunk lies beneath the same layer as the target."),
      wrongNote: "Note where this nerve lies and keep the needle and the spread away from it.",
      inj: {
        skin: "A skin wheal only: a superficial injection.",
        tri: "The fluid spreads above the prevertebral layer. Behind sternocleidomastoid this is an intermediate block, not a deep one; further forward it is close to the carotid sheath.", triZ: [],
        z: z,
        deep: "Medial to the transverse process, beneath the prevertebral layer. The vertebral artery and the intervertebral foramen lie here, and the roots carry a sleeve of dura: an injection can reach the epidural or intrathecal space." + c(20) + c(1) + " Do not inject. Withdraw and aim for " + tub + ".",
        medial: [292, "The tip is beside the root, on its medial side, close to the foramen. Spread along the root can reach the epidural or intrathecal space, and the vertebral artery is close." + c(20) + " Withdraw to " + tub + "."],
        far: [110, "Beneath the prevertebral layer, but away from the transverse process. Move towards " + tub + "."],
        good: { "in": "The fluid spreads beneath the prevertebral layer, around the root and along the transverse process.", ex: "The fluid spreads beneath the prevertebral layer, around the root." },
        tail: L === 4 ? "In the three-level technique this is the last 5 mL. As a single injection here, 20 mL reduced diaphragm movement on forced inspiration to 2.0 cm, against 4.3 cm after a superficial block, and spread 88 mm up and down the neck on MRI." : "5 mL at each of C2, C3 and C4 gave adequate skin anaesthesia in all four territories.",
        refuse: REFUSE
      },
      cover: COVER(L),
      steps: steps
    };
  }

  R.dcp_c2 = block(2);
  R.dcp_c3 = block(3);
  R.dcp = block(4);
})();
