/* NORA² Pharmacology Lab, model 1: pH and pKa equilibrium (LAB-01 chapter 01).
   Educational only. Henderson–Hasselbalch for a weak base: log([ionised]/[unionised]) = pKa − pH,
   so the unionised fraction = 1 / (1 + 10^(pKa − pH)).
   Source: Taylor A, McLeod G. BJA Educ 2020;20(2):34-41 (section "pKa", Table 1). */
(function (root) {
  "use strict";
  function unionised(pKa, pH) {
    if (!isFinite(pKa) || !isFinite(pH)) return NaN;
    return 1 / (1 + Math.pow(10, pKa - pH));
  }
  /* Taylor and McLeod 2020, Table 1 (values unchanged by the 2020 corrigendum). */
  var DRUGS = [
    ["Lidocaine", 7.8], ["Prilocaine", 7.7], ["Bupivacaine", 8.1],
    ["Levobupivacaine", 8.1], ["Ropivacaine", 8.1], ["Chloroprocaine", 9.1]
  ];
  var LIM = { pH: [6.0, 8.0], pKa: [7.0, 9.5] };
  function clamp(v, k) { return Math.min(LIM[k][1], Math.max(LIM[k][0], v)); }
  function pct(f) { return (f * 100).toFixed(1) + "%"; }

  function mount(box) {
    var st = { pKa: 8.1, pH: 7.4 };
    box.innerHTML =
      '<div class="pl-controls">' +
      '<label><span>Drug (sets the pKa)</span><select data-k="drug"><option value="">Choose a drug…</option>' +
      DRUGS.map(function (d) { return '<option value="' + d[1] + '">' + d[0] + " (pKa " + d[1].toFixed(1) + ")</option>"; }).join("") +
      "</select></label>" +
      '<label><span>pKa</span><input type="range" data-k="pKa" min="7" max="9.5" step="0.05"><input type="number" data-n="pKa" min="7" max="9.5" step="0.05" aria-label="pKa value"></label>' +
      '<label><span>Tissue pH</span><input type="range" data-k="pH" min="6" max="8" step="0.05"><input type="number" data-n="pH" min="6" max="8" step="0.05" aria-label="Tissue pH value"></label>' +
      '<p class="pl-presets"><span>Tissue:</span> <button type="button" class="btn" data-ph="7.4">Normal (pH 7.4)</button> <button type="button" class="btn" data-ph="6.8">Inflamed or infected (example pH 6.8)</button> <button type="button" class="btn" data-reset>Reset</button></p>' +
      "</div>" +
      '<div class="pl-out" aria-live="polite">' +
      '<div class="pl-bar" role="img"><span class="pl-u"></span><span class="pl-i"></span></div>' +
      '<div class="grid g2" style="margin-top:14px"><div class="fact"><div class="big pl-uv"></div><p>Unionised (base). This form crosses the nerve membrane.</p></div>' +
      '<div class="fact"><div class="big pl-iv"></div><p>Ionised. Inside the axon, this form binds the open sodium channel.</p></div></div>' +
      '<p class="note pl-read" style="margin-top:12px"></p></div>';
    var rng = {}, num = {};
    ["pKa", "pH"].forEach(function (k) { rng[k] = box.querySelector('[data-k="' + k + '"]'); num[k] = box.querySelector('[data-n="' + k + '"]'); });
    var sel = box.querySelector('[data-k="drug"]');
    function draw() {
      var f = unionised(st.pKa, st.pH);
      ["pKa", "pH"].forEach(function (k) { rng[k].value = st[k]; num[k].value = st[k].toFixed(2); });
      box.querySelector(".pl-u").style.width = (f * 100) + "%";
      box.querySelector(".pl-i").style.width = ((1 - f) * 100) + "%";
      box.querySelector(".pl-bar").setAttribute("aria-label", "Unionised " + pct(f) + ", ionised " + pct(1 - f));
      box.querySelector(".pl-uv").textContent = pct(f);
      box.querySelector(".pl-iv").textContent = pct(1 - f);
      var d = st.pKa - st.pH, txt;
      if (Math.abs(d) < 0.001) txt = "pH equals pKa, so the two forms are present in equal amounts.";
      else txt = "pKa − pH = " + d.toFixed(2) + ", so ionised : unionised = 10^" + d.toFixed(2) + " ≈ " + Math.pow(10, d).toFixed(2) + " : 1.";
      box.querySelector(".pl-read").textContent = txt + " This is a chemical equilibrium in a beaker, not a prediction of how fast a block will start.";
    }
    function set(k, v) { v = parseFloat(v); if (!isFinite(v)) return; st[k] = clamp(Math.round(v * 100) / 100, k); if (k === "pKa") sel.value = ""; draw(); }
    ["pKa", "pH"].forEach(function (k) {
      rng[k].addEventListener("input", function () { set(k, rng[k].value); });
      num[k].addEventListener("change", function () { set(k, num[k].value); });
    });
    sel.addEventListener("change", function () { if (sel.value) { var v = sel.value; st.pKa = parseFloat(v); draw(); sel.value = v; } });
    box.querySelectorAll("[data-ph]").forEach(function (b) { b.addEventListener("click", function () { st.pH = parseFloat(b.getAttribute("data-ph")); draw(); }); });
    box.querySelector("[data-reset]").addEventListener("click", function () { st = { pKa: 8.1, pH: 7.4 }; sel.value = ""; draw(); });
    draw();
  }

  var api = { unionised: unionised, DRUGS: DRUGS, LIM: LIM };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document !== "undefined") {
    root.NORA_PHARM = api;
    var go = function () { document.querySelectorAll(".pharmlab").forEach(mount); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  }
})(typeof window !== "undefined" ? window : this);
