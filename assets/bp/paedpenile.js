/* NORA² paediatric dorsal penile nerve block: two block ids linked by alts ("Plane"), so that the two published planes can be compared.
   paedpenile    beneath Buck's fascia, beside the dorsal artery and nerve: RA-UK Plan A Paeds poster (2023), the ESRA-endorsed
                 Paediatric Plan A sheet (2024), Zadrazil 2023 (ref 10) and Marhofer 2025 (ref 42).
   paedpenilesp  the subpubic space, beneath Scarpa's fascia and above Buck's fascia: Dalens 1989 (ref 1) and the first ultrasound
                 description, Sandeman 2007 (ref 3).
   Reference numbers are those on paediatric-penile.html. Draft awaiting clinical sign-off (6 December 2026); reworked after the
   scoping review of 6 December 2026 (docs/nora2-ai/reviews/paediatric-abdominal-penile-scoping-review.md).
   View: transverse at the base of the penis, probe on the dorsal surface just below the pubic symphysis, needle in plane from the side.
   Child about 6 years, 20 kg (Zadrazil 2023: mean age 73 months, median weight 24 kg). Scale: mm 0.0594 = a 38 mm field.
   No study has measured these depths in children: every depth in this drawing is schematic, and the page says so.
   Relationships: nerves beneath Buck's fascia, the most lateral of the deep dorsal vein, dorsal artery and nerve (ref 10, cadavers);
   nerves fanning from the 11 and 1 o'clock positions (refs 19, 20, fetal specimens). Sources differ on whether the midline divides
   the space: two compartments in the landmark descriptions and the RA-UK poster; no limiting septum in three cadavers (ref 10).
   Doses (both ids give 0.5 mg/kg in all, the figure on which the RA-UK poster and the Vienna group agree; sources differ, and the
   player says so): beneath Buck's, levobupivacaine 0.25% 0.1 mL/kg each side (RA-UK poster); subpubic, bupivacaine 0.5% 0.1 mL/kg
   in all, 0.05 mL/kg each side (Dalens 1989 as read by Marhofer 2025; the abstract does not say whether per side).
   Original schematic, not an ultrasound image. */
(function () {
  var BP = window.NORA_BP = window.NORA_BP || {};
  var ALTS = [["paedpenile", "Beneath Buck's fascia"], ["paedpenilesp", "Subpubic space"]];
  var SENS = "No motor response: a sensory nerve";
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). The coverage shown follows the sources cited on this page and has not yet been reviewed. The skin map has no separate territory for the dorsal nerve of the penis: the pale area is the whole pudendal territory, marked 'partly' because this block reaches only its penile part.";
  var DN = { cap: SENS, who: "Dorsal nerve of the penis (pudendal nerve) → skin of the shaft and glans", re: "^nomuscle$", view: { body: "groin" }, mus: [],
    palsy: "numbness of the penis. Haematoma, urethral injury and ischaemia of the glans have been reported after penile block." };
  var RECLAB = { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] };
  /* shared geometry */
  function f1(v) { return Math.round(v * 10) / 10; }
  function cr(P, n) { n = n || 6; var o = [], i, k; for (i = 0; i < P.length - 1; i++) { var a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || P[i + 1];
      for (k = 0; k < n; k++) { var t = k / n, t2 = t * t, t3 = t2 * t;
        o.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
          0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } }
    o.push(P[P.length - 1]); return o; }
  function pl(P) { return P.map(function (p, i) { return (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); }).join(""); }
  /* Buck's fascia over the dorsum: above the dorsal nerves (top 192), arteries (200) and deep dorsal vein (218), then down the sides of the corpora */
  var BUCK = cr([[0, 398], [120, 340], [160, 290], [172, 262], [186, 232], [206, 210], [226, 194], [244, 185], [264, 188], [284, 193], [304, 201], [320, 205],
    [336, 201], [356, 193], [376, 188], [396, 185], [414, 194], [434, 210], [454, 232], [468, 262], [480, 290], [520, 340], [640, 398]]);
  var BUCKD = pl(BUCK), BUCKMID = BUCK.filter(function (p) { return p[0] >= 150 && p[0] <= 490; });
  var SCARPA = "M0 94C120 93 240 92 320 92C400 92 520 93 640 94";
  var bfBand = pl(BUCKMID) + pl(BUCKMID.slice().reverse().map(function (p) { return [p[0], p[1] + 4]; })).replace("M", "L") + "Z";
  var CORP = "Erectile tissue inside its tunica albuginea. Buck's fascia covers both corpora and encloses the dorsal vessels and nerves.";
  function shapes(extra) {
    return [
      { feel: ["Firm, rubbery: the tunica of the corpus cavernosum. Withdraw", 0.65, "hard"], organ: ["#9A4A55", "#5A1F28"], id: "ccr", t: "muscle", n: "Right corpus cavernosum", l: "CC", k: "ellipse", cx: 250, cy: 270, rx: 72, ry: 60, lx: 230, ly: 290, rec: "strong", c: 9, x: CORP },
      { feel: ["Firm, rubbery: the tunica of the corpus cavernosum. Withdraw", 0.65, "hard"], organ: ["#9A4A55", "#5A1F28"], id: "ccl", t: "muscle", n: "Left corpus cavernosum", l: "CC", k: "ellipse", cx: 390, cy: 270, rx: 72, ry: 60, lx: 410, ly: 290, rec: "strong", c: 9, x: CORP },
      { feel: ["Stop: the corpus spongiosum, around the urethra", 0.5, "hard"], organ: ["#A85A62", "#5A1F28"], id: "cs", t: "muscle", n: "Corpus spongiosum and urethra", l: "CS", k: "ellipse", cx: 320, cy: 388, rx: 46, ry: 30, lx: 320, ly: 384, avoid: 1, rec: "weak", c: 14,
        x: "The ventral erectile body, around the urethra. Two urethral injuries were recorded in 3909 penile blocks in one review." },
      { feel: ["Firm: the suspensory ligament in the midline", 0.6, "hard"], id: "sl", t: "bone", n: "Suspensory ligament of the penis", l: "SL", k: "path", d: "M316 96H324V200H316Z", lx: 336, ly: 120, rec: "weak", c: 1,
        x: "The midline ligament from the pubic symphysis to the dorsum of the penis. Sources differ on whether it divides the space: the landmark descriptions and the RA-UK poster treat the two sides as separate; in three cadavers no septum limited spread across the midline.",
        hit: ["Suspensory ligament", "The tip is in the midline ligament. Withdraw and redirect to one side of the midline."] },
      { id: "ddv", t: "vein", n: "Deep dorsal vein of the penis", l: "DDV", k: "ellipse", cx: 320, cy: 228, rx: 12, ry: 10, lx: 320, ly: 252, avoid: 1, rec: "strong", c: 10,
        x: "In the midline beneath Buck's fascia, between the two dorsal arteries. Blood on aspiration means the tip is in a vessel: withdraw and reposition." },
      { id: "dar", t: "artery", n: "Right dorsal artery of the penis", l: "DA", k: "circle", cx: 284, cy: 206, r: 6, lx: 284, ly: 222, avoid: 1, rec: "strong", c: 10,
        x: "Beneath Buck's fascia, between the deep dorsal vein and the dorsal nerve. The nerve is often not seen, so the ultrasound sheets aim to surround this artery." },
      { id: "dal", t: "artery", n: "Left dorsal artery of the penis", l: "DA", k: "circle", cx: 356, cy: 206, r: 6, lx: 356, ly: 222, avoid: 1, rec: "strong", c: 10,
        x: "Beneath Buck's fascia, between the deep dorsal vein and the dorsal nerve. The nerve is often not seen, so the ultrasound sheets aim to surround this artery." },
      { id: "dnr", t: "nerve", n: "Right dorsal nerve of the penis", l: "DN", k: "circle", cx: 244, cy: 200, r: 8, lx: 236, ly: 222, bright: 1, rec: "strong", c: 10,
        m: "the skin of the shaft and glans of the penis", s: "No twitch: a sensory nerve",
        x: "A branch of the pudendal nerve. In three cadavers it lay beneath Buck's fascia, the most lateral of the deep dorsal vein, dorsal artery and nerve.", r3: DN },
      { id: "dnl", t: "nerve", n: "Left dorsal nerve of the penis", l: "DN", k: "circle", cx: 396, cy: 200, r: 8, lx: 404, ly: 222, bright: 1, target: 1, rec: "strong", c: 10,
        m: "the skin of the shaft and glans of the penis", s: "No twitch: a sensory nerve",
        x: "A branch of the pudendal nerve. In three cadavers it lay beneath Buck's fascia, the most lateral of the deep dorsal vein, dorsal artery and nerve.", r3: DN }
    ].concat(extra || []);
  }
  var COVER = {
    nerves: { "Pudendal nerve (S2 to S4)": "part" }, skinTitle: "Cutaneous nerves",
    dermL: [["Dorsal nerves", "Shaft of the penis and the glans: the dorsal nerves of the penis, branches of the pudendal nerve", "yes"],
      ["Base, ventral", "The base and the frenulum can also be supplied by the ilioinguinal and genitofemoral nerves and a perineal branch: a subcutaneous ring or ventral wheal may be needed", "part"],
      ["Pudendal", "Scrotum and perineum: other branches of the pudendal nerve, not reached", "no"]],
    groups: [],
    myoTitle: "Motor block: none",
    myo: [["Dorsal nerves", "None", "Skin nerves: they supply no muscle", "no"], ["Legs", "Walking", "Not affected: leg weakness is a reason some prefer this block to a caudal for day cases", "no"]],
    myoNote: "No muscle is tinted: the dorsal nerves of the penis are skin nerves.",
    osteo: [["No bone or joint: a skin block", "no"]],
    bones: {},
    view: { body: "groin" }, peel: { c: [0, -175, 855], r: 150, rg: "trunkleg", x: 400 }, bilat: true,
    level: ["Both sides", "Each half of the penis has its own dorsal nerve. Both techniques treat each side; the base and frenulum may need a subcutaneous ring or ventral wheal as well.", 1],
    cites: { derm: [1, 3, 10, 43], myo: [4] }, note: NOTE };
  var SV = { region: "Penis and perineum", view: { body: "groin" }, blockView: { body: "groin" },
    level: ["Terminal branches of the pudendal nerve", "The dorsal nerves of the penis are terminal branches of the pudendal nerve. They are skin nerves: no muscle is blocked.", 10] };
  var DOP = "Scan with colour Doppler before the needle goes in: the dorsal arteries and the deep dorsal vein lie beside the nerves, beneath Buck's fascia.";

  /* ---------- paedpenile: beneath Buck's fascia ---------- */
  BP.paedpenile = {
    title: "Dorsal penile nerve block beneath Buck's fascia",
    alts: ALTS, altLabel: "Plane",
    entry: [640, 48], target: [372, 196], mm: 0.0594, ori: ["Right", "Left"],
    scanTitle: "Schematic sonoanatomy, base of the penis: child about 6 years (20 kg), 38 mm linear probe. Depths are not measured in children",
    recLab: RECLAB, noStim: 1, no3d: 1, injScale: 0.5,
    stimNote: "The dorsal nerves of the penis are sensory: there is no twitch to seek. With landmarks the needle is felt to pop through the fascia; with ultrasound the spread is watched.",
    pressNote: "No study has measured injection pressure at the dorsal nerves of the penis",
    dopNote: DOP,
    fascia: [
      { id: "inv", n: "Membranous layer (Scarpa's fascia)", d: SCARPA, t: "The deep layer of the subcutaneous tissue. Beneath it lies the subpubic space, the fat between this layer and Buck's fascia." },
      { id: "pre", n: "Buck's fascia (deep fascia of the penis)", d: BUCKD,
        t: "It covers both corpora and encloses the dorsal vein, arteries and nerves. In the RA-UK poster technique the needle pops through it; on ultrasound the tip goes through it and stays superficial to the corpus cavernosum." }
    ],
    shapes: shapes(),
    groove: pl(BUCKMID) + "L490 330L150 330Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the side of the probe."],
      subcut: ["Skin and superficial fat", "Above Scarpa's fascia. Advance."],
      tri: ["Subpubic space, above Buck's fascia", "Fat between Scarpa's fascia and Buck's fascia: the plane of the subpubic technique (see the other tab). This technique goes one layer deeper, through Buck's fascia."],
      groove: ["Beneath Buck's fascia", "The target of this technique: beneath Buck's fascia beside the dorsal artery and nerve, superficial to the corpus cavernosum."],
      deep: ["Beyond the corpora", "Too deep. Withdraw to the dorsum, beneath Buck's fascia."]
    },
    zoneNote: {
      ccr: ["bad", "The tip is in a corpus cavernosum, the erectile body. Withdraw: the target lies on its surface. "],
      ccl: ["bad", "The tip is in a corpus cavernosum, the erectile body. Withdraw: the target lies on its surface. "],
      cs: ["bad", "The tip is in the corpus spongiosum, around the urethra. Withdraw. "]
    },
    wrongNote: "Withdraw to the dorsum, beneath Buck's fascia.",
    targetNote: "This is the target: beneath Buck's fascia, between the dorsal artery and the dorsal nerve, superficial to the corpus cavernosum.",
    la: { "in": [362, 200, 50, 8] },
    consensus: "No consensus list of structures exists for this block. These are the structures named in the RA-UK and ESRA-endorsed Plan A sheets and in the cadaver study cited.",
    refs: { dog: 39, last: 40, where: 43, cons: 44 },
    avoidNote: "Before the needle goes in, find and name these. The dorsal arteries and the deep dorsal vein lie beside the nerves beneath Buck's fascia; the corpora lie beneath, and the urethra deeper still.",
    coverVol: 2,
    inj: {
      refuse: "No study has measured injection pressure at the dorsal nerves of the penis. Withdraw slightly before injecting.",
      skin: "A skin wheal only. The target lies deeper, beneath Buck's fascia.",
      tri: "The fluid spreads in the subpubic space, above Buck's fascia: the plane of the subpubic technique. This technique goes through Buck's fascia.", triZ: [],
      z: {
        ccr: ["Do not inject into a corpus cavernosum. Withdraw to its surface, beneath Buck's fascia.", 14, 10],
        ccl: ["Do not inject into a corpus cavernosum. Withdraw to its surface, beneath Buck's fascia.", 14, 10],
        cs: ["Do not inject here: the corpus spongiosum surrounds the urethra. Withdraw.", 12, 8]
      },
      deep: "Too deep. Withdraw to the dorsum, beneath Buck's fascia.",
      far: [110, "The fluid is beneath Buck's fascia but far from the dorsal artery and nerve. Redirect towards the dorsum, beside the artery."],
      good: { "in": "The fluid spreads beneath Buck's fascia around the dorsal artery and nerve, on the surface of the corpus cavernosum." },
      tail: "The RA-UK Plan A poster gives 0.1 mL/kg of levobupivacaine 0.25% for each side, beneath Buck's fascia either side of the suspensory ligament."
    },
    steps: [
      { to: 14, say: "Child about 6 years, 20 kg. Linear probe transverse at the base of the penis, just below the pubic symphysis. Find the corpora, Buck's fascia over them and the dorsal arteries beneath it. The needle enters in plane from the side." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre+3", fas: "pre", hold: 3600 },
      { to: "L", say: "The tip lies beneath Buck's fascia, between the dorsal artery and nerve, superficial to the corpus cavernosum. The nerve is often not seen, so the aim is to surround the artery. Check with colour Doppler and aspirate.", hold: 4200 },
      { say: "Inject 2 mL of plain levobupivacaine 0.25%: 0.1 mL/kg for this side in a 20 kg child, as on the RA-UK Plan A poster. The fluid should spread round the artery and nerve.", inject: 1, vol: 2, hold: 4800 },
      { say: "The other side needs the same 2 mL: a second injection at 2 o'clock in the landmark version, because the two sides rarely communicate (RA-UK poster). With this in-plane approach, advance across above the deep dorsal vein until the fluid reaches the other artery.", hold: 6200 },
      { say: "Sources differ on the dose. RA-UK poster: levobupivacaine 0.25%, 0.1 mL/kg each side, 0.5 mg/kg for both. ESRA-endorsed Plan A sheet: levobupivacaine 0.5%, 0.1 to 0.2 mL/kg in total, 0.5 to 1 mg/kg. ESPA: 0.1 to 0.2 mL/kg of 0.25%, side not stated. Vienna group: bupivacaine 0.5%, 0.1 mL/kg in total, 0.5 mg/kg. The trials gave 0.1 mL/kg of 0.5% without saying whether per side: 1 mg/kg for both if it was. Never add adrenaline.", hold: 9600 },
      { say: "The base and the frenulum may also be supplied by the ilioinguinal, genitofemoral and perineal nerves: a subcutaneous ring or ventral wheal may be needed. Count it in the total dose.", hold: 5200 },
      { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
    ],
    sv: SV, cover: COVER
  };

  /* ---------- paedpenilesp: the subpubic space (Dalens 1989; Sandeman 2007) ---------- */
  BP.paedpenilesp = {
    title: "Dorsal penile nerve block via the subpubic space",
    alts: ALTS, altLabel: "Plane",
    entry: [640, 48], target: [432, 168], mm: 0.0594, ori: ["Right", "Left"],
    scanTitle: "Schematic sonoanatomy, base of the penis: child about 6 years (20 kg), 38 mm linear probe. Depths are not measured in children",
    recLab: RECLAB, noStim: 1, no3d: 1, injScale: 0.5,
    stimNote: "The dorsal nerves of the penis are sensory: there is no twitch to seek. The landmark technique relies on a give through Scarpa's fascia.",
    pressNote: "No study has measured injection pressure at the dorsal nerves of the penis",
    dopNote: DOP,
    fascia: [
      { id: "inv", n: "Skin (dermis)", d: "M0 60C200 59 440 59 640 60", t: "The skin at the base of the penis. The needle gives once it is through." },
      { id: "pre", n: "Membranous layer (Scarpa's fascia)", d: SCARPA,
        t: "The give of the landmark technique: the needle passes through it into the subpubic space, either side of the midline ligament." }
    ],
    shapes: shapes([
      { feel: ["Firm: Buck's fascia. The subpubic technique stops above it", 0.55, "hard"], id: "bf", t: "bone", n: "Buck's fascia (deep fascia of the penis)", l: "BUCK'S", k: "path", d: bfBand, lx: 168, ly: 250, rec: "strong", c: 2,
        x: "It covers the corpora and encloses the dorsal vessels and nerves. In this technique the fluid is placed above it and must reach the nerves through it; the ultrasound technique in the other tab goes through it.",
        hit: ["Buck's fascia", "The tip is on Buck's fascia. In the subpubic technique the injection goes just above it; going through it is the other technique."] }
    ]),
    groove: "M0 98H640V398" + pl(BUCK.slice().reverse()).replace("M", "L").replace(/^L640 398/, "") + "Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters in plane from the side of the probe."],
      subcut: ["Skin", "The outer layer."],
      tri: ["Subcutaneous fat, above Scarpa's fascia", "Too superficial: this is above the layer that bounds the subpubic space. Advance through Scarpa's fascia."],
      groove: ["Subpubic space, beneath Scarpa's fascia", "The target space of this technique: fat beneath the membranous layer and above Buck's fascia, where the dorsal nerves run before they enter the penis."],
      deep: ["Beneath Buck's fascia", "Deeper than this technique aims: the dorsal vessels and nerves lie here. Injecting here is the technique in the other tab."]
    },
    zoneNote: {
      ccr: ["bad", "The tip is in a corpus cavernosum, the erectile body. Withdraw into the subpubic space. "],
      ccl: ["bad", "The tip is in a corpus cavernosum, the erectile body. Withdraw into the subpubic space. "],
      cs: ["bad", "The tip is in the corpus spongiosum, around the urethra. Withdraw. "]
    },
    wrongNote: "Withdraw into the subpubic space.",
    targetNote: "This is the target: the subpubic space beneath Scarpa's fascia, above Buck's fascia and the dorsal nerve.",
    la: { "in": [420, 176, 80, 16] },
    consensus: "No consensus list of structures exists for this block. These are the structures named in the published techniques.",
    refs: { dog: 39, last: 40, where: 3, cons: 3 },
    avoidNote: "Before the needle goes in, find and name these. The dorsal arteries and the deep dorsal vein lie beside the nerves beneath Buck's fascia; the corpora lie beneath, and the urethra deeper still.",
    coverVol: 1,
    inj: {
      refuse: "No study has measured injection pressure at the dorsal nerves of the penis. Withdraw slightly before injecting.",
      skin: "A skin wheal only. The subpubic space lies deeper, beneath Scarpa's fascia.",
      tri: "The fluid spreads in the subcutaneous fat, above Scarpa's fascia. It does not reach the dorsal nerves.", triZ: [],
      z: {
        ccr: ["Do not inject into a corpus cavernosum. Withdraw into the subpubic space.", 14, 10],
        ccl: ["Do not inject into a corpus cavernosum. Withdraw into the subpubic space.", 14, 10],
        cs: ["Do not inject here: the corpus spongiosum surrounds the urethra. Withdraw.", 12, 8]
      },
      deep: "The fluid is beneath Buck's fascia, beside the dorsal vessels: the plane of the technique in the other tab. Aspirate carefully: the vessels are here.",
      far: [170, "The fluid is in the subpubic space but far from the dorsal nerve. Redirect towards the base of the penis, beside the nerve."],
      good: { "in": "The fluid fills the subpubic space beneath Scarpa's fascia and lies on Buck's fascia over the dorsal nerve." },
      tail: "On ultrasound, local anaesthetic injected beneath Scarpa's fascia either side of the midline was seen to spread down to the deep fascia."
    },
    steps: [
      { to: 14, say: "Child about 6 years, 20 kg. The probe lies across the base of the penis; the needle enters in plane from the side, as in the first ultrasound description. With landmarks it goes in either side of the midline, just below the pubic symphysis." },
      { to: "inv+3", fas: "inv", hold: 2200 },
      { to: "pre+3", fas: "pre", hold: 3400 },
      { to: "L", say: "The tip lies in the subpubic space, above Buck's fascia and the dorsal nerve. Aspirate: in the landmark series venous blood came back in 4 of 100 children, and the needle was reinserted.", hold: 4200 },
      { say: "Inject 1 mL of plain bupivacaine 0.5%: half of 0.1 mL/kg for a 20 kg child, read as the total for both sides.", inject: 1, vol: 1, hold: 4400 },
      { say: "The other compartment gets its own puncture and the second 1 mL. From here the fluid has to reach the nerves through Buck's fascia.", hold: 5000 },
      { say: "Sources differ. Dalens gave 0.1 mL/kg of bupivacaine 0.5% into the two compartments without saying whether per side; one trial gave 0.1 mL/kg of levobupivacaine 0.5% \u201cbilaterally\u201d, also without saying (1 mg/kg in all if per side). Current UK and European sheets inject beneath Buck's fascia: see the other tab.", hold: 8000 },
      { say: "Now try it yourself: drag the needle and see what happens off target.", hold: 3200 }
    ],
    sv: SV, cover: COVER
  };
})();
/* children's pages never show the adult 3D model (Dr Mohanraj, 6 Dec 2026) */
/* ---------- Right-hand panel drawings (svFig): original illustrations of a child's penis at its base, about 6 years and 20 kg.
   Two views for each plane: a transverse section at the base (dorsal surface up) and a paramedian sagittal section (head to the left).
   data-k ids match the player's shapes. Relationships from refs 10, 19 and 20; proportions illustrative. Added 6 December 2026. ---------- */
(function () {
  var BP = window.NORA_BP; if (!BP || !BP.paedpenile) return;
  var SKIN = "#C99A86", FAT = "#DDB564", FAS = "#E8E2D0", NRV = "#F6C445", ART = "#D8402F", VEN = "#3564CC", BONE = "#EFE6CF", LA = "#1FC8B4", ERE = "#9A4A55", ERE2 = "#A85A62";
  function T(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.f ? ' fill="' + o.f + '"' : "") + (o.s ? ' font-size="' + o.s + '"' : "") + (o.w ? ' font-weight="700"' : "") + ">" + t + "</text>"; }
  function K(k, s) { return '<g data-k="' + k + '">' + s + "</g>"; }
  function Ld(x1, y1, x2, y2) { return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#8B96AB" stroke-width=".8" fill="none"/>'; }
  function S(d, c, w, da) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (da ? ' stroke-dasharray="' + da + '"' : "") + ' stroke-linecap="round"/>'; }
  function NDL(x1, y1, x2, y2) { return S("M" + x1 + " " + y1 + "L" + x2 + " " + y2, "#E6EAF2", 2.4) + '<circle cx="' + x2 + '" cy="' + y2 + '" r="2.6" fill="#FFC61A"/>'; }
  function SVG(lab, body) { return '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + lab + '"><rect width="640" height="400" fill="#0B1020"/><g font-family="monospace" font-size="11" fill="#C9D2E3">' + body + "</g></svg>"; }

  function tp(x, y) { return [Math.round((27.6 + 0.82 * x) * 10) / 10, Math.round((43.2 + 0.82 * y) * 10) / 10]; }   /* transverse drawing is scaled 0.82 to leave a label column */
  function LDp(a, b) { return Ld(a[0], a[1], b[0], b[1]); }
  function KEY(x, y, sw, lab, col) { return sw + T(x + 26, y + 4, lab, { s: 10, f: col }); }
  function dot(x, y, c, st) { return '<circle cx="' + (x + 10) + '" cy="' + y + '" r="4.5" fill="' + c + '" stroke="' + st + '"/>'; }
  function dash(x, y, c, w, da) { return S("M" + x + " " + y + "H" + (x + 20), c, w, da); }
  /* transverse section at the base: corpora at (262, 240) and (378, 240); Buck's fascia roof at y 158 over the dorsal bundle (coordinates before scaling) */
  function transverse(bf) {
    var buck = "M206 196C222 172 250 160 290 158C306 158 314 160 320 162C326 160 334 158 350 158C390 160 418 172 434 196C452 226 450 268 430 300C410 330 370 352 330 356H310C270 352 230 330 210 300C190 268 188 226 206 196Z";
    var d = '<path d="M320 52C440 52 560 110 560 210C560 320 450 384 320 384C190 384 80 320 80 210C80 110 200 52 320 52Z" fill="' + FAT + '" fill-opacity=".4" stroke="' + SKIN + '" stroke-width="6"/>' +
      S("M320 66C430 66 544 118 544 210C544 312 440 370 320 370C200 370 96 312 96 210C96 118 210 66 320 66Z", FAS, 1.8, "7 4") +
      K("sl", '<path d="M315 68H325V156H315Z" fill="' + FAS + '" fill-opacity=".75"/>') +
      K("ccr", '<ellipse cx="262" cy="240" rx="58" ry="52" fill="' + ERE + '" stroke="' + FAS + '" stroke-width="3.2"/>') +
      K("ccl", '<ellipse cx="378" cy="240" rx="58" ry="52" fill="' + ERE + '" stroke="' + FAS + '" stroke-width="3.2"/>') +
      K("cs", '<ellipse cx="320" cy="322" rx="32" ry="26" fill="' + ERE2 + '" stroke="' + FAS + '" stroke-width="1.6"/><path d="M308 322H332" stroke="#3A141B" stroke-width="3" stroke-linecap="round"/>') +
      (bf ? '<g class="spread"><path d="M212 194C228 170 256 160 290 160C306 160 314 162 320 164C326 162 334 160 350 160C384 160 412 170 428 194C410 188 392 186 378 190C360 194 340 192 320 190C300 192 280 194 262 190C248 186 230 188 212 194Z" fill="' + LA + '" fill-opacity=".85"/></g>'
        : '<g class="spread"><ellipse cx="268" cy="126" rx="40" ry="22" fill="' + LA + '" fill-opacity=".8"/><ellipse cx="372" cy="126" rx="40" ry="22" fill="' + LA + '" fill-opacity=".8"/></g>') +
      (bf ? S(buck, FAS, 2.8) : K("bf", S(buck, FAS, 2.8))) +
      K("ddv", '<ellipse cx="320" cy="174" rx="9" ry="8" fill="' + VEN + '" stroke="#1E3A80"/>') +
      K("dar", '<circle cx="292" cy="171" r="5.5" fill="' + ART + '" stroke="#6E1410"/>') + K("dal", '<circle cx="348" cy="171" r="5.5" fill="' + ART + '" stroke="#6E1410"/>') +
      K("dnr", '<circle cx="256" cy="174" r="7" fill="' + NRV + '" stroke="#8A6A10"/>' + S("M250 178C232 188 218 206 212 226M252 180C240 196 232 214 230 232", NRV, 1.3)) +
      K("dnl", '<circle cx="384" cy="174" r="7" fill="' + NRV + '" stroke="#8A6A10"/>' + S("M390 178C408 188 422 206 428 226M388 180C400 196 408 214 410 232", NRV, 1.3)) +
      (bf ? NDL(120, 74, 272, 172) + NDL(520, 74, 368, 172) : NDL(130, 70, 270, 128) + NDL(510, 70, 370, 128));
    var g = T(14, 22, "Dorsal penile block · child, about 6 years, 20 kg", { f: "#fff", s: 12 }) + T(626, 22, "transverse section, base of the penis", { a: "end", s: 10 }) + T(626, 36, "dorsal up · patient's right on the left", { a: "end", s: 10 }) +
      '<g transform="translate(27.6 43.2) scale(.82)">' + d + "</g>" +
      T(118, 116, "10 o'clock", { a: "end", s: 10 }) + T(462, 116, "2 o'clock", { s: 10 }) +
      T(290, 66, "suspensory ligament", { a: "middle", s: 10 }) + LDp([290, 70], tp(320, 72)) +
      T(14, 80, "subpubic space", { f: FAT, s: 10 }) + T(14, 92, "(fat)", { f: FAT, s: 10 }) + LDp([96, 86], tp(220, 112)) +
      T(14, 160, "Scarpa's", { s: 10 }) + T(14, 172, "(membranous", { s: 10 }) + T(14, 184, "layer)", { s: 10 }) + LDp([60, 180], tp(110, 170)) +
      T(14, 250, "skin", { s: 10 }) + LDp([42, 247], tp(82, 240)) +
      T(500, 134, "under Buck's fascia:", { s: 10, f: "#8B96AB" }) +
      KEY(500, 150, dot(500, 150, NRV, "#8A6A10"), "dorsal nerve", NRV) + KEY(500, 166, dot(500, 166, ART, "#6E1410"), "dorsal artery", "#FF8A7A") + KEY(500, 182, dot(500, 182, VEN, "#1E3A80"), "deep dorsal vein", "#9DB4F0") +
      T(500, 226, "Buck's fascia", { f: "#fff" }) + LDp(tp(448, 236), [496, 223]) +
      T(500, 262, "tunica albuginea", { s: 10 }) + LDp(tp(434, 262), [496, 259]) +
      T(500, 306, "corpus spongiosum", { s: 10 }) + T(500, 318, "and urethra", { s: 10 }) + LDp(tp(352, 324), [496, 304]) +
      T(tp(262, 0)[0], 238, "corpus", { a: "middle", f: "#fff", s: 10 }) + T(tp(262, 0)[0], 250, "cavernosum", { a: "middle", f: "#fff", s: 10 }) +
      T(14, 390, bf ? "Beneath Buck's fascia, either side of the ligament (RA-UK and ESRA-endorsed Plan A sheets)" : "Subpubic space, above Buck's fascia (Dalens 1989; Sandeman 2007)", { f: LA, s: 10 });
    return '<g data-view="transverse" data-vl="Transverse">' + g + "</g>";
  }
  /* paramedian sagittal: pubic symphysis at the upper left, the shaft running to the right, dorsum up */
  function sagittal(bf) {
    var g = T(14, 22, "Paramedian sagittal section · child, about 6 years", { f: "#fff", s: 12 }) + T(626, 22, "head to the left · dorsum up", { a: "end", s: 10 }) +
      '<path d="M0 54C70 56 140 66 190 86C240 106 286 124 340 130H640V318H380C340 318 306 330 282 352C262 370 236 384 210 394H0Z" fill="' + FAT + '" fill-opacity=".38"/>' +
      S("M0 54C70 56 140 66 190 86C240 106 286 124 340 130H640", SKIN, 5) + S("M640 318H380C340 318 306 330 282 352C262 370 236 384 210 394", SKIN, 5) +
      S("M0 72C70 74 138 84 186 104C230 122 282 140 340 144H640", FAS, 1.8, "7 4") +
      '<path d="M60 120C88 104 126 108 140 132C154 160 150 204 132 236C116 262 86 268 66 252C44 234 38 150 60 120Z" fill="' + BONE + '"/>' + T(96, 184, "pubic", { a: "middle", f: "#0B1020", s: 10 }) + T(96, 196, "symphysis", { a: "middle", f: "#0B1020", s: 10 }) +
      K("sl", '<path d="M136 128C176 136 214 150 246 170L238 178C206 160 170 148 134 140Z" fill="' + FAS + '" fill-opacity=".55"/>') +
      K("ccr ccl", '<path d="M150 262C190 222 250 198 330 194H640V262H330C270 264 214 280 176 306C160 318 146 300 150 262Z" fill="' + ERE + '" stroke="' + FAS + '" stroke-width="3"/>') +
      K("cs", '<path d="M232 300C270 282 320 272 380 272H640V308H380C330 308 290 316 262 330C238 342 222 322 232 300Z" fill="' + ERE2 + '" stroke="' + FAS + '" stroke-width="1.4"/>' + S("M262 314C300 300 340 292 640 292", "#3A141B", 2.4)) +
      (bf ? '<g class="spread"><path d="M184 228C220 200 274 184 340 181H486C494 183 494 191 486 192H340C284 195 236 208 196 236Z" fill="' + LA + '" fill-opacity=".85"/></g>'
        : '<g class="spread"><path d="M148 140C186 148 222 160 252 176C262 166 270 154 268 142C250 128 220 118 180 112C160 112 148 124 148 140Z" fill="' + LA + '" fill-opacity=".8"/></g>') +
      (bf ? S("M168 238C210 204 270 182 340 178H640", FAS, 2.6) : K("bf", S("M168 238C210 204 270 182 340 178H640", FAS, 2.6))) +
      K("dar dal", S("M118 280C150 250 196 216 250 198C290 189 320 188 360 188H640", ART, 2.2)) +
      K("dnr dnl", S("M110 290C144 256 190 222 246 202C288 190 318 185 360 184H640", NRV, 2.8)) +
      (bf ? NDL(232, 102, 300, 186) : NDL(232, 102, 238, 150)) +
      T(244, 96, "needle, just below the symphysis", { s: 10 }) +
      T(150, 60, "skin", { s: 10 }) +
      T(14, 44, "suspensory ligament", { s: 10 }) + Ld(60, 48, 182, 142) +
      T(330, 166, "subpubic space", { f: FAT, s: 10 }) + Ld(326, 162, 262, 152) +
      KEY(440, 52, dash(440, 52, FAS, 1.8, "7 4"), "membranous layer (Scarpa's)") + KEY(440, 68, dash(440, 68, FAS, 2.6), "Buck's fascia", "#fff") +
      KEY(440, 84, dash(440, 84, NRV, 2.8), "dorsal nerve", NRV) + KEY(440, 100, dash(440, 100, ART, 2.2), "dorsal artery", "#FF8A7A") +
      T(430, 236, "corpus cavernosum", { a: "middle", f: "#fff" }) + T(500, 286, "corpus spongiosum, urethra", { a: "middle", f: "#fff", s: 10 }) +
      T(300, 384, "scrotum", { s: 10 }) +
      T(632, 360, bf ? "Fluid spreads beneath Buck's fascia" : "Fluid fills the subpubic space,", { a: "end", f: LA, s: 10 }) + T(632, 374, bf ? "along the dorsal nerve and artery" : "above Buck's fascia", { a: "end", f: LA, s: 10 });
    return '<g data-view="sagittal" data-vl="Sagittal" style="display:none">' + g + "</g>";
  }
  BP.paedpenile.svFig = { svg: SVG("Child's penis at its base, block beneath Buck's fascia: a transverse section showing skin, Scarpa's fascia, the subpubic fat with the suspensory ligament in the midline, Buck's fascia over the deep dorsal vein, dorsal arteries and dorsal nerves, the corpora cavernosa and the corpus spongiosum, with needles at 10 and 2 o'clock ending beneath Buck's fascia; and a paramedian sagittal section showing the pubic symphysis, the subpubic space and the dorsal nerve running beneath Buck's fascia", transverse(1) + sagittal(1)),
    cap: "Child about 6 years, 20 kg. Transverse: section at the base of the penis, dorsal surface up, patient's right on the left. Sagittal: just beside the midline, head to the left. Fluid beneath Buck's fascia, around the dorsal arteries and nerves. Relationships from cadaver and fetal studies (refs 10, 19, 20); depths not measured in children: proportions illustrative. Original illustration, not to scale." };
  if (BP.paedpenilesp) BP.paedpenilesp.svFig = { svg: SVG("Child's penis at its base, block via the subpubic space: a transverse section showing skin, Scarpa's fascia, the subpubic fat either side of the suspensory ligament, Buck's fascia over the dorsal vessels and nerves, the corpora cavernosa and corpus spongiosum, with needles at 10 and 2 o'clock ending in the subpubic fat above Buck's fascia; and a paramedian sagittal section showing the subpubic space bounded by the symphysis, Scarpa's fascia and Buck's fascia", transverse(0) + sagittal(0)),
    cap: "Child about 6 years, 20 kg. Transverse: section at the base of the penis, dorsal surface up, patient's right on the left. Sagittal: just beside the midline, head to the left. Fluid in the subpubic space, above Buck's fascia, either side of the midline ligament. Depths not measured in children: proportions illustrative. Original illustration, not to scale." };
})();
["paedpenile", "paedpenilesp"].forEach(function (k) { if (window.NORA_BP[k]) window.NORA_BP[k].child = 1; });
