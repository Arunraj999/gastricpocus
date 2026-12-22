/* NORA² block player: scalp block (HN-04), six nerve sites linked by a Nerve switcher.
   Ids: scalp_so, scalp_zt, scalp_at, scalp_gan, scalp_lon, scalp_gon.
   DRAFT awaiting clinical sign-off (6 December 2026; revised the same day after a scoping review, see
   docs/nora2-ai/reviews/occipital-scalp-scoping-review.md). Original schematics, not ultrasound images.

   Volumes in the play (revised): so 1.5 mL, zt 3 mL, at 2 mL, gan 1 mL, lon 2 mL, gon 2.5 mL = 12 mL per side,
   24 mL for both sides (90 mg ropivacaine 0.375%; 120 mg bupivacaine or levobupivacaine 0.5%). Ranges from Sato and
   Nishiwaki 2021 (ref 48, full text: ropivacaine 0.375%, SO/ST 1.5-2, GON/LON 2-2.5, AT 3-5, ZT 3-5 mL) and the ASRA
   News description (ref 57, website: bupivacaine 0.5%, SO 1, ST 1, ZT 2, AT 1, GAN 1, GON+LON 5 mL). injScale per site
   makes Enter equal the play volume. coverVol per site is the smallest volume described for that site.
   ZT (revised): the nerve pierces the deep layer, crosses the fat pad and pierces the superficial layer (Choi 2023,
   ref 52), so the fat pad is no longer called "one layer short"; the ultrasound plane rests on one case (ref 30).
   A facial nerve frontal branch (fnf) is drawn in the superficial layer (Shin 2026, ref 51: the facial nerve runs in a
   more superficial layer than the ZTN); its position is drawn, not measured. Facial nerve staining (ref 49) and
   transient palsy after ZT block (ref 50) are cited.
   svFig per id: original drawings; data-k ids match the shapes of each id.

   Scale and depth, per view (reference numbers are those on scalp-block.html):
   - scalp_so  mm 0.065 (41.6 x 23 mm). Transverse along the supraorbital rim; left edge 4 mm from the midline.
               Notch 22.2 mm and 5.2 mm wide (ref 27); supratrochlear nerve 16 mm from the midline (ref 3).
               DEPTH NOT MEASURED: no study of skin-to-bone depth at the notch was found. The layers are drawn.
   - scalp_zt  mm 0.05 (32 x 17.7 mm). Probe parallel to the zygomatic arch at the zygomatic tubercle (ref 30).
               Skin to the superficial layer of the deep temporal fascia 5.92 mm, ultrasound in volunteers (ref 31).
               Deeper layers drawn, not measured.
   - scalp_at  mm 0.05. Transverse just in front of the ear at the level of the zygomatic arch. Auriculotemporal
               nerve 5.6 mm deep (one volunteer, ref 20); 3 to 5 mm behind the superficial temporal artery (ref 18);
               temporal branch of the facial nerve 3.3 mm deep (ref 20) and a mean 14 mm in front of the artery
               (ref 18). Bone and deep tissue drawn, not measured.
   - scalp_gon mm 0.05. Transverse at the superior nuchal line; left edge = midline. Nerve 23 mm from the
               protuberance, 6.8 mm deep, 1.5 mm from the occipital artery (ref 34); sonographic size 4.2 x 1.4 mm,
               median depth 8 mm in cadavers (ref 35). Third occipital nerve 3 mm from the protuberance (ref 37).
               Artery drawn lateral to the nerve, the commonest pattern (ref 36); the side varies.
   - scalp_lon mm 0.065. NOT an ultrasound view (no verified ultrasound technique at this level): schematic
               transverse section behind the ear about 1 cm above the mastoid tip. Left edge 42 mm from the
               protuberance; nerve 7 cm out (refs 3, 37), occipital artery 2.5 cm medial to it (ref 3).
               Depth drawn within the 4-7 mm connective tissue layer of the scalp (ref 3), not measured.
   - scalp_gan mm 0.065. NOT an ultrasound view: schematic over the mastoid, 1 cm above its tip. Left edge 72 mm
               from the protuberance; mastoid branch 9 cm out (ref 37). Depth drawn, not measured.

   Fascia mapping (engine constraint, as in HN-01): the engine calls an injection "good" only below `pre` and inside
   `groove`. For the subcutaneous targets (so, at, gan, lon, gon) `inv` and `pre` both sit on the skin line and the
   groove is the subcutaneous plane; the deeper layer is an extra fascia line that still resists and walls the
   spread but is not named in the track. For scalp_zt the two layers of the deep temporal fascia are `inv` and `pre`
   (ref 30). The head muscles are not in the 3D model: r3 entries have captions only, no `re`. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  var REF = function (where) { return { press: 45, dog: 46, last: 47, cons: 3, where: where }; };
  var SKIN = "M0 47H640";
  var ALTS = [["scalp_so", "Supraorbital and supratrochlear"], ["scalp_zt", "Zygomaticotemporal"], ["scalp_at", "Auriculotemporal"], ["scalp_gan", "Great auricular"], ["scalp_lon", "Lesser occipital"], ["scalp_gon", "Greater occipital"]];
  var SENS = function (who, palsy, body, noMus) { return { cap: "No motor response expected: a skin branch here", who: who, view: { body: body }, mus: [], noMus: noMus || "No muscle: a skin branch at this site.", palsy: palsy }; };
  var PRESS = "No pressure study exists for these small scalp nerves. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No pressure study exists for these small scalp nerves. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var STIM = "At these sites the scalp nerves are skin branches, so no twitch is expected. The facial nerve nearby is motor and must be spared. This model does not use a nerve stimulator for the scalp block.";
  var CONS = "No consensus statement lists core sonoanatomy for the scalp block. The structures marked are those named in the anatomical and technique studies referenced on this page.";
  var RECLAB = { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth finding", "also worth finding"] };
  var WRONG = "Note where this nerve lies and keep the needle away from it.";
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). The head is shown skin-only: there is no head peel, and the facial muscles and temporalis are not yet in the 3D model. Skin territories are whole-division or whole-nerve maps; the exact branch area is in the list.";
  var MYO = [["VII", "Raising the eyebrow, closing the eye", "Frontalis, orbicularis oculi (facial nerve)", "no"]];
  var MYONOTE = "No muscle is meant to be blocked: at these sites the scalp nerves are skin branches. The facial nerve must be spared. Transient facial palsy has been reported after auriculotemporal injection (7 of 42 patients in one series), after zygomaticotemporal injection (two patients) and after an occipital nerve block; in cadavers, landmark scalp blocks stained branches of the facial nerve. The facial muscles and temporalis are not yet in the 3D model, so nothing is tinted.";
  var OSTEO_T = "Bone: no osseous block is shown for the scalp block";
  var PEEL = { c: [-60, -30, 1460], r: 30, rg: "neck" };
  function COVER(o) { return {
    nerves: o.nerves, skinTitle: "Cutaneous nerves", dermL: o.dermL, groups: [],
    myoTitle: "Motor block: none intended", myo: MYO, myoNote: MYONOTE,
    osteoTitle: OSTEO_T, osteo: [], bones: {},
    view: { body: o.body }, peel: PEEL, level: o.level,
    cites: { derm: o.cd, myo: [15, 50, 40, 49], osteo: [] }, note: NOTE }; }
  var FACIAL = { cap: "Raising the eyebrow and closing the eye", who: "Facial nerve, temporal branch → frontalis and orbicularis oculi (not in the 3D model)", view: { body: "head" }, mus: ["Frontalis", "Orbicularis oculi"],
    palsy: "Transient facial palsy: the forehead and eye closure on that side stay weak until the local anaesthetic wears off. It has been reported after auriculotemporal injection (7 of 42 patients in one series, reference 15) and after an occipital nerve block (reference 40). In cadavers, landmark scalp blocks stained facial nerve branches (reference 49)." };
  var FACIAL_ZT = { cap: "Raising the eyebrow", who: "Facial nerve, frontal (temporal) branch → frontalis (not in the 3D model)", view: { body: "head" }, mus: ["Frontalis"],
    palsy: "Transient weakness of the forehead on that side until the local anaesthetic wears off. Transient facial palsy followed landmark zygomaticotemporal block in two patients (reference 50)." };

  /* ---------- Right-hand panel drawings (svFig), one per id. Original. Left: the region in surface view, with the probe
     or point of injection; right: the player's own section redrawn in anatomical colours (same shapes, same ids).
     Distances quoted in the drawings are those in the header above; everything else is drawn, not measured. ---------- */
  var T = function (x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.f ? ' fill="' + o.f + '"' : "") + (o.s ? ' font-size="' + o.s + '"' : "") + (o.w ? ' font-weight="700"' : "") + ">" + t + "</text>"; };
  var K = function (k, inner) { return '<g data-k="' + k + '">' + inner + "</g>"; };
  var P = function (d, col, w, o) { return '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"' + (o ? " " + o : "") + "/>"; };
  var FILL = { muscle: "#8E3B46", bone: "#EFE6CF", artery: "#D8402F", vein: "#3564CC", nerve: "#F6C445" };
  var VII = "#FF9A3C";
  function SEC(b, X, Y, W, xl) {
    var s = W / 640, id = "sc" + Math.round(X + Y + W) + b.target[0], o = "", lab = "", sh = b.shapes, i, z, f;
    o += '<g transform="translate(' + X + " " + Y + ") scale(" + s + ')"><clipPath id="' + id + '"><rect width="640" height="400"/></clipPath><g clip-path="url(#' + id + ')">';
    o += '<rect width="640" height="400" fill="#DDB564" fill-opacity=".3"/><rect width="640" height="47" fill="#0B1020"/><rect y="42" width="640" height="8" fill="#C99A86"/>';
    for (i = 0; i < sh.length; i++) { z = sh[i]; if (z.t === "muscle" || z.t === "bone") o += K(z.id, '<path d="' + z.d + '" fill="' + FILL[z.t] + '"' + (z.t === "bone" ? ' fill-opacity=".9"' : "") + "/>"); }
    for (i = 0; i < b.fascia.length; i++) { f = b.fascia[i]; if (f.d !== SKIN) o += P(f.d, "#E8E2D0", 3.4); }
    o += '<ellipse class="spread" cx="' + b.la["in"][0] + '" cy="' + b.la["in"][1] + '" rx="' + b.la["in"][2] + '" ry="' + b.la["in"][3] + '" fill="#1FC8B4" fill-opacity=".8"/>';
    for (i = 0; i < sh.length; i++) {
      z = sh[i]; if (z.t === "muscle" || z.t === "bone") continue;
      var col = z.wrong ? VII : FILL[z.t], st = ' fill="' + col + '" stroke="#0B1020" stroke-width="2"';
      if (z.k === "circle") o += K(z.id, '<circle cx="' + z.cx + '" cy="' + z.cy + '" r="' + z.r + '"' + st + "/>");
      else if (z.k === "ellipse") o += K(z.id, '<ellipse cx="' + z.cx + '" cy="' + z.cy + '" rx="' + z.rx + '" ry="' + z.ry + '"' + st + "/>");
      else if (z.k === "duo") o += K(z.id, '<circle cx="' + z.a[0] + '" cy="' + z.a[1] + '" r="' + z.a[2] + '"' + st + '/><circle cx="' + z.b[0] + '" cy="' + z.b[1] + '" r="' + z.b[2] + '"' + st + "/>");
    }
    o += P("M" + b.entry[0] + " " + b.entry[1] + "L" + b.target[0] + " " + b.target[1], "#E6EAF2", 5) + '<circle cx="' + b.target[0] + '" cy="' + b.target[1] + '" r="6" fill="#FFC61A"/>';
    o += "</g></g>";
    for (i = 0; i < sh.length; i++) { z = sh[i]; if (z.l && z.lx != null) lab += T(Math.round(X + z.lx * s), Math.round(Y + z.ly * s + 4), z.l, { a: "middle", s: 10.5, f: z.t === "bone" ? "#8A7F6A" : z.wrong ? VII : z.t === "nerve" ? "#F6C445" : z.t === "artery" ? "#FF8A7A" : z.t === "vein" ? "#8FB0FF" : "#fff" }); }
    for (i = 0; xl && i < xl.length; i++) lab += T(Math.round(X + xl[i][0] * s), Math.round(Y + xl[i][1] * s), xl[i][2], { a: "end", s: 10, f: "#E8E2D0" });
    return o + '<rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + (400 * s) + '" fill="none" stroke="#2A3346"/>' + lab +
      T(X, Y - 6, b.ori[0], { s: 10.5 }) + T(X + W, Y - 6, b.ori[1], { a: "end", s: 10.5 });
  }
  function FIG(b, title, region, notes, lab, cap, xl) {
    var n = "", i;
    for (i = 0; i < notes.length; i++) n += T(330, 286 + i * 16, notes[i], { s: 11 });
    return { svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + lab + '"><rect width="640" height="400" fill="#0B1020"/>' +
      '<g font-family="monospace" font-size="12" fill="#C9D2E3">' + T(12, 20, title, { f: "#fff", s: 13 }) + region +
      T(330, 44, "Section in the player, redrawn", { f: "#fff", s: 11 }) + SEC(b, 330, 62, 300, xl) + n + "</g></svg>", cap: cap };
  }
  var PROBE = function (x, y, w, h, rot) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="5 4"' + (rot ? ' transform="rotate(' + rot + ')"' : "") + "/>"; };
  var NDL = function (x1, y1, x2, y2) { return P("M" + x1 + " " + y1 + "L" + x2 + " " + y2, "#E6EAF2", 2.2) + '<circle cx="' + x2 + '" cy="' + y2 + '" r="2.6" fill="#FFC61A"/>'; };
  var SPOT = function (x, y, rx, ry) { return '<ellipse class="spread" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#1FC8B4" fill-opacity=".75"/>'; };

  /* Front view of the right brow (midline to the right). 5 px = 1 mm across: notch 22.2 mm (ref 27) and supratrochlear
     nerve 16 mm (ref 3) from the midline. Orbit, branches and arteries drawn, not measured. */
  var R_SO = '<g font-size="11">' + T(12, 36, "Front view, right brow", { s: 11 }) +
    '<path d="M312 44V392" stroke="#5B6680" stroke-dasharray="3 4"/>' + T(308, 56, "midline", { a: "end" }) +
    '<path d="M262 258C252 234 228 222 200 222C150 222 100 230 74 258C60 290 66 330 96 348C140 366 220 364 250 346C272 326 274 290 262 258Z" fill="#0F1424" stroke="#EFE6CF" stroke-width="3"/>' +
    '<path d="M100 300C130 284 196 282 232 298C196 316 130 316 100 300Z" fill="#1A2236" stroke="#5B6680"/>' +
    K("fb", '<path d="M193 223Q201 234 209 223" stroke="#0B1020" stroke-width="5" fill="none"/><path d="M193 224Q201 233 209 224" stroke="#EFE6CF" stroke-width="1.6" fill="none"/>') +
    K("soa", P("M196 226C192 190 186 150 178 110C172 84 168 66 164 52", "#D8402F", 1.6)) +
    K("sta", P("M239 228C244 190 250 140 256 100C258 84 260 72 262 60", "#D8402F", 1.4)) +
    K("son", P("M201 226C200 210 199 196 198 182M198 182C204 140 212 100 218 52M198 182C186 140 168 96 150 48", "#F6C445", 2.6)) +
    K("stn", P("M232 230C236 196 240 150 244 110C246 92 248 78 250 64", "#F6C445", 2)) +
    PROBE(84, 206, 208, 12) + SPOT(201, 216, 16, 9) + NDL(60, 210, 200, 215) +
    T(226, 250, "notch, 22 mm", { f: "#fff" }) + T(226, 264, "from midline", { f: "#fff" }) + T(108, 92, "SO (V1)", { f: "#F6C445", w: 1 }) + T(252, 120, "ST (V1)", { f: "#F6C445", w: 1 }) +
    T(254, 134, "16 mm", { f: "#C9D2E3" }) + T(150, 140, "SOA", { f: "#FF8A7A" }) + T(266, 80, "STrA", { f: "#FF8A7A" }) + T(166, 340, "orbit", { a: "middle", f: "#5B6680" }) +
    T(84, 200, "probe along the rim", { f: "#fff" }) + T(16, 228, "needle", { f: "#E6EAF2" }) + T(16, 242, "from lateral", { f: "#E6EAF2" }) + "</g>";

  /* Lateral view of the right temple and the front of the ear (face to the right). About 3 px = 1 mm. Zygomaticotemporal
     emergence point 17.6 mm behind and 9.5 mm above the lateral canthus, 4.5 mm above the marginal tubercle (ref 51);
     facial nerve branch about 14 mm in front of the superficial temporal artery at the lower edge of the arch (ref 18);
     auriculotemporal nerve 3 to 5 mm behind the artery (ref 18). Ear, arch, rim, artery course and the facial branch
     course drawn, not measured. */
  var R_LAT = function (zt) { return '<g font-size="11">' + T(12, 36, "Right side, face to the right", { s: 11 }) +
    '<path d="M54 196C42 174 18 170 12 196C6 224 8 270 18 300C26 322 44 332 56 318" fill="#C99A86" fill-opacity=".22" stroke="#C99A86" stroke-width="2"/>' +
    '<path d="M56 244C62 246 64 258 58 264" stroke="#C99A86" stroke-width="3" fill="none"/>' +
    K("tm", '<path d="M250 140C220 92 150 66 40 72L50 196C56 230 60 250 62 258H244C246 220 246 180 240 150Z" fill="#8E3B46" fill-opacity=".22" stroke="#E8E2D0" stroke-width="1" stroke-dasharray="4 4"/>') +
    K("zyg", '<path d="M62 258C120 256 190 258 250 262L262 270C262 280 252 284 240 284C180 282 120 282 64 284Z" fill="#EFE6CF" fill-opacity=".8"/>') +
    K("rim", '<path d="M240 150C246 180 246 220 244 262H272C276 228 276 188 270 150Z" fill="#EFE6CF" fill-opacity=".8"/><circle cx="244" cy="190" r="3" fill="#EFE6CF"/>') +
    '<path d="M272 150C300 146 320 150 320 160V262H276C280 228 280 188 272 150Z" fill="#0F1424"/><path d="M280 205C292 196 308 194 320 196V214C306 214 292 212 280 205Z" fill="#1A2236" stroke="#5B6680"/>' +
    K("sta", P("M78 340C80 310 82 280 84 258C88 230 92 210 95 196M95 196C120 160 170 120 250 96M95 196C92 160 86 110 80 50", "#D8402F", 2.2)) +
    K("stv", P("M90 340C91 310 92 282 93 258C96 232 100 212 103 198", "#3564CC", 1.6)) +
    K("atn", P("M66 330C68 300 70 275 72 258C75 230 79 210 83 196C84 160 78 110 70 66", "#F6C445", 2.2)) +
    K("fnf fnt", P("M110 330C116 300 120 290 122 280C150 245 180 210 205 185C225 165 240 150 256 132", VII, 2.2, 'stroke-dasharray="7 3"')) +
    K("ztn", P("M240 246C238 228 234 200 228 178", "#F6C445", 2, 'stroke-dasharray="3 3"') + P("M227 176C214 150 196 120 170 96M227 176C226 150 222 120 214 92", "#F6C445", 2) + '<circle cx="227" cy="176" r="3.4" fill="#F6C445"/>') +
    '<circle cx="280" cy="205" r="2.6" fill="#fff"/>' + T(284, 232, "LC", { f: "#fff" }) + P("M247 190L278 186", "#fff", 1) + T(282, 190, "MT", { f: "#fff" }) +
    T(130, 302, "zygomatic arch", { f: "#8A7F6A" }) + T(18, 250, "ear", { f: "#C99A86" }) + P("M58 262L40 340", "#C99A86", 1) + T(14, 354, "tragus", { f: "#C99A86" }) +
    T(44, 92, "temporal line", { f: "#8A7F6A" }) + T(126, 336, zt ? "VII frontal branch" : "VII temporal branch", { f: VII }) + T(126, 350, "(course drawn)", { f: VII, s: 10 }) +
    (zt ? PROBE(150, 222, 96, 12) + SPOT(234, 228, 14, 7) + NDL(136, 227, 234, 229) +
      T(184, 166, "ZT", { a: "end", f: "#F6C445", w: 1 }) + T(150, 216, "probe", { f: "#fff" }) + T(150, 128, "STA", { f: "#FF8A7A" }) +
      T(126, 372, "dashes: ZT deep to the fascia", { s: 10, f: "#F6C445" }) + P("M230 172L254 128", "#F6C445", 1) + T(256, 124, "EP", { f: "#F6C445" })
    : PROBE(58, 245, 96, 12) + SPOT(73, 251, 10, 6) + NDL(48, 251, 73, 251) +
      T(58, 60, "AT (V3)", { f: "#F6C445", w: 1 }) + T(100, 170, "STA", { f: "#FF8A7A" }) + T(108, 240, "probe", { f: "#fff" }) +
      P("M82 294H121M82 290V298M121 290V298", "#C9D2E3", 1) + T(102, 310, "~14 mm", { a: "middle" })) + "</g>"; };

  /* Back view of the right half of the head (midline to the left). Distances along the superior nuchal line from the
     external occipital protuberance, about 3 px = 1 mm: third occipital nerve 3 mm (ref 37), greater occipital nerve 23 mm
     (ref 34), lesser occipital nerve 7 cm (refs 3, 37), great auricular mastoid branch 9 cm (ref 37). The artery is drawn
     lateral to the nerve (the commonest pattern, ref 36; the side varies) and 2.5 cm medial to the lesser occipital
     nerve at the level of the mastoid (ref 3). Courses, muscles and the ear drawn, not measured. */
  var R_BACK = function (w) { return '<g font-size="11">' + T(12, 36, "Back of head, right half", { s: 11 }) +
    '<path d="M24 44V392" stroke="#5B6680" stroke-dasharray="3 4"/>' + T(28, 58, "midline") +
    '<path d="M24 62C120 62 230 86 286 128C302 142 310 160 312 176" stroke="#EFE6CF" stroke-opacity=".25" stroke-width="2" fill="none"/>' +
    '<path d="M306 120C322 128 330 170 326 210C322 236 316 250 310 258" stroke="#C99A86" stroke-width="3" fill="none"/>' +
    '<path d="M24 168C60 167 100 168 120 170L134 392H24Z" fill="#8E3B46" fill-opacity=".28"/>' +
    '<path d="M120 170C160 174 200 182 230 192L214 392H134Z" fill="#A2505A" fill-opacity=".16"/>' +
    '<path d="M230 192C260 200 285 214 298 226L300 300C280 330 262 360 252 392H214Z" fill="#8E3B46" fill-opacity=".28"/>' +
    K("occ mast", '<path d="M24 168C80 166 150 172 210 186C250 196 280 210 298 226" stroke="#EFE6CF" stroke-width="2.4" fill="none"/><circle cx="24" cy="168" r="5" fill="#EFE6CF"/><path d="M286 222C300 226 312 250 308 282C305 296 294 298 290 286C284 266 282 240 286 222Z" fill="#EFE6CF" fill-opacity=".85"/>') +
    K("oa", P("M172 360C166 320 160 290 156 265C150 230 120 196 106 168C100 140 98 100 104 50", "#D8402F", 2.4)) +
    K("ton", P("M36 360C34 300 32 220 30 166C30 140 32 120 36 100", "#F6C445", 1.6)) +
    K("gon", P("M78 360C82 300 88 230 93 168C96 130 96 90 92 44M94 120C84 104 74 92 62 84M95 112C104 98 114 88 126 80", "#F6C445", 2.4)) +
    K("lon", P("M236 380C232 320 230 250 232 196C232 160 228 120 222 70", "#F6C445", 2)) +
    K("gan", P("M292 390C293 340 294 290 294 240C294 210 298 180 304 150", "#F6C445", 2)) +
    T(32, 186, "EOP", { f: "#fff" }) + T(150, 166, "SNL", { f: "#fff" }) + T(282, 318, "mastoid", { a: "end", f: "#8A7F6A" }) + T(318, 112, "ear", { a: "end", f: "#C99A86" }) +
    T(40, 300, "trap.", { f: "#fff", s: 10 }) + T(226, 378, "SCM", { f: "#fff", s: 10 }) +
    T(36, 96, "TON", { f: "#F6C445", s: 10 }) + T(88, 150, "GON", { a: "end", f: "#F6C445" }) + T(108, 76, "OA", { f: "#FF8A7A" }) + T(224, 64, "LON", { f: "#F6C445" }) + T(300, 146, "GAN", { a: "end", f: "#F6C445" }) +
    (w === "gon" ? PROBE(24, 162, 96, 12) + SPOT(93, 168, 11, 7) + NDL(130, 166, 94, 168) + T(60, 214, "probe on the SNL", { f: "#fff" }) + T(60, 228, "GON 23 mm out", { f: "#fff" })
    : '<path d="' + (w === "lon" ? "M147 265H272" : "M240 265H318") + '" stroke="#fff" stroke-dasharray="2 4"/>' + T(w === "lon" ? 147 : 200, 254, "plane of the section", { f: "#fff", s: 10 }) +
      (w === "lon" ? SPOT(231, 265, 12, 8) + '<circle cx="231" cy="265" r="3" fill="#fff"/>' + T(176, 286, "LON ~7 cm out", { f: "#fff" })
        : SPOT(294, 262, 11, 8) + '<circle cx="294" cy="262" r="3" fill="#fff"/>' + T(278, 286, "GAN ~9 cm out", { a: "end", f: "#fff" }))) + "</g>"; };

  var END = "Original illustration, not to scale.";
  var SV = {
    so: function (b) { return FIG(b, "Supraorbital and supratrochlear nerves", R_SO,
      ["Play volume 1.5 mL (1 to 2 mL described).", "Both nerves leave the orbit at the rim,", "under orbicularis oculi.", "Depth at the notch: not measured."],
      "Front view of the right brow with the supraorbital notch, the supraorbital and supratrochlear nerves and arteries, the probe along the rim, and the player section redrawn",
      "Left: right brow from the front, midline to the right; notch and supratrochlear nerve distances from the midline as measured in the studies on this page, branches and arteries drawn. Right: the player section along the rim, medial to the left, redrawn in anatomical colours. " + END); },
    zt: function (b) { return FIG(b, "Zygomaticotemporal nerve at the temple", R_LAT(1),
      ["Play volume 3 mL (one case report).", "ZT pierces the deep layer, crosses the fat", "pad and pierces the superficial layer.", "VII runs in a more superficial layer.", "Landmark failure 16.6% in one series."],
      "Side view of the right temple with the zygomaticotemporal nerve emerging behind the orbital rim, the facial nerve frontal branch, the probe parallel to the arch, and the player section redrawn",
      "Left: right temple from the side, face to the right; the zygomaticotemporal emergence point (EP) placed from cadaver measurements relative to the lateral canthus (LC) and marginal tubercle (MT); the facial nerve frontal branch (VII) course is drawn, not measured. Right: the player section with the orbital rim to the left, redrawn in anatomical colours: superficial temporal fascia (STF) and the superficial and deep layers of the deep temporal fascia (DTF). " + END,
      [[632, 88, "STF"], [632, 158, "DTF superficial"], [632, 194, "DTF deep"]]); },
    at: function (b) { return FIG(b, "Auriculotemporal nerve in front of the ear", R_LAT(0),
      ["Play volume 2 mL (1 to 5 mL described).", "AT 3 to 5 mm behind the artery.", "VII about 14 mm in front of it at the", "lower edge of the arch. Stay behind", "the artery and superficial."],
      "Side view of the right temple and ear with the auriculotemporal nerve behind the superficial temporal artery, the facial nerve branch in front, the probe at the arch, and the player section redrawn",
      "Left: right side, face to the right; the auriculotemporal nerve (AT) behind the superficial temporal artery (STA) and vein, and the facial nerve branch (VII) in front of the artery, spacing as measured in dissections; courses drawn. Right: the player section, anterior to the left, redrawn in anatomical colours. " + END); },
    gan: function (b) { return FIG(b, "Great auricular nerve over the mastoid", R_BACK("gan"),
      ["Play volume 1 mL.", "Subcutaneous infiltration over the", "mastoid. The right-hand panel is a", "schematic, not an ultrasound view."],
      "Back view of the right half of the head with the great auricular nerve over the mastoid, the other occipital nerves for orientation, and the player schematic redrawn",
      "Left: back of the head, right half, midline to the left; nerve positions along the superior nuchal line (SNL) from the external occipital protuberance (EOP) as measured in cadavers; courses and muscles drawn. Right: the player schematic over the mastoid, redrawn; not an ultrasound view. " + END); },
    lon: function (b) { return FIG(b, "Lesser occipital nerve behind the ear", R_BACK("lon"),
      ["Play volume 2 mL.", "Subcutaneous, above the deep fascia.", "The right-hand panel is a schematic,", "not an ultrasound view."],
      "Back view of the right half of the head with the lesser occipital nerve behind the ear, the occipital artery medial to it, and the player schematic redrawn",
      "Left: back of the head, right half, midline to the left; nerve positions along the superior nuchal line (SNL) from the external occipital protuberance (EOP) as measured in cadavers; the occipital artery (OA) drawn lateral to the greater occipital nerve at the line and 2.5 cm medial to the lesser occipital nerve lower down; courses drawn. Right: the player schematic behind the ear, redrawn; not an ultrasound view. " + END); },
    gon: function (b) { return FIG(b, "Greater occipital nerve at the nuchal line", R_BACK("gon"),
      ["Play volume 2.5 mL (2 to 2.5 mL in", "one awake craniotomy series).", "Nerve about 6.8 mm deep, beside", "the occipital artery (side varies)."],
      "Back view of the right half of the head with the greater occipital nerve and occipital artery crossing the superior nuchal line, the probe on the line, and the player section redrawn",
      "Left: back of the head, right half, midline to the left; the greater occipital nerve (GON) 23 mm from the external occipital protuberance (EOP) and the third occipital nerve (TON) near the midline, as measured; the occipital artery (OA) drawn lateral, the commonest pattern. Right: the player section at the line, midline to the left, redrawn in anatomical colours. " + END); }
  };

  /* ---------- 1. Supraorbital and supratrochlear: transverse along the supraorbital rim ---------- */
  R.scalp_so = {
    title: "Scalp block: supraorbital and supratrochlear nerves at the supraorbital rim, in plane from lateral",
    scanTitle: "Sonoanatomy along the right supraorbital rim (transverse)",
    mm: 0.065, entry: [640, 58], target: [282, 132], ori: ["Medial", "Lateral"],
    alts: ALTS, altLabel: "Nerve", coverVol: 1, injScale: 0.3,
    sv: { region: "Right forehead", view: { body: "face" }, level: ["One of six sites", "Use Nerve, above the image, to move round the scalp. Each site numbs only its own nerve's skin.", 3] },
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. The brow injection crosses no fascial layer that the needle can feel." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. The brow injection crosses no fascial layer that the needle can feel." }
    ],
    shapes: [
      { id: "oo", t: "muscle", n: "Orbicularis oculi and frontalis", l: "OO", k: "path", d: "M0 72C160 70 320 71 480 73C560 74 610 75 640 75V93C560 93 400 92 240 92C140 92 60 93 0 94Z", lx: 560, ly: 86, rec: "weak", x: "The muscle of the brow. The medial branch of the supraorbital nerve perforates frontalis on its way up the forehead.", c: 3 },
      { id: "cor", t: "muscle", n: "Corrugator supercilii", l: "COR", k: "path", d: "M0 96C80 95 170 97 232 102C238 108 236 114 226 116C160 118 80 116 0 114Z", lx: 70, ly: 108, rec: "weak", x: "Medial, deep to orbicularis. The supratrochlear nerve divides beneath orbicularis and its branches pass through or beneath this muscle in different people.", c: 28 },
      { id: "fb", t: "bone", n: "Frontal bone: supraorbital margin and notch", l: "BONE", k: "path", d: "M0 140H236C252 140 262 172 280 172C298 172 308 140 324 140H640V400H0Z", cortex: "M0 140H236C252 140 262 172 280 172C298 172 308 140 324 140H640", lx: 470, ly: 172, rec: "strong", x: "A bright line with a dark shadow beneath. The notch shows as a dip or gap in the line. Ultrasound has been used to find it.", c: 25, hit: ["Frontal bone", "Stop. The tip is on bone. Withdraw slightly before injecting."] },
      { id: "soa", t: "artery", n: "Supraorbital artery", l: "SOA", k: "circle", cx: 302, cy: 152, r: 6, lx: 330, ly: 160, avoid: 1, rec: "weak", x: "Runs with the nerve. On Doppler in volunteers the supraorbital arteries lay mainly 2 to 4 cm from the midline.", c: 29 },
      { id: "sta", t: "artery", n: "Supratrochlear artery", l: "STrA", k: "circle", cx: 164, cy: 130, r: 5, lx: 150, ly: 152, avoid: 1, rec: "weak", x: "Medial. On Doppler in volunteers the supratrochlear arteries lay mainly 1 to 2 cm from the midline.", c: 29 },
      { id: "son", t: "nerve", n: "Supraorbital nerve", l: "SO", k: "circle", cx: 276, cy: 158, r: 13, lx: 276, ly: 196, rec: "strong", target: 1, m: "The skin of the forehead and scalp back towards the lambdoid suture, and the upper eyelid", s: "No twitch expected: a skin branch here", x: "Leaves the orbit through the supraorbital notch or foramen. In 83 skulls the notch was commoner than a foramen and lay a mean 22.2 mm from the midline; accessory foramina were seen in 66%.", c: 27,
        r3: SENS("Supraorbital nerve (V1) → forehead and scalp back towards the lambdoid suture, upper eyelid", "Numbness of the forehead and the front of the scalp on that side.", "face") },
      { id: "stn", t: "nerve", n: "Supratrochlear nerve", l: "ST", k: "circle", cx: 186, cy: 128, r: 9, lx: 196, ly: 160, rec: "strong", m: "The skin of the lower, medial forehead and the upper eyelid", s: "No twitch expected: a skin branch here", x: "Leaves the orbit about 16 mm from the midline, medial to the notch, and runs up the forehead beneath frontalis.", c: 3,
        r3: SENS("Supratrochlear nerve (V1) → lower, medial forehead and upper eyelid", "Numbness of the lower, medial forehead.", "face") }
    ],
    groove: "M0 56H640V180H0Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal."],
      groove: ["Soft tissue of the brow", "Fat above and beneath orbicularis oculi. The nerves come out of the notch onto the bone beneath it."],
      deep: ["Bone", "The tip is on the frontal bone."]
    },
    targetNote: "This is the target: over the supraorbital notch, beside the nerve and above the bone, not inside the notch.",
    la: { "in": [280, 132, 34, 10], ex: [280, 132, 34, 10] },
    consensus: CONS, recLab: RECLAB, refs: REF(26), pressNote: PRESS, noStim: 1, stimNote: STIM,
    avoidNote: "Before the needle goes in, find the supraorbital artery with colour Doppler. It runs with the nerve at the notch.",
    wrongNote: WRONG,
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. The nerve lies on the bone, beneath the muscle.", triZ: [],
      z: {
        oo: ["The fluid swells inside orbicularis oculi. Advance through the muscle towards the notch.", 18, 6],
        cor: ["Inside corrugator, medially. The supratrochlear nerve runs close to this muscle: inject only a small volume here, if at all.", 16, 6]
      },
      deep: "The tip is on bone. Withdraw slightly before injecting.",
      medial: [232, "The tip is medial to the notch, towards the supratrochlear nerve. A small volume here can block it; for the supraorbital nerve, come back to the notch."],
      far: [48, "Under the skin, but away from the notch. The nerve comes out on the bone at the notch: move the tip there."],
      good: { "in": "The fluid spreads over the notch, around the supraorbital nerve and its artery.", ex: "The fluid spreads over the notch." },
      tail: "In cadavers, ultrasound-guided injections of the supraorbital, infraorbital and mental nerves stained the target nerve in 35 of 36.",
      refuse: REFUSE
    },
    cover: COVER({ nerves: { "Trigeminal nerve, ophthalmic division (V1)": "part" }, body: "face", cd: [3, 27],
      dermL: [["SO", "Forehead and scalp back towards the lambdoid suture; upper eyelid", "yes"], ["ST", "Lower, medial forehead; upper eyelid. Reached if the spread runs medially, or with a second small injection medial to the notch", "part"]],
      level: ["Supraorbital notch", "In 83 skulls the notch or foramen lay a mean 22.2 mm from the midline. Feel for it on the rim, or find it with ultrasound.", 27] }),
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, and runs medially just under the skin." },
      { to: 130, say: "It passes through orbicularis oculi. Keep the whole shaft in view: the supraorbital artery runs with the nerve at the notch.", hold: 3200 },
      { to: "L", say: "The tip lies over the supraorbital notch, beside the nerve and above the bone. Keep it outside the notch itself.", hold: 3000 },
      { say: "Inject 1.5 mL against low pressure: 1 to 2 mL in the descriptions referenced (references 48, 57). The fluid spreads over the notch, around the nerve.", inject: 1, vol: 1.5, hold: 4000 },
      { say: "The supratrochlear nerve lies further medial. The spread may reach it; if not, it needs its own small injection.", hold: 4200 },
      { say: "Now try it yourself: move the tip medially to the supratrochlear nerve, then use Nerve, above the image, to move round the scalp.", hold: 3600 }
    ]
  };

  /* ---------- 2. Zygomaticotemporal: probe parallel to the zygomatic arch, lateral to the orbit ---------- */
  var ZT_STF = "M0 92C160 94 320 96 480 96C560 96 610 96 640 96";
  R.scalp_zt = {
    title: "Scalp block: zygomaticotemporal nerve in the deep temporal fascia beside the orbital rim, in plane from posterior",
    scanTitle: "Sonoanatomy lateral to the right orbit, probe parallel to the zygomatic arch",
    mm: 0.05, entry: [640, 70], target: [200, 210], ori: ["Anterior (orbital rim)", "Posterior"],
    alts: ALTS, altLabel: "Nerve", coverVol: 2, injScale: 0.6,
    sv: { region: "Right temple", view: { body: "head" }, level: ["One of six sites", "Use Nerve, above the image, to move round the scalp. Each site numbs only its own nerve's skin.", 3] },
    fascia: [
      { id: "inv", n: "Superficial layer of the deep temporal fascia", d: "M0 117C70 115 100 126 118 148C140 164 220 164 640 164", res: 14, t: "The first firm layer. In 23 volunteers it lay a mean 5.9 mm under the skin near the marginal tubercle of the orbital rim (reference 31)." },
      { id: "pre", n: "Deep layer of the deep temporal fascia", d: "M0 119C70 117 104 128 122 160C140 196 220 200 640 200", res: 16, t: "The second layer, over temporalis. Sato and colleagues placed the local anaesthetic in this layer, lateral to the orbit, where the nerve runs before it pierces the fascia." },
      { id: "stf", n: "Superficial temporal fascia", d: ZT_STF, res: 8, t: "The superficial temporal (temporoparietal) fascia, beneath the subcutaneous fat. The superficial temporal vessels run in or next to it." }
    ],
    shapes: [
      { id: "tm", t: "muscle", n: "Temporalis", l: "TEMP", k: "path", d: "M150 214C260 212 440 212 640 214V330C500 334 300 334 156 330C150 300 148 250 150 214Z", lx: 420, ly: 270, rec: "strong", x: "Beneath the deep temporal fascia. The deep temporal artery runs deep in the muscle.", c: 30 },
      { id: "rim", t: "bone", n: "Lateral orbital rim (frontal process of the zygomatic bone)", l: "RIM", k: "path", d: "M0 120C40 118 80 120 100 128C116 160 124 240 128 400H0Z", cortex: "M0 120C40 118 80 120 100 128C116 160 124 240 128 400", lx: 46, ly: 200, rec: "strong", x: "The anterior landmark. The marginal tubercle on its posterior border is a palpable reference point: an accessory branch of the nerve emerged within a few millimetres of it in 7 of 36 sides.", c: 31, hit: ["Orbital rim", "Stop. The tip is on the orbital rim. Withdraw slightly."] },
      { id: "tf", t: "bone", n: "Floor of the temporal fossa", l: "BONE", k: "path", d: "M128 334C300 338 480 338 640 332V400H128Z", cortex: "M128 334C300 338 480 338 640 332", lx: 560, ly: 370, x: "The bone beneath temporalis. Too deep for this block.", hit: ["Bone", "Stop. The tip is on bone, far too deep. Withdraw to the deep temporal fascia."] },
      { id: "dta", t: "artery", n: "Deep temporal artery", l: "DTA", k: "circle", cx: 430, cy: 300, r: 8, lx: 470, ly: 300, avoid: 1, rec: "weak", x: "Runs deep in temporalis. Sato and colleagues chose the fascial layer partly because this artery does not run there.", c: 30 },
      { id: "ztn", t: "nerve", n: "Zygomaticotemporal nerve", l: "ZT", k: "circle", cx: 136, cy: 208, r: 6, lx: 150, ly: 236, rec: "strong", target: 1, m: "The skin of the temple and a small area of the forehead", s: "No twitch expected: a skin branch here", x: "A branch of the maxillary division. It leaves the zygomaticotemporal foramen, runs between temporalis and the orbital rim, then pierces the temporal fascia. It is thin and branched and is hard to see on ultrasound, so the technique targets the fascial layer.", c: 30,
        r3: SENS("Zygomaticotemporal nerve (V2) → skin of the temple and a small area of the forehead", "Numbness of the temple.", "head") },
      { id: "fnf", t: "nerve", n: "Frontal branch of the facial nerve", l: "VII", k: "circle", cx: 330, cy: 104, r: 5, lx: 330, ly: 86, avoid: 1, wrong: 1, rec: "strong", m: "Frontalis (the muscle that raises the eyebrow)", s: "Twitch of the forehead: the facial nerve, not the target", wn: "A motor branch of the facial nerve, in a more superficial layer than the zygomaticotemporal nerve. Keep the injection deep to the deep temporal fascia.", x: "The frontal branch of the facial nerve runs in a more superficial layer than the zygomaticotemporal nerve." + c(51) + " Landmark scalp blocks stained temporal branches of the facial nerve in 5 of 8 cadaver sides" + c(49) + ", and transient facial palsy followed landmark zygomaticotemporal block in two patients." + c(50) + " Its position here is drawn, not measured.", c: 51,
        r3: FACIAL_ZT }
    ],
    groove: "M122 160C140 196 220 200 640 200V214C440 212 260 212 150 214H128C126 196 124 176 122 160Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the posterior end of the probe, in plane."],
      subcut: ["Skin, fat and superficial temporal fascia", "Superficial to the deep temporal fascia. The nerve lies deeper, against the orbital rim."],
      tri: ["Between the two layers of the deep temporal fascia", "The superficial temporal fat pad. The nerve crosses it on its way to the skin; the ultrasound technique aims one layer deeper."],
      groove: ["Deep layer of the deep temporal fascia", "The target plane, over temporalis and beside the orbital rim, where the nerve runs before it pierces the fascia."],
      deep: ["Beneath the target plane", "Too deep. Withdraw to the deep layer of the deep temporal fascia."]
    },
    targetNote: "This is the target: the deep layer of the deep temporal fascia, beside the lateral orbital rim, over temporalis.",
    la: { "in": [214, 207, 64, 8], ex: [214, 207, 64, 8] },
    consensus: CONS, recLab: RECLAB, refs: REF(30), pressNote: PRESS, noStim: 1, stimNote: STIM,
    avoidNote: "Before the needle goes in, scan for vessels with colour Doppler. The deep temporal artery runs deep in temporalis.",
    wrongNote: WRONG,
    inj: {
      skin: "Superficial to the deep temporal fascia, the layer where the frontal branch of the facial nerve runs." + c(51) + " The nerve lies deeper, against the orbital rim: advance through both layers.",
      tri: "Between the two layers of the deep temporal fascia, in the superficial temporal fat pad. In dissections the nerve crosses this space after piercing the deep layer," + c(52) + " but the only ultrasound report injected one layer deeper, into the deep layer." + c(30), triZ: [],
      z: {
        tm: ["The fluid swells inside temporalis. Too deep: the deep temporal artery runs in the muscle. Withdraw to the deep temporal fascia.", 18, 10]
      },
      deep: "Beneath the target plane. Withdraw to the deep layer of the deep temporal fascia.",
      far: [80, "In the right layer, but far from the orbital rim. The nerve runs close to the rim: move towards it."],
      good: { "in": "The fluid spreads as a lens in the deep layer of the deep temporal fascia, beside the orbital rim, where the nerve runs.", ex: "The fluid spreads in the deep temporal fascia." },
      tail: "In a case report, 3 mL of ropivacaine 0.375% here reduced cold sensation in the temple, and pin insertion there caused no rise in blood pressure or heart rate. Landmark blocks at this site failed in 16.6% of 206 sides in one series." + c(48),
      refuse: REFUSE
    },
    cover: COVER({ nerves: { "Trigeminal nerve, maxillary division (V2)": "part" }, body: "head", cd: [3, 30],
      dermL: [["ZT", "Skin of the temple and a small area of the forehead", "yes"]],
      level: ["Deep temporal fascia, lateral to the orbit", "One case report: 3 mL into the deep layer of the deep temporal fascia beside the orbital rim, with the probe parallel to the zygomatic arch; the authors suggest 3 to 5 mL.", 30] }),
    steps: [
      { to: 14, say: "The needle enters at the posterior end of the probe, in plane, aiming towards the orbital rim." },
      { to: 92, fas: "stf", hold: 2600 },
      { to: "inv+3", fas: "inv", hold: 2800 },
      { to: "pre+3", fas: "pre", hold: 2800 },
      { to: "L", say: "The tip lies in the deep layer of the deep temporal fascia, beside the orbital rim. The nerve runs here, between the rim and temporalis.", hold: 3000 },
      { say: "Inject 3 mL against low pressure, the volume in the case report. The fluid spreads as a lens within the fascia.", inject: 1, vol: 3, hold: 4000 },
      { say: "This plane rests on one case report (reference 30); dissections show the nerve piercing the deep layer here (reference 52). Landmark blocks at this site failed in 16.6% of sides in one series (reference 48).", hold: 4600 },
      { say: "Now try it yourself: stop between the two layers, or go on into temporalis, and see what changes.", hold: 3400 }
    ]
  };

  /* ---------- 3. Auriculotemporal: transverse just in front of the ear ---------- */
  var AT_STF = "M0 104C120 106 260 140 340 164C420 172 540 172 640 170";
  R.scalp_at = {
    title: "Scalp block: auriculotemporal nerve behind the superficial temporal artery, in plane from posterior",
    scanTitle: "Sonoanatomy just in front of the right ear (transverse)",
    mm: 0.05, entry: [640, 62], target: [492, 150], ori: ["Anterior", "Posterior (ear)"],
    alts: ALTS, altLabel: "Nerve", coverVol: 1, injScale: 0.4,
    sv: { region: "In front of the right ear", view: { body: "head" }, level: ["One of six sites", "Use Nerve, above the image, to move round the scalp. Each site numbs only its own nerve's skin.", 3] },
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. The auriculotemporal injection is subcutaneous: the needle should cross no fascia." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. The auriculotemporal injection is subcutaneous: the needle should cross no fascia." },
      { id: "stf", n: "Superficial temporal fascia", d: AT_STF, res: 10, t: "The superficial temporal (temporoparietal) fascia. The artery and nerve run in the superficial soft tissue, in or on this layer. Stay superficial to it." }
    ],
    shapes: [
      { id: "zyg", t: "bone", n: "Zygomatic arch", l: "ZYG", k: "path", d: "M0 152C120 154 240 178 330 208C380 224 420 244 440 272C452 300 456 350 456 400H0Z", cortex: "M0 152C120 154 240 178 330 208C380 224 420 244 440 272C452 300 456 350 456 400", lx: 150, ly: 250, x: "A bright line with a shadow beneath, in front of the ear. Its depth here is drawn, not measured.", hit: ["Zygomatic arch", "Stop. The tip is on bone, deeper than the nerve. Withdraw into the subcutaneous tissue."] },
      { id: "stv", t: "vein", n: "Superficial temporal vein", l: "STV", k: "ellipse", cx: 352, cy: 150, rx: 10, ry: 6, lx: 340, ly: 132, avoid: 1, rec: "weak", x: "Runs with the artery. It flattens under the probe: lighten the pressure to see it.", c: 18 },
      { id: "sta", t: "artery", n: "Superficial temporal artery", l: "STA", k: "circle", cx: 380, cy: 154, r: 9, lx: 380, ly: 184, avoid: 1, rec: "strong", x: "The landmark: palpable and pulsatile in front of the ear, and obvious on colour Doppler. In six dissections the nerve lay 3 to 5 mm behind it every time.", c: 18 },
      { id: "atn", t: "nerve", n: "Auriculotemporal nerve", l: "AT", k: "circle", cx: 460, cy: 158, r: 8, lx: 470, ly: 186, rec: "strong", target: 1, m: "The skin of the tragus, the front of the ear and the back of the temple", s: "No twitch expected: a skin branch here", x: "A branch of the mandibular division. It runs up in front of the ear with the superficial temporal artery, in the superficial soft tissue. In one volunteer ultrasound placed it 5.6 mm under the skin.", c: 20,
        r3: SENS("Auriculotemporal nerve (V3) → tragus, front of the ear and back of the temple", "Numbness in front of the ear and over the back of the temple.", "head") },
      { id: "fnt", t: "nerve", n: "Temporal branch of the facial nerve", l: "VII", k: "circle", cx: 100, cy: 114, r: 6, lx: 100, ly: 96, avoid: 1, wrong: 1, rec: "strong", m: "Frontalis and orbicularis oculi (the muscles that raise the eyebrow and close the eye)", s: "Twitch of the forehead and eyelids: the facial nerve, not the target", wn: "This is a motor branch of the facial nerve, in front of the artery. Withdraw behind the artery.", x: "In front of the artery, over the zygomatic arch. At the lower edge of the arch the most posterior facial nerve branch lay a mean 14 mm in front of the artery in six dissections. Local anaesthetic that reaches the facial nerve causes transient facial palsy.", c: 18,
        r3: FACIAL }
    ],
    groove: "M0 56H640V170C540 172 420 172 340 164C260 140 120 106 0 104Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the posterior end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal."],
      groove: ["Subcutaneous tissue in front of the ear", "The plane of the superficial temporal artery and the auriculotemporal nerve."],
      deep: ["Deep to the superficial temporal fascia", "Too deep. The nerve is superficial; deeper and lower in front of the ear lie the parotid gland and the facial nerve."]
    },
    targetNote: "This is the target: behind the superficial temporal artery, beside the auriculotemporal nerve, in the subcutaneous tissue.",
    la: { "in": [474, 154, 30, 9], ex: [474, 154, 30, 9] },
    consensus: CONS, recLab: RECLAB, refs: REF(18), pressNote: PRESS, noStim: 1, stimNote: STIM,
    avoidNote: "Before the needle goes in, find the superficial temporal artery with colour Doppler and note the facial nerve branch in front of it. Stay behind the artery and superficial.",
    wrongNote: WRONG, wrongLab: "Not the target: facial nerve.",
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance a little into the subcutaneous tissue behind the artery.", triZ: [],
      z: {},
      deep: "Too deep, beneath the superficial temporal fascia. In dissections the facial nerve trunk lay 14 to 29 mm below the tragus apex." + c(18) + " A subcutaneous technique has been described to avoid transient facial palsy." + c(22) + " Withdraw into the subcutaneous tissue.",
      medial: [330, "The tip is in front of the superficial temporal artery, towards the temporal branch of the facial nerve. Come back behind the artery."],
      far: [60, "In the right plane, but away from the nerve. Move to just behind the superficial temporal artery."],
      good: { "in": "The fluid spreads in the subcutaneous tissue behind the artery, around the auriculotemporal nerve.", ex: "The fluid spreads behind the artery." },
      tail: "In six dissections the nerve lay 3 to 5 mm behind the superficial temporal artery every time.",
      refuse: REFUSE
    },
    cover: COVER({ nerves: { "Trigeminal nerve, mandibular division (V3)": "part" }, body: "head", cd: [3, 20],
      dermL: [["AT", "Tragus, front of the ear and the back of the temple", "yes"]],
      level: ["In front of the ear", "The block can be performed at the level of the upper origin of the helix, 10 to 15 mm in front of it. Stay superficial and behind the superficial temporal artery. Volumes described range from 1 to 5 mL.", 3] }),
    steps: [
      { to: 14, say: "The needle enters at the posterior end of the probe, in plane and very shallow, just in front of the ear." },
      { to: 80, say: "It stays in the subcutaneous tissue. The superficial temporal artery lies ahead: find it with colour Doppler before you advance.", hold: 3200 },
      { to: "L", say: "The tip lies behind the artery, beside the auriculotemporal nerve, superficial to the superficial temporal fascia.", hold: 3000 },
      { say: "Inject 2 mL against low pressure: 1 to 5 mL in the descriptions referenced (references 57, 48). The fluid spreads around the nerve, behind the artery.", inject: 1, vol: 2, hold: 4000 },
      { say: "Stay shallow and behind the artery. Transient facial palsy followed auriculotemporal injection in 7 of 42 patients in one series (reference 15), and landmark injections stained facial nerve branches in cadavers (reference 49).", hold: 4600 },
      { say: "Now try it yourself: move the tip forwards past the artery to see the facial nerve branch, or deeper to see why depth matters.", hold: 3600 }
    ]
  };

  /* ---------- 4 and 5. Great auricular and lesser occipital: schematic behind the ear, 1 cm above the mastoid tip ---------- */
  var BE_FAS = "M0 128C160 128 320 127 480 126C560 125 610 125 640 125";
  var BE_GROOVE = "M0 56H640V125C610 125 560 125 480 126C320 127 160 128 0 128Z";
  var BE_ZONES = function (where) { return {
    air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end, in plane."],
    subcut: ["Skin", "The needle is in the skin."],
    tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal."],
    groove: ["Subcutaneous connective tissue " + where, "The layer above the deep fascia, 4 to 7 mm thick in the scalp (reference 3). The cutaneous nerves run here once they have pierced the deep fascia."],
    deep: ["Beneath the deep fascia", "Too deep. The cutaneous nerves have already come through this layer."]
  }; };
  var DF = { n: "Deep fascia", t: "The deep fascia over the muscle attachments and the mastoid. The lesser occipital nerve pierces it near the skull to run up over the occiput. Stay superficial to it." };

  R.scalp_lon = {
    title: "Scalp block: lesser occipital nerve behind the ear, subcutaneous infiltration (schematic)",
    scanTitle: "Schematic transverse section behind the right ear, about 1 cm above the mastoid tip (not an ultrasound image)",
    mm: 0.065, entry: [640, 58], target: [462, 96], ori: ["Medial", "Lateral (mastoid)"],
    alts: ALTS, altLabel: "Nerve", coverVol: 1.5, injScale: 0.4,
    sv: { region: "Behind the right ear", view: { body: "head" }, level: ["One of six sites", "Use Nerve, above the image, to move round the scalp. This view is a schematic: no verified ultrasound technique was found at this level.", 3] },
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. This is a subcutaneous infiltration: the needle should cross no fascia." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. This is a subcutaneous infiltration: the needle should cross no fascia." },
      { id: "df", n: DF.n, d: BE_FAS, res: 12, t: DF.t }
    ],
    shapes: [
      { id: "mus", t: "muscle", n: "Muscle attachments behind the ear (sternocleidomastoid, splenius capitis)", l: "MUS", k: "path", d: "M0 131C160 131 320 130 480 129C560 128 610 128 640 128V160C580 164 520 178 462 200C380 222 200 232 0 236Z", lx: 150, ly: 190, rec: "weak", x: "Beneath the deep fascia. Drawn, not measured. An injection here is too deep." },
      { id: "occ", t: "bone", n: "Occipital bone and mastoid process", l: "BONE", k: "path", d: "M0 238C200 236 380 226 462 204C520 182 580 166 640 162V400H0Z", cortex: "M0 238C200 236 380 226 462 204C520 182 580 166 640 162", lx: 330, ly: 290, x: "The mastoid rises laterally. Depth drawn, not measured.", hit: ["Bone", "Stop. The tip is on bone, far too deep. Withdraw into the subcutaneous tissue."] },
      { id: "oa", t: "artery", n: "Occipital artery", l: "OA", k: "circle", cx: 46, cy: 110, r: 12, lx: 60, ly: 140, avoid: 1, rec: "weak", x: "About 2.5 cm medial to the lesser occipital nerve over the occiput. Palpate it, or find it with colour Doppler.", c: 3 },
      { id: "lon", t: "nerve", n: "Lesser occipital nerve", l: "LON", k: "circle", cx: 431, cy: 100, r: 9, lx: 431, ly: 76, rec: "strong", target: 1, m: "The skin of the scalp behind the ear", s: "No twitch expected: a skin branch here", x: "From C2 and C3. It runs up along the posterior border of sternocleidomastoid, pierces the deep fascia near the skull and supplies the scalp behind the ear. It lies about 7 cm lateral to the external occipital protuberance.", c: 3,
        r3: SENS("Lesser occipital nerve (C2, C3) → scalp behind the ear", "Numbness of the scalp behind the ear.", "head") }
    ],
    groove: BE_GROOVE, zones: BE_ZONES("behind the ear"),
    targetNote: "This is the target: under the skin, behind the ear, over the lesser occipital nerve.",
    la: { "in": [454, 98, 50, 12], ex: [454, 98, 50, 12] },
    consensus: CONS, recLab: RECLAB, refs: REF(37), pressNote: PRESS, noStim: 1, stimNote: STIM,
    avoidNote: "Palpate the occipital artery first. It lies medial to the nerve here.",
    wrongNote: WRONG,
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance a little into the subcutaneous tissue.", triZ: [],
      z: { mus: ["The fluid swells in the muscle attachments, beneath the deep fascia. Too deep: withdraw into the subcutaneous tissue.", 18, 10] },
      deep: "Beneath the deep fascia: too deep. The nerve runs superficial to it here. Withdraw.",
      medial: [220, "Medial, towards the occipital artery and the greater occipital nerve beyond it. In one landmark technique the needle is turned laterally from the greater occipital injection to include the lesser occipital nerve." + c(3)],
      far: [64, "Under the skin, but away from the nerve. Move towards it."],
      good: { "in": "The fluid spreads under the skin over the lesser occipital nerve.", ex: "The fluid spreads under the skin behind the ear." },
      tail: "Its main trunk lay on average 7 cm lateral to the external occipital protuberance in 12 cadavers.",
      refuse: REFUSE
    },
    cover: COVER({ nerves: { "Lesser occipital and great auricular nerves (C2, C3)": "part" }, body: "head", cd: [3, 37],
      dermL: [["LON", "Scalp behind the ear", "yes"]],
      level: ["Behind the ear", "The nerve can be injected about 1 cm above the mastoid tip, 7 cm lateral to the external occipital protuberance and about 2.5 cm lateral to the occipital artery.", 3] }),
    steps: [
      { to: 14, say: "The needle enters at the lateral end, just under the skin. This picture is a schematic, not an ultrasound image." },
      { to: 90, say: "It stays in the subcutaneous connective tissue, above the deep fascia.", hold: 3000 },
      { to: "L", say: "The tip lies under the skin over the lesser occipital nerve, about 7 cm lateral to the external occipital protuberance (references 3, 37).", hold: 3000 },
      { say: "Aspirate, then inject 2 mL. The fluid spreads under the skin over the nerve.", inject: 1, vol: 2, hold: 4000 },
      { say: "In one landmark technique this nerve is reached by turning the needle laterally from the greater occipital injection.", hold: 4000 },
      { say: "Now try it yourself: push through the deep fascia to see what lies beneath, then use Nerve, above the image, to move on.", hold: 3400 }
    ]
  };

  R.scalp_gan = {
    title: "Scalp block: mastoid branch of the great auricular nerve, subcutaneous infiltration (schematic)",
    scanTitle: "Schematic transverse section over the right mastoid, about 1 cm above its tip (not an ultrasound image)",
    mm: 0.065, entry: [640, 58], target: [308, 96], ori: ["Medial", "Lateral"],
    alts: ALTS, altLabel: "Nerve", coverVol: 0.8, injScale: 0.2,
    sv: { region: "Behind the right ear", view: { body: "head" }, level: ["One of six sites", "Use Nerve, above the image, to move round the scalp. This view is a schematic: no verified ultrasound technique was found at this level.", 3] },
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. This is a subcutaneous infiltration: the needle should cross no fascia." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. This is a subcutaneous infiltration: the needle should cross no fascia." },
      { id: "df", n: DF.n, d: BE_FAS, res: 12, t: DF.t }
    ],
    shapes: [
      { id: "scm", t: "muscle", n: "Sternocleidomastoid attachment", l: "SCM", k: "path", d: "M0 131C160 131 320 130 480 129C560 128 610 128 640 128V150C520 152 300 156 0 160Z", lx: 120, ly: 146, rec: "weak", x: "The tendon of sternocleidomastoid on the mastoid, beneath the deep fascia. Drawn, not measured." },
      { id: "mast", t: "bone", n: "Mastoid process", l: "MAST", k: "path", d: "M0 162C300 158 520 154 640 152V400H0Z", cortex: "M0 162C300 158 520 154 640 152", lx: 470, ly: 230, x: "Bone, close beneath the skin here. Depth drawn, not measured.", hit: ["Mastoid", "Stop. The tip is on the mastoid. Withdraw into the subcutaneous tissue."] },
      { id: "gan", t: "nerve", n: "Great auricular nerve, mastoid branch", l: "GAN", k: "circle", cx: 277, cy: 100, r: 8, lx: 277, ly: 76, rec: "strong", target: 1, m: "The skin behind the ear, over the mastoid", s: "No twitch expected: a skin branch here", x: "Present in some people. Where it was present in 12 cadavers, it lay a mean 9 cm lateral to the external occipital protuberance and 1 cm above the mastoid tip. The main nerve is blocked in the neck, at the nerve point (HN-01).", c: 37,
        r3: SENS("Great auricular nerve (C2, C3), mastoid branch → skin behind the ear", "Numbness behind the ear.", "head") }
    ],
    groove: BE_GROOVE, zones: BE_ZONES("over the mastoid"),
    targetNote: "This is the target: under the skin over the mastoid, about 1 cm above its tip.",
    la: { "in": [300, 98, 50, 12], ex: [300, 98, 50, 12] },
    consensus: CONS, recLab: RECLAB, refs: REF(37), pressNote: PRESS, noStim: 1, stimNote: STIM,
    avoidNote: "The mastoid is close beneath the skin. Keep the tip superficial.",
    wrongNote: WRONG,
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance a little into the subcutaneous tissue.", triZ: [],
      z: { scm: ["The fluid swells in the tendon of sternocleidomastoid. Too deep: withdraw into the subcutaneous tissue.", 18, 8] },
      deep: "Beneath the deep fascia: too deep. Withdraw.",
      far: [64, "Under the skin, but away from the nerve. Move towards it."],
      good: { "in": "The fluid spreads under the skin over the mastoid branch of the great auricular nerve.", ex: "The fluid spreads under the skin over the mastoid." },
      tail: "Where present, this branch lay on average 9 cm lateral to the external occipital protuberance and 1 cm above the mastoid tip.",
      refuse: REFUSE
    },
    cover: COVER({ nerves: { "Lesser occipital and great auricular nerves (C2, C3)": "part" }, body: "head", cd: [37],
      dermL: [["GAN", "Behind the ear, from the mastoid branch where it exists", "part"]],
      level: ["Over the mastoid", "Only the mastoid branch is reached here, where it exists. The main nerve is blocked in the neck at the nerve point: see the superficial cervical plexus block (HN-01).", 37] }),
    steps: [
      { to: 14, say: "The needle enters at the lateral end, just under the skin. This picture is a schematic, not an ultrasound image." },
      { to: 120, say: "It stays in the subcutaneous connective tissue. The mastoid is close beneath.", hold: 3000 },
      { to: "L", say: "The tip lies under the skin over the mastoid branch of the great auricular nerve, about 1 cm above the mastoid tip (reference 37).", hold: 3000 },
      { say: "Inject 1 mL after aspiration (reference 57). The fluid spreads under the skin over the branch.", inject: 1, vol: 1, hold: 4000 },
      { say: "This branch is not always present. The main nerve is blocked in the neck, at the nerve point.", hold: 4000 },
      { say: "Now try it yourself: use Nerve, above the image, to move round the scalp.", hold: 3400 }
    ]
  };

  /* ---------- 6. Greater occipital at the superior nuchal line ---------- */
  var APO = "M0 196C140 198 300 204 440 206C520 207 580 206 640 204";
  R.scalp_gon = {
    title: "Scalp block: greater occipital nerve at the superior nuchal line, in plane from lateral",
    scanTitle: "Sonoanatomy at the right superior nuchal line (transverse)",
    mm: 0.05, entry: [640, 62], target: [428, 164], ori: ["Medial (midline)", "Lateral"],
    alts: ALTS, altLabel: "Nerve", coverVol: 2, injScale: 0.5,
    sv: { region: "Back of the head, right side", view: { body: "occiput" }, level: ["One of six sites", "Use Nerve, above the image, to move round the scalp. The proximal approach at C2 is a separate page (HN-03).", 35] },
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin. At the superior nuchal line the nerve has already come through the aponeurosis: the injection is above it." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin. At the superior nuchal line the nerve has already come through the aponeurosis: the injection is above it." },
      { id: "apo", n: "Aponeurosis between trapezius and sternocleidomastoid", d: APO, res: 14, t: "The fascia joining the skull attachments of trapezius and sternocleidomastoid. In 62.5% of cadaver sides the nerve pierced this fascia; in the rest it pierced trapezius itself (reference 36)." }
    ],
    shapes: [
      { id: "nm", t: "muscle", n: "Muscle attachments at the superior nuchal line (trapezius, semispinalis capitis)", l: "MUS", k: "path", d: "M40 202C140 202 300 208 440 210C520 211 580 210 640 208V246C500 250 300 252 100 250C70 240 50 224 40 202Z", lx: 300, ly: 232, rec: "weak", x: "Beneath the aponeurosis. Drawn, not measured. An injection here is deeper than the nerve." },
      { id: "occ", t: "bone", n: "Occipital bone and external occipital protuberance", l: "BONE", k: "path", d: "M0 214C30 214 60 240 100 252C300 254 500 252 640 248V400H0Z", cortex: "M0 214C30 214 60 240 100 252C300 254 500 252 640 248", lx: 520, ly: 300, rec: "weak", x: "The protuberance is the midline landmark. Bone depth drawn, not measured.", hit: ["Occipital bone", "Stop. The tip is on bone, deeper than the nerve. Withdraw to the plane of the nerve."] },
      { id: "oa", t: "artery", n: "Occipital artery", l: "OA", k: "circle", cx: 540, cy: 184, r: 16, lx: 560, ly: 156, avoid: 1, rec: "strong", x: "Beside the nerve: a mean 1.5 mm from it on ultrasound in volunteers. Which side it lies on varies, so check with colour Doppler.", c: 34 },
      { id: "ton", t: "nerve", n: "Third occipital nerve", l: "TON", k: "circle", cx: 60, cy: 104, r: 10, lx: 72, ly: 84, rec: "weak", m: "The skin below the superior nuchal line, near the midline", s: "No twitch expected: a skin branch here", x: "The superficial medial branch of the C3 posterior ramus. It lay a mean 3 mm lateral to the external occipital protuberance in cadavers. It is not targeted by this injection.", c: 37,
        r3: SENS("Third occipital nerve (C3 posterior ramus) → skin below the superior nuchal line, near the midline", "Numbness near the midline below the superior nuchal line.", "occiput") },
      { id: "gon", t: "nerve", n: "Greater occipital nerve", l: "GON", k: "duo", a: [444, 182, 14], b: [480, 182, 14], cx: 462, cy: 182, r: 14, lx: 462, ly: 218, rec: "strong", target: 1, m: "Most of the skin of the back of the scalp, up to the vertex", s: "No twitch expected: a skin branch here", x: "From the medial branch of the C2 posterior ramus. On ultrasound it is a flat oval. In volunteers it lay 6.8 mm deep and 23 mm from the external occipital protuberance.", c: 34,
        r3: SENS("Greater occipital nerve (C2) → back of the scalp up to the vertex", "Numbness of the back of the scalp on that side.", "occiput", "At the superior nuchal line it is a skin branch. Nearer its origin it sends small branches into semispinalis capitis: see the greater occipital nerve page (HN-03).") }
    ],
    groove: "M0 56H640V204C580 206 520 207 440 206C300 204 140 198 0 196Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal."],
      groove: ["Subcutaneous tissue at the superior nuchal line", "The plane of the greater occipital nerve and the occipital artery, above the aponeurosis."],
      deep: ["Beneath the aponeurosis", "Deeper than the nerve at this level. Withdraw to the plane of the nerve and artery."]
    },
    targetNote: "This is the target: beside the greater occipital nerve, above the aponeurosis, away from the occipital artery.",
    la: { "in": [450, 172, 46, 13], ex: [450, 172, 46, 13] },
    consensus: CONS, recLab: RECLAB, refs: REF(34), pressNote: PRESS, noStim: 1, stimNote: STIM,
    avoidNote: "Before the needle goes in, find the occipital artery with colour Doppler. It lies within about 2 mm of the nerve (reference 34).",
    wrongNote: WRONG,
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. The nerve lies 6 to 8 mm deep." + c(34) + c(35), triZ: [],
      z: { nm: ["The fluid swells in the muscle attachments beneath the aponeurosis. Deeper than the nerve here: withdraw.", 18, 10] },
      deep: "Beneath the aponeurosis, deeper than the nerve at this level. Withdraw to the plane of the nerve and artery.",
      medial: [220, "Medial, towards the midline. The third occipital nerve lies about 3 mm from the protuberance; the greater occipital nerve is about 2 cm out." + c(37) + c(34)],
      far: [64, "In the right plane, but away from the nerve. Move towards it."],
      good: { "in": "The fluid spreads around the greater occipital nerve, above the aponeurosis.", ex: "The fluid spreads around the nerve." },
      tail: "In volunteers the nerve lay 6.8 mm deep, 23 mm from the external occipital protuberance and 1.5 mm from the occipital artery.",
      refuse: REFUSE
    },
    cover: COVER({ nerves: { "Greater occipital nerve (C2)": "yes" }, body: "occiput", cd: [3, 37],
      dermL: [["GON", "Most of the back of the scalp, up to the vertex", "yes"], ["TON", "Skin below the superior nuchal line near the midline (third occipital nerve): not targeted here", "no"]],
      level: ["Superior nuchal line", "The classic site. In cadavers, dye stained the nerve in 16 of 20 injections here and 20 of 20 at C2, more proximally. The C2 approach is a separate page (HN-03).", 35] }),
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, and runs medially just under the skin." },
      { to: 100, say: "It passes above the occipital artery, which lies just lateral to the nerve here. Colour Doppler shows it.", hold: 3200 },
      { to: "L", say: "The tip lies beside the greater occipital nerve, a flat oval just above the aponeurosis, 6 to 8 mm deep (references 34, 35).", hold: 3000 },
      { say: "Aspirate, then inject 2.5 mL against low pressure: 2 to 2.5 mL in one awake craniotomy series (reference 48). The fluid surrounds the nerve.", inject: 1, vol: 2.5, hold: 4000 },
      { say: "The artery is often beside the nerve: in cadavers the two pierced the fascia in the same sector in 52% (reference 36). Aspirate before each injection.", hold: 4200 },
      { say: "Now try it yourself: push through the aponeurosis to see what lies beneath, then use Nerve, above the image, to move round the scalp.", hold: 3400 }
    ]
  };
  ["so", "zt", "at", "gan", "lon", "gon"].forEach(function (k) { R["scalp_" + k].svFigOff = SV[k](R["scalp_" + k]); });
})();
