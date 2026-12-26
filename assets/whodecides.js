/* NORA² "Capacity and authority to consent" page: choose a patient and a nation. Own work for NORA²; nothing is stored or sent. */
(function () {
  "use strict";
  var root = document.querySelector("[data-who]"); if (!root) return;
  var all = function (q) { return Array.prototype.slice.call(root.querySelectorAll(q)); };
  var who = root.querySelector(".wh-who"), na = root.querySelector(".wh-na"), p = "0", n = "ew";
  function show() {
    all(".wh-p").forEach(function (x) { x.hidden = x.getAttribute("data-p") !== p; });
    all(".wh-n").forEach(function (x) { x.hidden = x.getAttribute("data-n") !== n; });
    all(".wh-who button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-p") === p)); });
    all(".wh-na button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-n") === n)); });
  }
  who.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { p = b.getAttribute("data-p"); show(); } });
  na.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { n = b.getAttribute("data-n"); show(); } });
  who.hidden = na.hidden = false; root.classList.add("wh-js"); show();
})();
