/* NORA² block player: mandibular nerve block, lateral extraoral approach through the mandibular notch (id "mand_cs").
   DRAFT awaiting clinical sign-off (6 December 2026). Original schematic section, not an ultrasound image.

   View: transverse (axial) section just below the zygomatic arch, through the mandibular notch. Top = lateral (skin),
   bottom = medial (deep); left = anterior, right = posterior. The needle goes in perpendicular to the skin between the
   coronoid process in front and the condyle behind (Espitalier 2012, ref 9; Prasad 2022, ref 10), towards the posterior
   border of the lateral pterygoid plate, behind which the nerve lies (Singh 1993, ref 5; Jain 2016, ref 12;
   Kampitak 2018, ref 11). The published ultrasound techniques image this same region below the arch, but the clinical
   trials used out-of-plane needles (refs 13-16), which a single section cannot show; they are described in the page text.
   The engine only lets the tip lie to the left of the entry point, so the entry is placed just behind (to the right of) the
   target and the needle runs almost perpendicular to the skin; the condyle, behind the entry, cannot be reached by the tip.
   The maxillary artery is drawn just in front of the path, superficial to the lateral pterygoid (refs 3, 53): lateral in 64.2% of
   500 sides on CT angiography and 79.6% of 5938 arteries pooled (Piagkou 2025, ref 53); its position varies (ref 4).
   The real landmark technique touches the plate first and then walks off its posterior border; the guided play can only
   follow one straight line, so it shows the final path.

   Scale: mm = 0.11 mm per px, so the frame is 39 mm deep. Nerve centre y = 330: 284 px x 0.11 = 31 mm; maxillary artery
   y = 236: 21 mm. On ultrasound the mandibular nerve and maxillary artery were seen 2 to 4 cm deep (Martinus 2024, ref 13,
   full text). In 20 adult cadaver heads the lateral pterygoid plate lay 49.9 +/- 2.2 mm from the skin on a path planned from
   the tragus and maxillary tuberosity (Kucukguven 2021, ref 57), deeper than the ultrasound figures; the stimulator note
   advanced the needle to 40 mm (ref 9). No depth exists for children, so the picture is an adult and the page flags the
   difference. Scoping review, 6 Dec 2026: target moved 4 px deeper ([356,302] -> [358,306], 0.4 mm) so that the model's
   twitch persists at 0.4 mA, the lowest current in the stimulator series (ref 10); dose now 5 mL of ropivacaine 0.5%
   (25 mg) as in the technical note and the randomised trial (refs 9, 54). svFig: original side view, adult, left side. Paraesthesia came only 0.07 to 0.11 cm deeper than the plate (ref 5), so the nerve is drawn just
   behind and slightly deeper than the plate's edge. Widths, and the thickness of each layer, are schematic.
   Vessels must be circles or ellipses: the image painters need cx/cy (a path vein stops both pictures from painting).
   Fascia mapping (as scp.js): `inv` and `pre` both sit on the skin line; no fascial pop is modelled. The groove is the
   space just behind the posterior border of the plate.
   Not modelled: the facial nerve and parotid gland, the middle meningeal artery, the medial pterygoid, and ossified
   pterygoid ligaments (ref 6). The mental nerve block is described in the page text: no published soft-tissue depth over
   the mental foramen was found, so it has no interactive view. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on mandibular-nerve.html: 1 Shankland 2001, 2 Joo 2013, 3 Isolan 2007, 4 Moodley 2024, 5 Singh 1993,
     6 Matys 2020, 7 Iwanaga 2019, 8 Takezawa 2018, 9 Espitalier 2012, 10 Prasad 2022, 11 Kampitak 2018, 12 Jain 2016, 13 Martinus 2024,
     14 Venkatraman 2021, 16 Liu 2025, 17 Kumita 2022, 45 Bigeleisen 2009, 46 Perlas 2006, 47 Gadsden 2014,
     48 Hadzic 2004, 49 Neal 2018, 51 Brenner 1998, 52 Rusu 2024 (36 Corumlu 2020 in the skin cites),
     53 Piagkou 2025, 54 Espitalier 2011, 57 Kucukguven 2021, 63 NYSORA, 64 ropivacaine SmPC */
  var REFS = { stim: 45, sens: 46, press: 47, dog: 48, last: 49, cons: 11, where: 11 };

  var SKIN = "M0 47H640";
  var shapes = [
    { id: "tem", t: "muscle", n: "Temporalis (tendon to the coronoid)", l: "Temporalis", k: "path", d: "M24 124C70 118 190 118 214 130C224 172 218 220 198 246C150 256 80 252 36 238C20 200 18 160 24 124Z", lx: 120, ly: 236, rec: "weak",
      x: "Its tendon inserts on the coronoid process, in front of the needle path. A chewing muscle, supplied by the mandibular nerve." + c(3) + c(1), c: 0 },
    { id: "mas", t: "muscle", n: "Masseter", l: "Masseter", k: "path", d: "M16 66C200 60 440 60 624 66V124C440 130 200 130 16 124Z", lx: 300, ly: 100, rec: "weak",
      x: "A chewing muscle, supplied by the mandibular nerve. Its nerve leaves the infratemporal fossa through the mandibular notch, where this needle passes." + c(1) + c(51), c: 0 },
    { id: "cor", t: "bone", n: "Coronoid process of the mandible", l: "Coronoid", k: "path", d: "M60 132C90 126 150 126 172 132C176 156 170 186 156 212C130 220 92 216 70 204C62 180 58 156 60 132Z",
      cortex: "M60 132C90 126 150 126 172 132", lx: 116, ly: 176, rec: "strong",
      hit: ["Bone: the coronoid process", "Too far forward. The needle enters behind the coronoid process, in the notch between it and the condyle." + c(9)],
      x: "The front boundary of the mandibular notch. The needle enters behind it." + c(9), c: 0 },
    { id: "con", t: "bone", n: "Condylar process of the mandible", l: "Condyle", k: "path", d: "M482 132C510 126 572 126 604 132C610 160 606 200 592 228C560 236 516 232 492 222C482 196 478 162 482 132Z",
      cortex: "M482 132C510 126 572 126 604 132", lx: 544, ly: 184, rec: "strong",
      hit: ["Bone: the neck of the condyle", "Too far back: this is the neck of the condyle, below the jaw joint. Move forward into the notch." + c(9)],
      x: "The back boundary of the notch." + c(9), c: 0 },
    { id: "lpm", t: "muscle", n: "Lateral pterygoid muscle", l: "Lat. pterygoid", k: "path", d: "M170 312C230 292 300 272 360 258C410 248 450 240 484 232L488 270C450 274 410 282 372 290C312 302 244 320 192 334Z", lx: 252, ly: 300, rec: "strong",
      x: "The key structure for understanding the infratemporal fossa. It arises from the greater wing of the sphenoid and the lateral pterygoid plate; the needle crosses it on the way to the plate." + c(3) + c(52), c: 0 },
    { id: "vn", t: "vein", n: "Pterygoid venous plexus", l: "Veins", k: "circle", cx: 293, cy: 256, r: 7, lx: 262, ly: 246, avoid: 1, rec: "weak",
      x: "The pterygoid venous plexus lies in the infratemporal fossa, with the maxillary artery and the pterygoid muscles." + c(2), c: 0 },
    { id: "ma", t: "artery", n: "Maxillary artery", l: "Max. artery", k: "circle", cx: 330, cy: 236, r: 8, lx: 318, ly: 218, avoid: 1, rec: "strong",
      x: "Runs lateral to the branches of the mandibular nerve." + c(3) + " It usually lies on the outer surface of the lateral pterygoid: lateral in 64.2% of 500 sides on CT angiography and 79.6% of 5938 arteries pooled from 32 studies; deep in 29.6% and 19.9%." + c(53) + " Small series range from superficial in all 8 specimens to deep in 19 of 32." + c(3) + c(4) + " On ultrasound, colour Doppler shows it near the nerve, 2 to 4 cm deep." + c(13), c: 0 },
    { id: "lpp", t: "bone", n: "Lateral pterygoid plate", l: "Lat. pterygoid plate", k: "path", d: "M96 400C108 360 160 320 240 306C280 300 312 300 336 306C340 320 332 332 318 336C272 346 212 362 182 400Z",
      cortex: "M96 400C108 360 160 320 240 306C280 300 312 300 336 306", lx: 196, ly: 372, rec: "strong",
      hit: ["Bone: the lateral pterygoid plate", "The landmark. Note the depth, withdraw a little and walk the tip off the posterior border of the plate. In patients, paraesthesia came only about 1 mm deeper than the plate." + c(5)],
      x: "The bony landmark. In 74 patients, mandibular nerve paraesthesia came 0.07 to 0.11 cm deeper than the plate; in skulls the foramen ovale was slightly shallower than the plate." + c(5), c: 0 },
    { id: "v3", t: "nerve", n: "Mandibular nerve (V3)", l: "V3", k: "circle", cx: 366, cy: 330, r: 14, lx: 366, ly: 362, rec: "strong", target: 1,
      m: "The chewing muscles, mylohyoid, the anterior belly of digastric, tensor veli palatini and tensor tympani; and the skin of the lower face and temple, the lower teeth and the front of the tongue",
      s: "Masseter and temporalis contract (a jaw jerk)",
      x: "A mixed nerve. It leaves the skull through the foramen ovale and lies behind the lateral pterygoid plate, deep to the maxillary artery." + c(1) + c(16) + c(12), c: 0,
      r3: { cap: "Jaw jerk: masseter and temporalis contract", who: "Mandibular nerve (V3) → the chewing muscles, mylohyoid, anterior digastric, tensor veli palatini, tensor tympani",
        view: { body: "head" }, mus: [], noMus: "These muscles are not yet in the 3D model.",
        palsy: "numbness of the lower lip, lower teeth, front of the tongue and temple on that side; the chewing muscles on that side may be weak." } }
  ];

  var COVER = {
    nerves: { "Trigeminal nerve, mandibular division (V3)": "yes" },
    skinTitle: "Cutaneous nerves",
    dermL: [["ATN", "Temple, front of the ear and external ear canal (auriculotemporal nerve)", "yes"],
      ["Buccal", "Skin and lining of the cheek; it reached the side of the lips in all 12 half-heads in one study (buccal nerve)", "yes"],
      ["Mental", "Lower lip (mental nerve, the end branch of the inferior alveolar nerve)", "yes"],
      ["Lingual", "Front two-thirds of the tongue and the floor of the mouth (lingual nerve; mucosa, not skin)", "yes"],
      ["C2, C3", "Skin over the angle of the mandible (superficial cervical plexus)", "no"]],
    groups: [],
    myoTitle: "Motor block expected (not in the 3D model)",
    myo: [["V3", "Chewing muscles", "Masseter, temporalis, medial and lateral pterygoid", "yes"],
      ["V3", "Floor of the mouth", "Mylohyoid, anterior belly of digastric", "yes"],
      ["V3", "Middle ear and soft palate", "Tensor tympani, tensor veli palatini", "yes"]],
    myoNote: "These muscles are supplied by the mandibular nerve, but how often the block weakens them has not been measured. In trismus from a fracture, mouth opening improved after the block. The head muscles are not yet in the 3D model.",
    osteoTitle: "Bone and teeth",
    osteo: [["Mandible and lower teeth on that side (inferior alveolar nerve)", "yes", 14], ["Jaw joint (auriculotemporal nerve)", "yes", 10]],
    bones: { "mandible": "part", "gingiva of lower jaw": "part" },
    view: { body: "head" },
    stages: [null, null, ["Muscle · not in the 3D model", "The chewing muscles, mylohyoid, anterior digastric and the two tensors are supplied by this nerve. They are not yet in the 3D model: read the list."], null, null],
    level: ["Lateral extraoral, behind the lateral pterygoid plate", "Close to the trunk, so the auriculotemporal nerve is included. In cadavers, injectate placed lower, in the pterygomandibular space, did not reach it.", 17],
    cites: { derm: [14, 8, 34, 36], myo: [1, 7, 18], osteo: [14, 10] },
    note: "Draft awaiting clinical sign-off (6 December 2026). The 3D skin shows the whole mandibular division on one side. The head is shown skin-only; the jaw muscles are not yet in the model."
  };
  var PRESS = "We found no pressure study for the mandibular nerve. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "We found no pressure study for the mandibular nerve. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var CONS = "We found no consensus statement listing the structures to identify for this block. Those marked are named in the published techniques and anatomical studies on this page.";
  var RECLAB = { strong: ["Named in the published techniques", "named in the published techniques"], weak: ["Also worth knowing", "also worth knowing"] };

  var FIG = { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 400\" role=\"img\" aria-label=\"Side view of an adult head with the zygomatic arch, masseter and ramus cut away: the mandibular nerve leaving the foramen ovale just behind the lateral pterygoid plate and dividing into its branches, the lateral pterygoid with the maxillary artery on its outer surface and a dashed deep variant, and the needle entering over the mandibular notch\"><rect width=\"640\" height=\"400\" fill=\"#0B1020\"/><g font-family=\"ui-monospace,SFMono-Regular,Menlo,Consolas,monospace\" font-size=\"11\" fill=\"#C9D2E3\"><path d=\"M104 0C92 40 88 76 92 100C94 110 96 118 98 124C84 146 66 170 56 186C54 194 60 198 72 198C72 208 74 216 80 222C74 232 76 244 84 250C78 262 80 276 88 288C86 304 92 320 108 330C140 340 180 344 220 346C240 360 250 380 254 400H640V0Z\" fill=\"#C99A86\" fill-opacity=\".09\"/><path d=\"M104 0C92 40 88 76 92 100C94 110 96 118 98 124C84 146 66 170 56 186C54 194 60 198 72 198C72 208 74 216 80 222C74 232 76 244 84 250C78 262 80 276 88 288C86 304 92 320 108 330C140 340 180 344 220 346C240 360 250 380 254 400\" fill=\"none\" stroke=\"#C99A86\" stroke-width=\"2\"/><path d=\"M560 118C590 110 614 132 616 164C618 198 606 226 584 244C572 254 560 250 558 234C556 218 566 210 562 194C558 178 546 170 548 150C550 134 552 124 560 118Z\" fill=\"none\" stroke=\"#C99A86\" stroke-width=\"2\"/><path data-k=\"mas\" d=\"M244 170H500L506 372H300C276 330 262 250 244 170Z\" fill=\"#8E3B46\" fill-opacity=\".07\" stroke=\"#B9707A\" stroke-width=\"1.2\" stroke-dasharray=\"4 4\"/><text x=\"500\" y=\"386\" fill=\"#D7A3AA\" text-anchor=\"end\" font-size=\"9.5\">masseter and ramus, cut away</text><g data-k=\"tem\"><path d=\"M226 56C320 34 440 40 516 84C532 110 526 136 508 150H240C228 120 222 86 226 56Z\" fill=\"#8E3B46\" fill-opacity=\".32\"/><path d=\"M250 66L300 150M330 50L340 150M420 52L392 150M490 76L440 150\" stroke=\"#B9707A\" stroke-width=\"1\" opacity=\".5\"/></g><text x=\"440\" y=\"82\" fill=\"#F2DADA\" text-anchor=\"middle\" font-size=\"11\">temporalis</text><ellipse cx=\"164\" cy=\"98\" rx=\"38\" ry=\"34\" fill=\"#121828\" stroke=\"#EFE6CF\" stroke-width=\"3\"/><circle cx=\"160\" cy=\"100\" r=\"21\" fill=\"#24304A\" stroke=\"#7E93BD\"/><path d=\"M198 70C208 88 214 114 214 146H226C226 114 222 88 208 64Z\" fill=\"#EFE6CF\"/><path d=\"M226 150H496C506 150 510 157 508 164C506 170 500 172 492 172H226\" fill=\"none\" stroke=\"#EFE6CF\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><text x=\"452\" y=\"166\" fill=\"#C9D2E3\" text-anchor=\"middle\" font-size=\"9.5\">arch, cut away</text><path d=\"M226 174H468V182H226Z\" fill=\"#EFE6CF\" opacity=\".9\"/><path d=\"M112 148C150 146 190 146 226 150C232 170 234 180 232 186C238 214 240 240 230 262C222 276 208 282 192 282H112C104 240 104 190 112 148Z\" fill=\"#EFE6CF\"/><text x=\"126\" y=\"230\" fill=\"#3A3020\" text-anchor=\"start\" font-size=\"11\">maxilla</text><path d=\"M232 184H250C250 220 244 260 234 290C232 260 234 220 232 184Z\" fill=\"#05070D\"/><path data-k=\"lpp\" d=\"M250 184L356 188C352 222 340 262 322 300H246C242 262 246 222 250 184Z\" fill=\"#EFE6CF\"/><path d=\"M260 296L214 318\" stroke=\"#EFE6CF\" stroke-width=\"1\" opacity=\".7\"/><text x=\"210\" y=\"322\" fill=\"#C9D2E3\" text-anchor=\"end\" font-size=\"9.5\">lateral pterygoid plate</text><circle cx=\"372\" cy=\"184\" r=\"5\" fill=\"#05070D\" stroke=\"#EFE6CF\" stroke-width=\"1.5\"/><path d=\"M524 250L478 246\" stroke=\"#D8402F\" stroke-width=\"3\" stroke-dasharray=\"3 3\" opacity=\".6\"/><path d=\"M478 258C450 258 400 256 350 236C310 220 276 204 250 196\" fill=\"none\" stroke=\"#D8402F\" stroke-width=\"3\" stroke-dasharray=\"5 4\" opacity=\".8\"/><g data-k=\"v3\" fill=\"none\" stroke=\"#F6C445\" stroke-linecap=\"round\"><path d=\"M372 186V204\" stroke-width=\"7\"/><path d=\"M370 204C340 220 300 238 262 258C246 266 232 276 222 290\" stroke-width=\"2.4\"/><path d=\"M368 206C360 240 350 280 334 340\" stroke-width=\"2.8\"/><path d=\"M376 206C384 240 390 290 394 348\" stroke-width=\"3\"/><path d=\"M378 196C410 206 450 226 486 250C500 258 512 250 520 236C528 220 532 190 536 130\" stroke-width=\"2.4\"/><path d=\"M376 192C400 186 424 186 446 196\" stroke-width=\"2\"/></g><g data-k=\"lpm\"><path d=\"M258 184L472 192L476 224C420 232 352 262 272 296L260 240Z\" fill=\"#8E3B46\" fill-opacity=\".5\"/><path d=\"M262 226C340 218 420 212 474 210\" stroke=\"#D88C96\" stroke-width=\"1.2\" fill=\"none\"/></g><text paint-order=\"stroke\" stroke=\"#0B1020\" stroke-width=\"3\" stroke-linejoin=\"round\" x=\"398\" y=\"230\" fill=\"#FFFFFF\" text-anchor=\"start\" font-size=\"9.5\">lat. pterygoid</text><path data-k=\"con\" d=\"M474 186C486 176 508 178 512 190C514 200 506 208 498 210L494 256H478L480 210C470 204 468 194 474 186Z\" fill=\"#EFE6CF\"/><path data-k=\"cor\" d=\"M290 272C288 236 294 200 304 176C316 186 324 204 328 222\" fill=\"#EFE6CF\" fill-opacity=\".22\" stroke=\"#EFE6CF\" stroke-width=\"2\"/><path d=\"M328 222C350 236 380 244 410 240C440 236 464 224 480 212\" fill=\"none\" stroke=\"#EFE6CF\" stroke-width=\"2.4\"/><text x=\"520\" y=\"202\" fill=\"#C9D2E3\" text-anchor=\"start\" font-size=\"9.5\">condyle</text><text paint-order=\"stroke\" stroke=\"#0B1020\" stroke-width=\"3\" stroke-linejoin=\"round\" x=\"284\" y=\"266\" fill=\"#C9D2E3\" text-anchor=\"end\" font-size=\"9.5\">coronoid</text><text paint-order=\"stroke\" stroke=\"#0B1020\" stroke-width=\"3\" stroke-linejoin=\"round\" x=\"430\" y=\"266\" fill=\"#EFE6CF\" text-anchor=\"middle\" font-size=\"9.5\">mandibular notch</text><g data-k=\"vn\" fill=\"none\" stroke=\"#3564CC\" stroke-width=\"2\"><path d=\"M412 280c8-8 16 8 24 0s16 8 24 0\"/><path d=\"M420 294c8-8 16 8 24 0\"/></g><text x=\"424\" y=\"316\" fill=\"#9DB6F0\" text-anchor=\"start\" font-size=\"9.5\">pterygoid veins</text><path data-k=\"ma\" d=\"M478 245C460 242 445 240 420 238C380 236 340 228 300 214C276 206 262 200 250 196\" fill=\"none\" stroke=\"#D8402F\" stroke-width=\"5\" stroke-linecap=\"round\"/><text x=\"398\" y=\"362\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"9.5\">inferior alveolar</text><text x=\"330\" y=\"356\" fill=\"#F6C445\" text-anchor=\"end\" font-size=\"9.5\">lingual</text><text x=\"216\" y=\"302\" fill=\"#F6C445\" text-anchor=\"end\" font-size=\"9.5\">buccal</text><text x=\"540\" y=\"112\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"9.5\">auriculotemporal</text><text paint-order=\"stroke\" stroke=\"#0B1020\" stroke-width=\"3\" stroke-linejoin=\"round\" x=\"450\" y=\"200\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"9\">to masseter</text><text x=\"386\" y=\"182\" fill=\"#F6C445\" text-anchor=\"start\" font-size=\"11\" font-weight=\"700\">V3</text><circle cx=\"356\" cy=\"196\" r=\"7\" fill=\"none\" stroke=\"#FFC61A\" stroke-width=\"2.2\"/><circle cx=\"356\" cy=\"196\" r=\"2\" fill=\"#FFC61A\"/><path d=\"M346 210H368\" stroke=\"#FFC61A\" stroke-width=\"2\"/><path d=\"M362 205l7 5-7 5\" fill=\"none\" stroke=\"#FFC61A\" stroke-width=\"2\"/><path d=\"M356 189L356 46\" stroke=\"#FFC61A\" stroke-width=\"1\" opacity=\".7\"/><text x=\"250\" y=\"30\" fill=\"#FFC61A\" text-anchor=\"start\" font-size=\"10.5\" font-weight=\"700\">entry: below the middle of the arch, over the notch</text><text x=\"250\" y=\"43\" fill=\"#FFC61A\" text-anchor=\"start\" font-size=\"9.5\">1 straight in to the plate · 2 withdraw, redirect back and down</text><path d=\"M14 352H38\" stroke=\"#D8402F\" stroke-width=\"4\"/><path d=\"M14 370H38\" stroke=\"#D8402F\" stroke-width=\"3\" stroke-dasharray=\"5 4\"/><text x=\"44\" y=\"356\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9\">maxillary a., outer surface (usual)</text><text x=\"44\" y=\"374\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9\">deep course (variant)</text><ellipse class=\"spread\" cx=\"374\" cy=\"214\" rx=\"20\" ry=\"22\" fill=\"#1FC8B4\"/><text x=\"628\" y=\"14\" fill=\"#8C97AD\" text-anchor=\"end\" font-size=\"9\">adult · side view, front to the left · proportions illustrative</text></g></svg>",
    cap: "Adult, left side, front to the left; the zygomatic arch, masseter and ramus are cut away. The needle enters below the middle of the arch over the mandibular notch, meets the lateral pterygoid plate, and is withdrawn slightly and redirected backwards and downwards to the mandibular nerve leaving the foramen ovale. The maxillary artery is drawn on the outer surface of the lateral pterygoid, its usual course, with the deep course dashed. Proportions illustrative. Original illustration, not to scale." };

  R.mand_cs = {
    title: "Mandibular nerve block: lateral extraoral approach through the mandibular notch, with a nerve stimulator",
    scanTitle: "Schematic transverse section below the zygomatic arch, through the mandibular notch, adult (not an ultrasound image)",
    mm: 0.11, entry: [372, 46], target: [358, 306], ori: ["Anterior", "Posterior"], no3d: 1,
    sv: { region: "Left side of the head", view: { body: "head" } }, coverVol: 5,
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin below the zygomatic arch. No fascial pop is modelled for this block." },
      { id: "pre", n: "Skin", d: SKIN, t: "The skin below the zygomatic arch. No fascial pop is modelled for this block." }
    ],
    shapes: shapes,
    groove: "M338 296H432V368H338Z",
    zones: {
      air: ["Above the skin", "Enter below the midpoint of the zygomatic arch, over the mandibular notch, perpendicular to the skin." + c(10) + c(9)],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Just under the skin", "Too shallow: an injection here raises a skin wheal."],
      groove: ["Behind the lateral pterygoid plate", "The space just behind the posterior border of the plate, where the mandibular nerve lies." + c(5) + c(12)],
      deep: ["Infratemporal fossa", "The space between the mandible and the pterygoid process. It holds the maxillary artery, the pterygoid muscles and veins, and the branches of the nerve." + c(2)]
    },
    targetNote: "This is the target: just behind the posterior border of the lateral pterygoid plate, beside the mandibular nerve.",
    la: { "in": [380, 322, 44, 28], ex: [380, 322, 44, 28] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS, pressNote: PRESS,
    stimNote: "In the stimulator technique, contraction of the chewing muscles confirms that the mandibular nerve is near. One series started at 1.5 mA and reduced the current to 0.4 mA with the twitch still present; NYSORA advises the lowest current, around 0.5 mA. No study has measured thresholds for this nerve: the 0.2 mA check in this model comes from brachial plexus studies.",
    avoidNote: "Aspirate before injecting: the maxillary artery and the pterygoid veins lie in the fossa.",
    wrongNote: "Note where this structure lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only.",
      tri: "A skin wheal: too shallow. Advance through the masseter and the notch towards the lateral pterygoid plate.", triZ: [],
      z: { mas: ["Inside the masseter. Keep going through the notch.", 24, 12],
        tem: ["Inside temporalis, in front of the notch. Withdraw and enter further back, behind the coronoid process.", 24, 14],
        lpm: ["Inside the lateral pterygoid. Advance to the plate, then just behind its posterior border.", 26, 12] },
      deep: "The fluid spreads in the infratemporal fossa, away from the nerve trunk. In cadavers, injectate placed in the pterygomandibular space reached the inferior alveolar, lingual and buccal nerves, but not the mandibular nerve trunk or the auriculotemporal nerve." + c(17),
      far: [50, "Behind the plate, but away from the nerve. Bring the tip back to the posterior border of the plate."],
      good: { "in": "The fluid spreads behind the lateral pterygoid plate, around the mandibular nerve.", ex: "The fluid spreads behind the lateral pterygoid plate, around the mandibular nerve." },
      tail: "5 mL of ropivacaine 0.5% was used for each block in the stimulator technique and in a randomised trial of bilateral blocks under general anaesthesia. In cadavers, 3 mL placed at the same point under ultrasound stained the nerve and its branches in all 10.",
      refuse: REFUSE
    },
    cover: COVER,
    svFigOff: FIG,
    steps: [
      { to: 20, say: "The needle enters below the zygomatic arch, over the mandibular notch, between the coronoid process in front and the condyle behind. It goes in perpendicular to the skin." },
      { to: 70, say: "It crosses the masseter.", hold: 2600 },
      { to: 220, say: "Through the notch, into the infratemporal fossa and the lateral pterygoid muscle. The maxillary artery lies close by.", hold: 3000 },
      { to: "L", say: "The tip reaches the posterior border of the lateral pterygoid plate. With the stimulator at 1.5 mA, masseter and temporalis contract: a jaw jerk.", on: 1, ma: 1.5, hold: 3200 },
      { say: "Turn the current down. At 0.4 mA the jaw twitch is still there, as in the published series: the tip is close to the nerve.", ma: 0.4, hold: 2800 },
      { say: "Down to 0.2 mA, a check taken from brachial plexus studies: no twitch, so the stimulator gives no sign that the tip is inside the nerve. No threshold study exists for the mandibular nerve.", ma: 0.2, hold: 3200 },
      { say: "Aspirate and inject 5 mL of ropivacaine 0.5% (25 mg) in small amounts. The fluid spreads behind the plate, around the nerve.", inject: 1, vol: 5, hold: 4000 },
      { say: "In the real technique the needle touches the plate first, then is withdrawn slightly and redirected backwards and downwards, behind the plate. This model shows only the final path.", hold: 3600 },
      { say: "Now try it yourself: hit the coronoid process, find the plate, and inject deep in the fossa to see the fluid miss the nerve trunk.", hold: 3400 }
    ]
  };
})();
