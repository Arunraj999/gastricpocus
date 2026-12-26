/* NORA² interscalene block: virtual nerve stimulator records for the ultrasound player.
   Reference numbers (ref:N) are those on interscalene.html. Thresholds are a teaching model, not measured values:
   0.3 mA with the tip touching the nerve, rising with the square of the distance (0.04 mA per mm²), nothing beyond 6.5 mm;
   a twitch at 0.2 mA or less is the warning current (ref:22). */
(function () {
  var BP = window.NORA_BP = window.NORA_BP || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var SILV = { short: "Silverstein 2000", cite: "Silverstein WB, Saiyed MU, Brown AR. Interscalene block with a nerve stimulator: a deltoid motor response is a satisfactory endpoint for successful block. Reg Anesth Pain Med 2000; 25: 356-9.", url: "https://doi.org/10.1053/rapm.2000.7597" };
  var BORG = { short: "Borgeat 2012", cite: "Borgeat A, Ekatodramis G, Guzzella S, Ruland P, Votta-Velis G, Aguirre J. Deltoid, triceps, or both responses improve the success rate of the interscalene catheter surgical block compared with the biceps response. Br J Anaesth 2012; 109: 975-80.", url: "https://doi.org/10.1093/bja/aes296" };
  var TONI = { short: "Tonidandel 2002", cite: "Tonidandel WL, Mayfield JB. Successful interscalene block with a nerve stimulator may also result after a pectoralis major motor response. Reg Anesth Pain Med 2002; 27: 491-3.", url: "https://doi.org/10.1053/rapm.2002.34332" };
  var BLUM = { short: "Blumenthal 2003", cite: "Blumenthal S, Nadig M, Borgeat A. Pectoralis major motor for interscalene block: what to do with it? Reg Anesth Pain Med 2003; 28: 155.", url: "https://doi.org/10.1053/rapm.2003.50034" };
  var ZHAO = { short: "Zhao 2023", cite: "Zhao Y, Qin S, Yang X, Gao C, Yuan X, Li T, Chen Z. Comparison of the anesthesia effect of ultrasound-guided middle and low interscalene brachial plexus block: a randomized, controlled, non-inferiority trial. BMC Anesthesiol 2023; 23: 1.", url: "https://doi.org/10.1186/s12871-022-01963-4" };
  var SINHA = { short: "Sinha 2007", cite: "Sinha SK, Abrams JH, Weller RS. Ultrasound-guided interscalene needle placement produces successful anesthesia regardless of motor stimulation above or below 0.5 mA. Anesth Analg 2007; 105: 848-52.", url: "https://doi.org/10.1213/01.ane.0000271912.84440.01" };
  var RIEG = { short: "Riegler 1992", cite: "Riegler FX. Brachial plexus block with the nerve stimulator: motor response characteristics at three sites. Reg Anesth 1992; 17: 295-9.", url: "https://pubmed.ncbi.nlm.nih.gov/1419945/" };
  var ASRAN = { short: "Khurana 2020 (ASRA News)", cite: "Khurana J, Ip VHY, Sondekoppam Vijayashankar R, Tsui B. Nerve stimulator in regional anesthesia: is it out of vogue? ASRA News, 1 November 2020.", url: "https://asra.com/guidelines-articles/how-i-do-it/asra-news/2020/11/01/nerve-stimulator-in-regional-anesthesia-is-it-out-of-vogue" };
var MIL = { short: "Buckenmaier 2008", cite: "Buckenmaier C, Bleckner L. Military Advanced Regional Anesthesia and Analgesia Handbook. Washington, DC: Borden Institute; 2008. Chapter 7, interscalene block.", url: "https://dvcipm.usuhs.edu/sites/default/files/2025-04/chapt7.pdf" };
var KLEIN = { short: "Klein 2009", cite: "Klein SM, Pham Dang C, Horlocker TT, Boezaart AP. Continuous interscalene block. In: Chelly JE, editor. Peripheral Nerve Blocks: A Color Atlas. 3rd ed. Philadelphia: Lippincott Williams & Wilkins; 2009. ISBN 978-0-7817-6876-4." };
  var ISN = { short: "ISNCSCI key muscles (ASIA)", cite: "American Spinal Injury Association. International Standards for Neurological Classification of Spinal Cord Injury (ISNCSCI) worksheet, key muscles: C5 elbow flexors, C6 wrist extensors, C7 elbow extensors, C8 finger flexors (distal phalanx of the middle finger), T1 small finger abductors. The same standard as the page's ASIA reference, which is listed under its key sensory points.", url: "https://asia-spinalinjury.org/international-standards-neurological-classification-sci-isncsci-worksheet/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance; no source gives a measured current for this response.";
  BP.interscalene = {
    stim: {
      /* block-level record */
      start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
      note: "Start current: sources differ. 1 to 1.5 mA (Khurana 2020); 0.5 mA throughout in the stimulator arm of the trial the page cites (ref 7). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz; Play the block starts its search at 1.0 mA and comes down. Accept a twitch that is still present at 0.5 mA or less (ref 7). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 22). No twitch does not prove distance (ref 23). With the needle placed by ultrasound, success was the same above and below 0.5 mA (Sinha 2007).",
      sources: ["ref:7", "ref:22", "ref:23", ASRAN, SINHA, RIEG, NEAL, MIL, KLEIN, TONI, ZHAO, BLUM],
      other: [
  { movement: "Shoulder shrug: scapular elevation", muscles: "trapezius", nerve: "accessory nerve (cranial nerve XI)", roots: "XI, with C3 and C4", acceptable: false,
    action: "withdraw and redirect forwards, towards the interscalene groove: the tip is behind the plexus",
    note: "A trapezius twitch means that the needle tip is too far back (Buckenmaier 2008). The accessory nerve is not part of the brachial plexus." },
  { movement: "Twitch of the front of the chest", muscles: "pectoralis major", nerve: "fibres for the lateral and medial pectoral nerves, still inside the plexus at this level", roots: "C5 to T1", acceptable: false,
    action: "the needle is slightly too far forward. Withdraw a little, redirect backwards towards the groove, and look for a deltoid or biceps twitch",
    note: "Sources differ. An atlas reads this twitch as a needle less than 0.5 cm too far forward (Klein 2009). One retrospective series accepted it: the block succeeded in 38 of 40, as after a biceps (38 of 40) or a deltoid twitch (37 of 40) (Tonidandel 2002). The authors of a reply to that series had only seen it together with another twitch, mainly biceps (Blumenthal 2003). A later trial under ultrasound also counted it as a response of the superior trunk (Zhao 2023)." },
  { movement: "Local twitch of a neck muscle", muscles: "sternocleidomastoid or a scalene muscle", nerve: "the muscle itself is stimulated; sternocleidomastoid also through the accessory nerve (cranial nerve XI)", roots: "", acceptable: false,
    action: "do not inject: the tip is in or against the muscle, not beside the plexus. Find the tip on ultrasound and redirect towards the groove",
    note: "The twitch stays in the neck. A plexus response moves the shoulder, arm, forearm or hand." }
 ],
      /* per nerve, keyed by the shape id in DATA.interscalene */
      c5: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Shoulder abduction", muscles: "deltoid, supraspinatus", nerve: "axillary and suprascapular nerves", roots: "C5, C6", acceptable: true, move: "sabd", sketch: "sabd",
            note: "A deltoid response is a satisfactory end point for the block (Silverstein 2000); deltoid or triceps responses gave a better surgical block than a biceps response (Borgeat 2012)." },
          { movement: "Elbow flexion", muscles: "biceps, brachialis", nerve: "musculocutaneous nerve", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex" }
        ],
        sources: [SILV, BORG, NEAL, RIEG, ROOTS] },
      c6: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Elbow flexion", muscles: "biceps, brachialis", nerve: "musculocutaneous nerve", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex",
            note: "In the ISNCSCI motor examination (ASIA) the elbow flexors are the key muscle of C5 and the wrist extensors the key muscle of C6; biceps takes fibres from both roots (Gray's). The page's reference 21 names the same standard under its key sensory points. An interscalene block followed a biceps response in stimulator series (Silverstein 2000, Tonidandel 2002). A pectoralis major twitch is listed under the other responses." },
          { movement: "Wrist extension", muscles: "extensor carpi radialis longus and brevis", nerve: "radial nerve", roots: "C6, C7", acceptable: true, move: "wristext", sketch: "wristext" }
        ],
        sources: [SILV, TONI, RIEG, "ref:21", ISN, ROOTS] },
      c7: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Elbow extension", muscles: "triceps", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: true, move: "elbowext", sketch: "elbowext",
            note: "The tip is low in the groove, beside C7, which is not one of the three circles of the stoplight sign. A triceps response is accepted (Borgeat 2012); for shoulder surgery the roots to aim beside are C5 and C6." }
        ],
        sources: [BORG, NEAL, "ref:21", ISN, ROOTS] },
      phr: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Diaphragm contraction: a hiccup-like twitch", muscles: "diaphragm", nerve: "phrenic nerve", roots: "C3, C4, C5", acceptable: false, sketch: "dia",
            action: "withdraw and redirect posteriorly, towards the groove: the tip is too anterior, on the front of the anterior scalene",
            note: "The phrenic nerve is being stimulated on the anterior scalene (Neal 2009). At the cricoid it lay a mean of 1.8 mm from C5 (ref 27)." }
        ],
        sources: [NEAL, "ref:27", ROOTS] },
      dsn: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Scapular elevation and retraction", muscles: "levator scapulae, rhomboid major and minor", nerve: "dorsal scapular nerve", roots: "C5 (C4)", acceptable: false, sketch: "scapelev",
            action: "withdraw. This is a nerve inside the middle scalene, not the plexus; the needle is too posterior. Steer away from it and continue towards the groove",
            note: "Found by stimulation in 77% of the nerves seen in or on the middle scalene (ref 8). Stimulating this nerve moves the rhomboids and levator scapulae, and means the needle is too posterior (Neal 2009)." }
        ],
        sources: ["ref:8", NEAL, ROOTS] },
      ltn: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Scapular protraction: the chest wall twitches", muscles: "serratus anterior", nerve: "long thoracic nerve", roots: "C5, C6, C7", acceptable: false, sketch: "scappro",
            action: "withdraw. This is a nerve inside the middle scalene, not the plexus. Steer away from it and continue towards the groove",
            note: "Found by stimulation in 23% of the nerves seen in or on the middle scalene (ref 8). The movement shown follows from the muscle this nerve supplies, serratus anterior." }
        ],
        sources: ["ref:8", ROOTS] }
    }
  };
})();
