/* NORA² block player: infraorbital nerve block, ultrasound-guided extraoral approach (id "ion").
   Draft awaiting review. Original schematic of an ultrasound view, not an ultrasound image.

   View: transverse scan along the lower orbital margin at the level of the infraorbital foramen, as described for the
   ultrasound-guided block in infants by El-Emam 2019 (ref 18): the foramen is a hypoechoic dip in the bright bone line, and the
   needle comes in plane from lateral to medial and is NOT advanced into the foramen. Left = medial (nose), right = lateral (cheek).
   The intraoral and landmark approaches are covered in the page text only; one section cannot show their paths.

   Scale: mm = 0.06 mm per px, so the frame is 38 mm wide and 21 mm deep. The bone line lies at y = 238: 192 px x 0.06 = 11.5 mm.
   Soft tissue over the foramen measured 11.4 +/- 1.9 mm on CT in adults (Hwang 2013, ref 6), 10.90 mm (ref 8) and 11.52 mm
   (ref 9), and 11.49 mm in children aged 9 to 17.9 years with clefts (Haylaz 2025, ref 17). No infant or neonatal depth was found,
   so this picture is an adult or older child, and says so. The width of the foramen opening (about 3 mm here) and the layer
   thicknesses inside the 11.5 mm are schematic.
   Fascia mapping (as scp.js): `inv` and `pre` both sit on the skin line; the needle crosses no fascia. The groove is the soft tissue
   on the bone beside the foramen, so only an injection there counts as "good". The canal mouth is nearly filled by the nerve, so a
   tip pushed into the foramen meets the nerve and the injection is refused.
   The picture is an adult, so the dose shown is the adult one: 2 mL of bupivacaine 0.5% each side
   (10 mg; 20 mg for both sides), as in the ultrasound-guided adult trial (Keklicek 2027, ref 39) and the ASRA adult technique.
   Infant volumes (0.5 to 1 mL each side, refs 18, 25, 28) stay in the page text. svFig: original front view of the left half
   of an adult face (left = midline, as in the scan), proportions illustrative. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on infraorbital.html: 1 Yang 2014, 2 Hu 2007, 3 Hu 2006, 4 Kazkayasi 2003, 6 Hwang SH 2013, 25 Simion 2008, 34 Mariano 2009, 42 Karkut 2010,
     10 Hwang K 2015, 18 El-Emam 2019, 23 Feriani 2016, 25 Simion 2008, 35 Choi 2019, 37 Kacar 2020, 43 Saeedi 2011,
     39 Keklicek 2027, 47 Gadsden 2014, 48 Hadzic 2004, 49 Neal 2018, 52 Tuncer 2019, 53 APA 2012, 60 bupivacaine SmPC */
  var REFS = { press: 47, dog: 48, last: 49, cons: 18, where: 18 };

  var SKIN = "M0 47H640";
  var SENS = function (who, palsy) { return { cap: "No motor response: a sensory nerve", who: who, view: { body: "face" }, mus: [], palsy: palsy }; };
  var shapes = [
    { id: "ooc", t: "muscle", n: "Orbicularis oculi, lowest fibres", l: "OOc", k: "path", d: "M96 138C160 129 240 126 320 126C400 126 480 129 544 138C480 143 400 143 320 143C240 143 160 143 96 138Z", lx: 150, ly: 137, rec: "weak",
      x: "The lowest fibres of the ring muscle of the eyelids reach over the foramen, just under the fat. Supplied by the facial nerve.", c: 0 },
    { id: "lls", t: "muscle", n: "Levator labii superioris", l: "LLS", k: "path", d: "M184 188C198 162 250 149 318 149C388 149 434 163 448 186C434 211 388 224 318 224C250 224 198 212 184 188Z", lx: 240, ly: 190, rec: "strong",
      x: "Starts on the lower rim of the orbit, above the foramen, covers the foramen and runs down and inwards to the upper lip. The nerve and its vessels leave the foramen deep to it." + c(70) + " It is supplied by the facial nerve, whose buccal branches join the branches of the infraorbital nerve." + c(1), c: 0 },
    { id: "max", t: "bone", n: "Maxilla", l: "Maxilla", k: "path", d: "M0 240C100 238 200 237 280 238C290 238 294 244 296 252C300 270 312 284 324 284C336 284 346 270 350 252C352 244 356 238 366 238C450 237 540 238 640 240V400H0Z",
      cortex: "M0 240C100 238 200 237 280 238C290 238 294 244 296 252M350 252C352 244 356 238 366 238C450 237 540 238 640 240", lx: 500, ly: 300, rec: "strong",
      hit: ["Bone: the front of the maxilla", "The tip is on the bone beside the foramen. Withdraw a fraction so that it lies just above the bone, then inject outside the foramen, not into it." + c(18)],
      x: "A bright line with a shadow beneath. The foramen shows as a dip in this line." + c(18), c: 0 },
    { id: "ioa", t: "artery", n: "Infraorbital artery", l: "IOA", k: "circle", cx: 306, cy: 236, r: 6, lx: 268, ly: 238, avoid: 1, rec: "strong",
      x: "Leaves the foramen with the nerve, on its medial and upper side, and lay superficial to the nerve in 73.8% of dissections. Colour Doppler confirms the foramen by showing it." + c(4) + c(3) + c(18), c: 0 },
    { id: "ion", t: "nerve", n: "Infraorbital nerve", l: "ION", k: "circle", cx: 323, cy: 262, r: 18, lx: 323, ly: 300, rec: "strong", target: 1,
      m: "The skin of the lower eyelid, the side of the nose and the upper lip, and the upper canine and premolar teeth", s: "No twitch: a sensory nerve",
      x: "The end branch of the maxillary nerve, leaving the foramen as 3 to 8 fascicles mixed with the artery and vein. It divides into inferior palpebral, nasal and superior labial branches." + c(4) + c(3), c: 0,
      r3: SENS("Infraorbital nerve (end branch of V2) → lower eyelid, side of the nose, upper lip", "numbness of the lower eyelid, the side of the nose and the upper lip on that side.") }
  ];

  var COVER = {
    nerves: { "Trigeminal nerve, maxillary division (V2)": "part" },
    skinTitle: "Cutaneous nerves",
    dermL: [["IPB", "Lower eyelid (inferior palpebral branch)", "yes"],
      ["NB", "Side of the nose, nasal ala, philtrum and the septum between the nostrils (external and internal nasal branches)", "yes"],
      ["SLB", "Upper lip from the midline to the corner of the mouth (superior labial branches)", "yes"],
      ["V1", "Dorsum and tip of the nose (ophthalmic division)", "no"],
      ["V2", "Palate, temple and the rest of the maxillary area", "no"]],
    groups: [],
    myoTitle: "Motor block: none expected",
    myo: [],
    myoNote: "The infraorbital nerve is sensory. The facial muscles here are supplied by the facial nerve; they are not yet in the 3D model.",
    osteoTitle: "Teeth (pulp testing, adults)",
    osteo: [["Upper canine: pulpal anaesthesia in 92%", "yes", 42], ["Upper premolars: 80% to 90%", "yes", 42], ["Upper first molar: 65% to 70%", "part", 42], ["Upper central and lateral incisors: 15% and 22%", "no", 42]],
    bones: { "gingiva of upper jaw": "part" },
    view: { body: "face" },
    level: ["Ultrasound-guided, extraoral", "2 mL of bupivacaine 0.5% each side in adults (10 mg; 20 mg for both sides), beside the foramen and not into it. Infants having cleft lip repair received 0.5 to 1 mL each side.", 39],
    cites: { derm: [1, 2, 34], myo: [1], osteo: [42] },
    note: "Draft awaiting review. The 3D skin shows the whole maxillary division in pale colour because only one of its branches is blocked: read the list for the exact area. The head is shown skin-only."
  };
  var PRESS = "We found no pressure study for the infraorbital nerve. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "We found no pressure study for the infraorbital nerve. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var STIM = "The infraorbital nerve is sensory, so a nerve stimulator gives no motor response to seek. This model does not use one for this block.";
  var CONS = "We found no consensus statement listing the structures to identify for this block. Those marked are named in the published ultrasound technique and the anatomical studies on this page.";
  var RECLAB = { strong: ["Named in the ultrasound technique", "named in the ultrasound technique"], weak: ["Also worth knowing", "also worth knowing"] };

  var FIG = { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 400\" role=\"img\" aria-label=\"Front view of the left half of an adult face: the infraorbital foramen below the orbital rim, on the line through the junction of the medial and middle thirds of the eye opening, its branches to the lower eyelid, side of the nose and upper lip, the infraorbital artery and vein, levator labii superioris over the foramen, the probe across the face and the needle coming in plane from the side to lie beside the foramen; inset, the canal rising back towards the orbit\"><rect width=\"640\" height=\"400\" fill=\"#0B1020\"/><g font-family=\"ui-monospace,SFMono-Regular,Menlo,Consolas,monospace\" font-size=\"11\" fill=\"#C9D2E3\"><path d=\"M110.0 -90.0C126.8 -90.0 179.6 -97.2 210.8 -90.0C242.0 -82.8 275.6 -68.4 297.2 -46.8C318.8 -25.2 330.8 13.2 340.4 39.6C350.0 66.0 353.6 85.2 354.8 111.6C356.0 138.0 352.4 168.0 347.6 198.0C342.8 228.0 335.6 261.6 326.0 291.6C316.4 321.6 306.8 354.0 290.0 378.0C273.2 402.0 248.0 421.2 225.2 435.6C202.4 450.0 172.4 459.0 153.2 464.4C134.0 469.8 117.2 467.4 110.0 468.0Z\" fill=\"#C99A86\" fill-opacity=\".40\" stroke=\"#C99A86\" stroke-width=\"2\"/><path d=\"M110.0 -90.0L110.0 468.0\" stroke=\"#8C97AD\" stroke-dasharray=\"3 4\" opacity=\".7\"/><path data-k=\"max\" d=\"M146.0 147.6C158.6 140.4 194.0 155.4 218.0 154.8C242.0 154.2 272.0 141.6 290.0 144.0C308.0 146.4 322.4 150.6 326.0 169.2C329.6 187.8 327.2 237.6 311.6 255.6C296.0 273.6 257.6 276.0 232.4 277.2C207.2 278.4 175.4 276.0 160.4 262.8C145.4 249.6 144.8 217.2 142.4 198.0C140.0 178.8 133.4 154.8 146.0 147.6Z\" fill=\"#EFE6CF\" fill-opacity=\".09\"/><path d=\"M160.4 32.4C171.2 30.0 202.4 16.8 225.2 18.0C248.0 19.2 285.2 36.0 297.2 39.6\" stroke=\"#6B4A3E\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M167.6 90.0C167.6 84.3 184.4 72.3 196.4 68.4C208.4 64.5 226.4 63.6 239.6 66.6C252.8 69.6 275.6 80.4 275.6 86.4C275.6 92.4 252.8 99.9 239.6 102.6C226.4 105.3 208.4 104.7 196.4 102.6C184.4 100.5 167.6 95.7 167.6 90.0Z\" fill=\"#F1EEE6\" stroke=\"#8A5E50\"/><circle cx=\"221.6\" cy=\"86.4\" r=\"17.3\" fill=\"#5E7FB8\"/><circle cx=\"221.6\" cy=\"86.4\" r=\"6.9\" fill=\"#0B1020\"/><path d=\"M160.4 140.4C170.0 142.2 198.8 150.6 218.0 151.2C237.2 151.8 258.8 149.4 275.6 144.0C292.4 138.6 311.6 123.0 318.8 118.8\" stroke=\"#EFE6CF\" stroke-width=\"3\" fill=\"none\" stroke-dasharray=\"6 3\" opacity=\".9\"/><path d=\"M142.4 61.2C143.6 73.2 146.6 111.6 149.6 133.2C152.6 154.8 156.2 175.8 160.4 190.8C164.6 205.8 175.4 214.2 174.8 223.2C174.2 232.2 164.6 241.8 156.8 244.8C149.0 247.8 135.8 242.4 128.0 241.2C120.2 240.0 113.0 238.2 110.0 237.6\" stroke=\"#6B4A3E\" stroke-width=\"2\" fill=\"none\"/><path d=\"M110.0 298.8C117.2 298.2 138.2 293.4 153.2 295.2C168.2 297.0 192.2 307.2 200.0 309.6\" stroke=\"#7A4A44\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M203.6 20V392\" stroke=\"#7FE3D4\" stroke-width=\"1.4\" stroke-dasharray=\"6 5\"/><text x=\"209.6\" y=\"390\" fill=\"#7FE3D4\" text-anchor=\"start\" font-size=\"9.5\">medial/middle-third line</text><ellipse cx=\"203.6\" cy=\"180.0\" rx=\"6.5\" ry=\"5.5\" fill=\"#05070D\" stroke=\"#EFE6CF\" stroke-width=\"1.5\"/><g data-k=\"ion\" fill=\"none\" stroke=\"#F6C445\" stroke-width=\"2.6\" stroke-linecap=\"round\"><path d=\"M205.4 176.4C206.3 172.8 208.1 163.2 210.8 154.8C213.5 146.4 218.0 133.8 221.6 126.0C225.2 118.2 230.6 111.0 232.4 108.0\"/><path d=\"M201.8 176.4C200.3 172.8 195.5 162.6 192.8 154.8C190.1 147.0 188.0 137.4 185.6 129.6C183.2 121.8 179.6 111.6 178.4 108.0\"/><path d=\"M200.0 180.0C196.4 181.2 184.4 184.2 178.4 187.2C172.4 190.2 167.6 193.8 164.0 198.0C160.4 202.2 158.0 210.0 156.8 212.4\"/><path d=\"M201.8 185.4C199.7 191.1 194.3 207.3 189.2 219.6C184.1 231.9 176.6 246.6 171.2 259.2C165.8 271.8 159.2 289.2 156.8 295.2\"/><path d=\"M205.4 185.4C205.7 192.3 208.1 212.7 207.2 226.8C206.3 240.9 203.0 258.0 200.0 270.0C197.0 282.0 191.0 294.0 189.2 298.8\"/><path d=\"M209.0 183.6C212.3 189.6 223.7 206.4 228.8 219.6C233.9 232.8 238.4 249.6 239.6 262.8C240.8 276.0 236.6 292.8 236.0 298.8\"/></g><g data-k=\"ioa\"><circle cx=\"198.6\" cy=\"175.0\" r=\"3.8\" fill=\"#D8402F\"/><path d=\"M198.6 175.0C195.2 174.0 185.4 170.8 178.4 169.2C171.4 167.6 160.4 166.2 156.8 165.6\" stroke=\"#D8402F\" stroke-width=\"1.8\" fill=\"none\"/></g><circle cx=\"206.5\" cy=\"185.8\" r=\"3.2\" fill=\"#3564CC\"/><path data-k=\"lls\" d=\"M166 146C190 152 222 153 246 149C244 176 232 206 214 234C200 256 190 272 182 288C174 292 164 290 158 284C160 262 163 236 164 212C165 188 164 166 166 146Z\" fill=\"#8E3B46\" fill-opacity=\".30\"/><path d=\"M173.6 149.8V180.0M169.6 149.8H177.6M169.6 180.0H177.6\" stroke=\"#C9D2E3\" stroke-width=\"1\"/><text paint-order=\"stroke\" stroke=\"#0B1020\" stroke-width=\"3\" stroke-linejoin=\"round\" x=\"167.6\" y=\"168.9\" fill=\"#C9D2E3\" text-anchor=\"end\" font-size=\"9.5\">6 to 10 mm</text><rect x=\"138.8\" y=\"172.0\" width=\"144.0\" height=\"16\" rx=\"5\" fill=\"#9FB3D9\" fill-opacity=\".10\" stroke=\"#9FB3D9\" stroke-dasharray=\"5 4\"/><path d=\"M292 178L215.6 180\" stroke=\"#FFC61A\" stroke-width=\"3\"/><path d=\"M296 180L520 203\" stroke=\"#FFC61A\" stroke-width=\"1\" opacity=\".7\"/><path d=\"M225.2 118.8L373 108\" stroke=\"#F6C445\" stroke-width=\"1\" opacity=\".7\"/><text x=\"370\" y=\"112\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"9.5\">to the lower eyelid</text><path d=\"M160.4 205.2L97 246\" stroke=\"#F6C445\" stroke-width=\"1\" opacity=\".7\"/><text x=\"100\" y=\"250\" fill=\"#F6C445\" text-anchor=\"end\" font-size=\"9.5\">side of the nose</text><path d=\"M236.0 288.0L373 258\" stroke=\"#F6C445\" stroke-width=\"1\" opacity=\".7\"/><text x=\"370\" y=\"262\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"9.5\">to the upper lip</text><path d=\"M167.6 167.4L97 160\" stroke=\"#FF9A8A\" stroke-width=\"1\" opacity=\".7\"/><text x=\"100\" y=\"164\" fill=\"#FF9A8A\" text-anchor=\"end\" font-size=\"9.5\">infraorbital a.</text><path d=\"M197.6 182.0L97 192\" stroke=\"#C9D2E3\" stroke-width=\"1\" opacity=\".7\"/><text x=\"100\" y=\"196\" fill=\"#C9D2E3\" text-anchor=\"end\" font-size=\"9.5\">foramen</text><path d=\"M297.2 133.2L373 136\" stroke=\"#C9D2E3\" stroke-width=\"1\" opacity=\".7\"/><text x=\"370\" y=\"140\" fill=\"#C9D2E3\" text-anchor=\"start\" font-size=\"9.5\">orbital rim</text><text x=\"370\" y=\"162.0\" fill=\"#9DB6F0\" text-anchor=\"start\" font-size=\"9.5\">probe across the face</text><text x=\"632\" y=\"206.0\" fill=\"#FFC61A\" text-anchor=\"end\" font-size=\"10\" font-weight=\"700\">needle in plane,</text><text x=\"632\" y=\"220.0\" fill=\"#FFC61A\" text-anchor=\"end\" font-size=\"9.5\">lateral to medial;</text><text x=\"632\" y=\"233.0\" fill=\"#FFC61A\" text-anchor=\"end\" font-size=\"9.5\">tip beside the foramen</text><path d=\"M189.2 252.0L101 288\" stroke=\"#E7A3AE\" stroke-width=\"1\" opacity=\".7\"/><text x=\"104\" y=\"292\" fill=\"#E7A3AE\" text-anchor=\"end\" font-size=\"9.5\">superioris</text><text x=\"104\" y=\"281\" fill=\"#E7A3AE\" text-anchor=\"end\" font-size=\"9.5\">levator labii</text><ellipse class=\"spread\" cx=\"205.6\" cy=\"180.0\" rx=\"24\" ry=\"12\" fill=\"#1FC8B4\"/><g transform=\"translate(456 284)\"><rect width=\"176\" height=\"106\" rx=\"6\" fill=\"#0B1020\" stroke=\"#3A4560\"/><path d=\"M28 36C70 34 120 32 168 30\" stroke=\"#EFE6CF\" stroke-width=\"3\" fill=\"none\"/><path d=\"M28 36C24 54 24 76 28 100\" stroke=\"#EFE6CF\" stroke-width=\"3\" fill=\"none\"/><path d=\"M30 72L74 34\" stroke=\"#F6C445\" stroke-width=\"3\" stroke-dasharray=\"5 3\"/><circle cx=\"30\" cy=\"72\" r=\"4\" fill=\"#05070D\" stroke=\"#EFE6CF\"/><circle cx=\"80\" cy=\"16\" r=\"12\" fill=\"#24304A\" stroke=\"#7E93BD\"/><path d=\"M30 72L12 72\" stroke=\"#FFC61A\" stroke-width=\"2\"/><text x=\"84\" y=\"56\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"9\">canal rises</text><text x=\"84\" y=\"67\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"9\">back to the orbit</text><text x=\"8\" y=\"98\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9\">side view: do not advance</text><text x=\"98\" y=\"18\" fill=\"#C9D2E3\" text-anchor=\"start\" font-size=\"9\">globe</text></g><text paint-order=\"stroke\" stroke=\"#0B1020\" stroke-width=\"3\" stroke-linejoin=\"round\" x=\"14\" y=\"14\" fill=\"#8C97AD\" text-anchor=\"start\" font-size=\"9\">adult · left half of the face, from the front · midline on the left</text></g></svg>",
    cap: "Adult, front view of the left half of the face, midline on the left as in the scan. The foramen lies below the orbital rim on the line through the junction of the medial and middle thirds of the eye opening; the probe lies across the face and the needle comes in plane from the side to stop beside the foramen. Inset: the canal rises back towards the orbit, so do not pass the needle into it. Proportions illustrative. Original illustration, not to scale." };

  R.ion = {
    title: "Infraorbital nerve block: ultrasound-guided, in plane from lateral, at the infraorbital foramen",
    scanTitle: "Schematic of the transverse ultrasound view at the infraorbital foramen, adult or older child (not an ultrasound image)",
    mm: 0.06, entry: [640, 60], target: [366, 228], ori: ["Medial (nose)", "Lateral (cheek)"], no3d: 1,
    sv: { region: "Left side of the face", view: { body: "face" } }, injScale: 0.4, coverVol: 2,
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin of the cheek. This block crosses no fascial layer." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin of the cheek. This block crosses no fascial layer." }
    ],
    shapes: shapes,
    groove: "M270 194H440V240H270Z",
    zones: {
      air: ["Above the skin", "Insert the needle at the lateral end of the probe, in plane, and advance from lateral to medial." + c(18)],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal."],
      groove: ["Over the infraorbital foramen", "The soft tissue on the maxilla beside the foramen, deep to the facial muscles, where the nerve comes out." + c(18)],
      deep: ["Soft tissue of the cheek", "Away from the foramen, or in the mouth of the canal. Bring the tip to the bone just lateral to the foramen."]
    },
    targetNote: "This is the target: just above the bone lateral to the foramen, beside the nerve and outside the canal.",
    la: { "in": [340, 226, 40, 10], ex: [340, 226, 40, 10] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS, pressNote: PRESS,
    noStim: 1, stimNote: STIM,
    avoidNote: "Find the foramen and confirm the infraorbital vessels with colour Doppler before the needle goes in. Keep the tip outside the foramen.",
    wrongNote: "Note where this structure lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance through the cheek towards the bone beside the foramen.", triZ: [],
      z: { lls: ["Inside levator labii superioris, superficial to the nerve as it leaves the foramen. Advance to the bone beside the foramen.", 20, 10], ooc: ["Inside the lowest fibres of orbicularis oculi, far above the nerve. Advance to the bone beside the foramen.", 20, 8] },
      deep: "The fluid spreads in the cheek, away from the foramen. The volumes are small (2 mL each side in adults, 0.5 to 1 mL in infants), so place the tip beside the foramen." + c(39) + c(25) + c(18),
      far: [60, "On the bone, but away from the foramen. Slide towards it."],
      good: { "in": "The fluid spreads over the foramen and around the nerve as it leaves the bone.", ex: "The fluid spreads over the foramen." },
      tail: "In an adult trial, 2 mL of bupivacaine 0.5% was injected on each side under ultrasound. In 100 infants aged 3 to 6 months, 1 mL each side was placed beside the foramen, not into it.",
      refuse: REFUSE
    },
    cover: COVER,
    svFig: FIG,
    steps: [
      { to: 20, say: "The probe lies across the face just below the lower orbital margin. The foramen is the dip in the bright bone line. The needle enters at the lateral end of the probe, in plane." },
      { to: 150, say: "It crosses the subcutaneous fat, the lowest fibres of orbicularis oculi and levator labii superioris, heading for the bone beside the foramen.", hold: 3000 },
      { to: "L", say: "The tip lies just above the maxilla, lateral to the foramen and outside the canal. Colour Doppler shows the infraorbital vessels at the foramen.", hold: 3000 },
      { say: "Aspirate and inject 2 mL of bupivacaine 0.5% (10 mg), the adult volume. The fluid spreads over the foramen and around the nerve.", inject: 1, vol: 2, hold: 4000 },
      { say: "Do not advance into the foramen. Injury to the eye has been reported after infraorbital nerve blocks.", hold: 4000 },
      { say: "Now try it yourself: push the tip into the foramen to see why the injection is refused, and inject in the cheek to see the fluid miss the nerve.", hold: 3400 }
    ]
  };
})();
