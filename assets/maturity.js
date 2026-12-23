/* Block directory: evidence maturity badges and filters. Reads only the public data in maturity-data.js. */
(function () {
  "use strict";
  var D = window.NORA_MATURITY, list = document.getElementById("block-list"), fl = document.getElementById("block-filters");
  if (!D || !list || !fl) return;
  var F = { m: "", p: "", i: "" }, busy = false;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var badge = function (k) { return '<span class="mt-badge mt-' + k + '">' + D.icons[k] + "<span>" + esc(D.labels[k]) + "</span></span>"; };
  /* mixed uses: every grade present, side by side */
  var mixed = function (rs) { var h = {}; rs.forEach(function (r) { h[r.status] = 1; }); return '<span class="mt-badge mt-mixed">' + D.order.filter(function (k) { return h[k]; }).map(function (k) { return '<span class="mt-' + k + '" style="display:contents">' + D.icons[k] + "</span><span>" + esc(k === "use_unsupported" ? "One use unsupported" : D.labels[k]) + "</span>"; }).join("<span class=\"mt-sep\">/</span>") + "</span>"; };
  /* a card with mixed uses never shows the most favourable one */
  var parent = function (rs) { var s = {}, k; rs.forEach(function (r) { s[r.status] = 1; }); k = Object.keys(s); return !k.length ? "awaiting_assessment" : k.length === 1 ? k[0] : "varies"; };
  var box = document.createElement("div"); box.className = "mt-filters"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Filter by evidence");
  var note = document.createElement("p"); note.className = "mt-note"; note.setAttribute("aria-live", "polite");
  fl.parentNode.insertBefore(box, fl.nextSibling); box.parentNode.insertBefore(note, box.nextSibling);
  var key = document.createElement("ul"); key.className = "mt-key"; key.setAttribute("aria-label", "Key to the evidence dots");
  key.innerHTML = D.order.filter(function (k) { return k !== "varies"; }).map(function (k) { return "<li>" + badge(k) + "</li>"; }).join("");
  note.parentNode.insertBefore(key, note.nextSibling);
  var POP = { adult: "Adult", obstetric: "Pregnancy", paediatric: "Children", neonatal: "Newborn babies" };
  var scoped = function (rs, skip) {
    return rs.filter(function (r) { return (skip === "p" || !F.p || r.population === F.p) && (skip === "i" || !F.i || r.indicationTag === F.i) && (skip === "m" || !F.m || F.m === "varies" || r.status === F.m); });
  };
  var rows = function () { return [].slice.call(list.querySelectorAll(".blockrow")); };
  var of = function (row) { var b = row.querySelector("b"); return b ? D.records.filter(function (r) { return (r.directoryNames || []).indexOf(b.textContent) > -1; }) : []; };
  var options = function () {
    var all = [], seen = {}; rows().forEach(function (r) { of(r).forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; all.push(x); } }); });
    var sel = function (key, label, items, names) {
      return "<label>" + label + '<select data-k="' + key + '"><option value="">All</option>' + items.map(function (v) { return '<option value="' + esc(v) + '"' + (F[key] === v ? " selected" : "") + ">" + esc(names ? names[v] || v : v) + "</option>"; }).join("") + "</select></label>";
    };
    var uniq = function (k) { var u = {}; all.forEach(function (r) { if (r[k]) u[r[k]] = 1; }); if (F[k === "population" ? "p" : "i"]) u[F[k === "population" ? "p" : "i"]] = 1; return Object.keys(u).sort(); };
    box.innerHTML = sel("m", "Evidence maturity", D.order, D.labels) + sel("p", "Patients", uniq("population"), POP) + sel("i", "Used for", uniq("indicationTag"));
  };
  var paint = function () {
    if (busy) return; busy = true; obs.disconnect();
    [].slice.call(list.querySelectorAll(".mt-sub,.blockrow .mt-badge")).forEach(function (e) { e.remove(); });
    var shown = 0, total = 0, on = F.m || F.p || F.i;
    rows().forEach(function (row) {
      var rs = of(row); if (!rs.length) { row.style.display = on ? "none" : ""; return; }
      total++;
      var base = scoped(rs, "m"), k = parent(base), hit = base.length && (!F.m || (F.m === "varies" ? k === "varies" : base.some(function (r) { return r.status === F.m; })));
      row.style.display = hit ? "" : "none"; if (!hit) return; shown++;
      row.querySelector("span").insertAdjacentHTML("beforeend", k === "varies" ? mixed(base) : badge(k));
      if (k === "varies") {
        row.insertAdjacentHTML("afterend", '<details class="mt-sub"><summary>Evidence by use</summary><table><thead><tr><th scope="col">Use</th><th scope="col">Patients</th><th scope="col">Evidence</th></tr></thead><tbody>' + base.map(function (r) {
          return "<tr><td>" + esc([r.procedure, r.role].filter(Boolean).join(", ")) + (r.claim ? "<br><small>" + esc(r.claim) + "</small>" : "") + "</td><td>" + esc(POP[r.population] || r.population) + (r.ageRange ? ", " + esc(r.ageRange) : "") + "</td><td>" + badge(r.status) + "</td></tr>"; }).join("") + "</tbody></table></details>");
      }
    });
    note.innerHTML = (on ? shown + " of " + total + " blocks match these evidence filters. " : "") + '<a href="evidence-maturity.html">What the evidence labels mean</a>';
    options(); obs.observe(list, { childList: true }); busy = false;
  };
  var obs = new MutationObserver(paint);
  box.addEventListener("change", function (e) { var k = e.target.getAttribute("data-k"); F[k] = e.target.value; paint(); var s = box.querySelector('[data-k="' + k + '"]'); if (s) s.focus(); });
  window.addEventListener("hashchange", function () { F = { m: F.m, p: "", i: "" }; setTimeout(paint, 0); });
  paint();
})();
