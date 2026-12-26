/* NORA² offline support. Change the version number whenever you upload new files,
   so phones that installed the app pick up the update. */
var VERSION = "nora2-v184";
var CORE = ["index.html", "blocks.html", "surgery.html", "interscalene.html", "superior-trunk.html", "suprascapular.html", "supraclavicular.html", "retroclavicular.html", "costoclavicular.html", "phrenic-sparing.html", "dose.html", "breast-blocks.html", "audit.html", "audit-tools.html", "pocus.html", "pocus-gastric.html", "gastric-calculator.html", "gastric-summary.html", "assets/gastricview.js", "gastric-quiz.html", "gastric-videos.html", "gastric-populations.html", "gastric-adult.html", "gastric-paediatric.html", "gastric-pregnancy.html", "gastric-publications.html", "gastric-research.html", "gastric-evidence.html", "pocus-airway.html", "airway-adult.html", "airway-paediatric.html", "airway-special.html", "airway-evidence.html", "airway-publications.html", "airway-research.html", "airway-videos.html", "gastric-references.html", "airway-references.html", "references-regional.html", "practice.html", "last.html", "complications.html", "proms-prems.html", "medico-legal.html", "claims-world.html", "blocks-in-court.html", "complaints-spain.html", "complaints-world.html", "numb-limb.html", "limb-is-the-job.html", "who-can-hear.html", "who-decides.html", "words-that-help.html", "nerve-already-unwell.html", "count-your-blocks.html", "block-fails.html", "block-record.html", "going-home-numb.html", "which-nerve.html", "ethics.html", "candour-complaints.html", "safety-cases.html", "safety-myths.html", "assets/safetylaw.css", "assets/safetylaw.js", "assets/private.js", "assets/whodecides.js", "assets/words.js", "assets/count.js", "assets/blockrecord.js", "assets/gohome.js", "assets/whichnerve.js", "assets/ethicsviz.js", "assets/mythviz.js", "videos.html", "cadaver-lab.html", "meetings.html", "research.html", "blog.html", "about.html", "ultrasound-physics.html", "knobology.html", "needling.html", "anatomy-3d.html", "resources.html", "emergency.html", "anticoagulation.html", "societies.html", "prospect.html", "leaflets.html", "awake.html", "publications.html",
  "assets/site.css", "assets/site.js", "assets/content.js", "assets/usim.js", "assets/i18n.js", "assets/i18n-text.js", "media/figures/body.webp", "media/hero-science-v4.webp", "media/brand/logo-mark.webp", "icons/icon.svg", "icons/icon-192.png", "manifest.webmanifest"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var u = new URL(e.request.url);
  /* leave video, range requests and other sites (PubMed, ClinicalTrials.gov) to the browser */
  if (u.origin !== location.origin || e.request.headers.get("range") || /\.(mp4|webm|vtt)$/.test(u.pathname)) return;
  /* fresh copy when online, saved copy when offline */
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && r.ok && new URL(e.request.url).origin === location.origin) { var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); }); }
    return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()); }); }));
});
