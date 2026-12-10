/* NORA² interscalene block: virtual nerve stimulator records (engine v100). Patch onto DATA.interscalene in blockplayer.js.
   Load it on the page before blockplayer.js:  <script src="assets/bp/interscalene.js?v=1"></script>  (interscalene.html loads it since the fix round of 10 December 2026.)
   Reference numbers (ref:N) are those on interscalene.html: 7 Kapral 2008, 8 Hanson and Auyong 2013, 21 ASIA key muscles,
   22 Bigeleisen 2009, 23 Perlas 2006, 24 Gadsden 2014, 27 Kessler 2008. Named sources beyond the page are listed in full under
   "sources" of each record; they were read for the block-check source verification of 7 December 2026
   (docs/nora2-ai/blockcheck/check-pilots.json and check-upper-limb.json) and are reused here with the same wording.
   Format: docs/nora2-ai/blockplayer/stim-format.md. Draft awaiting clinical sign-off by Dr Arun Mohanraj (10 December 2026).

   Thresholds are a teaching model, not measured values: no source read gives the current at which any of these responses appears
   at a given distance. The model is the engine's: 0.3 mA with the tip touching the nerve, rising with the square of the distance
   (0.04 mA per mm²), nothing beyond 6.5 mm; a twitch at 0.2 mA or less is the warning current (ref:22). */
(function () {
  var BP = window.NORA_BP = window.NORA_BP || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy) and the NORA² 3D model muscle table (media/model3d/model.json, table MT)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var SILV = { short: "Silverstein 2000", cite: "Silverstein WB, Saiyed MU, Brown AR. Interscalene block with a nerve stimulator: a deltoid motor response is a satisfactory endpoint for successful block. Reg Anesth Pain Med 2000; 25: 356-9.", url: "https://doi.org/10.1053/rapm.2000.7597" };
  var BORG = { short: "Borgeat 2012", cite: "Borgeat A, Ekatodramis G, Guzzella S, Ruland P, Votta-Velis G, Aguirre J. Deltoid, triceps, or both responses improve the success rate of the interscalene catheter surgical block compared with the biceps response. Br J Anaesth 2012; 109: 975-80.", url: "https://doi.org/10.1093/bja/aes296" };
  var TONI = { short: "Tonidandel 2002", cite: "Tonidandel WL, Mayfield JB. Successful interscalene block with a nerve stimulator may also result after a pectoralis major motor response. Reg Anesth Pain Med 2002; 27: 491-3.", url: "https://doi.org/10.1053/rapm.2002.34332" };
  var SINHA = { short: "Sinha 2007", cite: "Sinha SK, Abrams JH, Weller RS. Ultrasound-guided interscalene needle placement produces successful anesthesia regardless of motor stimulation above or below 0.5 mA. Anesth Analg 2007; 105: 848-52.", url: "https://doi.org/10.1213/01.ane.0000271912.84440.01" };
  var RIEG = { short: "Riegler 1992", cite: "Riegler FX. Brachial plexus block with the nerve stimulator: motor response characteristics at three sites. Reg Anesth 1992; 17: 295-9.", url: "https://pubmed.ncbi.nlm.nih.gov/1419945/" };
  var ASRAN = { short: "Khurana 2020 (ASRA News)", cite: "Khurana J, Ip VHY, Sondekoppam Vijayashankar R, Tsui B. Nerve stimulator in regional anesthesia: is it out of vogue? ASRA News, 1 November 2020.", url: "https://asra.com/guidelines-articles/how-i-do-it/asra-news/2020/11/01/nerve-stimulator-in-regional-anesthesia-is-it-out-of-vogue" };
  var NB = { short: "nerveblocks.co.uk (Cambridge Anaesthetics)", cite: "Cambridge Anaesthetics. Advanced nerve blocks: interscalene block (nerveblocks.co.uk redirects to this page; dated 2009). Start at 1 mA, 2 Hz; accept a threshold of 0.3 to 0.5 mA. Read 7 Dec 2026 for verification only.", url: "http://www.cambridgeorthopaedics.com/cambridgeanaesthetics/advancednerveblocks/interscalene%20block.htm" };
  var NYS = { short: "NYSORA (secondary source)", cite: "NYSORA. Interscalene brachial plexus block: landmarks and nerve stimulator technique. Its troubleshooting table (re-read 10 December 2026): local twitch of the neck muscles, 'withdraw the needle to the skin and reinsert 15 degrees posterior'; trapezius twitch, 'withdraw the needle and insert more anteriorly'; twitch of the scapula, read as serratus anterior; pectoralis twitch, accept. Secondary source, not on Dr Mohanraj's named list; read for verification only.", url: "https://www.nysora.com/techniques/upper-extremity/intescalene/interscalene-brachial-plexus-block/" };
  var ISN = { short: "ISNCSCI key muscles (ASIA)", cite: "American Spinal Injury Association. International Standards for Neurological Classification of Spinal Cord Injury (ISNCSCI) worksheet, key muscles: C5 elbow flexors, C6 wrist extensors, C7 elbow extensors, C8 finger flexors (distal phalanx of the middle finger), T1 small finger abductors. The same standard as the page's ASIA reference, which is listed under its key sensory points.", url: "https://asia-spinalinjury.org/international-standards-neurological-classification-sci-isncsci-worksheet/" };
  var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance; no source gives a measured current for this response.";
  BP.interscalene = {
    stim: {
      /* block-level record */
      start_mA: 0.5, pulse_ms: 0.1, frequency_Hz: 2,
      note: "Start current: sources differ. 1 to 1.5 mA (Khurana 2020); 1 mA at 2 Hz (nerveblocks.co.uk, NYSORA); 0.5 mA throughout in the stimulator arm of the trial the page cites (ref 7). The virtual stimulator starts at 0.5 mA, 0.1 ms, 2 Hz. Accept a twitch that is still present at 0.5 mA or less (ref 7; a threshold of 0.3 to 0.5 mA, nerveblocks.co.uk). A twitch at 0.2 mA or less was never seen with the tip outside a trunk (ref 22). No twitch does not prove distance (ref 23). With the needle placed by ultrasound, success was the same above and below 0.5 mA (Sinha 2007).",
      sources: ["ref:7", "ref:22", "ref:23", NB, NYS, ASRAN, SINHA, RIEG, NEAL],
      /* responses to reject that have no structure drawn on this image (listed, not played) */
      other: [
        { movement: "Shoulder shrug: scapular elevation", muscles: "trapezius", nerve: "spinal accessory nerve (cranial nerve XI)", roots: "XI, with C3 and C4", acceptable: false, action: "withdraw: the needle is too far back; reinsert it further forward", note: "One source (NYSORA). The nerve is not drawn on this image: at this level it lies posteriorly, under the anterior border of trapezius, outside the frame. " + ROOTS + "." },
        { movement: "Local twitch of a neck muscle", muscles: "sternocleidomastoid or anterior scalene", nerve: "none: the muscle itself is stimulated", roots: "", acceptable: false, action: "withdraw: the needle is in the wrong plane; reinsert it about 15 degrees further back", note: "One source (NYSORA)." }
      ],
      /* per nerve, keyed by the shape id in DATA.interscalene */
      c5: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Shoulder abduction", muscles: "deltoid, supraspinatus", nerve: "axillary and suprascapular nerves", roots: "C5, C6", acceptable: true, move: "sabd", sketch: "sabd",
            note: "A deltoid response is a satisfactory end point for the block (Silverstein 2000); deltoid or triceps responses gave a better surgical block than a biceps response (Borgeat 2012)." },
          { movement: "Elbow flexion", muscles: "biceps, brachialis", nerve: "musculocutaneous nerve", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex" }
        ],
        sources: [SILV, BORG, NEAL, RIEG, NB, NYS, ROOTS] },
      c6: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Elbow flexion", muscles: "biceps, brachialis", nerve: "musculocutaneous nerve", roots: "C5, C6", acceptable: true, move: "elbowflex", sketch: "elbowflex",
            note: "In the ISNCSCI motor examination (ASIA) the elbow flexors are the key muscle of C5 and the wrist extensors the key muscle of C6; biceps takes fibres from both roots (Gray's). The page's reference 21 names the same standard under its key sensory points. An interscalene block followed a biceps response in stimulator series (Silverstein 2000, Tonidandel 2002)." },
          { movement: "Wrist extension", muscles: "extensor carpi radialis longus and brevis", nerve: "radial nerve", roots: "C6, C7", acceptable: true, move: "wristext", sketch: "wristext" }
        ],
        sources: [SILV, TONI, RIEG, NB, NYS, "ref:21", ISN, ROOTS] },
      c7: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Elbow extension", muscles: "triceps", nerve: "radial nerve", roots: "C6, C7, C8", acceptable: true, move: "elbowext", sketch: "elbowext",
            note: "The tip is low in the groove, beside C7, which is not one of the three circles of the stoplight sign. A triceps response is accepted (Borgeat 2012, NYSORA); for shoulder surgery the roots to aim beside are C5 and C6." }
        ],
        sources: [BORG, NYS, NEAL, "ref:21", ISN, ROOTS] },
      phr: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Diaphragm contraction: a hiccup-like twitch", muscles: "diaphragm", nerve: "phrenic nerve", roots: "C3, C4, C5", acceptable: false, sketch: "dia",
            action: "withdraw and redirect posteriorly, towards the groove: the tip is too anterior, on the front of the anterior scalene",
            note: "The phrenic nerve is being stimulated on the anterior scalene (Neal 2009). At the cricoid it lay a mean of 1.8 mm from C5 (ref 27)." }
        ],
        sources: [NEAL, "ref:27", NYS, ROOTS] },
      dsn: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Scapular elevation and retraction", muscles: "levator scapulae, rhomboid major and minor", nerve: "dorsal scapular nerve", roots: "C5 (C4)", acceptable: false, sketch: "scapelev",
            action: "withdraw: a nerve inside the middle scalene, not the plexus; the needle is too posterior. Steer away from it and continue towards the groove",
            note: "Found by stimulation in 77% of the nerves seen in or on the middle scalene (ref 8); too posterior (Neal 2009). The movement wording is the player's, inferred from the muscles the nerve supplies (levator scapulae and the rhomboids): the cited abstract names the nerve, not the movement, and no source read names the stimulator response of this nerve. NYSORA's interscalene table reads a 'twitch of the scapula' at this level as serratus anterior, which it attributes to the thoracodorsal nerve; the player keeps the dorsal scapular nerve's own muscles. Awaiting Dr Mohanraj's decision." }
        ],
        sources: ["ref:8", NEAL, NYS, ROOTS] },
      ltn: { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR,
        responses: [
          { movement: "Scapular protraction: the chest wall twitches", muscles: "serratus anterior", nerve: "long thoracic nerve", roots: "C5, C6, C7", acceptable: false, sketch: "scappro",
            action: "withdraw: a nerve inside the middle scalene, not the plexus. Steer away from it and continue towards the groove",
            note: "Sources differ: the cited study found this nerve by stimulation in 23% of the nerves in the middle scalene (ref 8) but its abstract names neither the muscle nor the movement; a secondary source (NYSORA) names serratus anterior. Kept pending Dr Mohanraj's decision (block-check question 6, 7 December 2026)." }
        ],
        sources: ["ref:8", NYS, ROOTS] }
    }
  };
})();
