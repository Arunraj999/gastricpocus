/* NORA² shoulder map: what each nerve of the shoulder supplies (skin, muscles, joint and bone), on the rotating 3D body.
   Mount: <div data-shouldermap></div> then <script src="assets/shouldermap.js?v=1" defer></script>.
   It drives the 3D atlas (anatomy-3d.html, embedded) through the same coverage views the block players use: the skin painted by
   cutaneous nerve, the muscles a nerve supplies, the bones whose joint it supplies.
   Every statement below is from the sources listed in SRC (read at source; see docs/nora2-ai). The 3D body colours whole bones,
   so the joint view says in words which part of the joint each nerve reaches.
   Draft awaiting clinical sign-off (18 December 2026). */
(function () {
  var SRC = {
    T19: ["Tran 2019", "Tran J, Peng PWH, Agur AMR. Anatomical study of the innervation of glenohumeral and acromioclavicular joint capsules: implications for image-guided intervention. Reg Anesth Pain Med 2019; 44: 452-8.", "https://doi.org/10.1136/rapm-2018-100152"],
    E17: ["Eckmann 2017", "Eckmann MS, Bickelhaupt B, Fehl J, et al. Cadaveric study of the articular branches of the shoulder joint. Reg Anesth Pain Med 2017; 42: 564-70.", "https://doi.org/10.1097/AAP.0000000000000652"],
    L19: ["Laumonerie 2019", "Laumonerie P, Blasco L, Tibbo ME, et al. Sensory innervation of the subacromial bursa by the distal suprascapular nerve: a new description of its anatomic distribution. J Shoulder Elbow Surg 2019; 28: 1788-94.", "https://doi.org/10.1016/j.jse.2019.02.016"],
    L20: ["Laumonerie 2020", "Laumonerie P, Dalmas Y, Tibbo ME, et al. Sensory innervation of the human shoulder joint: the three bridges to break. J Shoulder Elbow Surg 2020; 29: e499-507.", "https://doi.org/10.1016/j.jse.2020.07.017"],
    A94: ["Ajmani 1994", "Ajmani ML. The cutaneous branch of the human suprascapular nerve. J Anat 1994; 185: 439-42.", "https://pubmed.ncbi.nlm.nih.gov/7961151/"],
    E25: ["Emura 2025", "Emura K, Nitta R, Arakawa T. Innervation of the human sternoclavicular joint. Clin Anat 2025; 38: 740-7.", "https://doi.org/10.1002/ca.24209"],
    L21: ["Leurcharusmee 2021", "Leurcharusmee P, Maikong N, Kantakam P, Navic P, Mahakkanukrauh P, Tran D. Innervation of the clavicle: a cadaveric investigation. Reg Anesth Pain Med 2021; 46: 1076-9.", "https://doi.org/10.1136/rapm-2021-103197"]
  };
  var FRONT = [-0.72, 0.42, 0.62], BACK = [-0.6, 0.4, -0.75], TOP = [-0.5, 0.75, 0.45];
  var SCN = "Supraclavicular nerves (C3, C4)", AXC = "Superior lateral cutaneous nerve of arm (axillary nerve)";
  /* s: skin, m: muscles, j: joint and bone. Each: [text, sources]. hv: view direction for that layer. */
  var N = [
    { id: "all", name: "Skin, all nerves", sub: "Which nerve supplies which skin around the shoulder",
      s: ["Two nerves matter most for the shoulder, at different depths. The supraclavicular nerves, from the cervical plexus, supply the skin: over the clavicle and the upper chest down to about the second rib, over the top of the shoulder and the upper part of deltoid, and back over trapezius. The suprascapular nerve supplies what lies beneath that skin: supraspinatus and infraspinatus, the back and top of the joint capsule, the subacromial bursa and the acromioclavicular and coracoclavicular ligaments. It usually has no skin territory, so it is not coloured in this skin view: choose Suprascapular nerve to see its muscles and its part of the joint. The skin over the outer shoulder, lower on deltoid, belongs to the axillary nerve. The subscapular and lateral pectoral nerves also supply muscle and joint, not skin. Draft picture: the coloured borders are approximate and are being corrected. The supraclavicular area should reach lower, to about the second rib, and further over deltoid and trapezius, and the arm below the shoulder is only partly coloured.", ["T19", "L19"]],
      nerves: (function () { var o = {}; o[SCN] = "yes"; o[AXC] = "yes"; o["Intercostobrachial nerve (T2)"] = "yes"; o["Medial cutaneous nerve of arm"] = "yes"; o["Inferior lateral cutaneous nerve of arm (radial nerve)"] = "yes"; o["Posterior cutaneous nerve of arm (radial nerve)"] = "yes"; return o; })(),
      hvS: FRONT },
    { id: "scn", name: "Supraclavicular nerves", sub: "C3, C4 · cervical plexus",
      s: ["Skin over the clavicle and the upper chest down to about the second rib, over the top of the shoulder and the upper part of deltoid, and back over trapezius. Three branches: medial, intermediate and lateral.", []],
      j: ["The upper and front surfaces of the clavicle along its whole length, and the acromioclavicular joint, in 40 dissected clavicles. The sternoclavicular joint: that study found supraclavicular supply only; a later dissection of 12 sides found a branch of the medial supraclavicular nerve in all 12, joined by a branch of the lateral pectoral nerve in 7.", ["L21", "E25"]],
      note: "These nerves are not part of the brachial plexus, so they need an injection of their own.",
      nerves: (function () { var o = {}; o[SCN] = "yes"; return o; })(), bones: { "right clavicle": "part" }, hvS: TOP, hvJ: FRONT },
    { id: "ssn", name: "Suprascapular nerve", sub: "C5, C6 · from the superior trunk",
      s: ["No skin territory expected: in dissection its sensory branches went to the joint capsule, the subacromial bursa and the ligaments. A variant: in 34 cadavers a skin branch was found in 14.7% of 68 limbs, supplying the upper third of the outer arm, inside the axillary nerve's territory.", ["L19", "A94"]],
      m: ["Supraspinatus and infraspinatus: the start of abduction, and external rotation of the shoulder.", []],
      j: ["The posterosuperior quadrant of the joint capsule in 15 dissected shoulders. A branch reached the back of the humeral head and capsule in 16 of 16 shoulders. In 37 shoulders the distal nerve gave one branch to the posterior capsule and two to the subacromial bursa and the acromioclavicular and coracoclavicular ligaments.", ["T19", "E17", "L19"]],
      groups: [{ re: "supraspinatus|infraspinatus", k: 5 }], bones: { "right scapula": "part", "right humerus": "part", "right clavicle": "part" }, hvM: BACK, hvJ: BACK },
    { id: "ax", name: "Axillary nerve", sub: "C5, C6 · from the posterior cord",
      s: ["Skin over the outer shoulder, on deltoid (the superior lateral cutaneous nerve of the arm).", []],
      m: ["Deltoid: abduction of the shoulder. Teres minor: external rotation.", []],
      j: ["The posteroinferior quadrant of the capsule (its posterior division) and the anteroinferior quadrant (its main trunk) in 15 dissected shoulders. Articular branches rose from the quadrangular space, deep to deltoid, to the lower part of the posterior capsule in 16 of 16 shoulders.", ["T19", "E17"]],
      nerves: (function () { var o = {}; o[AXC] = "yes"; return o; })(), groups: [{ re: "deltoid|teres minor", k: 5 }], bones: { "right humerus": "part", "right scapula": "part" }, hvS: [-0.9, 0.3, -0.25], hvM: BACK, hvJ: BACK },
    { id: "sub", name: "Subscapular nerves", sub: "C5, C6 · from the posterior cord",
      s: ["No skin territory.", []],
      m: ["Subscapularis; the lower subscapular nerve also supplies teres major.", []],
      j: ["The anterosuperior quadrant of the capsule (the superior nerve to subscapularis) in 15 dissected shoulders. A review of 30 anatomical papers names the lower subscapular nerve as a parent nerve of the joint: both are given here.", ["T19", "L20"]],
      groups: [{ re: "subscapularis|teres major", k: 5 }], bones: { "right scapula": "part", "right humerus": "part" }, hvM: [-0.25, 0.3, 0.92], hvJ: FRONT },
    { id: "lpn", name: "Lateral pectoral nerve", sub: "C5 to C7 · from the lateral cord",
      s: ["No skin territory.", []],
      m: ["Pectoralis major: the clavicular head and the upper part of the sternocostal head. The muscle is shared with the medial pectoral nerve.", ["E25"]],
      j: ["The acromioclavicular joint, and the under surface of the clavicle in its middle and lateral thirds, in 40 dissected clavicles. A review of 30 anatomical papers named it, with the suprascapular, axillary and lower subscapular nerves, as a parent nerve of the shoulder joint. In 12 dissected sides a branch reached the sternoclavicular joint in 7.", ["L21", "L20", "E25"]],
      groups: [{ re: "(clavicular|sternocostal) part of (right )?pectoralis major", k: 5 }], bones: { "right clavicle": "part", "right scapula": "part" }, hvM: [-0.3, 0.3, 0.92], hvJ: FRONT },
    { id: "nsc", name: "Nerve to subclavius", sub: "C5, C6 · brachial plexus",
      s: ["No skin territory.", []],
      m: ["Subclavius, the small muscle under the clavicle.", []],
      j: ["The back and under surfaces of the clavicle in its medial and middle thirds, in 40 dissected clavicles. In 6 sides examined its branches ended in subclavius or the periosteum of the clavicle and did not reach the sternoclavicular joint.", ["L21", "E25"]],
      groups: [{ re: "subclavius", k: 5 }], bones: { "right clavicle": "part" }, hvM: FRONT, hvJ: FRONT }
  ];
  var LAY = [["s", "Skin", 1.2], ["m", "Muscles", 7], ["j", "Joint and bone", 13]];
  var CSS = ".shm{background:#0B1020;color:#E9EEF8;border-radius:14px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.35);margin:14px 0 20px;font-size:14.5px;line-height:1.5}" +
    ".shm h3{margin:0;font-size:1.02rem;color:#fff}.shm-top{padding:12px 14px 10px;border-bottom:1px solid rgba(255,255,255,.08)}.shm-top p{margin:3px 0 0;color:#AEB9D2;font-size:.86rem}" +
    ".shm-row{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px 0}.shm-row button{font:600 13px/1.2 inherit;color:#DCE4F5;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:8px 12px;cursor:pointer}" +
    ".shm-row button[aria-pressed=true]{background:#F6B92B;border-color:#F6B92B;color:#0A1B3D}.shm-row button:disabled{opacity:.38;cursor:default}.shm-row button:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
    ".shm-body{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:0}.shm-stage{position:relative;min-height:440px;background:#070B16}.shm-stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0}" +
    ".shm-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#AEB9D2;font-size:.9rem;text-align:center;padding:20px}" +
    ".shm-info{padding:12px 16px 14px;border-left:1px solid rgba(255,255,255,.08)}.shm-info h4{margin:0 0 2px;font-size:1.05rem;color:#fff}.shm-info .shm-sub{color:#F6D27A;font:600 12px/1.3 var(--mono,monospace);letter-spacing:.02em;margin:0 0 10px}" +
    ".shm-info dl{margin:0}.shm-info dt{font:700 11px/1 var(--mono,monospace);text-transform:uppercase;letter-spacing:.07em;color:#9FB0D0;margin:11px 0 4px}.shm-info dd{margin:0;color:#E9EEF8}.shm-info dd.on{border-left:3px solid #F6B92B;padding-left:9px}" +
    ".shm-info sup a{color:#9CC2FF;text-decoration:none;font-weight:700;margin-left:2px}.shm-note{margin:12px 0 0;padding:9px 11px;border-radius:10px;background:rgba(246,185,43,.12);color:#FBE3A6;font-size:.88rem}" +
    ".shm-foot{padding:10px 14px 12px;border-top:1px solid rgba(255,255,255,.08);color:#AEB9D2;font-size:.8rem}.shm-foot a{color:#9CC2FF}.shm-foot ol{margin:6px 0 0;padding-left:18px}.shm-foot li{margin:2px 0}" +
    "@media(max-width:820px){.shm-body{grid-template-columns:1fr}.shm-stage{min-height:380px}.shm-info{border-left:0;border-top:1px solid rgba(255,255,255,.08)}}";
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mount(host) {
    if (host.__shm) return; host.__shm = 1;
    if (!document.getElementById("shm-css")) { var st = document.createElement("style"); st.id = "shm-css"; st.textContent = CSS; document.head.appendChild(st); }
    var order = Object.keys(SRC), cur = N[0], lay = "s", W = null, run = 0;
    host.className = (host.className + " shm").trim();
    host.innerHTML = '<div class="shm-top"><h3>Shoulder: what each nerve supplies</h3><p>Choose a nerve, then skin, muscles or joint. Drag the body to turn it. Right side shown.</p></div>' +
      '<div class="shm-row" role="group" aria-label="Nerve">' + N.map(function (n) { return '<button type="button" data-n="' + n.id + '">' + esc(n.name) + "</button>"; }).join("") + "</div>" +
      '<div class="shm-row" role="group" aria-label="Layer" style="padding-bottom:10px">' + LAY.map(function (l) { return '<button type="button" data-l="' + l[0] + '">' + l[1] + "</button>"; }).join("") + "</div>" +
      '<div class="shm-body"><div class="shm-stage"><div class="shm-load">3D anatomy loads when this figure is on screen…</div></div><div class="shm-info" aria-live="polite"></div></div>' +
      '<div class="shm-foot">Sources: cadaver dissections and one systematic review. Checked against Complete Anatomy and the papers on 18 December 2026. The 3D body colours a whole bone, so pale amber means that part of that bone or its joint is supplied, as the text says. Skin territories vary between people. Draft awaiting clinical sign-off.<ol>' +
      order.map(function (k) { return '<li id="shm-' + k + '">' + esc(SRC[k][1]) + ' <a href="' + SRC[k][2] + '" target="_blank" rel="noopener">' + SRC[k][2].replace("https://", "") + "</a></li>"; }).join("") + "</ol></div>";
    var info = host.querySelector(".shm-info"), stage = host.querySelector(".shm-stage");
    function cites(a) { return a.map(function (k) { return '<sup><a href="#shm-' + k + '" title="' + esc(SRC[k][0]) + '">' + (order.indexOf(k) + 1) + "</a></sup>"; }).join(""); }
    function spec() {
      var L = LAY.filter(function (l) { return l[0] === lay; })[0], hv = cur["hv" + lay.toUpperCase()] || FRONT;
      return { kind: "cover", ghost: false, view: { body: "shoulder", hv: hv, zoom: cur.id === "all" ? 0.95 : 0.85 }, groups: cur.groups || [], run: "shm" + run, maxLab: 4,
        cover: { seq: true, derm: {}, nerves: cur.nerves || {}, bones: cur.bones || {}, hold: L[2], bilat: false, legT: "Skin, by nerve", legMT: "Muscles supplied (colour: chief root)", boneWords: ["Supplied", "Supplied in part: see text"] } };
    }
    function draw() {
      if (!cur[lay]) lay = cur.s && cur.nerves ? "s" : cur.m ? "m" : cur.j ? "j" : "s";
      if (lay === "s" && !cur.nerves) lay = cur.m ? "m" : "j";
      [].forEach.call(host.querySelectorAll("button[data-n]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-n") === cur.id ? "true" : "false"); });
      [].forEach.call(host.querySelectorAll("button[data-l]"), function (b) { var k = b.getAttribute("data-l"), ok = k === "s" ? !!cur.nerves : !!cur[k]; b.disabled = !ok; b.setAttribute("aria-pressed", k === lay ? "true" : "false"); });
      var h = "<h4>" + esc(cur.name) + '</h4><p class="shm-sub">' + esc(cur.sub) + "</p><dl>";
      LAY.forEach(function (l) { var v = cur[l[0]]; if (!v) return; h += "<dt>" + l[1] + '</dt><dd class="' + (l[0] === lay ? "on" : "") + '">' + esc(v[0]) + cites(v[1]) + "</dd>"; });
      h += "</dl>" + (cur.note ? '<p class="shm-note">' + esc(cur.note) + "</p>" : "");
      info.innerHTML = h; run++;
      if (W) try { W.A3show(spec()); } catch (e) {}
    }
    host.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b || b.disabled) return;
      if (b.hasAttribute("data-n")) { cur = N.filter(function (n) { return n.id === b.getAttribute("data-n"); })[0]; if (!cur[lay] || (lay === "s" && !cur.nerves)) lay = cur.nerves ? "s" : cur.m ? "m" : "j"; draw(); }
      else if (b.hasAttribute("data-l")) { lay = b.getAttribute("data-l"); draw(); }
    });
    function start() {
      var fr = document.createElement("iframe"); fr.title = "Rotating 3D body: nerve supply of the shoulder"; fr.setAttribute("loading", "lazy"); fr.src = "anatomy-3d.html?embed=1&mode=myo&spin=0"; stage.appendChild(fr);
      var ld = stage.querySelector(".shm-load"); ld.textContent = "Loading 3D anatomy…"; var tries = 0;
      (function poll() { try { var w = fr.contentWindow; if (w && w.__a3ready && w.A3show) { W = w; ld.style.display = "none"; host.setAttribute("data-ready", "1"); draw(); return; } } catch (e) {}
        if (++tries < 600) setTimeout(poll, 200); else ld.textContent = "The 3D anatomy could not load on this device. The text beside it still applies."; })();
    }
    draw();
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: "500px" }); io.observe(host); } else start();
  }
  function all() { [].forEach.call(document.querySelectorAll("[data-shouldermap]"), mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
})();
