/* ============================================================
   NORA² CONTENT FILE: this is the only file you need to edit
   to add videos, cadaver images, meetings and blocks.
   Keep the commas and quote marks exactly as in the examples.
   ============================================================ */
window.NORA = {

  /* Your YouTube channel address. Leave "" to hide the button. */
  youtubeChannel: "",

  /* Optional picture behind the home page headline, e.g. "media/hero.jpg".
     Use only an image you own or have licensed. Leave "" for the animated nerve network alone. */
  heroImage: "media/hero-science-v4.webp",

  /* Contact address shown on the About page. */
  contactEmail: "",

  /* ---------- VIDEOS ----------
     type:  "technique" | "panel" | "lecture"
     youtube: the 11-character ID from the YouTube link
              (https://www.youtube.com/watch?v=THIS_PART)
     file:  OR a file you host yourself, e.g. "media/video/isb.mp4"
     Leave both empty and the card shows as "coming soon".        */
  videos: [
    { title: "Interscalene block: scanning and needling", type: "technique", block: "interscalene", minutes: "", youtube: "", file: "" },
    { title: "Phrenic-sparing shoulder analgesia: panel discussion", type: "panel", block: "", minutes: "", youtube: "", file: "" },
    { title: "Fascial plane blocks of the chest wall", type: "lecture", block: "", minutes: "", youtube: "", file: "" }
  ],

  /* ---------- CADAVER LAB IMAGES ----------
     Put the image file in media/cadaver/ and list it here.
     labelled: optional second image with structures labelled;
               visitors can switch between the two.               */
  gallery: [
    { src: "", labelled: "", title: "Interscalene groove, right side", region: "upper", caption: "" },
    { src: "", labelled: "", title: "Supraclavicular brachial plexus", region: "upper", caption: "" },
    { src: "", labelled: "", title: "Femoral triangle", region: "lower", caption: "" },
    { src: "", labelled: "", title: "Popliteal fossa: sciatic bifurcation", region: "lower", caption: "" },
    { src: "", labelled: "", title: "Pectoral and serratus planes", region: "chest", caption: "" },
    { src: "", labelled: "", title: "Transversus abdominis plane", region: "abdo", caption: "" }
  ],

  /* ---------- MEETINGS ----------
     date: YYYY-MM-DD.  Past meetings move to "Past meetings" automatically. */
  meetings: [
    {
      title: "ESRA 4th World Day of Regional Anaesthesia and Pain Medicine: Wrightington",
      date: "2027-01-30",
      venue: "Wrightington Hall Conference Centre, Wrightington Hospital, Hall Lane, Appley Bridge, Wigan WN6 9EP (two minutes from M6 junction 27)",
      summary: "Building Skills That Change Care. A one-day regional anaesthesia course, part of the ESRA World Day running in more than 200 cities. Lectures and video demonstrations through the day, with small-group, hands-on ultrasound nerve block workshops on live models in the afternoon.",
      tags: ["Lectures", "Video demonstrations", "Live-model ultrasound workshops", "Small groups"],
      fees: "£70 ESRA or RA-UK members · £90 non-members",
      directors: "Dr Arun Mohanraj FRCA EDRA, Wrightington, Wigan and Leigh NHS Foundation Trust · Dr Veerabadran Velayutham, Royal Preston Hospital",
      audience: "Consultants, SAS doctors and anaesthetists in training",
      cpd: "6 CPD points (ESRA; RCoA accreditation applied for)",
      contact: "Arun.Mohanraj@wwl.nhs.uk",
      refunds: "Full refund less administration charges more than 8 weeks before the day; no refund after that.",
      qr: "media/meetings/wdrapm-2027-qr.png",
      bookingUrl: "https://bookcpd.com/events/esra-4th-world-day-of-regional-anaesthesia-pain-medicine-wrightington-orthopedic-hospital"
    }
  ],

  /* ---------- RESEARCH ----------
     status: e.g. "Recruiting", "In analysis", "Published".  funder: e.g. "NIHR".
     Example:
     { title: "Study title", status: "Recruiting", funder: "NIHR", summary: "One or two sentences.", url: "https://...", linkText: "Trial registration" }  */
  /* Books and in-house publications. Fill in title, summary, url (where to buy or read) and cover
     (put the cover picture in media/ and write its path, for example "media/book-plane-blocks.webp"). */
  publications: [
    { status: "In preparation", title: "Second NORA² book", authors: "Northwest Regional Anaesthesia Alliance", summary: "A second book from the alliance is being written. Details will follow.", url: "", cover: "" }
  ],
  research: [
    { group: "ongoing", status: "Systematic review and meta-analysis", funder: "Registered on PROSPERO (NIHR)", reg: "CRD420261541500", registered: "15 October 2026",
      title: "Continuous peripheral nerve catheter versus single-injection block for surgery: a systematic review and meta-analysis of randomised trials with a focus on safety",
      team: "Arun Kuppuswamy Mohanraj, Georgia Halladay, Anjali Kundu",
      summary: "Nerve and fascial-plane catheters extend pain relief beyond the 12 to 24 hours of a single injection, but they add equipment, staff time and their own ways to fail, such as dislodgement, leakage, infection and local anaesthetic toxicity. This review of randomised trials asks whether, in adults having surgery, a catheter changes the risk of block-related or catheter-related adverse events compared with a single-injection block at the same site.",
      url: "https://www.crd.york.ac.uk/PROSPERO/view/CRD420261541500", linkText: "View the PROSPERO registration" },
    { group: "ongoing", status: "Systematic review and meta-analysis", funder: "Registered on PROSPERO (NIHR)", reg: "CRD420261556529", registered: "30 October 2026",
      title: "Gastric ultrasound before anaesthesia and sedation: a systematic review and meta-analysis of at-risk stomach prevalence, predictors including GLP-1 receptor agonists, fasting regimens and management impact",
      team: "Arun Kuppuswamy Mohanraj, Anjali Kundu, Marietta Avramopoulou",
      summary: "Fasting rules assume that the stomach empties predictably, yet emptying is delayed or variable in several groups, including people taking GLP-1 receptor agonists, people with diabetes or obesity, emergency and trauma patients, women in labour and patients receiving opioids. This review estimates how often gastric ultrasound before a procedure finds an at-risk stomach, overall and in each of these groups, what predicts it, and how the scan changes management.",
      url: "https://www.crd.york.ac.uk/PROSPERO/view/CRD420261556529", linkText: "View the PROSPERO registration" },
    { group: "ongoing", status: "Systematic review", funder: "Registered on PROSPERO (NIHR)", reg: "CRD420261541530", registered: "15 October 2026",
      title: "Peripheral nerve and fascial plane blocks after radiotherapy for cancer: a systematic review of early, intermediate and late challenges in block performance, efficacy and complications",
      team: "Arun Kuppuswamy Mohanraj, Anjali Kundu",
      summary: "A growing number of patients who have had radiotherapy later need surgery or analgesia in or near the treated region: the axilla and brachial plexus after breast cancer, the neck after head and neck cancer, the pelvis and groin. Radiotherapy changes the tissues the anaesthetist works in. This review examines the success rate and complications of nerve and fascial plane blocks performed in or near irradiated tissue, early, in the intermediate period and late after treatment.",
      url: "https://www.crd.york.ac.uk/PROSPERO/view/CRD420261541530", linkText: "View the PROSPERO registration" }
  ],

  /* ---------- BLOG AND DISCUSSION ----------
     date: YYYY-MM-DD. url: link to the full post (a page you add, or an external article).
     Example:
     { title: "Post title", date: "2027-02-01", author: "Dr A Name", summary: "Two sentences.", url: "posts/my-post.html" }  */
  posts: [],

  /* ---------- SURGERIES AND BLOCKS ----------
     One line per operation. blocks: the blocks to list against it; give page: "file.html"
     when that block has a finished page. Leave blocks: [] until the choice is referenced.
     more: optional link to the evidence, e.g. "interscalene.html#surgery".              */
  surgeries: [
    { op: "Arthroscopic rotator cuff repair", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }, { name: "Suprascapular with axillary", page: "suprascapular.html" }], more: "interscalene.html#surgery" },
    { op: "Arthroscopic subacromial decompression", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }, { name: "Suprascapular with axillary", page: "suprascapular.html" }], more: "interscalene.html#surgery" },
    { op: "Biceps tenodesis or tenotomy", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }, { name: "Suprascapular with axillary", page: "suprascapular.html" }], more: "interscalene.html#surgery" },
    { op: "Labral repair and stabilisation (Bankart, SLAP)", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }, { name: "Suprascapular with axillary", page: "suprascapular.html" }], more: "interscalene.html#surgery" },
    { op: "Capsular release for frozen shoulder", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }, { name: "Suprascapular with axillary", page: "suprascapular.html" }], more: "interscalene.html#surgery" },
    { op: "Excision of calcific deposit", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }, { name: "Suprascapular with axillary", page: "suprascapular.html" }], more: "interscalene.html#surgery" },
    { op: "Arthroscopic excision of the distal clavicle", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }, { name: "Suprascapular with axillary", page: "suprascapular.html" }], more: "interscalene.html#surgery" },
    { op: "Total shoulder replacement", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Reverse shoulder replacement", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Shoulder hemiarthroplasty", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Revision shoulder replacement", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Open rotator cuff repair", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Open stabilisation (Latarjet)", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Proximal humerus fracture fixation", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }], more: "interscalene.html#surgery" },
    { op: "Humeral shaft fracture fixation", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }, { name: "Superior trunk", page: "superior-trunk.html" }], more: "interscalene.html#surgery" },
    { op: "Clavicle fracture fixation", region: "upper", group: "Shoulder", blocks: [{ name: "Superficial cervical plexus block for the skin, combined with either of the next two blocks", page: "superficial-cervical-plexus.html" }, { name: "Interscalene", page: "interscalene.html" }, { name: "Clavipectoral fascial plane", page: "clavipectoral.html" }], more: "superficial-cervical-plexus.html#surgery" },
    { op: "Acromioclavicular joint stabilisation", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Manipulation of the shoulder under anaesthesia", region: "upper", group: "Shoulder", blocks: [{ name: "Interscalene", page: "interscalene.html" }], more: "interscalene.html#surgery" },
    { op: "Elbow replacement", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Infraclavicular", page: "infraclavicular.html" }, { name: "Supraclavicular (can weaken the diaphragm)", page: "supraclavicular.html" }, { name: "Axillary brachial plexus (may need a supplement above the elbow)", page: "axillary-plexus.html" }], more: "infraclavicular.html#surgery" },
    { op: "Distal humerus fracture fixation", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Infraclavicular", page: "infraclavicular.html" }, { name: "Supraclavicular (can weaken the diaphragm)", page: "supraclavicular.html" }, { name: "Intercostobrachial, added if the incision reaches the inner upper arm", page: "intercostobrachial.html" }], more: "infraclavicular.html#surgery" },
    { op: "Olecranon fracture fixation", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Infraclavicular", page: "infraclavicular.html" }, { name: "Supraclavicular (can weaken the diaphragm)", page: "supraclavicular.html" }, { name: "Axillary brachial plexus (may need a supplement above the elbow)", page: "axillary-plexus.html" }], more: "infraclavicular.html#surgery" },
    { op: "Ulnar nerve decompression", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Local infiltration by the surgeon is often enough" }, { name: "Infraclavicular", page: "infraclavicular.html" }, { name: "Intercostobrachial, added if the incision runs up the inner arm", page: "intercostobrachial.html" }], more: "intercostobrachial.html#surgery" },
    { op: "Distal radius fracture fixation", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Axillary brachial plexus", page: "axillary-plexus.html" }, { name: "Infraclavicular", page: "infraclavicular.html" }, { name: "Wide-awake local infiltration by the surgeon, as an alternative" }], more: "axillary-plexus.html#surgery" },
    { op: "Carpal tunnel decompression", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Local infiltration by the surgeon is usually enough" }, { name: "Wrist block (median and ulnar nerves)", page: "wrist-block.html" }], more: "wrist-block.html#surgery" },
    { op: "Dupuytren's fasciectomy", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Axillary brachial plexus", page: "axillary-plexus.html" }, { name: "Median, ulnar and radial nerves in the forearm", page: "median-nerve.html" }, { name: "Wide-awake local infiltration by the surgeon, as an alternative" }], more: "axillary-plexus.html#surgery" },
    { op: "Trapeziectomy", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Axillary brachial plexus", page: "axillary-plexus.html" }, { name: "Median and radial nerves at the elbow, added for longer pain relief", page: "median-nerve.html" }, { name: "Wide-awake local infiltration by the surgeon, as an alternative" }], more: "axillary-plexus.html#surgery" },
    { op: "Tendon repair of the hand", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Axillary brachial plexus", page: "axillary-plexus.html" }, { name: "Wide-awake local infiltration by the surgeon (the repair can be tested)" }, { name: "Wrist block (spares the long finger flexors and extensors)", page: "wrist-block.html" }], more: "axillary-plexus.html#surgery" },
    { op: "Wrist arthroscopy", region: "upper", group: "Elbow, forearm and hand", blocks: [{ name: "Wrist block, for pain relief with general anaesthesia", page: "wrist-block.html" }, { name: "Axillary brachial plexus, for awake surgery", page: "axillary-plexus.html" }], more: "wrist-block.html#evidence-maturity" },
    { op: "Arteriovenous fistula formation", region: "upper", group: "Vascular access", blocks: [{ name: "Supraclavicular (can weaken the diaphragm)", page: "supraclavicular.html" }, { name: "Axillary brachial plexus (spares the diaphragm)", page: "axillary-plexus.html" }, { name: "Intercostobrachial, added for the upper arm", page: "intercostobrachial.html" }], more: "intercostobrachial.html#surgery" },
    { op: "Arteriovenous graft insertion", region: "upper", group: "Vascular access", blocks: [{ name: "Supraclavicular (can weaken the diaphragm)", page: "supraclavicular.html" }, { name: "Infraclavicular", page: "infraclavicular.html" }, { name: "Intercostobrachial, added for the upper arm", page: "intercostobrachial.html" }], more: "intercostobrachial.html#surgery" },
    { op: "Total hip replacement", region: "lower", group: "Hip", blocks: [{ name: "Spinal, for surgery", page: "spinal-anaesthesia.html" }, { name: "Local infiltration around the joint by the surgeon" }, { name: "PENG (can weaken the quadriceps)", page: "peng.html" }, { name: "Fascia iliaca, suprainguinal (weakens the quadriceps more often)", page: "fascia-iliaca.html" }], more: "hip-innervation.html#blocks" },
    { op: "Revision hip replacement", region: "lower", group: "Hip", blocks: [{ name: "Spinal, for surgery", page: "spinal-anaesthesia.html" }, { name: "PENG, for added pain relief (limited evidence in revision surgery)", page: "peng.html" }, { name: "Fascia iliaca, suprainguinal (evidence from other hip surgery)", page: "fascia-iliaca.html" }], more: "hip-innervation.html#blocks" },
    { op: "Hip fracture: hemiarthroplasty", region: "lower", group: "Hip", blocks: [{ name: "Fascia iliaca", page: "fascia-iliaca.html" }, { name: "Femoral", page: "femoral.html" }, { name: "PENG", page: "peng.html" }], more: "fascia-iliaca.html#surgery" },
    { op: "Hip fracture: dynamic hip screw or nail", region: "lower", group: "Hip", blocks: [{ name: "Fascia iliaca", page: "fascia-iliaca.html" }, { name: "Femoral", page: "femoral.html" }, { name: "PENG", page: "peng.html" }], more: "fascia-iliaca.html#surgery" },
    { op: "Hip arthroscopy", region: "lower", group: "Hip", blocks: [{ name: "Local infiltration by the surgeon, for pain relief afterwards" }, { name: "PENG (small, early benefit)", page: "peng.html" }, { name: "Iliopsoas plane (one trial)", page: "iliopsoas-plane.html" }], more: "peng.html#surgery" },
    { op: "Total knee replacement", region: "lower", group: "Knee", blocks: [{ name: "Spinal, for surgery", page: "spinal-anaesthesia.html" }, { name: "Local infiltration around the joint by the surgeon" }, { name: "Adductor canal, single injection", page: "adductor-canal.html" }, { name: "iPACK, if the surgeon does not infiltrate behind the knee", page: "ipack.html" }], more: "knee-innervation.html#blocks" },
    { op: "Unicompartmental knee replacement", region: "lower", group: "Knee", blocks: [{ name: "Spinal, for surgery", page: "spinal-anaesthesia.html" }, { name: "Local infiltration around the joint by the surgeon" }, { name: "Adductor canal, by catheter, for added pain relief", page: "adductor-canal.html" }], more: "knee-innervation.html#blocks" },
    { op: "Anterior cruciate ligament reconstruction", region: "lower", group: "Knee", blocks: [{ name: "Local anaesthetic placed by the surgeon" }, { name: "Adductor canal, if the surgeon does not give local anaesthetic", page: "adductor-canal.html" }, { name: "Femoral triangle, as an alternative", page: "femoral-triangle.html" }], more: "knee-innervation.html#blocks" },
    { op: "Knee arthroscopy", region: "lower", group: "Knee", blocks: [{ name: "Local anaesthetic into the joint by the surgeon, for pain relief afterwards" }, { name: "Adductor canal, minor arthroscopy (modest benefit)", page: "adductor-canal.html" }, { name: "Spinal with a short-acting drug, for awake surgery", page: "spinal-anaesthesia.html" }], more: "adductor-canal.html#surgery" },
    { op: "Tibial plateau fracture fixation", region: "lower", group: "Knee", blocks: [{ name: "Agree regular compartment syndrome checks with the team; avoid prolonged dense blocks" }, { name: "Adductor canal, single injection of dilute local anaesthetic without adjuncts, for partial pain relief", page: "adductor-canal.html" }], more: "knee-innervation.html#cases" },
    { op: "Ankle fracture fixation", region: "lower", group: "Foot and ankle", blocks: [{ name: "Popliteal sciatic", page: "popliteal-sciatic.html" }, { name: "Saphenous (adds the inner ankle)", page: "saphenous.html" }], more: "popliteal-sciatic.html#surgery" },
    { op: "Ankle fusion or replacement", region: "lower", group: "Foot and ankle", blocks: [{ name: "Popliteal sciatic", page: "popliteal-sciatic.html" }, { name: "Saphenous (adds the inner ankle)", page: "saphenous.html" }], more: "saphenous.html#surgery" },
    { op: "Achilles tendon repair", region: "lower", group: "Foot and ankle", blocks: [{ name: "Popliteal sciatic", page: "popliteal-sciatic.html" }, { name: "Saphenous, if the incision is on the inner side", page: "saphenous.html" }, { name: "Spinal, for awake surgery", page: "spinal-anaesthesia.html" }], more: "popliteal-sciatic.html#surgery" },
    { op: "Bunion correction", region: "lower", group: "Foot and ankle", blocks: [{ name: "Ankle block", page: "ankle.html" }, { name: "Wound infiltration by the surgeon, as an alternative" }], more: "ankle.html#surgery" },
    { op: "Forefoot surgery", region: "lower", group: "Foot and ankle", blocks: [{ name: "Ankle block", page: "ankle.html" }, { name: "Popliteal sciatic", page: "popliteal-sciatic.html" }], more: "ankle.html#surgery" },
    { op: "Above-knee amputation", region: "lower", group: "Amputation", blocks: [{ name: "Proximal sciatic, often by catheter", page: "proximal-sciatic.html" }, { name: "Femoral, often by catheter", page: "femoral.html" }, { name: "Obturator and lateral femoral cutaneous, added for awake surgery", page: "obturator.html" }, { name: "Check cover of the posterior femoral cutaneous nerve before awake surgery, and supplement if needed" }, { name: "Spinal", page: "spinal-anaesthesia.html" }, { name: "Check anticoagulant timing for the spinal and the deep blocks", page: "anticoagulation.html" }], more: "proximal-sciatic.html#surgery" },
    { op: "Below-knee amputation", region: "lower", group: "Amputation", blocks: [{ name: "Proximal sciatic, often by catheter", page: "proximal-sciatic.html" }, { name: "Femoral, to cover the medial leg", page: "femoral.html" }, { name: "Spinal", page: "spinal-anaesthesia.html" }, { name: "Check anticoagulant timing for the spinal and the deep blocks", page: "anticoagulation.html" }], more: "proximal-sciatic.html#surgery" },
    { op: "Toe or forefoot amputation", region: "lower", group: "Amputation", blocks: [{ name: "Ankle block", page: "ankle.html" }, { name: "Popliteal sciatic, if the ankle is infected", page: "popliteal-sciatic.html" }], more: "ankle.html#surgery" },
    { op: "Awake mastectomy (no general anaesthetic)", region: "chest", group: "Breast", blocks: [{ name: "Superficial cervical plexus" }, { name: "Thoracic paravertebral or serratus anterior plane" }, { name: "Parasternal intercostal plane" }, { name: "Intercostobrachial (optional)" }], more: "breast-blocks.html#awake" },
    { op: "Mastectomy", region: "chest", group: "Breast", blocks: [{ name: "Thoracic paravertebral" }, { name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Serratus anterior plane" }, { name: "Erector spinae plane (weaker evidence)" }], more: "breast-blocks.html#mast" },
    { op: "Mastectomy with axillary node clearance", region: "chest", group: "Breast", blocks: [{ name: "Thoracic paravertebral" }, { name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Serratus anterior plane" }], more: "breast-blocks.html#mastanc" },
    { op: "Wide local excision for invasive ductal carcinoma", region: "chest", group: "Breast", blocks: [{ name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Serratus anterior plane" }, { name: "Wound infiltration" }], more: "breast-blocks.html#wleidc" },
    { op: "Wide local excision for ductal carcinoma in situ", region: "chest", group: "Breast", blocks: [{ name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Serratus anterior plane" }, { name: "Wound infiltration" }], more: "breast-blocks.html#wledcis" },
    { op: "Sentinel lymph node biopsy", region: "chest", group: "Breast", blocks: [{ name: "Wound infiltration" }, { name: "Serratus anterior plane" }, { name: "PECS II (interpectoral and pectoserratus planes)" }], more: "breast-blocks.html#slnb" },
    { op: "Axillary node clearance", region: "chest", group: "Breast", blocks: [{ name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Serratus anterior plane" }, { name: "Thoracic paravertebral" }], more: "breast-blocks.html#anc" },
    { op: "TRAM flap reconstruction", region: "chest", group: "Breast", blocks: [{ name: "Thoracic paravertebral" }, { name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "TAP, donor site" }], more: "breast-blocks.html#tram" },
    { op: "DIEP flap reconstruction", region: "chest", group: "Breast", blocks: [{ name: "Thoracic paravertebral" }, { name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "TAP, donor site" }], more: "breast-blocks.html#diep" },
    { op: "Latissimus dorsi flap reconstruction", region: "chest", group: "Breast", blocks: [{ name: "Thoracic paravertebral" }, { name: "Erector spinae plane" }, { name: "Serratus anterior plane" }], more: "breast-blocks.html#ld" },
    { op: "Implant-based reconstruction or tissue expander", region: "chest", group: "Breast", blocks: [{ name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Thoracic paravertebral" }], more: "breast-blocks.html#implant" },
    { op: "Breast augmentation with implants", region: "chest", group: "Breast", blocks: [{ name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Thoracic paravertebral" }], more: "breast-blocks.html#aug" },
    { op: "Implant exchange or removal, including ruptured implant", region: "chest", group: "Breast", blocks: [{ name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Wound infiltration" }], more: "breast-blocks.html#exch" },
    { op: "Breast reduction", region: "chest", group: "Breast", blocks: [{ name: "Thoracic paravertebral" }, { name: "PECS II (interpectoral and pectoserratus planes)" }, { name: "Wound infiltration" }], more: "breast-blocks.html#reduc" },
    { op: "Video-assisted thoracoscopic surgery", region: "chest", group: "Thoracic and chest wall", blocks: [{ name: "Thoracic paravertebral", page: "thoracic-paravertebral.html" }, { name: "Erector spinae plane", page: "erector-spinae.html" }, { name: "Serratus anterior plane (second choice)", page: "serratus-anterior.html" }], more: "thoracic-paravertebral.html#surgery" },
    { op: "Thoracotomy", region: "chest", group: "Thoracic and chest wall", blocks: [{ name: "Thoracic paravertebral", page: "thoracic-paravertebral.html" }, { name: "Thoracic epidural", page: "thoracic-epidural.html" }, { name: "Erector spinae plane, if neither is possible", page: "erector-spinae.html" }], more: "thoracic-epidural.html#surgery" },
    { op: "Rib fracture fixation", region: "chest", group: "Thoracic and chest wall", blocks: [{ name: "Erector spinae plane", page: "erector-spinae.html" }, { name: "Serratus anterior plane (lateral and anterolateral chest wall)", page: "serratus-anterior.html" }, { name: "Thoracic paravertebral", page: "thoracic-paravertebral.html" }], more: "erector-spinae.html#surgery" },
    { op: "Sternotomy", region: "chest", group: "Thoracic and chest wall", blocks: [{ name: "Parasternal intercostal plane, both sides", page: "parasternal-intercostal.html" }, { name: "Rectus sheath, added for epigastric drain sites", page: "rectus-sheath.html" }], more: "parasternal-intercostal.html#surgery" },
    { op: "Chest drain insertion", region: "chest", group: "Thoracic and chest wall", blocks: [{ name: "Local infiltration by the operator, from skin to parietal pleura, including the periosteum of the ribs above and below for blunt dissection" }, { name: "Serratus anterior plane, as an addition", page: "serratus-anterior.html" }, { name: "Intercostal nerve, as an addition", page: "intercostal-nerve.html" }] },
    { op: "Open inguinal hernia repair", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "Local infiltration by the surgeon, with or without a block" }, { name: "Ilioinguinal and iliohypogastric", page: "ilioinguinal-iliohypogastric.html" }, { name: "TAP", page: "tap.html" }], more: "ilioinguinal-iliohypogastric.html#surgery" },
    { op: "Laparoscopic inguinal hernia repair", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "TAP, both sides, for pain relief (small trials)", page: "tap.html" }, { name: "Port-site infiltration by the surgeon" }], more: "ilioinguinal-iliohypogastric.html#surgery" },
    { op: "Umbilical or incisional hernia repair", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "Rectus sheath, both sides (umbilical hernia)", page: "rectus-sheath.html" }, { name: "TAP, both sides (incisional hernia)", page: "tap.html" }], more: "rectus-sheath.html#surgery" },
    { op: "Laparoscopic cholecystectomy", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "Port-site infiltration or intraperitoneal local anaesthetic by the surgeon" }, { name: "Erector spinae plane, if severe pain is likely", page: "erector-spinae.html" }, { name: "Subcostal TAP, if severe pain is likely", page: "subcostal-tap.html" }], more: "subcostal-tap.html#surgery" },
    { op: "Laparotomy", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "Thoracic epidural", page: "thoracic-epidural.html" }, { name: "Rectus sheath catheters, both sides (midline incision)", page: "rectus-sheath.html" }, { name: "TAP, both sides, if an epidural is not possible", page: "tap.html" }], more: "rectus-sheath.html#surgery" },
    { op: "Appendicectomy", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "TAP, right side, before open surgery", page: "tap.html" }, { name: "Wound infiltration by the surgeon, if a TAP block is not suitable for open surgery" }, { name: "Intraperitoneal local anaesthetic, for laparoscopic surgery" }], more: "tap.html#surgery" },
    { op: "Nephrectomy", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "Quadratus lumborum (laparoscopic; small benefit)", page: "quadratus-lumborum.html" }, { name: "Thoracic epidural (open surgery)", page: "thoracic-epidural.html" }, { name: "Thoracic paravertebral (open surgery)", page: "thoracic-paravertebral.html" }], more: "quadratus-lumborum.html#surgery" },
    { op: "Caesarean section", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "Spinal", page: "pregnancy-spinal-caesarean.html" }, { name: "Epidural top-up, if a labour epidural is working well", page: "pregnancy-epidural-caesarean.html" }, { name: "TAP or quadratus lumborum afterwards, if no long-acting spinal or epidural opioid was given", page: "pregnancy-post-caesarean-blocks.html" }], more: "pregnancy-spinal-caesarean.html#surgery" },
    { op: "Abdominal hysterectomy", region: "abdo", group: "Abdominal wall and abdomen", blocks: [{ name: "TAP, both sides", page: "tap.html" }, { name: "Ilioinguinal and iliohypogastric, both sides (low transverse incision)", page: "ilioinguinal-iliohypogastric.html" }, { name: "Rectus sheath, both sides (midline incision)", page: "rectus-sheath.html" }], more: "tap.html#surgery" },
    { op: "Carotid endarterectomy", region: "head", group: "Head, neck and eye", blocks: [{ name: "Superficial or intermediate cervical plexus", page: "superficial-cervical-plexus.html" }, { name: "Deep cervical plexus (more needle complications in a 2007 review)", page: "deep-cervical-plexus.html" }], more: "superficial-cervical-plexus.html#surgery" },
    { op: "Thyroidectomy", region: "head", group: "Head, neck and eye", blocks: [{ name: "Superficial cervical plexus", page: "superficial-cervical-plexus.html" }] },
    { op: "Cataract surgery", region: "head", group: "Head, neck and eye", blocks: [{ name: "Topical anaesthesia (drops; no block)" }, { name: "Sub-Tenon's", page: "sub-tenon.html" }, { name: "Peribulbar", page: "peribulbar.html" }] },
    { op: "Vitreoretinal surgery", region: "head", group: "Head, neck and eye", blocks: [{ name: "Sub-Tenon's", page: "sub-tenon.html" }, { name: "Peribulbar", page: "peribulbar.html" }] },
    { op: "Awake craniotomy", region: "head", group: "Head, neck and eye", blocks: [{ name: "Scalp block", page: "scalp-block.html" }] }
  ],

  /* ---------- BLOCK LIBRARY ----------
     page: the file name of the finished block page. Leave "" while in preparation. */
  regions: [
    { id: "head",  name: "Head and neck", cls: "r-head", c: "#0891B2" },
    { id: "upper", name: "Upper limb", cls: "r-upper", c: "#E5484D" },
    { id: "chest", name: "Chest wall", cls: "r-chest", c: "#0E9F8E" },
    { id: "abdo",  name: "Abdomen",    cls: "r-abdo",  c: "#F59E0B" },
    { id: "axial", name: "Neuraxial",  cls: "r-axial", c: "#7C3AED" },
    { id: "lower", name: "Lower limb", cls: "r-lower", c: "#2563EB" },
    { id: "paed",  name: "Paediatric", cls: "r-paed", c: "#DB2777" },
    { id: "obs",   name: "Pregnancy", cls: "r-obs", c: "#16A34A" },
    { id: "trauma", name: "Regional anaesthesia for trauma", cls: "r-trauma", c: "#C2410C" },
    { id: "special", name: "Regional anaesthesia for special circumstances", cls: "r-special", c: "#475569" }
  ],
  /* GUIDES: pages that compare or choose between blocks. Listed with the blocks of their region, not counted as blocks. */
  guides: [
    { name: "Upper limb anatomy: introduction (brachial plexus in 3D)", region: "upper", page: "plexus-anatomy.html", also: "introduction relevant anatomy brachial plexus roots trunks divisions cords branches levels blocks sheath septa cross-section" },
      { name: "Nerve supply of the shoulder", region: "upper", page: "shoulder-innervation.html", also: "introduction shoulder innervation dermatome myotome osteotome capsule suprascapular axillary lateral pectoral subscapular supraclavicular nerves clavicle acromioclavicular bursa diaphragm phrenic arthroscopy" },
      { name: "Nerve supply of the elbow, wrist and hand", region: "upper", page: "elbow-wrist-innervation.html", also: "introduction elbow wrist hand innervation dermatome myotome osteotome capsule denervation anterior posterior interosseous anconeus triangular fibrocartilage thumb tourniquet intercostobrachial antebrachial cutaneous" },
      { name: "Nerve supply of the knee", region: "lower", page: "knee-innervation.html", also: "introduction knee innervation dermatome myotome osteotome genicular capsule vastoadductor membrane subsartorial plexus nerve to vastus medialis infrapatellar anterior femoral cutaneous cuties replacement" },
      { name: "Nerve supply of the hip", region: "lower", page: "hip-innervation.html", also: "introduction hip innervation dermatome myotome osteotome capsule accessory obturator quadratus femoris superior gluteal cluneal replacement fracture" },
      { name: "Phrenic-sparing blocks for shoulder surgery", region: "upper", page: "phrenic-sparing.html", also: "diaphragm sparing hemidiaphragmatic paresis shoulder respiratory COPD" }
  ],
  blocks: [
    { name: "Interscalene brachial plexus block", region: "upper", page: "interscalene.html", also: "ISB shoulder" },
    { name: "Superior trunk block", region: "upper", page: "superior-trunk.html", also: "STB upper trunk phrenic sparing shoulder SCUT" },
    { name: "Selective trunk block", region: "upper", page: "selective-trunk.html", also: "SUCCESS selective trunk superior middle inferior trunk intertruncal elbow hand forearm" },
    { name: "Supraclavicular block", region: "upper", page: "supraclavicular.html", also: "SCB corner pocket intracluster intertruncal first rib subclavian artery trunks divisions" },
    { name: "Infraclavicular block (lateral sagittal)", region: "upper", page: "infraclavicular.html", also: "paracoracoid lateral sagittal cords coracoid elbow forearm hand catheter" },
    { name: "Infraclavicular block (costoclavicular)", region: "upper", page: "costoclavicular.html", also: "costoclavicular approach to the infraclavicular brachial plexus cords ccb" },
    { name: "Retroclavicular block (RAPTIR)", region: "upper", page: "retroclavicular.html", also: "retroclavicular approach to the infraclavicular region infraclavicular raptir" },
    { name: "Clavipectoral fascial plane block", region: "upper", page: "clavipectoral.html", also: "CPB clavicle fracture fascia plane" },
    { name: "Axillary brachial plexus block", region: "upper", page: "axillary-plexus.html", also: "perivascular axillary artery musculocutaneous forearm hand" },
    { name: "Suprascapular nerve block", region: "upper", page: "suprascapular.html", also: "SSNB shoulder block subomohyoid anterior posterior supraspinous fossa axillary nerve phrenic sparing" },
    { name: "Anterior shoulder PENG block (pericapsular shoulder block)", region: "upper", page: "shoulder-peng.html", also: "shoulder pericapsular nerve group SHAC subscapularis coracoid phrenic sparing anterior" },
    { name: "SPENG block (shoulder posterior pericapsular nerve group)", region: "upper", page: "speng.html", also: "posterior pericapsular suprascapular axillary infraspinatus glenoid single injection" },
    { name: "Axillary nerve block", region: "upper", page: "axillary-nerve.html", also: "quadrilateral space posterior humeral circumflex shoulder deltoid" },
    { name: "Musculocutaneous nerve block", region: "upper", page: "musculocutaneous.html", also: "MCN coracobrachialis lateral cutaneous nerve of the forearm" },
    { name: "Radial nerve blocks (by level)", region: "upper", page: "radial-nerve.html", also: "radial spiral groove elbow superficial radial forearm nerve blocks" },
    { name: "Median nerve blocks (by level)", region: "upper", page: "median-nerve.html", also: "median elbow forearm carpal tunnel forearm nerve blocks" },
    { name: "Ulnar nerve blocks (by level)", region: "upper", page: "ulnar-nerve.html", also: "ulnar elbow cubital tunnel forearm Guyon forearm nerve blocks" },
    { name: "Wrist block", region: "upper", page: "wrist-block.html", also: "median ulnar radial hand WALANT six-nerve" },
    { name: "Digital nerve block", region: "upper", page: "digital-block.html", also: "finger ring block transthecal web space subcutaneous palmar" },
    { name: "Intercostobrachial and medial cutaneous nerve blocks", region: "upper", page: "intercostobrachial.html", also: "ICBN MBCN tourniquet AV fistula inner arm axilla" },
    { name: "Femoral nerve block", region: "lower", page: "femoral.html" },
    { name: "Fascia iliaca block (suprainguinal)", region: "lower", page: "fascia-iliaca.html", also: "hip fracture" },
    { name: "Pericapsular nerve group (PENG) block", region: "lower", page: "peng.html", also: "hip" },
    { name: "Femoral triangle block", region: "lower", page: "femoral-triangle.html", also: "knee proximal adductor canal nerve to vastus medialis" },
    { name: "Adductor canal block", region: "lower", page: "adductor-canal.html", also: "knee saphenous" },
    { name: "Saphenous nerve block", region: "lower", page: "saphenous.html", also: "knee medial leg ankle varicose" },
    { name: "Genicular nerve blocks", region: "lower", page: "genicular.html", also: "knee" },
    { name: "iPACK block", region: "lower", page: "ipack.html", also: "knee posterior capsule" },
    { name: "Popliteal sciatic block", region: "lower", page: "popliteal-sciatic.html", also: "foot ankle" },
    { name: "Proximal sciatic nerve blocks", region: "lower", page: "proximal-sciatic.html", also: "subgluteal transgluteal parasacral anterior sciatic hip knee amputation" },
    { name: "Obturator nerve block", region: "lower", page: "obturator.html", also: "adductor spasm bladder TURBT hip" },
    { name: "Lateral femoral cutaneous nerve block", region: "lower", page: "lfcn.html", also: "LFCN meralgia paraesthetica hip thigh skin graft" },
    { name: "Lumbar plexus block", region: "lower", page: "lumbar-plexus.html", also: "psoas compartment hip" },
    { name: "Iliopsoas plane block", region: "lower", page: "iliopsoas-plane.html", also: "IPB hip capsule" },
    { name: "Ankle block", region: "lower", page: "ankle.html" },
    { name: "Interpectoral and pectoserratus plane blocks (PECS)", region: "chest", page: "pecs.html", also: "breast" },
    { name: "Serratus anterior plane block", region: "chest", page: "serratus-anterior.html", also: "breast rib fracture" },
    { name: "Erector spinae plane block", region: "chest", page: "erector-spinae.html", also: "ESP rib fracture" },
    { name: "Thoracic paravertebral block", region: "chest", page: "thoracic-paravertebral.html", also: "breast" },
    { name: "Parasternal intercostal plane blocks", region: "chest", page: "parasternal-intercostal.html", also: "sternum" },
    { name: "Intercostal nerve block", region: "chest", page: "intercostal-nerve.html" },
    { name: "Transversus abdominis plane (TAP) block", region: "abdo", page: "tap.html" },
    { name: "Subcostal TAP block", region: "abdo", page: "subcostal-tap.html" },
    { name: "Rectus sheath block", region: "abdo", page: "rectus-sheath.html" },
    { name: "Quadratus lumborum block", region: "abdo", page: "quadratus-lumborum.html" },
    { name: "Ilioinguinal and iliohypogastric block", region: "abdo", page: "ilioinguinal-iliohypogastric.html", also: "hernia" },
    { name: "Spinal anaesthesia", region: "axial", page: "spinal-anaesthesia.html" },
    { name: "Lumbar epidural", region: "axial", page: "lumbar-epidural.html" },
    { name: "Thoracic epidural", region: "axial", page: "thoracic-epidural.html" },
    { name: "Combined spinal-epidural", region: "axial", page: "combined-spinal-epidural.html", also: "CSE" },
    { name: "Neuraxial ultrasound", region: "axial", page: "neuraxial-ultrasound.html" },
    /* Head and neck: one row per entry of his head-to-toe inventory, chapter 1 (1.01 to 1.29, 19 Dec 2026), in his order.
       page = the live page that teaches it (its own page, or a section of a wider page). "" = named only, or not yet on the site. */
    { name: "Head and neck anatomy: introduction (skull, foramina and nerves in 3D)", region: "head", page: "head-neck-anatomy.html", also: "introduction relevant anatomy skull foramina trigeminal ganglion V1 V2 V3 ophthalmic maxillary mandibular nerve exits" },
    { name: "Scalp block", region: "head", page: "scalp-block.html", also: "craniotomy awake craniotomy pin head supraorbital supratrochlear zygomaticotemporal auriculotemporal great auricular lesser occipital greater occipital" },
    { name: "Supraorbital nerve block", region: "head", page: "supraorbital-supratrochlear.html", also: "V1 forehead scalp block craniotomy" },
    { name: "Supratrochlear nerve block", region: "head", page: "supraorbital-supratrochlear.html", also: "V1 medial forehead scalp block" },
    { name: "Zygomaticotemporal nerve block", region: "head", page: "scalp-block.html", also: "V2 temple scalp block" },
    { name: "Auriculotemporal nerve block", region: "head", page: "scalp-block.html", also: "V3 temple tragus front of the ear scalp block" },
    { name: "Greater occipital nerve block", region: "head", page: "greater-occipital.html", also: "GON occipital neuralgia headache C2 obliquus capitis inferior superior nuchal line" },
    { name: "Lesser occipital nerve block", region: "head", page: "scalp-block.html", also: "C2 C3 scalp behind the ear scalp block cervical plexus" },
    { name: "Third occipital nerve block", region: "head", page: "third-occipital.html", also: "C3 dorsal ramus headache below the superior nuchal line" },
    { name: "Great auricular nerve block", region: "head", page: "great-auricular.html", also: "C2 C3 ear lobe parotid angle of the jaw cervical plexus" },
    { name: "Infraorbital nerve block", region: "head", page: "infraorbital.html", also: "V2 infraorbital foramen cleft lip children nasal endoscopic sinus" },
    { name: "Mental nerve block", region: "head", page: "mandibular-nerve.html", also: "V3 mental foramen chin lower lip" },
    { name: "Maxillary nerve block (suprazygomatic)", region: "head", page: "maxillary-nerve.html", also: "V2 suprazygomatic pterygopalatine fossa cleft palate children maxillary" },
    { name: "Maxillary nerve block (infrazygomatic)", region: "head", page: "maxillary-nerve.html", also: "V2 infrazygomatic pterygopalatine fossa" },
    { name: "Mandibular nerve block", region: "head", page: "mandibular-nerve.html", also: "V3 coronoid notch mental inferior alveolar jaw mandible" },
    { name: "Inferior alveolar nerve block", region: "head", page: "intraoral-nerve-blocks.html", also: "V3 dental pterygomandibular space lower teeth" },
    { name: "Lingual nerve block", region: "head", page: "intraoral-nerve-blocks.html", also: "V3 tongue floor of the mouth" },
    { name: "Buccal nerve block", region: "head", page: "intraoral-nerve-blocks.html", also: "V3 cheek" },
    { name: "Sphenopalatine ganglion block", region: "head", page: "sphenopalatine-ganglion.html", also: "SPG pterygopalatine ganglion transnasal nasal surgery headache" },
    { name: "Glossopharyngeal nerve block", region: "head", page: "airway-nerve-blocks.html", also: "awake tracheal intubation airway topical palatoglossal" },
    { name: "Internal superior laryngeal nerve block", region: "head", page: "airway-nerve-blocks.html", also: "SLN thyrohyoid membrane awake tracheal intubation airway" },
    { name: "Transtracheal local anaesthesia", region: "head", page: "airway-nerve-blocks.html", also: "cricothyroid membrane recurrent laryngeal awake tracheal intubation airway topical" },
    { name: "Superficial cervical plexus block", region: "head", page: "superficial-cervical-plexus.html", also: "SCP carotid endarterectomy clavicle thyroid neck" },
    { name: "Intermediate cervical plexus block", region: "head", page: "superficial-cervical-plexus.html", also: "ICP carotid endarterectomy clavicle thyroid neck" },
    { name: "Deep cervical plexus block", region: "head", page: "deep-cervical-plexus.html", also: "DCP C2 C3 C4 carotid endarterectomy neck phrenic" },
    { name: "Supraclavicular nerve block", region: "head", page: "supraclavicular-nerve.html", also: "SCN clavicle fracture cutaneous shoulder skin intermediate cervical plexus" },
    { name: "Eye blocks: introduction (the eye and orbit in 3D)", region: "head", page: "eye-blocks-anatomy.html", also: "introduction relevant anatomy eye orbit globe Tenon capsule sub-Tenon space conjunctiva extraocular muscles optic nerve ciliary ganglion peribulbar retrobulbar extraconal intraconal" },
    { name: "Sub-Tenon's block", region: "head", page: "sub-tenon.html", also: "eye ophthalmic cataract vitreoretinal cannula Tenon capsule" },
    { name: "Peribulbar block", region: "head", page: "peribulbar.html", also: "eye ophthalmic extraconal akinesia cataract vitreoretinal" },
    { name: "Retrobulbar block", region: "head", page: "peribulbar.html", also: "eye ophthalmic intraconal akinesia cataract vitreoretinal" },
    { name: "Cervical erector spinae plane block", region: "head", page: "cervical-erector-spinae.html", also: "cervical ESP posterior cervical spine surgery" },
    /* On the site but not in his inventory (sympathetic block): */
    { name: "Stellate ganglion block", region: "head", page: "stellate-ganglion.html", also: "SGB sympathetic Horner cervical sympathetic chain C6 complex regional pain syndrome PTSD arrhythmia" },
    { name: "Paediatric regional anaesthesia: introduction", region: "paed", page: "paediatric-ra.html", also: "children child infant neonate paediatric pediatric dosing blocks by region" },
    { name: "Scalp nerve blocks in children", region: "paed", page: "paediatric-scalp.html", also: "scalp block craniotomy craniosynostosis supraorbital supratrochlear auriculotemporal zygomaticotemporal head pins neurosurgery children infant" },
    { name: "Greater and lesser occipital nerve blocks in children", region: "paed", page: "paediatric-occipital.html", also: "occipital nerve block GON migraine headache posterior fossa craniotomy Chiari children adolescent" },
    { name: "Sphenopalatine ganglion block in children", region: "paed", page: "paediatric-sphenopalatine.html", also: "SPG pterygopalatine ganglion transnasal intranasal lidocaine post-dural puncture headache PDPH migraine chronic daily headache children adolescent" },
    { name: "Ear and neck nerve blocks in children", region: "paed", page: "paediatric-ear-neck.html", also: "great auricular nerve block superficial cervical plexus intermediate cervical plexus otoplasty ear surgery tympanomastoid mastoid cochlear implant thyroid torticollis central line vagus auricular branch children infant" },
    { name: "Dental and oral nerve blocks in children", region: "paed", page: "paediatric-dental.html", also: "inferior alveolar nerve block lingual long buccal greater palatine nasopalatine infiltration articaine lidocaine tooth extraction dental general anaesthesia cleft palate lip biting children" },
    { name: "Eye blocks in children", region: "paed", page: "paediatric-eye-blocks.html", also: "sub-Tenon block peribulbar strabismus squint cataract vitreoretinal glaucoma retinoblastoma enucleation oculocardiac reflex ophthalmic children" },
    { name: "Infraorbital nerve block in children (cleft lip)", region: "paed", page: "paediatric-infraorbital.html", also: "children infant cleft lip V2 infraorbital foramen face" },
    { name: "Suprazygomatic maxillary nerve block in children (cleft palate)", region: "paed", page: "paediatric-maxillary.html", also: "children infant cleft palate V2 pterygopalatine fossa suprazygomatic" },
    { name: "Caudal epidural block in children", region: "paed", page: "paediatric-caudal.html", also: "caudal sacral hiatus children infant hypospadias circumcision hernia" },
    { name: "Spinal anaesthesia in neonates, infants and children", region: "paed", page: "paediatric-spinal.html", also: "awake spinal neonate preterm infant hernia" },
    { name: "Epidural analgesia in children", region: "paed", page: "paediatric-epidural.html", also: "lumbar thoracic epidural catheter children infant" },
    { name: "Erector spinae plane block in children", region: "paed", page: "paediatric-esp.html", also: "ESP scoliosis spinal fusion children" },
    { name: "Paravertebral block in children", region: "paed", page: "paediatric-paravertebral.html", also: "PVB thoracic paravertebral children" },
    { name: "Retrolaminar, intertransverse process and rhomboid intercostal blocks in children", region: "paed", page: "paediatric-paraspinal-variants.html", also: "RLB ITP MTP midpoint transverse process to pleura costotransverse MICB STIL RIB RISS subserratus serratus posterior superior intercostal plane SPSIP paraspinal children infant" },
    { name: "Chest wall blocks in children", region: "paed", page: "paediatric-chest-wall.html", also: "serratus anterior plane block parasternal intercostal plane transversus thoracis pectointercostal PECS interpectoral pectoserratus intercostal nerve block cryoablation nerve freezing sternotomy thoracotomy thoracoscopy Nuss pectus excavatum coarctation cardiac surgery rib fracture children" },
    { name: "Abdominal wall blocks in children", region: "paed", page: "paediatric-abdominal-wall.html", also: "TAP rectus sheath ilioinguinal iliohypogastric quadratus lumborum QL children" },
    { name: "Penile block in children", region: "paed", page: "paediatric-penile.html", also: "dorsal penile nerve circumcision hypospadias subpubic children" },
    { name: "Supraclavicular, infraclavicular and costoclavicular blocks in children", region: "paed", page: "paediatric-clavicular.html", also: "brachial plexus elbow humerus forearm hand fracture catheter supraclavicular infraclavicular costoclavicular children infant" },
    { name: "Axillary brachial plexus block in children", region: "paed", page: "paediatric-axillary.html", also: "axillary forearm hand fracture musculocutaneous median ulnar radial Plan A children infant" },
    { name: "Forearm, wrist and digital nerve blocks in children", region: "paed", page: "paediatric-forearm-wrist-digital.html", also: "median ulnar radial superficial radial finger digit wrist block transthecal haematoma block hand fracture laceration children infant" },
    { name: "Femoral nerve block in children", region: "paed", page: "paediatric-femoral.html", also: "femur fracture knee arthroscopy cruciate ligament quadriceps Plan A children infant" },
    { name: "Adductor canal and saphenous nerve blocks in children", region: "paed", page: "paediatric-adductor-canal.html", also: "adductor canal femoral triangle saphenous vastus medialis vastoadductor infrapatellar iPACK knee arthroscopy cruciate ligament patella tibia club foot children adolescent" },
    { name: "Popliteal sciatic block in children", region: "paed", page: "paediatric-popliteal-sciatic.html", also: "club foot ankle foot surgery tibial common peroneal fibular saphenous Plan A children infant" },
    { name: "Continuous nerve and wound catheters in children", region: "paed", page: "paediatric-continuous-catheters.html", also: "catheter continuous infusion wound infiltration wound catheter ambulatory pump erector spinae paravertebral rectus sheath children infant" },
    { name: "Ankle, foot and toe blocks in children", region: "paed", page: "paediatric-ankle-foot.html", also: "ankle block tibial deep peroneal superficial peroneal fibular sural saphenous toe digital foot club foot ingrowing toenail children" },
    { name: "Proximal sciatic nerve blocks in children", region: "paed", page: "paediatric-proximal-sciatic.html", also: "subgluteal infragluteal transgluteal parasacral sacral plexus anterior lateral sciatic hamstring posterior femoral cutaneous nerve tibial osteotomy amputation cerebral palsy children adolescent" },
    { name: "Fascia iliaca block in children", region: "paed", page: "paediatric-fascia-iliaca.html", also: "femur fracture femoral nerve suprainguinal infrainguinal children" },
    { name: "Pericapsular nerve group (PENG) block in children", region: "paed", page: "paediatric-peng.html", also: "PENG pericapsular hip surgery developmental dysplasia pelvic osteotomy femoral neck fracture Perthes slipped epiphysis iliopsoas plane block IPB iliopsoas notch lateral femoral cutaneous children adolescent infant" },
    { name: "Lumbar plexus (psoas compartment) block in children", region: "paed", page: "paediatric-lumbar-plexus.html", also: "psoas compartment posterior lumbar plexus Shamrock trident LPB PCB hip dysplasia osteotomy femoral obturator lateral femoral cutaneous deep block children" },
    { name: "Regional anaesthesia in pregnancy: introduction", region: "obs", page: "pregnancy-ra.html", also: "pregnant obstetric physiology placental transfer labour caesarean choice of block" },
    { name: "Labour epidural analgesia", region: "obs", page: "pregnancy-labour-epidural.html", also: "labour epidural CSE DPE dural puncture epidural PIEB obstetric pregnancy" },
    { name: "Spinal anaesthesia for caesarean delivery", region: "obs", page: "pregnancy-spinal-caesarean.html", also: "caesarean section spinal phenylephrine hypotension obstetric pregnancy" },
    { name: "Epidural and combined spinal-epidural anaesthesia for caesarean delivery", region: "obs", page: "pregnancy-epidural-caesarean.html", also: "epidural top-up extension conversion caesarean CSE obstetric pregnancy" },
    { name: "Analgesia after caesarean delivery: truncal blocks and wound infiltration", region: "obs", page: "pregnancy-post-caesarean-blocks.html", also: "TAP quadratus lumborum ESP wound infiltration intrathecal morphine caesarean obstetric" },
    { name: "Accidental dural puncture and epidural blood patch", region: "obs", page: "pregnancy-dural-puncture.html", also: "PDPH post-dural puncture headache blood patch obstetric pregnancy" },
    { name: "Nerve blocks during pregnancy for non-obstetric surgery", region: "obs", page: "pregnancy-non-obstetric.html", also: "pregnant non-obstetric surgery fracture breastfeeding local anaesthetic" }
  ]
};
