/* NORA² axillary nerve block (posterior approach): full block for the player and the 3D second screen.
   Reference numbers are those on axillary-nerve.html. Original schematic, not to scale for any one patient.
   Draft awaiting clinical sign-off (6 December 2026). */
(function () {
  var NOTE = "Draft awaiting clinical sign-off (6 December 2026). This block, its schematic and the 3D skin, myotome and osteotome views follow the sources cited on this page and have not yet been reviewed. The model colours whole bones: a pale humerus means only part of it (here the back of the joint capsule and the humeral head) is covered.";
  var BACK = { body: "backarm" };
  (window.NORA_BP = window.NORA_BP || {})["axnerve"] = {
    title: "Axillary nerve block: posterior approach, behind the surgical neck of the humerus",
    scanTitle: "Sonoanatomy behind the surgical neck of the humerus",
    entry: [640, 60], target: [292, 300], mm: 0.125, ori: ["Cranial", "Caudal"], no3d: 1,
    recLab: { strong: ["Named in the technique", "technique"], weak: ["Worth finding", "worth finding"] },
    fascia: [
      { id: "inv", n: "Fascia over deltoid", d: "M0 88C160 84 320 86 480 90C560 92 600 92 640 92", t: "The first layer beneath the subcutaneous fat. Deltoid lies directly under it." },
      { id: "pre", n: "Deep fascia of deltoid", d: "M0 250C120 252 230 258 330 262C430 266 540 262 640 254", t: "The deep surface of deltoid. The axillary nerve and the posterior circumflex humeral artery run beneath it, on the back of the humerus, after they leave the quadrangular space. Fluid left above this layer stays in the muscle." }
    ],
    shapes: [
      { id: "del", t: "muscle", n: "Deltoid, posterior part", l: "DELTOID", k: "path", d: "M0 88C160 84 320 86 480 90C560 92 600 92 640 92V254C540 262 430 266 330 262C230 258 120 252 0 250Z", lx: 430, ly: 176, rec: "strong", x: "The thick superficial muscle of the shoulder. Supplied by the axillary nerve; it abducts the shoulder. The needle crosses it to reach the space beneath.", c: 1 },
      { id: "tm", t: "muscle", n: "Teres minor", l: "TM", k: "path", d: "M0 262C70 258 160 258 236 264C248 290 244 318 230 340C150 328 70 312 0 300Z", lx: 112, ly: 286, rec: "strong", x: "Deep to deltoid on the cranial side of the space. It forms the upper border of the quadrangular space and is supplied by the posterior branch of the axillary nerve.", c: 1 },
      { id: "tric", t: "muscle", n: "Triceps brachii", l: "TRICEPS", k: "path", d: "M372 270C450 272 540 268 640 262V350C560 352 480 354 400 354C384 330 374 300 372 270Z", lx: 520, ly: 314, rec: "strong", x: "Deep to deltoid on the caudal side of the space. The published technique names triceps as one border of the space; it does not say which head. Supplied by the radial nerve.", c: 1 },
      { id: "hum", t: "bone", n: "Humerus, surgical neck", l: "HUMERUS", k: "path", d: "M0 304C70 312 150 330 230 342C300 352 380 356 460 356C540 356 600 354 640 352V400H0Z", cortex: "M0 304C70 312 150 330 230 342C300 352 380 356 460 356C540 356 600 354 640 352", lx: 470, ly: 384, rec: "strong",
        hit: ["Bone contact: the back of the humerus", "The nerve and the artery lie on the bone here. Withdraw a millimetre so the tip lies beside the nerve, cranial to the artery, before you inject."],
        x: "A bright line with a dark shadow beneath it: the back of the humerus at its surgical neck. The nerve and the artery lie on the bone, with the shaft forming the deep border of the space.", c: 1 },
      { id: "pcha", t: "artery", n: "Posterior circumflex humeral artery", l: "PCHA", k: "circle", cx: 304, cy: 336, r: 12, lx: 344, ly: 340, avoid: 1, rec: "strong", x: "Round, pulsatile and close to the bone. The nerve runs with it, and colour Doppler finds it more easily than the nerve. In the volunteer study the needle tip was placed cranial to it.", c: 1 },
      { id: "axn", t: "nerve", n: "Axillary nerve", l: "AxN", k: "circle", cx: 272, cy: 320, r: 10, lx: 240, ly: 302, rec: "strong", target: 1, bright: 1,
        m: "Deltoid and teres minor", s: "Deltoid contracts and the shoulder abducts", mv: "sabd",
        x: "Winds round the back of the surgical neck of the humerus with the artery, beneath deltoid. It is often hard to see: in the volunteer study the artery and the muscles were the landmarks. Its anterior branch supplies the anterior and middle deltoid; the posterior branch supplies teres minor, usually the posterior deltoid, and the skin.", c: 5,
        r3: { cap: "Shoulder abduction", who: "Axillary nerve → deltoid and teres minor", re: "deltoid|teres minor", move: "sabd", view: { move: 1, zoom: 0.72 },
          mus: ["Deltoid", "Teres minor"], palsy: "Weak abduction of the shoulder from loss of deltoid, and numb skin over the outer shoulder." } }
    ],
    groove: "M236 262C280 262 330 264 372 268C374 300 384 330 400 354C340 356 280 350 230 342C244 318 248 290 236 264Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. In this model it enters at the caudal end of the probe, in plane, and travels towards the head."],
      subcut: ["Skin and subcutaneous tissue", "Over the back of the shoulder. Deltoid lies beneath."],
      tri: ["Between deltoid and the muscle beneath it", "The thin plane under deltoid, over teres minor or triceps. The nerve is not here: it lies in the space between these two muscles, on the bone."],
      groove: ["Beneath deltoid, between teres minor and triceps", "The space behind the neck of the humerus where the axillary nerve and the posterior circumflex humeral artery run after they leave the quadrangular space. This is where the local anaesthetic should go."],
      deep: ["Too deep", "The tip is beyond the space where the nerve runs. Withdraw."]
    },
    zoneNote: { tm: ["warn", "Too cranial: this is teres minor. The nerve lies caudal to it, beside the artery. "], tric: ["warn", "Too caudal: this is triceps. Redirect cranially, towards the space above the artery. "] },
    targetNote: "This is the target: beneath deltoid, cranial to the artery, beside the axillary nerve.",
    wrongNote: "Redirect towards the space beside the artery.",
    avoidNote: "Find the artery with colour Doppler before the needle goes in. The nerve runs beside it and is often harder to see.",
    consensus: "No consensus list has been published for this block. These are the structures named in the published volunteer technique.",
    la: { "in": [286, 312, 42, 24] },
    refs: { stim: 35, sens: 36, press: 37, cons: 1, where: 1, dog: 38, last: 39 },
    pressNote: "No study has measured it at this nerve. In patients having interscalene block, with the needle touching a root, opening injection pressure reached 15 psi or more",
    inj: {
      skin: "A skin wheal only. The nerve lies beneath deltoid, about 3 cm deep.",
      tri: "The fluid spreads between deltoid and the muscle beneath it, outside the space where the nerve runs.", triZ: [],
      z: { del: ["The fluid swells inside deltoid. The nerve lies beneath it: advance through the deep fascia of deltoid.", 24, 12],
        tm: ["The fluid swells inside teres minor. Withdraw and redirect caudally, towards the space beside the artery.", 20, 12],
        tric: ["The fluid swells inside triceps. Withdraw and redirect cranially, above the artery.", 20, 12] },
      deep: "Too deep. Withdraw.",
      far: [40, "The fluid opens the space beneath deltoid but is far from the nerve. Move the tip closer, cranial to the artery."],
      good: { "in": "The fluid fills the space beneath deltoid, cranial to the artery, and surrounds the nerve where it leaves the quadrangular space." },
      tail: "With 8 mL of lidocaine 2% placed here, all 12 volunteers had a sensory block of the axillary nerve and 10 had a complete motor block.",
      refuse: "No study has measured opening injection pressure at this nerve. In patients having interscalene block, it reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi."
    },
    steps: [
      { to: 14, say: "In this model the needle enters at the caudal end of the probe, in plane, and travels from caudal to cranial." },
      { to: "inv+3", fas: "inv", hold: 2600 },
      { to: "pre-14", say: "Through deltoid. Keep the whole shaft and the tip in view: the target is about 3 cm deep.", hold: 2800 },
      { to: "pre+2", pre: "Through the ", fas: "pre", hold: 3200 },
      { to: "L-2", say: "The tip lies in the space beneath deltoid, cranial to the artery. With the stimulator at 1.0 mA, deltoid twitches and the shoulder abducts.", on: 1, ma: 1, hold: 3000 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2400 },
      { to: "L+7", say: "Advance a millimetre. The twitch returns at 0.5 mA: the tip is close.", hold: 2400 },
      { say: "Down to 0.2 mA. No twitch: the tip is not inside the nerve.", ma: 0.2, hold: 2800 },
      { say: "Inject against low pressure. The volunteer study used 8 mL here: the fluid fills the space around the nerve.", inject: 1, vol: 8, hold: 4000 },
      { say: "For shoulder surgery this block is paired with a suprascapular nerve block: together they make the shoulder block.", hold: 4400 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ],
    sv: { region: "Right shoulder and arm, from behind", view: BACK, blockView: BACK,
      level: ["One nerve, two muscles and a patch of skin", "The axillary nerve supplies deltoid and teres minor and the skin over the outer shoulder. Its posterior branch carries the fibres to teres minor and the skin.", 5] },
    cover: {
      nerves: { "Superior lateral cutaneous nerve of arm (axillary nerve)": "yes" }, skinTitle: "Skin",
      dermL: [["AX", "Outer shoulder, over the lower deltoid: superior lateral cutaneous nerve of arm", "yes"],
        ["C3–4", "Top of the shoulder: supraclavicular nerves", "no"],
        ["T2", "Inner arm and axilla: intercostobrachial nerve", "no"],
        ["RN", "Back of the arm: posterior cutaneous nerve of arm", "no"]],
      groups: [{ re: "deltoid|teres minor", k: 5 }],
      myoTitle: "Motor block: the axillary nerve only",
      myo: [["AX", "Abduction", "Deltoid", "yes"], ["AX", "External rotation", "Teres minor; infraspinatus is spared and still rotates", "part"],
        ["SSN", "Start of abduction and external rotation", "Supraspinatus, infraspinatus: add a suprascapular block", "no"],
        ["C5–6", "Elbow flexion", "Biceps, brachialis", "no"], ["C8–T1", "Grip", "Forearm and hand muscles", "no"],
        ["PhN", "Diaphragm", "Paralysis in 2% with a posterior suprascapular block added", "no"]],
      myoNote: "In the volunteer study 10 of 12 had a complete motor block of the axillary nerve, so deltoid strength tests the block.",
      osteo: [["Lower back of the capsule and posterolateral humeral head: branches that ascend from the quadrangular space", "part", 6],
        ["Upper back of the capsule and subacromial bursa: suprascapular nerve", "no", 7],
        ["Front of the capsule: lateral pectoral and subscapular nerves", "no", 8]],
      bones: { "right humerus": "part" },
      view: BACK,
      peel: { c: [-200, -40, 1250], r: 350 },
      level: ["Joint branches leave early", "The articular branches ascend from the quadrangular space. Anatomists have suggested that a block behind the humerus probably misses them; the studies on this page did not test it, so the joint is shown as variable.", 9],
      cites: { derm: [1, 5], myo: [1, 5, 12], osteo: [6, 7, 8] },
      note: NOTE
    }
  };
})();

/* ---- v100 virtual nerve stimulator records (added 10 December 2026). Whole-block registry: the stim object below is keyed by shape id (axn)
   with the block-level fields beside it; mount() moves the per-nerve record onto the shape (stim-format.md section 4).
   Reference numbers (ref:N) are those on axillary-nerve.html: 1 Rothe 2011, 35 Bigeleisen 2009, 36 Perlas 2006. The response is the one named
   on nerveblocks.co.uk (shoulder page), given in full; the volunteer study placed the needle with the help of a stimulator but its abstract
   gives no current (ref 1). No source read names a response to reject at the quadrangular space. Thresholds are a teaching model.
   Draft awaiting clinical sign-off by Dr Arun Mohanraj. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); if (!P.axnerve) return;
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NBS = { short: "nerveblocks.co.uk, shoulder page (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: axillary and suprascapular nerve blocks (reached from nerveblocks.co.uk; dated 2009). Axillary nerve: twitching of deltoid. Its stimulator statements carry no in-line reference. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/AXNSSN.htm" };
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  P.axnerve.stim = {
    start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
    note: "In the volunteer study that described the block, needle placement was aided by simultaneous nerve stimulation because the nerve is hard to see; 8 mL of lidocaine 2% placed cranial to the posterior circumflex humeral artery gave a sensory block in all 12 and a complete motor block in 10 (ref 1). The abstract gives no current, pulse width or frequency. The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz, a teaching choice. No threshold study exists at this nerve: the 0.2 mA warning was measured at the trunks (ref 35), and no twitch does not prove distance (ref 36).",
    sources: ["ref:1", "ref:35", "ref:36", NBS, NEAL],
    axn: { threshold_mA: 0.3, slope: 0.04, limit_mm: 6.5, pulse_ms: 0.1, threshold_note: "Teaching model: 0.3 mA at contact, rising with the square of the distance; no source gives a measured current for this response.",
      responses: [
        { movement: "Deltoid twitch: the shoulder abducts", muscles: "deltoid, teres minor", nerve: "axillary nerve", roots: "C5, C6 (C4)", acceptable: true, move: "sabd", sketch: "sabd",
          note: "Twitching of deltoid is the response named for this nerve (nerveblocks.co.uk). That the shoulder abducts is the model's movement for deltoid, not a statement of the source. The stimulator confirmed the nerve in the study that described the block (ref 1)." },
        { movement: "External rotation of the shoulder", muscles: "teres minor", nerve: "axillary nerve", roots: "C5, C6", acceptable: true, sketch: "generic",
          note: "From the branch to teres minor (standard anatomy); not named by a source as a response to seek." }
      ],
      sources: ["ref:1", NBS, NEAL, ROOTS] }
  };
})();
