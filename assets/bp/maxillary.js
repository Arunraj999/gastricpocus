/* NORA² block player: maxillary nerve block, suprazygomatic approach (id "max_sz").
   DRAFT awaiting clinical sign-off (6 December 2026). Original schematic, not an ultrasound image and not a true anatomical section.

   What the picture is: the layers met along the suprazygomatic needle path in a child of about one year, drawn as one flat
   plane that contains the needle. Top = the skin of the temple (lateral); down = deeper (medial). Left = anterior and caudal,
   right = posterior and cranial, because the needle is redirected anteriorly and caudally after touching the greater wing.
   The order of the layers follows Fell 2025 (ref 1): skin, temporal fascia, temporalis, superior head of the lateral pterygoid,
   then the pterygomaxillary fissure and the pterygopalatine fossa. The real ultrasound-guided technique places the probe below
   the zygomatic arch and passes the needle out of plane (refs 7, 11); that view is described in the page text, not drawn here.

   Scale: mm = 0.14 mm per px, so the frame is 90 mm wide and 50 mm deep.
   - A needle held perpendicular at the entry meets the greater wing at y = 216: 170 px x 0.14 = 23.8 mm. On CT in 55 infants
     (mean 8.5 months) the skin-to-greater-wing distance was 24.1 +/- 2.7 mm (Captier 2009, ref 2).
   - Entry [470,46] to target [366,336]: 308 px = 43.1 mm along the needle. In 20 children aged 10 to 23 months the needle depth
     was 42.4 +/- 3.9 mm (landmark) and 44.4 +/- 4.2 mm (ultrasound) (Suleiman 2026, ref 7). The depth card shows the vertical
     component only (4.1 cm). Depth grows with age (refs 3, 6), so these numbers apply to infants and toddlers.
   - Thicknesses of the soft tissue, temporalis and lateral pterygoid, and the width of the fissure, are schematic (no
     age-matched measurement was found); the fissure is drawn 4.5 mm wide because Suleiman describes it as a gap of a few mm.
   Fascia mapping (same trick as scp.js): `inv` is the skin line; `pre` is the temporal fascia, the layer the needle must cross
   (Fell describes resistance there). The groove is the fissure and fossa, so only an injection there counts as "good".
   Every muscle is listed in inj.z, so an injection inside a muscle is never scored as good.
   Scoping review, 6 Dec 2026: the maxillary artery is drawn on the outer (lateral; here upper) surface of the lateral pterygoid,
   its commonest course: lateral in 64.2% of 500 sides on CT angiography and 79.6% of 5938 arteries pooled from 32 studies
   (Piagkou 2025, ref 40; adult data, the relation has not been measured in infants). The superior edge of the LPt shape was
   lowered by 8 px at its anterior end so that the artery sits between temporalis and the muscle. Dose: 0.15 mL/kg of
   ropivacaine 0.2% each side (refs 11-13) = 1.5 mL, 3 mg, 0.3 mg/kg at 10 kg; both sides 6 mg, 0.6 mg/kg, below every
   paediatric maximum (refs 46, 48, 49). svFig: original side view of an infant head (left side), proportions illustrative;
   child: 1, so the adult 3D model is never offered. Target moved 8 px deeper ([366,336] -> [366,344], 1.1 mm, still in the
   fissure) so that 1.5 mL reaches V2 in the model; before, the spread stopped 1 mm short and the nerve was never shown as reached. */
(function () {
  "use strict";
  var R = window.NORA_BP = window.NORA_BP || {};
  var c = function (n) { return ' <a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* reference numbers on maxillary-nerve.html:
     1 Fell 2025, 2 Captier 2009, 3 Marston 2018, 4 Prigge 2014, 5 Pusnik 2026, 6 Peters 2024, 7 Suleiman 2026 (MRI),
     8 Mireault 2021, 9 Echaniz 2020, 10 Jerman 2026, 11 Sola 2012, 29 Nader 2013, 32 Radder 2018, 35 Yang 2014, 36 Hu 2007,
     37 Gadsden 2014, 38 Hadzic 2004, 39 Neal 2018, 40 Piagkou 2025, 43 Tashi 2016, 44 Iwanaga 2018,
     46 APA 2012, 47 Suresh 2018, 48 Vittinghoff 2018, 49 RA-UK Plan A Paeds, 50 ASRA News 2026, 51 NYSORA, 52 ropivacaine SmPC */
  var REFS = { press: 37, dog: 38, last: 39, cons: 1, where: 10 };

  var SKIN = "M0 47H640";
  var TFAS = "M0 64C160 63 320 62 480 62C560 62 610 63 640 64";
  var SENS = function (who, palsy) { return { cap: "No motor response: a sensory nerve", who: who, view: { body: "face" }, mus: [], palsy: palsy }; };

  function shapes() {
    return [
      { id: "tem", t: "muscle", n: "Temporalis", l: "Temp", k: "path", d: "M0 68C160 67 320 66 480 66C560 66 610 67 640 68V214H472C446 214 430 220 424 232C412 244 392 250 366 250C336 250 312 246 290 244C240 240 180 244 120 246C70 248 30 250 0 250Z", lx: 560, ly: 140, rec: "strong",
        x: "The first muscle under the temporal fascia. The needle passes through it, in front of the greater wing of the sphenoid.", c: 1 },
      { id: "lpt", t: "muscle", n: "Lateral pterygoid, superior head", l: "LPt", k: "path", d: "M300 264C330 264 360 262 392 254C420 250 440 248 472 248H640V316C560 318 480 320 430 318C408 316 392 306 376 302C352 296 326 290 306 280C296 276 294 268 300 264Z", lx: 520, ly: 286, rec: "strong",
        x: "The last muscle before the fissure. The maxillary artery usually runs on its outer (lateral) surface: lateral in 64.2% of 500 sides on CT angiography and in 79.6% of 5938 arteries pooled from 32 studies, deep to it in 29.6% and 19.9%. These are adult figures." + c(40), c: 0 },
      { id: "arch", t: "bone", n: "Zygomatic arch", l: "ZA", k: "path", d: "M292 82C292 70 320 66 370 66C420 66 442 70 442 82C442 94 420 100 370 100C320 100 292 94 292 82Z", lx: 366, ly: 87, rec: "strong",
        hit: ["Bone: the zygomatic arch", "The entry lies just above the arch, at the angle it makes with the frontal process of the zygomatic bone. Withdraw and keep the needle above and behind the arch." + c(1)],
        x: "The entry point lies just above it, at the frontozygomatic angle." + c(1) + c(2), c: 0 },
      { id: "cor", t: "bone", n: "Coronoid process of the mandible", l: "Cor", k: "path", d: "M196 150C214 128 262 124 290 140C300 170 296 210 284 240H210C196 214 190 176 196 150Z", lx: 244, ly: 190, rec: "weak",
        hit: ["Bone: the coronoid process of the mandible", "Too far anterior and lateral. Temporalis inserts here. Withdraw and redirect towards the fissure."],
        x: "Lateral to the infratemporal fossa. In a cadaver study the bony landmarks seen with ultrasound below the arch were the maxilla and the coronoid process, which placed the needle tip in the infratemporal fossa rather than the pterygopalatine fossa." + c(8), c: 0 },
      { id: "gw", t: "bone", n: "Greater wing of the sphenoid", l: "GWS", k: "path", d: "M424 232C430 220 446 214 472 214H640V246H472C446 246 430 244 424 232Z", lx: 560, ly: 234, rec: "strong",
        hit: ["Bone: the greater wing of the sphenoid", "The first bony contact of the landmark technique. On CT in infants it lay 24.1 mm from the skin." + c(2) + " Withdraw a few millimetres and redirect anteriorly and caudally, towards the fissure." + c(7)],
        x: "The first bony contact of the landmark technique, about 24 mm deep in infants." + c(2), c: 0 },
      { id: "mx", t: "bone", n: "Maxilla (maxillary tuberosity)", l: "Max", k: "path", d: "M0 318C100 314 200 312 270 314C310 316 334 320 346 326C350 330 352 340 352 350V400H0Z", lx: 150, ly: 360, rec: "strong",
        hit: ["Bone: the back of the maxilla", "The tip is against the maxillary tuberosity, the front edge of the fissure. Do not inject against bone: withdraw slightly. In cadavers, injection with the tip at the tuberosity still gave the second-highest concentrations in the fossa." + c(10)],
        x: "The front wall of the pterygopalatine fossa.", c: 1 },
      { id: "lpp", t: "bone", n: "Lateral pterygoid plate", l: "LPP", k: "path", d: "M384 400C382 380 382 352 386 336C390 328 400 324 420 324H640V400Z", lx: 520, ly: 366, rec: "strong",
        hit: ["Bone: the lateral pterygoid plate", "The back wall of the fissure. Withdraw slightly and redirect a little anteriorly. In cadavers, a more anterior tip gave higher concentrations in the fossa." + c(10)],
        x: "The back wall of the pterygopalatine fossa.", c: 1 },
      { id: "ppv", t: "vein", n: "Pterygoid venous plexus", l: "PVP", k: "ellipse", cx: 288, cy: 294, rx: 11, ry: 6, lx: 262, ly: 284, avoid: 1, rec: "weak",
        x: "Veins around the lateral pterygoid in the infratemporal fossa. Aspirate before each injection." + c(39) },
      { id: "dta", t: "artery", n: "Deep temporal artery", l: "DTA", k: "circle", cx: 566, cy: 176, r: 4, lx: 566, ly: 166, avoid: 1, rec: "weak",
        x: "Lies posterior to the needle path, in the temporal fossa." + c(1), c: 0 },
      { id: "ma", t: "artery", n: "Maxillary artery", l: "MA", k: "circle", cx: 322, cy: 256, r: 5, lx: 298, ly: 260, avoid: 1, rec: "strong",
        x: "Crosses the infratemporal fossa and enters the pterygopalatine fossa through the fissure, below the nerve." + c(1) + " It usually runs on the outer surface of the lateral pterygoid (64.2% of 500 adult sides on CT angiography; 79.6% pooled), less often deep to it or through it." + c(40) + " In computed tomography angiograms of 89 children, a simulated suprazygomatic needle path was clear of it in 99.4% of sides, against 42.6% and 65.2% for two infrazygomatic paths." + c(5), c: 0 },
      { id: "ma3", t: "artery", n: "Maxillary artery in the fossa", l: "MA", k: "circle", cx: 358, cy: 388, r: 5, lx: 340, ly: 396, avoid: 1, rec: "weak",
        x: "The last part of the maxillary artery lies in the lower part of the fossa, below the nerve." + c(1), c: 0 },
      { id: "v2", t: "nerve", n: "Maxillary nerve (V2)", l: "V2", k: "circle", cx: 372, cy: 366, r: 6, lx: 404, ly: 352, rec: "strong", target: 1,
        m: "The skin of the lower eyelid, the side of the nose, the cheek and the upper lip, the upper teeth and the palate", s: "No twitch: a sensory nerve",
        x: "Crosses the upper part of the pterygopalatine fossa after leaving the skull through the foramen rotundum. It is purely sensory." + c(1), c: 0,
        r3: SENS("Maxillary nerve (V2) → skin of the mid-face, upper teeth and palate", "numbness of the lower eyelid, side of the nose, cheek, upper lip, upper teeth and palate on that side.") }
    ];
  }

  var COVER = {
    nerves: { "Trigeminal nerve, maxillary division (V2)": "yes" },
    skinTitle: "Cutaneous nerves",
    dermL: [["ION", "Lower eyelid, side of the nose, upper lip and cheek (infraorbital nerve, the end branch of V2)", "yes"],
      ["GPN", "Hard palate (greater palatine nerve) and soft palate (lesser palatine nerves)", "yes"],
      ["NPN", "Front of the hard palate (nasopalatine nerve)", "yes"]],
    groups: [],
    myoTitle: "Motor block: none expected",
    myo: [],
    myoNote: "The maxillary nerve is purely sensory, so no muscle is weakened. In adults treated for facial pain, injection into the pterygopalatine fossa also numbed the ophthalmic and mandibular areas in 12 of 15 patients; the mandibular nerve supplies the jaw muscles, which are not yet in the 3D model.",
    osteoTitle: "Bone and teeth",
    osteo: [["Maxilla and upper teeth: extractions in adults were done under an extraoral maxillary nerve block", "yes", 32]],
    bones: { "right maxilla": "yes" },
    view: { body: "face" },
    level: ["Suprazygomatic approach", "The needle crosses temporalis and the lateral pterygoid to the pterygomaxillary fissure. On MRI in children, the injectate reached the nerve in the fossa after 65% (landmark) and 70% (ultrasound) of blocks.", 7],
    cites: { derm: [35, 36, 1], myo: [1, 29], osteo: [32] },
    note: "Draft awaiting clinical sign-off (6 December 2026). Skin territories are whole-division maps on an adult 3D model; the head is shown skin-only. The branch areas listed above are from cadaver studies and the technique review."
  };
  var SV = { region: "Left side of the face", view: { body: "face" } };
  var PRESS = "No pressure study exists for the maxillary nerve. At the interscalene roots, with the needle touching a root, opening injection pressure reached 15 psi or more";
  var REFUSE = "No pressure study exists for the maxillary nerve. At the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.";
  var STIM = "The maxillary nerve is purely sensory, so a nerve stimulator gives no motor response to seek. This model does not use one for this block.";
  var CONS = "No consensus statement lists the structures to identify for this block. Those marked are named in the technique descriptions and anatomical studies on this page.";
  var RECLAB = { strong: ["Named in the technique descriptions", "named in the technique descriptions"], weak: ["Also worth knowing", "also worth knowing"] };

  var FIG = { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 400\" role=\"img\" aria-label=\"Side view of an infant head with the zygomatic arch and mandible cut away: the maxillary nerve crossing the pterygopalatine fossa behind the maxilla, the pterygomaxillary fissure, the lateral pterygoid with the maxillary artery on its outer surface and a dashed deep variant, and the needle entering at the frontozygomatic angle\"><rect width=\"640\" height=\"400\" fill=\"#0B1020\"/><g font-family=\"ui-monospace,SFMono-Regular,Menlo,Consolas,monospace\" font-size=\"11\" fill=\"#C9D2E3\"><path d=\"M132 0C100 30 86 70 88 112C88 126 92 136 96 146C88 160 74 180 64 196C62 204 68 208 78 210C76 220 74 230 78 238C72 246 74 256 82 262C78 276 82 292 98 306C118 324 146 338 176 346C206 354 232 370 246 400H640V0Z\" fill=\"#C99A86\" fill-opacity=\".09\"/><path d=\"M132 0C100 30 86 70 88 112C88 126 92 136 96 146C88 160 74 180 64 196C62 204 68 208 78 210C76 220 74 230 78 238C72 246 74 256 82 262C78 276 82 292 98 306C118 324 146 338 176 346C206 354 232 370 246 400\" fill=\"none\" stroke=\"#C99A86\" stroke-width=\"2\"/><path d=\"M556 196C580 190 600 208 600 236C600 262 590 284 572 292C560 296 552 290 552 278C552 266 560 258 556 246C552 234 544 226 546 212C548 204 550 198 556 196Z\" fill=\"none\" stroke=\"#C99A86\" stroke-width=\"2\"/><g data-k=\"tem\"><path d=\"M244 44C330 24 440 32 512 84C530 124 524 160 504 192H254C242 140 238 90 244 44Z\" fill=\"#8E3B46\" fill-opacity=\".36\"/><path d=\"M266 58L320 190M330 44L352 190M410 46L392 190M482 76L430 190\" stroke=\"#B9707A\" stroke-width=\"1\" opacity=\".55\"/></g><text x=\"452\" y=\"70\" fill=\"#F2DADA\" text-anchor=\"middle\" font-size=\"11\">temporalis</text><ellipse cx=\"178\" cy=\"150\" rx=\"46\" ry=\"44\" fill=\"#121828\" stroke=\"#EFE6CF\" stroke-width=\"3\"/><circle cx=\"174\" cy=\"152\" r=\"28\" fill=\"#24304A\" stroke=\"#7E93BD\"/><text x=\"178\" y=\"100\" fill=\"#C9D2E3\" text-anchor=\"middle\" font-size=\"10\">orbit</text><path d=\"M222 110C234 130 240 162 240 196H252C252 160 246 124 232 102Z\" fill=\"#EFE6CF\"/><path data-k=\"mx\" d=\"M122 196C160 194 210 194 252 196C254 214 252 226 246 232C244 270 244 300 240 312C232 330 218 338 200 338L122 338C112 300 112 236 122 196Z\" fill=\"#EFE6CF\"/><text x=\"132\" y=\"300\" fill=\"#3A3020\" text-anchor=\"start\" font-size=\"11\">maxilla</text><text x=\"132\" y=\"313\" fill=\"#3A3020\" text-anchor=\"start\" font-size=\"9.5\">tuberosity at</text><text x=\"132\" y=\"324\" fill=\"#3A3020\" text-anchor=\"start\" font-size=\"9.5\">the back</text><path data-k=\"arch\" d=\"M252 198H494C504 198 508 205 506 212C504 218 498 220 490 220H252\" fill=\"none\" stroke=\"#EFE6CF\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><text x=\"424\" y=\"213\" fill=\"#C9D2E3\" text-anchor=\"middle\" font-size=\"9.5\">zygomatic arch, cut away</text><path data-k=\"gw\" d=\"M252 222H470V231H252Z\" fill=\"#EFE6CF\" opacity=\".92\"/><text x=\"372\" y=\"230\" fill=\"#3A3020\" text-anchor=\"middle\" font-size=\"8.5\">greater wing (roof)</text><path d=\"M240 232H262C262 262 256 300 244 336C240 300 240 266 240 232Z\" fill=\"#05070D\"/><path data-k=\"lpp\" d=\"M262 232C270 252 274 290 274 320L284 392H264C258 366 252 348 244 336C256 300 262 262 262 232Z\" fill=\"#EFE6CF\"/><path d=\"M478 238C488 228 506 230 510 240C512 250 506 258 498 260L494 296H478L480 258C472 252 472 244 478 238Z\" fill=\"#EFE6CF\"/><path data-k=\"cor\" d=\"M478 296C474 322 470 352 460 380M494 296C500 330 496 360 476 388M334 236C320 270 314 330 316 388\" fill=\"none\" stroke=\"#EFE6CF\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><text x=\"512\" y=\"236\" fill=\"#C9D2E3\" text-anchor=\"start\" font-size=\"9.5\">condyle</text><text x=\"320\" y=\"394\" fill=\"#C9D2E3\" text-anchor=\"start\" font-size=\"9.5\">mandible, cut away</text><path d=\"M524 306L478 304\" stroke=\"#D8402F\" stroke-width=\"3\" stroke-dasharray=\"3 3\" opacity=\".6\"/><path d=\"M478 304C440 300 380 288 330 272C300 262 276 254 262 250\" fill=\"none\" stroke=\"#D8402F\" stroke-width=\"3\" stroke-dasharray=\"5 4\" opacity=\".8\"/><g data-k=\"lpt\"><path d=\"M268 232L480 244L482 272C424 278 344 306 278 338L272 300Z\" fill=\"#8E3B46\" fill-opacity=\".84\"/><path d=\"M272 266C340 260 420 258 480 258\" stroke=\"#D88C96\" stroke-width=\"1.2\" fill=\"none\"/></g><text x=\"326\" y=\"254\" fill=\"#FFFFFF\" text-anchor=\"start\" font-size=\"10.5\">lateral pterygoid</text><text x=\"326\" y=\"280\" fill=\"#F2DADA\" text-anchor=\"start\" font-size=\"9.5\">two heads</text><g data-k=\"ppv\" fill=\"none\" stroke=\"#3564CC\" stroke-width=\"2\"><path d=\"M330 330c8-8 16 8 24 0s16 8 24 0 16 8 24 0\"/><path d=\"M350 345c8-8 16 8 24 0s16 8 24 0\"/></g><text x=\"414\" y=\"344\" fill=\"#9DB6F0\" text-anchor=\"start\" font-size=\"9.5\">pterygoid veins</text><path data-k=\"ma\" d=\"M478 298C452 296 420 294 370 288C330 284 300 276 280 266C270 260 264 254 258 250\" fill=\"none\" stroke=\"#D8402F\" stroke-width=\"5\" stroke-linecap=\"round\"/><path data-k=\"dta\" d=\"M452 292C456 240 462 180 470 120\" fill=\"none\" stroke=\"#D8402F\" stroke-width=\"2.4\"/><text x=\"476\" y=\"118\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9.5\">deep temporal a.</text><path data-k=\"ma3\" d=\"M256 250C248 248 242 244 236 240M252 254C248 280 246 306 244 330\" fill=\"none\" stroke=\"#D8402F\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"258\" cy=\"237\" r=\"4.5\" fill=\"#05070D\" stroke=\"#EFE6CF\" stroke-width=\"1.5\"/><g data-k=\"v2\" fill=\"none\" stroke=\"#F6C445\" stroke-linecap=\"round\"><path d=\"M258 237C252 236 246 236 240 234\" stroke-width=\"5\"/><path d=\"M240 234C228 224 212 210 196 206C170 202 146 204 126 214\" stroke-width=\"3\" stroke-dasharray=\"7 4\"/><path d=\"M122 216C112 208 104 200 98 194M122 218C108 222 96 226 86 230M122 220C114 232 106 242 100 252\" stroke-width=\"2.4\"/><path d=\"M248 244C246 272 244 302 242 334\" stroke-width=\"2\"/></g><ellipse cx=\"249\" cy=\"243\" rx=\"4.5\" ry=\"3.5\" fill=\"#F6C445\" opacity=\".8\"/><circle cx=\"124\" cy=\"216\" r=\"4\" fill=\"#05070D\" stroke=\"#EFE6CF\" stroke-width=\"1.5\"/><text x=\"206\" y=\"228\" fill=\"#3A3020\" text-anchor=\"start\" font-size=\"11\" font-weight=\"700\">V2</text><text x=\"132\" y=\"242\" fill=\"#3A3020\" text-anchor=\"start\" font-size=\"9.5\">infraorbital</text><text x=\"132\" y=\"253\" fill=\"#3A3020\" text-anchor=\"start\" font-size=\"9.5\">foramen</text><path d=\"M242 334L236 358\" stroke=\"#F6C445\" stroke-width=\"1\" stroke-dasharray=\"2 3\"/><text x=\"232\" y=\"372\" fill=\"#F6C445\" text-anchor=\"end\" font-size=\"9.5\">palatine nerves</text><circle cx=\"258\" cy=\"190\" r=\"7\" fill=\"none\" stroke=\"#FFC61A\" stroke-width=\"2.2\"/><circle cx=\"258\" cy=\"190\" r=\"2\" fill=\"#FFC61A\"/><path d=\"M256 197L248 236\" stroke=\"#FFC61A\" stroke-width=\"2.4\" stroke-dasharray=\"6 4\"/><path d=\"M242 226l6 11 6-10\" fill=\"none\" stroke=\"#FFC61A\" stroke-width=\"2\"/><text x=\"268\" y=\"146\" fill=\"#FFC61A\" text-anchor=\"start\" font-size=\"10.5\" font-weight=\"700\">entry: frontozygomatic angle</text><text x=\"268\" y=\"160\" fill=\"#FFC61A\" text-anchor=\"start\" font-size=\"9.5\">1 in to the greater wing</text><text x=\"268\" y=\"173\" fill=\"#FFC61A\" text-anchor=\"start\" font-size=\"9.5\">2 redirect anterior + caudal</text><path d=\"M268 176L262 184\" stroke=\"#FFC61A\" stroke-width=\"1\" opacity=\".7\"/><path d=\"M506 330H530\" stroke=\"#D8402F\" stroke-width=\"4\"/><path d=\"M506 362H530\" stroke=\"#D8402F\" stroke-width=\"3\" stroke-dasharray=\"5 4\"/><text x=\"536\" y=\"334\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9.5\">maxillary a.,</text><text x=\"536\" y=\"345\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9\">outer surface</text><text x=\"536\" y=\"355\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9\">(usual)</text><text x=\"536\" y=\"366\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9\">deep course</text><text x=\"536\" y=\"376\" fill=\"#FF9A8A\" text-anchor=\"start\" font-size=\"9\">(variant)</text><ellipse class=\"spread\" cx=\"250\" cy=\"262\" rx=\"15\" ry=\"30\" fill=\"#1FC8B4\"/><text x=\"628\" y=\"16\" fill=\"#8C97AD\" text-anchor=\"end\" font-size=\"9\">infant about 1 year · side view, front to the left · proportions illustrative</text></g></svg>",
    cap: "Infant, left side, front to the left; the zygomatic arch and mandible are cut away. The needle enters at the frontozygomatic angle, touches the greater wing, then is redirected anteriorly and caudally to the pterygomaxillary fissure, where V2 crosses the fossa behind the maxilla. The maxillary artery is drawn on the outer surface of the lateral pterygoid, its usual course in adults, with the deep course dashed. Proportions illustrative; child about 1 year, 10 kg. Original illustration, not to scale." };

  R.max_sz = {
    title: "Maxillary nerve block, suprazygomatic approach: layers along the needle path in a child of about one year",
    scanTitle: "Schematic of the layers along the suprazygomatic needle path, about 1 year of age (not an ultrasound image)",
    mm: 0.14, entry: [470, 46], target: [366, 344], ori: ["Anterior and caudal", "Posterior and cranial"], no3d: 1,
    sv: SV, injScale: 0.2, coverVol: 1.5, child: 1, svFig: FIG,
    fascia: [
      { id: "inv", n: "Skin", d: SKIN, t: "The skin of the temple, just above the zygomatic arch." },
      { id: "pre", n: "Temporal fascia", d: TFAS, res: 14, t: "A firm layer over temporalis. Resistance is felt as the needle passes through it." }
    ],
    shapes: shapes(),
    groove: "M346 316H392V400H346Z",
    zones: {
      air: ["Above the skin", "Insert the needle just above the zygomatic arch, at the frontozygomatic angle." + c(1) + c(2)],
      subcut: ["Skin", "The needle is in the skin."],
      tri: ["Subcutaneous tissue of the temple", "Above the temporal fascia. An injection here raises a wheal under the skin."],
      groove: ["Pterygomaxillary fissure and pterygopalatine fossa", "The fissure is the gap between the back of the maxilla and the lateral pterygoid plate, only a few millimetres wide; it leads into the fossa that holds the maxillary nerve." + c(7) + c(1)],
      deep: ["Infratemporal fossa", "Fat between temporalis, the lateral pterygoid and the maxilla, lateral to the fissure. The maxillary artery and the pterygoid veins run here." + c(1) + c(6)]
    },
    targetNote: "This is the target: the entrance of the pterygomaxillary fissure, between the maxilla and the lateral pterygoid plate.",
    la: { "in": [366, 352, 14, 22], ex: [366, 352, 14, 22] },
    consensus: CONS, recLab: RECLAB,
    refs: REFS, pressNote: PRESS,
    noStim: 1, stimNote: STIM,
    avoidNote: "Before the needle goes in, know the course of the maxillary artery: it crosses the infratemporal fossa and enters the pterygopalatine fossa through the fissure.",
    wrongNote: "Note where this structure lies and keep the needle away from it.",
    inj: {
      skin: "A skin wheal only.",
      tri: "A wheal under the skin of the temple: too shallow. The temporal fascia and temporalis lie beneath.", triZ: [],
      z: {
        tem: ["Inside temporalis: the fluid stays in the temporal fossa, far from the nerve. Advance, keeping in front of the greater wing of the sphenoid.", 20, 14],
        lpt: ["Inside the lateral pterygoid. The fissure lies just beyond it: advance a few millimetres.", 18, 12]
      },
      deep: "In the infratemporal fossa, lateral to the fissure. Fluid placed here may stay outside the pterygopalatine fossa: on MRI in children the injectate reached the infratemporal fossa after 100% of landmark and 90% of ultrasound-guided blocks, but the nerve in the fossa after only 65% and 70%." + c(7) + " In cadavers, concentrations in the fossa varied widely when the tip was in the infratemporal fossa away from bone." + c(10),
      good: { "in": "The fluid enters the pterygomaxillary fissure and fills the pterygopalatine fossa around the maxillary nerve.", ex: "The fluid enters the fissure and the fossa." },
      tail: "In cadavers, the concentration of local anaesthetic in the fossa was highest with the tip in the fissure or the fossa itself.",
      refuse: REFUSE
    },
    cover: COVER,
    steps: [
      { to: 10, say: "The needle enters at the frontozygomatic angle, just above the zygomatic arch. In the landmark technique it first goes in perpendicular to the skin until it touches the greater wing of the sphenoid, about 24 mm deep in infants." },
      { to: "pre+3", fas: "pre", hold: 2600 },
      { to: 150, say: "Withdrawn a few millimetres and redirected anteriorly and caudally, the needle crosses temporalis in front of the greater wing.", hold: 3000 },
      { to: "lpt+6", say: "It then passes through the superior head of the lateral pterygoid. The maxillary artery usually runs on the outer surface of this muscle, close to the path.", hold: 3200 },
      { to: "L", say: "The tip reaches the entrance of the pterygomaxillary fissure, between the maxilla and the lateral pterygoid plate. Aspirate.", hold: 2800 },
      { say: "Inject 0.15 mL/kg of ropivacaine 0.2% slowly: 1.5 mL (3 mg, 0.3 mg/kg) for a 10 kg child, and the same on the other side. The fluid enters the fissure and fills the fossa around the nerve.", inject: 1, vol: 1.5, hold: 4000 },
      { say: "It does not always get there: on MRI in children, the injectate reached the nerve in the fossa after 65% of landmark and 70% of ultrasound-guided blocks.", hold: 4400 },
      { say: "Now try it yourself: aim straight down to touch the greater wing, and inject in the infratemporal fossa to see the fluid stay outside the fissure.", hold: 3400 }
    ]
  };
})();
