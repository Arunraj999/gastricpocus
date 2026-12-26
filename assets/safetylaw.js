/* NORA² Safety, Ethics & Law pages. Own work for NORA²; no library, no network request, nothing typed is stored.
   Everything is readable without JavaScript: this file only turns the written sections into buttons, steps and guided cases. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $$ = function (q, r) { return Array.prototype.slice.call((r || d).querySelectorAll(q)); };
  root.classList.add("sl-js");

  /* Button bars, steps and nation selectors: [data-sl-tabs] holds buttons with aria-controls. */
  $$("[data-sl-tabs]").forEach(function (bar) {
    var btns = $$("button[aria-controls]", bar);
    bar.setAttribute("role", "tablist"); bar.hidden = false;
    var show = function (b, focus) {
      btns.forEach(function (x) {
        var on = x === b, p = d.getElementById(x.getAttribute("aria-controls"));
        x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1;
        if (p) p.hidden = !on;
      });
      if (focus) b.focus();
    };
    btns.forEach(function (b, i) {
      var p = d.getElementById(b.getAttribute("aria-controls"));
      b.setAttribute("role", "tab"); if (!b.id) b.id = "t-" + b.getAttribute("aria-controls");
      if (p) { p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id); }
      b.addEventListener("click", function () {
        show(b);
        if (bar.classList.contains("sl-bar")) { try { history.replaceState(null, "", "#" + b.getAttribute("aria-controls")); } catch (e) {} }
      });
      b.addEventListener("keydown", function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = btns.length;
        if (k) { e.preventDefault(); show(btns[(i + k + n) % n], true); }
        if (e.key === "Home") { e.preventDefault(); show(btns[0], true); }
        if (e.key === "End") { e.preventDefault(); show(btns[n - 1], true); }
      });
    });
    bar._show = show;
    show(btns[0]);
  });

  /* A link or address ending in #name opens the section that holds it. */
  var openFor = function (id, jump) {
    var t = id && d.getElementById(id); if (!t) return;
    for (var p = t; p && p !== d.body; p = p.parentElement) {
      if (p.classList && p.classList.contains("sl-panel") && p.hidden) {
        var b = d.querySelector('[data-sl-tabs] button[aria-controls="' + p.id + '"]');
        if (b) b.closest("[data-sl-tabs]")._show(b);
      }
    }
    if (jump) t.scrollIntoView({ block: "start" });
  };
  addEventListener("hashchange", function () { openFor(location.hash.slice(1), true); });
  if (location.hash.length > 1) openFor(decodeURIComponent(location.hash.slice(1)), true);

  /* Dot pictures: data-groups="7:#colour|3:#colour", in order. */
  $$("[data-dots]").forEach(function (el) {
    el.textContent = ""; el.setAttribute("aria-hidden", "true");
    el.getAttribute("data-dots").split("|").forEach(function (g) {
      var a = g.split(":"), n = +a[0];
      for (var i = 0; i < n; i++) { var s = d.createElement("i"); if (a[1]) s.style.setProperty("--dc", a[1]); el.appendChild(s); }
    });
  });

  /* Guess first, then see the answer. */
  $$(".sl-guess").forEach(function (g) {
    var r = g.querySelector("input"), o = g.querySelector("output"), b = g.querySelector("button"), a = g.querySelector(".sl-answer"), y = g.querySelector(".sl-yours");
    if (!r || !b || !a) return;
    a.hidden = true; b.hidden = false;
    r.addEventListener("input", function () { o.textContent = r.value; });
    b.addEventListener("click", function () { a.hidden = false; if (y) y.textContent = r.value; r.disabled = true; b.hidden = true; });
  });

  /* Guided cases: one part at a time; a choice shows its own feedback; no score is kept. */
  $$(".sl-case").forEach(function (c) {
    var parts = $$(".sl-part", c);
    parts.forEach(function (p, i) {
      p.hidden = i > 0;
      var ch = $$(".sl-choice", p), next = p.querySelector(".sl-next");
      $$(".sl-fb", p).forEach(function (f) { f.hidden = true; });
      if (ch.length && next) next.hidden = true;
      ch.forEach(function (b) {
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          ch.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); var f = d.getElementById(x.getAttribute("data-fb")); if (f) f.hidden = x !== b; });
          if (next) next.hidden = false;
        });
      });
      if (next) next.addEventListener("click", function () {
        var n = parts[i + 1]; if (!n) return;
        n.hidden = false; next.hidden = true;
        var h = n.querySelector("h3,h4"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
        n.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    });
    var again = c.querySelector(".sl-again");
    if (again) again.addEventListener("click", function () {
      parts.forEach(function (p, i) {
        p.hidden = i > 0; $$(".sl-fb", p).forEach(function (f) { f.hidden = true; });
        var ch = $$(".sl-choice", p), next = p.querySelector(".sl-next");
        ch.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        if (next) next.hidden = ch.length > 0;
      });
      parts[0].scrollIntoView({ block: "start" });
    });
  });
})();
